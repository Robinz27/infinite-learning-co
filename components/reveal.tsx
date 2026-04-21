"use client"

import * as React from "react"
import { cn } from "@/lib/utils"

type RevealProps = {
  children: React.ReactNode
  className?: string
  /**
   * Use staggered child animations (each direct child animates one after another).
   * The element itself will not fade; its children will.
   */
  stagger?: boolean
  /** Optional delay in ms applied to the reveal itself (ignored when stagger is true). */
  delay?: number
  /** Render as a different element; defaults to div. */
  as?: "div" | "section" | "article" | "ul" | "ol" | "header" | "footer" | "main"
}

/**
 * Lightweight IntersectionObserver-based reveal. Disconnects after the first
 * intersection, so there is no runtime cost after the element has animated in.
 * Honors `prefers-reduced-motion` via CSS (see globals.css).
 */
export function Reveal({
  children,
  className,
  stagger = false,
  delay,
  as: Tag = "div",
}: RevealProps) {
  const ref = React.useRef<HTMLDivElement | null>(null)
  const [visible, setVisible] = React.useState(false)

  React.useEffect(() => {
    const el = ref.current
    if (!el) return

    // Fallback: if IO is unavailable, show immediately.
    if (typeof IntersectionObserver === "undefined") {
      setVisible(true)
      return
    }

    // If already in view on mount, reveal on the next frame so the
    // transition can actually run.
    const rect = el.getBoundingClientRect()
    const alreadyInView =
      rect.top < (window.innerHeight || document.documentElement.clientHeight) && rect.bottom > 0
    if (alreadyInView) {
      const id = requestAnimationFrame(() => setVisible(true))
      return () => cancelAnimationFrame(id)
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVisible(true)
            observer.disconnect()
            break
          }
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" },
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  const Component = Tag as React.ElementType

  return (
    <Component
      ref={ref as React.Ref<HTMLDivElement>}
      className={cn(stagger ? "reveal-stagger" : "reveal", visible && "is-visible", className)}
      style={!stagger && delay ? { transitionDelay: `${delay}ms` } : undefined}
    >
      {children}
    </Component>
  )
}
