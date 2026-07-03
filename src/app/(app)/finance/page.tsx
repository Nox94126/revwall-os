"use client"

import { useState, useMemo } from "react"
import { useFinance } from "@/lib/storage-hooks"
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid
} from "recharts"
import { Plus, X, TrendingUp, TrendingDown, DollarSign, Wallet, Target, Trash2 } from "lucide-react"
import { formatCurrency } from "@/lib/utils"
import type { Transaction } from "@/lib/local-storage"

const EXPENSE_CATEGORIES = ["Food", "Transport", "Shopping", "Bills", "Entertainment", "Health", "Education", "Rent", "Insurance", "Other"]
const INCOME_CATEGORIES = ["Salary", "Freelance", "Trading", "Dividends", "Rental", "Business", "Gift", "Other"]
const SAVINGS_CATEGORIES = ["Emergency Fund", "Investment", "Retirement", "Goal", "Other"]

const CATEGORY_COLORS: Record<string, string> = {
  Food: "#4ADE80", Transport: "#38BDF8", Shopping: "#F472B6", Bills: "#FBBF24",
  Entertainment: "#A78BFA", Health: "#F87171", Education: "#2DD4BF", Rent: "#818CF8",
  Salary: "#4ADE80", Freelance: "#38BDF8", Trading: "#C9A24B", Dividends: "#A78BFA",
  Other: "#6B7280",
}

function TransactionModal({ accounts, onSave, onClose }: { accounts: any[]; onSave: (d: any) => void; onClose: () => void }) {
  const [type, setType] = useState<"INCOME" | "EXPENSE" | "SAVINGS">("EXPENSE")
  const [form, setForm] = useState({
    amount: "",
    category: "Food",
    description: "",
    date: new Date().toISOString().split("T")[0],
    accountId: accounts[0]?.id || "",
  })

  const cats = type === "INCOME" ? INCOME_CATEGORIES : type === "SAVINGS" ? SAVINGS_CATEGORIES : EXPENSE_CATEGORIES

  const handleSave = () => {
    if (!form.amount || !form.accountId) return
    onSave({ ...form, type, amount: parseFloat(form.amount), date: new Date(form.date).toISOString() })
  }

  return (
    <div className="modal-overlay animate-fade-in-scale" onClick={onClose}>
      <div className="modal-card max-w-md" onClick={e => e.stopPropagation()}>
        <div className="p-5 border-b border-border flex items-center justify-between">
          <h2 className="text-base font-semibold">Add Transaction</h2>
          <button onClick={onClose}><X className="h-4 w-4 text-text-muted" /></button>
        </div>
        <div className="p-5 space-y-4">
          {/* Type */}
          <div className="flex gap-1 bg-surface-highlight p-1 rounded-xl">
            {(["EXPENSE", "INCOME", "SAVINGS"] as const).map(t => (
              <button key={t} onClick={() => { setType(t); setForm(f => ({ ...f, category: cats[0] })) }}
                className={`flex-1 py-2 rounded-lg text-xs font-semibold uppercase tracking-wider transition-all ${type === t ? t === "INCOME" ? "bg-green text-background" : t === "EXPENSE" ? "bg-red text-white" : "bg-blue text-background" : "text-text-muted hover:text-text-main"}`}>
                {t}
              </button>
            ))}
          </div>

          <div>
            <label className="section-label block mb-1.5">Amount (₹) *</label>
            <input type="number" step="0.01" value={form.amount} onChange={e => setForm(f => ({ ...f, amount: e.target.value }))}
              className="input-premium w-full text-2xl font-mono" placeholder="0.00" autoFocus />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="section-label block mb-1.5">Category</label>
              <select value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))} className="select-premium w-full text-sm">
                {cats.map(c => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="section-label block mb-1.5">Date</label>
              <input type="date" value={form.date} onChange={e => setForm(f => ({ ...f, date: e.target.value }))} className="input-premium w-full text-sm" />
            </div>
          </div>
          <div>
            <label className="section-label block mb-1.5">Description</label>
            <input type="text" value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
              className="input-premium w-full text-sm" placeholder="Optional note..." />
          </div>
          {accounts.length > 1 && (
            <div>
              <label className="section-label block mb-1.5">Account</label>
              <select value={form.accountId} onChange={e => setForm(f => ({ ...f, accountId: e.target.value }))} className="select-premium w-full text-sm">
                {accounts.map(a => <option key={a.id} value={a.id}>{a.name}</option>)}
              </select>
            </div>
          )}
        </div>
        <div className="p-5 pt-0 flex gap-2">
          <button onClick={handleSave} className="btn-gold px-5 py-2.5 text-sm">Add Transaction</button>
          <button onClick={onClose} className="btn-ghost px-5 py-2.5 text-sm">Cancel</button>
        </div>
      </div>
    </div>
  )
}

export default function FinancePage() {
  const { accounts, transactions, createTransaction, deleteTransaction } = useFinance()
  const [modal, setModal] = useState(false)
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1)
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear())

  const monthTx = useMemo(() =>
    transactions.filter(t => {
      const d = new Date(t.date)
      return d.getMonth() + 1 === selectedMonth && d.getFullYear() === selectedYear
    }),
    [transactions, selectedMonth, selectedYear]
  )

  const income = monthTx.filter(t => t.type === "INCOME").reduce((s, t) => s + t.amount, 0)
  const expenses = monthTx.filter(t => t.type === "EXPENSE").reduce((s, t) => s + t.amount, 0)
  const savings = monthTx.filter(t => t.type === "SAVINGS").reduce((s, t) => s + t.amount, 0)
  const net = income - expenses - savings

  // Category breakdown
  const expenseByCategory = useMemo(() => {
    const map = new Map<string, number>()
    monthTx.filter(t => t.type === "EXPENSE").forEach(t => {
      map.set(t.category, (map.get(t.category) || 0) + t.amount)
    })
    return Array.from(map.entries()).map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value)
  }, [monthTx])

  // Monthly trend (last 6 months)
  const monthlyTrend = useMemo(() => {
    const data = []
    for (let i = 5; i >= 0; i--) {
      const d = new Date()
      d.setMonth(d.getMonth() - i)
      const m = d.getMonth() + 1
      const y = d.getFullYear()
      const tx = transactions.filter(t => {
        const dd = new Date(t.date)
        return dd.getMonth() + 1 === m && dd.getFullYear() === y
      })
      data.push({
        month: d.toLocaleDateString("en-IN", { month: "short" }),
        income: tx.filter(t => t.type === "INCOME").reduce((s, t) => s + t.amount, 0),
        expenses: tx.filter(t => t.type === "EXPENSE").reduce((s, t) => s + t.amount, 0),
        savings: tx.filter(t => t.type === "SAVINGS").reduce((s, t) => s + t.amount, 0),
      })
    }
    return data
  }, [transactions])

  const MONTHS = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"]

  const handleSave = (data: any) => {
    createTransaction(data)
    setModal(false)
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-display font-bold uppercase tracking-wide">Finance Hub</h1>
          <p className="text-xs text-text-muted mt-0.5">Track income, expenses and savings</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <select value={selectedMonth} onChange={e => setSelectedMonth(+e.target.value)} className="select-premium text-sm">
              {MONTHS.map((m, i) => <option key={m} value={i + 1}>{m}</option>)}
            </select>
            <select value={selectedYear} onChange={e => setSelectedYear(+e.target.value)} className="select-premium text-sm">
              {[2023, 2024, 2025, 2026].map(y => <option key={y}>{y}</option>)}
            </select>
          </div>
          <button onClick={() => setModal(true)} className="btn-gold px-4 py-2 text-sm flex items-center gap-2">
            <Plus className="h-4 w-4" /> Add
          </button>
        </div>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: "Income", value: income, icon: TrendingUp, color: "text-green", border: "border-green/20", bg: "bg-green/5" },
          { label: "Expenses", value: expenses, icon: TrendingDown, color: "text-red", border: "border-red/20", bg: "bg-red/5" },
          { label: "Savings", value: savings, icon: Wallet, color: "text-blue", border: "border-blue/20", bg: "bg-blue/5" },
          { label: "Net Balance", value: net, icon: DollarSign, color: net >= 0 ? "text-green text-glow-green" : "text-red text-glow-red", border: net >= 0 ? "border-green/20" : "border-red/20", bg: net >= 0 ? "bg-green/5" : "bg-red/5" },
        ].map(s => (
          <div key={s.label} className={`glass-card rounded-xl p-4 border ${s.border} ${s.bg}`}>
            <div className="flex items-center justify-between mb-2">
              <span className="section-label">{s.label}</span>
              <s.icon className={`h-4 w-4 ${s.color}`} />
            </div>
            <p className={`text-xl font-mono font-semibold ${s.color}`}>
              {net < 0 && s.label === "Net Balance" ? "-" : ""}{formatCurrency(Math.abs(s.value))}
            </p>
          </div>
        ))}
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Monthly trend */}
        <div className="lg:col-span-2 glass-card rounded-2xl p-5">
          <h3 className="section-label mb-4">6-Month Trend</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={monthlyTrend}>
              <CartesianGrid strokeDasharray="3 3" stroke="#293158" strokeOpacity={0.4} />
              <XAxis dataKey="month" stroke="#6B7280" fontSize={9} tickLine={false} axisLine={false} />
              <YAxis stroke="#6B7280" fontSize={9} tickLine={false} axisLine={false} tickFormatter={v => `${(v/1000).toFixed(0)}k`} />
              <Tooltip contentStyle={{ backgroundColor: "#151b3d", border: "1px solid #293158", borderRadius: 8 }} />
              <Bar dataKey="income" fill="#4ADE80" radius={[4, 4, 0, 0]} name="Income" style={{ filter: "drop-shadow(0 0 4px #4ADE8060)" }} />
              <Bar dataKey="expenses" fill="#F87171" radius={[4, 4, 0, 0]} name="Expenses" />
              <Bar dataKey="savings" fill="#38BDF8" radius={[4, 4, 0, 0]} name="Savings" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Expense breakdown */}
        <div className="glass-card rounded-2xl p-5">
          <h3 className="section-label mb-4">Expense Breakdown</h3>
          {expenseByCategory.length === 0 ? (
            <div className="flex items-center justify-center h-40 text-text-muted text-sm">No expenses this month</div>
          ) : (
            <div className="space-y-2">
              {expenseByCategory.slice(0, 6).map(c => (
                <div key={c.name}>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-text-muted">{c.name}</span>
                    <span className="text-text-main font-mono">{formatCurrency(c.value)}</span>
                  </div>
                  <div className="h-1 bg-surface-highlight rounded-full overflow-hidden">
                    <div className="h-full rounded-full transition-all duration-500"
                      style={{ width: `${expenses > 0 ? (c.value / expenses) * 100 : 0}%`, backgroundColor: CATEGORY_COLORS[c.name] || "#6B7280" }} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Recent transactions */}
      <div className="glass-card rounded-2xl overflow-hidden">
        <div className="p-5 border-b border-border flex items-center justify-between">
          <h3 className="text-sm font-semibold text-text-main">Transactions — {MONTHS[selectedMonth - 1]} {selectedYear}</h3>
          <span className="text-xs text-text-muted">{monthTx.length} entries</span>
        </div>
        <div className="divide-y divide-border/50 max-h-96 overflow-y-auto scrollbar-thin">
          {monthTx.length === 0 ? (
            <div className="p-8 text-center text-text-muted text-sm">No transactions this month</div>
          ) : (
            monthTx
              .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
              .map(t => (
                <div key={t.id} className="flex items-center gap-4 px-5 py-3 hover:bg-surface-highlight/30 group transition-colors">
                  <div className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
                    style={{ backgroundColor: (CATEGORY_COLORS[t.category] || "#6B7280") + "20" }}>
                    <span className="text-xs font-bold" style={{ color: CATEGORY_COLORS[t.category] || "#6B7280" }}>{t.category.charAt(0)}</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-text-main">{t.category}</p>
                    <p className="text-xs text-text-muted truncate">{t.description || new Date(t.date).toLocaleDateString("en-IN")}</p>
                  </div>
                  <div className="text-right">
                    <p className={`text-sm font-mono font-semibold ${t.type === "INCOME" ? "text-green" : t.type === "SAVINGS" ? "text-blue" : "text-red"}`}>
                      {t.type === "INCOME" ? "+" : t.type === "SAVINGS" ? "→" : "-"}{formatCurrency(t.amount)}
                    </p>
                    <p className="text-[10px] text-text-muted">{new Date(t.date).toLocaleDateString("en-IN", { day: "2-digit", month: "short" })}</p>
                  </div>
                  <button onClick={() => deleteTransaction(t.id)} className="opacity-0 group-hover:opacity-100 text-text-muted hover:text-red transition-all ml-2">
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))
          )}
        </div>
      </div>

      {modal && <TransactionModal accounts={accounts} onSave={handleSave} onClose={() => setModal(false)} />}
    </div>
  )
}
