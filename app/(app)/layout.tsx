import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { AppShell } from "@/components/app-shell"

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect("/auth/login")

  const { data: profile } = await supabase
    .from("profiles")
    .select("display_name, is_admin")
    .eq("id", user.id)
    .maybeSingle()
  const userName = profile?.display_name ?? user.email?.split("@")[0] ?? "ผู้ใช้"
  const isAdmin = profile?.is_admin ?? false

  return (
    <AppShell userName={userName} isAdmin={isAdmin}>
      {children}
    </AppShell>
  )
}
