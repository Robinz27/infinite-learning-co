import { AdminHeader } from "@/components/admin/admin-header"
import { SubjectForm } from "@/components/admin/subject-form"
import { createSubject } from "@/app/admin/actions"

export default function NewSubjectPage() {
  return (
    <>
      <AdminHeader eyebrow="วิชา" title="เพิ่มวิชาใหม่" />
      <SubjectForm action={createSubject} />
    </>
  )
}
