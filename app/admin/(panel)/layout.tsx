import type { ReactNode } from "react"
import { requireAdmin } from "@/lib/admin"
import { AdminShell } from "@/components/admin/admin-shell"

export default async function AdminPanelLayout({ children }: { children: ReactNode }) {
  const ctx = await requireAdmin()
  const name = ctx.profile?.display_name ?? ctx.user.email?.split("@")[0] ?? "Admin"
  return <AdminShell userName={name}>{children}</AdminShell>
}
