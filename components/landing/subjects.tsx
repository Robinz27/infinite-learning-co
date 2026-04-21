import { Sigma, Code2, Atom, Languages, Leaf } from "lucide-react"
import { Reveal } from "@/components/reveal"

const SUBJECTS = [
  { icon: Sigma, name: "คณิตศาสตร์", desc: "พีชคณิต ฟังก์ชัน และแคลคูลัสพื้นฐาน" },
  { icon: Code2, name: "เขียนโค้ด", desc: "พื้นฐาน JavaScript, HTML/CSS, โครงสร้างข้อมูล" },
  { icon: Atom, name: "ฟิสิกส์", desc: "กลศาสตร์ คลื่น ไฟฟ้า และแสง" },
  { icon: Languages, name: "ภาษาอังกฤษ", desc: "ไวยากรณ์ คำศัพท์ และการใช้จริง" },
  { icon: Leaf, name: "ชีววิทยา", desc: "เซลล์ พันธุกรรม และระบบร่างกาย" },
]

export function Subjects() {
  return (
    <section id="subjects" className="border-b bg-muted/30">
      <div className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
        <Reveal className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">วิชาที่เปิดสอน</p>
          <h2 className="mt-2 text-balance text-3xl font-semibold tracking-tight sm:text-4xl">
            เลือกได้ 5 วิชาหลัก
          </h2>
          <p className="mt-3 text-pretty text-muted-foreground">
            ทุกวิชามีวิดีโอ บทความ แบบฝึกหัด และแบบทดสอบครบชุด พร้อมคำอธิบายภาษาไทยเข้าใจง่าย
          </p>
        </Reveal>

        <Reveal stagger className="mt-12 grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
          {SUBJECTS.map(({ icon: Icon, name, desc }) => (
            <div
              key={name}
              className="card-hover group flex items-start gap-4 rounded-xl border bg-card p-5 hover:border-foreground/20"
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md border bg-background transition-transform duration-200 group-hover:-rotate-3 group-hover:scale-105">
                <Icon className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <h3 className="text-base font-semibold tracking-tight">{name}</h3>
                <p className="mt-0.5 text-sm text-muted-foreground text-pretty">{desc}</p>
              </div>
            </div>
          ))}
        </Reveal>
      </div>
    </section>
  )
}
