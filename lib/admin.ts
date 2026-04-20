import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"

export async function getAdminContext() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect("/auth/login")

  const [{ data: profile }, { count: adminCount }] = await Promise.all([
    supabase.from("profiles").select("display_name, is_admin").eq("id", user.id).maybeSingle(),
    supabase.from("profiles").select("*", { count: "exact", head: true }).eq("is_admin", true),
  ])

  return {
    supabase,
    user,
    profile,
    isAdmin: profile?.is_admin ?? false,
    hasAnyAdmin: (adminCount ?? 0) > 0,
  }
}

export async function requireAdmin() {
  const ctx = await getAdminContext()
  if (!ctx.isAdmin) {
    // If the system has no admin yet, route user to bootstrap page to claim it.
    if (!ctx.hasAnyAdmin) redirect("/admin/bootstrap")
    redirect("/dashboard")
  }
  return ctx
}
