import Link from "next/link"
import { notFound } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { Button } from "@/components/ui/button"
import { ArrowLeft } from "lucide-react"
import { QuizRunner } from "@/components/quiz-runner"
import type { Question } from "@/lib/types"

const QUIZ_SIZE = 5

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

export default async function ExerciseRunnerPage({
  params,
}: {
  params: Promise<{ subject: string }>
}) {
  const { subject } = await params
  const supabase = await createClient()
  const { data: subj } = await supabase.from("subjects").select("*").eq("slug", subject).maybeSingle()
  if (!subj) notFound()

  const { data: pool } = await supabase
    .from("questions")
    .select("*")
    .eq("subject_id", subj.id)
    .eq("kind", "quiz")

  const questions = shuffle((pool ?? []) as Question[]).slice(0, QUIZ_SIZE)

  return (
    <>
      <Button asChild variant="ghost" size="sm" className="mb-4 -ml-2 gap-1.5">
        <Link href="/exercises">
          <ArrowLeft className="h-4 w-4" /> เลือกวิชา
        </Link>
      </Button>

      <div className="mb-6 space-y-2">
        <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">แบบฝึกหัด · {subj.name}</p>
        <h1 className="text-balance text-2xl font-semibold tracking-tight md:text-3xl">ฝึกทำโจทย์แบบสุ่ม</h1>
        <p className="text-pretty text-muted-foreground">
          สุ่ม {Math.min(QUIZ_SIZE, questions.length)} ข้อจากคลังของ {subj.name} — กด &quot;ทำอีกครั้ง&quot; เมื่อจบเพื่อสุ่มชุดใหม่
        </p>
      </div>

      <QuizRunner
        title={`แบบฝึกหัด · ${subj.name}`}
        questions={questions}
        subjectName={subj.name}
        shuffleQuestions={false}
        backHref="/exercises"
        backLabel="กลับไปเลือกวิชา"
      />
    </>
  )
}
