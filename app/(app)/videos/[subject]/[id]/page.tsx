import Link from "next/link"
import { notFound } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ArrowLeft, Clock } from "lucide-react"
import { QuizRunner } from "@/components/quiz-runner"
import type { Question } from "@/lib/types"

export default async function VideoDetailPage({
  params,
}: {
  params: Promise<{ subject: string; id: string }>
}) {
  const { subject, id } = await params
  const supabase = await createClient()
  const { data: subj } = await supabase.from("subjects").select("*").eq("slug", subject).maybeSingle()
  if (!subj) notFound()

  const { data: video } = await supabase.from("videos").select("*").eq("id", id).maybeSingle()
  if (!video || video.subject_id !== subj.id) notFound()

  const { data: questions } = await supabase
    .from("questions")
    .select("*")
    .eq("video_id", id)
    .eq("kind", "quiz")
    .order("difficulty")

  const safeQuestions = (Array.isArray(questions) ? questions : []).filter(
    (q) => Array.isArray(q.options) && q.options.length >= 2,
  ) as Question[]

  return (
    <>
      <Button asChild variant="ghost" size="sm" className="mb-4 -ml-2 gap-1.5">
        <Link href={`/videos/${subject}`}>
          <ArrowLeft className="h-4 w-4" /> กลับ
        </Link>
      </Button>

      <div className="mb-6 space-y-2">
        <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
          {subj.name} · วิดีโอ
        </p>
        <h1 className="text-balance text-2xl font-semibold tracking-tight md:text-3xl">{video.title}</h1>
        {video.description && <p className="text-pretty text-muted-foreground">{video.description}</p>}
        {video.duration && (
          <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
            <Clock className="h-4 w-4" />
            {video.duration}
          </div>
        )}
      </div>

      <Card className="mb-10 overflow-hidden p-0">
        <div className="aspect-video w-full bg-black">
          <iframe
            src={video.video_url}
            title={video.title}
            className="h-full w-full"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        </div>
      </Card>

      {safeQuestions.length > 0 ? (
        <div>
          <div className="mb-4">
            <h2 className="text-lg font-semibold">ควิซท้ายคลิป</h2>
            <p className="text-sm text-muted-foreground">ทดสอบความเข้าใจของคุณ พร้อมคำอธิบายทุกข้อ</p>
          </div>
          <QuizRunner
            title="ควิซวิดีโอ"
            description={video.title}
            questions={safeQuestions}
            subjectName={subj.name}
            backHref={`/videos/${subject}`}
            backLabel="กลับไปยังรายการวิดีโอ"
          />
        </div>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">ยังไม่มีควิซสำหรับวิดีโอนี้</CardTitle>
          </CardHeader>
          <CardContent>
            <Button asChild variant="outline" size="sm">
              <Link href={`/videos/${subject}`}>กลับไปยังรายการวิดีโอ</Link>
            </Button>
          </CardContent>
        </Card>
      )}
    </>
  )
}
