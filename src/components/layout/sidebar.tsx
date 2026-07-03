"use client"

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
  LineChart
} from "lucide-react"

const mainNav = [
  { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
]

const coreNav = [
  { name: "Daily Planner", href: "/planner", icon: Calendar },
  { name: "Tasks", href: "/tasks", icon: CheckSquare },
  { name: "Calendar", href: "/calendar", icon: Calendar },
  { name: "Goals", href: "/goals", icon: Target },
  { name: "Projects", href: "/projects", icon: FolderKanban },
  { name: "Notes & Journal", href: "/notes", icon: BookOpen },
  { name: "Habits", href: "/habits", icon: Activity },
  { name: "Bookmarks", href: "/bookmarks", icon: Bookmark },
]

const hubNav = [
  { name: "Trading Hub", href: "/trading", icon: LineChart },
  { name: "Study Hub", href: "/study", icon: GraduationCap },
  { name: "Business Hub", href: "/business", icon: Briefcase },
  { name: "Finance Hub", href: "/finance", icon: LineChart },
  { name: "Health Hub", href: "/health", icon: HeartPulse },
]

export function Sidebar() {
  const pathname = usePathname()

  const NavItem = ({ item }: { item: any }) => {
    const isActive = pathname === item.href || pathname?.startsWith(`${item.href}/`)
    return (
      <Link
        href={item.href}
        className={cn(
          "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
          isActive
            ? "bg-surface-highlight text-gold"
            : "text-text-muted hover:bg-surface-highlight hover:text-text-main"
        )}
      >
        <item.icon className="h-4 w-4" />
        {item.name}
      </Link>
    )
  }

  return (
    <div className="flex h-screen w-64 flex-col bg-background-secondary border-r border-border">
      <div className="flex h-20 shrink-0 items-center px-6">
        <h1 className="font-display text-2xl tracking-wider text-text-main uppercase">
          RevWall <span className="text-gold text-sm ml-1 align-top">OS</span>
        </h1>
      </div>
      <div className="flex-1 overflow-y-auto px-4 py-4 scrollbar-hide">
        <div className="space-y-1 mb-8">
          {mainNav.map((item) => <NavItem key={item.name} item={item} />)}
        </div>
        
        <div className="mb-8">
          <h4 className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-widest text-text-muted/60">Core</h4>
          <div className="space-y-1">
            {coreNav.map((item) => <NavItem key={item.name} item={item} />)}
          </div>
        </div>

        <div className="mb-8">
          <h4 className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-widest text-text-muted/60">Life Hub</h4>
          <div className="space-y-1">
            {hubNav.map((item) => <NavItem key={item.name} item={item} />)}
          </div>
        </div>
      </div>
      <div className="border-t border-border p-4">
        <div className="space-y-1">
          <Link href="/settings" className="flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium text-text-muted hover:bg-surface-highlight hover:text-text-main transition-colors">
            <Settings className="h-4 w-4" />
            Settings
          </Link>
          <button 
            onClick={() => {
              document.cookie = "session=; path=/; expires=Thu, 01 Jan 1970 00:00:01 GMT"
              window.location.href = "/login"
            }}
            className="flex w-full items-center gap-3 rounded-md px-3 py-2 text-sm font-medium text-text-muted hover:bg-surface-highlight hover:text-text-main transition-colors"
          >
            <LogOut className="h-4 w-4" />
            Logout
          </button>
        </div>
      </div>
    </div>
  )
}
