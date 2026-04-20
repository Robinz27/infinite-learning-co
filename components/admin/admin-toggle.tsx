"use client"

import { useState, useTransition } from "react"
import { Switch } from "@/components/ui/switch"
import { toggleUserAdmin } from "@/app/admin/actions"
import { Loader2 } from "lucide-react"

export function AdminToggle({
  userId,
  isAdmin,
  disabled = false,
}: {
  userId: string
  isAdmin: boolean
  disabled?: boolean
}) {
  const [value, setValue] = useState(isAdmin)
  const [pending, startTransition] = useTransition()
  const [err, setErr] = useState<string | null>(null)

  return (
    <div className="flex items-center gap-2">
      {pending && <Loader2 className="h-3.5 w-3.5 animate-spin text-muted-foreground" />}
      {err && <span className="text-xs text-destructive">{err}</span>}
      <Switch
        checked={value}
        disabled={disabled || pending}
        aria-label="สลับสิทธิ์ผู้ดูแล"
        onCheckedChange={(next) => {
          setErr(null)
          setValue(next)
          startTransition(async () => {
            const res = await toggleUserAdmin(userId, next)
            if (res?.error) {
              setValue(!next)
              setErr(res.error)
            }
          })
        }}
      />
    </div>
  )
}
