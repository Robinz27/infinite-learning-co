import Link from "next/link"
import { createClient } from "@/lib/supabase/server"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { PageHeader } from "@/components/page-header"
import { ArrowRight, BookOpen } from "lucide-react"

export default async function ArticlesIndexPage() {
  const supabase = await createClient()
  const [{ data: subjects }, { data: articles }] = await Promise.all([
    supabase.from("subjects").select("*").order("order_index"),
    supabase.from("articles").select("id, subject_id"),
  ])

  const counts = new Map<string, number>()
  articles?.forEach((a) => counts.set(a.subject_id, (counts.get(a.subject_id) ?? 0) + 1))

  return (
    <>
      <PageHeader eyebrow="บทความ" title="อ่านทีละสไลด์ — ย่อยง่าย" description="เลือกวิชาที่ต้องการเริ่มอ่าน" />
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
        {subjects?.map((s) => (
          <Link key={s.id} href={`/articles/${s.slug}`} className="group">
            <Card className="h-full transition-colors group-hover:border-foreground/20">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex h-10 w-10 items-center justify-center rounded-md border bg-muted/40">
                    <BookOpen className="h-5 w-5" />
                  </div>
                  <ArrowRight className="h-5 w-5 text-muted-foreground transition-transform group-hover:translate-x-1" />
                </div>
                <CardTitle className="mt-4">{s.name}</CardTitle>
                <CardDescription className="text-pretty">{s.description}</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">{counts.get(s.id) ?? 0} บทความ</p>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </>
  )
}
