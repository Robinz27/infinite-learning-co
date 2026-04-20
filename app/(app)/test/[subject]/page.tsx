import Link from "next/link"
import { notFound } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { Button } from "@/components/ui/button"
import { ArrowLeft } from "lucide-react"
import { QuizRunner } from "@/components/quiz-runner"
import type { Question } from "@/lib/types"

export default async function TestRunnerPage({
  params,
}: {
  params: Promise<{ subject: string }>
}) {
  const { subject } = await params
  const supabase = await createClient()
  const { data: subj } = await supabase.from("subjects").select("*").eq("slug", subject).maybeSingle()
  if (!subj) notFound()

  const { data: questions } = await supabase
    .from("questions")
    .select("*")
    .eq("subject_id", subj.id)
    .eq("kind", "test")
    .order("created_at")

  const safeQuestions = (Array.isArray(questions) ? questions : []).filter(
    (q) => Array.isArray(q.options) && q.options.length >= 2,
  ) as Question[]

  return (
    <>
      <Button asChild variant="ghost" size="sm" className="mb-4 -ml-2 gap-1.5">
        <Link href="/test">
          <ArrowLeft className="h-4 w-4" /> เลือกวิชา
        </Link>
      </Button>

      <div className="mb-6 space-y-2">
        <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">แบบทดสอบ · {subj.name}</p>
        <h1 className="text-balance text-2xl font-semibold tracking-tight md:text-3xl">
          แบบทดสอบ {subj.name}
        </h1>
        <p className="text-pretty text-muted-foreground">
          {safeQuestions.length} ข้อ ระดับยาก — อ่านคำอธิบายแต่ละข้อเพื่อต่อยอดความเข้าใจ
        </p>
      </div>

      <QuizRunner
        title={`แบบทดสอบ · ${subj.name}`}
        questions={safeQuestions}
        subjectName={subj.name}
        shuffleQuestions={false}
        backHref="/test"
        backLabel="กลับไปเลือกวิชา"
      />
    </>
  )
}
