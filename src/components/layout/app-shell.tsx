"use client"

import { useState, useEffect } from "react"
import { Sidebar } from "@/components/layout/sidebar"
import { Topbar } from "@/components/layout/topbar"
import { KeyboardShortcuts } from "@/components/layout/keyboard-shortcuts"

export function AppShell({
  user,
  children,
}: {
  user: { id: string; name: string; email: string }
  children: React.ReactNode
}) {
  const [mobileNavOpen, setMobileNavOpen] = useState(false)

  useEffect(() => {
    if (mobileNavOpen) {
      document.body.style.overflow = "hidden"
    } else {
      document.body.style.overflow = ""
    }
    return () => { document.body.style.overflow = "" }
  }, [mobileNavOpen])

  useEffect(() => {
    const close = () => setMobileNavOpen(false)
    window.addEventListener("revwall:close-mobile-nav", close)
    return () => window.removeEventListener("revwall:close-mobile-nav", close)
  }, [])

  return (
    <>
      <div className="flex h-screen w-full bg-background overflow-hidden text-text-main">
        {mobileNavOpen && (
          <button
            type="button"
            aria-label="Close navigation"
            className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden"
            onClick={() => setMobileNavOpen(false)}
          />
        )}
        <Sidebar mobileOpen={mobileNavOpen} onMobileClose={() => setMobileNavOpen(false)} />
        <div className="flex flex-1 flex-col overflow-hidden relative min-w-0">
          <Topbar user={user} onMenuClick={() => setMobileNavOpen(true)} />
          <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 relative scrollbar-thin">
            <div className="fixed top-0 left-1/2 -translate-x-1/2 w-3/4 h-[600px] bg-gold/3 blur-[150px] rounded-full pointer-events-none -z-10" />
            <div className="fixed bottom-0 right-0 w-[500px] h-[500px] bg-purple/3 blur-[120px] rounded-full pointer-events-none -z-10" />
            {children}
          </main>
        </div>
      </div>
      <KeyboardShortcuts />
    </>
  )
}
