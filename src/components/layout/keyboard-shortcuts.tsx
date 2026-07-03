"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"

export function KeyboardShortcuts() {
  const router = useRouter()

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const mod = e.ctrlKey || e.metaKey
      if (!mod) return

      const routes: Record<string, string> = {
        d: "/dashboard",
        t: "/tasks",
        g: "/goals",
        h: "/habits",
        n: "/notes",
        j: "/notes?tab=journal",
      }

      const key = e.key.toLowerCase()
      if (routes[key] && !e.shiftKey) {
        e.preventDefault()
        router.push(routes[key])
      }
    }
    document.addEventListener("keydown", handler)
    return () => document.removeEventListener("keydown", handler)
  }, [router])

  return null
}
