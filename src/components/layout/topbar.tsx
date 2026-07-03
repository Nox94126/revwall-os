"use client"

import { useEffect, useState, useRef } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Bell, Plus, Zap, CheckSquare, BookOpen, Target, LineChart, DollarSign, Activity, Calendar, Command, TrendingUp, Menu } from "lucide-react"
import { useNotifications } from "@/lib/storage-hooks"
import { getProfile } from "@/lib/local-storage"
import { CommandPalette, useCommandPalette } from "@/components/ui/command-palette"

const QUICK_ACTIONS = [
  { icon: CheckSquare, label: "New Task", href: "/tasks", color: "text-green", bg: "bg-green/10" },
  { icon: BookOpen, label: "New Note", href: "/notes", color: "text-blue", bg: "bg-blue/10" },
  { icon: LineChart, label: "Log Trade", href: "/trading", color: "text-purple", bg: "bg-purple/10" },
  { icon: Target, label: "New Goal", href: "/goals", color: "text-amber", bg: "bg-amber/10" },
  { icon: DollarSign, label: "Add Expense", href: "/finance", color: "text-red", bg: "bg-red/10" },
  { icon: Activity, label: "New Habit", href: "/habits", color: "text-teal", bg: "bg-teal/10" },
  { icon: Calendar, label: "New Event", href: "/calendar", color: "text-gold", bg: "bg-gold/10" },
  { icon: Zap, label: "Automation", href: "/automation", color: "text-pink", bg: "bg-pink/10" },
]

function getGreeting(name: string): { greeting: string; emoji: string } {
  const hour = new Date().getHours()
  if (hour >= 5 && hour < 12) return { greeting: `Good Morning, ${name}`, emoji: "🌅" }
  if (hour >= 12 && hour < 17) return { greeting: `Good Afternoon, ${name}`, emoji: "☀️" }
  if (hour >= 17 && hour < 21) return { greeting: `Good Evening, ${name}`, emoji: "🌆" }
  return { greeting: `Night Session, ${name}`, emoji: "🌙" }
}

const MOTIVATIONAL_QUOTES = [
  "Discipline today. Freedom tomorrow.",
  "The compound effect of small wins.",
  "Execute like your future depends on it.",
  "Champions are made in the off-season.",
  "Your habits are your destiny.",
  "Build the empire. One day at a time.",
  "Consistency beats intensity.",
  "Act as if. Then it becomes real.",
]

export function Topbar({ user, onMenuClick }: { user: any; onMenuClick?: () => void }) {
  const router = useRouter()
  const [time, setTime] = useState<Date | null>(null)
  const { open: cmdOpen, setOpen: setCmdOpen } = useCommandPalette()
  const [quickActionsOpen, setQuickActionsOpen] = useState(false)
  const [notificationsOpen, setNotificationsOpen] = useState(false)
  const [quote] = useState(() => MOTIVATIONAL_QUOTES[Math.floor(Math.random() * MOTIVATIONAL_QUOTES.length)])
  const [profile, setProfile] = useState<any>(null)
  const quickRef = useRef<HTMLDivElement>(null)
  const notifRef = useRef<HTMLDivElement>(null)
  const { notifications, unreadCount, markAllRead } = useNotifications()

  const NOTIF_ICONS: Record<string, any> = {
    habit: Activity,
    task: CheckSquare,
    trade: TrendingUp,
    info: Bell,
    success: CheckSquare,
    warning: Bell,
  }
  const NOTIF_COLORS: Record<string, string> = {
    habit: "text-green",
    task: "text-amber",
    trade: "text-purple",
    info: "text-blue",
    success: "text-green",
    warning: "text-amber",
  }

  // Load profile from localStorage
  useEffect(() => {
    if (typeof window !== "undefined") {
      setProfile(getProfile())
      const handler = () => setProfile(getProfile())
      window.addEventListener("revwall:data-changed", handler)
      return () => window.removeEventListener("revwall:data-changed", handler)
    }
  }, [])

  // Clock
  useEffect(() => {
    setTime(new Date())
    const timer = setInterval(() => setTime(new Date()), 1000)
    return () => clearInterval(timer)
  }, [])

  // Close dropdowns on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (quickRef.current && !quickRef.current.contains(e.target as Node)) setQuickActionsOpen(false)
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) setNotificationsOpen(false)
    }
    document.addEventListener("mousedown", handler)
    return () => document.removeEventListener("mousedown", handler)
  }, [])

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setQuickActionsOpen(false)
        setNotificationsOpen(false)
      }
    }
    document.addEventListener("keydown", handler)
    return () => document.removeEventListener("keydown", handler)
  }, [])

  const displayName = profile?.name || user?.name || "User"
  const displayRole = profile?.role || "Elite Trader"
  const { greeting, emoji } = getGreeting(displayName.split(" ")[0])
  const avatarInitial = displayName.charAt(0).toUpperCase()

  return (
    <>
      <header className="flex h-16 lg:h-20 shrink-0 items-center justify-between border-b border-border bg-background/80 backdrop-blur-md px-4 sm:px-6 lg:px-8 z-30 relative gap-3">
        {/* Left: Mobile menu + Greeting */}
        <div className="flex items-center gap-3 min-w-0 flex-1">
          <button
            type="button"
            onClick={onMenuClick}
            aria-label="Open navigation menu"
            className="lg:hidden flex h-9 w-9 items-center justify-center rounded-lg bg-surface-highlight border border-border text-text-muted hover:text-gold transition-colors shrink-0"
          >
            <Menu className="h-4 w-4" />
          </button>
          <div className="flex flex-col min-w-0">
          <h2 className="font-display text-lg lg:text-xl font-semibold text-text-main truncate">
            {greeting} <span>{emoji}</span>
          </h2>
          <p className="text-xs text-text-muted truncate hidden sm:block">"{quote}"</p>
          </div>
        </div>

        {/* Right: Actions */}
        <div className="flex items-center gap-3 shrink-0">
          {/* Clock & Date */}
          <div className="hidden lg:flex flex-col items-end justify-center pr-4 border-r border-border">
            <span className="font-mono text-sm font-semibold text-text-main tabular-nums">
              {time ? time.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" }) : "--:--:--"}
            </span>
            <span className="text-[10px] text-text-muted">
              {time ? time.toLocaleDateString("en-GB", { weekday: "short", day: "2-digit", month: "short", year: "numeric" }) : "---"}
            </span>
          </div>

          {/* Search / Command Palette trigger */}
          <div className="relative">
            <button
              onClick={() => setCmdOpen(true)}
              className="flex items-center gap-2 h-9 px-3 bg-surface-highlight border border-border rounded-lg text-text-muted hover:text-text-main hover:border-border-highlight transition-all duration-200 text-sm group"
            >
              <Command className="h-3.5 w-3.5 group-hover:text-gold transition-colors" />
              <span className="hidden lg:block text-xs">Command Palette...</span>
              <kbd className="hidden lg:block text-[9px] bg-background px-1.5 py-0.5 rounded border border-border ml-1 font-mono">⌘K</kbd>
            </button>

          </div>

          {/* Quick Add */}
          <div ref={quickRef} className="relative">
            <button
              onClick={() => setQuickActionsOpen(!quickActionsOpen)}
              className="flex h-9 w-9 items-center justify-center rounded-lg bg-gold text-background hover:bg-gold-highlight transition-all duration-200 shadow-gold-sm hover:shadow-gold-md"
            >
              <Plus className="h-4 w-4" strokeWidth={2.5} />
            </button>

            {quickActionsOpen && (
              <div className="absolute top-full right-0 mt-2 w-72 glass-card rounded-xl border border-border shadow-card z-50 overflow-hidden animate-fade-in-scale">
                <div className="p-3 border-b border-border">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-text-muted">Quick Actions</p>
                </div>
                <div className="p-2 grid grid-cols-2 gap-1.5">
                  {QUICK_ACTIONS.map((action) => (
                    <Link
                      key={action.href}
                      href={action.href}
                      onClick={() => setQuickActionsOpen(false)}
                      className={`flex items-center gap-2.5 p-2.5 rounded-lg ${action.bg} hover:opacity-80 transition-all duration-200 group`}
                    >
                      <action.icon className={`h-4 w-4 ${action.color} shrink-0`} />
                      <span className="text-xs text-text-main font-medium">{action.label}</span>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Notifications */}
          <div ref={notifRef} className="relative">
            <button
              onClick={() => setNotificationsOpen(!notificationsOpen)}
              className="relative flex h-9 w-9 items-center justify-center rounded-lg bg-surface-highlight border border-border text-text-muted hover:text-text-main hover:border-border-highlight transition-all duration-200"
            >
              <Bell className="h-4 w-4" />
              {unreadCount > 0 && (
                <span className="absolute -right-1 -top-1 h-4 w-4 rounded-full bg-red text-white text-[9px] font-bold flex items-center justify-center border border-background">
                  {unreadCount}
                </span>
              )}
            </button>

            {notificationsOpen && (
              <div className="absolute top-full right-0 mt-2 w-80 glass-card rounded-xl border border-border shadow-card z-50 overflow-hidden animate-fade-in-scale">
                <div className="flex items-center justify-between p-4 border-b border-border">
                  <p className="text-sm font-semibold text-text-main">Notifications</p>
                  <span className="text-[10px] text-gold font-semibold bg-gold/10 px-2 py-0.5 rounded-full">
                    {unreadCount} new
                  </span>
                </div>
                <div className="divide-y divide-border max-h-72 overflow-y-auto">
                  {notifications.length === 0 ? (
                    <div className="p-6 text-center text-xs text-text-muted">No notifications</div>
                  ) : notifications.slice(0, 8).map((n) => {
                    const Icon = NOTIF_ICONS[n.type] || Bell
                    const color = NOTIF_COLORS[n.type] || "text-text-muted"
                    return (
                    <button
                      key={n.id}
                      onClick={() => { if (n.href) router.push(n.href); setNotificationsOpen(false) }}
                      className={`w-full flex gap-3 p-3 hover:bg-surface-highlight/50 transition-colors text-left ${!n.read ? "bg-gold/3" : ""}`}
                    >
                      <div className={`w-8 h-8 rounded-lg bg-surface-highlight flex items-center justify-center shrink-0 mt-0.5`}>
                        <Icon className={`h-4 w-4 ${color}`} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <p className="text-sm font-medium text-text-main truncate">{n.title}</p>
                          {!n.read && <span className="w-1.5 h-1.5 rounded-full bg-gold shrink-0" />}
                        </div>
                        <p className="text-xs text-text-muted truncate">{n.message}</p>
                        <p className="text-[10px] text-text-dim mt-0.5">{new Date(n.createdAt).toLocaleDateString()}</p>
                      </div>
                    </button>
                  )})}
                </div>
                <div className="p-3 border-t border-border">
                  <button
                    onClick={() => { markAllRead(); setNotificationsOpen(false) }}
                    className="w-full text-xs text-text-muted hover:text-gold transition-colors text-center"
                  >
                    Mark all as read
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* User Avatar */}
          <Link href="/settings" className="flex items-center gap-2.5 hover:opacity-80 transition-opacity">
            <div className="h-9 w-9 rounded-lg bg-gold/10 border border-gold/30 flex items-center justify-center gold-glow shadow-gold-sm">
              <span className="text-gold font-bold font-display text-sm">{avatarInitial}</span>
            </div>
            <div className="hidden lg:flex flex-col">
              <span className="text-sm font-semibold text-text-main leading-none">{displayName}</span>
              <span className="text-[10px] text-gold leading-none mt-0.5">{displayRole}</span>
            </div>
          </Link>
        </div>
      </header>
      <CommandPalette open={cmdOpen} onClose={() => setCmdOpen(false)} />
    </>
  )
}
