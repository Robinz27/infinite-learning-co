import { createClient } from "@/lib/supabase/server"
import { AdminHeader } from "@/components/admin/admin-header"
import { QuestionForm } from "@/components/admin/question-form"
import { createQuestion } from "@/app/admin/actions"

export default async function NewQuestionPage() {
  const supabase = await createClient()
  const [{ data: subjects }, { data: videos }, { data: articles }] = await Promise.all([
    supabase.from("subjects").select("id, name").order("order_index"),
    supabase.from("videos").select("id, title, subject_id").order("order_index"),
    supabase.from("articles").select("id, title, subject_id").order("order_index"),
  ])

  const videosBySubject: Record<string, { id: string; title: string }[]> = {}
  for (const v of videos ?? []) {
    if (!videosBySubject[v.subject_id]) videosBySubject[v.subject_id] = []
    videosBySubject[v.subject_id].push({ id: v.id, title: v.title })
  }
  const articlesBySubject: Record<string, { id: string; title: string }[]> = {}
  for (const a of articles ?? []) {
    if (!articlesBySubject[a.subject_id]) articlesBySubject[a.subject_id] = []
    articlesBySubject[a.subject_id].push({ id: a.id, title: a.title })
  }

  return (
    <>
      <AdminHeader eyebrow="คำถาม" title="เพิ่มคำถามใหม่" />
      <QuestionForm
        action={createQuestion}
        subjects={subjects ?? []}
        videosBySubject={videosBySubject}
        articlesBySubject={articlesBySubject}
      />
    </>
  )
}
