"use client"

import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useState } from "react"
import { toast } from "sonner"
import { Loader2 } from "lucide-react"
import { AuthLayout } from "@/components/auth/auth-layout"
import { PasswordInput } from "@/components/auth/password-input"
import { friendlyAuthError } from "@/lib/friendly-errors"

export default function Page() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const router = useRouter()

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    if (isLoading) return
    const supabase = createClient()
    setIsLoading(true)

    const tId = toast.loading("กำลังเข้าสู่ระบบ...")
    try {
      const { error } = await supabase.auth.signInWithPassword({ email, password })
      if (error) throw error
      toast.success("เข้าสู่ระบบสำเร็จ", {
        id: tId,
        description: "กำลังพาไปที่แดชบอร์ด",
      })
      router.push("/dashboard")
      router.refresh()
    } catch (err: unknown) {
      toast.error("เข้าสู่ระบบไม่สำเร็จ", {
        id: tId,
        description: friendlyAuthError(err),
      })
      setIsLoading(false)
    }
  }

  return (
    <AuthLayout eyebrow="ยินดีต้อนรับกลับมา" heading="เข้าสู่ระบบ" subheading="กรอกอีเมลและรหัสผ่านเพื่อเข้าใช้งาน">
      <Card className="border-border/60 bg-card/80 shadow-sm backdrop-blur supports-[backdrop-filter]:bg-card/60">
        <CardContent className="pt-6">
          <form onSubmit={handleLogin} noValidate>
            <div className="flex flex-col gap-5">
              <div className="grid gap-2">
                <Label htmlFor="email">อีเมล</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="you@example.com"
                  autoComplete="email"
                  required
                  disabled={isLoading}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="password">รหัสผ่าน</Label>
                <PasswordInput
                  id="password"
                  placeholder="รหัสผ่านของคุณ"
                  autoComplete="current-password"
                  required
                  disabled={isLoading}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
              <Button type="submit" className="w-full gap-2" disabled={isLoading}>
                {isLoading && <Loader2 className="h-4 w-4 animate-spin" />}
                {isLoading ? "กำลังเข้าสู่ระบบ..." : "เข้าสู่ระบบ"}
              </Button>
            </div>
            <div className="mt-5 text-center text-sm text-muted-foreground">
              {"ยังไม่มีบัญชี? "}
              <Link href="/auth/sign-up" className="font-medium text-foreground underline-offset-4 hover:underline">
                สมัครสมาชิก
              </Link>
            </div>
          </form>
        </CardContent>
      </Card>
    </AuthLayout>
  )
}
