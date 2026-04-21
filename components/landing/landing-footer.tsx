import Link from "next/link"
import { GraduationCap } from "lucide-react"

export function LandingFooter() {
  return (
    <footer className="border-t bg-background">
      <div className="mx-auto flex w-full max-w-6xl flex-col items-start gap-6 px-4 py-10 sm:px-6 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-md bg-primary text-primary-foreground">
            <GraduationCap className="h-4 w-4" />
          </span>
          <div>
            <p className="text-sm font-semibold tracking-tight">infinite learning co.</p>
            <p className="text-xs text-muted-foreground">เรียนรู้ไม่ใช่แค่จำ พร้อมคำอธิบายทุกข้อ</p>
          </div>
        </div>

        <nav className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-muted-foreground">
          <a href="#features" className="link-underline transition-colors hover:text-foreground">
            ฟีเจอร์
          </a>
          <a href="#subjects" className="link-underline transition-colors hover:text-foreground">
            วิชา
          </a>
          <a href="#how" className="link-underline transition-colors hover:text-foreground">
            ขั้นตอน
          </a>
          <Link href="/auth/login" className="link-underline transition-colors hover:text-foreground">
            เข้าสู่ระบบ
          </Link>
          <Link href="/auth/sign-up" className="link-underline transition-colors hover:text-foreground">
            สมัครสมาชิก
          </Link>
        </nav>

        <p className="text-xs text-muted-foreground">© {new Date().getFullYear()} infinite learning co.</p>
      </div>
    </footer>
  )
}
