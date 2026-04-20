import Link from "next/link"
import type { ReactNode } from "react"
import { GraduationCap, Check, Sparkles, ArrowLeft } from "lucide-react"
import { ThemeToggle } from "@/components/theme-toggle"

const HIGHLIGHTS = [
  "วิดีโอ บทความ แบบฝึกหัด ครบในที่เดียว",
  "ทุกคำตอบมาพร้อมคำอธิบายแบบเข้าใจง่าย",
  "มี AI Tutor ช่วยตอบต่อเมื่อยังสงสัย",
]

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
    <div className="relative min-h-svh w-full bg-background">
      {/* Top-left back link (mobile + desktop overlay) */}
      <Link
        href="/"
        className="absolute left-4 top-4 z-20 inline-flex items-center gap-1.5 rounded-md px-2 py-1.5 text-xs text-muted-foreground transition-colors hover:text-foreground sm:left-6 sm:top-6 sm:text-sm"
      >
        <ArrowLeft className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
        กลับหน้าแรก
      </Link>

      {/* Theme toggle (top-right) */}
      <div className="absolute right-4 top-4 z-20 sm:right-6 sm:top-6">
        <ThemeToggle />
      </div>

      <div className="grid min-h-svh lg:grid-cols-2">
        {/* Left: promo panel (desktop only) */}
        <aside
          aria-hidden="true"
          className="relative hidden overflow-hidden bg-foreground text-background lg:flex lg:flex-col lg:justify-between lg:p-10 xl:p-14"
        >
          {/* Subtle patterns — stacked radial + grid, all neutral */}
          <div
            className="pointer-events-none absolute inset-0 opacity-[0.12]"
            style={{
              backgroundImage:
                "linear-gradient(to right, currentColor 1px, transparent 1px), linear-gradient(to bottom, currentColor 1px, transparent 1px)",
              backgroundSize: "40px 40px",
              maskImage: "radial-gradient(ellipse at center, black 30%, transparent 75%)",
              WebkitMaskImage: "radial-gradient(ellipse at center, black 30%, transparent 75%)",
            }}
          />
          <div
            className="pointer-events-none absolute -left-24 -top-24 h-80 w-80 rounded-full opacity-[0.08] blur-3xl"
            style={{ background: "currentColor" }}
          />
          <div
            className="pointer-events-none absolute -bottom-32 -right-20 h-96 w-96 rounded-full opacity-[0.06] blur-3xl"
            style={{ background: "currentColor" }}
          />

          {/* Brand */}
          <div className="relative z-10 flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-background text-foreground">
              <GraduationCap className="h-5 w-5" />
            </span>
            <span className="text-base font-semibold tracking-tight">infinite learning co.</span>
          </div>

          {/* Middle copy */}
          <div className="relative z-10 max-w-md space-y-6">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-background/20 bg-background/5 px-2.5 py-1 text-xs backdrop-blur">
              <Sparkles className="h-3 w-3" />
              เรียนรู้ไม่ใช่แค่จำ
            </div>
            <h2 className="text-balance text-3xl font-semibold leading-tight tracking-tight xl:text-4xl">
              ทุกคำตอบที่นี่ มาพร้อม
              <br />
              <span className="opacity-70">คำอธิบายเสมอ</span>
            </h2>
            <ul className="space-y-3 text-sm">
              {HIGHLIGHTS.map((h) => (
                <li key={h} className="flex items-start gap-2.5">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-background/30">
                    <Check className="h-3 w-3" />
                  </span>
                  <span className="opacity-90">{h}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Footer quote */}
          <figure className="relative z-10 max-w-md border-l border-background/20 pl-4 text-sm">
            <blockquote className="text-pretty leading-relaxed opacity-80">
              &ldquo;อยากให้นักเรียนคิดเป็น ไม่ใช่จำเก่ง การเห็นคำอธิบายหลังทุกข้อช่วยได้จริง&rdquo;
            </blockquote>
            <figcaption className="mt-2 text-xs opacity-60">— อาจารย์ผู้ดูแลหลักสูตร</figcaption>
          </figure>
        </aside>

        {/* Right: form column */}
        <main className="flex items-center justify-center px-6 py-16 sm:px-10 lg:py-10">
          <div className="w-full max-w-sm">
            {/* Mobile brand header */}
            <div className="mb-6 flex flex-col items-center gap-2 text-center lg:hidden">
              <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-foreground text-background">
                <GraduationCap className="h-5 w-5" />
              </span>
              <span className="text-base font-semibold tracking-tight">infinite learning co.</span>
            </div>

            {/* Desktop eyebrow / heading */}
            {(eyebrow || heading || subheading) && (
              <div className="mb-6 hidden space-y-1 lg:block">
                {eyebrow && (
                  <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{eyebrow}</p>
                )}
                {heading && <h1 className="text-2xl font-semibold tracking-tight">{heading}</h1>}
                {subheading && <p className="text-sm text-muted-foreground text-pretty">{subheading}</p>}
              </div>
            )}

            {children}
          </div>
        </main>
      </div>
    </div>
  )
}
