import Link from "next/link"
import { createClient } from "@/lib/supabase/server"
import { PageHeader } from "@/components/page-header"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty"
import { ArrowRight, History as HistoryIcon, RotateCcw, Check, X } from "lucide-react"

export default async function HistoryPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return null

  const [{ data: attempts }, { data: subjects }, { data: questions }] = await Promise.all([
    supabase
      .from("attempts")
      .select("id, question_id, is_correct, created_at")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false }),
    supabase.from("subjects").select("*").order("order_index"),
    supabase.from("questions").select("id, question, subject_id, kind"),
  ])

  const atts = attempts ?? []
  const subs = subjects ?? []
  const qs = questions ?? []
  const qMap = new Map(qs.map((q) => [q.id, q]))

  // Per-subject stats (unique questions, latest correct counts)
  const perSubject = subs.map((s) => {
    const subjectAtts = atts.filter((a) => {
      const q = qMap.get(a.question_id)
      return q?.subject_id === s.id
    })
    // Latest attempt per question
    const latestPerQ = new Map<string, boolean>()
    for (const a of subjectAtts) {
      if (!latestPerQ.has(a.question_id)) latestPerQ.set(a.question_id, a.is_correct)
    }
    const totalQ = latestPerQ.size
    const correctQ = Array.from(latestPerQ.values()).filter(Boolean).length
    const wrongQ = totalQ - correctQ
    return { ...s, totalAttempts: subjectAtts.length, totalQ, correctQ, wrongQ }
  })

  const recent = atts.slice(0, 20)

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="ประวัติการเรียน"
        title="ย้อนดูสิ่งที่คุณทำ"
        description="ดูข้อที่เคยตอบและทำซ้ำเฉพาะข้อที่ยังไม่ผ่าน"
      />

      {atts.length === 0 ? (
        <Empty>
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <HistoryIcon className="h-6 w-6" />
            </EmptyMedia>
            <EmptyTitle>ยังไม่มีประวัติ</EmptyTitle>
            <EmptyDescription>เริ่มทำควิซหรือแบบทดสอบเพื่อบันทึกประวัติการเรียนรู้ของคุณ</EmptyDescription>
          </EmptyHeader>
          <Button asChild>
            <Link href="/exercises">ไปที่แบบฝึกหัด</Link>
          </Button>
        </Empty>
      ) : (
        <>
          <section className="space-y-3">
            <h2 className="text-lg font-semibold">สรุปรายวิชา</h2>
            <div className="grid grid-cols-1 gap-3 sm:gap-4 md:grid-cols-2 xl:grid-cols-3">
              {perSubject
                .filter((s) => s.totalQ > 0)
                .map((s) => {
                  const accuracy = s.totalQ > 0 ? (s.correctQ / s.totalQ) * 100 : 0
                  return (
                    <Card key={s.id}>
                      <CardHeader>
                        <CardTitle className="flex items-center justify-between text-base">
                          <span>{s.name}</span>
                          <Badge variant="outline" className="tabular-nums">
                            {s.correctQ}/{s.totalQ}
                          </Badge>
                        </CardTitle>
                        <CardDescription>ทำทั้งหมด {s.totalAttempts} ครั้ง</CardDescription>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        <Progress value={accuracy} className="h-2" />
                        <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                          <span className="text-muted-foreground tabular-nums">{accuracy.toFixed(0)}% แม่นยำ</span>
                          {s.wrongQ > 0 ? (
                            <Button asChild size="sm" variant="outline" className="gap-1.5 bg-transparent">
                              <Link href={`/history/review/${s.slug}`}>
                                <RotateCcw className="h-3.5 w-3.5" />
                                ทำซ้ำ {s.wrongQ} ข้อ
                              </Link>
                            </Button>
                          ) : (
                            <Badge variant="secondary" className="gap-1">
                              <Check className="h-3 w-3" />
                              ผ่านครบทุกข้อ
                            </Badge>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  )
                })}
            </div>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-semibold">กิจกรรมล่าสุด</h2>
            <Card>
              <CardContent className="divide-y p-0">
                {recent.map((a) => {
                  const q = qMap.get(a.question_id)
                  const subj = q ? subs.find((s) => s.id === q.subject_id) : null
                  return (
                    <div
                      key={a.id}
                      className="flex items-start gap-3 p-4"
                    >
                      <div
                        className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${
                          a.is_correct
                            ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300"
                            : "bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300"
                        }`}
                      >
                        {a.is_correct ? <Check className="h-3.5 w-3.5" /> : <X className="h-3.5 w-3.5" />}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm text-pretty">{q?.question ?? "—"}</p>
                        <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                          {subj && <Badge variant="outline">{subj.name}</Badge>}
                          {q && <Badge variant="outline">{q.kind === "test" ? "ทดสอบ" : "ควิซ"}</Badge>}
                          <span>
                            {new Date(a.created_at).toLocaleString("th-TH", {
                              dateStyle: "short",
                              timeStyle: "short",
                            })}
                          </span>
                        </div>
                      </div>
                    </div>
                  )
                })}
              </CardContent>
            </Card>
          </section>
        </>
      )}
    </div>
  )
}
