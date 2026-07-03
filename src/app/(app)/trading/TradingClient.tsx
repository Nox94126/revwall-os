"use client"

import { useState, useMemo, useCallback, useRef, useEffect } from "react"
import {
  LineChart, Line, BarChart, Bar, AreaChart, Area,
  XAxis, YAxis, Tooltip, ResponsiveContainer, ReferenceLine,
  CartesianGrid, Cell
} from "recharts"
import {
  TrendingUp, TrendingDown, Plus, Filter, Download,
  BarChart3, Target, AlertTriangle, Calculator, Trash2,
  Edit2, Check, X, ChevronDown, ChevronUp, Eye,
  BookOpen, Star, Zap, Calendar, DollarSign, ArrowUpRight, ArrowDownRight
} from "lucide-react"
import { useTrading } from "@/lib/storage-hooks"
import { formatCurrency } from "@/lib/utils"
import type { Trade } from "@/lib/local-storage"

// ===================== TABS =====================
const TABS = [
  { id: "journal", label: "Journal", icon: BookOpen },
  { id: "analytics", label: "Analytics", icon: BarChart3 },
  { id: "calculator", label: "Risk Calculator", icon: Calculator },
  { id: "watchlist", label: "Watchlist", icon: Eye },
]

// ===================== RISK CALCULATOR =====================
function RiskCalculator() {
  const [accountSize, setAccountSize] = useState("100000")
  const [riskPercent, setRiskPercent] = useState("1")
  const [entryPrice, setEntryPrice] = useState("")
  const [stopLoss, setStopLoss] = useState("")
  const [targetPrice, setTargetPrice] = useState("")

  const calc = useMemo(() => {
    const acc = parseFloat(accountSize) || 0
    const risk = parseFloat(riskPercent) / 100
    const entry = parseFloat(entryPrice) || 0
    const sl = parseFloat(stopLoss) || 0
    const target = parseFloat(targetPrice) || 0

    const riskAmount = acc * risk
    const slDist = Math.abs(entry - sl)
    const positionSize = slDist > 0 ? riskAmount / slDist : 0
    const tpDist = Math.abs(target - entry)
    const rrRatio = slDist > 0 ? tpDist / slDist : 0
    const potentialProfit = positionSize * tpDist
    const potentialLoss = riskAmount

    return { riskAmount, positionSize, rrRatio, potentialProfit, potentialLoss }
  }, [accountSize, riskPercent, entryPrice, stopLoss, targetPrice])

  const inputCls = "input-premium w-full text-sm"

  return (
    <div className="glass-card rounded-2xl p-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-xl bg-amber/10 border border-amber/20 flex items-center justify-center">
          <Calculator className="h-5 w-5 text-amber" />
        </div>
        <div>
          <h2 className="text-base font-semibold text-text-main">Risk Calculator</h2>
          <p className="text-xs text-text-muted">Position size & risk management</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-4">
          <div>
            <label className="section-label block mb-1.5">Account Size (₹)</label>
            <input type="number" value={accountSize} onChange={e => setAccountSize(e.target.value)} className={inputCls} placeholder="100000" />
          </div>
          <div>
            <label className="section-label block mb-1.5">Risk Per Trade (%)</label>
            <div className="flex gap-2">
              <input type="number" step="0.1" value={riskPercent} onChange={e => setRiskPercent(e.target.value)} className={inputCls} />
              <div className="flex gap-1">
                {["0.5", "1", "2", "3"].map(v => (
                  <button key={v} onClick={() => setRiskPercent(v)}
                    className={`px-2 py-1 text-xs rounded-lg border transition-all ${riskPercent === v ? "bg-gold/20 border-gold/40 text-gold" : "border-border text-text-muted hover:text-text-main"}`}>
                    {v}%
                  </button>
                ))}
              </div>
            </div>
          </div>
          <div>
            <label className="section-label block mb-1.5">Entry Price</label>
            <input type="number" step="0.00001" value={entryPrice} onChange={e => setEntryPrice(e.target.value)} className={inputCls} placeholder="e.g. 1.08500" />
          </div>
          <div>
            <label className="section-label block mb-1.5">Stop Loss</label>
            <input type="number" step="0.00001" value={stopLoss} onChange={e => setStopLoss(e.target.value)} className={inputCls} placeholder="e.g. 1.08000" />
          </div>
          <div>
            <label className="section-label block mb-1.5">Take Profit</label>
            <input type="number" step="0.00001" value={targetPrice} onChange={e => setTargetPrice(e.target.value)} className={inputCls} placeholder="e.g. 1.09500" />
          </div>
        </div>

        <div className="space-y-3">
          <div className="glass-card rounded-xl p-4 border border-amber/20 bg-amber/5">
            <p className="section-label mb-1">Risk Amount</p>
            <p className="text-2xl font-mono text-amber text-glow-amber">{formatCurrency(calc.riskAmount)}</p>
          </div>
          <div className="glass-card rounded-xl p-4 border border-blue/20 bg-blue/5">
            <p className="section-label mb-1">Position Size (Units)</p>
            <p className="text-2xl font-mono text-blue text-glow-blue">{calc.positionSize.toFixed(2)}</p>
          </div>
          <div className="glass-card rounded-xl p-4 border border-purple/20 bg-purple/5">
            <p className="section-label mb-1">Risk:Reward Ratio</p>
            <p className={`text-2xl font-mono ${calc.rrRatio >= 2 ? "text-green text-glow-green" : calc.rrRatio >= 1 ? "text-amber text-glow-amber" : "text-red text-glow-red"}`}>
              1 : {calc.rrRatio.toFixed(2)}
            </p>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="glass-card rounded-xl p-3 border border-green/20">
              <p className="section-label mb-1">Potential Profit</p>
              <p className="text-lg font-mono text-green text-glow-green">+{formatCurrency(calc.potentialProfit)}</p>
            </div>
            <div className="glass-card rounded-xl p-3 border border-red/20">
              <p className="section-label mb-1">Max Loss</p>
              <p className="text-lg font-mono text-red text-glow-red">-{formatCurrency(calc.potentialLoss)}</p>
            </div>
          </div>
          {calc.rrRatio < 1.5 && entryPrice && stopLoss && (
            <div className="flex items-center gap-2 p-3 bg-red/10 border border-red/20 rounded-xl">
              <AlertTriangle className="h-4 w-4 text-red shrink-0" />
              <p className="text-xs text-red">Risk:Reward below 1.5 — trade carefully</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

// ===================== WATCHLIST =====================
const DEFAULT_WATCHLIST = [
  { symbol: "NIFTY 50", price: 24850.25, change: 1.24 },
  { symbol: "BANKNIFTY", price: 53210.70, change: -0.87 },
  { symbol: "EURUSD", price: 1.08542, change: 0.15 },
  { symbol: "GOLD", price: 2380.50, change: 0.62 },
  { symbol: "CRUDE OIL", price: 6542.30, change: -1.13 },
  { symbol: "BTC/USD", price: 67420.00, change: 3.21 },
]

function Watchlist() {
  const [items, setItems] = useState(DEFAULT_WATCHLIST)
  const [newSymbol, setNewSymbol] = useState("")

  useEffect(() => {
    try {
      const stored = localStorage.getItem("revwall_watchlist")
      if (stored) setItems(JSON.parse(stored))
    } catch { /* ignore */ }
  }, [])

  const persist = (next: typeof DEFAULT_WATCHLIST) => {
    setItems(next)
    localStorage.setItem("revwall_watchlist", JSON.stringify(next))
  }

  const addSymbol = () => {
    if (!newSymbol.trim()) return
    persist([...items, { symbol: newSymbol.toUpperCase(), price: 0, change: 0 }])
    setNewSymbol("")
  }

  const removeSymbol = (symbol: string) => persist(items.filter(i => i.symbol !== symbol))

  return (
    <div className="glass-card rounded-2xl p-6">
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-green/10 border border-green/20 flex items-center justify-center">
            <Eye className="h-5 w-5 text-green" />
          </div>
          <div>
            <h2 className="text-base font-semibold text-text-main">Watchlist</h2>
            <p className="text-xs text-text-muted">Track your instruments</p>
          </div>
        </div>
        <div className="flex gap-2">
          <input
            type="text"
            value={newSymbol}
            onChange={e => setNewSymbol(e.target.value)}
            onKeyDown={e => e.key === "Enter" && addSymbol()}
            placeholder="Add symbol..."
            className="input-premium text-sm w-36"
          />
          <button onClick={addSymbol} className="btn-gold px-3 py-2 text-sm">
            <Plus className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="space-y-2">
        {items.map((item) => (
          <div key={item.symbol} className="flex items-center justify-between p-3 bg-surface-highlight/50 rounded-xl hover:bg-surface-highlight transition-colors group">
            <div className="flex items-center gap-3">
              <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold ${item.change >= 0 ? "bg-green/10 text-green" : "bg-red/10 text-red"}`}>
                {item.symbol.slice(0, 2)}
              </div>
              <div>
                <p className="text-sm font-semibold text-text-main">{item.symbol}</p>
                <p className="text-xs text-text-muted font-mono">{item.price > 0 ? item.price.toFixed(item.price > 100 ? 2 : 5) : "—"}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className={`flex items-center gap-1 text-sm font-mono font-semibold ${item.change >= 0 ? "text-green text-glow-green" : "text-red text-glow-red"}`}>
                {item.change >= 0 ? <ArrowUpRight className="h-3.5 w-3.5" /> : <ArrowDownRight className="h-3.5 w-3.5" />}
                {item.change >= 0 ? "+" : ""}{item.change.toFixed(2)}%
              </div>
              <button onClick={() => removeSymbol(item.symbol)} className="opacity-0 group-hover:opacity-100 text-text-muted hover:text-red transition-all">
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

// ===================== ANALYTICS PANEL =====================
function TradingAnalytics({ trades }: { trades: Trade[] }) {
  const stats = useMemo(() => {
    if (!trades.length) return null
    const winners = trades.filter(t => (t.pnl || 0) > 0)
    const losers = trades.filter(t => (t.pnl || 0) < 0)
    const winRate = Math.round((winners.length / trades.length) * 100)
    const totalPnl = trades.reduce((s, t) => s + (t.pnl || 0), 0)
    const avgWin = winners.length > 0 ? winners.reduce((s, t) => s + (t.pnl || 0), 0) / winners.length : 0
    const avgLoss = losers.length > 0 ? losers.reduce((s, t) => s + (t.pnl || 0), 0) / losers.length : 0
    const rrRatio = Math.abs(avgLoss) > 0 ? Math.abs(avgWin / avgLoss) : 0
    const profitFactor = Math.abs(losers.reduce((s, t) => s + (t.pnl || 0), 0)) > 0
      ? winners.reduce((s, t) => s + (t.pnl || 0), 0) / Math.abs(losers.reduce((s, t) => s + (t.pnl || 0), 0))
      : 0

    // Max drawdown
    let peak = 0, maxDrawdown = 0, running = 0
    trades.forEach(t => {
      running += t.pnl || 0
      if (running > peak) peak = running
      const dd = peak - running
      if (dd > maxDrawdown) maxDrawdown = dd
    })

    // Daily P&L chart
    const dailyMap = new Map<string, number>()
    trades.forEach(t => {
      const day = new Date(t.date).toISOString().split("T")[0]
      dailyMap.set(day, (dailyMap.get(day) || 0) + (t.pnl || 0))
    })
    const dailyData = Array.from(dailyMap.entries())
      .sort((a, b) => a[0].localeCompare(b[0]))
      .map(([date, pnl]) => ({ date: date.slice(5), pnl }))

    // Equity curve
    let balance = 0
    const equityData = trades
      .slice()
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
      .map(t => {
        balance += t.pnl || 0
        return { date: new Date(t.date).toISOString().split("T")[0].slice(5), balance }
      })

    // Pair distribution
    const pairMap = new Map<string, { count: number; pnl: number }>()
    trades.forEach(t => {
      const existing = pairMap.get(t.pair) || { count: 0, pnl: 0 }
      pairMap.set(t.pair, { count: existing.count + 1, pnl: existing.pnl + (t.pnl || 0) })
    })
    const pairData = Array.from(pairMap.entries())
      .map(([pair, d]) => ({ pair, ...d }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 6)

    return { winRate, totalPnl, avgWin, avgLoss, rrRatio, profitFactor, maxDrawdown, dailyData, equityData, pairData, winnersCount: winners.length, losersCount: losers.length }
  }, [trades])

  if (!stats) return (
    <div className="glass-card rounded-2xl p-12 text-center">
      <BarChart3 className="h-12 w-12 text-text-muted/30 mx-auto mb-4" />
      <h3 className="text-text-muted font-display text-lg">No trades yet</h3>
      <p className="text-text-dim text-sm mt-1">Log your first trade to see analytics</p>
    </div>
  )

  const statCards = [
    { label: "Win Rate", value: `${stats.winRate}%`, color: stats.winRate >= 50 ? "text-green text-glow-green" : "text-red text-glow-red", border: stats.winRate >= 50 ? "border-green/20" : "border-red/20" },
    { label: "Total P&L", value: formatCurrency(stats.totalPnl), color: stats.totalPnl >= 0 ? "text-green text-glow-green" : "text-red text-glow-red", border: stats.totalPnl >= 0 ? "border-green/20" : "border-red/20" },
    { label: "Profit Factor", value: stats.profitFactor.toFixed(2), color: stats.profitFactor >= 1.5 ? "text-green" : "text-amber", border: "border-amber/20" },
    { label: "Avg R:R", value: `1:${stats.rrRatio.toFixed(2)}`, color: stats.rrRatio >= 1.5 ? "text-green" : "text-amber", border: "border-purple/20" },
    { label: "Max Drawdown", value: formatCurrency(stats.maxDrawdown), color: "text-red", border: "border-red/20" },
    { label: "Avg Win", value: formatCurrency(stats.avgWin), color: "text-green", border: "border-green/20" },
    { label: "Avg Loss", value: formatCurrency(Math.abs(stats.avgLoss)), color: "text-red", border: "border-red/20" },
    { label: "Winners / Losers", value: `${stats.winnersCount} / ${stats.losersCount}`, color: "text-blue", border: "border-blue/20" },
  ]

  return (
    <div className="space-y-6">
      {/* Stat cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {statCards.map(s => (
          <div key={s.label} className={`glass-card rounded-xl p-4 border ${s.border}`}>
            <p className="section-label mb-1">{s.label}</p>
            <p className={`text-xl font-mono font-semibold ${s.color}`}>{s.value}</p>
          </div>
        ))}
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Equity Curve */}
        <div className="glass-card rounded-2xl p-5">
          <h3 className="section-label mb-4">Equity Curve</h3>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={stats.equityData}>
              <defs>
                <linearGradient id="equityGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#A78BFA" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#A78BFA" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#293158" strokeOpacity={0.5} />
              <XAxis dataKey="date" stroke="#6B7280" fontSize={9} tickLine={false} axisLine={false} />
              <YAxis stroke="#6B7280" fontSize={9} tickLine={false} axisLine={false} tickFormatter={v => `₹${(v / 1000).toFixed(0)}k`} />
              <Tooltip contentStyle={{ backgroundColor: "#151b3d", border: "1px solid #293158", borderRadius: 8 }} itemStyle={{ color: "#fff", fontSize: 11 }} />
              <ReferenceLine y={0} stroke="#293158" />
              <Area type="monotone" dataKey="balance" stroke="#A78BFA" strokeWidth={2} fill="url(#equityGrad)" dot={false} style={{ filter: "drop-shadow(0 0 6px #A78BFA)" }} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Daily P&L */}
        <div className="glass-card rounded-2xl p-5">
          <h3 className="section-label mb-4">Daily P&L</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={stats.dailyData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#293158" strokeOpacity={0.5} />
              <XAxis dataKey="date" stroke="#6B7280" fontSize={9} tickLine={false} axisLine={false} />
              <YAxis stroke="#6B7280" fontSize={9} tickLine={false} axisLine={false} />
              <Tooltip contentStyle={{ backgroundColor: "#151b3d", border: "1px solid #293158", borderRadius: 8 }} />
              <ReferenceLine y={0} stroke="#293158" />
              <Bar dataKey="pnl" radius={[4, 4, 0, 0]}>
                {stats.dailyData.map((entry, i) => (
                  <Cell key={i} fill={entry.pnl >= 0 ? "#4ADE80" : "#F87171"} style={{ filter: `drop-shadow(0 0 4px ${entry.pnl >= 0 ? "#4ADE80" : "#F87171"})` }} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Pair breakdown */}
      {stats.pairData.length > 0 && (
        <div className="glass-card rounded-2xl p-5">
          <h3 className="section-label mb-4">Performance by Instrument</h3>
          <div className="overflow-x-auto">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Instrument</th>
                  <th>Trades</th>
                  <th>Total P&L</th>
                  <th>Avg P&L</th>
                </tr>
              </thead>
              <tbody>
                {stats.pairData.map(p => (
                  <tr key={p.pair}>
                    <td className="font-mono font-semibold text-text-main">{p.pair}</td>
                    <td className="text-text-muted">{p.count}</td>
                    <td className={`font-mono ${p.pnl >= 0 ? "text-green" : "text-red"}`}>{p.pnl >= 0 ? "+" : ""}{formatCurrency(p.pnl)}</td>
                    <td className={`font-mono text-sm ${(p.pnl / p.count) >= 0 ? "text-green" : "text-red"}`}>{formatCurrency(p.pnl / p.count)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}

// ===================== TRADE LOG TABLE =====================
function TradeJournal({ accounts }: { accounts: any[] }) {
  const { createTrade, updateTrade, deleteTrade } = useTrading()
  const [activeAccountId, setActiveAccountId] = useState(accounts[0]?.id || "")
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [filterPair, setFilterPair] = useState("")
  const [filterDir, setFilterDir] = useState("")
  const [sortKey, setSortKey] = useState<"date" | "pnl">("date")
  const [sortAsc, setSortAsc] = useState(false)

  const activeAccount = accounts.find(a => a.id === activeAccountId) || accounts[0]

  const filteredTrades = useMemo(() => {
    const allTrades: Trade[] = activeAccount?.trades || []
    let t = allTrades
    if (filterPair) t = t.filter(tr => tr.pair.toLowerCase().includes(filterPair.toLowerCase()))
    if (filterDir) t = t.filter(tr => tr.direction === filterDir)
    t = [...t].sort((a, b) => {
      const valA = sortKey === "date" ? new Date(a.date).getTime() : (a.pnl || 0)
      const valB = sortKey === "date" ? new Date(b.date).getTime() : (b.pnl || 0)
      return sortAsc ? valA - valB : valB - valA
    })
    return t
  }, [activeAccount, filterPair, filterDir, sortKey, sortAsc])

  const toggleSort = (key: "date" | "pnl") => {
    if (sortKey === key) setSortAsc(!sortAsc)
    else { setSortKey(key); setSortAsc(false) }
  }

  const totalPnl = filteredTrades.reduce((s, t) => s + (t.pnl || 0), 0)
  const winCount = filteredTrades.filter(t => (t.pnl || 0) > 0).length
  const winRate = filteredTrades.length > 0 ? Math.round((winCount / filteredTrades.length) * 100) : 0

  const inputCls = "input-premium text-sm"

  const TradeForm = ({ trade, onClose }: { trade?: Trade; onClose: () => void }) => {
    const [form, setForm] = useState({
      pair: trade?.pair || "",
      direction: trade?.direction || "BUY",
      size: trade?.size?.toString() || "",
      entry: trade?.entry?.toString() || "",
      exit: trade?.exit?.toString() || "",
      pnl: trade?.pnl?.toString() || "",
      notes: trade?.notes || "",
      tags: trade?.tags?.join(", ") || "",
      date: trade?.date ? new Date(trade.date).toISOString().split("T")[0] : new Date().toISOString().split("T")[0],
    })
    const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => setForm(f => ({ ...f, [k]: e.target.value }))

    const handleSubmit = () => {
      const payload = {
        accountId: activeAccountId,
        pair: form.pair.toUpperCase(),
        direction: form.direction as "BUY" | "SELL",
        size: parseFloat(form.size) || 0,
        entry: parseFloat(form.entry) || 0,
        exit: form.exit ? parseFloat(form.exit) : undefined,
        pnl: form.pnl ? parseFloat(form.pnl) : undefined,
        notes: form.notes || undefined,
        tags: form.tags ? form.tags.split(",").map(t => t.trim()).filter(Boolean) : [],
        date: new Date(form.date).toISOString(),
      }
      if (trade) updateTrade(trade.id, payload)
      else createTrade(payload)
      onClose()
    }

    return (
      <div className="glass-card rounded-2xl p-5 border border-gold/20 animate-fade-in mb-4">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-semibold text-text-main">{trade ? "Edit Trade" : "Log New Trade"}</h3>
          <button onClick={onClose} className="text-text-muted hover:text-text-main"><X className="h-4 w-4" /></button>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <div className="col-span-2 md:col-span-1">
            <label className="section-label block mb-1">Pair *</label>
            <input type="text" value={form.pair} onChange={set("pair")} placeholder="EURUSD" className={inputCls} />
          </div>
          <div>
            <label className="section-label block mb-1">Direction *</label>
            <select value={form.direction} onChange={set("direction")} className="select-premium w-full text-sm">
              <option value="BUY">Long / Buy</option>
              <option value="SELL">Short / Sell</option>
            </select>
          </div>
          <div>
            <label className="section-label block mb-1">Date *</label>
            <input type="date" value={form.date} onChange={set("date")} className={inputCls} />
          </div>
          <div>
            <label className="section-label block mb-1">Size (Lots) *</label>
            <input type="number" step="0.01" value={form.size} onChange={set("size")} placeholder="0.10" className={inputCls} />
          </div>
          <div>
            <label className="section-label block mb-1">Entry Price *</label>
            <input type="number" step="0.00001" value={form.entry} onChange={set("entry")} placeholder="1.08500" className={inputCls} />
          </div>
          <div>
            <label className="section-label block mb-1">Exit Price</label>
            <input type="number" step="0.00001" value={form.exit} onChange={set("exit")} placeholder="1.09000" className={inputCls} />
          </div>
          <div>
            <label className="section-label block mb-1">P&L (₹)</label>
            <input type="number" step="0.01" value={form.pnl} onChange={set("pnl")} placeholder="500.00" className={inputCls} />
          </div>
          <div className="col-span-2">
            <label className="section-label block mb-1">Tags (comma separated)</label>
            <input type="text" value={form.tags} onChange={set("tags")} placeholder="breakout, trend, news" className={inputCls} />
          </div>
          <div className="col-span-2">
            <label className="section-label block mb-1">Notes</label>
            <textarea value={form.notes} onChange={set("notes")} placeholder="Trade reasoning, lessons learned..." rows={2}
              className="input-premium w-full text-sm resize-none" />
          </div>
        </div>
        <div className="flex gap-2 mt-4">
          <button onClick={handleSubmit} className="btn-gold px-4 py-2 text-sm">
            {trade ? "Save Changes" : "Log Trade"}
          </button>
          <button onClick={onClose} className="btn-ghost px-4 py-2 text-sm">Cancel</button>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-5">
      {/* Account tabs */}
      <div className="flex items-center gap-2 flex-wrap">
        {accounts.map(acc => (
          <button key={acc.id} onClick={() => setActiveAccountId(acc.id)}
            className={`px-4 py-2 rounded-xl text-xs font-semibold uppercase tracking-wider transition-all ${acc.id === activeAccountId ? "bg-gold/20 border border-gold/40 text-gold shadow-gold-sm" : "border border-border text-text-muted hover:text-text-main hover:border-border-highlight"}`}>
            {acc.name}
            {acc.broker && <span className="ml-1 opacity-60 normal-case">({acc.broker})</span>}
          </button>
        ))}
      </div>

      {/* Summary row */}
      <div className="grid grid-cols-3 gap-3">
        <div className="glass-card rounded-xl p-3 border border-gold/15">
          <p className="section-label mb-1">Account Balance</p>
          <p className="text-xl font-mono text-text-main">{formatCurrency((activeAccount?.balance || 0) + totalPnl)}</p>
        </div>
        <div className={`glass-card rounded-xl p-3 ${totalPnl >= 0 ? "border-green/20" : "border-red/20"}`}>
          <p className="section-label mb-1">Total P&L</p>
          <p className={`text-xl font-mono ${totalPnl >= 0 ? "text-green text-glow-green" : "text-red text-glow-red"}`}>
            {totalPnl >= 0 ? "+" : ""}{formatCurrency(totalPnl)}
          </p>
        </div>
        <div className="glass-card rounded-xl p-3 border border-blue/20">
          <p className="section-label mb-1">Win Rate</p>
          <p className={`text-xl font-mono ${winRate >= 50 ? "text-green" : "text-amber"}`}>{winRate}% ({winCount}/{filteredTrades.length})</p>
        </div>
      </div>

      {/* Form */}
      {showForm && !editingId && <TradeForm onClose={() => setShowForm(false)} />}
      {editingId && (
        <TradeForm
          trade={filteredTrades.find(t => t.id === editingId)}
          onClose={() => setEditingId(null)}
        />
      )}

      {/* Filters + Add */}
      <div className="flex items-center gap-3 flex-wrap">
        <input type="text" placeholder="Filter pair..." value={filterPair} onChange={e => setFilterPair(e.target.value)} className="input-premium text-sm w-36" />
        <select value={filterDir} onChange={e => setFilterDir(e.target.value)} className="select-premium text-sm">
          <option value="">All Directions</option>
          <option value="BUY">Long</option>
          <option value="SELL">Short</option>
        </select>
        <div className="ml-auto flex gap-2">
          <button onClick={() => setShowForm(!showForm)} className="btn-gold px-4 py-2 text-sm flex items-center gap-2">
            <Plus className="h-4 w-4" /> Log Trade
          </button>
        </div>
      </div>

      {/* Trade table */}
      <div className="glass-card rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="data-table">
            <thead>
              <tr>
                <th onClick={() => toggleSort("date")} className="cursor-pointer hover:text-gold transition-colors">
                  Date {sortKey === "date" && (sortAsc ? <ChevronUp className="inline h-3 w-3" /> : <ChevronDown className="inline h-3 w-3" />)}
                </th>
                <th>Pair</th>
                <th>Direction</th>
                <th>Size</th>
                <th>Entry</th>
                <th>Exit</th>
                <th onClick={() => toggleSort("pnl")} className="cursor-pointer hover:text-gold transition-colors">
                  P&L {sortKey === "pnl" && (sortAsc ? <ChevronUp className="inline h-3 w-3" /> : <ChevronDown className="inline h-3 w-3" />)}
                </th>
                <th>Tags</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredTrades.map(trade => (
                <tr key={trade.id} className={`${(trade.pnl || 0) > 0 ? "hover:bg-green/3" : (trade.pnl || 0) < 0 ? "hover:bg-red/3" : ""}`}>
                  <td className="font-mono text-sm">{new Date(trade.date).toLocaleDateString("en-IN", { day: "2-digit", month: "short" })}</td>
                  <td className="font-semibold text-text-main">{trade.pair}</td>
                  <td>
                    <span className={`inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full ${trade.direction === "BUY" ? "bg-green/10 text-green border border-green/20" : "bg-red/10 text-red border border-red/20"}`}>
                      {trade.direction === "BUY" ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
                      {trade.direction}
                    </span>
                  </td>
                  <td className="font-mono text-sm">{trade.size}</td>
                  <td className="font-mono text-sm">{trade.entry}</td>
                  <td className="font-mono text-sm text-text-muted">{trade.exit || "—"}</td>
                  <td className={`font-mono font-semibold ${!trade.pnl ? "text-text-muted" : (trade.pnl >= 0 ? "text-green text-glow-green" : "text-red text-glow-red")}`}>
                    {trade.pnl != null ? `${trade.pnl >= 0 ? "+" : ""}${formatCurrency(trade.pnl)}` : "—"}
                  </td>
                  <td>
                    <div className="flex gap-1 flex-wrap">
                      {(trade.tags || []).map((tag, i) => (
                        <span key={i} className="text-[9px] bg-surface-highlight px-1.5 py-0.5 rounded text-text-muted uppercase tracking-wider">{tag}</span>
                      ))}
                    </div>
                  </td>
                  <td>
                    <div className="flex items-center gap-1">
                      <button onClick={() => setEditingId(editingId === trade.id ? null : trade.id)} className="p-1.5 text-text-muted hover:text-gold transition-colors rounded-md hover:bg-surface-highlight">
                        <Edit2 className="h-3.5 w-3.5" />
                      </button>
                      <button onClick={() => deleteTrade(trade.id)} className="p-1.5 text-text-muted hover:text-red transition-colors rounded-md hover:bg-red/10">
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filteredTrades.length === 0 && (
            <div className="p-12 text-center">
              <BookOpen className="h-10 w-10 text-text-muted/30 mx-auto mb-3" />
              <p className="text-text-muted">No trades logged yet. Start your trading journal!</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

// ===================== MAIN COMPONENT =====================
export default function TradingHubClient() {
  const { accounts, trades } = useTrading()
  const [activeTab, setActiveTab] = useState("journal")

  const allTrades = useMemo(() => accounts.flatMap(a => a.trades || []), [accounts])

  return (
    <div className="w-full max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-display font-bold text-text-main uppercase tracking-wide">Trading Hub</h1>
          <p className="text-xs text-text-muted mt-0.5">Professional trading workspace</p>
        </div>
        <div className="flex items-center gap-2">
          <div className={`flex items-center gap-1.5 text-sm font-mono font-semibold px-3 py-1.5 rounded-lg border ${allTrades.reduce((s, t) => s + (t.pnl || 0), 0) >= 0 ? "bg-green/10 border-green/20 text-green" : "bg-red/10 border-red/20 text-red"}`}>
            {allTrades.reduce((s, t) => s + (t.pnl || 0), 0) >= 0 ? <TrendingUp className="h-4 w-4" /> : <TrendingDown className="h-4 w-4" />}
            {formatCurrency(Math.abs(allTrades.reduce((s, t) => s + (t.pnl || 0), 0)))}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-surface-highlight/50 p-1 rounded-xl w-fit border border-border">
        {TABS.map(tab => (
          <button key={tab.id} onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${activeTab === tab.id ? "bg-background border border-border text-text-main shadow-sm" : "text-text-muted hover:text-text-main"}`}>
            <tab.icon className="h-4 w-4" />
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab content */}
      <div className="animate-fade-in">
        {activeTab === "journal" && <TradeJournal accounts={accounts} />}
        {activeTab === "analytics" && <TradingAnalytics trades={allTrades} />}
        {activeTab === "calculator" && <RiskCalculator />}
        {activeTab === "watchlist" && <Watchlist />}
      </div>
    </div>
  )
}
