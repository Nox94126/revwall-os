"use client"

import React, { useState, useEffect, useMemo, useCallback, useRef } from "react"
import Link from "next/link"
import { 
  Play, Pause, RotateCcw, CheckCircle2, Circle, Clock, 
  TrendingUp, TrendingDown, ArrowUpRight, ArrowDownRight,
  BookOpen, Target, Activity, DollarSign, Zap, 
  Calendar, Star, BarChart3, Brain, ExternalLink,
  Coffee, Flame, ChevronRight, ChevronLeft
} from "lucide-react"
import {
  LineChart, Line, AreaChart, Area, BarChart, Bar,
  ResponsiveContainer, Tooltip, XAxis, YAxis, Cell
} from "recharts"
import { loadData, Tasks, Habits, Trading, Finance, Notes, Calendar as CalendarLib } from "@/lib/local-storage"
import { formatCurrency } from "@/lib/utils"

// ==================== RADIAL GAUGE ====================

const RadialGauge = ({ value, label, color }: { value: number; label: string; color: string }) => {
  const r = 34
  const circ = 2 * Math.PI * r
  const offset = circ - (Math.min(100, Math.max(0, value)) / 100) * circ
  return (
    <div className="flex flex-col items-center gap-1.5">
      <span className="text-[9px] font-semibold tracking-widest text-text-muted uppercase">{label}</span>
      <div className="relative w-[80px] h-[80px] flex items-center justify-center">
        <svg className="w-full h-full -rotate-90" viewBox="0 0 80 80">
          <circle cx="40" cy="40" r={r} className="fill-transparent stroke-surface-highlight stroke-[5px]" />
          <circle cx="40" cy="40" r={r} fill="transparent" strokeWidth="5" strokeLinecap="round"
            strokeDasharray={circ} strokeDashoffset={offset}
            style={{ stroke: color, filter: `drop-shadow(0 0 5px ${color}80)`, transition: "stroke-dashoffset 1s ease" }} />
        </svg>
        <div className="absolute flex flex-col items-center">
          <span className="font-mono text-xl font-bold leading-none" style={{ color, textShadow: `0 0 8px ${color}60` }}>{value}</span>
          <span className="text-[8px] text-text-muted">/100</span>
        </div>
      </div>
    </div>
  )
}

// ==================== GAUGES WIDGET ====================

export const GaugesWidget = ({ habits, lifeScore }: { habits?: any[]; lifeScore?: number }) => {
  const consistency = useMemo(() => {
    if (!habits || habits.length === 0) return 0
    const today = new Date()
    let total = 0, completed = 0
    habits.forEach(h => {
      for (let i = 0; i < 7; i++) {
        total++
        const d = new Date(today)
        d.setDate(d.getDate() - i)
        const ds = d.toISOString().split("T")[0]
        if (h.logs?.some((l: any) => new Date(l.date).toISOString().split("T")[0] === ds && l.completed)) completed++
      }
    })
    return total > 0 ? Math.round((completed / total) * 100) : 0
  }, [habits])

  const score = lifeScore || Math.min(100, Math.round(consistency * 0.4 + 60))

  return (
    <div className="h-full flex flex-col">
      <div className="flex items-center justify-between mb-3">
        <div>
          <h2 className="text-sm font-display font-bold text-text-main uppercase tracking-wider">Life Command Center</h2>
          <p className="text-[10px] text-text-muted">Real-time life performance</p>
        </div>
        <Link href="/analytics" className="text-[10px] text-gold hover:text-gold-highlight flex items-center gap-1 transition-colors">
          Full Report <ExternalLink className="h-3 w-3" />
        </Link>
      </div>
      <div className="flex-1 flex items-center justify-around">
        <RadialGauge value={score} label="Life Score" color="#C9A24B" />
        <RadialGauge value={Math.min(100, score + 6)} label="Discipline" color="#38BDF8" />
        <RadialGauge value={consistency} label="Consistency" color="#4ADE80" />
        <RadialGauge value={Math.min(100, score - 4)} label="Productivity" color="#FBBF24" />
        <RadialGauge value={Math.min(100, score + 2)} label="Momentum" color="#F87171" />
      </div>
    </div>
  )
}

// ==================== QUOTE WIDGET ====================

const QUOTES = [
  { text: "Discipline is the bridge between goals and accomplishment.", author: "Jim Rohn" },
  { text: "Success is the sum of small efforts, repeated day in and day out.", author: "Robert Collier" },
  { text: "The compound effect of small wins is unstoppable.", author: "Darren Hardy" },
  { text: "Don't watch the clock; do what it does. Keep going.", author: "Sam Levenson" },
  { text: "Excellence is not a destination but a continuous journey.", author: "Brian Tracy" },
  { text: "Build the empire. One day at a time.", author: "REVWALL OS" },
  { text: "Your habits are your destiny.", author: "James Clear" },
  { text: "Act as if. Then it becomes real.", author: "Tony Robbins" },
  { text: "Winners are made in the off-season.", author: "Anonymous" },
  { text: "Energy flows where attention goes.", author: "Tony Robbins" },
]

export const QuoteWidget = () => {
  const [quoteIdx] = useState(() => new Date().getDay() % QUOTES.length)
  const q = QUOTES[quoteIdx]
  return (
    <div className="h-full flex flex-col justify-between">
      <span className="section-label">Quote of the Day</span>
      <div className="flex-1 flex flex-col justify-center py-3">
        <p className="font-display text-base leading-relaxed text-text-main italic">"{q.text}"</p>
        <span className="text-xs text-gold mt-3">— {q.author}</span>
      </div>
      <div className="flex gap-1">
        {QUOTES.slice(0, 7).map((_, i) => (
          <div key={i} className={`h-1 rounded-full flex-1 ${i === quoteIdx ? "bg-gold" : "bg-surface-highlight"}`} />
        ))}
      </div>
    </div>
  )
}

// ==================== FOCUS TIMER WIDGET ====================

const TIMER_MODES = [
  { label: "Pomodoro", mins: 25, color: "#A78BFA" },
  { label: "Deep Work", mins: 60, color: "#38BDF8" },
  { label: "Short Break", mins: 5, color: "#4ADE80" },
  { label: "Long Break", mins: 15, color: "#FBBF24" },
]

export const FocusTimerWidget = () => {
  const [modeIdx, setModeIdx] = useState(0)
  const [timeLeft, setTimeLeft] = useState(TIMER_MODES[0].mins * 60)
  const [running, setRunning] = useState(false)
  const [cycles, setCycles] = useState(0)
  const mode = TIMER_MODES[modeIdx]

  useEffect(() => {
    if (!running) return
    const iv = setInterval(() => {
      setTimeLeft(t => {
        if (t <= 1) { setRunning(false); if (modeIdx === 0) setCycles(c => c + 1); return 0 }
        return t - 1
      })
    }, 1000)
    return () => clearInterval(iv)
  }, [running, modeIdx])

  const changeMode = (i: number) => { setModeIdx(i); setTimeLeft(TIMER_MODES[i].mins * 60); setRunning(false) }
  const reset = () => { setTimeLeft(mode.mins * 60); setRunning(false) }
  const total = mode.mins * 60
  const progress = ((total - timeLeft) / total) * 100
  const r = 40
  const circ = 2 * Math.PI * r

  return (
    <div className="h-full flex flex-col">
      <div className="flex items-center justify-between mb-2">
        <span className="section-label">Focus Timer</span>
        {cycles > 0 && <span className="text-[10px] text-amber flex items-center gap-1"><Flame className="h-3 w-3" />{cycles} cycles</span>}
      </div>
      <div className="flex gap-1 mb-3">
        {TIMER_MODES.map((m, i) => (
          <button key={m.label} onClick={() => changeMode(i)}
            className={`flex-1 text-[9px] py-1 rounded-lg transition-all font-semibold uppercase tracking-wider ${modeIdx === i ? "text-background font-bold" : "text-text-muted hover:text-text-main bg-surface-highlight"}`}
            style={modeIdx === i ? { backgroundColor: m.color, boxShadow: `0 0 8px ${m.color}40` } : {}}>
            {i === 0 ? "Pomo" : i === 1 ? "Deep" : i === 2 ? "Short" : "Long"}
          </button>
        ))}
      </div>
      <div className="flex-1 flex items-center justify-center gap-6">
        <div className="relative flex items-center justify-center">
          <svg className="w-24 h-24 -rotate-90" viewBox="0 0 100 100">
            <circle cx="50" cy="50" r={r} fill="transparent" strokeWidth="5" className="stroke-surface-highlight" />
            <circle cx="50" cy="50" r={r} fill="transparent" strokeWidth="5" strokeLinecap="round"
              strokeDasharray={circ} strokeDashoffset={circ - (progress / 100) * circ}
              style={{ stroke: mode.color, filter: `drop-shadow(0 0 6px ${mode.color}60)`, transition: "stroke-dashoffset 0.5s ease" }} />
          </svg>
          <div className="absolute flex flex-col items-center">
            <span className="font-mono text-2xl font-bold text-text-main">
              {String(Math.floor(timeLeft / 60)).padStart(2, "0")}:{String(timeLeft % 60).padStart(2, "0")}
            </span>
            <span className="text-[9px] text-text-muted">{mode.label}</span>
          </div>
        </div>
        <div className="flex flex-col gap-2">
          <button onClick={() => setRunning(r => !r)}
            className="w-10 h-10 rounded-full flex items-center justify-center text-background font-bold transition-all hover:scale-110"
            style={{ backgroundColor: mode.color, boxShadow: `0 0 12px ${mode.color}60` }}>
            {running ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
          </button>
          <button onClick={reset} className="w-10 h-10 rounded-full flex items-center justify-center text-text-muted bg-surface-highlight hover:text-text-main transition-all hover:scale-110">
            <RotateCcw className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  )
}

// ==================== SCHEDULE WIDGET ====================

export const ScheduleWidget = ({ tasks }: { tasks?: any[] }) => {
  const dueToday = useMemo(() => {
    const today = new Date().toISOString().split("T")[0]
    return (tasks || [])
      .filter(t => t.dueDate && new Date(t.dueDate).toISOString().split("T")[0] === today && t.status !== "DONE")
      .sort((a, b) => ({ HIGH: 3, MEDIUM: 2, LOW: 1 }[b.priority as string] || 0) - ({ HIGH: 3, MEDIUM: 2, LOW: 1 }[a.priority as string] || 0))
      .slice(0, 6)
  }, [tasks])

  return (
    <div className="h-full flex flex-col">
      <div className="flex items-center justify-between mb-3">
        <span className="section-label">Today's Schedule</span>
        <Link href="/tasks" className="text-[10px] text-gold hover:text-gold-highlight transition-colors">View all</Link>
      </div>
      <div className="flex-1 space-y-2 overflow-hidden">
        {dueToday.length === 0 ? (
          <div className="flex items-center justify-center h-full text-text-muted text-xs">No tasks due today 🎉</div>
        ) : dueToday.map(t => (
          <div key={t.id} className="flex items-center gap-2.5 p-2 rounded-lg hover:bg-surface-highlight/50 transition-colors">
            <div className={`w-1.5 h-1.5 rounded-full shrink-0 ${t.priority === "HIGH" ? "bg-red" : t.priority === "MEDIUM" ? "bg-amber" : "bg-green"}`} style={{ boxShadow: t.priority === "HIGH" ? "0 0 4px #F87171" : "" }} />
            <span className="text-xs text-text-main truncate flex-1">{t.title}</span>
            <span className={`text-[9px] font-semibold uppercase px-1.5 py-0.5 rounded-full ${t.priority === "HIGH" ? "text-red bg-red/10" : t.priority === "MEDIUM" ? "text-amber bg-amber/10" : "text-green bg-green/10"}`}>{t.priority}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

// ==================== PRIORITIES WIDGET ====================

export const PrioritiesWidget = ({ tasks }: { tasks?: any[] }) => {
  const top = useMemo(() =>
    (tasks || []).filter(t => t.status !== "DONE" && t.priority === "HIGH").slice(0, 5),
    [tasks]
  )

  return (
    <div className="h-full flex flex-col">
      <div className="flex items-center justify-between mb-3">
        <span className="section-label">Top Priorities</span>
        <span className="text-[10px] bg-red/10 text-red border border-red/20 px-2 py-0.5 rounded-full">{top.length} high</span>
      </div>
      <div className="flex-1 space-y-2 overflow-hidden">
        {top.length === 0 ? (
          <div className="flex items-center justify-center h-full">
            <div className="text-center">
              <CheckCircle2 className="h-8 w-8 text-green mx-auto mb-2" />
              <p className="text-xs text-text-muted">All priorities cleared!</p>
            </div>
          </div>
        ) : top.map((t, i) => (
          <div key={t.id} className="flex items-center gap-2.5 p-2 rounded-lg hover:bg-surface-highlight/50 transition-colors group">
            <span className="text-[10px] font-mono text-text-muted w-4">{i + 1}</span>
            <Circle className="h-3.5 w-3.5 text-red shrink-0 group-hover:text-red/70" />
            <span className="text-xs text-text-main truncate flex-1">{t.title}</span>
            {t.dueDate && <span className="text-[9px] text-text-muted shrink-0">{new Date(t.dueDate).toLocaleDateString("en-IN", { day: "2-digit", month: "short" })}</span>}
          </div>
        ))}
      </div>
    </div>
  )
}

// ==================== HABITS WIDGET ====================

export const HabitsWidget = ({ habits }: { habits?: any[] }) => {
  const last7 = useMemo(() =>
    Array.from({ length: 7 }, (_, i) => {
      const d = new Date(); d.setDate(d.getDate() - (6 - i))
      return { date: d.toISOString().split("T")[0], label: ["Su","Mo","Tu","We","Th","Fr","Sa"][d.getDay()] }
    }), []
  )
  const today = new Date().toISOString().split("T")[0]
  const habitList = (habits || []).slice(0, 5)
  const completedToday = habitList.filter(h => h.logs?.some((l: any) => l.date === today && l.completed)).length

  return (
    <div className="h-full flex flex-col">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <span className="section-label">Habit Tracker</span>
          {completedToday > 0 && <span className="text-[9px] text-green bg-green/10 border border-green/20 px-1.5 py-0.5 rounded-full">{completedToday}/{habitList.length} today</span>}
        </div>
        <Link href="/habits" className="text-[10px] text-gold hover:text-gold-highlight transition-colors">Manage</Link>
      </div>

      {habitList.length === 0 ? (
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <Activity className="h-8 w-8 text-text-muted/30 mx-auto mb-2" />
            <p className="text-xs text-text-muted">No habits yet</p>
            <Link href="/habits" className="text-xs text-gold hover:underline mt-1 block">Add habits →</Link>
          </div>
        </div>
      ) : (
        <div className="flex-1 overflow-hidden">
          {/* Day headers */}
          <div className="grid grid-cols-[1fr_repeat(7,28px)] gap-1 mb-1">
            <div />
            {last7.map(d => (
              <div key={d.date} className={`text-center text-[9px] font-semibold ${d.date === today ? "text-gold" : "text-text-muted"}`}>{d.label}</div>
            ))}
          </div>
          {/* Habit rows */}
          <div className="space-y-1">
            {habitList.map(h => (
              <div key={h.id} className="grid grid-cols-[1fr_repeat(7,28px)] gap-1 items-center">
                <div className="flex items-center gap-1.5 min-w-0">
                  <span className="text-sm">{h.icon || "🎯"}</span>
                  <span className="text-xs text-text-main truncate">{h.name}</span>
                </div>
                {last7.map(d => {
                  const done = h.logs?.some((l: any) => l.date === d.date && l.completed)
                  return (
                    <div key={d.date} className={`w-6 h-6 mx-auto rounded-md flex items-center justify-center transition-all ${done ? "scale-105" : "bg-surface-highlight"}`}
                      style={done ? { backgroundColor: (h.color || "#C9A24B") + "30", border: `1px solid ${h.color || "#C9A24B"}50` } : {}}>
                      {done && <div className="w-2 h-2 rounded-sm" style={{ backgroundColor: h.color || "#C9A24B" }} />}
                    </div>
                  )
                })}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

// ==================== TODAY OVERVIEW WIDGET ====================

export const TodayOverviewWidget = ({ tasks, trades, studySessions }: { tasks?: any[]; trades?: any[]; studySessions?: any[] }) => {
  const today = new Date().toISOString().split("T")[0]
  const totalTasks = (tasks || []).filter(t => t.dueDate && t.dueDate.startsWith(today)).length
  const doneTasks = (tasks || []).filter(t => t.dueDate && t.dueDate.startsWith(today) && t.status === "DONE").length
  const todayTrades = (trades || []).filter(t => t.date && t.date.startsWith(today)).length
  const todayStudy = (studySessions || []).filter(s => s.date && s.date.startsWith(today)).reduce((s: number, ss: any) => s + ss.duration, 0)

  const stats = [
    { label: "Tasks Done", value: `${doneTasks}/${totalTasks}`, pct: totalTasks > 0 ? (doneTasks / totalTasks) * 100 : 0, color: "#4ADE80" },
    { label: "Trades Today", value: todayTrades.toString(), pct: Math.min(100, todayTrades * 20), color: "#A78BFA" },
    { label: "Study (min)", value: todayStudy.toString(), pct: Math.min(100, (todayStudy / 120) * 100), color: "#38BDF8" },
  ]

  return (
    <div className="h-full flex flex-col">
      <div className="flex items-center justify-between mb-3">
        <span className="section-label">Today's Overview</span>
        <span className="text-[10px] text-text-muted">{new Date().toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" })}</span>
      </div>
      <div className="flex-1 space-y-3 overflow-hidden">
        {stats.map(s => (
          <div key={s.label}>
            <div className="flex justify-between text-xs mb-1">
              <span className="text-text-muted">{s.label}</span>
              <span className="font-mono font-semibold text-text-main">{s.value}</span>
            </div>
            <div className="progress-bar">
              <div className="progress-fill rounded-full transition-all duration-700" style={{ width: `${s.pct}%`, backgroundColor: s.color, boxShadow: `0 0 6px ${s.color}60` }} />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

// ==================== TRADING OVERVIEW WIDGET ====================

export const TradingOverviewWidget = ({ trades, accountBalance }: { trades?: any[]; accountBalance?: number }) => {
  const stats = useMemo(() => {
    const t = trades || []
    const totalPnl = t.reduce((s: number, tr: any) => s + (tr.pnl || 0), 0)
    const winners = t.filter((tr: any) => (tr.pnl || 0) > 0).length
    const winRate = t.length > 0 ? Math.round((winners / t.length) * 100) : 0

    // Equity curve (last 10 trades)
    let balance = 0
    const equity = t.slice(-10).map((tr: any) => {
      balance += tr.pnl || 0
      return { pnl: balance }
    })

    return { totalPnl, winRate, tradeCount: t.length, equity }
  }, [trades])

  return (
    <div className="h-full flex flex-col">
      <div className="flex items-center justify-between mb-3">
        <span className="section-label">Trading Overview</span>
        <Link href="/trading" className="text-[10px] text-gold hover:text-gold-highlight transition-colors flex items-center gap-1">Hub <ExternalLink className="h-3 w-3" /></Link>
      </div>
      <div className="grid grid-cols-3 gap-2 mb-3">
        <div className="bg-surface-highlight/50 rounded-lg p-2">
          <p className="text-[9px] text-text-muted uppercase tracking-wider mb-0.5">P&L</p>
          <p className={`text-sm font-mono font-bold ${stats.totalPnl >= 0 ? "text-green text-glow-green" : "text-red text-glow-red"}`}>
            {stats.totalPnl >= 0 ? "+" : ""}{formatCurrency(stats.totalPnl)}
          </p>
        </div>
        <div className="bg-surface-highlight/50 rounded-lg p-2">
          <p className="text-[9px] text-text-muted uppercase tracking-wider mb-0.5">Win%</p>
          <p className={`text-sm font-mono font-bold ${stats.winRate >= 50 ? "text-green" : "text-amber"}`}>{stats.winRate}%</p>
        </div>
        <div className="bg-surface-highlight/50 rounded-lg p-2">
          <p className="text-[9px] text-text-muted uppercase tracking-wider mb-0.5">Trades</p>
          <p className="text-sm font-mono font-bold text-text-main">{stats.tradeCount}</p>
        </div>
      </div>
      <div className="flex-1 min-h-0">
        {stats.equity.length > 1 ? (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={stats.equity}>
              <defs>
                <linearGradient id="tg" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={stats.totalPnl >= 0 ? "#4ADE80" : "#F87171"} stopOpacity={0.3} />
                  <stop offset="95%" stopColor={stats.totalPnl >= 0 ? "#4ADE80" : "#F87171"} stopOpacity={0} />
                </linearGradient>
              </defs>
              <Area type="monotone" dataKey="pnl" stroke={stats.totalPnl >= 0 ? "#4ADE80" : "#F87171"} strokeWidth={2} fill="url(#tg)" dot={false} />
              <Tooltip contentStyle={{ backgroundColor: "#151b3d", border: "none", borderRadius: 6, fontSize: 10 }} />
            </AreaChart>
          </ResponsiveContainer>
        ) : (
          <div className="flex items-center justify-center h-full">
            <p className="text-xs text-text-muted">Log trades to see equity curve</p>
          </div>
        )}
      </div>
    </div>
  )
}

// ==================== FINANCE OVERVIEW WIDGET ====================

export const FinanceOverviewWidget = ({ transactions }: { transactions?: any[] }) => {
  const monthTx = useMemo(() => {
    const now = new Date()
    return (transactions || []).filter(t => {
      const d = new Date(t.date)
      return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear()
    })
  }, [transactions])
  const income = monthTx.filter(t => t.type === "INCOME").reduce((s: number, t: any) => s + t.amount, 0)
  const expenses = monthTx.filter(t => t.type === "EXPENSE").reduce((s: number, t: any) => s + t.amount, 0)
  const savings = monthTx.filter(t => t.type === "SAVINGS").reduce((s: number, t: any) => s + t.amount, 0)
  const data = [
    { name: "Income", value: income, color: "#4ADE80" },
    { name: "Expenses", value: expenses, color: "#F87171" },
    { name: "Savings", value: savings, color: "#38BDF8" },
  ]

  return (
    <div className="h-full flex flex-col">
      <div className="flex items-center justify-between mb-3">
        <span className="section-label">Finance This Month</span>
        <Link href="/finance" className="text-[10px] text-gold hover:text-gold-highlight transition-colors">View all</Link>
      </div>
      <div className="grid grid-cols-3 gap-2 mb-3">
        {data.map(d => (
          <div key={d.name} className="bg-surface-highlight/50 rounded-lg p-2 border" style={{ borderColor: d.color + "30" }}>
            <p className="text-[9px] text-text-muted uppercase tracking-wider mb-0.5">{d.name}</p>
            <p className="text-xs font-mono font-semibold" style={{ color: d.color }}>{formatCurrency(d.value)}</p>
          </div>
        ))}
      </div>
      <div className="flex-1 min-h-0">
        {income + expenses + savings > 0 ? (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data}>
              <XAxis dataKey="name" stroke="#6B7280" fontSize={9} tickLine={false} axisLine={false} />
              <Tooltip contentStyle={{ backgroundColor: "#151b3d", border: "none", borderRadius: 6, fontSize: 10 }} />
              <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                {data.map((d, i) => <Cell key={i} fill={d.color} style={{ filter: `drop-shadow(0 0 4px ${d.color}60)` }} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <div className="flex items-center justify-center h-full">
            <p className="text-xs text-text-muted">No transactions this month</p>
          </div>
        )}
      </div>
    </div>
  )
}

// ==================== PROJECTS OVERVIEW WIDGET ====================

export const ProjectsOverviewWidget = ({ projects }: { projects?: any[] }) => {
  const list = (projects || []).filter((p: any) => p.status === "ACTIVE").slice(0, 4)
  return (
    <div className="h-full flex flex-col">
      <div className="flex items-center justify-between mb-3">
        <span className="section-label">Active Projects</span>
        <Link href="/projects" className="text-[10px] text-gold hover:text-gold-highlight transition-colors">View all</Link>
      </div>
      <div className="flex-1 space-y-2 overflow-hidden">
        {list.length === 0 ? (
          <div className="flex items-center justify-center h-full">
            <p className="text-xs text-text-muted">No active projects</p>
          </div>
        ) : list.map((p: any) => (
          <div key={p.id} className="flex items-center gap-2.5 p-2 rounded-lg hover:bg-surface-highlight/50 transition-colors">
            <span className="text-lg shrink-0">{p.emoji || "📁"}</span>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium text-text-main truncate">{p.name}</p>
              <div className="h-1 bg-surface-highlight rounded-full mt-1 overflow-hidden">
                <div className="h-full rounded-full bg-gold transition-all duration-500" style={{ width: `${p.progress || 0}%`, boxShadow: "0 0 4px #C9A24B60" }} />
              </div>
            </div>
            <span className="text-[10px] font-mono text-text-muted">{p.progress || 0}%</span>
          </div>
        ))}
      </div>
    </div>
  )
}

// ==================== QUICK ACTIONS WIDGET ====================

const QUICK_ACTIONS = [
  { icon: "✅", label: "New Task", href: "/tasks", color: "#4ADE80" },
  { icon: "📝", label: "New Note", href: "/notes", color: "#38BDF8" },
  { icon: "📈", label: "Log Trade", href: "/trading", color: "#A78BFA" },
  { icon: "🎯", label: "New Goal", href: "/goals", color: "#FBBF24" },
  { icon: "💰", label: "Expense", href: "/finance", color: "#F87171" },
  { icon: "📅", label: "Calendar", href: "/calendar", color: "#C9A24B" },
  { icon: "🧠", label: "Knowledge", href: "/knowledge", color: "#2DD4BF" },
  { icon: "⚙️", label: "Settings", href: "/settings", color: "#818CF8" },
]

export const QuickActionsWidget = () => (
  <div className="h-full flex flex-col">
    <span className="section-label mb-3">Quick Actions</span>
    <div className="flex-1 grid grid-cols-4 gap-2">
      {QUICK_ACTIONS.map(a => (
        <Link key={a.href} href={a.href}
          className="flex flex-col items-center justify-center gap-1 p-2 rounded-xl bg-surface-highlight/50 hover:bg-surface-highlight transition-all hover:scale-105 group">
          <span className="text-xl group-hover:scale-110 transition-transform">{a.icon}</span>
          <span className="text-[9px] text-text-muted group-hover:text-text-main transition-colors text-center leading-tight">{a.label}</span>
        </Link>
      ))}
    </div>
  </div>
)

// ==================== CALENDAR OVERVIEW WIDGET ====================

export const CalendarOverviewWidget = () => {
  const [date, setDate] = useState(new Date())
  const year = date.getFullYear()
  const month = date.getMonth()
  const firstDay = new Date(year, month, 1).getDay()
  const days = new Date(year, month + 1, 0).getDate()
  const today = new Date()
  const MONTHS = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"]

  return (
    <div className="h-full flex flex-col">
      <div className="flex items-center justify-between mb-2">
        <span className="section-label">{MONTHS[month]} {year}</span>
        <div className="flex gap-1">
          <button onClick={() => setDate(new Date(year, month - 1, 1))} className="p-1 text-text-muted hover:text-gold transition-colors"><ChevronLeft className="h-3 w-3" /></button>
          <button onClick={() => setDate(new Date(year, month + 1, 1))} className="p-1 text-text-muted hover:text-gold transition-colors"><ChevronRight className="h-3 w-3" /></button>
        </div>
      </div>
      <div className="grid grid-cols-7 gap-px mb-1">
        {["S","M","T","W","T","F","S"].map((d, i) => <div key={i} className="text-center text-[8px] text-text-muted font-semibold">{d}</div>)}
      </div>
      <div className="grid grid-cols-7 gap-px flex-1">
        {Array.from({ length: firstDay }).map((_, i) => <div key={`e${i}`} />)}
        {Array.from({ length: days }).map((_, i) => {
          const d = i + 1
          const isToday = year === today.getFullYear() && month === today.getMonth() && d === today.getDate()
          return (
            <div key={d} className={`flex items-center justify-center text-[10px] rounded-full aspect-square transition-all ${isToday ? "bg-gold text-background font-bold shadow-gold-sm" : "text-text-muted hover:bg-surface-highlight hover:text-text-main cursor-pointer"}`}>
              {d}
            </div>
          )
        })}
      </div>
      <Link href="/calendar" className="text-[10px] text-gold hover:text-gold-highlight transition-colors text-center mt-2">Open Calendar</Link>
    </div>
  )
}

// ==================== RECENT NOTES WIDGET ====================

export const RecentNotesWidget = ({ notes }: { notes?: any[] }) => {
  const list = (notes || []).slice(0, 4)
  return (
    <div className="h-full flex flex-col">
      <div className="flex items-center justify-between mb-3">
        <span className="section-label">Recent Notes</span>
        <Link href="/notes" className="text-[10px] text-gold hover:text-gold-highlight transition-colors">All notes</Link>
      </div>
      <div className="flex-1 space-y-2 overflow-hidden">
        {list.length === 0 ? (
          <div className="flex items-center justify-center h-full">
            <div className="text-center">
              <BookOpen className="h-8 w-8 text-text-muted/30 mx-auto mb-2" />
              <p className="text-xs text-text-muted">No notes yet</p>
              <Link href="/notes" className="text-xs text-gold hover:underline mt-1 block">Create note →</Link>
            </div>
          </div>
        ) : list.map((n: any) => (
          <Link key={n.id} href="/notes"
            className="block p-2.5 rounded-xl bg-surface-highlight/40 hover:bg-surface-highlight/80 transition-all group"
            style={n.color ? { backgroundColor: n.color } : {}}>
            <p className="text-xs font-medium text-text-main truncate">{n.title}</p>
            {n.content && <p className="text-[10px] text-text-muted mt-0.5 line-clamp-1">{n.content}</p>}
          </Link>
        ))}
      </div>
    </div>
  )
}

// ==================== STUDY PROGRESS WIDGET ====================

export const StudyProgressWidget = ({ subjects, studySessions }: { subjects?: any[]; studySessions?: any[] }) => {
  const list = (subjects || []).slice(0, 4)
  const totalHours = (studySessions || []).reduce((s: number, ss: any) => s + ss.duration, 0)

  return (
    <div className="h-full flex flex-col">
      <div className="flex items-center justify-between mb-3">
        <span className="section-label">Study Progress</span>
        <span className="text-[10px] text-blue bg-blue/10 border border-blue/20 px-2 py-0.5 rounded-full">{Math.round(totalHours / 60)}h total</span>
      </div>
      <div className="flex-1 space-y-2.5 overflow-hidden">
        {list.length === 0 ? (
          <div className="flex items-center justify-center h-full">
            <div className="text-center">
              <Brain className="h-8 w-8 text-text-muted/30 mx-auto mb-2" />
              <p className="text-xs text-text-muted">No subjects yet</p>
              <Link href="/study" className="text-xs text-gold hover:underline mt-1 block">Add subjects →</Link>
            </div>
          </div>
        ) : list.map((s: any) => {
          const sessions = (studySessions || []).filter((ss: any) => ss.subjectId === s.id)
          const hours = Math.round(sessions.reduce((sum: number, ss: any) => sum + ss.duration, 0) / 60 * 10) / 10
          const target = s.targetHours || 100
          const pct = Math.min(100, Math.round((hours / target) * 100))
          return (
            <div key={s.id}>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-text-main">{s.name}</span>
                <span className="font-mono text-text-muted">{hours}h / {target}h</span>
              </div>
              <div className="progress-bar">
                <div className="progress-fill transition-all duration-700" style={{ width: `${pct}%`, backgroundColor: s.color || "#38BDF8", boxShadow: `0 0 6px ${s.color || "#38BDF8"}60` }} />
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

// ==================== RECENT TRADES WIDGET ====================

export const RecentTradesWidget = ({ trades }: { trades?: any[] }) => {
  const recent = (trades || []).slice(0, 5)
  return (
    <div className="h-full flex flex-col">
      <div className="flex items-center justify-between mb-3">
        <span className="section-label">Recent Trades</span>
        <Link href="/trading" className="text-[10px] text-gold hover:text-gold-highlight transition-colors">Journal</Link>
      </div>
      <div className="flex-1 space-y-1.5 overflow-hidden">
        {recent.length === 0 ? (
          <div className="flex items-center justify-center h-full">
            <p className="text-xs text-text-muted">No trades logged yet</p>
          </div>
        ) : recent.map((t: any) => (
          <div key={t.id} className="flex items-center gap-2 p-2 rounded-lg hover:bg-surface-highlight/50 transition-colors">
            <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${t.direction === "BUY" ? "bg-green/10 text-green border border-green/20" : "bg-red/10 text-red border border-red/20"}`}>{t.direction}</span>
            <span className="text-xs font-mono font-semibold text-text-main flex-1">{t.pair}</span>
            <span className={`text-xs font-mono font-semibold ${!t.pnl ? "text-text-muted" : t.pnl >= 0 ? "text-green" : "text-red"}`}>
              {t.pnl != null ? `${t.pnl >= 0 ? "+" : ""}${formatCurrency(t.pnl)}` : "—"}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}

// ==================== SYSTEM STATUS WIDGET ====================

export const SystemStatusWidget = () => {
  const [time, setTime] = useState(new Date())
  useEffect(() => {
    const iv = setInterval(() => setTime(new Date()), 1000)
    return () => clearInterval(iv)
  }, [])

  const statuses = [
    { label: "Local Storage", status: "OK", color: "#4ADE80" },
    { label: "Data Sync", status: "Offline", color: "#FBBF24" },
    { label: "Auth", status: "Active", color: "#4ADE80" },
    { label: "Performance", status: "Optimal", color: "#4ADE80" },
  ]

  return (
    <div className="h-full flex flex-col">
      <div className="flex items-center justify-between mb-3">
        <span className="section-label">System Status</span>
        <span className="flex items-center gap-1 text-[10px] text-green"><span className="w-1.5 h-1.5 rounded-full bg-green animate-pulse inline-block" />Online</span>
      </div>
      <div className="flex-1 space-y-2 overflow-hidden">
        <div className="font-mono text-center mb-2">
          <p className="text-2xl font-bold text-text-main">{time.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</p>
          <p className="text-[10px] text-text-muted">{time.toLocaleDateString("en-IN", { weekday: "long", day: "2-digit", month: "short" })}</p>
        </div>
        {statuses.map(s => (
          <div key={s.label} className="flex items-center justify-between">
            <span className="text-[10px] text-text-muted">{s.label}</span>
            <span className="text-[10px] font-semibold" style={{ color: s.color }}>{s.status}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
