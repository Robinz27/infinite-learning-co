import { createClient } from "@/lib/supabase/server"
import { AdminHeader } from "@/components/admin/admin-header"
import { VideoForm } from "@/components/admin/video-form"
import { createVideo } from "@/app/admin/actions"

export default async function NewVideoPage() {
  const supabase = await createClient()
  const { data: subjects } = await supabase.from("subjects").select("id, name").order("order_index")

  return (
    <>
      <AdminHeader eyebrow="วิดีโอ" title="เพิ่มวิดีโอใหม่" />
      <VideoForm action={createVideo} subjects={subjects ?? []} />
    </>
  )
}
