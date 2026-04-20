import Link from "next/link"
import { createClient } from "@/lib/supabase/server"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Users, FolderTree, PlayCircle, BookOpen, HelpCircle, ArrowRight } from "lucide-react"

export default async function AdminHomePage() {
  const supabase = await createClient()
  const [
    { count: userCount },
    { count: subjectCount },
    { count: videoCount },
    { count: articleCount },
    { count: questionCount },
    { count: attemptCount },
    { count: correctCount },
    { data: topMissed },
    { data: subjectBreakdown },
  ] = await Promise.all([
    supabase.from("profiles").select("*", { count: "exact", head: true }),
    supabase.from("subjects").select("*", { count: "exact", head: true }),
    supabase.from("videos").select("*", { count: "exact", head: true }),
    supabase.from("articles").select("*", { count: "exact", head: true }),
    supabase.from("questions").select("*", { count: "exact", head: true }),
    supabase.from("attempts").select("*", { count: "exact", head: true }),
    supabase.from("attempts").select("*", { count: "exact", head: true }).eq("is_correct", true),
    // Top missed questions: group attempts by question, count wrong ones, join question text.
    supabase
      .from("attempts")
      .select("question_id, is_correct, questions(question)")
      .eq("is_correct", false)
      .limit(500),
    supabase.from("subjects").select("id, name, slug").order("order_index"),
  ])

  const accuracy = attemptCount && attemptCount > 0 ? Math.round(((correctCount ?? 0) / attemptCount) * 100) : 0

  // Aggregate top-missed in memory (small dataset).
  const missedMap = new Map<string, { qid: string; text: string; count: number }>()
  for (const a of (topMissed as unknown as Array<{ question_id: string; questions: { question: string } | null }>) ??
    []) {
    if (!a.questions) continue
    const entry = missedMap.get(a.question_id) ?? { qid: a.question_id, text: a.questions.question, count: 0 }
    entry.count += 1
    missedMap.set(a.question_id, entry)
  }
  const topMissedSorted = Array.from(missedMap.values())
    .sort((a, b) => b.count - a.count)
    .slice(0, 5)

  const stats = [
    { label: "ผู้ใช้", value: userCount ?? 0, icon: Users, href: "/admin/users" },
    { label: "วิชา", value: subjectCount ?? 0, icon: FolderTree, href: "/admin/subjects" },
    { label: "วิดีโอ", value: videoCount ?? 0, icon: PlayCircle, href: "/admin/videos" },
    { label: "บทความ", value: articleCount ?? 0, icon: BookOpen, href: "/admin/articles" },
    { label: "คำถาม", value: questionCount ?? 0, icon: HelpCircle, href: "/admin/questions" },
  ]

  return (
    <>
      <div className="mb-8 space-y-2">
        <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">หลังบ้าน</p>
        <h1 className="text-balance text-2xl font-semibold tracking-tight md:text-3xl">ภาพรวมระบบ</h1>
        <p className="text-pretty text-muted-foreground">
          จัดการวิชา คอนเทนต์ คำถาม และดูสถิติการใช้งานของผู้เรียน
        </p>
      </div>

      <div className="mb-8 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-5">
        {stats.map((s) => {
          const Icon = s.icon
          return (
            <Link key={s.label} href={s.href}>
              <Card className="h-full transition-colors hover:border-foreground/20">
                <CardHeader className="pb-2">
                  <div className="flex items-start justify-between gap-2">
                    <CardDescription className="text-xs">{s.label}</CardDescription>
                    <Icon className="h-4 w-4 text-muted-foreground" />
                  </div>
                  <CardTitle className="text-2xl tabular-nums sm:text-3xl">{s.value}</CardTitle>
                </CardHeader>
              </Card>
            </Link>
          )
        })}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">สถิติการทำคำถาม</CardTitle>
            <CardDescription>ภาพรวมทุกผู้ใช้</CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-3 gap-3 text-sm">
            <div>
              <p className="text-xs text-muted-foreground">ครั้ง</p>
              <p className="text-xl font-semibold tabular-nums">{attemptCount ?? 0}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">ถูก</p>
              <p className="text-xl font-semibold tabular-nums">{correctCount ?? 0}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">ความแม่นยำ</p>
              <p className="text-xl font-semibold tabular-nums">{accuracy}%</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">วิชาในระบบ</CardTitle>
            <CardDescription>
              {subjectCount ?? 0} วิชา —{" "}
              <Link href="/admin/subjects" className="underline underline-offset-4">
                จัดการ
              </Link>
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2">
            {subjectBreakdown?.map((s) => (
              <Badge key={s.id} variant="outline" className="font-normal">
                {s.name}
              </Badge>
            ))}
          </CardContent>
        </Card>
      </div>

      <Card className="mt-4">
        <CardHeader>
          <CardTitle className="text-base">5 คำถามที่คนตอบผิดบ่อยที่สุด</CardTitle>
          <CardDescription>อาจต้องปรับคำอธิบายหรือตัวเลือกให้ชัดขึ้น</CardDescription>
        </CardHeader>
        <CardContent>
          {topMissedSorted.length === 0 ? (
            <p className="text-sm text-muted-foreground">ยังไม่มีข้อมูลเพียงพอ</p>
          ) : (
            <ul className="divide-y">
              {topMissedSorted.map((m, i) => (
                <li key={m.qid} className="flex items-start justify-between gap-3 py-2.5">
                  <div className="flex min-w-0 items-start gap-3">
                    <span className="mt-0.5 w-5 shrink-0 text-sm font-medium tabular-nums text-muted-foreground">
                      {i + 1}.
                    </span>
                    <p className="text-sm leading-relaxed text-pretty">{m.text}</p>
                  </div>
                  <Badge variant="secondary" className="shrink-0 tabular-nums font-normal">
                    ผิด {m.count} ครั้ง
                  </Badge>
                </li>
              ))}
            </ul>
          )}
          <div className="mt-4">
            <Button asChild variant="outline" size="sm" className="gap-2 bg-transparent">
              <Link href="/admin/questions">
                จัดการคำถาม
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </>
  )
}
