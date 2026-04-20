"use server"

import { createClient } from "@/lib/supabase/server"

export async function saveAttempt(questionId: string, selectedIndex: number, isCorrect: boolean) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { error: "unauthorized" }
  const { error } = await supabase.from("attempts").insert({
    user_id: user.id,
    question_id: questionId,
    selected_index: selectedIndex,
    is_correct: isCorrect,
  })
  return { error: error?.message ?? null }
}
