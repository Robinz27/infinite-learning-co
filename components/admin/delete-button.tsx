"use client"

import { useState, useTransition } from "react"
import { Button } from "@/components/ui/button"
import { Trash2, Loader2 } from "lucide-react"
import { toast } from "sonner"
import { friendlyError } from "@/lib/friendly-errors"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"

export function DeleteButton({
  onDelete,
  label = "ลบ",
  confirmTitle = "ยืนยันการลบ?",
  confirmDescription = "การกระทำนี้ไม่สามารถย้อนกลับได้",
  size = "sm",
}: {
  onDelete: () => Promise<{ error?: string | null } | void>
  label?: string
  confirmTitle?: string
  confirmDescription?: string
  size?: "sm" | "icon"
}) {
  const [open, setOpen] = useState(false)
  const [pending, startTransition] = useTransition()

  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogTrigger asChild>
        {size === "icon" ? (
          <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-destructive">
            <Trash2 className="h-4 w-4" />
            <span className="sr-only">{label}</span>
          </Button>
        ) : (
          <Button variant="outline" size="sm" className="gap-1.5 bg-transparent">
            <Trash2 className="h-4 w-4" />
            {label}
          </Button>
        )}
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{confirmTitle}</AlertDialogTitle>
          <AlertDialogDescription>{confirmDescription}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={pending}>ยกเลิก</AlertDialogCancel>
          <AlertDialogAction
            disabled={pending}
            onClick={(e) => {
              e.preventDefault()
              startTransition(async () => {
                const tId = toast.loading("กำลังลบ...")
                try {
                  const res = (await onDelete()) as { error?: string | null } | undefined
                  if (res?.error) {
                    toast.error("ลบไม่สำเร็จ", { id: tId, description: friendlyError(res.error) })
                  } else {
                    toast.success("ลบเรียบร้อยแล้ว", { id: tId })
                    setOpen(false)
                  }
                } catch (err) {
                  toast.error("ลบไม่สำเร็จ", { id: tId, description: friendlyError(err) })
                }
              })
            }}
          >
            {pending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                กำลังลบ...
              </>
            ) : (
              "ลบ"
            )}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
