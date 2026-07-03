"use client"

import { useState, useEffect, useRef, useCallback, useMemo } from "react"
import { useRouter } from "next/navigation"
import { useGlobalSearch, useTasks } from "@/lib/storage-hooks"
import {
  Search, Command, ArrowUp, ArrowDown, CornerDownLeft,
  Home, CheckSquare, BarChart3, BookOpen, Activity,
  Target, Calendar, DollarSign, TrendingUp, Settings,
  Brain, Building2, FileText, Bookmark, Plus, Zap,
  Hash, LogOut, Sun, Moon, Bell, User, Timer, NotebookPen
} from "lucide-react"

// ===================== COMMAND TYPES =====================

type CommandAction = {
  id: string
  label: string
  shortcut?: string
  category: string
  icon: any
  action: () => void
  keywords?: string[]
}

type SearchResult = {
  id: string
  type: string
  title: string
  subtitle?: string
  href: string
}

// ===================== COMMAND PALETTE =====================

interface CommandPaletteProps {
  open: boolean
  onClose: () => void
}

export function CommandPalette({ open, onClose }: CommandPaletteProps) {
  const [query, setQuery] = useState("")
  const [selectedIndex, setSelectedIndex] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)
  const router = useRouter()
  const { search } = useGlobalSearch()
  const { create: createTask } = useTasks()

  // Navigation commands
  const NAV_COMMANDS: CommandAction[] = useMemo(() => [
    { id: "go-dashboard", label: "Go to Dashboard", icon: Home, category: "Navigate", action: () => { router.push("/dashboard"); onClose() }, keywords: ["home", "main"] },
    { id: "go-tasks", label: "Go to Tasks", icon: CheckSquare, category: "Navigate", action: () => { router.push("/tasks"); onClose() }, keywords: ["todo"] },
    { id: "go-calendar", label: "Go to Calendar", icon: Calendar, category: "Navigate", action: () => { router.push("/calendar"); onClose() } },
    { id: "go-notes", label: "Go to Notes", icon: FileText, category: "Navigate", action: () => { router.push("/notes"); onClose() } },
    { id: "go-goals", label: "Go to Goals", icon: Target, category: "Navigate", action: () => { router.push("/goals"); onClose() } },
    { id: "go-habits", label: "Go to Habits", icon: Activity, category: "Navigate", action: () => { router.push("/habits"); onClose() } },
    { id: "go-trading", label: "Go to Trading Hub", icon: TrendingUp, category: "Navigate", action: () => { router.push("/trading"); onClose() } },
    { id: "go-finance", label: "Go to Finance", icon: DollarSign, category: "Navigate", action: () => { router.push("/finance"); onClose() } },
    { id: "go-analytics", label: "Go to Analytics", icon: BarChart3, category: "Navigate", action: () => { router.push("/analytics"); onClose() } },
    { id: "go-knowledge", label: "Go to Knowledge Vault", icon: Brain, category: "Navigate", action: () => { router.push("/knowledge"); onClose() } },
    { id: "go-business", label: "Go to Business / CRM", icon: Building2, category: "Navigate", action: () => { router.push("/business"); onClose() } },
    { id: "go-bookmarks", label: "Go to Bookmarks", icon: Bookmark, category: "Navigate", action: () => { router.push("/bookmarks"); onClose() } },
    { id: "go-study", label: "Go to Study Center", icon: BookOpen, category: "Navigate", action: () => { router.push("/study"); onClose() } },
    { id: "go-focus", label: "Go to Focus Timer", icon: Timer, category: "Navigate", action: () => { router.push("/focus"); onClose() } },
    { id: "go-automation", label: "Go to Automation", icon: Zap, category: "Navigate", action: () => { router.push("/automation"); onClose() } },
    { id: "go-files", label: "Go to File Manager", icon: FileText, category: "Navigate", action: () => { router.push("/files"); onClose() } },
    { id: "go-settings", label: "Go to Settings", icon: Settings, category: "Navigate", action: () => { router.push("/settings"); onClose() } },
  ], [router, onClose])

  const ACTION_COMMANDS: CommandAction[] = useMemo(() => [
    {
      id: "new-task", label: "Create New Task", icon: Plus, category: "Create", shortcut: "T",
      action: () => { router.push("/tasks?new=1"); onClose() }, keywords: ["add task", "todo"]
    },
    { id: "new-note", label: "Create New Note", icon: Plus, category: "Create", shortcut: "N",
      action: () => { router.push("/notes?new=1"); onClose() }, keywords: ["add note"]
    },
    {
      id: "new-journal", label: "Write Journal Entry", icon: NotebookPen, category: "Create",
      action: () => { router.push("/notes?tab=journal&new=1"); onClose() }
    },
    {
      id: "new-goal", label: "Create New Goal", icon: Plus, category: "Create", shortcut: "G",
      action: () => { router.push("/goals?new=1"); onClose() }
    },
    {
      id: "new-event", label: "Add Calendar Event", icon: Plus, category: "Create",
      action: () => { router.push("/calendar?new=1"); onClose() }
    },
    {
      id: "log-trade", label: "Log a Trade", icon: TrendingUp, category: "Create",
      action: () => { router.push("/trading?new=1"); onClose() }
    },
    {
      id: "logout", label: "Sign Out", icon: LogOut, category: "Account",
      action: () => { document.cookie = "session=; path=/; expires=Thu, 01 Jan 1970 00:00:01 GMT"; window.location.href = "/login" }
    },
  ], [router, onClose])

  // Filter commands
  const allCommands = useMemo(() => [...NAV_COMMANDS, ...ACTION_COMMANDS], [NAV_COMMANDS, ACTION_COMMANDS])

  const filteredCommands = useMemo(() => {
    if (!query) return allCommands.slice(0, 8)
    const q = query.toLowerCase()
    return allCommands.filter(c =>
      c.label.toLowerCase().includes(q) ||
      c.category.toLowerCase().includes(q) ||
      c.keywords?.some(k => k.includes(q))
    ).slice(0, 8)
  }, [query, allCommands])

  // Search results
  const searchResults = useMemo((): SearchResult[] => {
    if (query.length < 2) return []
    return search(query)
  }, [query, search])

  const allItems = useMemo(() => [
    ...searchResults.map(r => ({ ...r, isResult: true })),
    ...filteredCommands.map(c => ({ ...c, isResult: false })),
  ], [searchResults, filteredCommands])

  // Focus input on open
  useEffect(() => {
    if (open) {
      setQuery("")
      setSelectedIndex(0)
      setTimeout(() => inputRef.current?.focus(), 50)
    }
  }, [open])

  // Keyboard navigation
  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault()
      setSelectedIndex(i => Math.min(i + 1, allItems.length - 1))
    } else if (e.key === "ArrowUp") {
      e.preventDefault()
      setSelectedIndex(i => Math.max(i - 1, 0))
    } else if (e.key === "Enter") {
      e.preventDefault()
      const item = allItems[selectedIndex]
      if (!item) return
      if ((item as any).isResult) {
        router.push((item as any).href)
        onClose()
      } else {
        ;(item as any).action()
      }
    } else if (e.key === "Escape") {
      onClose()
    }
  }, [allItems, selectedIndex, router, onClose])

  // Group commands by category
  const groupedCommands = useMemo(() => {
    const groups: Record<string, typeof filteredCommands> = {}
    filteredCommands.forEach(c => {
      if (!groups[c.category]) groups[c.category] = []
      groups[c.category].push(c)
    })
    return groups
  }, [filteredCommands])

  if (!open) return null

  const TYPE_ICONS: Record<string, any> = {
    Task: CheckSquare, Note: FileText, Goal: Target, Journal: NotebookPen,
    Project: Hash, Bookmark: Bookmark, Knowledge: Brain, Habit: Activity,
    Trade: TrendingUp, Event: Calendar, Subject: BookOpen,
  }

  return (
    <div className="fixed inset-0 z-[9999] flex items-start justify-center pt-[10vh]" onClick={onClose}>
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
      <div
        className="relative w-full max-w-xl mx-4 glass-card rounded-2xl overflow-hidden border border-border-highlight shadow-2xl animate-fade-in-scale"
        onClick={e => e.stopPropagation()}
        onKeyDown={handleKeyDown}
      >
        {/* Search input */}
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-border">
          <Command className="h-4 w-4 text-gold shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={e => { setQuery(e.target.value); setSelectedIndex(0) }}
            placeholder="Search or type a command..."
            className="flex-1 bg-transparent outline-none text-text-main text-sm placeholder:text-text-muted"
          />
          {query && (
            <button onClick={() => setQuery("")} className="text-[10px] text-text-muted bg-surface-highlight px-2 py-0.5 rounded border border-border hover:text-text-main transition-colors">
              Clear
            </button>
          )}
          <kbd className="text-[10px] text-text-muted bg-surface-highlight border border-border px-1.5 py-0.5 rounded font-mono">ESC</kbd>
        </div>

        {/* Results */}
        <div className="max-h-96 overflow-y-auto scrollbar-thin">
          {/* Search results */}
          {searchResults.length > 0 && (
            <div className="py-2">
              <p className="section-label px-4 py-2">Search Results</p>
              {searchResults.map((result, i) => {
                const Icon = TYPE_ICONS[result.type] || Hash
                const isSelected = i === selectedIndex
                return (
                  <button
                    key={result.id}
                    onClick={() => { router.push(result.href); onClose() }}
                    className={`w-full flex items-center gap-3 px-4 py-2.5 text-left transition-colors ${isSelected ? "bg-gold/10 border-l-2 border-gold" : "hover:bg-surface-highlight/50"}`}
                  >
                    <div className="w-6 h-6 rounded-md bg-surface-highlight flex items-center justify-center shrink-0">
                      <Icon className="h-3.5 w-3.5 text-text-muted" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-text-main truncate">{result.title}</p>
                      {result.subtitle && <p className="text-[10px] text-text-muted">{result.subtitle}</p>}
                    </div>
                    <span className="text-[9px] text-text-muted bg-surface-highlight px-1.5 py-0.5 rounded-full shrink-0">{result.type}</span>
                  </button>
                )
              })}
            </div>
          )}

          {/* Commands grouped by category */}
          {Object.entries(groupedCommands).map(([category, commands]) => (
            <div key={category} className="py-2">
              <p className="section-label px-4 py-1.5">{category}</p>
              {commands.map((cmd, i) => {
                const globalIdx = searchResults.length + filteredCommands.indexOf(cmd)
                const isSelected = globalIdx === selectedIndex
                return (
                  <button
                    key={cmd.id}
                    onClick={cmd.action}
                    className={`w-full flex items-center gap-3 px-4 py-2.5 text-left transition-colors ${isSelected ? "bg-gold/10 border-l-2 border-gold" : "hover:bg-surface-highlight/50"}`}
                  >
                    <div className={`w-6 h-6 rounded-md flex items-center justify-center shrink-0 ${isSelected ? "bg-gold/20" : "bg-surface-highlight"}`}>
                      <cmd.icon className={`h-3.5 w-3.5 ${isSelected ? "text-gold" : "text-text-muted"}`} />
                    </div>
                    <span className={`text-sm flex-1 ${isSelected ? "text-gold" : "text-text-muted"}`}>{cmd.label}</span>
                    {cmd.shortcut && (
                      <kbd className="text-[10px] text-text-muted bg-surface-highlight border border-border px-1.5 py-0.5 rounded font-mono">{cmd.shortcut}</kbd>
                    )}
                  </button>
                )
              })}
            </div>
          ))}

          {allItems.length === 0 && query && (
            <div className="py-12 text-center">
              <Search className="h-8 w-8 text-text-muted/30 mx-auto mb-3" />
              <p className="text-text-muted text-sm">No results for "{query}"</p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-4 py-2.5 border-t border-border bg-surface/50">
          <div className="flex items-center gap-3 text-[10px] text-text-muted">
            <span className="flex items-center gap-1"><ArrowUp className="h-3 w-3" /><ArrowDown className="h-3 w-3" /> Navigate</span>
            <span className="flex items-center gap-1"><CornerDownLeft className="h-3 w-3" /> Select</span>
          </div>
          <span className="text-[10px] text-text-muted">REVWALL OS Command Palette</span>
        </div>
      </div>
    </div>
  )
}

// ===================== HOOK =====================

export function useCommandPalette() {
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "k") {
        e.preventDefault()
        setOpen(o => !o)
      }
    }
    document.addEventListener("keydown", handler)
    return () => document.removeEventListener("keydown", handler)
  }, [])

  return { open, setOpen, toggle: () => setOpen(o => !o) }
}
