"use client"

/**
 * REVWALL OS — React Hooks for LocalStorage Data
 * Reactive hooks that auto-update when data changes
 */

import { useState, useEffect, useCallback } from "react"
import {
  loadData,
  Tasks,
  Projects,
  Goals,
  Habits,
  Trading,
  Finance,
  Notes,
  Journal,
  Bookmarks,
  CRM,
  Health,
  Study,
  Calendar,
  Knowledge,
  Automation,
  Files,
  Widgets,
  Dashboards,
  Workspaces,
  Notifications,
  getProfile,
  updateProfile,
  getSettings,
  updateSettings,
  getLifeScore,
  getStreakDays,
  invalidateCache,
  type Task,
  type Project,
  type Goal,
  type Habit,
  type Trade,
  type TradingAccount,
  type Transaction,
  type FinanceAccount,
  type Note,
  type JournalEntry,
  type Bookmark,
  type CrmContact,
  type WorkoutLog,
  type ReadingItem,
  type Subject,
  type StudySession,
  type Exam,
  type Chapter,
  type CalendarEvent,
  type KnowledgeItem,
  type AutomationRule,
  type FileAsset,
  type DashboardWidget,
  type Dashboard,
  type Workspace,
  type AppNotification,
  type UserProfile,
  type AppSettings,
} from "./local-storage"

// ==================== BASE HOOK ====================

function useLocalData<T>(
  fetcher: () => T,
  deps: unknown[] = []
): [T, () => void] {
  const [data, setData] = useState<T>(() => {
    if (typeof window === "undefined") return fetcher()
    return fetcher()
  })

  const refresh = useCallback(() => {
    invalidateCache()
    setData(fetcher())
  }, deps) // eslint-disable-line

  useEffect(() => {
    const handler = () => {
      invalidateCache()
      setData(fetcher())
    }
    window.addEventListener("revwall:data-changed", handler)
    return () => window.removeEventListener("revwall:data-changed", handler)
  }, deps) // eslint-disable-line

  return [data, refresh]
}

// ==================== PROFILE & SETTINGS ====================

export function useProfile() {
  const [profile, setProfile] = useState<UserProfile>(getProfile)

  useEffect(() => {
    const handler = () => setProfile(getProfile())
    window.addEventListener("revwall:data-changed", handler)
    return () => window.removeEventListener("revwall:data-changed", handler)
  }, [])

  const save = useCallback((updates: Partial<UserProfile>) => {
    setProfile(updateProfile(updates))
  }, [])

  return { profile, save }
}

export function useSettings() {
  const [settings, setSettings] = useState<AppSettings>(getSettings)

  useEffect(() => {
    const handler = () => setSettings(getSettings())
    window.addEventListener("revwall:data-changed", handler)
    return () => window.removeEventListener("revwall:data-changed", handler)
  }, [])

  const save = useCallback((updates: Partial<AppSettings>) => {
    setSettings(updateSettings(updates))
  }, [])

  return { settings, save }
}

// ==================== TASKS ====================

export function useTasks() {
  const [tasks, refresh] = useLocalData(() => Tasks.all())

  const create = useCallback((item: Omit<Task, "id" | "createdAt" | "updatedAt">) => {
    const created = Tasks.create(item)
    refresh()
    return created
  }, [refresh])

  const update = useCallback((id: string, updates: Partial<Task>) => {
    Tasks.update(id, updates)
    refresh()
  }, [refresh])

  const remove = useCallback((id: string) => {
    Tasks.delete(id)
    refresh()
  }, [refresh])

  const toggle = useCallback((id: string, currentStatus: string) => {
    const newStatus = currentStatus === "DONE" ? "TODO" : "DONE"
    Tasks.update(id, { status: newStatus as Task["status"] })
    refresh()
  }, [refresh])

  return { tasks, create, update, remove, toggle, refresh }
}

// ==================== PROJECTS ====================

export function useProjects() {
  const [projects, refresh] = useLocalData(() => Projects.all())

  const create = useCallback((item: Omit<Project, "id" | "createdAt" | "updatedAt">) => {
    const created = Projects.create(item)
    refresh()
    return created
  }, [refresh])

  const update = useCallback((id: string, updates: Partial<Project>) => {
    Projects.update(id, updates)
    refresh()
  }, [refresh])

  const remove = useCallback((id: string) => {
    Projects.delete(id)
    refresh()
  }, [refresh])

  return { projects, create, update, remove, refresh }
}

// ==================== GOALS ====================

export function useGoals() {
  const [goals, refresh] = useLocalData(() => Goals.all())

  const create = useCallback((item: Omit<Goal, "id" | "createdAt" | "updatedAt">) => {
    Goals.create(item)
    refresh()
  }, [refresh])

  const update = useCallback((id: string, updates: Partial<Goal>) => {
    Goals.update(id, updates)
    refresh()
  }, [refresh])

  const remove = useCallback((id: string) => {
    Goals.delete(id)
    refresh()
  }, [refresh])

  return { goals, create, update, remove, refresh }
}

// ==================== HABITS ====================

export function useHabits() {
  const [habits, refresh] = useLocalData(() => Habits.all())

  const create = useCallback((item: Omit<Habit, "id" | "createdAt" | "updatedAt">) => {
    Habits.create(item)
    refresh()
  }, [refresh])

  const remove = useCallback((id: string) => {
    Habits.delete(id)
    refresh()
  }, [refresh])

  const update = useCallback((id: string, updates: Partial<Habit>) => {
    Habits.update(id, updates)
    refresh()
  }, [refresh])

  const toggleLog = useCallback((habitId: string, date: string, completed: boolean) => {
    Habits.toggleLog(habitId, date, completed)
    refresh()
  }, [refresh])

  return { habits, create, update, remove, toggleLog, refresh }
}

// ==================== TRADING ====================

export function useTrading() {
  const [accounts, refresh] = useLocalData(() => Trading.allAccounts())
  const [trades, refreshTrades] = useLocalData(() => Trading.allTrades())

  const createTrade = useCallback((item: Omit<Trade, "id" | "createdAt" | "updatedAt">) => {
    Trading.createTrade(item)
    refresh()
    refreshTrades()
  }, [refresh, refreshTrades])

  const updateTrade = useCallback((id: string, updates: Partial<Trade>) => {
    Trading.updateTrade(id, updates)
    refresh()
    refreshTrades()
  }, [refresh, refreshTrades])

  const deleteTrade = useCallback((id: string) => {
    Trading.deleteTrade(id)
    refresh()
    refreshTrades()
  }, [refresh, refreshTrades])

  return { accounts, trades, createTrade, updateTrade, deleteTrade, refresh }
}

// ==================== FINANCE ====================

export function useFinance() {
  const [accounts, refresh] = useLocalData(() => Finance.allAccounts())
  const [transactions, refreshTx] = useLocalData(() => Finance.allTransactions())

  const createTransaction = useCallback((item: Omit<Transaction, "id" | "createdAt" | "updatedAt">) => {
    Finance.createTransaction(item)
    refresh()
    refreshTx()
  }, [refresh, refreshTx])

  const deleteTransaction = useCallback((id: string) => {
    Finance.deleteTransaction(id)
    refreshTx()
  }, [refreshTx])

  const monthlyStats = useCallback((month: number, year: number) => {
    return Finance.monthlyStats(month, year)
  }, [])

  return { accounts, transactions, createTransaction, deleteTransaction, monthlyStats, refresh }
}

// ==================== NOTES ====================

export function useNotes() {
  const [notes, refresh] = useLocalData(() => Notes.all())

  const create = useCallback((item: Omit<Note, "id" | "createdAt" | "updatedAt">) => {
    Notes.create(item)
    refresh()
  }, [refresh])

  const update = useCallback((id: string, updates: Partial<Note>) => {
    Notes.update(id, updates)
    refresh()
  }, [refresh])

  const remove = useCallback((id: string) => {
    Notes.delete(id)
    refresh()
  }, [refresh])

  return { notes, create, update, remove, refresh }
}

export function useJournal() {
  const [entries, refresh] = useLocalData(() => Journal.all())

  const create = useCallback((item: Omit<JournalEntry, "id" | "createdAt" | "updatedAt">) => {
    Journal.create(item)
    refresh()
  }, [refresh])

  const update = useCallback((id: string, updates: Partial<JournalEntry>) => {
    Journal.update(id, updates)
    refresh()
  }, [refresh])

  const remove = useCallback((id: string) => {
    Journal.delete(id)
    refresh()
  }, [refresh])

  return { entries, create, update, remove, refresh }
}

// ==================== BOOKMARKS ====================

export function useBookmarks() {
  const [bookmarks, refresh] = useLocalData(() => Bookmarks.all())

  const create = useCallback((item: Omit<Bookmark, "id" | "createdAt">) => {
    Bookmarks.create(item)
    refresh()
  }, [refresh])

  const remove = useCallback((id: string) => {
    Bookmarks.delete(id)
    refresh()
  }, [refresh])

  return { bookmarks, create, remove, refresh }
}

// ==================== CRM ====================

export function useCRM() {
  const [contacts, refresh] = useLocalData(() => CRM.all())

  const create = useCallback((item: Omit<CrmContact, "id" | "createdAt" | "updatedAt">) => {
    CRM.create(item)
    refresh()
  }, [refresh])

  const update = useCallback((id: string, updates: Partial<CrmContact>) => {
    CRM.update(id, updates)
    refresh()
  }, [refresh])

  const remove = useCallback((id: string) => {
    CRM.delete(id)
    refresh()
  }, [refresh])

  return { contacts, create, update, remove, refresh }
}

// ==================== HEALTH ====================

export function useHealth() {
  const [workouts, refreshW] = useLocalData(() => Health.allWorkouts())
  const [readingItems, refreshR] = useLocalData(() => Health.allReadingItems())

  const createWorkout = useCallback((item: Omit<WorkoutLog, "id" | "createdAt">) => {
    Health.createWorkout(item)
    refreshW()
  }, [refreshW])

  const createReadingItem = useCallback((item: Omit<ReadingItem, "id" | "createdAt" | "updatedAt">) => {
    Health.createReadingItem(item)
    refreshR()
  }, [refreshR])

  const updateReadingItem = useCallback((id: string, updates: Partial<ReadingItem>) => {
    Health.updateReadingItem(id, updates)
    refreshR()
  }, [refreshR])

  const deleteWorkout = useCallback((id: string) => {
    Health.deleteWorkout(id)
    refreshW()
  }, [refreshW])

  return { workouts, readingItems, createWorkout, createReadingItem, updateReadingItem, deleteWorkout }
}

// ==================== STUDY ====================

export function useStudy() {
  const [subjects, refresh] = useLocalData(() => Study.allSubjects())
  const [sessions, refreshS] = useLocalData(() => Study.allSessions())
  const [exams, refreshE] = useLocalData(() => Study.allExams())

  const createSubject = useCallback((item: Omit<Subject, "id" | "createdAt" | "updatedAt">) => {
    Study.createSubject(item)
    refresh()
  }, [refresh])

  const createSession = useCallback((item: Omit<StudySession, "id" | "createdAt">) => {
    Study.createSession(item)
    refreshS()
  }, [refreshS])

  const createExam = useCallback((item: Omit<Exam, "id" | "createdAt" | "updatedAt">) => {
    Study.createExam(item)
    refreshE()
  }, [refreshE])

  const updateChapter = useCallback((id: string, updates: Partial<{ name: string; status: string }>) => {
    Study.updateChapter(id, updates as Parameters<typeof Study.updateChapter>[1])
    refresh()
  }, [refresh])

  const updateSubject = useCallback((id: string, updates: Partial<Subject>) => {
    Study.updateSubject(id, updates)
    refresh()
  }, [refresh])

  const deleteSubject = useCallback((id: string) => {
    Study.deleteSubject(id)
    refresh()
  }, [refresh])

  const createChapter = useCallback((item: Omit<Chapter, "id" | "createdAt" | "updatedAt">) => {
    Study.createChapter(item)
    refresh()
  }, [refresh])

  const deleteExam = useCallback((id: string) => {
    Study.deleteExam(id)
    refresh()
  }, [refresh])

  return {
    subjects, sessions, exams, createSubject, createSession, createExam,
    updateChapter, updateSubject, deleteSubject, createChapter, deleteExam, refresh,
  }
}

// ==================== CALENDAR ====================

export function useCalendar() {
  const [events, refresh] = useLocalData(() => Calendar.all())

  const create = useCallback((item: Omit<CalendarEvent, "id" | "createdAt" | "updatedAt">) => {
    Calendar.create(item)
    refresh()
  }, [refresh])

  const update = useCallback((id: string, updates: Partial<CalendarEvent>) => {
    Calendar.update(id, updates)
    refresh()
  }, [refresh])

  const remove = useCallback((id: string) => {
    Calendar.delete(id)
    refresh()
  }, [refresh])

  return { events, create, update, remove, refresh }
}

// ==================== KNOWLEDGE ====================

export function useKnowledge() {
  const [items, refresh] = useLocalData(() => Knowledge.all())

  const create = useCallback((item: Omit<KnowledgeItem, "id" | "createdAt" | "updatedAt">) => {
    Knowledge.create(item)
    refresh()
  }, [refresh])

  const update = useCallback((id: string, updates: Partial<KnowledgeItem>) => {
    Knowledge.update(id, updates)
    refresh()
  }, [refresh])

  const remove = useCallback((id: string) => {
    Knowledge.delete(id)
    refresh()
  }, [refresh])

  const search = useCallback((query: string) => Knowledge.search(query), [])

  return { items, create, update, remove, search, refresh }
}

// ==================== AUTOMATION ====================

export function useAutomation() {
  const [rules, refresh] = useLocalData(() => Automation.all())

  const create = useCallback((item: Omit<AutomationRule, "id" | "createdAt" | "updatedAt">) => {
    Automation.create(item)
    refresh()
  }, [refresh])

  const update = useCallback((id: string, updates: Partial<AutomationRule>) => {
    Automation.update(id, updates)
    refresh()
  }, [refresh])

  const remove = useCallback((id: string) => {
    Automation.delete(id)
    refresh()
  }, [refresh])

  const toggle = useCallback((id: string, enabled: boolean) => {
    Automation.toggle(id, enabled)
    refresh()
  }, [refresh])

  return { rules, create, update, remove, toggle, refresh }
}

// ==================== FILES ====================

export function useFiles() {
  const [files, refresh] = useLocalData(() => Files.all())

  const upload = useCallback((item: Omit<FileAsset, "id" | "createdAt">) => {
    Files.create(item)
    refresh()
  }, [refresh])

  const remove = useCallback((id: string) => {
    Files.delete(id)
    refresh()
  }, [refresh])

  return { files, upload, remove, refresh }
}

// ==================== DASHBOARD WIDGETS ====================

export function useDashboardWidgets(dashboardId?: string) {
  const [widgets, refresh] = useLocalData(() => Widgets.all(dashboardId), [dashboardId])

  const reorder = useCallback((ids: string[]) => {
    Widgets.reorder(ids)
    refresh()
  }, [refresh])

  const resize = useCallback((id: string, w: number, h: number) => {
    Widgets.resize(id, w, h)
    refresh()
  }, [refresh])

  const hide = useCallback((id: string) => {
    Widgets.hide(id)
    refresh()
  }, [refresh])

  const show = useCallback((id: string) => {
    Widgets.show(id)
    refresh()
  }, [refresh])

  const pin = useCallback((id: string, pinned: boolean) => {
    Widgets.pin(id, pinned)
    refresh()
  }, [refresh])

  const reset = useCallback(() => {
    Widgets.resetToDefault(dashboardId)
    refresh()
  }, [refresh, dashboardId])

  const addWidget = useCallback((type: string, w: number, h: number) => {
    const activeId = dashboardId || Dashboards.active()?.id
    if (!activeId) return
    Widgets.create(activeId, {
      type,
      x: 0,
      y: 0,
      w,
      h,
      pinned: false,
      hidden: false,
      config: {},
    })
    refresh()
  }, [refresh, dashboardId])

  return { widgets, reorder, resize, hide, show, pin, reset, addWidget, refresh }
}

// ==================== DASHBOARDS ====================

export function useDashboards() {
  const [dashboards, refresh] = useLocalData(() => Dashboards.all())
  const [activeDashboard, setActiveState] = useState<Dashboard | null>(() => Dashboards.active())

  useEffect(() => {
    const handler = () => {
      refresh()
      setActiveState(Dashboards.active())
    }
    window.addEventListener("revwall:data-changed", handler)
    return () => window.removeEventListener("revwall:data-changed", handler)
  }, [refresh])

  const setActiveDashboard = useCallback((id: string) => {
    Dashboards.setActive(id)
    setActiveState(Dashboards.active())
    refresh()
  }, [refresh])

  const createDashboard = useCallback((name: string) => {
    const created = Dashboards.create({
      name,
      icon: "📊",
      color: "#C9A24B",
    })
    refresh()
    setActiveState(created)
    return created
  }, [refresh])

  const renameDashboard = useCallback((id: string, name: string) => {
    Dashboards.update(id, { name })
    refresh()
  }, [refresh])

  const deleteDashboard = useCallback((id: string) => {
    Dashboards.delete(id)
    setActiveState(Dashboards.active())
    refresh()
  }, [refresh])

  return {
    dashboards,
    activeDashboard: activeDashboard || dashboards[0] || null,
    setActiveDashboard,
    createDashboard,
    renameDashboard,
    deleteDashboard,
    refresh,
  }
}

// ==================== WORKSPACES ====================

export function useWorkspaces() {
  const [workspaces, refresh] = useLocalData(() => Workspaces.all())
  const [activeWorkspace, setActiveState] = useState<Workspace | null>(() => Workspaces.active())

  useEffect(() => {
    const handler = () => {
      refresh()
      setActiveState(Workspaces.active())
    }
    window.addEventListener("revwall:data-changed", handler)
    return () => window.removeEventListener("revwall:data-changed", handler)
  }, [refresh])

  const setActiveWorkspace = useCallback((id: string) => {
    Workspaces.setActive(id)
    setActiveState(Workspaces.active())
    refresh()
  }, [refresh])

  const createWorkspace = useCallback((item: Omit<Workspace, "id" | "createdAt" | "updatedAt">) => {
    Workspaces.create(item)
    refresh()
  }, [refresh])

  const updateWorkspace = useCallback((id: string, updates: Partial<Workspace>) => {
    Workspaces.update(id, updates)
    refresh()
  }, [refresh])

  const deleteWorkspace = useCallback((id: string) => {
    Workspaces.delete(id)
    setActiveState(Workspaces.active())
    refresh()
  }, [refresh])

  return {
    workspaces,
    activeWorkspace: activeWorkspace || workspaces[0] || null,
    setActiveWorkspace,
    createWorkspace,
    updateWorkspace,
    deleteWorkspace,
    refresh,
  }
}

// ==================== NOTIFICATIONS ====================

export function useNotifications() {
  const [notifications, refresh] = useLocalData(() => {
    Notifications.syncFromData()
    return Notifications.all()
  })

  const markRead = useCallback((id: string) => {
    Notifications.markRead(id)
    refresh()
  }, [refresh])

  const markAllRead = useCallback(() => {
    Notifications.markAllRead()
    refresh()
  }, [refresh])

  const remove = useCallback((id: string) => {
    Notifications.delete(id)
    refresh()
  }, [refresh])

  const unreadCount = notifications.filter(n => !n.read).length

  return { notifications, unreadCount, markRead, markAllRead, remove, refresh }
}

// ==================== ANALYTICS ====================

export function useAnalytics() {
  const [lifeScore, setLifeScore] = useState(0)
  const [streakDays, setStreakDays] = useState(0)

  const refresh = useCallback(() => {
    setLifeScore(getLifeScore())
    setStreakDays(getStreakDays())
  }, [])

  useEffect(() => {
    refresh()
    const handler = () => refresh()
    window.addEventListener("revwall:data-changed", handler)
    return () => window.removeEventListener("revwall:data-changed", handler)
  }, [refresh])

  return { lifeScore, streakDays, refresh }
}

// ==================== GLOBAL SEARCH ====================

export function useGlobalSearch() {
  const search = useCallback((query: string) => {
    if (!query || query.length < 2) return []
    const q = query.toLowerCase()
    const results: Array<{ type: string; title: string; subtitle?: string; href: string; id: string }> = []

    const add = (type: string, title: string, href: string, id: string, subtitle?: string) => {
      if (results.length < 12) results.push({ type, title, subtitle, href, id })
    }

    Tasks.all().filter(t => t.title.toLowerCase().includes(q)).slice(0, 2).forEach(t => {
      add("Task", t.title, "/tasks", t.id, t.status)
    })
    Projects.all().filter(p => p.name.toLowerCase().includes(q)).slice(0, 2).forEach(p => {
      add("Project", p.name, "/projects", p.id, p.status)
    })
    Notes.all().filter(n => n.title.toLowerCase().includes(q) || n.content.toLowerCase().includes(q)).slice(0, 2).forEach(n => {
      add("Note", n.title, "/notes", n.id)
    })
    Journal.all().filter(j => j.content.toLowerCase().includes(q)).slice(0, 2).forEach(j => {
      add("Journal", j.content.slice(0, 60), "/notes?tab=journal", j.id, j.date.split("T")[0])
    })
    Bookmarks.all().filter(b => b.title.toLowerCase().includes(q) || b.url.toLowerCase().includes(q)).slice(0, 2).forEach(b => {
      add("Bookmark", b.title, "/bookmarks", b.id, b.url)
    })
    Goals.all().filter(g => g.title.toLowerCase().includes(q)).slice(0, 2).forEach(g => {
      add("Goal", g.title, "/goals", g.id)
    })
    Habits.all().filter(h => h.name.toLowerCase().includes(q)).slice(0, 2).forEach(h => {
      add("Habit", h.name, "/habits", h.id)
    })
    Trading.allTrades().filter(t => t.pair.toLowerCase().includes(q)).slice(0, 2).forEach(t => {
      add("Trade", t.pair, "/trading", t.id, t.direction)
    })
    Knowledge.all().filter(k => k.title.toLowerCase().includes(q) || k.content.toLowerCase().includes(q)).slice(0, 2).forEach(k => {
      add("Knowledge", k.title, "/knowledge", k.id)
    })
    Calendar.all().filter(e => e.title.toLowerCase().includes(q)).slice(0, 2).forEach(e => {
      add("Event", e.title, "/calendar", e.id)
    })
    Study.allSubjects().filter(s => s.name.toLowerCase().includes(q)).slice(0, 2).forEach(s => {
      add("Subject", s.name, "/study", s.id)
    })

    return results.slice(0, 12)
  }, [])

  return { search }
}
