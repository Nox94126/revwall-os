"use client"

import { useEffect, useState } from "react"
import { Bell, Search, Plus, Sun, Moon } from "lucide-react"

export function Topbar({ user }: { user: any }) {
  const [time, setTime] = useState<Date | null>(null)

  useEffect(() => {
    setTime(new Date())
    const timer = setInterval(() => setTime(new Date()), 1000)
    return () => clearInterval(timer)
  }, [])

  return (
    <header className="flex h-20 shrink-0 items-center justify-between border-b border-border bg-background px-8">
      <div className="flex flex-col">
        <h2 className="font-display text-2xl font-semibold text-text-main">
          Good Morning, {user?.name?.split(' ')[0]} <span className="text-gold">👑</span>
        </h2>
        <p className="text-sm text-text-muted">"Discipline today, Freedom tomorrow."</p>
      </div>

      <div className="flex items-center gap-6">
        <div className="flex flex-col justify-center border-r border-border pr-6 min-w-24">
          <span className="text-[10px] font-semibold tracking-widest text-text-muted uppercase mb-1">Time</span>
          <span className="font-mono text-lg text-text-main">
            {time ? time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : "--:--"}
          </span>
        </div>

        <div className="flex flex-col justify-center border-r border-border pr-6 min-w-24">
          <span className="text-[10px] font-semibold tracking-widest text-text-muted uppercase mb-1">Date</span>
          <span className="text-sm font-medium text-text-main">
            {time ? time.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : "..."}
          </span>
        </div>

        <div className="flex flex-col justify-center border-r border-border pr-6">
           <span className="text-[10px] font-semibold tracking-widest text-text-muted uppercase mb-1">Weather</span>
           <div className="flex items-center gap-2">
             <Sun className="h-4 w-4 text-gold" />
             <span className="text-sm font-medium text-text-main">28°C</span>
           </div>
        </div>

        <div className="flex items-center gap-3 border-r border-border pr-6">
          <button className="flex h-10 w-10 items-center justify-center rounded-full bg-surface-highlight text-text-muted hover:text-text-main transition-colors">
            <Search className="h-4 w-4" />
          </button>
          <button className="flex h-10 w-10 items-center justify-center rounded-full bg-gold text-background-secondary transition-colors hover:bg-gold-highlight">
            <Plus className="h-5 w-5" />
          </button>
          <button className="relative flex h-10 w-10 items-center justify-center rounded-full bg-surface-highlight text-text-muted hover:text-text-main transition-colors">
            <Bell className="h-4 w-4" />
            <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-status-fall border-2 border-surface-highlight"></span>
          </button>
        </div>

        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-full bg-surface flex items-center justify-center overflow-hidden border border-gold/30 gold-glow">
             <span className="text-gold font-bold font-display">{user?.name?.charAt(0)}</span>
          </div>
          <div className="flex flex-col">
            <span className="text-sm font-medium text-text-main">{user?.name}</span>
            <span className="text-xs text-gold">Elite Trader</span>
          </div>
        </div>
      </div>
    </header>
  )
}
