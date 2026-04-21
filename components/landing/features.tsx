import { PlayCircle, BookOpen, Dumbbell, FileCheck2, Sparkles, Lightbulb } from "lucide-react"
import { Reveal } from "@/components/reveal"

const FEATURES = [
  {
    icon: PlayCircle,
    title: "วิดีโอบทเรียน",
    desc: "ดูวิดีโอแบบเป็นขั้นตอน พร้อมควิซเล็ก ๆ ท้ายคลิปให้ทบทวนทันที",
  },
  {
    icon: BookOpen,
    title: "บทความแบบสไลด์",
    desc: "อ่านสรุปเนื้อหาทีละสไลด์ อ่านจบมีแบบฝึกสั้น ๆ ให้เช็กความเข้าใจ",
  },
  {
    icon: Dumbbell,
    title: "แบบฝึกหัดสุ่ม",
    desc: "สุ่มข้อจากทุกหัวข้อที่เคยเรียน ฝึกบ่อยเท่าที่ต้องการ มีคำอธิบายทุกข้อ",
  },
  {
    icon: FileCheck2,
    title: "แบบทดสอบ",
    desc: "โจทย์ที่ยากขึ้นแยกจากแบบฝึกหัด วัดความเข้าใจแบบเจาะลึกรายวิชา",
  },
  {
    icon: Lightbulb,
    title: "คำอธิบายทุกข้อ",
    desc: "ไม่ว่าตอบถูกหรือผิด ระบบจะอธิบายเหตุผลและวิธีคิดให้เสมอ",
  },
  {
    icon: Sparkles,
    title: "AI Tutor ถามต่อได้",
    desc: "ยังไม่เข้าใจ? กดถาม AI ต่อจากคำอธิบายได้ทันทีในข้อเดียวกัน",
  },
]

export function Features() {
  return (
    <section id="features" className="border-b">
      <div className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
        <Reveal className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">ฟีเจอร์หลัก</p>
          <h2 className="mt-2 text-balance text-3xl font-semibold tracking-tight sm:text-4xl">
            เครื่องมือเรียนรู้ครบในที่เดียว
          </h2>
          <p className="mt-3 text-pretty text-muted-foreground">
            ทุกขั้นตอนของการเรียนรู้ ตั้งแต่ดู อ่าน ฝึก ไปจนถึงทดสอบ ทำได้ในแพลตฟอร์มเดียว
          </p>
        </Reveal>

        <Reveal stagger className="mt-12 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map(({ icon: Icon, title, desc }) => (
            <div
              key={title}
              className="card-hover group flex flex-col rounded-xl border bg-card p-5 hover:border-foreground/20 hover:bg-muted/40"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-md border bg-background transition-transform duration-200 group-hover:-rotate-3 group-hover:scale-105">
                <Icon className="h-5 w-5" />
              </div>
              <h3 className="mt-4 text-base font-semibold tracking-tight">{title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground text-pretty">{desc}</p>
            </div>
          ))}
        </Reveal>
      </div>
    </section>
  )
}
