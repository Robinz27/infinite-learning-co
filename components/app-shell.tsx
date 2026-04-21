"use client"

import { useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetTrigger, SheetTitle, SheetHeader } from "@/components/ui/sheet"
import {
  GraduationCap,
  LayoutDashboard,
  PlayCircle,
  BookOpen,
  Dumbbell,
  FileCheck2,
  Menu,
  LogOut,
  History,
  Sparkles,
  Shield,
} from "lucide-react"
import { signOut } from "@/app/(app)/actions"
import { ThemeToggle } from "@/components/theme-toggle"

const NAV = [
  { href: "/dashboard", label: "ภาพรวม", icon: LayoutDashboard },
  { href: "/videos", label: "วิดีโอ", icon: PlayCircle },
  { href: "/articles", label: "บทความ", icon: BookOpen },
  { href: "/exercises", label: "แบบฝึกหัด", icon: Dumbbell },
  { href: "/test", label: "แบบทดสอบ", icon: FileCheck2 },
  { href: "/history", label: "ประวัติ", icon: History },
  { href: "/tutor", label: "ถาม AI", icon: Sparkles },
]

function NavLinks({ onNavigate, isAdmin }: { onNavigate?: () => void; isAdmin?: boolean }) {
  const pathname = usePathname()
  const items = isAdmin ? [...NAV, { href: "/admin", label: "หลังบ้าน", icon: Shield }] : NAV
  return (
    <nav className="flex flex-col gap-1">
      {items.map((item) => {
        const Icon = item.icon
        const active = pathname === item.href || pathname.startsWith(item.href + "/")
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            className={cn(
              "flex items-center gap-2.5 rounded-md px-3 py-2 text-sm transition-colors",
              active
                ? "bg-muted text-foreground font-medium"
                : "text-muted-foreground hover:bg-muted/60 hover:text-foreground",
            )}
          >
            <Icon className="h-4 w-4 shrink-0" />
            <span className="truncate">{item.label}</span>
          </Link>
        )
      })}
    </nav>
  )
}

export function AppShell({
  children,
  userName,
  isAdmin = false,
}: {
  children: React.ReactNode
  userName: string
  isAdmin?: boolean
}) {
  const [mobileOpen, setMobileOpen] = useState(false)
  return (
    <div className="flex min-h-svh flex-col bg-background">
      {/* Top bar */}
      <header className="sticky top-0 z-30 flex h-14 items-center gap-2 border-b bg-background/80 px-3 backdrop-blur sm:gap-3 sm:px-4 md:px-6">
        <div className="flex items-center md:hidden">
          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" aria-label="เปิดเมนู">
                <Menu className="h-5 w-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-[85vw] max-w-xs p-0">
              <SheetHeader className="border-b px-4 py-3 text-left">
                <SheetTitle className="flex items-center gap-2 text-base">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-primary text-primary-foreground">
                    <GraduationCap className="h-4 w-4" />
                  </span>
                  <span className="truncate">infinite learning co.</span>
                </SheetTitle>
              </SheetHeader>
              <div className="p-3">
                <NavLinks onNavigate={() => setMobileOpen(false)} isAdmin={isAdmin} />
              </div>
            </SheetContent>
          </Sheet>
        </div>

        <Link href="/dashboard" className="flex min-w-0 items-center gap-2">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-primary text-primary-foreground">
            <GraduationCap className="h-4 w-4" />
          </span>
          <span className="truncate text-sm font-semibold">infinite learning co.</span>
          <span className="hidden truncate text-xs text-muted-foreground xl:inline">· เรียนรู้ไม่ใช่แค่จำ</span>
        </Link>

        <div className="ml-auto flex items-center gap-1 sm:gap-2">
          <span className="hidden max-w-[14rem] truncate text-sm text-muted-foreground md:inline">
            สวัสดี, {userName}
          </span>
          <ThemeToggle />
          <form action={signOut}>
            <Button type="submit" variant="ghost" size="sm" className="gap-2 px-2 sm:px-3">
              <LogOut className="h-4 w-4" />
              <span className="hidden sm:inline">ออกจากระบบ</span>
              <span className="sr-only sm:hidden">ออกจากระบบ</span>
            </Button>
          </form>
        </div>
      </header>

      <div className="flex flex-1">
        {/* Sidebar */}
        <aside className="hidden shrink-0 border-r px-3 py-6 md:block md:w-56 lg:w-60 lg:px-4">
          <div className="sticky top-20">
            <div className="mb-3 px-3 text-xs font-medium uppercase tracking-wide text-muted-foreground">เมนู</div>
            <NavLinks isAdmin={isAdmin} />
          </div>
        </aside>

        {/* Main */}
        <main className="min-w-0 flex-1">
          <div className="animate-fade-in w-full px-4 py-6 sm:px-6 md:px-8 md:py-10 lg:px-10 xl:px-14 2xl:px-20">
            {children}
          </div>
        </main>
      </div>
    </div>
  )
}
