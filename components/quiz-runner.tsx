"use client"

import { useMemo, useState, useTransition } from "react"
import Link from "next/link"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { cn } from "@/lib/utils"
import { Check, X, Lightbulb, ArrowRight, RotateCcw, Loader2, AlertCircle, Sparkles, ChevronUp } from "lucide-react"
import type { Question } from "@/lib/types"
import { saveAttempt } from "@/app/(app)/quiz-actions"
import { TutorChat } from "@/components/tutor-chat"

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

export function QuizRunner({
  title,
  description,
  questions,
  backHref,
  backLabel = "กลับ",
  shuffleQuestions = true,
  subjectName,
}: {
  title: string
  description?: string
  questions: Question[]
  backHref?: string
  backLabel?: string
  shuffleQuestions?: boolean
  subjectName?: string
}) {
  // Track a "run" counter so restart creates a fresh shuffled order + resets state.
  const [runId, setRunId] = useState(0)
  const ordered = useMemo(
    () => (shuffleQuestions ? shuffle(questions) : questions),
    // Re-shuffle whenever runId changes. questions reference usually stable across renders.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [runId, questions],
  )

  const [index, setIndex] = useState(0)
  const [selected, setSelected] = useState<number | null>(null)
  const [revealed, setRevealed] = useState(false)
  const [score, setScore] = useState(0)
  const [finished, setFinished] = useState(false)
  const [saveError, setSaveError] = useState<string | null>(null)
  const [tutorOpen, setTutorOpen] = useState(false)
  const [isPending, startTransition] = useTransition()

  if (ordered.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>ยังไม่มีคำถาม</CardTitle>
          <CardDescription>เนื้อหาส่วนนี้ยังไม่มีคำถามให้ฝึก</CardDescription>
        </CardHeader>
        <CardContent>
          {backHref && (
            <Button asChild variant="outline">
              <Link href={backHref}>{backLabel}</Link>
            </Button>
          )}
        </CardContent>
      </Card>
    )
  }

  const q = ordered[index]
  const isLast = index === ordered.length - 1
  const progress = ((index + (revealed ? 1 : 0)) / ordered.length) * 100

  const handleSelect = (i: number) => {
    if (revealed) return
    setSelected(i)
  }

  const handleCheck = () => {
    if (selected === null) return
    const correct = selected === q.correct_index
    if (correct) setScore((s) => s + 1)
    setRevealed(true)
    setSaveError(null)
    startTransition(async () => {
      const res = await saveAttempt(q.id, selected, correct)
      if (res?.error) setSaveError(res.error)
    })
  }

  const handleNext = () => {
    if (isLast) {
      setFinished(true)
      return
    }
    setIndex((i) => i + 1)
    setSelected(null)
    setRevealed(false)
    setSaveError(null)
    setTutorOpen(false)
  }

  const handleRestart = () => {
    setRunId((n) => n + 1)
    setIndex(0)
    setSelected(null)
    setRevealed(false)
    setScore(0)
    setFinished(false)
    setSaveError(null)
    setTutorOpen(false)
  }

  if (finished) {
    const pct = Math.round((score / ordered.length) * 100)
    return (
      <Card className="animate-scale-in">
        <CardHeader>
          <Badge variant="secondary" className="w-fit font-normal">
            สรุปผล
          </Badge>
          <CardTitle className="mt-2 text-2xl">เสร็จแล้ว!</CardTitle>
          <CardDescription>
            คุณตอบถูก {score} จาก {ordered.length} ข้อ ({pct}%)
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-3 sm:flex-row">
          <Button onClick={handleRestart} variant="default" className="w-full gap-2 sm:w-auto">
            <RotateCcw className="h-4 w-4" />
            ทำอีกครั้ง (สุ่มใหม่)
          </Button>
          {backHref && (
            <Button asChild variant="outline" className="w-full sm:w-auto bg-transparent">
              <Link href={backHref}>{backLabel}</Link>
            </Button>
          )}
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{title}</p>
            {description && (
              <p className="truncate text-sm text-muted-foreground sm:text-pretty sm:whitespace-normal">
                {description}
              </p>
            )}
          </div>
          <Badge variant="outline" className="shrink-0 tabular-nums">
            {index + 1} / {ordered.length}
          </Badge>
        </div>
        <Progress value={progress} className="h-1.5" />
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg leading-snug text-pretty sm:text-xl">{q.question}</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-2.5">
          {q.options.map((opt, i) => {
            const isSelected = selected === i
            const isCorrect = i === q.correct_index
            const showCorrect = revealed && isCorrect
            const showWrong = revealed && isSelected && !isCorrect
            return (
              <button
                key={i}
                type="button"
                onClick={() => handleSelect(i)}
                disabled={revealed}
                className={cn(
                  "flex items-start gap-3 rounded-lg border bg-card p-3.5 text-left text-sm transition-colors",
                  !revealed && "hover:bg-muted/50",
                  !revealed && isSelected && "border-foreground bg-muted/50",
                  showCorrect && "border-emerald-500/60 bg-emerald-500/10",
                  showWrong && "border-destructive/60 bg-destructive/10",
                  revealed && !isSelected && !isCorrect && "opacity-60",
                )}
              >
                <span
                  className={cn(
                    "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border text-xs font-medium",
                    !revealed && isSelected && "border-foreground bg-foreground text-background",
                    showCorrect && "border-emerald-600 bg-emerald-600 text-white",
                    showWrong && "border-destructive bg-destructive text-destructive-foreground",
                  )}
                >
                  {showCorrect ? (
                    <Check className="h-3 w-3" />
                  ) : showWrong ? (
                    <X className="h-3 w-3" />
                  ) : (
                    String.fromCharCode(65 + i)
                  )}
                </span>
                <span className="flex-1 leading-relaxed">{opt}</span>
              </button>
            )
          })}

          {revealed && (
            <div
              role="status"
              aria-live="polite"
              className="animate-fade-up mt-2 rounded-lg border border-border bg-muted/40 p-4"
            >
              <div className="flex items-start gap-2.5">
                <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-background">
                  <Lightbulb className="h-4 w-4" />
                </div>
                <div className="min-w-0 space-y-1">
                  <p className="text-sm font-medium">
                    {selected === q.correct_index ? "ถูกต้อง!" : "ยังไม่ถูก — ไม่เป็นไร ลองเข้าใจเหตุผล"}
                  </p>
                  <p className="text-sm leading-relaxed text-muted-foreground text-pretty">{q.explanation}</p>
                  {isPending && (
                    <p className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
                      <Loader2 className="h-3 w-3 animate-spin" />
                      กำลังบันทึกผล...
                    </p>
                  )}
                  {saveError && (
                    <p className="mt-1 flex items-center gap-1.5 text-xs text-destructive">
                      <AlertCircle className="h-3 w-3" />
                      บันทึกไม่สำเร็จ: {saveError}
                    </p>
                  )}
                  <div className="pt-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setTutorOpen((v) => !v)}
                      className="gap-1.5 bg-transparent"
                      aria-expanded={tutorOpen}
                      aria-controls={`tutor-${q.id}`}
                    >
                      {tutorOpen ? <ChevronUp className="h-3.5 w-3.5" /> : <Sparkles className="h-3.5 w-3.5" />}
                      {tutorOpen ? "ปิดแชท" : "ถาม AI เพิ่ม"}
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {revealed && tutorOpen && (
            <div id={`tutor-${q.id}`} className="animate-fade-up mt-2">
              <TutorChat
                compact
                context={{
                  subject: subjectName,
                  question: q.question,
                  correctAnswer: q.options[q.correct_index],
                  explanation: q.explanation,
                }}
                suggestions={[
                  "อธิบายเหตุผลที่คำตอบนี้ถูกแบบง่าย ๆ",
                  "ทำไมตัวเลือกอื่นถึงผิด?",
                  "ขอโจทย์คล้าย ๆ มาฝึกเพิ่ม 1 ข้อ",
                ]}
              />
            </div>
          )}

          <div className="mt-3 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            {!revealed ? (
              <Button onClick={handleCheck} disabled={selected === null} className="w-full sm:w-auto">
                ตรวจคำตอบ
              </Button>
            ) : (
              <Button onClick={handleNext} className="w-full gap-2 sm:w-auto">
                {isLast ? "ดูผล" : "ข้อถัดไป"}
                <ArrowRight className="h-4 w-4" />
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
