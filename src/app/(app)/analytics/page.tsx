"use client"

import { useState, useMemo } from "react"
import { useAnalytics, useHabits, useTasks, useTrading, useFinance, useStudy, useGoals } from "@/lib/storage-hooks"
import {
  AreaChart, Area, BarChart, Bar, LineChart, Line, RadarChart, Radar, PolarGrid,
  PolarAngleAxis, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Cell, ReferenceLine
} from "recharts"
import { BarChart3, TrendingUp, Flame, Target, Activity, Brain, DollarSign, Zap, Award } from "lucide-react"
import { formatCurrency } from "@/lib/utils"

export default function AnalyticsPage() {
  const { lifeScore, streakDays } = useAnalytics()
  const { habits } = useHabits()
  const { tasks } = useTasks()
  const { trades } = useTrading()
  const { transactions } = useFinance()
  const { subjects, sessions } = useStudy()
  const { goals } = useGoals()

  // ---- Habit heatmap (last 30 days) ----
  const last30 = useMemo(() =>
    Array.from({ length: 30 }, (_, i) => {
      const d = new Date(); d.setDate(d.getDate() - (29 - i))
      return d.toISOString().split("T")[0]
    }), []
  )

  const habitActivity = useMemo(() => last30.map(date => {
    const completed = habits.filter(h => h.logs?.some((l: any) => l.date === date && l.completed)).length
    const total = habits.length
    return { date, completed, total, pct: total > 0 ? completed / total : 0 }
  }), [habits, last30])

  // ---- Task completion (last 7 days) ----
  const taskChart = useMemo(() =>
    Array.from({ length: 7 }, (_, i) => {
      const d = new Date(); d.setDate(d.getDate() - (6 - i))
      const day = d.toISOString().split("T")[0]
      const done = tasks.filter(t => t.updatedAt?.startsWith(day) && t.status === "DONE").length
      return { day: ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"][d.getDay()], done }
    }), [tasks]
  )

  // ---- Finance chart (last 6 months) ----
  const financeChart = useMemo(() => {
    const data = []
    for (let i = 5; i >= 0; i--) {
      const d = new Date(); d.setMonth(d.getMonth() - i)
      const m = d.getMonth(); const y = d.getFullYear()
      const tx = transactions.filter(t => { const dd = new Date(t.date); return dd.getMonth() === m && dd.getFullYear() === y })
      data.push({
        month: d.toLocaleDateString("en-IN", { month: "short" }),
        income: tx.filter(t => t.type === "INCOME").reduce((s, t) => s + t.amount, 0),
        expenses: tx.filter(t => t.type === "EXPENSE").reduce((s, t) => s + t.amount, 0),
      })
    }
    return data
  }, [transactions])

  // ---- Trade P&L (last 20 trades) ----
  const tradePnl = useMemo(() => {
    let running = 0
    return trades.slice(-20).map(t => {
      running += t.pnl || 0
      return { pnl: running, trade: t.pair }
    })
  }, [trades])

  // ---- Life Score Radar ----
  const radarData = useMemo(() => {
    const habitScore = habits.length > 0 ? Math.min(100, habitActivity.filter(d => d.pct > 0).length / 30 * 100) : 0
    const taskScore = tasks.length > 0 ? Math.min(100, tasks.filter(t => t.status === "DONE").length / tasks.length * 100) : 0
    const tradeScore = trades.length > 0 ? Math.min(100, trades.filter(t => (t.pnl || 0) > 0).length / trades.length * 100) : 0
    const finScore = transactions.filter(t => t.type === "SAVINGS").length > 0 ? 70 : 40
    const goalScore = goals.length > 0 ? Math.min(100, goals.reduce((s, g) => s + g.progress, 0) / goals.length) : 0

    return [
      { subject: "Habits", A: Math.round(habitScore) },
      { subject: "Tasks", A: Math.round(taskScore) },
      { subject: "Trading", A: Math.round(tradeScore) },
      { subject: "Finance", A: Math.round(finScore) },
      { subject: "Goals", A: Math.round(goalScore) },
      { subject: "Study", A: sessions.length > 0 ? Math.min(100, sessions.reduce((s, ss) => s + ss.duration, 0) / 60) : 0 },
    ]
  }, [habits, tasks, trades, transactions, goals, sessions, habitActivity])

  const StatCard = ({ label, value, sub, icon: Icon, color, border }: any) => (
    <div className={`glass-card rounded-xl p-4 border ${border}`}>
      <div className="flex items-center justify-between mb-3">
        <span className="section-label">{label}</span>
        <div className={`w-8 h-8 rounded-lg flex items-center justify-center`} style={{ backgroundColor: color + "20" }}>
          <Icon className="h-4 w-4" style={{ color }} />
        </div>
      </div>
      <p className="text-2xl font-mono font-bold text-text-main">{value}</p>
      {sub && <p className="text-xs text-text-muted mt-1">{sub}</p>}
    </div>
  )

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-display font-bold uppercase tracking-wide">Life Analytics</h1>
        <p className="text-xs text-text-muted mt-0.5">Your complete performance dashboard</p>
      </div>

      {/* Top stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard label="Life Score" value={`${lifeScore}/100`} sub="Based on habits, tasks & trading" icon={Zap} color="#C9A24B" border="border-gold/20" />
        <StatCard label="Current Streak" value={`${streakDays} days`} sub="Consecutive habit days" icon={Flame} color="#FBBF24" border="border-amber/20" />
        <StatCard label="Tasks Done" value={tasks.filter(t => t.status === "DONE").length} sub={`of ${tasks.length} total`} icon={Activity} color="#4ADE80" border="border-green/20" />
        <StatCard label="Goals Progress" value={`${goals.length > 0 ? Math.round(goals.reduce((s, g) => s + g.progress, 0) / goals.length) : 0}%`} sub={`${goals.length} goals tracked`} icon={Target} color="#A78BFA" border="border-purple/20" />
      </div>

      {/* Charts row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Life Score Radar */}
        <div className="glass-card rounded-2xl p-5">
          <h3 className="section-label mb-4">Life Balance Radar</h3>
          <ResponsiveContainer width="100%" height={220}>
            <RadarChart data={radarData}>
              <PolarGrid stroke="#293158" />
              <PolarAngleAxis dataKey="subject" tick={{ fill: "#9ca3af", fontSize: 10 }} />
              <Radar name="Score" dataKey="A" stroke="#C9A24B" fill="#C9A24B" fillOpacity={0.2} strokeWidth={2} style={{ filter: "drop-shadow(0 0 6px #C9A24B40)" }} />
              <Tooltip contentStyle={{ backgroundColor: "#151b3d", border: "none", borderRadius: 8, fontSize: 11 }} />
            </RadarChart>
          </ResponsiveContainer>
        </div>

        {/* Habit activity heatmap */}
        <div className="lg:col-span-2 glass-card rounded-2xl p-5">
          <h3 className="section-label mb-4">Habit Activity — Last 30 Days</h3>
          <div className="grid grid-cols-10 gap-1.5 mb-3">
            {habitActivity.map((d, i) => (
              <div key={i} title={`${d.date}: ${d.completed}/${d.total} habits`}
                className="aspect-square rounded-md transition-all hover:scale-110 cursor-default"
                style={{
                  backgroundColor: d.pct === 0 ? "#1e254a" : d.pct < 0.5 ? "#A78BFA40" : d.pct < 1 ? "#A78BFA80" : "#A78BFA",
                  boxShadow: d.pct > 0 ? `0 0 ${d.pct * 8}px #A78BFA60` : "none"
                }} />
            ))}
          </div>
          <div className="flex items-center gap-2 text-[10px] text-text-muted">
            <span>Less</span>
            {[0.1, 0.4, 0.7, 1].map((o, i) => (
              <div key={i} className="w-4 h-4 rounded" style={{ backgroundColor: `rgba(167,139,250,${o})` }} />
            ))}
            <span>More</span>
          </div>
        </div>
      </div>

      {/* Charts row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Task completion */}
        <div className="glass-card rounded-2xl p-5">
          <h3 className="section-label mb-4">Task Completions — Last 7 Days</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={taskChart}>
              <CartesianGrid strokeDasharray="3 3" stroke="#293158" strokeOpacity={0.4} />
              <XAxis dataKey="day" stroke="#6B7280" fontSize={10} tickLine={false} axisLine={false} />
              <YAxis stroke="#6B7280" fontSize={10} tickLine={false} axisLine={false} />
              <Tooltip contentStyle={{ backgroundColor: "#151b3d", border: "none", borderRadius: 8, fontSize: 11 }} />
              <Bar dataKey="done" fill="#4ADE80" radius={[4, 4, 0, 0]} name="Tasks Done"
                style={{ filter: "drop-shadow(0 0 4px #4ADE8060)" }} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Trading equity */}
        <div className="glass-card rounded-2xl p-5">
          <h3 className="section-label mb-4">Trading Equity Curve</h3>
          {tradePnl.length > 1 ? (
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={tradePnl}>
                <defs>
                  <linearGradient id="ag" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#A78BFA" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#A78BFA" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#293158" strokeOpacity={0.4} />
                <XAxis dataKey="trade" stroke="#6B7280" fontSize={9} tickLine={false} axisLine={false} />
                <YAxis stroke="#6B7280" fontSize={9} tickLine={false} axisLine={false} />
                <ReferenceLine y={0} stroke="#293158" />
                <Tooltip contentStyle={{ backgroundColor: "#151b3d", border: "none", borderRadius: 8, fontSize: 11 }} formatter={(v: any) => formatCurrency(v)} />
                <Area type="monotone" dataKey="pnl" stroke="#A78BFA" strokeWidth={2} fill="url(#ag)" dot={false} style={{ filter: "drop-shadow(0 0 4px #A78BFA60)" }} />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-48 text-text-muted text-sm">Log trades to see equity curve</div>
          )}
        </div>
      </div>

      {/* Finance trend */}
      <div className="glass-card rounded-2xl p-5">
        <h3 className="section-label mb-4">Income vs Expenses — Last 6 Months</h3>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={financeChart}>
            <CartesianGrid strokeDasharray="3 3" stroke="#293158" strokeOpacity={0.4} />
            <XAxis dataKey="month" stroke="#6B7280" fontSize={10} tickLine={false} axisLine={false} />
            <YAxis stroke="#6B7280" fontSize={10} tickLine={false} axisLine={false} tickFormatter={v => `${(v / 1000).toFixed(0)}k`} />
            <Tooltip contentStyle={{ backgroundColor: "#151b3d", border: "none", borderRadius: 8, fontSize: 11 }} formatter={(v: any) => formatCurrency(v)} />
            <Bar dataKey="income" fill="#4ADE80" radius={[4, 4, 0, 0]} name="Income" style={{ filter: "drop-shadow(0 0 4px #4ADE8060)" }} />
            <Bar dataKey="expenses" fill="#F87171" radius={[4, 4, 0, 0]} name="Expenses" />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
