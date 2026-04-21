"use client"

import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Field, FieldGroup } from "@/components/ui/field"
import { SubmitButton } from "@/components/admin/submit-button"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { toast } from "sonner"
import { friendlyError } from "@/lib/friendly-errors"

type SubjectFormValues = {
  slug?: string
  name?: string
  description?: string | null
  order_index?: number
}

export function SubjectForm({
  action,
  initial,
}: {
  action: (fd: FormData) => Promise<{ error?: string | null } | void>
  initial?: SubjectFormValues
}) {
  const isEdit = Boolean(initial?.slug)

  return (
    <form
      action={async (fd) => {
        const tId = toast.loading(isEdit ? "กำลังบันทึกการแก้ไข..." : "กำลังสร้างวิชาใหม่...")
        try {
          const res = (await action(fd)) as { error?: string | null } | undefined
          if (res?.error) {
            toast.error("บันทึกไม่สำเร็จ", { id: tId, description: friendlyError(res.error) })
          } else {
            toast.success(isEdit ? "บันทึกการแก้ไขแล้ว" : "สร้างวิชาใหม่แล้ว", { id: tId })
          }
        } catch (err) {
          toast.error("บันทึกไม่สำเร็จ", { id: tId, description: friendlyError(err) })
        }
      }}
    >
      <FieldGroup>
        <Field>
          <Label htmlFor="slug">Slug (ใช้ใน URL)</Label>
          <Input
            id="slug"
            name="slug"
            placeholder="math"
            defaultValue={initial?.slug ?? ""}
            pattern="[a-z0-9-]+"
            required
          />
        </Field>
        <Field>
          <Label htmlFor="name">ชื่อวิชา</Label>
          <Input id="name" name="name" placeholder="คณิตศาสตร์" defaultValue={initial?.name ?? ""} required />
        </Field>
        <Field>
          <Label htmlFor="description">คำอธิบาย</Label>
          <Textarea
            id="description"
            name="description"
            rows={3}
            placeholder="คำอธิบายสั้น ๆ"
            defaultValue={initial?.description ?? ""}
          />
        </Field>
        <Field>
          <Label htmlFor="order_index">ลำดับที่แสดง</Label>
          <Input
            id="order_index"
            name="order_index"
            type="number"
            defaultValue={initial?.order_index ?? 0}
            min={0}
          />
        </Field>
      </FieldGroup>

      <div className="mt-6 flex gap-2">
        <SubmitButton />
        <Button asChild variant="outline" className="bg-transparent">
          <Link href="/admin/subjects">ยกเลิก</Link>
        </Button>
      </div>
    </form>
  )
}
