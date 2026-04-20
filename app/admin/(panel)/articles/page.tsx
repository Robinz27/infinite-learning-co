import Link from "next/link"
import { createClient } from "@/lib/supabase/server"
import { AdminHeader } from "@/components/admin/admin-header"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Plus, Pencil } from "lucide-react"
import { DeleteButton } from "@/components/admin/delete-button"
import { deleteArticle } from "@/app/admin/actions"

export default async function AdminArticlesPage() {
  const supabase = await createClient()
  const [{ data: articles }, { data: subjects }] = await Promise.all([
    supabase.from("articles").select("*").order("order_index"),
    supabase.from("subjects").select("*").order("order_index"),
  ])
  const subjectMap = new Map((subjects ?? []).map((s) => [s.id, s]))

  return (
    <>
      <AdminHeader
        eyebrow="จัดการ"
        title="บทความ"
        description={`${articles?.length ?? 0} บทความในระบบ`}
        actions={
          <Button asChild size="sm" className="gap-1.5">
            <Link href="/admin/articles/new">
              <Plus className="h-4 w-4" />
              เพิ่มบทความ
            </Link>
          </Button>
        }
      />

      <Card>
        <CardContent className="divide-y p-0">
          {(articles ?? []).length === 0 && (
            <div className="p-6 text-sm text-muted-foreground">ยังไม่มีบทความในระบบ</div>
          )}
          {articles?.map((a) => {
            const subj = subjectMap.get(a.subject_id)
            const slideCount = Array.isArray(a.slides) ? a.slides.length : 0
            return (
              <div key={a.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="truncate font-medium">{a.title}</p>
                    {subj && (
                      <Badge variant="outline" className="font-normal">
                        {subj.name}
                      </Badge>
                    )}
                    <Badge variant="secondary" className="font-normal">
                      {slideCount} สไลด์
                    </Badge>
                  </div>
                  {a.description && (
                    <p className="line-clamp-2 text-sm text-muted-foreground text-pretty">{a.description}</p>
                  )}
                </div>
                <div className="flex gap-2">
                  <Button asChild variant="outline" size="sm" className="gap-1.5 bg-transparent">
                    <Link href={`/admin/articles/${a.id}`}>
                      <Pencil className="h-4 w-4" />
                      แก้ไข
                    </Link>
                  </Button>
                  <DeleteButton
                    onDelete={async () => {
                      "use server"
                      return deleteArticle(a.id)
                    }}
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
