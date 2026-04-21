import { Reveal } from "@/components/reveal"

const STEPS = [
  {
    num: "01",
    title: "เลือกหัวข้อที่สนใจ",
    desc: "เลือกวิชาและเลือกวิดีโอหรือบทความที่อยากเรียนรู้เป็นอย่างแรก",
  },
  {
    num: "02",
    title: "เรียนรู้และทดลองทำ",
    desc: "ดูวิดีโอหรืออ่านบทความแบบสไลด์ จบแต่ละบทจะมีควิซให้ลองทำทันที",
  },
  {
    num: "03",
    title: "ทบทวนและต่อยอด",
    desc: "อ่านคำอธิบายทุกข้อ ถาม AI Tutor เพิ่มเติม แล้วกลับไปฝึกซ้ำในส่วนแบบฝึกหัด",
  },
]

export function HowItWorks() {
  return (
    <section id="how" className="border-b">
      <div className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
        <Reveal className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">วิธีใช้งาน</p>
          <h2 className="mt-2 text-balance text-3xl font-semibold tracking-tight sm:text-4xl">
            เริ่มเรียนรู้ได้ใน 3 ขั้นตอน
          </h2>
        </Reveal>

        <Reveal as="ol" stagger className="mt-12 grid grid-cols-1 gap-4 sm:grid-cols-3 sm:gap-6">
          {STEPS.map(({ num, title, desc }) => (
            <li key={num} className="card-hover rounded-xl border bg-card p-6 hover:border-foreground/20">
              <div className="font-mono text-xs font-semibold tracking-wider text-muted-foreground">{num}</div>
              <h3 className="mt-3 text-lg font-semibold tracking-tight">{title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground text-pretty">{desc}</p>
            </li>
          ))}
        </Reveal>
      </div>
    </section>
  )
}
