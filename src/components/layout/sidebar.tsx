"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import {
  LayoutDashboard,
  CheckSquare,
  Calendar,
  Target,
  FolderKanban,
  BookOpen,
  Activity,
  Bookmark,
  Briefcase,
  GraduationCap,
  HeartPulse,
  Settings,
  LogOut,
  LineChart,
  DollarSign,
  BarChart3,
  Brain,
  Zap,
  FolderOpen,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Bell,
  Sparkles,
  NotebookPen,
  Timer,
} from "lucide-react"

interface NavItem {
  name: string
  href: string
  icon: React.ElementType
  badge?: number | string
  color?: string
}

interface NavGroup {
  label: string
  items: NavItem[]
  collapsible?: boolean
}

const mainNav: NavItem[] = [
  { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard, color: "text-gold" },
]

const coreNav: NavGroup = {
  label: "Core",
  items: [
    { name: "Daily Planner", href: "/planner", icon: NotebookPen },
    { name: "Tasks", href: "/tasks", icon: CheckSquare },
    { name: "Calendar", href: "/calendar", icon: Calendar },
    { name: "Goals", href: "/goals", icon: Target },
    { name: "Projects", href: "/projects", icon: FolderKanban },
    { name: "Notes & Journal", href: "/notes", icon: BookOpen },
    { name: "Habits", href: "/habits", icon: Activity },
    { name: "Focus Timer", href: "/focus", icon: Timer, color: "text-purple" },
    { name: "Bookmarks", href: "/bookmarks", icon: Bookmark },
  ],
}

const hubNav: NavGroup = {
  label: "Life Hubs",
  items: [
    { name: "Trading Hub", href: "/trading", icon: LineChart, color: "text-green" },
    { name: "Finance Hub", href: "/finance", icon: DollarSign, color: "text-amber" },
    { name: "Study Hub", href: "/study", icon: GraduationCap, color: "text-blue" },
    { name: "Business Hub", href: "/business", icon: Briefcase, color: "text-purple" },
    { name: "Health Hub", href: "/health", icon: HeartPulse, color: "text-red" },
  ],
}

const powerNav: NavGroup = {
  label: "Power Tools",
  items: [
    { name: "Analytics", href: "/analytics", icon: BarChart3, color: "text-teal" },
    { name: "Knowledge Vault", href: "/knowledge", icon: Brain, color: "text-purple" },
    { name: "Automation", href: "/automation", icon: Zap, color: "text-amber" },
    { name: "File Manager", href: "/files", icon: FolderOpen },
  ],
}

export function Sidebar({ mobileOpen = false, onMobileClose }: { mobileOpen?: boolean; onMobileClose?: () => void }) {
  const pathname = usePathname()
  const [collapsed, setCollapsed] = useState(false)
  const [collapsedGroups, setCollapsedGroups] = useState<Record<string, boolean>>({})
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
    const stored = localStorage.getItem("revwall_sidebar_collapsed")
    if (stored) setCollapsed(stored === "true")
    const storedGroups = localStorage.getItem("revwall_sidebar_groups")
    if (storedGroups) setCollapsedGroups(JSON.parse(storedGroups))
  }, [])

  const toggleSidebar = () => {
    const next = !collapsed
    setCollapsed(next)
    localStorage.setItem("revwall_sidebar_collapsed", String(next))
  }

  const toggleGroup = (label: string) => {
    const next = { ...collapsedGroups, [label]: !collapsedGroups[label] }
    setCollapsedGroups(next)
    localStorage.setItem("revwall_sidebar_groups", JSON.stringify(next))
  }

  const NavItem = ({ item }: { item: NavItem }) => {
    const isActive = pathname === item.href || pathname?.startsWith(`${item.href}/`)
    
    return (
      <Link
        href={item.href}
        title={collapsed ? item.name : undefined}
        onClick={() => onMobileClose?.()}
        className={cn(
          "nav-item group relative",
          isActive ? "nav-item-active" : "nav-item-inactive",
          collapsed && "justify-center px-2"
        )}
      >
        <item.icon
          className={cn(
            "h-4 w-4 shrink-0 transition-colors",
            isActive ? "text-gold" : (item.color || "text-text-muted group-hover:text-text-main")
          )}
        />
        {!collapsed && (
          <span className="truncate text-sm">{item.name}</span>
        )}
        {item.badge !== undefined && !collapsed && (
          <span className="ml-auto bg-red text-white text-[9px] font-bold px-1.5 py-0.5 rounded-full min-w-[18px] text-center">
            {item.badge}
          </span>
        )}
        {/* Active indicator bar */}
        {isActive && (
          <span className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-4/5 bg-gold rounded-r-full" />
        )}
        {/* Tooltip for collapsed state */}
        {collapsed && (
          <div className="absolute left-full ml-3 z-50 px-2 py-1 text-xs bg-surface-elevated border border-border rounded-md text-text-main whitespace-nowrap opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity shadow-card">
            {item.name}
          </div>
        )}
      </Link>
    )
  }

  const NavGroup = ({ group }: { group: NavGroup }) => {
    const isGroupCollapsed = collapsedGroups[group.label]

    return (
      <div className="mb-6">
        {!collapsed && (
          <button
            onClick={() => toggleGroup(group.label)}
            className="flex items-center justify-between w-full mb-2 px-3 group/label"
          >
            <h4 className="text-[10px] font-semibold uppercase tracking-widest text-text-muted/60 group-hover/label:text-text-muted transition-colors">
              {group.label}
            </h4>
            <ChevronDown
              className={cn(
                "h-3 w-3 text-text-muted/40 transition-transform duration-200",
                isGroupCollapsed && "-rotate-90"
              )}
            />
          </button>
        )}
        {(!isGroupCollapsed || collapsed) && (
          <div className="space-y-0.5">
            {group.items.map((item) => (
              <NavItem key={item.name} item={item} />
            ))}
          </div>
        )}
      </div>
    )
  }

  return (
    <div
      className={cn(
        "flex h-screen flex-col bg-background-secondary border-r border-border transition-all duration-300 ease-out shrink-0",
        collapsed ? "w-16 max-lg:w-64" : "w-64",
        "max-lg:fixed max-lg:inset-y-0 max-lg:left-0 max-lg:z-50 max-lg:shadow-2xl",
        mobileOpen ? "max-lg:translate-x-0" : "max-lg:-translate-x-full"
      )}
    >
      {/* Logo Area */}
      <div className={cn(
        "flex h-20 shrink-0 items-center border-b border-border relative",
        collapsed ? "justify-center px-2" : "px-5 justify-between"
      )}>
        {!collapsed && (
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gold/10 border border-gold/20 flex items-center justify-center shadow-gold-sm">
              <Sparkles className="h-4 w-4 text-gold" />
            </div>
            <div>
              <h1 className="font-display text-base tracking-wider text-text-main uppercase leading-none">
                RevWall
              </h1>
              <span className="text-gold text-[9px] tracking-[0.3em] uppercase font-semibold leading-none">
                OPERATING SYSTEM
              </span>
            </div>
          </div>
        )}
        {collapsed && (
          <div className="w-8 h-8 rounded-lg bg-gold/10 border border-gold/20 flex items-center justify-center shadow-gold-sm">
            <Sparkles className="h-4 w-4 text-gold" />
          </div>
        )}

        {/* Collapse Toggle */}
        <button
          onClick={toggleSidebar}
          className={cn(
            "flex h-6 w-6 items-center justify-center rounded-full bg-surface border border-border text-text-muted hover:text-gold hover:border-gold/30 transition-all duration-200 shadow-sm",
            collapsed ? "mt-0" : "absolute -right-3 top-1/2 -translate-y-1/2 z-10"
          )}
        >
          {collapsed ? (
            <ChevronRight className="h-3 w-3" />
          ) : (
            <ChevronLeft className="h-3 w-3" />
          )}
        </button>
      </div>

      {/* Navigation */}
      <div className="flex-1 overflow-y-auto px-3 py-4 scrollbar-hide">
        {/* Main */}
        <div className="mb-6 space-y-0.5">
          {mainNav.map((item) => (
            <NavItem key={item.name} item={item} />
          ))}
        </div>

        <NavGroup group={coreNav} />
        <NavGroup group={hubNav} />
        <NavGroup group={powerNav} />
      </div>

      {/* Bottom Actions */}
      <div className="border-t border-border p-3 space-y-0.5">
        <Link
          href="/settings"
          onClick={() => onMobileClose?.()}
          title={collapsed ? "Settings" : undefined}
          className={cn(
            "nav-item group",
            pathname === "/settings" ? "nav-item-active" : "nav-item-inactive",
            collapsed && "justify-center px-2"
          )}
        >
          <Settings className="h-4 w-4 shrink-0" />
          {!collapsed && <span className="text-sm">Settings</span>}
          {collapsed && (
            <div className="absolute left-full ml-3 z-50 px-2 py-1 text-xs bg-surface-elevated border border-border rounded-md text-text-main whitespace-nowrap opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity shadow-card">
              Settings
            </div>
          )}
        </Link>

        <button
          onClick={() => {
            document.cookie = "session=; path=/; expires=Thu, 01 Jan 1970 00:00:01 GMT"
            window.location.href = "/login"
          }}
          title={collapsed ? "Logout" : undefined}
          className={cn(
            "nav-item w-full group text-left",
            "text-text-muted hover:bg-red/10 hover:text-red transition-all",
            collapsed && "justify-center px-2"
          )}
        >
          <LogOut className="h-4 w-4 shrink-0" />
          {!collapsed && <span className="text-sm">Logout</span>}
          {collapsed && (
            <div className="absolute left-full ml-3 z-50 px-2 py-1 text-xs bg-surface-elevated border border-border rounded-md text-text-main whitespace-nowrap opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity shadow-card">
              Logout
            </div>
          )}
        </button>
      </div>
    </div>
  )
}
