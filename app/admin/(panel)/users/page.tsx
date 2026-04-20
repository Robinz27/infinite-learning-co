import { createClient } from "@/lib/supabase/server"
import { AdminHeader } from "@/components/admin/admin-header"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { AdminToggle } from "@/components/admin/admin-toggle"

export default async function AdminUsersPage() {
  const supabase = await createClient()
  const {
    data: { user: current },
  } = await supabase.auth.getUser()
  const { data: profiles } = await supabase
    .from("profiles")
    .select("id, display_name, is_admin, created_at")
    .order("created_at", { ascending: false })

  return (
    <>
      <AdminHeader
        eyebrow="จัดการ"
        title="ผู้ใช้"
        description={`${profiles?.length ?? 0} คน — สลับสิทธิ์ผู้ดูแลระบบได้จากที่นี่`}
      />

      <Card>
        <CardContent className="divide-y p-0">
          {profiles?.map((p) => (
            <div key={p.id} className="flex items-center justify-between gap-3 p-4">
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <p className="truncate font-medium">{p.display_name ?? "(ไม่ระบุชื่อ)"}</p>
                  {p.is_admin && (
                    <Badge variant="default" className="font-normal">
                      ผู้ดูแล
                    </Badge>
                  )}
                  {current?.id === p.id && (
                    <Badge variant="outline" className="font-normal">
                      คุณ
                    </Badge>
                  )}
                </div>
                <p className="truncate text-xs text-muted-foreground">
                  เข้าร่วม {new Date(p.created_at).toLocaleDateString("th-TH")}
                </p>
              </div>
              <AdminToggle
                userId={p.id}
                isAdmin={p.is_admin ?? false}
                disabled={current?.id === p.id}
              />
            </div>
          ))}
        </CardContent>
      </Card>
    </>
  )
}
