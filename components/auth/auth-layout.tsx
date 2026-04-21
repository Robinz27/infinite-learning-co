import Link from "next/link"
import type { ReactNode } from "react"
import { GraduationCap, ArrowLeft } from "lucide-react"
import { ThemeToggle } from "@/components/theme-toggle"
import { Particles } from "@/components/particles"

/**
 * Single-themed auth layout.
 * - Uses the site's background/foreground tokens (no inverted side panel).
 * - Centered card with a subtle grid + particle field behind it.
 * - Light and dark mode look consistent across the whole screen.
 */
export function AuthLayout({
  children,
  eyebrow,
  heading,
  subheading,
}: {
  children: ReactNode
  eyebrow?: string
  heading?: string
  subheading?: string
}) {
  return (
    <div className="relative min-h-svh w-full overflow-hidden bg-background text-foreground">
      {/* Background decoration — fully theme-aware */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        {/* Subtle grid */}
        <div
          className="absolute inset-0 opacity-[0.05] dark:opacity-[0.08]"
          style={{
            backgroundImage:
              "linear-gradient(to right, currentColor 1px, transparent 1px), linear-gradient(to bottom, currentColor 1px, transparent 1px)",
            backgroundSize: "44px 44px",
            color: "var(--foreground)",
            maskImage: "radial-gradient(ellipse at center, black 30%, transparent 75%)",
            WebkitMaskImage: "radial-gradient(ellipse at center, black 30%, transparent 75%)",
          }}
        />
        {/* Soft glows */}
        <div className="absolute -left-24 -top-24 h-80 w-80 rounded-full bg-foreground/[0.04] blur-3xl" />
        <div className="absolute -bottom-32 -right-20 h-96 w-96 rounded-full bg-foreground/[0.04] blur-3xl" />
      </div>

      {/* Particle field — very light, monochrome, follows theme */}
      <Particles
        className="absolute inset-0 opacity-60"
        quantity={36}
        opacity={0.35}
        linkDistance={110}
        speed={0.3}
      />

      {/* Top-left back link */}
      <Link
        href="/"
        className="group absolute left-4 top-4 z-20 inline-flex items-center gap-1.5 rounded-md px-2 py-1.5 text-xs text-muted-foreground transition-colors hover:text-foreground sm:left-6 sm:top-6 sm:text-sm"
      >
        <ArrowLeft className="h-3.5 w-3.5 transition-transform group-hover:-translate-x-0.5 sm:h-4 sm:w-4" />
        กลับหน้าแรก
      </Link>

      {/* Theme toggle */}
      <div className="absolute right-4 top-4 z-20 sm:right-6 sm:top-6">
        <ThemeToggle />
      </div>

      {/* Centered content */}
      <main className="relative z-10 flex min-h-svh items-center justify-center px-4 py-16 sm:px-6 sm:py-20">
        <div className="w-full max-w-sm">
          {/* Brand */}
          <div className="animate-fade-up mb-6 flex flex-col items-center gap-2 text-center">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl border bg-card text-foreground shadow-sm">
              <GraduationCap className="h-5 w-5" />
            </span>
            <span className="text-base font-semibold tracking-tight">infinite learning co.</span>
          </div>

          {/* Heading */}
          {(eyebrow || heading || subheading) && (
            <div className="animate-fade-up animate-delay-75 mb-6 space-y-1 text-center">
              {eyebrow && (
                <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">{eyebrow}</p>
              )}
              {heading && <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">{heading}</h1>}
              {subheading && (
                <p className="text-sm text-muted-foreground text-pretty">{subheading}</p>
              )}
            </div>
          )}

          <div className="animate-fade-up animate-delay-150">{children}</div>
        </div>
      </main>
    </div>
  )
}
