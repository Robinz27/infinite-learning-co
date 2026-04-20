export type Subject = {
  id: string
  slug: string
  name: string
  description: string | null
  icon: string | null
  accent: string | null
  order_index: number
}

export type Video = {
  id: string
  subject_id: string
  title: string
  description: string | null
  video_url: string
  duration: string | null
  order_index: number
}

export type ArticleSlide = {
  title: string
  body: string
}

export type Article = {
  id: string
  subject_id: string
  title: string
  description: string | null
  slides: ArticleSlide[]
  order_index: number
}

export type Question = {
  id: string
  subject_id: string
  video_id: string | null
  article_id: string | null
  kind: "quiz" | "test"
  difficulty: number
  question: string
  options: string[]
  correct_index: number
  explanation: string
}
