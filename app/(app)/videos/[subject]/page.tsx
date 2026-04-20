import Link from "next/link"
import { notFound } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { PageHeader } from "@/components/page-header"
import { Button } from "@/components/ui/button"
import { ArrowLeft, PlayCircle, Clock } from "lucide-react"

export default async function VideosBySubjectPage({
  params,
}: {
  params: Promise<{ subject: string }>
}) {
  const { subject } = await params
  const supabase = await createClient()
  const { data: subj } = await supabase.from("subjects").select("*").eq("slug", subject).maybeSingle()
  if (!subj) notFound()
  const { data: videos } = await supabase
    .from("videos")
    .select("*")
    .eq("subject_id", subj.id)
    .order("order_index")

  return (
    <>
      <Button asChild variant="ghost" size="sm" className="mb-4 -ml-2 gap-1.5">
        <Link href="/videos">
          <ArrowLeft className="h-4 w-4" /> เลือกวิชา
        </Link>
      </Button>
      <PageHeader eyebrow={`วิดีโอ · ${subj.name}`} title={subj.name} description={subj.description ?? undefined} />

      <div className="flex flex-col gap-3">
        {videos?.map((v, i) => (
          <Link key={v.id} href={`/videos/${subject}/${v.id}`} className="group">
            <Card className="transition-colors group-hover:border-foreground/20">
              <CardHeader className="flex flex-row items-start gap-3 sm:gap-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md border bg-muted/40">
                  <PlayCircle className="h-5 w-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <CardTitle className="text-base text-pretty">
                    <span className="text-muted-foreground">{String(i + 1).padStart(2, "0")}.</span> {v.title}
                  </CardTitle>
                  {v.description && (
                    <CardDescription className="mt-1 text-pretty">{v.description}</CardDescription>
                  )}
                  {v.duration && (
                    <div className="mt-2 flex items-center gap-1 text-xs text-muted-foreground sm:hidden">
                      <Clock className="h-3.5 w-3.5" />
                      {v.duration}
                    </div>
                  )}
                </div>
                {v.duration && (
                  <div className="hidden shrink-0 items-center gap-1 text-xs text-muted-foreground sm:flex">
                    <Clock className="h-3.5 w-3.5" />
                    {v.duration}
                  </div>
                )}
              </CardHeader>
            </Card>
          </Link>
        ))}
        {videos?.length === 0 && (
          <Card>
            <CardContent className="py-10 text-center text-sm text-muted-foreground">
              ยังไม่มีวิดีโอในวิชานี้
            </CardContent>
          </Card>
        )}
      </div>
    </>
  )
}
