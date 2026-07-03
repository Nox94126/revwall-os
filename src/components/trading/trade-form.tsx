"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"

export function TradeForm({ accountId }: { accountId: string }) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setLoading(true)
    setError("")

    const formData = new FormData(e.currentTarget)
    const data = {
      accountId,
      pair: formData.get('pair'),
      direction: formData.get('direction'),
      size: formData.get('size'),
      entry: formData.get('entry'),
      exit: formData.get('exit') || undefined,
      pnl: formData.get('pnl') || undefined,
      date: formData.get('date')
    }

    try {
      const res = await fetch('/api/trades', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      })

      if (!res.ok) {
        const errorData = await res.json()
        throw new Error(errorData.error || "Failed to log trade")
      }

      // Reset form on success
      const form = e.target as HTMLFormElement
      form.reset()
      
      // Refresh router to fetch new trades
      router.refresh()
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      {error && <div className="text-status-fall text-sm bg-status-fall/10 p-3 rounded-md">{error}</div>}
      <div className="flex flex-wrap gap-4">
        <input type="text" name="pair" placeholder="Pair (e.g. EURUSD)" className="bg-background border border-border rounded-md px-4 py-2 text-text-main" required />
        <select name="direction" className="bg-background border border-border rounded-md px-4 py-2 text-text-main">
          <option value="BUY">Long / Buy</option>
          <option value="SELL">Short / Sell</option>
        </select>
        <input type="number" name="size" step="0.01" placeholder="Size (Lots)" className="bg-background border border-border rounded-md px-4 py-2 text-text-main" required />
        <input type="number" name="entry" step="0.00001" placeholder="Entry Price" className="bg-background border border-border rounded-md px-4 py-2 text-text-main" required />
        <input type="number" name="exit" step="0.00001" placeholder="Exit Price" className="bg-background border border-border rounded-md px-4 py-2 text-text-main" />
        <input type="number" name="pnl" step="0.01" placeholder="P&L ($)" className="bg-background border border-border rounded-md px-4 py-2 text-text-main" />
        <input type="date" name="date" className="bg-background border border-border rounded-md px-4 py-2 text-text-main" required defaultValue={new Date().toISOString().split('T')[0]} />
        <button type="submit" disabled={loading} className="bg-gold text-background font-bold px-6 py-2 rounded-md hover:bg-gold-highlight w-full mt-2 disabled:opacity-50">
          {loading ? 'Logging...' : 'Log Trade'}
        </button>
      </div>
    </form>
  )
}
