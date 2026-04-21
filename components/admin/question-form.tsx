"use client"

import { useState } from "react"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Field, FieldGroup, FieldDescription } from "@/components/ui/field"
import { SubmitButton } from "@/components/admin/submit-button"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Plus, Trash2 } from "lucide-react"
import { toast } from "sonner"
import { friendlyError } from "@/lib/friendly-errors"

type QuestionFormValues = {
  subject_id?: string
  video_id?: string | null
  article_id?: string | null
  kind?: "quiz" | "test"
  difficulty?: number
  question?: string
  options?: string[]
  correct_index?: number
  explanation?: string
}

export function QuestionForm({
  action,
  initial,
  subjects,
  videosBySubject,
  articlesBySubject,
}: {
  action: (fd: FormData) => Promise<{ error?: string | null } | void>
  initial?: QuestionFormValues
  subjects: { id: string; name: string }[]
  videosBySubject: Record<string, { id: string; title: string }[]>
  articlesBySubject: Record<string, { id: string; title: string }[]>
}) {
  const [subjectId, setSubjectId] = useState<string>(initial?.subject_id ?? subjects[0]?.id ?? "")
  const [videoId, setVideoId] = useState<string>(initial?.video_id ?? "")
  const [articleId, setArticleId] = useState<string>(initial?.article_id ?? "")
  const [kind, setKind] = useState<"quiz" | "test">(initial?.kind ?? "quiz")
  const [options, setOptions] = useState<string[]>(
    initial?.options && initial.options.length >= 2 ? initial.options : ["", "", "", ""],
  )
  const [correctIdx, setCorrectIdx] = useState<number>(initial?.correct_index ?? 0)
  const isEdit = Boolean(initial?.question)

  const videos = videosBySubject[subjectId] ?? []
  const articles = articlesBySubject[subjectId] ?? []

  const updateOpt = (i: number, v: string) => setOptions((o) => o.map((x, idx) => (idx === i ? v : x)))
  const addOpt = () => setOptions((o) => [...o, ""])
  const removeOpt = (i: number) => {
    setOptions((o) => o.filter((_, idx) => idx !== i))
    if (correctIdx === i) setCorrectIdx(0)
    else if (correctIdx > i) setCorrectIdx((n) => n - 1)
  }

  return (
    <form
      action={async (fd) => {
        const validOptions = options.map((o) => o.trim()).filter(Boolean)
        if (validOptions.length < 2) {
          toast.error("ต้องมีตัวเลือกอย่างน้อย 2 ข้อ")
          return
        }
        fd.set("subject_id", subjectId)
        fd.set("video_id", videoId)
        fd.set("article_id", articleId)
        fd.set("kind", kind)
        fd.set("options", JSON.stringify(validOptions))
        fd.set("correct_index", String(correctIdx))
        const tId = toast.loading(isEdit ? "กำลังบันทึกการแก้ไข..." : "กำลังสร้างคำถาม...")
        try {
          const res = (await action(fd)) as { error?: string | null } | undefined
          if (res?.error) {
            toast.error("บันทึกไม่สำเร็จ", { id: tId, description: friendlyError(res.error) })
          } else {
            toast.success(isEdit ? "บันทึกการแก้ไขแล้ว" : "สร้างคำถามแล้ว", { id: tId })
          }
        } catch (err) {
          toast.error("บันทึกไม่สำเร็จ", { id: tId, description: friendlyError(err) })
        }
      }}
    >
      <FieldGroup>
        <Field>
          <Label>วิชา</Label>
          <Select
            value={subjectId}
            onValueChange={(v) => {
              setSubjectId(v)
              setVideoId("")
              setArticleId("")
            }}
          >
            <SelectTrigger>
              <SelectValue placeholder="เลือกวิชา" />
            </SelectTrigger>
            <SelectContent>
              {subjects.map((s) => (
                <SelectItem key={s.id} value={s.id}>
                  {s.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field>
            <Label>ประเภท</Label>
            <Select value={kind} onValueChange={(v) => setKind(v as "quiz" | "test")}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="quiz">แบบฝึกหัด (quiz)</SelectItem>
                <SelectItem value="test">แบบทดสอบ (test)</SelectItem>
              </SelectContent>
            </Select>
          </Field>
          <Field>
            <Label htmlFor="difficulty">ระดับความยาก (1-5)</Label>
            <Input
              id="difficulty"
              name="difficulty"
              type="number"
              min={1}
              max={5}
              defaultValue={initial?.difficulty ?? 1}
            />
          </Field>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field>
            <Label>ผูกกับวิดีโอ (ถ้ามี)</Label>
            <Select value={videoId || "none"} onValueChange={(v) => setVideoId(v === "none" ? "" : v)}>
              <SelectTrigger>
                <SelectValue placeholder="ไม่ผูก" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">ไม่ผูก</SelectItem>
                {videos.map((v) => (
                  <SelectItem key={v.id} value={v.id}>
                    {v.title}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
          <Field>
            <Label>ผูกกับบทความ (ถ้ามี)</Label>
            <Select value={articleId || "none"} onValueChange={(v) => setArticleId(v === "none" ? "" : v)}>
              <SelectTrigger>
                <SelectValue placeholder="ไม่ผูก" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">ไม่ผูก</SelectItem>
                {articles.map((a) => (
                  <SelectItem key={a.id} value={a.id}>
                    {a.title}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
        </div>

        <Field>
          <Label htmlFor="question">คำถาม</Label>
          <Textarea id="question" name="question" rows={3} defaultValue={initial?.question ?? ""} required />
        </Field>
      </FieldGroup>

      {/* Options */}
      <div className="mt-6 space-y-3">
        <div className="flex items-center justify-between">
          <Label>ตัวเลือก</Label>
          <Button type="button" variant="outline" size="sm" onClick={addOpt} className="gap-1.5 bg-transparent">
            <Plus className="h-4 w-4" />
            เพิ่ม
          </Button>
        </div>
        <FieldDescription>เลือกวงกลมทางซ้ายเพื่อกำหนดคำตอบที่ถูก (ต้องมีอย่างน้อย 2 ตัวเลือก)</FieldDescription>

        <RadioGroup value={String(correctIdx)} onValueChange={(v) => setCorrectIdx(Number(v))}>
          <div className="space-y-2">
            {options.map((opt, i) => (
              <div key={i} className="flex items-start gap-3 rounded-md border p-3">
                <RadioGroupItem value={String(i)} id={`opt-${i}`} className="mt-2.5" />
                <Input
                  id={`opt-input-${i}`}
                  value={opt}
                  onChange={(e) => updateOpt(i, e.target.value)}
                  placeholder={`ตัวเลือก ${String.fromCharCode(65 + i)}`}
                  required
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => removeOpt(i)}
                  disabled={options.length <= 2}
                  className="shrink-0 text-muted-foreground hover:text-destructive"
                  aria-label="ลบตัวเลือก"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            ))}
          </div>
        </RadioGroup>
      </div>

      <div className="mt-6">
        <Field>
          <Label htmlFor="explanation">คำอธิบาย (สิ่งสำคัญที่สุด!)</Label>
          <Textarea
            id="explanation"
            name="explanation"
            rows={4}
            placeholder="อธิบายว่าทำไมคำตอบนี้ถึงถูกต้อง เพื่อให้ผู้เรียนเข้าใจจริง ๆ"
            defaultValue={initial?.explanation ?? ""}
            required
          />
        </Field>
      </div>

      <div className="mt-6 flex gap-2">
        <SubmitButton />
        <Button asChild variant="outline" className="bg-transparent">
          <Link href="/admin/questions">ยกเลิก</Link>
        </Button>
      </div>
    </form>
  )
}
