import Link from "next/link"
import { AlertTriangle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { AuthLayout } from "@/components/auth/auth-layout"

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>
}) {
  const params = await searchParams

  return (
    <AuthLayout eyebrow="มีบางอย่างผิดพลาด" heading="ไม่สามารถดำเนินการต่อได้" subheading="ลองใหม่อีกครั้ง หรือกลับไปที่หน้าเข้าสู่ระบบ">
      <Card className="border-border/60 bg-card/80 shadow-sm backdrop-blur supports-[backdrop-filter]:bg-card/60">
        <CardHeader className="items-start gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-destructive/10 text-destructive">
            <AlertTriangle className="h-5 w-5" />
          </div>
          <div className="space-y-1">
            <CardTitle className="text-xl">ขออภัย เกิดข้อผิดพลาด</CardTitle>
            <CardDescription>
              {params?.error ? `รหัสข้อผิดพลาด: ${params.error}` : "ไม่ทราบสาเหตุของข้อผิดพลาดนี้"}
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          <Button asChild className="w-full">
            <Link href="/auth/login">กลับไปเข้าสู่ระบบ</Link>
          </Button>
          <Button asChild variant="outline" className="w-full bg-transparent">
            <Link href="/">กลับหน้าแรก</Link>
          </Button>
        </CardContent>
      </Card>
    </AuthLayout>
  )
}
