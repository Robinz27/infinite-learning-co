"use client"

import { useState, useEffect, useRef } from "react"
import { useChat } from "@ai-sdk/react"
import { DefaultChatTransport } from "ai"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Spinner } from "@/components/ui/spinner"
import { cn } from "@/lib/utils"
import { Send, Sparkles, User, RotateCcw } from "lucide-react"

export type TutorContext = {
  subject?: string
  question?: string
  correctAnswer?: string
  explanation?: string
}

type Props = {
  context?: TutorContext
  suggestions?: string[]
  compact?: boolean
  placeholder?: string
}

export function TutorChat({
  context,
  suggestions = [
    "ช่วยอธิบายแนวคิดหลักอีกครั้งด้วยตัวอย่าง",
    "ขอโจทย์ลักษณะเดียวกันมาฝึกเพิ่ม",
    "ทำไมตัวเลือกอื่นถึงผิด?",
  ],
  compact = false,
  placeholder = "พิมพ์คำถามของคุณ...",
}: Props) {
  const [input, setInput] = useState("")
  const { messages, sendMessage, status, setMessages } = useChat({
    transport: new DefaultChatTransport({
      api: "/api/tutor",
      prepareSendMessagesRequest: ({ messages }) => ({
        body: { messages, context },
      }),
    }),
  })

  const listRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" })
  }, [messages])

  const isBusy = status === "streaming" || status === "submitted"

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const text = input.trim()
    if (!text || isBusy) return
    sendMessage({ text })
    setInput("")
  }

  function handleSuggestion(text: string) {
    if (isBusy) return
    sendMessage({ text })
  }

  function extractText(parts: unknown): string {
    if (!Array.isArray(parts)) return ""
    return parts
      .filter((p): p is { type: "text"; text: string } => !!p && typeof p === "object" && "type" in p && p.type === "text")
      .map((p) => p.text)
      .join("")
  }

  return (
    <Card className="flex flex-col overflow-hidden">
      <div className="flex items-center justify-between gap-2 border-b px-4 py-3">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-md bg-primary/10 text-primary">
            <Sparkles className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-medium">AI Tutor</p>
            <p className="text-xs text-muted-foreground">ติวเตอร์ AI จาก infinite learning co.</p>
          </div>
        </div>
        {messages.length > 0 && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="gap-1.5"
            onClick={() => setMessages([])}
            disabled={isBusy}
            aria-label="เริ่มแชทใหม่"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">เริ่มใหม่</span>
          </Button>
        )}
      </div>

      <CardContent
        ref={listRef}
        className={cn(
          "flex flex-1 flex-col gap-3 overflow-y-auto p-4",
          compact ? "max-h-64 min-h-48" : "max-h-[60vh] min-h-72",
        )}
        aria-live="polite"
      >
        {messages.length === 0 && (
          <div className="flex flex-col gap-3 text-sm">
            <p className="text-muted-foreground">
              ถามได้เลย — อธิบายเพิ่มเติม ขอตัวอย่าง หรือให้ AI สร้างโจทย์ฝึกเพิ่ม
            </p>
            <div className="flex flex-wrap gap-2">
              {suggestions.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => handleSuggestion(s)}
                  className="rounded-full border bg-muted/40 px-3 py-1.5 text-xs transition-colors hover:bg-muted"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((m) => {
          const text = extractText(m.parts)
          const isUser = m.role === "user"
          return (
            <div
              key={m.id}
              className={cn("flex items-start gap-2", isUser ? "flex-row-reverse" : "flex-row")}
            >
              <div
                className={cn(
                  "flex h-7 w-7 shrink-0 items-center justify-center rounded-md border",
                  isUser ? "bg-primary/10 text-primary" : "bg-muted/40 text-muted-foreground",
                )}
                aria-hidden
              >
                {isUser ? <User className="h-3.5 w-3.5" /> : <Sparkles className="h-3.5 w-3.5" />}
              </div>
              <div
                className={cn(
                  "min-w-0 max-w-[85%] rounded-lg border px-3 py-2 text-sm leading-relaxed sm:max-w-[75%]",
                  isUser ? "bg-primary/5" : "bg-card",
                )}
              >
                <p className="whitespace-pre-wrap text-pretty">{text || <span className="italic text-muted-foreground">กำลังคิด…</span>}</p>
              </div>
            </div>
          )
        })}

        {isBusy && messages.at(-1)?.role === "user" && (
          <div className="flex items-center gap-2 pl-9 text-xs text-muted-foreground">
            <Spinner className="h-3 w-3" />
            <span>กำลังตอบ…</span>
          </div>
        )}
      </CardContent>

      <form onSubmit={handleSubmit} className="flex items-center gap-2 border-t p-3">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={placeholder}
          className="flex-1 rounded-md border bg-background px-3 py-2 text-sm outline-none ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          disabled={isBusy}
          aria-label="คำถามของคุณ"
        />
        <Button type="submit" size="icon" disabled={!input.trim() || isBusy} aria-label="ส่งคำถาม">
          {isBusy ? <Spinner className="h-4 w-4" /> : <Send className="h-4 w-4" />}
        </Button>
      </form>

      {context?.question && (
        <div className="border-t bg-muted/30 px-4 py-2">
          <div className="flex items-start gap-2 text-xs text-muted-foreground">
            <Badge variant="outline" className="shrink-0">
              บริบท
            </Badge>
            <span className="line-clamp-1 text-pretty">{context.question}</span>
          </div>
        </div>
      )}
    </Card>
  )
}
