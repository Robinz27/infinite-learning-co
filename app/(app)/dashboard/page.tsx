import Link from "next/link"
import { PageHeader } from "@/components/page-header"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { createClient } from "@/lib/supabase/server"
import {
  PlayCircle,
  BookOpen,
  Dumbbell,
  FileCheck2,
  ArrowRight,
  Sparkles,
  Flame,
  Target,
  History,
  CheckCircle2,
  Lock,
} from "lucide-react"
import { computeBadges, computeStreak, type AttemptLite } from "@/lib/stats"

const FEATURES = [
  {
    href: "/videos",
    icon: PlayCircle,
    title: "วิดีโอ",
    description: "ดูบทเรียนวิดีโอพร้อมควิซสั้นท้ายคลิปเช็คความเข้าใจ",
  },
  {
    href: "/articles",
    icon: BookOpen,
    title: "บทความ",
    description: "อ่านบทความแบบสไลด์ทีละหัวข้อ ปิดท้ายด้วยควิซทบทวน",
  },
  {
    href: "/exercises",
    icon: Dumbbell,
    title: "แบบฝึกหัด",
    description: "ฝึกทำโจทย์แบบสุ่มจากทุกหัวข้อที่เคยเรียน",
  },
  {
    href: "/test",
    icon: FileCheck2,
    title: "แบบทดสอบ",
    description: "ข้อสอบที่ยากขึ้นเพื่อวัดผลหลังเรียนครบ",
  },
]

/**
 * Count perfect runs: groups of >=3 attempts within a 15-minute window where
 * all were correct. Start a new group whenever the gap exceeds the window.
 */
function countPerfectRuns(attempts: AttemptLite[]): number {
  const sorted = [...attempts].sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime())
  const windowMs = 15 * 60 * 1000
  let count = 0
  let groupStart = -Infinity
  let groupSize = 0
  let allCorrect = true
  for (const a of sorted) {
    const t = new Date(a.created_at).getTime()
    if (t - groupStart > windowMs) {
      if (groupSize >= 3 && allCorrect) count++
      groupStart = t
      groupSize = 1
      allCorrect = a.is_correct
    } else {
      groupSize++
      if (!a.is_correct) allCorrect = false
    }
  }
  if (groupSize >= 3 && allCorrect) count++
  return count
}

export default async function DashboardPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return null

  const [{ data: profile }, { data: attemptsData }, { data: subjects }, { data: questions }] = await Promise.all([
    supabase.from("profiles").select("display_name").eq("id", user.id).maybeSingle(),
    supabase.from("attempts").select("question_id, is_correct, created_at").eq("user_id", user.id),
    supabase.from("subjects").select("*").order("order_index"),
    supabase.from("questions").select("id, subject_id"),
  ])

  const attempts = (attemptsData ?? []) as AttemptLite[]
  const subs = subjects ?? []
  const qs = questions ?? []

  const attemptsCount = attempts.length
  const correctCount = attempts.filter((a) => a.is_correct).length
  const accuracy = attemptsCount > 0 ? (correctCount / attemptsCount) * 100 : 0
  const streak = computeStreak(attempts)

  // Latest-per-question correctness
  const latestPerQ = new Map<string, boolean>()
  for (const a of [...attempts].sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())) {
    if (!latestPerQ.has(a.question_id)) latestPerQ.set(a.question_id, a.is_correct)
  }

  const perSubject = subs.map((s) => {
    const questionIds = qs.filter((q) => q.subject_id === s.id).map((q) => q.id)
    const total = questionIds.length
    const answeredCorrect = questionIds.filter((id) => latestPerQ.get(id) === true).length
    const attempted = questionIds.filter((id) => latestPerQ.has(id)).length
    return {
      ...s,
      total,
      answeredCorrect,
      attempted,
      progress: total > 0 ? (answeredCorrect / total) * 100 : 0,
    }
  })

  const subjectsStarted = perSubject.filter((s) => s.attempted > 0).length
  const uniqueQuestionsCorrect = Array.from(latestPerQ.entries()).filter(([, v]) => v).length
  const perfectRuns = countPerfectRuns(attempts)

  const badges = computeBadges({
    attempts,
    uniqueQuestionsCorrect,
    perfectRuns,
    streak,
    subjectsStarted,
  })

  const earnedCount = badges.filter((b) => b.earned).length
  const displayName = profile?.display_name ?? user.email?.split("@")[0] ?? "ผู้ใช้"

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="ภาพรวม"
        title={`ยินดีต้อนรับ, ${displayName}`}
        description="เลือกสิ่งที่อยากทำต่อได้เลย — ทุกอย่างมีคำอธิบายประกอบเสมอ"
      />

      <section className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <StatCard icon={Flame} label="Streak" value={`${streak} วัน`} hint="เข้ามาเรียนติดต่อกัน" />
        <StatCard
          icon={Target}
          label="ความแม่นยำ"
          value={`${accuracy.toFixed(0)}%`}
          hint={`${correctCount}/${attemptsCount} ข้อ`}
        />
        <StatCard icon={Sparkles} label="Badges" value={`${earnedCount}/${badges.length}`} hint="เหรียญที่ได้" />
        <StatCard
          icon={History}
          label="วิชาที่เรียน"
          value={`${subjectsStarted}/${subs.length}`}
          hint="วิชาที่เริ่มแล้ว"
        />
      </section>

      <section className="space-y-3">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Sparkles className="h-4 w-4" />
          เรียนต่อ
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-4">
          {FEATURES.map((f) => (
            <Link key={f.href} href={f.href} className="group">
              <Card className="card-hover h-full hover:border-foreground/20 hover:bg-muted/30">
                <CardHeader>
                  <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-md border bg-muted/50 transition-transform duration-200 group-hover:-rotate-3 group-hover:scale-105">
                    <f.icon className="h-5 w-5" />
                  </div>
                  <CardTitle className="text-base">{f.title}</CardTitle>
                  <CardDescription className="text-pretty">{f.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <span className="inline-flex items-center gap-1.5 text-sm font-medium">
                    เริ่มเลย
                    <ArrowRight className="arrow-nudge h-4 w-4" />
                  </span>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </section>

      {subs.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-lg font-semibold">ความก้าวหน้ารายวิชา</h2>
          <Card>
            <CardContent className="space-y-5 pt-6">
              {perSubject.map((s) => (
                <div key={s.id} className="space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-medium">{s.name}</span>
                      {s.attempted === 0 && (
                        <Badge variant="outline" className="text-xs">
                          ยังไม่เริ่ม
                        </Badge>
                      )}
                    </div>
                    <span className="text-sm text-muted-foreground tabular-nums">
                      {s.answeredCorrect}/{s.total}
                    </span>
                  </div>
                  <Progress value={s.progress} className="h-2" />
                </div>
              ))}
            </CardContent>
          </Card>
        </section>
      )}

      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">Badges</h2>
          <Button asChild variant="ghost" size="sm" className="gap-1">
            <Link href="/history">ดูประวัติ</Link>
          </Button>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {badges.map((b) => {
            const Icon = b.icon
            return (
              <Card
                key={b.id}
                className={b.earned ? "border-primary/40 bg-primary/5" : "opacity-80"}
                aria-label={`${b.name}${b.earned ? " ปลดล็อคแล้ว" : " ยังไม่ปลดล็อค"}`}
              >
                <CardContent className="space-y-3 p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-md border ${
                        b.earned
                          ? "border-primary/40 bg-primary/10 text-primary"
                          : "bg-muted/40 text-muted-foreground"
                      }`}
                    >
                      {b.earned ? <Icon className="h-4 w-4" /> : <Lock className="h-4 w-4" />}
                    </div>
                    {b.earned && <CheckCircle2 className="h-4 w-4 text-primary" />}
                  </div>
                  <div>
                    <p className="text-sm font-medium">{b.name}</p>
                    <p className="text-xs text-muted-foreground text-pretty">{b.description}</p>
                  </div>
                  {!b.earned && (
                    <div className="space-y-1">
                      <Progress value={b.progress} className="h-1" />
                      <p className="text-xs text-muted-foreground tabular-nums">{b.detail}</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            )
          })}
        </div>
      </section>
    </div>
  )
}

function StatCard({
  icon: Icon,
  label,
  value,
  hint,
}: {
  icon: React.ComponentType<{ className?: string }>
  label: string
  value: string
  hint?: string
}) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">{label}</CardTitle>
        <Icon className="h-4 w-4 text-muted-foreground" />
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-semibold tabular-nums">{value}</div>
        {hint && <p className="mt-1 text-xs text-muted-foreground">{hint}</p>}
      </CardContent>
    </Card>
  )
}
