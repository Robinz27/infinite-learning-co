import Link from "next/link"
import { createClient } from "@/lib/supabase/server"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { PageHeader } from "@/components/page-header"
import { ArrowRight, PlayCircle } from "lucide-react"

export default async function VideosIndexPage() {
  const supabase = await createClient()
  const [{ data: subjects }, { data: videos }] = await Promise.all([
    supabase.from("subjects").select("*").order("order_index"),
    supabase.from("videos").select("id, subject_id"),
  ])

  const counts = new Map<string, number>()
  videos?.forEach((v) => counts.set(v.subject_id, (counts.get(v.subject_id) ?? 0) + 1))

  return (
    <>
      <PageHeader eyebrow="วิดีโอ" title="เลือกวิชาที่ต้องการเรียน" description="เลือกวิชาเพื่อดูรายการวิดีโอสอน" />
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
        {subjects?.map((s) => (
          <Link key={s.id} href={`/videos/${s.slug}`} className="group">
            <Card className="h-full transition-colors group-hover:border-foreground/20">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex h-10 w-10 items-center justify-center rounded-md border bg-muted/40">
                    <PlayCircle className="h-5 w-5" />
                  </div>
                  <ArrowRight className="h-5 w-5 text-muted-foreground transition-transform group-hover:translate-x-1" />
                </div>
                <CardTitle className="mt-4">{s.name}</CardTitle>
                <CardDescription className="text-pretty">{s.description}</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">{counts.get(s.id) ?? 0} วิดีโอ</p>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </>
  )
}
