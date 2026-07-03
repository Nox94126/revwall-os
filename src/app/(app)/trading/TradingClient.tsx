"use client"

import { useState, useMemo } from "react"
import { createTrade, deleteTrade, editTrade, createTradingAccount, updateTradingAccount, deleteTradingAccount } from "@/app/actions/trade-actions"
import { TradingChart } from "@/components/trading/trading-chart"
import { LineChart, Line, XAxis, Tooltip, ResponsiveContainer } from "recharts"
import { formatCurrency } from "@/lib/utils"

export default function TradingClient({ accounts }: { accounts: any[] }) {
  const [activeAccountId, setActiveAccountId] = useState(accounts[0].id)
  const activeAccount = accounts.find((a) => a.id === activeAccountId)!
  const [showAddAccount, setShowAddAccount] = useState(false)
  const [editingAccountId, setEditingAccountId] = useState<string | null>(null)
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  // Account form state
  const [accountName, setAccountName] = useState("")
  const [accountBroker, setAccountBroker] = useState("")
  const [accountBalance, setAccountBalance] = useState("100000")

  // Filters
  const [filterPair, setFilterPair] = useState<string>("")
  const [filterDirection, setFilterDirection] = useState<string>("")
  const [filterTag, setFilterTag] = useState<string>("")

  // Filter trades
  const filteredTrades = useMemo(() => {
    let trades = activeAccount.trades

    if (filterPair) {
      trades = trades.filter(
        (t: any) =>
          t.pair.toLowerCase() === filterPair.toLowerCase()
      )
    }

    if (filterDirection) {
      trades = trades.filter((t: any) => t.direction === filterDirection)
    }

    if (filterTag) {
      trades = trades.filter((t: any) =>
        t.tags.some((tag: string) =>
          tag.toLowerCase().includes(filterTag.toLowerCase())
        )
      )
    }

    return trades
  }, [activeAccount.trades, filterPair, filterDirection, filterTag])

  // Basic stats
  const totalTrades = filteredTrades.length
  const winningTrades = filteredTrades.filter(
    (t: any) => t.pnl && t.pnl > 0
  ).length
  const winRate =
    totalTrades > 0
      ? Math.round((winningTrades / totalTrades) * 100)
      : 0
  const totalPnl = filteredTrades.reduce(
    (sum: number, t: any) => sum + (t.pnl || 0),
    0
  )

  // Monthly P&L data
  const monthlyPnlData = useMemo(() => {
    const monthMap = new Map<string, number>()

    activeAccount.trades.forEach((trade: any) => {
      const date = new Date(trade.date)
      const key = `${date.getFullYear()}-${String(
        date.getMonth() + 1
      ).padStart(2, "0")}`
      const existing = monthMap.get(key) || 0
      monthMap.set(key, existing + (trade.pnl || 0))
    })

    return Array.from(monthMap.entries())
      .map(([month, pnl]) => ({
        month,
        pnl,
      }))
      .sort((a, b) => a.month.localeCompare(b.month))
  }, [activeAccount.trades])

  const handleCreateAccount = async () => {
    setError(null)
    try {
      await createTradingAccount({
        name: accountName,
        broker: accountBroker || undefined,
        balance: parseFloat(accountBalance)
      })
      setShowAddAccount(false)
      setAccountName("")
      setAccountBroker("")
      setAccountBalance("100000")
    } catch (err: any) {
      setError(err.message)
    }
  }

  const handleEditAccount = async () => {
    if (!editingAccountId) return
    setError(null)
    try {
      await updateTradingAccount(editingAccountId, {
        name: accountName,
        broker: accountBroker || undefined,
        balance: parseFloat(accountBalance)
      })
      setEditingAccountId(null)
      setAccountName("")
      setAccountBroker("")
      setAccountBalance("100000")
    } catch (err: any) {
      setError(err.message)
    }
  }

  const handleDeleteAccount = async (accountId: string) => {
    setError(null)
    try {
      await deleteTradingAccount(accountId)
      setShowDeleteConfirm(null)
      if (accountId === activeAccountId) {
        setActiveAccountId(accounts[0].id)
      }
    } catch (err: any) {
      setError(err.message)
    }
  }

  const startEditAccount = (account: any) => {
    setEditingAccountId(account.id)
    setAccountName(account.name)
    setAccountBroker(account.broker || "")
    setAccountBalance(account.balance.toString())
  }

  return (
    <div className="h-full w-full max-w-7xl mx-auto p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-display font-semibold">
          Trading Journal
        </h1>
        <button
          onClick={() => setShowAddAccount(true)}
          className="bg-gold text-background font-bold px-4 py-2 rounded-md hover:bg-gold-highlight transition-colors"
        >
          + Add Account
        </button>
      </div>

      {/* Error message */}
      {error && (
        <div className="glass-card border border-status-fall/30 rounded-xl p-4 mb-6">
          <p className="text-status-fall">{error}</p>
        </div>
      )}

      {/* Add/Edit Account Form */}
      {(showAddAccount || editingAccountId) && (
        <div className="glass-card p-4 rounded-xl mb-6">
          <h3 className="text-sm font-semibold tracking-widest text-text-muted uppercase mb-4">
            {editingAccountId ? "Edit Account" : "Add New Account"}
          </h3>
          <div className="flex flex-wrap gap-3">
            <input
              type="text"
              placeholder="Account Name"
              className="bg-background border border-border rounded-md px-3 py-2 text-text-main text-sm focus:outline-none focus:border-gold"
              value={accountName}
              onChange={(e) => setAccountName(e.target.value)}
              required
            />
            <input
              type="text"
              placeholder="Broker (optional)"
              className="bg-background border border-border rounded-md px-3 py-2 text-text-main text-sm focus:outline-none focus:border-gold"
              value={accountBroker}
              onChange={(e) => setAccountBroker(e.target.value)}
            />
            <input
              type="number"
              step="0.01"
              placeholder="Starting Balance (₹)"
              className="bg-background border border-border rounded-md px-3 py-2 text-text-main text-sm focus:outline-none focus:border-gold"
              value={accountBalance}
              onChange={(e) => setAccountBalance(e.target.value)}
              required
            />
            <div className="flex gap-2">
              <button
                onClick={editingAccountId ? handleEditAccount : handleCreateAccount}
                className="bg-gold text-background font-bold px-4 py-2 rounded-md hover:bg-gold-highlight transition-colors"
              >
                {editingAccountId ? "Save" : "Create"}
              </button>
              <button
                onClick={() => {
                  setShowAddAccount(false)
                  setEditingAccountId(null)
                  setError(null)
                  setAccountName("")
                  setAccountBroker("")
                  setAccountBalance("100000")
                }}
                className="border border-border px-4 py-2 rounded-md text-text-muted hover:text-text-main transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="glass-card border border-status-fall/30 rounded-xl p-6 mb-6">
          <h3 className="text-lg font-semibold text-status-fall mb-2">
            Are you sure?
          </h3>
          <p className="text-text-muted mb-4">
            This action cannot be undone. You cannot delete an account with existing trades or the last account.
          </p>
          <div className="flex gap-2">
            <button
              onClick={() => handleDeleteAccount(showDeleteConfirm)}
              className="bg-status-fall/20 text-status-fall px-4 py-2 rounded-md hover:bg-status-fall/30 transition-colors font-semibold"
            >
              Yes, Delete
            </button>
            <button
              onClick={() => setShowDeleteConfirm(null)}
              className="border border-border px-4 py-2 rounded-md text-text-muted hover:text-text-main transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Account Selector */}
      <div className="flex gap-2 mb-6 flex-wrap">
        {accounts.map((account) => (
          <div key={account.id} className="flex items-center gap-2">
            <button
              onClick={() => setActiveAccountId(account.id)}
              className={`px-4 py-2 rounded-md text-xs font-semibold uppercase tracking-widest transition-colors ${
                account.id === activeAccountId
                  ? "bg-gold text-background"
                  : "border border-border text-text-muted hover:text-text-main"
              }`}
            >
              {account.name}
              {account.broker && (
                <span className="ml-1 opacity-70 text-[9px]">
                  ({account.broker})
                </span>
              )}
            </button>
            <div className="flex gap-1">
              <button
                onClick={() => startEditAccount(account)}
                className="text-text-muted hover:text-gold transition-colors p-1"
                title="Edit account"
              >
                ✏️
              </button>
              <button
                onClick={() => setShowDeleteConfirm(account.id)}
                className="text-text-muted hover:text-status-fall transition-colors p-1"
                title="Delete account"
              >
                🗑️
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className="glass-card p-4 rounded-xl">
          <span className="text-[10px] font-semibold tracking-widest text-text-muted uppercase block mb-1">
            Account Balance
          </span>
          <span className="text-2xl font-mono text-text-main">
            {formatCurrency(activeAccount.balance + totalPnl)}
          </span>
        </div>
        <div className="glass-card p-4 rounded-xl">
          <span className="text-[10px] font-semibold tracking-widest text-text-muted uppercase block mb-1">
            Total P&L
          </span>
          <span
            className={`text-2xl font-mono ${
              totalPnl >= 0 ? "text-status-rise" : "text-status-fall"
            }`}
          >
            {totalPnl >= 0 ? "+" : ""}{formatCurrency(Math.abs(totalPnl))}
          </span>
        </div>
        <div className="glass-card p-4 rounded-xl">
          <span className="text-[10px] font-semibold tracking-widest text-text-muted uppercase block mb-1">
            Win Rate
          </span>
          <span className="text-2xl font-mono text-text-main">
            {winRate}%
          </span>
        </div>
        <div className="glass-card p-4 rounded-xl">
          <span className="text-[10px] font-semibold tracking-widest text-text-muted uppercase block mb-1">
            Total Trades
          </span>
          <span className="text-2xl font-mono text-text-main">
            {totalTrades}
          </span>
        </div>
      </div>

      {/* Equity Curve and Monthly P&L */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        <div className="glass-card p-4 rounded-xl h-[400px]">
          <h3 className="text-sm font-semibold tracking-widest text-text-muted uppercase mb-4">
            Equity Curve
          </h3>
          <TradingChart
            trades={filteredTrades}
            initialBalance={activeAccount.balance}
          />
        </div>
        <div className="glass-card p-4 rounded-xl h-[400px]">
          <h3 className="text-sm font-semibold tracking-widest text-text-muted uppercase mb-4">
            Monthly P&L
          </h3>
          <ResponsiveContainer width="100%" height="85%">
            <LineChart data={monthlyPnlData}>
              <Line
                type="monotone"
                dataKey="pnl"
                stroke={totalPnl >= 0 ? "#4FD1A5" : "#EF4444"}
                strokeWidth={3}
                dot={{
                  fill: totalPnl >= 0 ? "#4FD1A5" : "#EF4444",
                }}
              />
              <XAxis
                dataKey="month"
                stroke="#8B8A87"
                fontSize={10}
                tickLine={false}
                axisLine={false}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#16161A",
                  border: "1px solid #232329",
                }}
                itemStyle={{
                  color: "#F6F4EF",
                  fontFamily: "var(--font-manrope)",
                }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Log New Trade */}
      <div className="glass-card p-4 rounded-xl mb-6">
        <h3 className="text-sm font-semibold tracking-widest text-text-muted uppercase mb-4">
          Log New Trade
        </h3>
        <TradeFormClient accountId={activeAccount.id} />
      </div>

      {/* Filters */}
      <div className="glass-card p-4 rounded-xl mb-6 flex gap-3 flex-wrap">
        <input
          type="text"
          placeholder="Filter by pair (e.g., EURUSD)"
          className="bg-background border border-border rounded-md px-3 py-1.5 text-sm focus:outline-none focus:border-gold"
          value={filterPair}
          onChange={(e) => setFilterPair(e.target.value)}
        />
        <select
          className="bg-background border border-border rounded-md px-3 py-1.5 text-sm focus:outline-none focus:border-gold"
          value={filterDirection}
          onChange={(e) => setFilterDirection(e.target.value)}
        >
          <option value="">All Directions</option>
          <option value="BUY">Long</option>
          <option value="SELL">Short</option>
        </select>
        <input
          type="text"
          placeholder="Filter by tag"
          className="bg-background border border-border rounded-md px-3 py-1.5 text-sm focus:outline-none focus:border-gold"
          value={filterTag}
          onChange={(e) => setFilterTag(e.target.value)}
        />
      </div>

      {/* Trades Table */}
      <div className="glass-card rounded-xl overflow-hidden">
        <table className="w-full text-left text-sm">
          <thead className="bg-surface-highlight text-text-muted text-[10px] uppercase tracking-widest">
            <tr>
              <th className="px-6 py-4">Date</th>
              <th className="px-6 py-4">Pair</th>
              <th className="px-6 py-4">Direction</th>
              <th className="px-6 py-4">Size</th>
              <th className="px-6 py-4">Entry</th>
              <th className="px-6 py-4">Exit</th>
              <th className="px-6 py-4">P&L</th>
              <th className="px-6 py-4">Tags</th>
              <th className="px-6 py-4"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {filteredTrades.map((trade: any) => (
              <TradeItemClient key={trade.id} trade={trade} />
            ))}
          </tbody>
        </table>
        {filteredTrades.length === 0 && (
          <div className="p-8 text-center text-text-muted">
            No trades found.
          </div>
        )}
      </div>
    </div>
  )
}

// Local Trade Form Client Component
function TradeFormClient({ accountId }: { accountId: string }) {
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const formData = new FormData(e.currentTarget)

    // Call createTrade action, but since createTrade is server action expecting FormData, let's adjust
    const data = {
      pair: formData.get("pair") as string,
      direction: formData.get("direction") as string,
      size: parseFloat(formData.get("size") as string),
      entry: parseFloat(formData.get("entry") as string),
      exit: formData.get("exit") ? parseFloat(formData.get("exit") as string) : undefined,
      pnl: formData.get("pnl") ? parseFloat(formData.get("pnl") as string) : undefined,
      accountId,
      date: formData.get("date") as string,
    }

    await createTrade(data as any)
    e.currentTarget.reset()
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-wrap gap-3">
      <input
        type="text"
        name="pair"
        placeholder="Pair (e.g., EURUSD)"
        className="bg-background border border-border rounded-md px-3 py-2 text-text-main text-sm focus:outline-none focus:border-gold"
        required
      />
      <select
        name="direction"
        className="bg-background border border-border rounded-md px-3 py-2 text-text-main text-sm focus:outline-none focus:border-gold"
      >
        <option value="BUY">Long / Buy</option>
        <option value="SELL">Short / Sell</option>
      </select>
      <input
        type="number"
        step="0.01"
        name="size"
        placeholder="Size (Lots)"
        className="bg-background border border-border rounded-md px-3 py-2 text-text-main text-sm focus:outline-none focus:border-gold"
        required
      />
      <input
        type="number"
        step="0.00001"
        name="entry"
        placeholder="Entry Price"
        className="bg-background border border-border rounded-md px-3 py-2 text-text-main text-sm focus:outline-none focus:border-gold"
        required
      />
      <input
        type="number"
        step="0.00001"
        name="exit"
        placeholder="Exit Price"
        className="bg-background border border-border rounded-md px-3 py-2 text-text-main text-sm focus:outline-none focus:border-gold"
      />
      <input
        type="number"
        step="0.01"
        name="pnl"
        placeholder="P&L (₹)"
        className="bg-background border border-border rounded-md px-3 py-2 text-text-main text-sm focus:outline-none focus:border-gold"
      />
      <input
        type="date"
        name="date"
        className="bg-background border border-border rounded-md px-3 py-2 text-text-main text-sm focus:outline-none focus:border-gold"
        defaultValue={new Date().toISOString().split("T")[0]}
        required
      />
      <button
        type="submit"
        className="bg-gold text-background font-bold px-4 py-2 rounded-md hover:bg-gold-highlight transition-colors"
      >
        Log Trade
      </button>
    </form>
  )
}

// Local Trade Item Client Component
function TradeItemClient({ trade }: { trade: any }) {
  const [isEditing, setIsEditing] = useState(false)
  const [date, setDate] = useState(
    new Date(trade.date).toISOString().split("T")[0]
  )
  const [pair, setPair] = useState(trade.pair)
  const [direction, setDirection] = useState(trade.direction)
  const [size, setSize] = useState(trade.size)
  const [entry, setEntry] = useState(trade.entry)
  const [exit, setExit] = useState(trade.exit || "")
  const [pnl, setPnl] = useState(trade.pnl || "")

  const handleSave = async () => {
    await editTrade(trade.id, {
      pair,
      direction,
      size,
      entry,
      exit: exit || undefined,
      pnl: pnl || undefined,
      date,
    })
    setIsEditing(false)
  }

  if (isEditing) {
    return (
      <tr className="bg-surface-highlight/30 transition-colors">
        <td colSpan={9} className="px-6 py-4">
          <div className="flex flex-wrap gap-2 items-center">
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="bg-background border border-border rounded-md px-2 py-1 text-text-main text-sm"
            />
            <input
              type="text"
              value={pair}
              onChange={(e) => setPair(e.target.value)}
              className="bg-background border border-border rounded-md px-2 py-1 text-text-main text-sm w-24"
            />
            <select
              value={direction}
              onChange={(e) => setDirection(e.target.value)}
              className="bg-background border border-border rounded-md px-2 py-1 text-text-main text-sm"
            >
              <option value="BUY">Long</option>
              <option value="SELL">Short</option>
            </select>
            <input
              type="number"
              step="0.01"
              value={size}
              onChange={(e) => setSize(parseFloat(e.target.value))}
              className="bg-background border border-border rounded-md px-2 py-1 text-text-main text-sm w-20"
            />
            <input
              type="number"
              step="0.00001"
              value={entry}
              onChange={(e) => setEntry(parseFloat(e.target.value))}
              className="bg-background border border-border rounded-md px-2 py-1 text-text-main text-sm w-28"
            />
            <input
              type="number"
              step="0.00001"
              value={exit}
              onChange={(e) => setExit(e.target.value)}
              className="bg-background border border-border rounded-md px-2 py-1 text-text-main text-sm w-28"
            />
            <input
              type="number"
              step="0.01"
              value={pnl}
              onChange={(e) => setPnl(e.target.value)}
              className="bg-background border border-border rounded-md px-2 py-1 text-text-main text-sm w-24"
            />
            <button
              onClick={handleSave}
              className="bg-gold text-background text-xs font-bold px-3 py-1 rounded-md hover:bg-gold-highlight"
            >
              Save
            </button>
            <button
              onClick={() => setIsEditing(false)}
              className="text-text-muted hover:text-text-main text-xs px-2 py-1"
            >
              Cancel
            </button>
          </div>
        </td>
      </tr>
    )
  }

  return (
    <tr className="hover:bg-surface-highlight/30 transition-colors">
      <td className="px-6 py-4 font-mono cursor-pointer" onClick={() => setIsEditing(true)}>
        {new Date(trade.date).toISOString().split("T")[0]}
      </td>
      <td className="px-6 py-4 font-medium cursor-pointer" onClick={() => setIsEditing(true)}>
        {trade.pair}
      </td>
      <td
        className={`px-6 py-4 font-semibold cursor-pointer ${
          trade.direction === "BUY" ? "text-status-rise" : "text-status-fall"
        }`}
        onClick={() => setIsEditing(true)}
      >
        {trade.direction}
      </td>
      <td className="px-6 py-4 cursor-pointer" onClick={() => setIsEditing(true)}>
        {trade.size}
      </td>
      <td className="px-6 py-4 font-mono cursor-pointer" onClick={() => setIsEditing(true)}>
        {trade.entry}
      </td>
      <td className="px-6 py-4 font-mono cursor-pointer" onClick={() => setIsEditing(true)}>
        {trade.exit || "-"}
      </td>
      <td
        className={`px-6 py-4 font-mono cursor-pointer ${
          !trade.pnl
            ? "text-text-muted"
            : trade.pnl >= 0
            ? "text-status-rise"
            : "text-status-fall"
        }`}
        onClick={() => setIsEditing(true)}
      >
        {trade.pnl ? (
              <>
                {trade.pnl >= 0 ? "+" : ""}{formatCurrency(Math.abs(trade.pnl))}
              </>
            ) : (
              "-"
            )}
      </td>
      <td className="px-6 py-4">
        <div className="flex gap-1 flex-wrap">
          {trade.tags.map((tag: string, i: number) => (
            <span
              key={i}
              className="text-[10px] bg-surface-highlight px-1.5 py-0.5 rounded text-text-muted uppercase tracking-widest"
            >
              {tag}
            </span>
          ))}
        </div>
      </td>
      <td className="px-6 py-4 text-right">
        <form action={deleteTrade.bind(null, trade.id)}>
          <button
            type="submit"
            className="text-text-muted hover:text-status-fall transition-colors text-xs uppercase tracking-widest font-semibold p-2"
          >
            Delete
          </button>
        </form>
      </td>
    </tr>
  )
}
