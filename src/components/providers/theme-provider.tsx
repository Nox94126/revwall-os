"use client"

import { useEffect } from "react"
import { useSettings } from "@/lib/storage-hooks"

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const { settings } = useSettings()

  useEffect(() => {
    const root = document.documentElement
    root.style.setProperty("--gold", settings.accentColor)
    root.style.setProperty("--gold-highlight", settings.accentColor)

    if (settings.customTheme?.background) {
      root.style.setProperty("--background", settings.customTheme.background)
    }
    if (settings.customTheme?.surface) {
      root.style.setProperty("--surface", settings.customTheme.surface)
    }
    if (settings.customTheme?.gold) {
      root.style.setProperty("--gold", settings.customTheme.gold)
    }

    const fontScale = settings.fontSize === "sm" ? "14px" : settings.fontSize === "lg" ? "17px" : "16px"
    root.style.fontSize = fontScale

    if (!settings.animations) {
      root.classList.add("reduce-motion")
    } else {
      root.classList.remove("reduce-motion")
    }
  }, [settings])

  return <>{children}</>
}
