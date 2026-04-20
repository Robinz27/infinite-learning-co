import { notFound } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { QuizRunner } from "@/components/quiz-runner"
import { PageHeader } from "@/components/page-header"
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty"
import { Button } from "@/components/ui/button"
import { CheckCircle2 } from "lucide-react"
import Link from "next/link"
import type { Question } from "@/lib/types"

export default async function ReviewModePage({ params }: { params: Promise<{ subject: string }> }) {
  const { subject } = await params
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return null

  const { data: subj } = await supabase.from("subjects").select("*").eq("slug", subject).maybeSingle()
  if (!subj) notFound()

  // Get latest attempt per question for this user within this subject
  const { data: attempts } = await supabase
    .from("attempts")
    .select("question_id, is_correct, created_at")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })

  const latestPerQ = new Map<string, boolean>()
  for (const a of attempts ?? []) {
    if (!latestPerQ.has(a.question_id)) latestPerQ.set(a.question_id, a.is_correct)
  }
  const wrongIds = Array.from(latestPerQ.entries())
    .filter(([, correct]) => !correct)
    .map(([id]) => id)

  if (wrongIds.length === 0) {
    return (
      <div className="space-y-6">
        <PageHeader eyebrow={`รีวิว · ${subj.name}`} title="ทำซ้ำข้อที่พลาด" description="ทำซ้ำเฉพาะข้อที่ยังตอบไม่ถูก" />
        <Empty>
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <CheckCircle2 className="h-6 w-6" />
            </EmptyMedia>
            <EmptyTitle>ไม่มีข้อที่ต้องรีวิว</EmptyTitle>
            <EmptyDescription>คุณตอบถูกล่าสุดทุกข้อในวิชา {subj.name} แล้ว เก่งมาก!</EmptyDescription>
          </EmptyHeader>
          <Button asChild>
            <Link href="/history">กลับไปหน้าประวัติ</Link>
          </Button>
        </Empty>
      </div>
    )
  }

  const { data: questions } = await supabase
    .from("questions")
    .select("*")
    .eq("subject_id", subj.id)
    .in("id", wrongIds)

  const safeQuestions = (Array.isArray(questions) ? questions : []).filter(
    (q) => Array.isArray(q.options) && q.options.length >= 2,
  ) as Question[]

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={`รีวิว · ${subj.name}`}
        title="ทำซ้ำข้อที่พลาด"
        description={`${safeQuestions.length} ข้อที่คุณยังตอบไม่ถูก — อ่านคำอธิบายให้ละเอียดก่อนลองใหม่`}
      />
      <QuizRunner
        title={`รีวิว · ${subj.name}`}
        questions={safeQuestions}
        subjectName={subj.name}
        shuffleQuestions={true}
        backHref="/history"
        backLabel="กลับหน้าประวัติ"
      />
    </div>
  )
}
