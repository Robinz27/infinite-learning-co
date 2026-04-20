import Link from "next/link"
import { createClient } from "@/lib/supabase/server"
import { AdminHeader } from "@/components/admin/admin-header"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Plus, Pencil, Clock } from "lucide-react"
import { DeleteButton } from "@/components/admin/delete-button"
import { deleteVideo } from "@/app/admin/actions"

export default async function AdminVideosPage() {
  const supabase = await createClient()
  const [{ data: videos }, { data: subjects }] = await Promise.all([
    supabase.from("videos").select("*").order("order_index"),
    supabase.from("subjects").select("*").order("order_index"),
  ])
  const subjectMap = new Map((subjects ?? []).map((s) => [s.id, s]))

  return (
    <>
      <AdminHeader
        eyebrow="จัดการ"
        title="วิดีโอ"
        description={`${videos?.length ?? 0} วิดีโอในระบบ`}
        actions={
          <Button asChild size="sm" className="gap-1.5">
            <Link href="/admin/videos/new">
              <Plus className="h-4 w-4" />
              เพิ่มวิดีโอ
            </Link>
          </Button>
        }
      />

      <Card>
        <CardContent className="divide-y p-0">
          {(videos ?? []).length === 0 && (
            <div className="p-6 text-sm text-muted-foreground">ยังไม่มีวิดีโอในระบบ</div>
          )}
          {videos?.map((v) => {
            const subj = subjectMap.get(v.subject_id)
            return (
              <div
                key={v.id}
                className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="truncate font-medium">{v.title}</p>
                    {subj && (
                      <Badge variant="outline" className="font-normal">
                        {subj.name}
                      </Badge>
                    )}
                    {v.duration && (
                      <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                        <Clock className="h-3 w-3" />
                        {v.duration}
                      </span>
                    )}
                  </div>
                  {v.description && (
                    <p className="line-clamp-2 text-sm text-muted-foreground text-pretty">{v.description}</p>
                  )}
                </div>
                <div className="flex gap-2">
                  <Button asChild variant="outline" size="sm" className="gap-1.5 bg-transparent">
                    <Link href={`/admin/videos/${v.id}`}>
                      <Pencil className="h-4 w-4" />
                      แก้ไข
                    </Link>
                  </Button>
                  <DeleteButton
                    onDelete={async () => {
                      "use server"
                      return deleteVideo(v.id)
                    }}
                    confirmDescription="ลบวิดีโอและคำถามควิซที่ผูกกับวิดีโอนี้"
                  />
                </div>
              </div>
            )
          })}
        </CardContent>
      </Card>
    </>
  )
}
