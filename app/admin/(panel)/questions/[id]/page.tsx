import { notFound } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { AdminHeader } from "@/components/admin/admin-header"
import { QuestionForm } from "@/components/admin/question-form"
import { updateQuestion } from "@/app/admin/actions"

export default async function EditQuestionPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()
  const [{ data: question }, { data: subjects }, { data: videos }, { data: articles }] = await Promise.all([
    supabase.from("questions").select("*").eq("id", id).maybeSingle(),
    supabase.from("subjects").select("id, name").order("order_index"),
    supabase.from("videos").select("id, title, subject_id").order("order_index"),
    supabase.from("articles").select("id, title, subject_id").order("order_index"),
  ])
  if (!question) notFound()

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

  const bound = updateQuestion.bind(null, id)

  return (
    <>
      <AdminHeader eyebrow="คำถาม" title="แก้ไขคำถาม" />
      <QuestionForm
        action={bound}
        initial={question}
        subjects={subjects ?? []}
        videosBySubject={videosBySubject}
        articlesBySubject={articlesBySubject}
      />
    </>
  )
}
