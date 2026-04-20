import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Home, ArrowLeft } from "lucide-react"

export const metadata = {
  title: "ไม่พบหน้าที่ต้องการ",
  robots: { index: false, follow: false },
}

export default function NotFound() {
  return (
    <main className="flex min-h-svh flex-col items-center justify-center bg-background px-6 py-16 text-center">
      <div className="mb-6 inline-flex items-center gap-2 rounded-full border bg-muted/40 px-3 py-1 text-xs font-medium text-muted-foreground">
        404 · Page not found
      </div>
      <h1 className="max-w-md text-balance text-3xl font-semibold tracking-tight sm:text-4xl">
        ไม่พบหน้าที่คุณกำลังมองหา
      </h1>
      <p className="mt-3 max-w-md text-pretty text-muted-foreground">
        ลิงก์อาจถูกย้ายหรือถูกลบไปแล้ว ลองกลับไปยังหน้าแรกหรือเริ่มเรียนรู้ในหน้าภาพรวม
      </p>
      <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row">
        <Button asChild variant="outline" className="bg-transparent">
          <Link href="/">
            <ArrowLeft className="mr-1.5 h-4 w-4" />
            กลับหน้าแรก
          </Link>
        </Button>
        <Button asChild>
          <Link href="/dashboard">
            <Home className="mr-1.5 h-4 w-4" />
            ไปที่ภาพรวม
          </Link>
        </Button>
      </div>
    </main>
  )
}
