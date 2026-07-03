"use client"

import { useState, useMemo, useCallback } from "react"
import { useCalendar, useTasks } from "@/lib/storage-hooks"
import {
  ChevronLeft, ChevronRight, Plus, X, Clock,
  Tag, Calendar as CalIcon, List, Grid3x3
} from "lucide-react"
import type { CalendarEvent } from "@/lib/local-storage"

const MONTHS = ["January","February","March","April","May","June","July","August","September","October","November","December"]
const DAYS = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"]
const EVENT_COLORS = [
  { value: "#C9A24B", label: "Gold" },
  { value: "#A78BFA", label: "Purple" },
  { value: "#38BDF8", label: "Blue" },
  { value: "#4ADE80", label: "Green" },
  { value: "#F87171", label: "Red" },
  { value: "#FBBF24", label: "Amber" },
  { value: "#2DD4BF", label: "Teal" },
  { value: "#F472B6", label: "Pink" },
]

const EVENT_CATEGORIES = ["Work","Personal","Trading","Study","Health","Finance","Meeting","Reminder"]

function EventModal({ event, onSave, onClose }: {
  event?: CalendarEvent
  onSave: (data: any) => void
  onClose: () => void
}) {
  const [form, setForm] = useState({
    title: event?.title || "",
    description: event?.description || "",
    date: event?.date ? new Date(event.date).toISOString().slice(0,16) : new Date().toISOString().slice(0,16),
    allDay: event?.allDay ?? true,
    color: event?.color || "#C9A24B",
    category: event?.category || "Personal",
  })
  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setForm(f => ({ ...f, [k]: e.target.value }))

  const handleSave = () => {
    if (!form.title.trim()) return
    onSave({ ...form, date: new Date(form.date).toISOString() })
  }

  return (
    <div className="modal-overlay animate-fade-in-scale" onClick={onClose}>
      <div className="modal-card max-w-md" onClick={e => e.stopPropagation()}>
        <div className="p-5 border-b border-border flex items-center justify-between">
          <h2 className="text-base font-semibold text-text-main">{event ? "Edit Event" : "New Event"}</h2>
          <button onClick={onClose}><X className="h-4 w-4 text-text-muted" /></button>
        </div>
        <div className="p-5 space-y-4">
          <div>
            <label className="section-label block mb-1.5">Title *</label>
            <input type="text" value={form.title} onChange={set("title")} className="input-premium w-full" placeholder="Event title..." autoFocus />
          </div>
          <div>
            <label className="section-label block mb-1.5">Date & Time</label>
            <input type={form.allDay ? "date" : "datetime-local"} value={form.allDay ? form.date.slice(0,10) : form.date} onChange={set("date")} className="input-premium w-full" />
          </div>
          <div className="flex items-center gap-3">
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={form.allDay} onChange={e => setForm(f => ({ ...f, allDay: e.target.checked }))} className="w-4 h-4 accent-gold" />
              <span className="text-sm text-text-muted">All day event</span>
            </label>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="section-label block mb-1.5">Category</label>
              <select value={form.category} onChange={set("category")} className="select-premium w-full text-sm">
                {EVENT_CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="section-label block mb-1.5">Color</label>
              <div className="flex gap-2 flex-wrap mt-1">
                {EVENT_COLORS.map(c => (
                  <button key={c.value} onClick={() => setForm(f => ({ ...f, color: c.value }))}
                    className={`w-6 h-6 rounded-full transition-all ${form.color === c.value ? "ring-2 ring-white ring-offset-2 ring-offset-surface scale-110" : "hover:scale-110"}`}
                    style={{ backgroundColor: c.value }} title={c.label} />
                ))}
              </div>
            </div>
          </div>
          <div>
            <label className="section-label block mb-1.5">Description</label>
            <textarea value={form.description} onChange={set("description")} rows={2}
              className="input-premium w-full resize-none text-sm" placeholder="Optional notes..." />
          </div>
        </div>
        <div className="p-5 pt-0 flex gap-2">
          <button onClick={handleSave} className="btn-gold px-5 py-2.5 text-sm">{event ? "Save" : "Create"}</button>
          <button onClick={onClose} className="btn-ghost px-5 py-2.5 text-sm">Cancel</button>
        </div>
      </div>
    </div>
  )
}

export default function CalendarPage() {
  const { events, create, update, remove } = useCalendar()
  const { tasks } = useTasks()
  const [currentDate, setCurrentDate] = useState(new Date())
  const [modalOpen, setModalOpen] = useState(false)
  const [editingEvent, setEditingEvent] = useState<CalendarEvent | undefined>()
  const [selectedDay, setSelectedDay] = useState<number | null>(null)
  const [view, setView] = useState<"month" | "list">("month")

  const year = currentDate.getFullYear()
  const month = currentDate.getMonth()
  const firstDay = new Date(year, month, 1).getDay()
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const today = new Date()

  const monthEvents = useMemo(() =>
    events.filter(e => {
      const d = new Date(e.date)
      return d.getFullYear() === year && d.getMonth() === month
    }),
    [events, year, month]
  )

  const tasksDueThisMonth = useMemo(() =>
    tasks.filter(t => {
      if (!t.dueDate) return false
      const d = new Date(t.dueDate)
      return d.getFullYear() === year && d.getMonth() === month
    }),
    [tasks, year, month]
  )

  const eventsForDay = useCallback((day: number) =>
    monthEvents.filter(e => new Date(e.date).getDate() === day),
    [monthEvents]
  )

  const tasksForDay = useCallback((day: number) =>
    tasksDueThisMonth.filter(t => t.dueDate && new Date(t.dueDate).getDate() === day),
    [tasksDueThisMonth]
  )

  const handleSave = (data: any) => {
    if (editingEvent) update(editingEvent.id, data)
    else create(data)
    setModalOpen(false)
    setEditingEvent(undefined)
  }

  const openCreate = (day?: number) => {
    setEditingEvent(undefined)
    if (day) {
      const d = new Date(year, month, day)
      setSelectedDay(day)
    }
    setModalOpen(true)
  }

  const upcomingEvents = useMemo(() =>
    events
      .filter(e => new Date(e.date) >= new Date())
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
      .slice(0, 10),
    [events]
  )

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-display font-bold uppercase tracking-wide">Calendar</h1>
          <p className="text-xs text-text-muted mt-0.5">{monthEvents.length} events this month</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex gap-1 bg-surface-highlight p-1 rounded-lg border border-border">
            <button onClick={() => setView("month")} className={`p-1.5 rounded-md transition-colors ${view === "month" ? "bg-background text-text-main" : "text-text-muted hover:text-text-main"}`}>
              <Grid3x3 className="h-4 w-4" />
            </button>
            <button onClick={() => setView("list")} className={`p-1.5 rounded-md transition-colors ${view === "list" ? "bg-background text-text-main" : "text-text-muted hover:text-text-main"}`}>
              <List className="h-4 w-4" />
            </button>
          </div>
          <button onClick={() => openCreate()} className="btn-gold px-4 py-2 text-sm flex items-center gap-2">
            <Plus className="h-4 w-4" /> New Event
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-4 gap-5">
        {/* Calendar Grid */}
        <div className="xl:col-span-3">
          {view === "month" && (
            <div className="glass-card rounded-2xl overflow-hidden">
              {/* Month Navigation */}
              <div className="flex items-center justify-between p-5 border-b border-border">
                <button onClick={() => setCurrentDate(new Date(year, month - 1, 1))}
                  className="p-2 rounded-lg hover:bg-surface-highlight text-text-muted hover:text-text-main transition-colors">
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <h2 className="font-display text-xl font-semibold">{MONTHS[month]} {year}</h2>
                <button onClick={() => setCurrentDate(new Date(year, month + 1, 1))}
                  className="p-2 rounded-lg hover:bg-surface-highlight text-text-muted hover:text-text-main transition-colors">
                  <ChevronRight className="h-5 w-5" />
                </button>
              </div>

              {/* Day headers */}
              <div className="grid grid-cols-7 border-b border-border">
                {DAYS.map(d => (
                  <div key={d} className="text-center text-[10px] font-semibold uppercase tracking-widest text-text-muted py-3">{d}</div>
                ))}
              </div>

              {/* Calendar cells */}
              <div className="grid grid-cols-7">
                {Array.from({ length: firstDay }).map((_, i) => (
                  <div key={`empty-${i}`} className="border-r border-b border-border/30 aspect-square" />
                ))}
                {Array.from({ length: daysInMonth }).map((_, i) => {
                  const day = i + 1
                  const isToday = year === today.getFullYear() && month === today.getMonth() && day === today.getDate()
                  const dayEvents = eventsForDay(day)
                  const dayTasks = tasksForDay(day)

                  return (
                    <div
                      key={day}
                      onClick={() => openCreate(day)}
                      className={`border-r border-b border-border/30 p-2 min-h-[90px] cursor-pointer transition-colors group ${isToday ? "bg-gold/5" : "hover:bg-surface-highlight/30"}`}
                    >
                      <div className={`w-7 h-7 rounded-full flex items-center justify-center text-sm font-mono mb-1 transition-all ${isToday ? "bg-gold text-background font-bold shadow-gold-sm" : "text-text-muted group-hover:text-text-main"}`}>
                        {day}
                      </div>
                      <div className="space-y-0.5">
                        {dayEvents.slice(0, 2).map(e => (
                          <div key={e.id}
                            onClick={ev => { ev.stopPropagation(); setEditingEvent(e); setModalOpen(true) }}
                            className="text-[9px] px-1.5 py-0.5 rounded truncate font-medium cursor-pointer hover:opacity-80 transition-opacity"
                            style={{ backgroundColor: (e.color || "#C9A24B") + "25", color: e.color || "#C9A24B", border: `1px solid ${(e.color || "#C9A24B")}40` }}>
                            {e.title}
                          </div>
                        ))}
                        {dayTasks.slice(0, 1).map(t => (
                          <div key={t.id} className="text-[9px] px-1.5 py-0.5 rounded truncate text-blue bg-blue/10 border border-blue/20">
                            ✓ {t.title}
                          </div>
                        ))}
                        {(dayEvents.length > 2 || dayTasks.length > 1) && (
                          <div className="text-[9px] text-text-muted px-1">
                            +{Math.max(0, dayEvents.length - 2) + Math.max(0, dayTasks.length - 1)} more
                          </div>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          )}

          {view === "list" && (
            <div className="glass-card rounded-2xl divide-y divide-border">
              {monthEvents.length === 0 ? (
                <div className="p-12 text-center">
                  <CalIcon className="h-12 w-12 text-text-muted/30 mx-auto mb-4" />
                  <p className="text-text-muted">No events this month</p>
                  <button onClick={() => openCreate()} className="btn-gold px-5 py-2 text-sm mt-4">Add Event</button>
                </div>
              ) : (
                monthEvents
                  .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
                  .map(e => (
                    <div key={e.id} className="flex items-center gap-4 p-4 hover:bg-surface-highlight/30 transition-colors group">
                      <div className="w-2 h-10 rounded-full shrink-0" style={{ backgroundColor: e.color || "#C9A24B" }} />
                      <div className="w-12 text-center">
                        <div className="text-2xl font-mono font-bold text-text-main">{new Date(e.date).getDate()}</div>
                        <div className="text-[9px] text-text-muted uppercase">{DAYS[new Date(e.date).getDay()]}</div>
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-text-main">{e.title}</p>
                        <div className="flex items-center gap-2 mt-0.5">
                          {!e.allDay && <span className="text-xs text-text-muted">{new Date(e.date).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</span>}
                          {e.category && <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-surface-highlight text-text-muted uppercase tracking-wider">{e.category}</span>}
                        </div>
                      </div>
                      <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button onClick={() => { setEditingEvent(e); setModalOpen(true) }} className="p-1.5 text-text-muted hover:text-gold rounded-lg hover:bg-surface-highlight">
                          <Clock className="h-3.5 w-3.5" />
                        </button>
                        <button onClick={() => remove(e.id)} className="p-1.5 text-text-muted hover:text-red rounded-lg hover:bg-red/10">
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))
              )}
            </div>
          )}
        </div>

        {/* Sidebar: Upcoming Events */}
        <div className="space-y-4">
          <div className="glass-card rounded-2xl p-4">
            <h3 className="section-label mb-3">Upcoming</h3>
            {upcomingEvents.length === 0 ? (
              <p className="text-xs text-text-muted">No upcoming events</p>
            ) : (
              <div className="space-y-2">
                {upcomingEvents.map(e => (
                  <div key={e.id} className="flex gap-3 p-2 rounded-xl hover:bg-surface-highlight/50 cursor-pointer transition-colors"
                    onClick={() => { setEditingEvent(e); setModalOpen(true) }}>
                    <div className="w-1.5 self-stretch rounded-full shrink-0" style={{ backgroundColor: e.color || "#C9A24B" }} />
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-text-main truncate">{e.title}</p>
                      <p className="text-[10px] text-text-muted">
                        {new Date(e.date).toLocaleDateString("en-IN", { day: "2-digit", month: "short" })}
                        {!e.allDay && ` · ${new Date(e.date).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="glass-card rounded-2xl p-4">
            <h3 className="section-label mb-3">Tasks Due This Month</h3>
            {tasksDueThisMonth.length === 0 ? (
              <p className="text-xs text-text-muted">No tasks due</p>
            ) : (
              <div className="space-y-1">
                {tasksDueThisMonth.slice(0, 8).map(t => (
                  <div key={t.id} className="flex items-center gap-2 py-1.5">
                    <div className={`w-1.5 h-1.5 rounded-full shrink-0 ${t.status === "DONE" ? "bg-green" : t.priority === "HIGH" ? "bg-red" : "bg-amber"}`} />
                    <span className={`text-xs truncate ${t.status === "DONE" ? "line-through text-text-muted" : "text-text-main"}`}>{t.title}</span>
                    {t.dueDate && <span className="text-[9px] text-text-muted ml-auto shrink-0">{new Date(t.dueDate).getDate()}</span>}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {modalOpen && (
        <EventModal
          event={editingEvent}
          onSave={handleSave}
          onClose={() => { setModalOpen(false); setEditingEvent(undefined) }}
        />
      )}
    </div>
  )
}
