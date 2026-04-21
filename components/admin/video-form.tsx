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
import { toast } from "sonner"
import { friendlyError } from "@/lib/friendly-errors"

type VideoFormValues = {
  subject_id?: string
  title?: string
  description?: string | null
  video_url?: string
  duration?: string | null
  order_index?: number
}

export function VideoForm({
  action,
  initial,
  subjects,
}: {
  action: (fd: FormData) => Promise<{ error?: string | null } | void>
  initial?: VideoFormValues
  subjects: { id: string; name: string }[]
}) {
  const [subjectId, setSubjectId] = useState<string>(initial?.subject_id ?? subjects[0]?.id ?? "")
  const isEdit = Boolean(initial?.title)

  return (
    <form
      action={async (fd) => {
        fd.set("subject_id", subjectId)
        const tId = toast.loading(isEdit ? "กำลังบันทึกการแก้ไข..." : "กำลังเพิ่มวิดีโอ...")
        try {
          const res = (await action(fd)) as { error?: string | null } | undefined
          if (res?.error) {
            toast.error("บันทึกไม่สำเร็จ", { id: tId, description: friendlyError(res.error) })
          } else {
            toast.success(isEdit ? "บันทึกการแก้ไขแล้ว" : "เพิ่มวิดีโอแล้ว", { id: tId })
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
          <Label htmlFor="title">ชื่อวิดีโอ</Label>
          <Input id="title" name="title" defaultValue={initial?.title ?? ""} required />
        </Field>
        <Field>
          <Label htmlFor="description">คำอธิบาย</Label>
          <Textarea id="description" name="description" rows={3} defaultValue={initial?.description ?? ""} />
        </Field>
        <Field>
          <Label htmlFor="video_url">URL สำหรับ embed</Label>
          <Input
            id="video_url"
            name="video_url"
            placeholder="https://www.youtube.com/embed/..."
            defaultValue={initial?.video_url ?? ""}
            required
          />
          <FieldDescription>ใช้ลิงก์ embed จาก YouTube หรือผู้ให้บริการอื่น</FieldDescription>
        </Field>
        <Field>
          <Label htmlFor="duration">ความยาว (เช่น 8:24)</Label>
          <Input id="duration" name="duration" defaultValue={initial?.duration ?? ""} />
        </Field>
        <Field>
          <Label htmlFor="order_index">ลำดับที่แสดง</Label>
          <Input id="order_index" name="order_index" type="number" defaultValue={initial?.order_index ?? 0} min={0} />
        </Field>
      </FieldGroup>

      <div className="mt-6 flex gap-2">
        <SubmitButton />
        <Button asChild variant="outline" className="bg-transparent">
          <Link href="/admin/videos">ยกเลิก</Link>
        </Button>
      </div>
    </form>
  )
}
