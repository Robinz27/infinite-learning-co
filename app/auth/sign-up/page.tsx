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
  const [displayName, setDisplayName] = useState("")
  const [password, setPassword] = useState("")
  const [repeatPassword, setRepeatPassword] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const router = useRouter()

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault()
    if (isLoading) return

    if (password.length < 6) {
      toast.error("รหัสผ่านสั้นเกินไป", { description: "ต้องมีอย่างน้อย 6 ตัวอักษร" })
      return
    }
    if (password !== repeatPassword) {
      toast.error("รหัสผ่านไม่ตรงกัน", { description: "กรุณาตรวจสอบช่องยืนยันรหัสผ่านอีกครั้ง" })
      return
    }

    const supabase = createClient()
    setIsLoading(true)
    const tId = toast.loading("กำลังสร้างบัญชี...")
    try {
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo:
            process.env.NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL ?? `${window.location.origin}/auth/callback`,
          data: {
            display_name: displayName,
          },
        },
      })
      if (error) throw error
      toast.success("สมัครสมาชิกสำเร็จ", {
        id: tId,
        description: "ตรวจสอบอีเมลเพื่อยืนยันบัญชี",
      })
      router.push("/auth/sign-up-success")
    } catch (err: unknown) {
      toast.error("สมัครไม่สำเร็จ", {
        id: tId,
        description: friendlyAuthError(err),
      })
      setIsLoading(false)
    }
  }

  return (
    <AuthLayout eyebrow="ยินดีที่ได้พบ" heading="สมัครสมาชิก" subheading="สมัครฟรี เริ่มต้นเรียนรู้ได้ทันที">
      <Card className="border-border/60 bg-card/80 shadow-sm backdrop-blur supports-[backdrop-filter]:bg-card/60">
        <CardContent className="pt-6">
          <form onSubmit={handleSignUp} noValidate>
            <div className="flex flex-col gap-5">
              <div className="grid gap-2">
                <Label htmlFor="name">ชื่อที่ใช้แสดง</Label>
                <Input
                  id="name"
                  type="text"
                  placeholder="ชื่อของคุณ"
                  autoComplete="name"
                  required
                  disabled={isLoading}
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                />
              </div>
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
                  placeholder="อย่างน้อย 6 ตัวอักษร"
                  autoComplete="new-password"
                  minLength={6}
                  required
                  disabled={isLoading}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="repeat-password">ยืนยันรหัสผ่าน</Label>
                <PasswordInput
                  id="repeat-password"
                  placeholder="พิมพ์รหัสผ่านอีกครั้ง"
                  autoComplete="new-password"
                  minLength={6}
                  required
                  disabled={isLoading}
                  value={repeatPassword}
                  onChange={(e) => setRepeatPassword(e.target.value)}
                />
              </div>
              <Button type="submit" className="w-full gap-2" disabled={isLoading}>
                {isLoading && <Loader2 className="h-4 w-4 animate-spin" />}
                {isLoading ? "กำลังสร้างบัญชี..." : "สมัครสมาชิก"}
              </Button>
            </div>
            <div className="mt-5 text-center text-sm text-muted-foreground">
              {"มีบัญชีอยู่แล้ว? "}
              <Link href="/auth/login" className="font-medium text-foreground underline-offset-4 hover:underline">
                เข้าสู่ระบบ
              </Link>
            </div>
          </form>
        </CardContent>
      </Card>
    </AuthLayout>
  )
}
