import type { MetadataRoute } from "next"

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Learnly — เรียนรู้ไม่ใช่แค่จำ",
    short_name: "Learnly",
    description: "แพลตฟอร์มเรียนรู้แบบโต้ตอบ พร้อมคำอธิบายทุกข้อและ AI Tutor",
    start_url: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#0a0a0a",
    orientation: "portrait",
    lang: "th",
    categories: ["education", "productivity"],
  }
}
