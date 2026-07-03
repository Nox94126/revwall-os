"use client"

import { useState, useMemo } from "react"

export default function CalendarPage() {
  const [currentDate, setCurrentDate] = useState(new Date())
  const year = currentDate.getFullYear()
  const month = currentDate.getMonth()

  const daysInMonth = useMemo(() => {
    return new Date(year, month + 1, 0).getDate()
  }, [year, month])

  const firstDay = useMemo(() => {
    return new Date(year, month, 1).getDay()
  }, [year, month])

  const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"]
  const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]

  const prevMonth = () => setCurrentDate(new Date(year, month - 1, 1))
  const nextMonth = () => setCurrentDate(new Date(year, month + 1, 1))

  return (
    <div className="h-full w-full max-w-5xl mx-auto p-6">
      <h1 className="text-3xl font-display font-semibold mb-8">Calendar</h1>

      <div className="glass-card p-6 rounded-xl">
        <div className="flex items-center justify-between mb-6">
          <button
            onClick={prevMonth}
            className="border border-border px-4 py-2 rounded-md text-xs font-semibold uppercase tracking-widest hover:border-gold hover:text-gold transition-colors"
          >
            Previous
          </button>
          <h2 className="text-2xl font-display font-semibold">{monthNames[month]} {year}</h2>
          <button
            onClick={nextMonth}
            className="border border-border px-4 py-2 rounded-md text-xs font-semibold uppercase tracking-widest hover:border-gold hover:text-gold transition-colors"
          >
            Next
          </button>
        </div>

        <div className="grid grid-cols-7 gap-2 mb-2">
          {dayNames.map(day => (
            <div key={day} className="text-center text-xs font-semibold uppercase tracking-widest text-text-muted py-2">
              {day}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-2">
          {Array.from({ length: firstDay }).map((_, i) => (
            <div key={`empty-${i}`} className="aspect-square"></div>
          ))}
          {Array.from({ length: daysInMonth }).map((_, i) => (
            <div key={i + 1} className="aspect-square border border-border rounded-md p-2 hover:border-gold transition-colors">
              <div className="text-sm font-mono">{i + 1}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
