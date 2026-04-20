import Link from "next/link"
import { notFound } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { Button } from "@/components/ui/button"
import { ArrowLeft } from "lucide-react"
import { SlideReader } from "@/components/slide-reader"
import { QuizRunner } from "@/components/quiz-runner"
import type { ArticleSlide, Question } from "@/lib/types"

export default async function ArticleDetailPage({
  params,
}: {
  params: Promise<{ subject: string; id: string }>
}) {
  const { subject, id } = await params
  const supabase = await createClient()
  const { data: subj } = await supabase.from("subjects").select("*").eq("slug", subject).maybeSingle()
  if (!subj) notFound()

  const { data: article } = await supabase.from("articles").select("*").eq("id", id).maybeSingle()
  if (!article || article.subject_id !== subj.id) notFound()

  const { data: questions } = await supabase
    .from("questions")
    .select("*")
    .eq("article_id", id)
    .eq("kind", "quiz")
    .order("difficulty")

  const slides = (Array.isArray(article.slides) ? article.slides : []) as ArticleSlide[]
  const safeQuestions = (Array.isArray(questions) ? questions : []).filter(
    (q) => Array.isArray(q.options) && q.options.length >= 2,
  ) as Question[]

  return (
    <>
      <Button asChild variant="ghost" size="sm" className="mb-4 -ml-2 gap-1.5">
        <Link href={`/articles/${subject}`}>
          <ArrowLeft className="h-4 w-4" /> กลับ
        </Link>
      </Button>

      <div className="mb-6 space-y-2">
        <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
          {subj.name} · บทความ
        </p>
        <h1 className="text-balance text-2xl font-semibold tracking-tight md:text-3xl">{article.title}</h1>
        {article.description && <p className="text-pretty text-muted-foreground">{article.description}</p>}
      </div>

      <div className="mb-10">
        <SlideReader slides={slides} />
      </div>

      {safeQuestions.length > 0 && (
        <div>
          <div className="mb-4">
            <h2 className="text-lg font-semibold">ควิซท้ายบทความ</h2>
            <p className="text-sm text-muted-foreground">ทดสอบความเข้าใจของคุณ พร้อมคำอธิบายทุกข้อ</p>
          </div>
          <QuizRunner
            title="ควิซบทความ"
            description={article.title}
            questions={safeQuestions}
            subjectName={subj.name}
            backHref={`/articles/${subject}`}
            backLabel="กลับไปยังรายการบทความ"
          />
        </div>
      )}
    </>
  )
}
