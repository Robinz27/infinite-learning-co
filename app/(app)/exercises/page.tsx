import Link from "next/link"
import { createClient } from "@/lib/supabase/server"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { PageHeader } from "@/components/page-header"
import { ArrowRight, Dumbbell } from "lucide-react"

export default async function ExercisesIndexPage() {
  const supabase = await createClient()
  const [{ data: subjects }, { data: questions }] = await Promise.all([
    supabase.from("subjects").select("*").order("order_index"),
    supabase.from("questions").select("id, subject_id").eq("kind", "quiz"),
  ])

  const counts = new Map<string, number>()
  questions?.forEach((q) => counts.set(q.subject_id, (counts.get(q.subject_id) ?? 0) + 1))

  return (
    <>
      <PageHeader
        eyebrow="แบบฝึกหัด"
        title="ฝึกทำโจทย์จากทุกหัวข้อ"
        description="เลือกวิชา แล้วสุ่มโจทย์จากทุกเรื่องที่คุณเคยเรียน พร้อมคำอธิบายทุกข้อ"
      />
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
        {subjects?.map((s) => (
          <Link key={s.id} href={`/exercises/${s.slug}`} className="group">
            <Card className="h-full transition-colors group-hover:border-foreground/20">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex h-10 w-10 items-center justify-center rounded-md border bg-muted/40">
                    <Dumbbell className="h-5 w-5" />
                  </div>
                  <ArrowRight className="h-5 w-5 text-muted-foreground transition-transform group-hover:translate-x-1" />
                </div>
                <CardTitle className="mt-4">{s.name}</CardTitle>
                <CardDescription className="text-pretty">
                  สุ่มโจทย์จากทุกบทเรียน — ฝึกทำได้ไม่จำกัด
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">โจทย์ในคลัง {counts.get(s.id) ?? 0} ข้อ</p>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </>
  )
}
