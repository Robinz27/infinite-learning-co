import type { LucideIcon } from "lucide-react"
import { Award, Flame, Star, Target, Trophy, Sparkles, Rocket, BookOpen } from "lucide-react"

export type AttemptLite = {
  question_id: string
  is_correct: boolean
  created_at: string
}

export type Badge = {
  id: string
  name: string
  description: string
  icon: LucideIcon
  earned: boolean
  progress: number // 0-100
  detail: string
}

/**
 * Compute the user's current daily streak.
 * A streak is the number of consecutive days (up to today) on which the user
 * has at least one attempt. If they didn't do anything today but did yesterday,
 * the streak still counts from yesterday.
 */
export function computeStreak(attempts: AttemptLite[]): number {
  if (attempts.length === 0) return 0

  const days = new Set<string>()
  for (const a of attempts) {
    const d = new Date(a.created_at)
    // Use local date (YYYY-MM-DD)
    const key = `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`
    days.add(key)
  }

  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const yesterday = new Date(today)
  yesterday.setDate(yesterday.getDate() - 1)

  const todayKey = `${today.getFullYear()}-${today.getMonth() + 1}-${today.getDate()}`
  const yesterdayKey = `${yesterday.getFullYear()}-${yesterday.getMonth() + 1}-${yesterday.getDate()}`

  let cursor: Date
  if (days.has(todayKey)) {
    cursor = today
  } else if (days.has(yesterdayKey)) {
    cursor = yesterday
  } else {
    return 0
  }

  let streak = 0
  while (true) {
    const key = `${cursor.getFullYear()}-${cursor.getMonth() + 1}-${cursor.getDate()}`
    if (days.has(key)) {
      streak++
      cursor.setDate(cursor.getDate() - 1)
    } else {
      break
    }
  }
  return streak
}

export function computeBadges(opts: {
  attempts: AttemptLite[]
  uniqueQuestionsCorrect: number
  perfectRuns: number
  streak: number
  subjectsStarted: number
}): Badge[] {
  const { attempts, uniqueQuestionsCorrect, perfectRuns, streak, subjectsStarted } = opts
  const totalAttempts = attempts.length
  const totalCorrect = attempts.filter((a) => a.is_correct).length

  const defs = [
    {
      id: "first-step",
      name: "ก้าวแรก",
      description: "ตอบคำถามครั้งแรก",
      icon: Rocket,
      goal: 1,
      current: totalAttempts,
      detail: `${Math.min(totalAttempts, 1)}/1 ครั้ง`,
    },
    {
      id: "scholar-10",
      name: "นักศึกษาฝึกหัด",
      description: "ตอบถูก 10 ข้อ",
      icon: BookOpen,
      goal: 10,
      current: totalCorrect,
      detail: `${Math.min(totalCorrect, 10)}/10 ข้อ`,
    },
    {
      id: "scholar-50",
      name: "นักศึกษาขยัน",
      description: "ตอบถูก 50 ข้อ",
      icon: Star,
      goal: 50,
      current: totalCorrect,
      detail: `${Math.min(totalCorrect, 50)}/50 ข้อ`,
    },
    {
      id: "master-100",
      name: "ปรมาจารย์",
      description: "ตอบถูก 100 ข้อ",
      icon: Trophy,
      goal: 100,
      current: totalCorrect,
      detail: `${Math.min(totalCorrect, 100)}/100 ข้อ`,
    },
    {
      id: "streak-3",
      name: "3 วันติด",
      description: "เรียน 3 วันติดต่อกัน",
      icon: Flame,
      goal: 3,
      current: streak,
      detail: `${Math.min(streak, 3)}/3 วัน`,
    },
    {
      id: "streak-7",
      name: "1 สัปดาห์ไม่พลาด",
      description: "เรียน 7 วันติดต่อกัน",
      icon: Flame,
      goal: 7,
      current: streak,
      detail: `${Math.min(streak, 7)}/7 วัน`,
    },
    {
      id: "perfect-run",
      name: "ไร้รอยขีดข่วน",
      description: "ทำควิซได้คะแนนเต็มอย่างน้อย 1 ครั้ง",
      icon: Sparkles,
      goal: 1,
      current: perfectRuns,
      detail: `${Math.min(perfectRuns, 1)}/1 ครั้ง`,
    },
    {
      id: "explorer",
      name: "นักสำรวจ",
      description: "เริ่มเรียนครบทุกวิชา",
      icon: Target,
      goal: 5,
      current: subjectsStarted,
      detail: `${subjectsStarted}/5 วิชา`,
    },
    {
      id: "unique-30",
      name: "ครอบคลุม 30 ข้อ",
      description: "ตอบถูกคำถามไม่ซ้ำ 30 ข้อ",
      icon: Award,
      goal: 30,
      current: uniqueQuestionsCorrect,
      detail: `${Math.min(uniqueQuestionsCorrect, 30)}/30 ข้อ`,
    },
  ]

  return defs.map((d) => ({
    id: d.id,
    name: d.name,
    description: d.description,
    icon: d.icon,
    earned: d.current >= d.goal,
    progress: Math.min(100, (d.current / d.goal) * 100),
    detail: d.detail,
  }))
}
