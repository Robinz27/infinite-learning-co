import type { Metadata } from "next"
import { createClient } from "@/lib/supabase/server"
import { LandingNav } from "@/components/landing/landing-nav"
import { Hero } from "@/components/landing/hero"
import { Features } from "@/components/landing/features"
import { Subjects } from "@/components/landing/subjects"
import { HowItWorks } from "@/components/landing/how-it-works"
import { CTA } from "@/components/landing/cta"
import { LandingFooter } from "@/components/landing/landing-footer"

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://infinitelearning.co"

export const metadata: Metadata = {
  title: "infinite learning co. — เรียนรู้ไม่ใช่แค่จำ พร้อมคำอธิบายทุกข้อ",
  description:
    "แพลตฟอร์มเรียนรู้แบบโต้ตอบ มีวิดีโอ บทความ แบบฝึกหัด แบบทดสอบ และ AI Tutor ช่วยอธิบายทุกคำตอบ รองรับคณิตศาสตร์ เขียนโค้ด ฟิสิกส์ ชีววิทยา และภาษาอังกฤษ",
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: SITE_URL,
    title: "infinite learning co. — เรียนรู้ไม่ใช่แค่จำ พร้อมคำอธิบายทุกข้อ",
    description:
      "แพลตฟอร์มเรียนรู้แบบโต้ตอบ พร้อมคำอธิบายทุกข้อและ AI Tutor รองรับ 5 วิชาหลัก",
  },
}

export default async function LandingPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  const authed = !!user

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: "infinite learning co.",
      url: SITE_URL,
      inLanguage: "th-TH",
      potentialAction: {
        "@type": "SearchAction",
        target: `${SITE_URL}/dashboard?q={search_term_string}`,
        "query-input": "required name=search_term_string",
      },
    },
    {
      "@context": "https://schema.org",
      "@type": "EducationalOrganization",
      name: "infinite learning co.",
      url: SITE_URL,
      description:
        "แพลตฟอร์มเรียนรู้แบบโต้ตอบ มีวิดีโอ บทความ แบบฝึกหัด และแบบทดสอบ พร้อมคำอธิบายทุกข้อ",
      sameAs: [],
    },
  ]

  return (
    <div className="flex min-h-svh flex-col bg-background">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <LandingNav authed={authed} />
      <main className="flex-1">
        <Hero authed={authed} />
        <Features />
        <Subjects />
        <HowItWorks />
        <CTA authed={authed} />
      </main>
      <LandingFooter />
    </div>
  )
}
