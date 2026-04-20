import { createClient } from "@/lib/supabase/server"
import { requireAdmin } from "@/lib/admin"
import { AdminHeader } from "@/components/admin/admin-header"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { AlertTriangle, TrendingUp, Users } from "lucide-react"

export default async function AnalyticsPage() {
  await requireAdmin()
  const supabase = await createClient()

  const [{ data: attempts }, { data: subjects }, { data: questions }] = await Promise.all([
    supabase.from("attempts").select("question_id, is_correct, user_id, created_at"),
    supabase.from("subjects").select("*").order("order_index"),
    supabase.from("questions").select("id, question, subject_id, kind, difficulty"),
  ])

  const atts = attempts ?? []
  const qs = questions ?? []
  const subs = subjects ?? []

  // Per-question stats
  const perQuestion = new Map<string, { total: number; correct: number }>()
  for (const a of atts) {
    const cur = perQuestion.get(a.question_id) ?? { total: 0, correct: 0 }
    cur.total++
    if (a.is_correct) cur.correct++
    perQuestion.set(a.question_id, cur)
  }

  // Hardest questions (lowest accuracy, min 3 attempts)
  const hardest = qs
    .map((q) => {
      const s = perQuestion.get(q.id) ?? { total: 0, correct: 0 }
      const accuracy = s.total > 0 ? (s.correct / s.total) * 100 : 0
      return { ...q, total: s.total, correct: s.correct, accuracy }
    })
    .filter((q) => q.total >= 3)
    .sort((a, b) => a.accuracy - b.accuracy)
    .slice(0, 10)

  // Per-subject stats
  const perSubject = subs.map((s) => {
    const subjectQs = new Set(qs.filter((q) => q.subject_id === s.id).map((q) => q.id))
    const subjectAtts = atts.filter((a) => subjectQs.has(a.question_id))
    const correct = subjectAtts.filter((a) => a.is_correct).length
    return {
      ...s,
      attempts: subjectAtts.length,
      correct,
      accuracy: subjectAtts.length > 0 ? (correct / subjectAtts.length) * 100 : 0,
    }
  })

  // Active users (last 7 days)
  const weekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000
  const activeUsers = new Set(atts.filter((a) => new Date(a.created_at).getTime() >= weekAgo).map((a) => a.user_id))

  const totalAttempts = atts.length
  const overallAccuracy = totalAttempts > 0 ? ((atts.filter((a) => a.is_correct).length / totalAttempts) * 100).toFixed(1) : "0"

  return (
    <div className="space-y-6">
      <AdminHeader title="Analytics" description="สถิติการใช้งานและคุณภาพคำถาม" />

      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <StatCard title="คำตอบทั้งหมด" value={totalAttempts.toLocaleString()} icon={TrendingUp} />
        <StatCard title="ความแม่นยำรวม" value={`${overallAccuracy}%`} icon={TrendingUp} />
        <StatCard title="ผู้ใช้แอคทีฟ (7 วัน)" value={activeUsers.size.toLocaleString()} icon={Users} />
        <StatCard title="คำถามทั้งหมด" value={qs.length.toLocaleString()} icon={TrendingUp} />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>ภาพรวมรายวิชา</CardTitle>
          <CardDescription>อัตราการตอบถูกของแต่ละวิชา</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {perSubject.length === 0 ? (
            <p className="text-sm text-muted-foreground">ยังไม่มีข้อมูล</p>
          ) : (
            perSubject.map((s) => (
              <div key={s.id} className="space-y-1.5">
                <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                  <span className="font-medium">{s.name}</span>
                  <span className="text-muted-foreground tabular-nums">
                    {s.correct}/{s.attempts} · {s.accuracy.toFixed(1)}%
                  </span>
                </div>
                <Progress value={s.accuracy} className="h-2" />
              </div>
            ))
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4" />
            คำถามที่ยากที่สุด
          </CardTitle>
          <CardDescription>ข้อที่อัตราตอบถูกต่ำ (อย่างน้อย 3 ครั้ง) — พิจารณาปรับปรุง</CardDescription>
        </CardHeader>
        <CardContent>
          {hardest.length === 0 ? (
            <p className="text-sm text-muted-foreground">ยังไม่มีข้อมูลเพียงพอ</p>
          ) : (
            <ul className="space-y-3">
              {hardest.map((q) => {
                const subj = subs.find((s) => s.id === q.subject_id)
                return (
                  <li key={q.id} className="flex flex-col gap-2 border-b pb-3 last:border-0 last:pb-0 sm:flex-row sm:items-start sm:justify-between">
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-pretty">{q.question}</p>
                      <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                        <Badge variant="outline">{subj?.name ?? "—"}</Badge>
                        <Badge variant="outline">{q.kind === "test" ? "ทดสอบ" : "ควิซ"}</Badge>
                        <span className="tabular-nums">
                          {q.correct}/{q.total} ถูก
                        </span>
                      </div>
                    </div>
                    <div className="w-full sm:w-32">
                      <Progress value={q.accuracy} className="h-2" />
                      <p className="mt-1 text-right text-xs text-muted-foreground tabular-nums">
                        {q.accuracy.toFixed(1)}%
                      </p>
                    </div>
                  </li>
                )
              })}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

function StatCard({
  title,
  value,
  icon: Icon,
}: {
  title: string
  value: string
  icon: React.ComponentType<{ className?: string }>
}) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">{title}</CardTitle>
        <Icon className="h-4 w-4 text-muted-foreground" />
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-semibold tabular-nums">{value}</div>
      </CardContent>
    </Card>
  )
}
