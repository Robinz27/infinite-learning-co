import { createClient } from "@/lib/supabase/server"
import { AdminHeader } from "@/components/admin/admin-header"
import { ArticleForm } from "@/components/admin/article-form"
import { createArticle } from "@/app/admin/actions"

export default async function NewArticlePage() {
  const supabase = await createClient()
  const { data: subjects } = await supabase.from("subjects").select("id, name").order("order_index")

  return (
    <>
      <AdminHeader eyebrow="บทความ" title="เพิ่มบทความใหม่" />
      <ArticleForm action={createArticle} subjects={subjects ?? []} />
    </>
  )
}
