import { notFound } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { AdminHeader } from "@/components/admin/admin-header"
import { SubjectForm } from "@/components/admin/subject-form"
import { updateSubject } from "@/app/admin/actions"

export default async function EditSubjectPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()
  const { data: subject } = await supabase.from("subjects").select("*").eq("id", id).maybeSingle()
  if (!subject) notFound()

  const bound = updateSubject.bind(null, id)

  return (
    <>
      <AdminHeader eyebrow="วิชา" title={`แก้ไข: ${subject.name}`} />
      <SubjectForm action={bound} initial={subject} />
    </>
  )
}
