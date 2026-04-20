"use client"

import { useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { ArrowLeft, ArrowRight, CheckCircle2 } from "lucide-react"
import type { ArticleSlide } from "@/lib/types"

export function SlideReader({
  slides,
  onFinish,
}: {
  slides: ArticleSlide[]
  onFinish?: () => void
}) {
  const [i, setI] = useState(0)
  const [done, setDone] = useState(false)
  const slide = slides[i]
  const isLast = i === slides.length - 1
  const progress = ((i + 1) / slides.length) * 100

  if (done) {
    return (
      <Card>
        <CardContent className="flex flex-col items-start gap-4 p-8 sm:items-center sm:text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-600">
            <CheckCircle2 className="h-6 w-6" />
          </div>
          <div className="space-y-1 sm:text-center">
            <h3 className="text-lg font-semibold">อ่านจบแล้ว</h3>
            <p className="text-sm text-muted-foreground text-pretty">
              ลองทำควิซเพื่อทดสอบความเข้าใจของคุณด้านล่าง
            </p>
          </div>
          <Button
            onClick={() => {
              setI(0)
              setDone(false)
            }}
            variant="outline"
            size="sm"
          >
            อ่านใหม่อีกครั้ง
          </Button>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between text-xs text-muted-foreground">
        <span className="tabular-nums">
          สไลด์ {i + 1} / {slides.length}
        </span>
        <span>{Math.round(progress)}%</span>
      </div>
      <Progress value={progress} className="h-1.5" />

      <Card>
        <CardContent className="min-h-[220px] p-5 sm:min-h-[260px] sm:p-8 md:p-10">
          <div className="mx-auto max-w-2xl space-y-3 sm:space-y-4">
            <h2 className="text-balance text-lg font-semibold tracking-tight sm:text-xl md:text-2xl">
              {slide.title}
            </h2>
            <p className="text-sm leading-relaxed text-muted-foreground text-pretty sm:text-base">{slide.body}</p>
          </div>
        </CardContent>
      </Card>

      <div className="flex items-center justify-between gap-2 sm:gap-3">
        <Button
          variant="outline"
          onClick={() => setI((v) => Math.max(0, v - 1))}
          disabled={i === 0}
          className="gap-1.5 bg-transparent sm:gap-2"
        >
          <ArrowLeft className="h-4 w-4" />
          ก่อนหน้า
        </Button>
        {!isLast ? (
          <Button onClick={() => setI((v) => v + 1)} className="gap-1.5 sm:gap-2">
            ถัดไป
            <ArrowRight className="h-4 w-4" />
          </Button>
        ) : (
          <Button
            onClick={() => {
              setDone(true)
              onFinish?.()
            }}
            className="gap-1.5 sm:gap-2"
          >
            อ่านจบ
            <CheckCircle2 className="h-4 w-4" />
          </Button>
        )}
      </div>
    </div>
  )
}
