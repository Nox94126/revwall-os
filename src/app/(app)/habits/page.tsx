"use client"

import { useState, useMemo } from "react"
import { useHabits } from "@/lib/storage-hooks"
import { Plus, X, Activity, Flame, Check, Edit2, Trash2 } from "lucide-react"
import type { Habit } from "@/lib/local-storage"

const HABIT_COLORS = [
  "#C9A24B", "#A78BFA", "#38BDF8", "#4ADE80", "#F87171",
  "#FBBF24", "#2DD4BF", "#F472B6", "#818CF8", "#34D399"
]
const HABIT_ICONS = ["🎯", "💪", "📚", "🧘", "🏃", "💧", "🥗", "😴", "🧠", "✍️", "💰", "📈", "🎨", "🎵", "🤝"]
const HABIT_CATEGORIES = ["Health", "Fitness", "Learning", "Mindfulness", "Finance", "Productivity", "Social", "Creative"]

function getLast7Days() {
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date()
    d.setDate(d.getDate() - (6 - i))
    return d.toISOString().split("T")[0]
  })
}

function getStreakCount(logs: any[], dates: string[]) {
  let streak = 0
  const today = new Date().toISOString().split("T")[0]
  for (let i = 0; i <= 365; i++) {
    const d = new Date()
    d.setDate(d.getDate() - i)
    const dateStr = d.toISOString().split("T")[0]
    if (logs?.some(l => l.date === dateStr && l.completed)) streak++
    else if (i > 0) break
  }
  return streak
}

function HabitModal({ habit, onSave, onClose }: { habit?: Habit; onSave: (d: any) => void; onClose: () => void }) {
  const [form, setForm] = useState({
    name: habit?.name || "",
    frequency: habit?.frequency || "DAILY",
    category: habit?.category || "Health",
    color: habit?.color || HABIT_COLORS[0],
    icon: habit?.icon || "🎯",
  })

  return (
    <div className="modal-overlay animate-fade-in-scale" onClick={onClose}>
      <div className="modal-card max-w-md" onClick={e => e.stopPropagation()}>
        <div className="p-5 border-b border-border flex items-center justify-between">
          <h2 className="text-base font-semibold">{habit ? "Edit Habit" : "New Habit"}</h2>
          <button onClick={onClose}><X className="h-4 w-4 text-text-muted" /></button>
        </div>
        <div className="p-5 space-y-4">
          <div>
            <label className="section-label block mb-1.5">Habit Name *</label>
            <input type="text" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
              className="input-premium w-full" placeholder="e.g. Morning workout, Read 30 min..." autoFocus />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="section-label block mb-1.5">Frequency</label>
              <select value={form.frequency} onChange={e => setForm(f => ({ ...f, frequency: e.target.value as any }))} className="select-premium w-full text-sm">
                <option value="DAILY">Daily</option>
                <option value="WEEKLY">Weekly</option>
              </select>
            </div>
            <div>
              <label className="section-label block mb-1.5">Category</label>
              <select value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))} className="select-premium w-full text-sm">
                {HABIT_CATEGORIES.map(c => <option key={c}>{c}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label className="section-label block mb-2">Icon</label>
            <div className="flex flex-wrap gap-2">
              {HABIT_ICONS.map(icon => (
                <button key={icon} onClick={() => setForm(f => ({ ...f, icon }))}
                  className={`w-9 h-9 rounded-xl text-lg flex items-center justify-center transition-all ${form.icon === icon ? "bg-gold/20 border-2 border-gold scale-110" : "bg-surface-highlight hover:bg-surface-elevated border border-border"}`}>
                  {icon}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="section-label block mb-2">Color</label>
            <div className="flex gap-2 flex-wrap">
              {HABIT_COLORS.map(c => (
                <button key={c} onClick={() => setForm(f => ({ ...f, color: c }))}
                  className={`w-7 h-7 rounded-full transition-all hover:scale-110 ${form.color === c ? "ring-2 ring-white ring-offset-2 ring-offset-background scale-110" : ""}`}
                  style={{ backgroundColor: c }} />
              ))}
            </div>
          </div>
        </div>
        <div className="p-5 pt-0 flex gap-2">
          <button onClick={() => { if (form.name.trim()) onSave(form) }} className="btn-gold px-5 py-2.5 text-sm">
            {habit ? "Save" : "Create Habit"}
          </button>
          <button onClick={onClose} className="btn-ghost px-5 py-2.5 text-sm">Cancel</button>
        </div>
      </div>
    </div>
  )
}

export default function HabitsPage() {
  const { habits, create, update, remove, toggleLog } = useHabits()
  const [modal, setModal] = useState(false)
  const [editing, setEditing] = useState<Habit | undefined>()

  const last7 = getLast7Days()
  const today = new Date().toISOString().split("T")[0]

  const totalCompletedToday = habits.filter(h =>
    h.logs?.some(l => l.date === today && l.completed)
  ).length

  const handleSave = (data: any) => {
    if (editing) update(editing.id, data)
    else create(data)
    setModal(false)
    setEditing(undefined)
  }

  const openCreate = () => { setEditing(undefined); setModal(true) }
  const openEdit = (habit: Habit) => { setEditing(habit); setModal(true) }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-display font-bold uppercase tracking-wide">Habits</h1>
          <p className="text-xs text-text-muted mt-0.5">{totalCompletedToday}/{habits.length} completed today</p>
        </div>
        <button onClick={openCreate} className="btn-gold px-4 py-2 text-sm flex items-center gap-2">
          <Plus className="h-4 w-4" /> New Habit
        </button>
      </div>

      {/* Today's summary */}
      {habits.length > 0 && (
        <div className="glass-card rounded-xl p-4 flex items-center gap-4">
          <div className="flex-1">
            <div className="flex justify-between mb-2 text-xs">
              <span className="text-text-muted">Today's Progress</span>
              <span className="font-mono font-semibold text-gold">{habits.length > 0 ? Math.round((totalCompletedToday / habits.length) * 100) : 0}%</span>
            </div>
            <div className="progress-bar h-2">
              <div className="progress-fill bg-green" style={{
                width: `${habits.length > 0 ? (totalCompletedToday / habits.length) * 100 : 0}%`,
                boxShadow: "0 0 8px #4ADE80"
              }} />
            </div>
          </div>
          <div className="text-center px-4 border-l border-border">
            <div className="text-2xl font-mono font-bold text-text-main">{totalCompletedToday}</div>
            <div className="text-[10px] text-text-muted uppercase tracking-wider">Done Today</div>
          </div>
        </div>
      )}

      {/* Habit Grid */}
      {habits.length === 0 ? (
        <div className="glass-card rounded-2xl p-12 text-center">
          <Activity className="h-12 w-12 text-text-muted/30 mx-auto mb-4" />
          <h3 className="text-text-muted font-display text-lg">No habits yet</h3>
          <p className="text-text-dim text-sm mt-1">Build powerful daily routines</p>
          <button onClick={openCreate} className="btn-gold px-5 py-2.5 text-sm mt-4">Create First Habit</button>
        </div>
      ) : (
        <div className="space-y-3">
          {/* 7-day header */}
          <div className="glass-card rounded-2xl overflow-hidden">
            <div className="grid grid-cols-[1fr_repeat(7,40px)_80px_80px] gap-0 items-center border-b border-border px-5 py-2">
              <div className="section-label">Habit</div>
              {last7.map(d => (
                <div key={d} className="text-center">
                  <div className="text-[9px] text-text-muted uppercase">{["Sun","Mon","Tue","Wed","Thu","Fri","Sat"][new Date(d).getDay()]}</div>
                  <div className={`text-[11px] font-mono font-semibold ${d === today ? "text-gold" : "text-text-muted"}`}>{new Date(d).getDate()}</div>
                </div>
              ))}
              <div className="section-label text-center">Streak</div>
              <div className="section-label text-center">Actions</div>
            </div>

            {habits.map(habit => {
              const streak = getStreakCount(habit.logs || [], last7)
              return (
                <div key={habit.id} className="grid grid-cols-[1fr_repeat(7,40px)_80px_80px] gap-0 items-center px-5 py-3 border-b border-border/50 last:border-0 hover:bg-surface-highlight/20 transition-colors group">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="text-lg">{habit.icon || "🎯"}</span>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-text-main truncate">{habit.name}</p>
                      <p className="text-[10px] text-text-muted">{habit.frequency === "DAILY" ? "Daily" : "Weekly"}</p>
                    </div>
                  </div>

                  {last7.map(date => {
                    const done = habit.logs?.some(l => l.date === date && l.completed)
                    const isToday = date === today
                    return (
                      <div key={date} className="flex justify-center">
                        <button
                          onClick={() => toggleLog(habit.id, date, !done)}
                          className={`w-7 h-7 rounded-lg transition-all duration-200 flex items-center justify-center ${done ? "shadow-sm scale-105" : "hover:scale-105 bg-surface-highlight/50 hover:bg-surface-highlight"} ${isToday ? "ring-1" : ""}`}
                          style={done ? { backgroundColor: (habit.color || "#C9A24B") + "30", border: `1px solid ${habit.color || "#C9A24B"}50` } : undefined}
                        >
                          {done ? <Check className="h-3.5 w-3.5" style={{ color: habit.color || "#C9A24B" }} /> : (
                            <span className={`w-2 h-2 rounded-full ${isToday ? "bg-border-highlight" : "bg-border"}`} />
                          )}
                        </button>
                      </div>
                    )
                  })}

                  <div className="flex items-center justify-center gap-1">
                    {streak > 0 && <Flame className="h-3.5 w-3.5 text-amber" />}
                    <span className={`text-sm font-mono font-bold ${streak > 0 ? "text-amber" : "text-text-muted"}`}>{streak}</span>
                  </div>

                  <div className="flex justify-center gap-0.5">
                    <button onClick={() => openEdit(habit)} className="p-1.5 text-text-muted hover:text-gold rounded-lg hover:bg-gold/10 transition-colors opacity-0 group-hover:opacity-100">
                      <Edit2 className="h-3.5 w-3.5" />
                    </button>
                    <button onClick={() => remove(habit.id)} className="p-1.5 text-text-muted hover:text-red rounded-lg hover:bg-red/10 transition-colors opacity-0 group-hover:opacity-100">
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {modal && <HabitModal habit={editing} onSave={handleSave} onClose={() => { setModal(false); setEditing(undefined) }} />}
    </div>
  )
}
