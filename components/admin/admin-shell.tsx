"use client"

import { useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetTrigger, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import {
  Shield,
  LayoutDashboard,
  FolderTree,
  PlayCircle,
  BookOpen,
  HelpCircle,
  Users,
  Menu,
  ArrowLeft,
} from "lucide-react"
import { ThemeToggle } from "@/components/theme-toggle"
import { signOut } from "@/app/(app)/actions"
import { LogOut } from "lucide-react"

const NAV = [
  { href: "/admin", label: "ภาพรวม", icon: LayoutDashboard },
  { href: "/admin/subjects", label: "วิชา", icon: FolderTree },
  { href: "/admin/videos", label: "วิดีโอ", icon: PlayCircle },
  { href: "/admin/articles", label: "บทความ", icon: BookOpen },
  { href: "/admin/questions", label: "คำถาม", icon: HelpCircle },
  { href: "/admin/users", label: "ผู้ใช้", icon: Users },
]

function NavLinks({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname()
  return (
    <nav className="flex flex-col gap-1">
      {NAV.map((item) => {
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

export function AdminShell({ children, userName }: { children: React.ReactNode; userName: string }) {
  const [open, setOpen] = useState(false)
  return (
    <div className="flex min-h-svh flex-col bg-background">
      <header className="sticky top-0 z-30 flex h-14 items-center gap-2 border-b bg-background/80 px-3 backdrop-blur sm:gap-3 sm:px-4 md:px-6">
        <div className="flex items-center md:hidden">
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" aria-label="เปิดเมนู">
                <Menu className="h-5 w-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-[85vw] max-w-xs p-0">
              <SheetHeader className="border-b px-4 py-3 text-left">
                <SheetTitle className="flex items-center gap-2 text-base">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-foreground text-background">
                    <Shield className="h-4 w-4" />
                  </span>
                  <span className="truncate">infinite learning co. · Admin</span>
                </SheetTitle>
              </SheetHeader>
              <div className="p-3">
                <NavLinks onNavigate={() => setOpen(false)} />
              </div>
            </SheetContent>
          </Sheet>
        </div>

        <Link href="/admin" className="flex min-w-0 items-center gap-2">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-foreground text-background">
            <Shield className="h-4 w-4" />
          </span>
          <span className="truncate text-sm font-semibold">Admin</span>
          <span className="hidden truncate text-xs text-muted-foreground lg:inline">· infinite learning co.</span>
        </Link>

        <div className="ml-auto flex items-center gap-1 sm:gap-2">
          <Button asChild variant="ghost" size="sm" className="gap-1.5 px-2 sm:px-3">
            <Link href="/dashboard">
              <ArrowLeft className="h-4 w-4" />
              <span className="hidden sm:inline">กลับหน้าเรียน</span>
            </Link>
          </Button>
          <span className="hidden max-w-[12rem] truncate text-sm text-muted-foreground lg:inline">{userName}</span>
          <ThemeToggle />
          <form action={signOut}>
            <Button type="submit" variant="ghost" size="sm" className="gap-2 px-2 sm:px-3">
              <LogOut className="h-4 w-4" />
              <span className="sr-only sm:hidden">ออกจากระบบ</span>
            </Button>
          </form>
        </div>
      </header>

      <div className="flex flex-1">
        <aside className="hidden shrink-0 border-r px-3 py-6 md:block md:w-56 lg:w-60 lg:px-4">
          <div className="sticky top-20">
            <div className="mb-3 px-3 text-xs font-medium uppercase tracking-wide text-muted-foreground">
              จัดการระบบ
            </div>
            <NavLinks />
          </div>
        </aside>

        <main className="min-w-0 flex-1">
          <div className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 md:px-8 md:py-10 xl:max-w-7xl">{children}</div>
        </main>
      </div>
    </div>
  )
}
