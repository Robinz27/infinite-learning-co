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
  const [error, setError] = useState<string | null>(null)
  const [subjectId, setSubjectId] = useState<string>(initial?.subject_id ?? subjects[0]?.id ?? "")

  return (
    <form
      action={async (fd) => {
        setError(null)
        fd.set("subject_id", subjectId)
        const res = (await action(fd)) as { error?: string | null } | undefined
        if (res?.error) setError(res.error)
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

      {error && <p className="mt-4 text-sm text-destructive">{error}</p>}

      <div className="mt-6 flex gap-2">
        <SubmitButton />
        <Button asChild variant="outline" className="bg-transparent">
          <Link href="/admin/videos">ยกเลิก</Link>
        </Button>
      </div>
    </form>
  )
}
