import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Shield, AlertTriangle } from "lucide-react"
import { claimFirstAdmin } from "@/app/admin/actions"

export default async function AdminBootstrapPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect("/auth/login")

  const { count: adminCount } = await supabase
    .from("profiles")
    .select("*", { count: "exact", head: true })
    .eq("is_admin", true)

  const hasAdmin = (adminCount ?? 0) > 0
  const { data: me } = await supabase.from("profiles").select("is_admin").eq("id", user.id).maybeSingle()
  if (me?.is_admin) redirect("/admin")

  return (
    <div className="flex min-h-svh items-center justify-center bg-muted/30 p-6">
      <Card className="w-full max-w-md">
        <CardHeader>
          <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-md bg-foreground text-background">
            <Shield className="h-5 w-5" />
          </div>
          <CardTitle>ตั้งค่าผู้ดูแลระบบ</CardTitle>
          <CardDescription>
            {hasAdmin
              ? "ระบบมีผู้ดูแลอยู่แล้ว — ติดต่อผู้ดูแลเพื่อขอสิทธิ์"
              : "ยังไม่มีผู้ดูแลในระบบ คุณสามารถเป็นผู้ดูแลคนแรกได้"}
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          {hasAdmin ? (
            <>
              <div className="flex items-start gap-2 rounded-md border bg-muted/40 p-3 text-sm text-muted-foreground">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                <p>
                  ถ้าคุณคือผู้ดูแลที่ถูกต้อง กรุณาให้ admin ปัจจุบันตั้งสิทธิ์ให้ หรือแก้ไขในฐานข้อมูลโดยตรง
                </p>
              </div>
              <Button asChild variant="outline" className="bg-transparent">
                <a href="/dashboard">กลับหน้าเรียน</a>
              </Button>
            </>
          ) : (
            <>
              <p className="text-sm text-muted-foreground">
                ผู้ใช้: <span className="font-medium text-foreground">{user.email}</span>
              </p>
              <form action={claimFirstAdmin}>
                <Button type="submit" className="w-full">
                  ตั้งตัวเองเป็นผู้ดูแลคนแรก
                </Button>
              </form>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
