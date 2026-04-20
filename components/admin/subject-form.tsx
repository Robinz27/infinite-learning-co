"use client"

import { useState } from "react"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Field, FieldGroup } from "@/components/ui/field"
import { SubmitButton } from "@/components/admin/submit-button"
import Link from "next/link"
import { Button } from "@/components/ui/button"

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
  const [error, setError] = useState<string | null>(null)

  return (
    <form
      action={async (fd) => {
        setError(null)
        const res = (await action(fd)) as { error?: string | null } | undefined
        if (res?.error) setError(res.error)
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

      {error && <p className="mt-4 text-sm text-destructive">{error}</p>}

      <div className="mt-6 flex gap-2">
        <SubmitButton />
        <Button asChild variant="outline" className="bg-transparent">
          <Link href="/admin/subjects">ยกเลิก</Link>
        </Button>
      </div>
    </form>
  )
}
