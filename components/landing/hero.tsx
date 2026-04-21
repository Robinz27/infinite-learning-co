import Link from "next/link"
import { ArrowRight, Lightbulb, Sparkles, Check } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Particles } from "@/components/particles"

export function Hero({ authed }: { authed: boolean }) {
  return (
    <section className="relative overflow-hidden border-b">
      {/* Background decoration — subtle grid + soft glows + particles. All theme-aware. */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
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
        <div className="absolute -left-20 -top-20 h-80 w-80 rounded-full bg-foreground/[0.04] blur-3xl" />
        <div className="absolute -bottom-24 -right-16 h-96 w-96 rounded-full bg-foreground/[0.04] blur-3xl" />
      </div>
      <Particles
        className="absolute inset-0 opacity-60"
        quantity={42}
        opacity={0.35}
        linkDistance={120}
        speed={0.3}
      />

      <div className="relative z-10 mx-auto flex w-full max-w-6xl flex-col items-center px-4 pb-16 pt-16 text-center sm:px-6 sm:pb-24 sm:pt-24">
        <div className="animate-fade-up mb-5 inline-flex items-center gap-2 rounded-full border bg-muted/40 px-3 py-1 text-xs font-medium text-muted-foreground">
          <Sparkles className="h-3.5 w-3.5" />
          เรียนรู้ยุคใหม่ พร้อมคำอธิบายทุกข้อ
        </div>

        <h1 className="animate-fade-up animate-delay-75 max-w-3xl text-balance text-4xl font-semibold tracking-tight sm:text-5xl md:text-6xl">
          เรียนรู้ไม่ใช่แค่จำ <br className="hidden sm:inline" />
          <span className="text-muted-foreground">เข้าใจเหตุผลทุกคำตอบ</span>
        </h1>

        <p className="animate-fade-up animate-delay-150 mt-5 max-w-2xl text-pretty text-base leading-relaxed text-muted-foreground sm:text-lg">
          infinite learning co. คือแพลตฟอร์มเรียนรู้ที่รวม วิดีโอ บทความ แบบฝึกหัด และแบบทดสอบ
          พร้อม AI Tutor ช่วยอธิบายทุกข้อที่คุณสงสัย ไม่ใช่แค่บอกว่าถูกหรือผิด
        </p>

        <div className="animate-fade-up animate-delay-200 mt-8 flex w-full flex-col-reverse items-center justify-center gap-2 sm:flex-row">
          <Button asChild variant="outline" size="lg" className="w-full max-w-xs bg-transparent sm:w-auto">
            <Link href="/auth/login">เข้าสู่ระบบ</Link>
          </Button>
          <Button asChild size="lg" className="group w-full max-w-xs sm:w-auto">
            <Link href={authed ? "/dashboard" : "/auth/sign-up"}>
              {authed ? "ไปที่แดชบอร์ด" : "เริ่มเรียนฟรี"}
              <ArrowRight className="arrow-nudge ml-1.5 h-4 w-4" />
            </Link>
          </Button>
        </div>

        <ul className="animate-fade-up animate-delay-300 mt-8 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs text-muted-foreground">
          <li className="inline-flex items-center gap-1.5">
            <Check className="h-3.5 w-3.5" />
            สมัครฟรี ไม่ต้องใช้บัตรเครดิต
          </li>
          <li className="inline-flex items-center gap-1.5">
            <Check className="h-3.5 w-3.5" />
            รองรับ 5 วิชา
          </li>
          <li className="inline-flex items-center gap-1.5">
            <Check className="h-3.5 w-3.5" />
            ใช้งานได้ทุกอุปกรณ์
          </li>
        </ul>

        <HeroPreview />
      </div>
    </section>
  )
}

function HeroPreview() {
  return (
    <div className="animate-fade-up animate-delay-400 mt-14 w-full max-w-3xl text-left">
      <div className="rounded-xl border bg-card p-4 shadow-sm transition-shadow hover:shadow-md sm:p-6">
        <div className="flex items-center gap-1.5 border-b pb-3">
          <span className="h-2.5 w-2.5 rounded-full bg-muted-foreground/30" aria-hidden />
          <span className="h-2.5 w-2.5 rounded-full bg-muted-foreground/30" aria-hidden />
          <span className="h-2.5 w-2.5 rounded-full bg-muted-foreground/30" aria-hidden />
          <span className="ml-2 text-xs text-muted-foreground">ควิซ · คณิตศาสตร์</span>
        </div>

        <div className="space-y-4 pt-4">
          <p className="text-sm font-medium text-muted-foreground">คำถามที่ 2 จาก 5</p>
          <p className="text-pretty text-lg font-medium">ถ้า f(x) = 2x + 3 แล้ว f(4) เท่ากับเท่าไร?</p>

          <div className="grid gap-2 sm:grid-cols-2">
            <div className="rounded-md border bg-muted/40 px-3 py-2 text-sm">A. 9</div>
            <div className="rounded-md border-2 border-foreground bg-foreground/5 px-3 py-2 text-sm font-medium">
              B. 11
              <span className="ml-1 text-xs text-muted-foreground">(คำตอบของคุณ)</span>
            </div>
            <div className="rounded-md border bg-muted/40 px-3 py-2 text-sm">C. 14</div>
            <div className="rounded-md border bg-muted/40 px-3 py-2 text-sm">D. 8</div>
          </div>

          <div className="rounded-lg border bg-muted/40 p-4">
            <div className="mb-1.5 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              <Lightbulb className="h-3.5 w-3.5" />
              คำอธิบาย
            </div>
            <p className="text-sm leading-relaxed text-foreground/90">
              แทนค่า x = 4 ในฟังก์ชัน f(x) = 2x + 3 จะได้ f(4) = 2(4) + 3 = 8 + 3 = 11
              จึงเลือก B. ลองสังเกตว่าทุกคำตอบผิดล้วนมาจากการคำนวณพลาดขั้นตอนไหนขั้นตอนหนึ่ง
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
