"use client"

import { useState } from "react"
import { deleteTrade } from "@/app/actions/trade-actions"

export function TradeItem({ trade }: { trade: any }) {
  const [isEditing, setIsEditing] = useState(false)
  const [date, setDate] = useState(trade.date ? new Date(trade.date).toISOString().split('T')[0] : '')
  const [pair, setPair] = useState(trade.pair)
  const [direction, setDirection] = useState(trade.direction)
  const [size, setSize] = useState(trade.size)
  const [entry, setEntry] = useState(trade.entry)
  const [exit, setExit] = useState(trade.exit || '')
  const [pnl, setPnl] = useState(trade.pnl || '')

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError("")

    try {
      const res = await fetch(`/api/trades/${trade.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          pair,
          direction,
          size,
          entry,
          exit: exit || undefined,
          pnl: pnl || undefined,
          date
        })
      })

      if (!res.ok) {
        const errData = await res.json()
        throw new Error(errData.error || "Failed to update trade")
      }

      setIsEditing(false)
      window.location.reload()
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  if (isEditing) {
    return (
      <tr className="bg-surface-highlight/50 transition-colors">
        <td colSpan={8} className="px-6 py-4">
          <form onSubmit={handleSave} className="flex flex-wrap gap-4 items-center">
            {error && <div className="text-status-fall text-xs w-full mb-2">{error}</div>}
            <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="bg-background border border-border rounded-md px-2 py-1 text-text-main text-sm w-32" required />
            <input type="text" value={pair} onChange={(e) => setPair(e.target.value)} placeholder="Pair" className="bg-background border border-border rounded-md px-2 py-1 text-text-main text-sm w-24" required />
            <select value={direction} onChange={(e) => setDirection(e.target.value)} className="bg-background border border-border rounded-md px-2 py-1 text-text-main text-sm">
              <option value="BUY">BUY</option>
              <option value="SELL">SELL</option>
            </select>
            <input type="number" step="0.01" value={size} onChange={(e) => setSize(e.target.value)} placeholder="Size" className="bg-background border border-border rounded-md px-2 py-1 text-text-main text-sm w-20" required />
            <input type="number" step="0.00001" value={entry} onChange={(e) => setEntry(e.target.value)} placeholder="Entry" className="bg-background border border-border rounded-md px-2 py-1 text-text-main text-sm w-24" required />
            <input type="number" step="0.00001" value={exit} onChange={(e) => setExit(e.target.value)} placeholder="Exit" className="bg-background border border-border rounded-md px-2 py-1 text-text-main text-sm w-24" />
            <input type="number" step="0.01" value={pnl} onChange={(e) => setPnl(e.target.value)} placeholder="P&L" className="bg-background border border-border rounded-md px-2 py-1 text-text-main text-sm w-24" />
            <div className="flex gap-2 ml-auto">
              <button type="submit" className="bg-gold text-background text-xs font-bold px-3 py-1 rounded-md hover:bg-gold-highlight cursor-pointer">Save</button>
              <button type="button" onClick={() => setIsEditing(false)} className="text-text-muted hover:text-text-main text-xs px-2 py-1 cursor-pointer">Cancel</button>
            </div>
          </form>
        </td>
      </tr>
    )
  }

  return (
    <tr className="hover:bg-surface-highlight/30 transition-colors group">
      <td className="px-6 py-4 font-mono cursor-pointer" onClick={() => setIsEditing(true)}>{new Date(trade.date).toISOString().split('T')[0]}</td>
      <td className="px-6 py-4 font-medium cursor-pointer" onClick={() => setIsEditing(true)}>{trade.pair}</td>
      <td className={`px-6 py-4 font-semibold cursor-pointer ${trade.direction === 'BUY' ? 'text-status-rise' : 'text-status-fall'}`} onClick={() => setIsEditing(true)}>{trade.direction}</td>
      <td className="px-6 py-4 cursor-pointer" onClick={() => setIsEditing(true)}>{trade.size}</td>
      <td className="px-6 py-4 font-mono cursor-pointer" onClick={() => setIsEditing(true)}>{trade.entry}</td>
      <td className="px-6 py-4 font-mono cursor-pointer" onClick={() => setIsEditing(true)}>{trade.exit || '-'}</td>
      <td className={`px-6 py-4 font-mono cursor-pointer ${!trade.pnl ? 'text-text-muted' : trade.pnl >= 0 ? 'text-status-rise' : 'text-status-fall'}`} onClick={() => setIsEditing(true)}>
        {trade.pnl ? (trade.pnl >= 0 ? `+$${trade.pnl}` : `-$${Math.abs(trade.pnl)}`) : '-'}
      </td>
      <td className="px-6 py-4 text-right">
        <form action={deleteTrade.bind(null, trade.id)}>
          <button type="submit" className="text-text-muted hover:text-status-fall transition-colors text-xs uppercase tracking-widest font-semibold p-2 cursor-pointer opacity-0 group-hover:opacity-100">Delete</button>
        </form>
      </td>
    </tr>
  )
}
