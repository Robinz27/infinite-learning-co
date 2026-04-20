import Link from "next/link"
import { createClient } from "@/lib/supabase/server"
import { AdminHeader } from "@/components/admin/admin-header"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Plus, Pencil } from "lucide-react"
import { DeleteButton } from "@/components/admin/delete-button"
import { deleteQuestion } from "@/app/admin/actions"

export default async function AdminQuestionsPage({
  searchParams,
}: {
  searchParams: Promise<{ subject?: string; kind?: string }>
}) {
  const { subject, kind } = await searchParams
  const supabase = await createClient()

  let query = supabase.from("questions").select("*").order("created_at", { ascending: false })
  if (subject) query = query.eq("subject_id", subject)
  if (kind === "quiz" || kind === "test") query = query.eq("kind", kind)

  const [{ data: questions }, { data: subjects }] = await Promise.all([
    query,
    supabase.from("subjects").select("*").order("order_index"),
  ])
  const subjectMap = new Map((subjects ?? []).map((s) => [s.id, s]))

  const filterLink = (params: Record<string, string | undefined>) => {
    const sp = new URLSearchParams()
    for (const [k, v] of Object.entries(params)) if (v) sp.set(k, v)
    const q = sp.toString()
    return q ? `/admin/questions?${q}` : "/admin/questions"
  }

  return (
    <>
      <AdminHeader
        eyebrow="จัดการ"
        title="คำถาม"
        description={`${questions?.length ?? 0} คำถาม`}
        actions={
          <Button asChild size="sm" className="gap-1.5">
            <Link href="/admin/questions/new">
              <Plus className="h-4 w-4" />
              เพิ่มคำถาม
            </Link>
          </Button>
        }
      />

      {/* Filters */}
      <div className="mb-4 flex flex-wrap gap-2">
        <Link href={filterLink({ kind })}>
          <Badge variant={!subject ? "default" : "outline"} className="cursor-pointer font-normal">
            ทุกวิชา
          </Badge>
        </Link>
        {subjects?.map((s) => (
          <Link key={s.id} href={filterLink({ subject: s.id, kind })}>
            <Badge variant={subject === s.id ? "default" : "outline"} className="cursor-pointer font-normal">
              {s.name}
            </Badge>
          </Link>
        ))}
        <span className="mx-2 h-5 w-px self-center bg-border" />
        <Link href={filterLink({ subject })}>
          <Badge variant={!kind ? "default" : "outline"} className="cursor-pointer font-normal">
            ทุกประเภท
          </Badge>
        </Link>
        <Link href={filterLink({ subject, kind: "quiz" })}>
          <Badge variant={kind === "quiz" ? "default" : "outline"} className="cursor-pointer font-normal">
            แบบฝึกหัด
          </Badge>
        </Link>
        <Link href={filterLink({ subject, kind: "test" })}>
          <Badge variant={kind === "test" ? "default" : "outline"} className="cursor-pointer font-normal">
            แบบทดสอบ
          </Badge>
        </Link>
      </div>

      <Card>
        <CardContent className="divide-y p-0">
          {(questions ?? []).length === 0 && (
            <div className="p-6 text-sm text-muted-foreground">ยังไม่มีคำถามในกลุ่มนี้</div>
          )}
          {questions?.map((q) => {
            const subj = subjectMap.get(q.subject_id)
            return (
              <div key={q.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0 flex-1 space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    {subj && (
                      <Badge variant="outline" className="font-normal">
                        {subj.name}
                      </Badge>
                    )}
                    <Badge variant={q.kind === "test" ? "default" : "secondary"} className="font-normal">
                      {q.kind === "quiz" ? "แบบฝึกหัด" : "แบบทดสอบ"}
                    </Badge>
                    <Badge variant="outline" className="font-normal">
                      ระดับ {q.difficulty}
                    </Badge>
                  </div>
                  <p className="line-clamp-2 text-sm text-pretty">{q.question}</p>
                </div>
                <div className="flex shrink-0 gap-2">
                  <Button asChild variant="outline" size="sm" className="gap-1.5 bg-transparent">
                    <Link href={`/admin/questions/${q.id}`}>
                      <Pencil className="h-4 w-4" />
                      แก้ไข
                    </Link>
                  </Button>
                  <DeleteButton
                    onDelete={async () => {
                      "use server"
                      return deleteQuestion(q.id)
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
