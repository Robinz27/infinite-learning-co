"use server"

import { redirect } from "next/navigation"
import { revalidatePath } from "next/cache"
import { createClient } from "@/lib/supabase/server"

// ---------- Bootstrap ----------
export async function claimFirstAdmin() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect("/auth/login")

  const { count } = await supabase
    .from("profiles")
    .select("*", { count: "exact", head: true })
    .eq("is_admin", true)
  if ((count ?? 0) > 0) {
    redirect("/admin/bootstrap?error=already")
  }

  // Ensure a profile row exists, then set is_admin = true.
  await supabase.from("profiles").upsert({ id: user.id, is_admin: true }, { onConflict: "id" })
  revalidatePath("/admin")
  redirect("/admin")
}

// ---------- Subjects ----------
function parseSubject(fd: FormData) {
  return {
    slug: String(fd.get("slug") ?? "").trim().toLowerCase(),
    name: String(fd.get("name") ?? "").trim(),
    description: String(fd.get("description") ?? "").trim() || null,
    order_index: Number(fd.get("order_index") ?? 0),
  }
}

export async function createSubject(fd: FormData) {
  const supabase = await createClient()
  const body = parseSubject(fd)
  if (!body.slug || !body.name) return { error: "กรุณากรอก slug และชื่อวิชา" }
  const { error } = await supabase.from("subjects").insert(body)
  if (error) return { error: error.message }
  revalidatePath("/admin/subjects")
  redirect("/admin/subjects")
}

export async function updateSubject(id: string, fd: FormData) {
  const supabase = await createClient()
  const body = parseSubject(fd)
  const { error } = await supabase.from("subjects").update(body).eq("id", id)
  if (error) return { error: error.message }
  revalidatePath("/admin/subjects")
  redirect("/admin/subjects")
}

export async function deleteSubject(id: string) {
  const supabase = await createClient()
  const { error } = await supabase.from("subjects").delete().eq("id", id)
  if (error) return { error: error.message }
  revalidatePath("/admin/subjects")
}

// ---------- Videos ----------
function parseVideo(fd: FormData) {
  return {
    subject_id: String(fd.get("subject_id") ?? ""),
    title: String(fd.get("title") ?? "").trim(),
    description: String(fd.get("description") ?? "").trim() || null,
    video_url: String(fd.get("video_url") ?? "").trim(),
    duration: String(fd.get("duration") ?? "").trim() || null,
    order_index: Number(fd.get("order_index") ?? 0),
  }
}

export async function createVideo(fd: FormData) {
  const supabase = await createClient()
  const body = parseVideo(fd)
  if (!body.subject_id || !body.title || !body.video_url) return { error: "กรุณากรอกข้อมูลที่จำเป็น" }
  const { error } = await supabase.from("videos").insert(body)
  if (error) return { error: error.message }
  revalidatePath("/admin/videos")
  redirect("/admin/videos")
}

export async function updateVideo(id: string, fd: FormData) {
  const supabase = await createClient()
  const body = parseVideo(fd)
  const { error } = await supabase.from("videos").update(body).eq("id", id)
  if (error) return { error: error.message }
  revalidatePath("/admin/videos")
  redirect("/admin/videos")
}

export async function deleteVideo(id: string) {
  const supabase = await createClient()
  const { error } = await supabase.from("videos").delete().eq("id", id)
  if (error) return { error: error.message }
  revalidatePath("/admin/videos")
}

// ---------- Articles ----------
function parseArticle(fd: FormData) {
  const slidesRaw = String(fd.get("slides") ?? "[]")
  let slides: { title: string; body: string }[] = []
  try {
    const parsed = JSON.parse(slidesRaw)
    if (Array.isArray(parsed)) {
      slides = parsed
        .map((s) => ({ title: String(s?.title ?? "").trim(), body: String(s?.body ?? "").trim() }))
        .filter((s) => s.title && s.body)
    }
  } catch {
    // ignore
  }
  return {
    subject_id: String(fd.get("subject_id") ?? ""),
    title: String(fd.get("title") ?? "").trim(),
    description: String(fd.get("description") ?? "").trim() || null,
    slides,
    order_index: Number(fd.get("order_index") ?? 0),
  }
}

export async function createArticle(fd: FormData) {
  const supabase = await createClient()
  const body = parseArticle(fd)
  if (!body.subject_id || !body.title || body.slides.length === 0)
    return { error: "ต้องมีวิชา ชื่อบทความ และสไลด์อย่างน้อย 1 สไลด์" }
  const { error } = await supabase.from("articles").insert(body)
  if (error) return { error: error.message }
  revalidatePath("/admin/articles")
  redirect("/admin/articles")
}

export async function updateArticle(id: string, fd: FormData) {
  const supabase = await createClient()
  const body = parseArticle(fd)
  const { error } = await supabase.from("articles").update(body).eq("id", id)
  if (error) return { error: error.message }
  revalidatePath("/admin/articles")
  redirect("/admin/articles")
}

export async function deleteArticle(id: string) {
  const supabase = await createClient()
  const { error } = await supabase.from("articles").delete().eq("id", id)
  if (error) return { error: error.message }
  revalidatePath("/admin/articles")
}

// ---------- Questions ----------
function parseQuestion(fd: FormData) {
  const optionsRaw = String(fd.get("options") ?? "[]")
  let options: string[] = []
  try {
    const parsed = JSON.parse(optionsRaw)
    if (Array.isArray(parsed)) options = parsed.map((o) => String(o ?? "").trim()).filter(Boolean)
  } catch {
    // ignore
  }
  const videoId = String(fd.get("video_id") ?? "") || null
  const articleId = String(fd.get("article_id") ?? "") || null
  return {
    subject_id: String(fd.get("subject_id") ?? ""),
    video_id: videoId,
    article_id: articleId,
    kind: (String(fd.get("kind") ?? "quiz") as "quiz" | "test"),
    difficulty: Number(fd.get("difficulty") ?? 1),
    question: String(fd.get("question") ?? "").trim(),
    options,
    correct_index: Number(fd.get("correct_index") ?? 0),
    explanation: String(fd.get("explanation") ?? "").trim(),
  }
}

export async function createQuestion(fd: FormData) {
  const supabase = await createClient()
  const body = parseQuestion(fd)
  if (!body.subject_id || !body.question || body.options.length < 2 || !body.explanation)
    return { error: "ต้องมีวิชา คำถาม ตัวเลือกอย่างน้อย 2 ข้อ และคำอธิบาย" }
  if (body.correct_index < 0 || body.correct_index >= body.options.length)
    return { error: "ดัชนีคำตอบที่ถูกไม่ถูกต้อง" }
  const { error } = await supabase.from("questions").insert(body)
  if (error) return { error: error.message }
  revalidatePath("/admin/questions")
  redirect("/admin/questions")
}

export async function updateQuestion(id: string, fd: FormData) {
  const supabase = await createClient()
  const body = parseQuestion(fd)
  const { error } = await supabase.from("questions").update(body).eq("id", id)
  if (error) return { error: error.message }
  revalidatePath("/admin/questions")
  redirect("/admin/questions")
}

export async function deleteQuestion(id: string) {
  const supabase = await createClient()
  const { error } = await supabase.from("questions").delete().eq("id", id)
  if (error) return { error: error.message }
  revalidatePath("/admin/questions")
}

// ---------- Users ----------
export async function toggleUserAdmin(id: string, makeAdmin: boolean) {
  const supabase = await createClient()
  const { error } = await supabase.from("profiles").update({ is_admin: makeAdmin }).eq("id", id)
  if (error) return { error: error.message }
  revalidatePath("/admin/users")
}
