/**
 * REVWALL OS — Local Storage Data Layer
 * Full CRUD system using localStorage + IndexedDB for rich content
 * Mirrors the Prisma schema for seamless compatibility
 */

// ==================== TYPE DEFINITIONS ====================

export type Priority = "LOW" | "MEDIUM" | "HIGH"
export type TaskStatus = "TODO" | "IN_PROGRESS" | "DONE"
export type Direction = "BUY" | "SELL"
export type TransactionType = "INCOME" | "EXPENSE" | "SAVINGS"
export type HabitFrequency = "DAILY" | "WEEKLY"
export type CrmStage = "LEAD" | "CONTACTED" | "NEGOTIATING" | "WON" | "LOST"
export type ReadingStatus = "TO_READ" | "READING" | "COMPLETED"
export type ChapterStatus = "NOT_STARTED" | "IN_PROGRESS" | "COMPLETED" | "REVISION_PENDING"

export interface UserProfile {
  id: string
  name: string
  email: string
  role: string
  avatar?: string
  timezone: string
  currency: string
  dateFormat: string
}

export interface AppSettings {
  theme: "dark" | "light"
  accentColor: string
  sidebarCollapsed: boolean
  sidebarPosition: "left" | "right"
  fontSize: "sm" | "md" | "lg"
  animations: boolean
  notifications: boolean
  soundEnabled: boolean
  currency: string
  timezone: string
  startOfWeek: "sun" | "mon"
  dateFormat: string
  language: string
  activeDashboardId?: string
  activeWorkspaceId?: string
  customTheme?: {
    background?: string
    surface?: string
    gold?: string
  }
}

export interface Task {
  id: string
  title: string
  description?: string
  status: TaskStatus
  priority: Priority
  dueDate?: string
  scheduledTime?: string
  projectId?: string
  tags?: string[]
  checklist?: Array<{ id: string; text: string; done: boolean }>
  createdAt: string
  updatedAt: string
}

export interface Project {
  id: string
  name: string
  description?: string
  status: "ACTIVE" | "COMPLETED" | "PAUSED" | "ARCHIVED"
  color?: string
  emoji?: string
  progress?: number
  dueDate?: string
  createdAt: string
  updatedAt: string
}

export interface Goal {
  id: string
  title: string
  description?: string
  category?: string
  targetDate?: string
  progress: number
  milestones?: Array<{ id: string; text: string; done: boolean }>
  createdAt: string
  updatedAt: string
}

export interface Habit {
  id: string
  name: string
  frequency: HabitFrequency
  category?: string
  color?: string
  icon?: string
  createdAt: string
  updatedAt: string
  logs?: HabitLog[]
}

export interface HabitLog {
  id: string
  habitId: string
  date: string
  completed: boolean
}

export interface Trade {
  id: string
  accountId: string
  pair: string
  direction: Direction
  entry: number
  exit?: number
  size: number
  pnl?: number
  rr?: number
  tags?: string[]
  notes?: string
  screenshot?: string
  date: string
  createdAt: string
  updatedAt: string
}

export interface TradingAccount {
  id: string
  name: string
  broker?: string
  balance: number
  trades?: Trade[]
  createdAt: string
  updatedAt: string
}

export interface Transaction {
  id: string
  accountId: string
  amount: number
  type: TransactionType
  category: string
  description?: string
  date: string
  createdAt: string
  updatedAt: string
}

export interface FinanceAccount {
  id: string
  name: string
  type: "PERSONAL" | "BUSINESS"
  balance?: number
  createdAt: string
  updatedAt: string
}

export interface Budget {
  id: string
  accountId: string
  month: number
  year: number
  target: number
  createdAt: string
  updatedAt: string
}

export interface Note {
  id: string
  title: string
  content: string
  tags?: string[]
  pinned?: boolean
  color?: string
  createdAt: string
  updatedAt: string
}

export interface JournalEntry {
  id: string
  date: string
  content: string
  mood?: number
  tags?: string[]
  createdAt: string
  updatedAt: string
}

export interface Bookmark {
  id: string
  title: string
  url: string
  description?: string
  tags?: string[]
  favicon?: string
  collection?: string
  createdAt: string
}

export interface CrmContact {
  id: string
  name: string
  email?: string
  phone?: string
  company?: string
  notes?: string
  stage: CrmStage
  dealValue?: number
  tags?: string[]
  lastContact?: string
  createdAt: string
  updatedAt: string
}

export interface WorkoutLog {
  id: string
  date: string
  type: string
  duration: number
  notes?: string
  calories?: number
  exercises?: string[]
  createdAt: string
}

export interface ReadingItem {
  id: string
  title: string
  author?: string
  status: ReadingStatus
  progress: number
  currentPage?: number
  totalPages?: number
  notes?: string
  rating?: number
  createdAt: string
  updatedAt: string
}

export interface Subject {
  id: string
  name: string
  color?: string
  targetHours?: number
  examDate?: string
  createdAt: string
  updatedAt: string
  chapters?: Chapter[]
  studySessions?: StudySession[]
}

export interface Chapter {
  id: string
  subjectId: string
  name: string
  status: ChapterStatus
  createdAt: string
  updatedAt: string
}

export interface StudySession {
  id: string
  date: string
  duration: number
  subjectId?: string
  notes?: string
  createdAt: string
}

export interface Exam {
  id: string
  name: string
  date: string
  type: "BOARD" | "UNIT_TEST" | "MOCK"
  createdAt: string
  updatedAt: string
}

export interface CalendarEvent {
  id: string
  title: string
  description?: string
  date: string
  endDate?: string
  allDay: boolean
  color?: string
  category?: string
  reminder?: number
  createdAt: string
  updatedAt: string
}

export interface KnowledgeItem {
  id: string
  title: string
  content: string
  tags: string[]
  collection?: string
  source?: string
  isFavorite: boolean
  createdAt: string
  updatedAt: string
}

export interface AutomationRule {
  id: string
  name: string
  trigger: string
  action: string
  enabled: boolean
  lastRun?: string
  runCount: number
  createdAt: string
  updatedAt: string
}

export interface FileAsset {
  id: string
  name: string
  type: string
  size: number
  data?: string // base64
  folder?: string
  tags?: string[]
  createdAt: string
}

export interface DashboardWidget {
  id: string
  dashboardId: string
  type: string
  x: number
  y: number
  w: number
  h: number
  pinned: boolean
  hidden: boolean
  config: Record<string, unknown>
  createdAt: string
  updatedAt: string
}

export interface Dashboard {
  id: string
  name: string
  icon?: string
  color?: string
  isDefault?: boolean
  createdAt: string
  updatedAt: string
}

export interface Workspace {
  id: string
  name: string
  icon?: string
  color?: string
  description?: string
  createdAt: string
  updatedAt: string
}

export interface AppNotification {
  id: string
  title: string
  message: string
  type: "info" | "success" | "warning" | "task" | "habit" | "trade"
  read: boolean
  href?: string
  createdAt: string
}

export interface AppData {
  profile: UserProfile
  settings: AppSettings
  tasks: Task[]
  projects: Project[]
  goals: Goal[]
  habits: Habit[]
  habitLogs: HabitLog[]
  trades: Trade[]
  tradingAccounts: TradingAccount[]
  transactions: Transaction[]
  financeAccounts: FinanceAccount[]
  budgets: Budget[]
  notes: Note[]
  journalEntries: JournalEntry[]
  bookmarks: Bookmark[]
  contacts: CrmContact[]
  workouts: WorkoutLog[]
  readingItems: ReadingItem[]
  subjects: Subject[]
  chapters: Chapter[]
  studySessions: StudySession[]
  exams: Exam[]
  calendarEvents: CalendarEvent[]
  knowledgeItems: KnowledgeItem[]
  automationRules: AutomationRule[]
  fileAssets: FileAsset[]
  dashboardWidgets: DashboardWidget[]
  dashboards: Dashboard[]
  workspaces: Workspace[]
  notifications: AppNotification[]
}

// ==================== ID GENERATOR ====================

export function generateId(): string {
  return `rw_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`
}

export function now(): string {
  return new Date().toISOString()
}

// ==================== STORAGE ENGINE ====================

const STORAGE_KEY = "revwall_os_data"
const STORAGE_VERSION = "2.0.0"

function getDefaultData(): AppData {
  const defaultAccountId = generateId()
  const defaultTradingAccountId = generateId()
  const defaultFinanceAccountId = generateId()
  const dashboardId = generateId()

  const defaultDashboard: Dashboard = {
    id: dashboardId,
    name: "Main Dashboard",
    icon: "📊",
    color: "#C9A24B",
    isDefault: true,
    createdAt: now(),
    updatedAt: now(),
  }

  const defaultWorkspace: Workspace = {
    id: generateId(),
    name: "Personal",
    icon: "🏠",
    color: "#C9A24B",
    description: "Default workspace",
    createdAt: now(),
    updatedAt: now(),
  }

  const widgets: DashboardWidget[] = [
    { id: generateId(), dashboardId, type: "GaugesWidget",          x: 0, y: 0, w: 8,  h: 2, pinned: false, hidden: false, config: {}, createdAt: now(), updatedAt: now() },
    { id: generateId(), dashboardId, type: "FocusTimerWidget",      x: 8, y: 0, w: 4,  h: 2, pinned: false, hidden: false, config: {}, createdAt: now(), updatedAt: now() },
    { id: generateId(), dashboardId, type: "HabitsWidget",          x: 0, y: 2, w: 8,  h: 2, pinned: false, hidden: false, config: {}, createdAt: now(), updatedAt: now() },
    { id: generateId(), dashboardId, type: "TodayOverviewWidget",   x: 8, y: 2, w: 4,  h: 2, pinned: false, hidden: false, config: {}, createdAt: now(), updatedAt: now() },
    { id: generateId(), dashboardId, type: "TradingOverviewWidget", x: 0, y: 4, w: 6,  h: 3, pinned: false, hidden: false, config: {}, createdAt: now(), updatedAt: now() },
    { id: generateId(), dashboardId, type: "FinanceOverviewWidget", x: 6, y: 4, w: 6,  h: 3, pinned: false, hidden: false, config: {}, createdAt: now(), updatedAt: now() },
    { id: generateId(), dashboardId, type: "PrioritiesWidget",      x: 0, y: 7, w: 4,  h: 2, pinned: false, hidden: false, config: {}, createdAt: now(), updatedAt: now() },
    { id: generateId(), dashboardId, type: "ScheduleWidget",        x: 4, y: 7, w: 4,  h: 2, pinned: false, hidden: false, config: {}, createdAt: now(), updatedAt: now() },
    { id: generateId(), dashboardId, type: "QuickActionsWidget",    x: 8, y: 7, w: 4,  h: 2, pinned: false, hidden: false, config: {}, createdAt: now(), updatedAt: now() },
    { id: generateId(), dashboardId, type: "CalendarOverviewWidget",x: 0, y: 9, w: 4,  h: 3, pinned: false, hidden: false, config: {}, createdAt: now(), updatedAt: now() },
    { id: generateId(), dashboardId, type: "RecentNotesWidget",     x: 4, y: 9, w: 4,  h: 3, pinned: false, hidden: false, config: {}, createdAt: now(), updatedAt: now() },
    { id: generateId(), dashboardId, type: "StudyProgressWidget",   x: 8, y: 9, w: 4,  h: 3, pinned: false, hidden: false, config: {}, createdAt: now(), updatedAt: now() },
    { id: generateId(), dashboardId, type: "QuoteWidget",           x: 0, y: 12, w: 6, h: 2, pinned: false, hidden: false, config: {}, createdAt: now(), updatedAt: now() },
    { id: generateId(), dashboardId, type: "RecentTradesWidget",    x: 6, y: 12, w: 6, h: 2, pinned: false, hidden: false, config: {}, createdAt: now(), updatedAt: now() },
    { id: generateId(), dashboardId, type: "SystemStatusWidget",    x: 0, y: 14, w: 4, h: 2, pinned: false, hidden: false, config: {}, createdAt: now(), updatedAt: now() },
    { id: generateId(), dashboardId, type: "ProjectsOverviewWidget",x: 4, y: 14, w: 8, h: 2, pinned: false, hidden: false, config: {}, createdAt: now(), updatedAt: now() },
  ]

  return {
    profile: {
      id: defaultAccountId,
      name: "Anant",
      email: "anant@revwall.os",
      role: "Elite Trader",
      timezone: "Asia/Kolkata",
      currency: "INR",
      dateFormat: "DD/MM/YYYY",
    },
    settings: {
      theme: "dark",
      accentColor: "#C9A24B",
      sidebarCollapsed: false,
      sidebarPosition: "left",
      fontSize: "md",
      animations: true,
      notifications: true,
      soundEnabled: false,
      currency: "INR",
      timezone: "Asia/Kolkata",
      startOfWeek: "mon",
      dateFormat: "DD/MM/YYYY",
      language: "en",
      activeDashboardId: dashboardId,
      activeWorkspaceId: defaultWorkspace.id,
    },
    tasks: [],
    projects: [],
    goals: [],
    habits: [],
    habitLogs: [],
    trades: [],
    tradingAccounts: [
      {
        id: defaultTradingAccountId,
        name: "Main Account",
        broker: "Zerodha",
        balance: 100000,
        createdAt: now(),
        updatedAt: now(),
      },
    ],
    transactions: [],
    financeAccounts: [
      {
        id: defaultFinanceAccountId,
        name: "Personal",
        type: "PERSONAL",
        createdAt: now(),
        updatedAt: now(),
      },
    ],
    budgets: [],
    notes: [],
    journalEntries: [],
    bookmarks: [],
    contacts: [],
    workouts: [],
    readingItems: [],
    subjects: [],
    chapters: [],
    studySessions: [],
    exams: [],
    calendarEvents: [],
    knowledgeItems: [],
    automationRules: [],
    fileAssets: [],
    dashboardWidgets: widgets,
    dashboards: [defaultDashboard],
    workspaces: [defaultWorkspace],
    notifications: [
      {
        id: generateId(),
        title: "Welcome to REVWALL OS",
        message: "Your premium personal operating system is ready. Explore the dashboard!",
        type: "info",
        read: false,
        href: "/dashboard",
        createdAt: now(),
      },
    ],
  }
}

// ==================== CORE STORAGE FUNCTIONS ====================

let _cache: AppData | null = null

export function loadData(): AppData {
  if (_cache) return _cache

  if (typeof window === "undefined") return getDefaultData()

  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) {
      const defaults = getDefaultData()
      saveData(defaults)
      _cache = defaults
      return defaults
    }

    const parsed = JSON.parse(raw)
    // Merge with defaults to handle new fields
    const merged = deepMergeWithDefaults(getDefaultData(), parsed)
    _cache = merged
    return merged
  } catch (e) {
    console.error("[RevWall] Failed to load data:", e)
    const defaults = getDefaultData()
    _cache = defaults
    return defaults
  }
}

function deepMergeWithDefaults(defaults: AppData, saved: Partial<AppData>): AppData {
  const result: AppData = { ...defaults }
  const resultRec = result as unknown as Record<string, unknown>
  const savedRec = saved as unknown as Record<string, unknown>
  const defaultsRec = defaults as unknown as Record<string, unknown>

  for (const key of Object.keys(defaults) as Array<keyof AppData>) {
    if (saved[key] !== undefined) {
      if (Array.isArray(defaults[key])) {
        resultRec[key as string] = savedRec[key as string]
      } else if (typeof defaults[key] === "object" && defaults[key] !== null) {
        resultRec[key as string] = {
          ...(defaultsRec[key as string] as Record<string, unknown>),
          ...(savedRec[key as string] as Record<string, unknown>),
        }
      } else {
        resultRec[key as string] = savedRec[key as string]
      }
    }
  }

  return result
}

export function saveData(data: AppData): void {
  if (typeof window === "undefined") return
  try {
    _cache = data
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
    window.dispatchEvent(new CustomEvent("revwall:data-changed", { detail: data }))
  } catch (e) {
    console.error("[RevWall] Failed to save data:", e)
  }
}

export function invalidateCache(): void {
  _cache = null
}

// ==================== TYPED CRUD HELPERS ====================

type CollectionKey = keyof Pick<AppData,
  | "tasks" | "projects" | "goals" | "habits" | "habitLogs"
  | "trades" | "tradingAccounts" | "transactions" | "financeAccounts" | "budgets"
  | "notes" | "journalEntries" | "bookmarks" | "contacts"
  | "workouts" | "readingItems" | "subjects" | "chapters" | "studySessions" | "exams"
  | "calendarEvents" | "knowledgeItems" | "automationRules" | "fileAssets" | "dashboardWidgets"
  | "dashboards" | "workspaces" | "notifications"
>

function getCollection<T extends { id: string }>(key: CollectionKey): T[] {
  const data = loadData()
  return (data[key] as unknown as T[]) || []
}

function setCollection<T extends { id: string }>(key: CollectionKey, items: T[]): void {
  const data = loadData()
  ;(data[key] as unknown as T[]) = items
  saveData(data)
}

export function createItem<T extends { id: string; createdAt: string; updatedAt?: string }>(
  key: CollectionKey,
  item: Omit<T, "id" | "createdAt" | "updatedAt">
): T {
  const data = loadData()
  const collection = (data[key] as unknown as T[]) || []
  const sample = (getDefaultData()[key] as unknown as Array<{ updatedAt?: string }>)[0]
  const newItem = {
    ...item,
    id: generateId(),
    createdAt: now(),
    ...(sample && "updatedAt" in sample ? { updatedAt: now() } : {}),
  } as unknown as T
  collection.unshift(newItem)
  ;(data[key] as unknown as T[]) = collection
  saveData(data)
  return newItem
}

export function updateItem<T extends { id: string; updatedAt?: string }>(
  key: CollectionKey,
  id: string,
  updates: Partial<T>
): T | null {
  const data = loadData()
  const collection = (data[key] as unknown as T[]) || []
  const index = collection.findIndex((item) => item.id === id)
  if (index === -1) return null
  collection[index] = { ...collection[index], ...updates, updatedAt: now() } as T
  ;(data[key] as unknown as T[]) = collection
  saveData(data)
  return collection[index]
}

export function deleteItem(key: CollectionKey, id: string): boolean {
  const data = loadData()
  const collection = (data[key] as unknown as Array<{ id: string }>) || []
  const filtered = collection.filter((item) => item.id !== id)
  if (filtered.length === collection.length) return false
  ;(data[key] as unknown as Array<{ id: string }>) = filtered
  saveData(data)
  return true
}

export function findById<T extends { id: string }>(key: CollectionKey, id: string): T | null {
  const collection = getCollection<T>(key)
  return collection.find((item) => item.id === id) || null
}

// ==================== PROFILE & SETTINGS ====================

export function getProfile(): UserProfile {
  return loadData().profile
}

export function updateProfile(updates: Partial<UserProfile>): UserProfile {
  const data = loadData()
  data.profile = { ...data.profile, ...updates }
  saveData(data)
  return data.profile
}

export function getSettings(): AppSettings {
  return loadData().settings
}

export function updateSettings(updates: Partial<AppSettings>): AppSettings {
  const data = loadData()
  data.settings = { ...data.settings, ...updates }
  saveData(data)
  return data.settings
}

// ==================== TASKS ====================

export const Tasks = {
  all: (): Task[] => getCollection<Task>("tasks"),
  byId: (id: string): Task | null => findById<Task>("tasks", id),
  create: (item: Omit<Task, "id" | "createdAt" | "updatedAt">): Task =>
    createItem<Task>("tasks", item),
  update: (id: string, updates: Partial<Task>): Task | null =>
    updateItem<Task>("tasks", id, updates),
  delete: (id: string): boolean => deleteItem("tasks", id),
  byProject: (projectId: string): Task[] =>
    getCollection<Task>("tasks").filter((t) => t.projectId === projectId),
  byStatus: (status: TaskStatus): Task[] =>
    getCollection<Task>("tasks").filter((t) => t.status === status),
  dueToday: (): Task[] => {
    const today = new Date().toISOString().split("T")[0]
    return getCollection<Task>("tasks").filter(
      (t) => t.dueDate && t.dueDate.startsWith(today) && t.status !== "DONE"
    )
  },
}

// ==================== PROJECTS ====================

export const Projects = {
  all: (): Project[] => getCollection<Project>("projects"),
  byId: (id: string): Project | null => findById<Project>("projects", id),
  create: (item: Omit<Project, "id" | "createdAt" | "updatedAt">): Project =>
    createItem<Project>("projects", item),
  update: (id: string, updates: Partial<Project>): Project | null =>
    updateItem<Project>("projects", id, updates),
  delete: (id: string): boolean => deleteItem("projects", id),
}

// ==================== GOALS ====================

export const Goals = {
  all: (): Goal[] => getCollection<Goal>("goals"),
  byId: (id: string): Goal | null => findById<Goal>("goals", id),
  create: (item: Omit<Goal, "id" | "createdAt" | "updatedAt">): Goal =>
    createItem<Goal>("goals", item),
  update: (id: string, updates: Partial<Goal>): Goal | null =>
    updateItem<Goal>("goals", id, updates),
  delete: (id: string): boolean => deleteItem("goals", id),
}

// ==================== HABITS ====================

export const Habits = {
  all: (): Habit[] => {
    const habits = getCollection<Habit>("habits")
    const logs = getCollection<HabitLog>("habitLogs")
    return habits.map((h) => ({ ...h, logs: logs.filter((l) => l.habitId === h.id) }))
  },
  byId: (id: string): Habit | null => findById<Habit>("habits", id),
  create: (item: Omit<Habit, "id" | "createdAt" | "updatedAt">): Habit =>
    createItem<Habit>("habits", item),
  update: (id: string, updates: Partial<Habit>): Habit | null =>
    updateItem<Habit>("habits", id, updates),
  delete: (id: string): boolean => {
    const data = loadData()
    data.habits = data.habits.filter((h) => h.id !== id)
    data.habitLogs = data.habitLogs.filter((l) => l.habitId !== id)
    saveData(data)
    return true
  },
  toggleLog: (habitId: string, date: string, completed: boolean): HabitLog => {
    const data = loadData()
    const existingIndex = data.habitLogs.findIndex(
      (l) => l.habitId === habitId && l.date === date
    )
    if (existingIndex >= 0) {
      data.habitLogs[existingIndex].completed = completed
      saveData(data)
      return data.habitLogs[existingIndex]
    } else {
      const log: HabitLog = { id: generateId(), habitId, date, completed }
      data.habitLogs.push(log)
      saveData(data)
      return log
    }
  },
}

// ==================== TRADING ====================

export const Trading = {
  allAccounts: (): TradingAccount[] => {
    const accounts = getCollection<TradingAccount>("tradingAccounts")
    const trades = getCollection<Trade>("trades")
    return accounts.map((a) => ({ ...a, trades: trades.filter((t) => t.accountId === a.id) }))
  },
  allTrades: (): Trade[] => getCollection<Trade>("trades"),
  createAccount: (item: Omit<TradingAccount, "id" | "createdAt" | "updatedAt">): TradingAccount =>
    createItem<TradingAccount>("tradingAccounts", item),
  createTrade: (item: Omit<Trade, "id" | "createdAt" | "updatedAt">): Trade =>
    createItem<Trade>("trades", item),
  updateTrade: (id: string, updates: Partial<Trade>): Trade | null =>
    updateItem<Trade>("trades", id, updates),
  deleteTrade: (id: string): boolean => deleteItem("trades", id),
}

// ==================== FINANCE ====================

export const Finance = {
  allAccounts: (): FinanceAccount[] => getCollection<FinanceAccount>("financeAccounts"),
  allTransactions: (): Transaction[] => getCollection<Transaction>("transactions"),
  createAccount: (item: Omit<FinanceAccount, "id" | "createdAt" | "updatedAt">): FinanceAccount =>
    createItem<FinanceAccount>("financeAccounts", item),
  createTransaction: (item: Omit<Transaction, "id" | "createdAt" | "updatedAt">): Transaction =>
    createItem<Transaction>("transactions", item),
  updateTransaction: (id: string, updates: Partial<Transaction>): Transaction | null =>
    updateItem<Transaction>("transactions", id, updates),
  deleteTransaction: (id: string): boolean => deleteItem("transactions", id),
  monthlyStats: (month: number, year: number) => {
    const transactions = getCollection<Transaction>("transactions")
    const filtered = transactions.filter((t) => {
      const d = new Date(t.date)
      return d.getMonth() + 1 === month && d.getFullYear() === year
    })
    const income = filtered.filter((t) => t.type === "INCOME").reduce((s, t) => s + t.amount, 0)
    const expenses = filtered.filter((t) => t.type === "EXPENSE").reduce((s, t) => s + t.amount, 0)
    const savings = filtered.filter((t) => t.type === "SAVINGS").reduce((s, t) => s + t.amount, 0)
    return { income, expenses, savings, net: income - expenses - savings }
  },
}

// ==================== NOTES ====================

export const Notes = {
  all: (): Note[] => getCollection<Note>("notes"),
  byId: (id: string): Note | null => findById<Note>("notes", id),
  create: (item: Omit<Note, "id" | "createdAt" | "updatedAt">): Note =>
    createItem<Note>("notes", item),
  update: (id: string, updates: Partial<Note>): Note | null =>
    updateItem<Note>("notes", id, updates),
  delete: (id: string): boolean => deleteItem("notes", id),
}

export const Journal = {
  all: (): JournalEntry[] => getCollection<JournalEntry>("journalEntries"),
  create: (item: Omit<JournalEntry, "id" | "createdAt" | "updatedAt">): JournalEntry =>
    createItem<JournalEntry>("journalEntries", item),
  update: (id: string, updates: Partial<JournalEntry>): JournalEntry | null =>
    updateItem<JournalEntry>("journalEntries", id, updates),
  delete: (id: string): boolean => deleteItem("journalEntries", id),
}

// ==================== BOOKMARKS ====================

export const Bookmarks = {
  all: (): Bookmark[] => getCollection<Bookmark>("bookmarks"),
  create: (item: Omit<Bookmark, "id" | "createdAt">): Bookmark =>
    createItem<Bookmark>("bookmarks", item),
  update: (id: string, updates: Partial<Bookmark>): Bookmark | null =>
    updateItem<Bookmark>("bookmarks", id, updates),
  delete: (id: string): boolean => deleteItem("bookmarks", id),
}

// ==================== CRM CONTACTS ====================

export const CRM = {
  all: (): CrmContact[] => getCollection<CrmContact>("contacts"),
  byId: (id: string): CrmContact | null => findById<CrmContact>("contacts", id),
  create: (item: Omit<CrmContact, "id" | "createdAt" | "updatedAt">): CrmContact =>
    createItem<CrmContact>("contacts", item),
  update: (id: string, updates: Partial<CrmContact>): CrmContact | null =>
    updateItem<CrmContact>("contacts", id, updates),
  delete: (id: string): boolean => deleteItem("contacts", id),
}

// ==================== HEALTH ====================

export const Health = {
  allWorkouts: (): WorkoutLog[] => getCollection<WorkoutLog>("workouts"),
  createWorkout: (item: Omit<WorkoutLog, "id" | "createdAt">): WorkoutLog =>
    createItem<WorkoutLog>("workouts", item),
  deleteWorkout: (id: string): boolean => deleteItem("workouts", id),
  allReadingItems: (): ReadingItem[] => getCollection<ReadingItem>("readingItems"),
  createReadingItem: (item: Omit<ReadingItem, "id" | "createdAt" | "updatedAt">): ReadingItem =>
    createItem<ReadingItem>("readingItems", item),
  updateReadingItem: (id: string, updates: Partial<ReadingItem>): ReadingItem | null =>
    updateItem<ReadingItem>("readingItems", id, updates),
  deleteReadingItem: (id: string): boolean => deleteItem("readingItems", id),
}

// ==================== STUDY ====================

export const Study = {
  allSubjects: (): Subject[] => {
    const subjects = getCollection<Subject>("subjects")
    const chapters = getCollection<Chapter>("chapters")
    const sessions = getCollection<StudySession>("studySessions")
    return subjects.map((s) => ({
      ...s,
      chapters: chapters.filter((c) => c.subjectId === s.id),
      studySessions: sessions.filter((ss) => ss.subjectId === s.id),
    }))
  },
  createSubject: (item: Omit<Subject, "id" | "createdAt" | "updatedAt">): Subject =>
    createItem<Subject>("subjects", item),
  updateSubject: (id: string, updates: Partial<Subject>): Subject | null =>
    updateItem<Subject>("subjects", id, updates),
  deleteSubject: (id: string): boolean => deleteItem("subjects", id),
  createChapter: (item: Omit<Chapter, "id" | "createdAt" | "updatedAt">): Chapter =>
    createItem<Chapter>("chapters", item),
  updateChapter: (id: string, updates: Partial<Chapter>): Chapter | null =>
    updateItem<Chapter>("chapters", id, updates),
  allSessions: (): StudySession[] => getCollection<StudySession>("studySessions"),
  createSession: (item: Omit<StudySession, "id" | "createdAt">): StudySession =>
    createItem<StudySession>("studySessions", item),
  allExams: (): Exam[] => getCollection<Exam>("exams"),
  createExam: (item: Omit<Exam, "id" | "createdAt" | "updatedAt">): Exam =>
    createItem<Exam>("exams", item),
  deleteExam: (id: string): boolean => deleteItem("exams", id),
}

// ==================== CALENDAR ====================

export const Calendar = {
  all: (): CalendarEvent[] => getCollection<CalendarEvent>("calendarEvents"),
  byMonth: (year: number, month: number): CalendarEvent[] => {
    return getCollection<CalendarEvent>("calendarEvents").filter((e) => {
      const d = new Date(e.date)
      return d.getFullYear() === year && d.getMonth() === month
    })
  },
  create: (item: Omit<CalendarEvent, "id" | "createdAt" | "updatedAt">): CalendarEvent =>
    createItem<CalendarEvent>("calendarEvents", item),
  update: (id: string, updates: Partial<CalendarEvent>): CalendarEvent | null =>
    updateItem<CalendarEvent>("calendarEvents", id, updates),
  delete: (id: string): boolean => deleteItem("calendarEvents", id),
  upcoming: (days = 7): CalendarEvent[] => {
    const now = new Date()
    const future = new Date()
    future.setDate(future.getDate() + days)
    return getCollection<CalendarEvent>("calendarEvents")
      .filter((e) => {
        const d = new Date(e.date)
        return d >= now && d <= future
      })
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
  },
}

// ==================== KNOWLEDGE ====================

export const Knowledge = {
  all: (): KnowledgeItem[] => getCollection<KnowledgeItem>("knowledgeItems"),
  search: (query: string): KnowledgeItem[] => {
    const q = query.toLowerCase()
    return getCollection<KnowledgeItem>("knowledgeItems").filter(
      (k) =>
        k.title.toLowerCase().includes(q) ||
        k.content.toLowerCase().includes(q) ||
        k.tags.some((t) => t.toLowerCase().includes(q))
    )
  },
  create: (item: Omit<KnowledgeItem, "id" | "createdAt" | "updatedAt">): KnowledgeItem =>
    createItem<KnowledgeItem>("knowledgeItems", item),
  update: (id: string, updates: Partial<KnowledgeItem>): KnowledgeItem | null =>
    updateItem<KnowledgeItem>("knowledgeItems", id, updates),
  delete: (id: string): boolean => deleteItem("knowledgeItems", id),
}

// ==================== AUTOMATION ====================

export const Automation = {
  all: (): AutomationRule[] => getCollection<AutomationRule>("automationRules"),
  create: (item: Omit<AutomationRule, "id" | "createdAt" | "updatedAt">): AutomationRule =>
    createItem<AutomationRule>("automationRules", item),
  update: (id: string, updates: Partial<AutomationRule>): AutomationRule | null =>
    updateItem<AutomationRule>("automationRules", id, updates),
  delete: (id: string): boolean => deleteItem("automationRules", id),
  toggle: (id: string, enabled: boolean): AutomationRule | null =>
    updateItem<AutomationRule>("automationRules", id, { enabled }),
}

// ==================== FILES ====================

export const Files = {
  all: (): FileAsset[] => getCollection<FileAsset>("fileAssets"),
  create: (item: Omit<FileAsset, "id" | "createdAt">): FileAsset =>
    createItem<FileAsset>("fileAssets", item),
  delete: (id: string): boolean => deleteItem("fileAssets", id),
  byFolder: (folder: string): FileAsset[] =>
    getCollection<FileAsset>("fileAssets").filter((f) => f.folder === folder),
}

// ==================== DASHBOARD WIDGETS ====================

export const Widgets = {
  all: (dashboardId?: string): DashboardWidget[] => {
    const data = loadData()
    if (!data.dashboards?.length) {
      const defaults = getDefaultData()
      data.dashboards = defaults.dashboards
      data.settings.activeDashboardId = defaults.settings.activeDashboardId
      saveData(data)
    }
    const activeId = dashboardId || data.settings.activeDashboardId || data.dashboards[0]?.id
    const widgets = getCollection<DashboardWidget>("dashboardWidgets")
      .filter(w => w.dashboardId === activeId)
    if (widgets.length === 0 && activeId === data.dashboards[0]?.id) {
      const defaults = getDefaultData().dashboardWidgets.map(w => ({
        ...w,
        dashboardId: activeId,
      }))
      data.dashboardWidgets = [...data.dashboardWidgets.filter(w => w.dashboardId !== activeId), ...defaults]
      saveData(data)
      return defaults
    }
    return widgets.sort((a, b) => a.y - b.y || a.x - b.x)
  },
  create: (
    dashboardId: string,
    item: Omit<DashboardWidget, "id" | "dashboardId" | "createdAt" | "updatedAt">
  ): DashboardWidget => {
    const data = loadData()
    const maxY = data.dashboardWidgets
      .filter(w => w.dashboardId === dashboardId && !w.hidden)
      .reduce((max, w) => Math.max(max, w.y + w.h), 0)
    const newWidget = {
      ...item,
      id: generateId(),
      dashboardId,
      x: 0,
      y: maxY,
      createdAt: now(),
      updatedAt: now(),
    } as DashboardWidget
    data.dashboardWidgets.push(newWidget)
    saveData(data)
    return newWidget
  },
  update: (id: string, updates: Partial<DashboardWidget>): DashboardWidget | null =>
    updateItem<DashboardWidget>("dashboardWidgets", id, updates),
  reorder: (widgetIds: string[]): void => {
    const data = loadData()
    widgetIds.forEach((id, index) => {
      const widget = data.dashboardWidgets.find((w) => w.id === id)
      if (widget) widget.y = index
    })
    saveData(data)
  },
  resetToDefault: (dashboardId?: string): DashboardWidget[] => {
    const data = loadData()
    const activeId = dashboardId || data.settings.activeDashboardId || data.dashboards[0]?.id
    if (!activeId) return []
    data.dashboardWidgets = data.dashboardWidgets.filter(w => w.dashboardId !== activeId)
    const defaults = getDefaultData().dashboardWidgets.map(w => ({
      ...w,
      id: generateId(),
      dashboardId: activeId,
      createdAt: now(),
      updatedAt: now(),
    }))
    data.dashboardWidgets.push(...defaults)
    saveData(data)
    return defaults
  },
  hide: (id: string): void => {
    updateItem<DashboardWidget>("dashboardWidgets", id, { hidden: true })
  },
  show: (id: string): void => {
    updateItem<DashboardWidget>("dashboardWidgets", id, { hidden: false })
  },
  pin: (id: string, pinned: boolean): void => {
    updateItem<DashboardWidget>("dashboardWidgets", id, { pinned })
  },
  resize: (id: string, w: number, h: number): void => {
    updateItem<DashboardWidget>("dashboardWidgets", id, { w, h })
  },
}

// ==================== DASHBOARDS ====================

export const Dashboards = {
  all: (): Dashboard[] => getCollection<Dashboard>("dashboards"),
  active: (): Dashboard | null => {
    const data = loadData()
    const id = data.settings.activeDashboardId || data.dashboards[0]?.id
    return data.dashboards.find(d => d.id === id) || data.dashboards[0] || null
  },
  setActive: (id: string): void => {
    updateSettings({ activeDashboardId: id })
  },
  create: (item: Omit<Dashboard, "id" | "createdAt" | "updatedAt">): Dashboard => {
    const dashboard = createItem<Dashboard>("dashboards", item)
    const data = loadData()
    data.settings.activeDashboardId = dashboard.id
    saveData(data)
    return dashboard
  },
  update: (id: string, updates: Partial<Dashboard>): Dashboard | null =>
    updateItem<Dashboard>("dashboards", id, updates),
  delete: (id: string): boolean => {
    const data = loadData()
    if (data.dashboards.length <= 1) return false
    data.dashboards = data.dashboards.filter(d => d.id !== id)
    data.dashboardWidgets = data.dashboardWidgets.filter(w => w.dashboardId !== id)
    if (data.settings.activeDashboardId === id) {
      data.settings.activeDashboardId = data.dashboards[0]?.id
    }
    saveData(data)
    return true
  },
}

// ==================== WORKSPACES ====================

export const Workspaces = {
  all: (): Workspace[] => getCollection<Workspace>("workspaces"),
  active: (): Workspace | null => {
    const data = loadData()
    const id = data.settings.activeWorkspaceId || data.workspaces[0]?.id
    return data.workspaces.find(w => w.id === id) || data.workspaces[0] || null
  },
  setActive: (id: string): void => {
    updateSettings({ activeWorkspaceId: id })
  },
  create: (item: Omit<Workspace, "id" | "createdAt" | "updatedAt">): Workspace =>
    createItem<Workspace>("workspaces", item),
  update: (id: string, updates: Partial<Workspace>): Workspace | null =>
    updateItem<Workspace>("workspaces", id, updates),
  delete: (id: string): boolean => {
    const data = loadData()
    if (data.workspaces.length <= 1) return false
    data.workspaces = data.workspaces.filter(w => w.id !== id)
    if (data.settings.activeWorkspaceId === id) {
      data.settings.activeWorkspaceId = data.workspaces[0]?.id
    }
    saveData(data)
    return true
  },
}

// ==================== NOTIFICATIONS ====================

export const Notifications = {
  all: (): AppNotification[] =>
    getCollection<AppNotification>("notifications").sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    ),
  unreadCount: (): number =>
    getCollection<AppNotification>("notifications").filter(n => !n.read).length,
  create: (item: Omit<AppNotification, "id" | "createdAt">): AppNotification =>
    createItem<AppNotification>("notifications", item),
  markRead: (id: string): void => {
    updateItem<AppNotification>("notifications", id, { read: true })
  },
  markAllRead: (): void => {
    const data = loadData()
    data.notifications = data.notifications.map(n => ({ ...n, read: true }))
    saveData(data)
  },
  delete: (id: string): boolean => deleteItem("notifications", id),
  syncFromData: (): void => {
    const data = loadData()
    const today = new Date().toISOString().split("T")[0]
    const habits = data.habits
    const tasks = data.tasks.filter(t => t.dueDate?.startsWith(today) && t.status !== "DONE")
    const existing = new Set(data.notifications.map(n => n.title))

    if (habits.length > 0 && !existing.has("Daily Habit Review")) {
      data.notifications.unshift({
        id: generateId(),
        title: "Daily Habit Review",
        message: `Check your ${habits.length} habits for today`,
        type: "habit",
        read: false,
        href: "/habits",
        createdAt: now(),
      })
    }
    if (tasks.length > 0 && !existing.has("Tasks Due Today")) {
      data.notifications.unshift({
        id: generateId(),
        title: "Tasks Due Today",
        message: `You have ${tasks.length} task${tasks.length > 1 ? "s" : ""} due today`,
        type: "task",
        read: false,
        href: "/tasks",
        createdAt: now(),
      })
    }
    saveData(data)
  },
}

// ==================== EXPORT / IMPORT ====================

export function exportData(): string {
  const data = loadData()
  return JSON.stringify({
    version: STORAGE_VERSION,
    exportedAt: now(),
    data,
  }, null, 2)
}

export function importData(json: string): boolean {
  try {
    const parsed = JSON.parse(json)
    const data = parsed.data || parsed
    _cache = null
    const merged = deepMergeWithDefaults(getDefaultData(), data)
    saveData(merged)
    return true
  } catch (e) {
    console.error("[RevWall] Failed to import data:", e)
    return false
  }
}

export function clearAllData(): void {
  if (typeof window === "undefined") return
  localStorage.removeItem(STORAGE_KEY)
  _cache = null
}

// ==================== ANALYTICS HELPERS ====================

export function getLifeScore(): number {
  const habits = Habits.all()
  const tasks = Tasks.all()
  const today = new Date().toISOString().split("T")[0]

  // Habit consistency (last 7 days)
  let habitScore = 0
  if (habits.length > 0) {
    const last7 = Array.from({ length: 7 }, (_, i) => {
      const d = new Date()
      d.setDate(d.getDate() - i)
      return d.toISOString().split("T")[0]
    })
    let completed = 0
    const total = habits.length * 7
    habits.forEach((h) => {
      last7.forEach((date) => {
        if (h.logs?.some((l) => l.date === date && l.completed)) completed++
      })
    })
    habitScore = total > 0 ? (completed / total) * 100 : 0
  }

  // Task completion rate (last 7 days)
  let taskScore = 0
  const allTasks = tasks.slice(0, 50)
  const doneTasks = allTasks.filter((t) => t.status === "DONE").length
  taskScore = allTasks.length > 0 ? (doneTasks / allTasks.length) * 100 : 50

  // Trading performance
  const trades = Trading.allTrades()
  let tradingScore = 50
  if (trades.length > 0) {
    const winners = trades.filter((t) => (t.pnl || 0) > 0).length
    tradingScore = (winners / trades.length) * 100
  }

  const score = Math.round((habitScore * 0.4 + taskScore * 0.35 + tradingScore * 0.25))
  return Math.min(100, Math.max(0, score || 50))
}

export function getStreakDays(): number {
  const habits = Habits.all()
  if (habits.length === 0) return 0

  let streak = 0
  const today = new Date()

  for (let i = 0; i <= 365; i++) {
    const checkDate = new Date(today)
    checkDate.setDate(checkDate.getDate() - i)
    const dateStr = checkDate.toISOString().split("T")[0]

    const allCompleted = habits.every((h) =>
      h.logs?.some((l) => l.date === dateStr && l.completed)
    )

    if (allCompleted || i === 0) {
      if (allCompleted) streak++
    } else {
      break
    }
  }

  return streak
}
