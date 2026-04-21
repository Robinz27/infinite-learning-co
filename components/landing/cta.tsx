import Link from "next/link"
import { ArrowRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Reveal } from "@/components/reveal"

export function CTA({ authed }: { authed: boolean }) {
  return (
    <section className="border-b bg-muted/30">
      <Reveal className="mx-auto w-full max-w-4xl px-4 py-16 text-center sm:px-6 sm:py-24">
        <h2 className="text-balance text-3xl font-semibold tracking-tight sm:text-4xl">
          พร้อมเริ่มเรียนรู้อย่างเข้าใจหรือยัง?
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-pretty text-muted-foreground">
          สมัครฟรี ไม่ต้องใช้บัตรเครดิต ใช้งานได้ทุกอุปกรณ์ทันที
        </p>
        <div className="mt-8 flex flex-col-reverse items-center justify-center gap-2 sm:flex-row">
          <Button asChild variant="outline" size="lg" className="w-full max-w-xs bg-transparent sm:w-auto">
            <Link href="/auth/login">มีบัญชีแล้ว</Link>
          </Button>
          <Button asChild size="lg" className="group w-full max-w-xs sm:w-auto">
            <Link href={authed ? "/dashboard" : "/auth/sign-up"}>
              {authed ? "เข้าสู่แดชบอร์ด" : "สมัครสมาชิกฟรี"}
              <ArrowRight className="arrow-nudge ml-1.5 h-4 w-4" />
            </Link>
          </Button>
        </div>
      </Reveal>
    </section>
  )
}
