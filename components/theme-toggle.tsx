"use client"

import * as React from "react"
import { Moon, Sun } from "lucide-react"
import { useTheme } from "next-themes"
import { Button } from "@/components/ui/button"

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme()
  const [mounted, setMounted] = React.useState(false)

  React.useEffect(() => {
    setMounted(true)
  }, [])

  const isDark = mounted && resolvedTheme === "dark"

  const toggle = React.useCallback(() => {
    const next = isDark ? "light" : "dark"

    // Use View Transitions API when available for a smooth cross-fade.
    // @ts-expect-error - startViewTransition is not yet in TS lib
    if (typeof document !== "undefined" && document.startViewTransition) {
      // @ts-expect-error - same as above
      document.startViewTransition(() => {
        setTheme(next)
      })
      return
    }

    setTheme(next)
  }, [isDark, setTheme])

  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      aria-label={isDark ? "สลับเป็นธีมสว่าง" : "สลับเป็นธีมมืด"}
      onClick={toggle}
      className="relative"
    >
      <Sun className="h-4 w-4 rotate-0 scale-100 transition-transform duration-500 dark:-rotate-90 dark:scale-0" />
      <Moon className="absolute h-4 w-4 rotate-90 scale-0 transition-transform duration-500 dark:rotate-0 dark:scale-100" />
      <span className="sr-only">สลับธีม</span>
    </Button>
  )
}
