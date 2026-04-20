import { notFound } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { AdminHeader } from "@/components/admin/admin-header"
import { ArticleForm } from "@/components/admin/article-form"
import { updateArticle } from "@/app/admin/actions"
import type { ArticleSlide } from "@/lib/types"

export default async function EditArticlePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()
  const [{ data: article }, { data: subjects }] = await Promise.all([
    supabase.from("articles").select("*").eq("id", id).maybeSingle(),
    supabase.from("subjects").select("id, name").order("order_index"),
  ])
  if (!article) notFound()

  const slides = (Array.isArray(article.slides) ? article.slides : []) as ArticleSlide[]
  const bound = updateArticle.bind(null, id)

  return (
    <>
      <AdminHeader eyebrow="บทความ" title={`แก้ไข: ${article.title}`} />
      <ArticleForm action={bound} initial={{ ...article, slides }} subjects={subjects ?? []} />
    </>
  )
}
