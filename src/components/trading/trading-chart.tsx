"use client"

import { LineChart, Line, ResponsiveContainer, YAxis, Tooltip as RechartsTooltip, XAxis } from "recharts"

export function TradingChart({ trades, initialBalance }: { trades: any[], initialBalance: number }) {
  let currentBalance = initialBalance;
  
  const data = trades.map(trade => {
    currentBalance += (trade.pnl || 0);
    return {
      date: new Date(trade.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      balance: currentBalance
    }
  })

  if (data.length === 0) {
    data.push({ date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' }), balance: initialBalance })
  }

  return (
    <div className="w-full h-full">
      <span className="text-[10px] font-semibold tracking-widest text-text-muted uppercase block mb-4">Equity Curve</span>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data}>
          <Line type="monotone" dataKey="balance" stroke="#C9A24B" strokeWidth={3} dot={false} />
          <XAxis dataKey="date" stroke="#8B8A87" fontSize={12} axisLine={false} tickLine={false} />
          <YAxis domain={['auto', 'auto']} stroke="#8B8A87" fontSize={12} axisLine={false} tickLine={false} tickFormatter={(val) => `$${val.toLocaleString()}`} />
          <RechartsTooltip 
            contentStyle={{ backgroundColor: '#16161A', border: '1px solid #232329', borderRadius: '8px' }}
            itemStyle={{ color: '#F6F4EF', fontFamily: 'var(--font-jetbrains-mono)' }}
            labelStyle={{ color: '#8B8A87', marginBottom: '4px' }}
            formatter={(value: any) => [`$${Number(value).toLocaleString()}`, 'Balance']}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}
