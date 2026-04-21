"use client"

import * as React from "react"
import { cn } from "@/lib/utils"

type ParticlesProps = {
  className?: string
  /** Number of particles. Kept low by default for performance. */
  quantity?: number
  /** Base color for particles; defaults to currentColor of the container. */
  color?: string
  /** Particle opacity 0..1. */
  opacity?: number
  /** Max line-connection distance in px. 0 disables lines. */
  linkDistance?: number
  /** Speed multiplier (~1 feels calm). */
  speed?: number
  /** Minimum radius (px). */
  minSize?: number
  /** Maximum radius (px). */
  maxSize?: number
}

/**
 * Lightweight canvas particle field — optimized for perf.
 * - Caches the resolved RGB color (previously re-parsed every frame via a DOM probe).
 * - Re-resolves only on theme/class mutation.
 * - Link-line rendering auto-disables on low-core devices.
 * - Initializes after the browser is idle to avoid blocking FCP/LCP.
 * - Pauses on tab hide and respects prefers-reduced-motion.
 */
export function Particles({
  className,
  quantity = 38,
  color,
  opacity = 0.45,
  linkDistance = 110,
  speed = 0.35,
  minSize = 0.6,
  maxSize = 1.6,
}: ParticlesProps) {
  const containerRef = React.useRef<HTMLDivElement | null>(null)
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null)
  const rafRef = React.useRef<number | null>(null)
  const particlesRef = React.useRef<
    Array<{ x: number; y: number; vx: number; vy: number; r: number }>
  >([])
  const dimsRef = React.useRef({ w: 0, h: 0, dpr: 1 })
  const rgbRef = React.useRef<[number, number, number]>([0, 0, 0])

  React.useEffect(() => {
    const container = containerRef.current
    const canvas = canvasRef.current
    if (!container || !canvas) return
    const ctx = canvas.getContext("2d", { alpha: true })
    if (!ctx) return

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches

    // On low-core devices, disable the O(n²) link-line render to keep frames cheap.
    const cores =
      typeof navigator !== "undefined" && typeof navigator.hardwareConcurrency === "number"
        ? navigator.hardwareConcurrency
        : 4
    const effectiveLinkDistance = cores < 4 ? 0 : linkDistance

    function parseRGB(input: string): [number, number, number] {
      const s = input.trim()
      if (s.startsWith("rgb")) {
        const m = s.match(/rgba?\(([^)]+)\)/)
        if (m) {
          const parts = m[1].split(",").map((p) => parseFloat(p))
          return [parts[0] || 0, parts[1] || 0, parts[2] || 0]
        }
      }
      if (s.startsWith("#")) {
        let hex = s.slice(1)
        if (hex.length === 3) hex = hex.split("").map((c) => c + c).join("")
        const num = parseInt(hex, 16)
        return [(num >> 16) & 255, (num >> 8) & 255, num & 255]
      }
      // Fallback: render via a temp element to resolve oklch()/hsl()/named.
      try {
        const probe = document.createElement("span")
        probe.style.color = s
        probe.style.display = "none"
        document.body.appendChild(probe)
        const cs = getComputedStyle(probe).color
        document.body.removeChild(probe)
        const m = cs.match(/rgba?\(([^)]+)\)/)
        if (m) {
          const parts = m[1].split(",").map((p) => parseFloat(p))
          return [parts[0] || 0, parts[1] || 0, parts[2] || 0]
        }
      } catch {}
      return [0, 0, 0]
    }

    function resolveColor() {
      if (color) {
        rgbRef.current = parseRGB(color)
        return
      }
      const cs = getComputedStyle(container as HTMLDivElement)
      rgbRef.current = parseRGB(cs.color || "rgba(0,0,0,1)")
    }

    function setSize() {
      const rect = (container as HTMLDivElement).getBoundingClientRect()
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      dimsRef.current = { w: rect.width, h: rect.height, dpr }
      canvas!.width = Math.max(1, Math.floor(rect.width * dpr))
      canvas!.height = Math.max(1, Math.floor(rect.height * dpr))
      canvas!.style.width = `${rect.width}px`
      canvas!.style.height = `${rect.height}px`
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    function seed() {
      const { w, h } = dimsRef.current
      const arr: typeof particlesRef.current = []
      for (let i = 0; i < quantity; i++) {
        arr.push({
          x: Math.random() * w,
          y: Math.random() * h,
          vx: (Math.random() - 0.5) * speed,
          vy: (Math.random() - 0.5) * speed,
          r: minSize + Math.random() * (maxSize - minSize),
        })
      }
      particlesRef.current = arr
    }

    function draw() {
      const { w, h } = dimsRef.current
      ctx!.clearRect(0, 0, w, h)
      const [r, g, b] = rgbRef.current
      const dotColor = `rgba(${r}, ${g}, ${b}, ${opacity})`
      const particles = particlesRef.current

      // Dots
      ctx!.fillStyle = dotColor
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i]
        ctx!.beginPath()
        ctx!.arc(p.x, p.y, p.r, 0, Math.PI * 2)
        ctx!.fill()
      }

      // Lines between close particles (skipped on low-core devices)
      if (effectiveLinkDistance > 0) {
        const maxDistSq = effectiveLinkDistance * effectiveLinkDistance
        ctx!.lineWidth = 0.6
        for (let i = 0; i < particles.length; i++) {
          const a = particles[i]
          for (let j = i + 1; j < particles.length; j++) {
            const b2 = particles[j]
            const dx = a.x - b2.x
            const dy = a.y - b2.y
            const d2 = dx * dx + dy * dy
            if (d2 < maxDistSq) {
              const alpha = (1 - d2 / maxDistSq) * opacity * 0.6
              ctx!.strokeStyle = `rgba(${r}, ${g}, ${b}, ${alpha})`
              ctx!.beginPath()
              ctx!.moveTo(a.x, a.y)
              ctx!.lineTo(b2.x, b2.y)
              ctx!.stroke()
            }
          }
        }
      }
    }

    function step() {
      const { w, h } = dimsRef.current
      const particles = particlesRef.current
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i]
        p.x += p.vx
        p.y += p.vy
        if (p.x < -10) p.x = w + 10
        else if (p.x > w + 10) p.x = -10
        if (p.y < -10) p.y = h + 10
        else if (p.y > h + 10) p.y = -10
      }
      draw()
      rafRef.current = requestAnimationFrame(step)
    }

    function start() {
      if (rafRef.current != null) return
      rafRef.current = requestAnimationFrame(step)
    }
    function stop() {
      if (rafRef.current != null) {
        cancelAnimationFrame(rafRef.current)
        rafRef.current = null
      }
    }

    // Defer init to idle time so the first paint isn't delayed by canvas setup.
    let cancelled = false
    const init = () => {
      if (cancelled) return
      resolveColor()
      setSize()
      seed()
      draw()
      if (!prefersReduced && !document.hidden) start()
    }
    const idleId =
      "requestIdleCallback" in window
        ? (window as unknown as { requestIdleCallback: (cb: () => void, opts?: { timeout: number }) => number })
            .requestIdleCallback(init, { timeout: 500 })
        : (window.setTimeout(init, 50) as unknown as number)

    const ro = new ResizeObserver(() => {
      setSize()
      seed()
      draw()
    })
    ro.observe(container as HTMLDivElement)

    const onVisibility = () => {
      if (document.hidden || prefersReduced) stop()
      else start()
    }
    document.addEventListener("visibilitychange", onVisibility)

    // Re-resolve the color only when the theme changes (not every frame).
    const mo = new MutationObserver(() => {
      resolveColor()
    })
    mo.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class", "style"],
    })

    return () => {
      cancelled = true
      if ("cancelIdleCallback" in window) {
        ;(window as unknown as { cancelIdleCallback: (id: number) => void }).cancelIdleCallback(idleId)
      } else {
        clearTimeout(idleId)
      }
      stop()
      ro.disconnect()
      mo.disconnect()
      document.removeEventListener("visibilitychange", onVisibility)
    }
  }, [quantity, color, opacity, linkDistance, speed, minSize, maxSize])

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className={cn("pointer-events-none absolute inset-0 overflow-hidden text-foreground", className)}
    >
      <canvas ref={canvasRef} className="block h-full w-full" />
    </div>
  )
}
