import Link from "next/link"
import { createClient } from "@/lib/supabase/server"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { PageHeader } from "@/components/page-header"
import { PlayCircle, BookOpen, Dumbbell, FileCheck2, ArrowRight, Sparkles } from "lucide-react"

const FEATURES = [
  {
    href: "/videos",
    icon: PlayCircle,
    title: "วิดีโอ",
    description: "ดูวิดีโอสอนแบบเข้าใจง่าย พร้อมควิซท้ายคลิป",
    meta: "ดูได้ทุกเวลา",
  },
  {
    href: "/articles",
    icon: BookOpen,
    title: "บทความ",
    description: "อ่านบทสรุปแบบสไลด์ ทีละแนวคิด ไม่ยาวเกินไป",
    meta: "อ่านสบาย · มีควิซตอนจบ",
  },
  {
    href: "/exercises",
    icon: Dumbbell,
    title: "แบบฝึกหัด",
    description: "สุ่มคำถามจากทุกหัวข้อที่เรียน พร้อมคำอธิบายทุกข้อ",
    meta: "เล่นซ้ำได้ไม่จำกัด",
  },
  {
    href: "/test",
    icon: FileCheck2,
    title: "แบบทดสอบ",
    description: "ข้อยากขึ้นกว่าแบบฝึกหัด วัดความเข้าใจจริง",
    meta: "โจทย์ระดับสูง",
  },
] as const

export default async function DashboardPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) {
    // Layout already enforces auth but keep this guard so TS knows user is defined.
    return null
  }

  const [{ count: attemptsCount }, { count: correctCount }, { data: subjects }] = await Promise.all([
    supabase.from("attempts").select("*", { count: "exact", head: true }).eq("user_id", user.id),
    supabase.from("attempts").select("*", { count: "exact", head: true }).eq("user_id", user.id).eq("is_correct", true),
    supabase.from("subjects").select("*").order("order_index"),
  ])

  const accuracy = attemptsCount && attemptsCount > 0 ? Math.round(((correctCount ?? 0) / attemptsCount) * 100) : 0
  const subjectCount = subjects?.length ?? 0

  return (
    <>
      <PageHeader
        eyebrow="วัตถุประสงค์"
        title="ยินดีต้อนรับกลับมา"
        description="เลือกรูปแบบการเรียนที่เหมาะกับคุณ — ดูวิดีโอ อ่านบทความ ฝึกทำโจทย์ หรือวัดผลด้วยแบบทดสอบ"
      />

      {/* Stats */}
      <div className="mb-8 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="text-xs sm:text-sm">คำถามที่เคยทำ</CardDescription>
            <CardTitle className="text-2xl tabular-nums sm:text-3xl">{attemptsCount ?? 0}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="text-xs sm:text-sm">ตอบถูก</CardDescription>
            <CardTitle className="text-2xl tabular-nums sm:text-3xl">{correctCount ?? 0}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="text-xs sm:text-sm">ความแม่นยำ</CardDescription>
            <CardTitle className="text-2xl tabular-nums sm:text-3xl">{accuracy}%</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="text-xs sm:text-sm">วิชาที่เปิด</CardDescription>
            <CardTitle className="text-2xl tabular-nums sm:text-3xl">{subjectCount}</CardTitle>
          </CardHeader>
        </Card>
      </div>

      {/* Features */}
      <div className="mb-3 flex items-center gap-2 text-sm text-muted-foreground">
        <Sparkles className="h-4 w-4" />
        ฟีเจอร์การเรียน
      </div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-4">
        {FEATURES.map((f) => {
          const Icon = f.icon
          return (
            <Link key={f.href} href={f.href} className="group">
              <Card className="h-full transition-colors group-hover:border-foreground/20">
                <CardHeader>
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex h-10 w-10 items-center justify-center rounded-md border bg-muted/40">
                      <Icon className="h-5 w-5" />
                    </div>
                    <ArrowRight className="h-5 w-5 text-muted-foreground transition-transform group-hover:translate-x-1" />
                  </div>
                  <CardTitle className="mt-4 text-lg">{f.title}</CardTitle>
                  <CardDescription className="text-pretty">{f.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <Badge variant="secondary" className="font-normal">
                    {f.meta}
                  </Badge>
                </CardContent>
              </Card>
            </Link>
          )
        })}
      </div>

      {/* Subjects overview */}
      <div className="mt-10">
        <h2 className="mb-3 text-sm font-medium text-muted-foreground">วิชาที่เปิดสอน ({subjectCount})</h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {subjects?.map((s) => (
            <Card key={s.id} className="p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 space-y-0.5">
                  <p className="truncate font-medium">{s.name}</p>
                  <p className="line-clamp-2 text-sm text-muted-foreground text-pretty">{s.description}</p>
                </div>
                <Badge variant="outline" className="shrink-0 font-normal">
                  {s.slug}
                </Badge>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </>
  )
}
