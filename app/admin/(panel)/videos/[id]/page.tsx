import { notFound } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { AdminHeader } from "@/components/admin/admin-header"
import { VideoForm } from "@/components/admin/video-form"
import { updateVideo } from "@/app/admin/actions"

export default async function EditVideoPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()
  const [{ data: video }, { data: subjects }] = await Promise.all([
    supabase.from("videos").select("*").eq("id", id).maybeSingle(),
    supabase.from("subjects").select("id, name").order("order_index"),
  ])
  if (!video) notFound()

  const bound = updateVideo.bind(null, id)

  return (
    <>
      <AdminHeader eyebrow="วิดีโอ" title={`แก้ไข: ${video.title}`} />
      <VideoForm action={bound} initial={video} subjects={subjects ?? []} />
    </>
  )
}
