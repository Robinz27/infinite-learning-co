import type { Metadata } from "next"
import { IBM_Plex_Sans_Thai, JetBrains_Mono } from "next/font/google"
import { Analytics } from "@vercel/analytics/next"
import { ThemeProvider } from "@/components/theme-provider"
import { Toaster } from "@/components/ui/sonner"
import "./globals.css"

const sans = IBM_Plex_Sans_Thai({
  subsets: ["latin", "thai"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-plex-thai",
})

const mono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains",
})

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://infinitelearning.co"
const SITE_NAME = "infinite learning co."
const SITE_TITLE = "infinite learning co. — เรียนรู้ไม่ใช่แค่จำ พร้อมคำอธิบายทุกข้อ"
const SITE_DESCRIPTION =
  "แพลตฟอร์มเรียนรู้แบบโต้ตอบ มีวิดีโอ บทความ แบบฝึกหัด แบบทดสอบ และ AI Tutor ช่วยอธิบายทุกคำตอบ รองรับคณิตศาสตร์ เขียนโค้ด ฟิสิกส์ ชีววิทยา และภาษาอังกฤษ"

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: SITE_TITLE,
    template: `%s · ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  keywords: [
    "infinite learning co.",
    "infinite learning",
    "เรียนออนไลน์",
    "แพลตฟอร์มเรียนรู้",
    "ควิซ",
    "แบบฝึกหัด",
    "AI Tutor",
    "คณิตศาสตร์",
    "เขียนโค้ด",
    "ฟิสิกส์",
    "ภาษาอังกฤษ",
    "ชีววิทยา",
  ],
  authors: [{ name: SITE_NAME }],
  creator: SITE_NAME,
  publisher: SITE_NAME,
  category: "education",
  alternates: { canonical: "/" },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  openGraph: {
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    url: SITE_URL,
    siteName: SITE_NAME,
    images: [
      {
        url: "/og-image.jpg",
        width: 1200,
        height: 630,
        alt: SITE_TITLE,
      },
    ],
    locale: "th_TH",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
  },
  icons: {
    icon: [{ url: "/favicon.ico" }],
    shortcut: ["/favicon.ico"],
  },
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
}

export const viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0a0a0a" },
  ],
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="th" suppressHydrationWarning className={`${sans.variable} ${mono.variable} bg-background`}>
      <body className="font-sans antialiased">
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem storageKey="ilc-theme">
          {children}
          <Toaster
            position="bottom-center"
            richColors
            closeButton
            expand
            duration={4000}
            toastOptions={{
              classNames: {
                toast:
                  "border bg-popover text-popover-foreground shadow-lg rounded-xl text-sm backdrop-blur supports-[backdrop-filter]:bg-popover/90",
                title: "font-medium",
                description: "text-muted-foreground",
                actionButton: "bg-foreground text-background",
                cancelButton: "bg-muted text-muted-foreground",
              },
            }}
          />
        </ThemeProvider>
        {process.env.NODE_ENV === "production" && <Analytics />}
      </body>
    </html>
  )
}
