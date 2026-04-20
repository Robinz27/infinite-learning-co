import { PageHeader } from "@/components/page-header"
import { TutorChat } from "@/components/tutor-chat"

export default function TutorPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="AI Tutor"
        title="ถาม Learnly Tutor"
        description="ติวเตอร์ AI ที่ตอบได้ทุกเวลา — ขออธิบายเพิ่ม ขอโจทย์ฝึก หรือช่วยตีความเฉลย"
      />
      <TutorChat
        suggestions={[
          "อธิบาย Big-O ง่าย ๆ พร้อมตัวอย่าง",
          "ช่วยสรุป Pythagoras theorem ใน 3 บรรทัด",
          "ขอโจทย์คณิตศาสตร์ระดับง่ายมาฝึก 3 ข้อ",
          "ทำไม recursion ถึงใช้ stack?",
        ]}
      />
    </div>
  )
}
