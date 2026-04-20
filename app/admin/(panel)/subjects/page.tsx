import Link from "next/link"
import { createClient } from "@/lib/supabase/server"
import { AdminHeader } from "@/components/admin/admin-header"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Plus, Pencil } from "lucide-react"
import { DeleteButton } from "@/components/admin/delete-button"
import { deleteSubject } from "@/app/admin/actions"

export default async function AdminSubjectsPage() {
  const supabase = await createClient()
  const { data: subjects } = await supabase.from("subjects").select("*").order("order_index")

  return (
    <>
      <AdminHeader
        eyebrow="จัดการ"
        title="วิชา"
        description="เพิ่มและแก้ไขวิชาที่เปิดสอนในระบบ"
        actions={
          <Button asChild size="sm" className="gap-1.5">
            <Link href="/admin/subjects/new">
              <Plus className="h-4 w-4" />
              เพิ่มวิชา
            </Link>
          </Button>
        }
      />

      <Card>
        <CardContent className="divide-y p-0">
          {(subjects ?? []).length === 0 && (
            <div className="p-6 text-sm text-muted-foreground">ยังไม่มีวิชาในระบบ</div>
          )}
          {subjects?.map((s) => (
            <div key={s.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex items-center gap-2">
                  <p className="truncate font-medium">{s.name}</p>
                  <Badge variant="outline" className="font-normal">
                    {s.slug}
                  </Badge>
                </div>
                {s.description && (
                  <p className="line-clamp-2 text-sm text-muted-foreground text-pretty">{s.description}</p>
                )}
              </div>
              <div className="flex gap-2">
                <Button asChild variant="outline" size="sm" className="gap-1.5 bg-transparent">
                  <Link href={`/admin/subjects/${s.id}`}>
                    <Pencil className="h-4 w-4" />
                    แก้ไข
                  </Link>
                </Button>
                <DeleteButton
                  onDelete={async () => {
                    "use server"
                    return deleteSubject(s.id)
                  }}
                  confirmDescription="ลบวิชานี้จะลบวิดีโอ บทความ และคำถามทั้งหมดในวิชาด้วย"
                />
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </>
  )
}
