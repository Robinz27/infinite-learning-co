import Link from "next/link"
import { MailCheck } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { AuthLayout } from "@/components/auth/auth-layout"

export default function Page() {
  return (
    <AuthLayout eyebrow="สมัครเสร็จเรียบร้อย" heading="ตรวจสอบอีเมลของคุณ" subheading="เราส่งลิงก์ยืนยันไปยังอีเมลที่ลงทะเบียนแล้ว">
      <Card className="border-border/60 bg-card/80 shadow-sm backdrop-blur supports-[backdrop-filter]:bg-card/60">
        <CardHeader className="items-start gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-muted text-foreground">
            <MailCheck className="h-5 w-5" />
          </div>
          <div className="space-y-1">
            <CardTitle className="text-xl">ขอบคุณที่สมัครสมาชิก</CardTitle>
            <CardDescription>คลิกลิงก์ยืนยันในอีเมลเพื่อเปิดใช้งานบัญชี</CardDescription>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm leading-relaxed text-muted-foreground">
            บัญชีของคุณถูกสร้างเรียบร้อยแล้ว กรุณาตรวจสอบกล่องจดหมาย (หรือโฟลเดอร์สแปม) เพื่อยืนยันอีเมล
            เมื่อยืนยันแล้วจึงจะเข้าสู่ระบบและเริ่มเรียนได้
          </p>
          <Button asChild className="w-full">
            <Link href="/auth/login">กลับไปหน้าเข้าสู่ระบบ</Link>
          </Button>
        </CardContent>
      </Card>
    </AuthLayout>
  )
}
