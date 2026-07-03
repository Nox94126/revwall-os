"use client"

import { useState, useMemo } from "react"
import { createTransaction, setBudget, deleteTransaction } from "@/app/actions/finance-actions"
import { formatCurrency } from "@/lib/utils"

export default function FinanceClient({
  accounts,
  transactions,
  budgets,
}: {
  accounts: any[]
  transactions: any[]
  budgets: any[]
}) {
  const [activeAccountId, setActiveAccountId] = useState(accounts[0].id)
  const activeAccount = accounts.find((a) => a.id === activeAccountId)!
  const activeAccountTransactions = transactions.filter(
    (t) => t.accountId === activeAccountId
  )

  // Current month and year for budget
  const now = new Date()
  const currentMonth = now.getMonth() + 1
  const currentYear = now.getFullYear()

  // Filter transactions for current month (active account)
  const currentMonthTransactions = activeAccountTransactions.filter((t) => {
    const tDate = new Date(t.date)
    return (
      tDate.getMonth() + 1 === currentMonth &&
      tDate.getFullYear() === currentYear
    )
  })

  // Calculate current month's stats
  const income = currentMonthTransactions.filter((t) => t.type === "INCOME").reduce((sum, t) => sum + t.amount, 0)
  const expenses = currentMonthTransactions.filter((t) => t.type === "EXPENSE").reduce((sum, t) => sum + t.amount, 0)
  const savings = currentMonthTransactions.filter((t) => t.type === "SAVINGS").reduce((sum, t) => sum + t.amount, 0)
  const net = income - expenses - savings
  const totalSavedThisMonth = savings + (income > expenses ? income - expenses : 0)

  // Get current budget
  const currentBudget = budgets.find(
    (b) =>
      b.accountId === activeAccountId &&
      b.month === currentMonth &&
      b.year === currentYear
  )

  // Weekly breakdown for current month
  const weeklyBreakdown = useMemo(() => {
    // Get all weeks in current month
    const weeks: {
      week: number
      income: number
      expenses: number
      savings: number
    }[] = []

    const startOfMonth = new Date(currentYear, currentMonth - 1, 1)
    const endOfMonth = new Date(currentYear, currentMonth, 0)
    let currentStart = new Date(startOfMonth)
    let weekNumber = 1

    while (currentStart <= endOfMonth) {
      const currentEnd = new Date(currentStart)
      currentEnd.setDate(currentStart.getDate() + 6)
      // Keep within current month
      const weekEnd = currentEnd > endOfMonth ? endOfMonth : currentEnd

      // Filter transactions this week
      const weekTx = currentMonthTransactions.filter((t) => {
        const txDate = new Date(t.date)
        return txDate >= currentStart && txDate <= weekEnd
      })

      weeks.push({
        week: weekNumber,
        income: weekTx.filter((t) => t.type === "INCOME").reduce((sum, t) => sum + t.amount, 0),
        expenses: weekTx.filter((t) => t.type === "EXPENSE").reduce((sum, t) => sum + t.amount, 0),
        savings: weekTx.filter((t) => t.type === "SAVINGS").reduce((sum, t) => sum + t.amount, 0),
      })

      // Move to next week
      currentStart = new Date(weekEnd)
      currentStart.setDate(currentStart.getDate() + 1)
      weekNumber++
    }

    return weeks
  }, [currentMonthTransactions, currentYear, currentMonth])

  return (
    <div className="h-full w-full max-w-7xl mx-auto p-6">
      <h1 className="text-3xl font-display font-semibold mb-6">Finance Hub</h1>

      {/* Account Toggle */}
      <div className="flex gap-2 mb-6 flex-wrap">
        {accounts.map((account) => (
          <button
            key={account.id}
            onClick={() => setActiveAccountId(account.id)}
            className={`px-4 py-2 rounded-md text-xs font-semibold uppercase tracking-widest transition-colors ${
              account.id === activeAccountId
                ? "bg-gold text-background"
                : "border border-border text-text-muted hover:text-text-main"
            }`}
          >
            {account.name}
          </button>
        ))}
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className="glass-card p-4 rounded-xl">
          <span className="text-[10px] font-semibold tracking-widest text-text-muted uppercase block mb-1">
            Income (Month)
          </span>
          <span className="text-2xl font-mono text-status-rise">
            +{formatCurrency(income)}
          </span>
        </div>
        <div className="glass-card p-4 rounded-xl">
          <span className="text-[10px] font-semibold tracking-widest text-text-muted uppercase block mb-1">
            Expenses (Month)
          </span>
          <span className="text-2xl font-mono text-status-fall">
            -{formatCurrency(expenses)}
          </span>
        </div>
        <div className="glass-card p-4 rounded-xl">
          <span className="text-[10px] font-semibold tracking-widest text-text-muted uppercase block mb-1">
            Savings (Month)
          </span>
          <span className="text-2xl font-mono text-gold">
            {formatCurrency(savings)}
          </span>
        </div>
        <div className="glass-card p-4 rounded-xl">
          <span className="text-[10px] font-semibold tracking-widest text-text-muted uppercase block mb-1">
            Net (Month)
          </span>
          <span
            className={`text-2xl font-mono ${
              net >= 0 ? "text-status-rise" : "text-status-fall"
            }`}
          >
            {net >= 0 ? "+" : ""}{formatCurrency(Math.abs(net))}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        {/* Budget Card */}
        <div className="glass-card p-4 rounded-xl">
          <h3 className="text-sm font-semibold tracking-widest text-text-muted uppercase mb-4">
            Monthly Savings Goal
          </h3>
          <form action={setBudget} className="mb-4 flex gap-2">
            <input type="hidden" name="accountId" value={activeAccountId} />
            <input
              type="number"
              step="0.01"
              name="target"
              placeholder="Target (₹)"
              className="flex-1 bg-background border border-border rounded-md px-3 py-2 text-sm text-text-main focus:outline-none focus:border-gold"
              defaultValue={currentBudget?.target}
              required
            />
            <input
              type="hidden"
              name="month"
              value={currentMonth.toString()}
            />
            <input
              type="hidden"
              name="year"
              value={currentYear.toString()}
            />
            <button
              type="submit"
              className="bg-gold text-background font-bold px-4 py-2 rounded-md hover:bg-gold-highlight transition-colors"
            >
              Set Goal
            </button>
          </form>
          {currentBudget && (
            <>
              <div className="flex justify-between text-sm mb-2">
                <span className="text-text-muted">Saved This Month</span>
                <span className="font-mono text-gold">
                  {formatCurrency(totalSavedThisMonth)} / {formatCurrency(currentBudget.target)}
                </span>
              </div>
              <div className="w-full h-3 bg-surface-highlight rounded-full overflow-hidden">
                <div
                  className="h-full bg-gold transition-all duration-500"
                  style={{
                    width: `${Math.min(
                      (totalSavedThisMonth / currentBudget.target) * 100,
                      100
                    )}%`,
                  }}
                />
              </div>
            </>
          )}
        </div>

        {/* Weekly Breakdown */}
        <div className="glass-card p-4 rounded-xl">
          <h3 className="text-sm font-semibold tracking-widest text-text-muted uppercase mb-4">
            Weekly Breakdown
          </h3>
          <div className="space-y-3">
            {weeklyBreakdown.map((week) => (
              <div key={week.week} className="flex items-center gap-4">
                <span className="text-sm text-text-muted font-mono w-16">
                  Week {week.week}
                </span>
                <div className="flex-1 flex gap-3 items-center">
                  <div className="flex gap-2 items-center">
                    <div className="w-2 h-2 rounded-full bg-status-rise" />
                    <span className="text-xs text-status-rise font-mono">
                      +{formatCurrency(week.income)}
                    </span>
                  </div>
                  <div className="flex gap-2 items-center">
                    <div className="w-2 h-2 rounded-full bg-status-fall" />
                    <span className="text-xs text-status-fall font-mono">
                      -{formatCurrency(week.expenses)}
                    </span>
                  </div>
                  <div className="flex gap-2 items-center">
                    <div className="w-2 h-2 rounded-full bg-gold" />
                    <span className="text-xs text-gold font-mono">
                      {formatCurrency(week.savings)}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Add Transaction */}
      <div className="glass-card p-4 rounded-xl mb-6">
        <h3 className="text-sm font-semibold tracking-widest text-text-muted uppercase mb-4">
          Add Transaction
        </h3>
        <form action={createTransaction} className="flex flex-wrap gap-3">
          <input type="hidden" name="accountId" value={activeAccountId} />
          <input
            type="number"
            step="0.01"
            name="amount"
            placeholder="Amount (₹)"
            className="bg-background border border-border rounded-md px-3 py-2 text-text-main text-sm focus:outline-none focus:border-gold"
            required
          />
          <select
            name="type"
            className="bg-background border border-border rounded-md px-3 py-2 text-text-main text-sm focus:outline-none focus:border-gold"
          >
            <option value="INCOME">Income</option>
            <option value="EXPENSE">Expense</option>
            <option value="SAVINGS">Savings</option>
          </select>
          <input
            type="text"
            name="category"
            placeholder="Category"
            className="bg-background border border-border rounded-md px-3 py-2 text-text-main text-sm focus:outline-none focus:border-gold"
            required
          />
          <input
            type="date"
            name="date"
            defaultValue={now.toISOString().split("T")[0]}
            className="bg-background border border-border rounded-md px-3 py-2 text-text-main text-sm focus:outline-none focus:border-gold"
            required
          />
          <button
            type="submit"
            className="bg-gold text-background font-bold px-4 py-2 rounded-md hover:bg-gold-highlight transition-colors"
          >
            Add Transaction
          </button>
        </form>
      </div>

      {/* Transactions List */}
      <div className="glass-card rounded-xl overflow-hidden">
        <table className="w-full text-left text-sm">
          <thead className="bg-surface-highlight text-text-muted text-[10px] uppercase tracking-widest">
            <tr>
              <th className="px-6 py-4">Date</th>
              <th className="px-6 py-4">Category</th>
              <th className="px-6 py-4">Type</th>
              <th className="px-6 py-4">Amount</th>
              <th className="px-6 py-4"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {activeAccountTransactions.map((tx) => (
              <tr
                key={tx.id}
                className="hover:bg-surface-highlight/30 transition-colors"
              >
                <td className="px-6 py-4 font-mono">
                  {new Date(tx.date).toLocaleDateString()}
                </td>
                <td className="px-6 py-4">{tx.category}</td>
                <td className="px-6 py-4">
                  <span
                    className={`text-xs font-semibold uppercase tracking-widest px-2 py-1 rounded ${
                      tx.type === "INCOME"
                        ? "bg-status-rise/20 text-status-rise"
                        : tx.type === "EXPENSE"
                        ? "bg-status-fall/20 text-status-fall"
                        : "bg-gold/20 text-gold"
                    }`}
                  >
                    {tx.type}
                  </span>
                </td>
                <td
                  className={`px-6 py-4 font-mono ${
                    tx.type === "INCOME"
                      ? "text-status-rise"
                      : tx.type === "EXPENSE"
                      ? "text-status-fall"
                      : "text-gold"
                  }`}
                >
                  {tx.type === "INCOME" ? "+" : "-"}{formatCurrency(tx.amount)}
                </td>
                <td className="px-6 py-4 text-right">
                  <form action={deleteTransaction.bind(null, tx.id)}>
                    <button
                      type="submit"
                      className="text-text-muted hover:text-status-fall text-xs uppercase tracking-widest font-semibold"
                    >
                      Delete
                    </button>
                  </form>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {activeAccountTransactions.length === 0 && (
          <div className="p-8 text-center text-text-muted">
            No transactions yet!
          </div>
        )}
      </div>
    </div>
  )
}
