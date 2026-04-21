"use client"

import { useState } from "react"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Field, FieldGroup } from "@/components/ui/field"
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
import { Plus, Trash2, ArrowUp, ArrowDown } from "lucide-react"
import { toast } from "sonner"
import { friendlyError } from "@/lib/friendly-errors"

type Slide = { title: string; body: string }

type ArticleFormValues = {
  subject_id?: string
  title?: string
  description?: string | null
  slides?: Slide[]
  order_index?: number
}

export function ArticleForm({
  action,
  initial,
  subjects,
}: {
  action: (fd: FormData) => Promise<{ error?: string | null } | void>
  initial?: ArticleFormValues
  subjects: { id: string; name: string }[]
}) {
  const [subjectId, setSubjectId] = useState<string>(initial?.subject_id ?? subjects[0]?.id ?? "")
  const [slides, setSlides] = useState<Slide[]>(
    initial?.slides && initial.slides.length > 0 ? initial.slides : [{ title: "", body: "" }],
  )
  const isEdit = Boolean(initial?.title)

  const addSlide = () => setSlides((s) => [...s, { title: "", body: "" }])
  const removeSlide = (i: number) => setSlides((s) => s.filter((_, idx) => idx !== i))
  const updateSlide = (i: number, field: keyof Slide, value: string) =>
    setSlides((s) => s.map((sl, idx) => (idx === i ? { ...sl, [field]: value } : sl)))
  const move = (i: number, dir: -1 | 1) => {
    setSlides((s) => {
      const to = i + dir
      if (to < 0 || to >= s.length) return s
      const copy = [...s]
      ;[copy[i], copy[to]] = [copy[to], copy[i]]
      return copy
    })
  }

  return (
    <form
      action={async (fd) => {
        fd.set("subject_id", subjectId)
        fd.set("slides", JSON.stringify(slides))
        const tId = toast.loading(isEdit ? "กำลังบันทึกการแก้ไข..." : "กำลังสร้างบทความ...")
        try {
          const res = (await action(fd)) as { error?: string | null } | undefined
          if (res?.error) {
            toast.error("บันทึกไม่สำเร็จ", { id: tId, description: friendlyError(res.error) })
          } else {
            toast.success(isEdit ? "บันทึกการแก้ไขแล้ว" : "สร้างบทความแล้ว", { id: tId })
          }
        } catch (err) {
          toast.error("บันทึกไม่สำเร็จ", { id: tId, description: friendlyError(err) })
        }
      }}
    >
      <FieldGroup>
        <Field>
          <Label>วิชา</Label>
          <Select value={subjectId} onValueChange={setSubjectId}>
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
        <Field>
          <Label htmlFor="title">ชื่อบทความ</Label>
          <Input id="title" name="title" defaultValue={initial?.title ?? ""} required />
        </Field>
        <Field>
          <Label htmlFor="description">คำอธิบาย</Label>
          <Textarea id="description" name="description" rows={2} defaultValue={initial?.description ?? ""} />
        </Field>
        <Field>
          <Label htmlFor="order_index">ลำดับ</Label>
          <Input id="order_index" name="order_index" type="number" defaultValue={initial?.order_index ?? 0} min={0} />
        </Field>
      </FieldGroup>

      <div className="mt-8 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-medium">สไลด์ ({slides.length})</h2>
          <Button type="button" variant="outline" size="sm" onClick={addSlide} className="gap-1.5 bg-transparent">
            <Plus className="h-4 w-4" />
            เพิ่มสไลด์
          </Button>
        </div>

        <div className="space-y-4">
          {slides.map((s, i) => (
            <div key={i} className="rounded-lg border p-4">
              <div className="mb-3 flex items-center justify-between gap-2">
                <p className="text-xs font-medium text-muted-foreground">สไลด์ {i + 1}</p>
                <div className="flex items-center gap-1">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8"
                    onClick={() => move(i, -1)}
                    disabled={i === 0}
                    aria-label="เลื่อนขึ้น"
                  >
                    <ArrowUp className="h-4 w-4" />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8"
                    onClick={() => move(i, 1)}
                    disabled={i === slides.length - 1}
                    aria-label="เลื่อนลง"
                  >
                    <ArrowDown className="h-4 w-4" />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-muted-foreground hover:text-destructive"
                    onClick={() => removeSlide(i)}
                    disabled={slides.length === 1}
                    aria-label="ลบสไลด์"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
              <div className="grid gap-2">
                <Input
                  placeholder="หัวข้อสไลด์"
                  value={s.title}
                  onChange={(e) => updateSlide(i, "title", e.target.value)}
                  required
                />
                <Textarea
                  placeholder="เนื้อหา"
                  value={s.body}
                  onChange={(e) => updateSlide(i, "body", e.target.value)}
                  rows={4}
                  required
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-6 flex gap-2">
        <SubmitButton />
        <Button asChild variant="outline" className="bg-transparent">
          <Link href="/admin/articles">ยกเลิก</Link>
        </Button>
      </div>
    </form>
  )
}
