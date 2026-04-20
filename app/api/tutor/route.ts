import { streamText, convertToModelMessages, type UIMessage } from "ai"
import { createGoogleGenerativeAI } from "@ai-sdk/google"
import { createClient } from "@/lib/supabase/server"

const google = createGoogleGenerativeAI({
  apiKey: process.env.GOOGLE_GENERATIVE_AI_API_KEY,
})

export const maxDuration = 30

type TutorContext = {
  subject?: string
  question?: string
  correctAnswer?: string
  explanation?: string
}

export async function POST(req: Request) {
  // Require auth so only logged-in users can use the tutor
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) {
    return new Response("Unauthorized", { status: 401 })
  }

  const body = (await req.json()) as { messages: UIMessage[]; context?: TutorContext }
  const messages = body.messages ?? []
  const ctx = body.context

  const contextBlock = ctx
    ? [
        "บริบทที่นักเรียนกำลังสนใจ:",
        ctx.subject && `- วิชา: ${ctx.subject}`,
        ctx.question && `- คำถาม: ${ctx.question}`,
        ctx.correctAnswer && `- คำตอบที่ถูก: ${ctx.correctAnswer}`,
        ctx.explanation && `- คำอธิบายในระบบ: ${ctx.explanation}`,
      ]
        .filter(Boolean)
        .join("\n")
    : ""

  const system = [
    "คุณคือติวเตอร์ AI ของ infinite learning co. ที่เป็นมิตรและอธิบายเก่ง",
    "ตอบเป็นภาษาไทยเสมอ (ยกเว้นศัพท์เทคนิคที่ควรคงภาษาอังกฤษ)",
    "อธิบายแบบเข้าใจง่าย ใช้การเปรียบเทียบและตัวอย่าง",
    "หากจำเป็นให้แบ่งเป็นขั้นตอนหรือ bullet points",
    "ถ้าเป็นคณิตศาสตร์ ใช้ LaTeX ห่อด้วย $$ ... $$",
    "ถ้าเป็นโค้ด ใช้ code block พร้อมระบุภาษา",
    "ถ้าไม่แน่ใจ บอกตรง ๆ แทนที่จะมั่ว",
    "ห้ามคุยนอกเรื่องการศึกษา ถ้าผู้ใช้ถามนอกเรื่องให้ปฏิเสธอย่างสุภาพและชวนกลับมาที่บทเรียน",
    contextBlock,
  ]
    .filter(Boolean)
    .join("\n\n")

  const result = streamText({
    model: google("gemini-flash-latest"),
    system,
    messages: await convertToModelMessages(messages),
  })

  return result.toUIMessageStreamResponse()
}
