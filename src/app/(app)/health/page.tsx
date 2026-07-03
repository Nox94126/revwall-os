"use client"

import { useState, useMemo } from "react"
import { useHealth } from "@/lib/storage-hooks"
import {
  Plus, X, HeartPulse, Dumbbell, BookOpen, Trash2,
  Flame, Clock, Activity, TrendingUp, Star
} from "lucide-react"
import type { WorkoutLog, ReadingItem } from "@/lib/local-storage"

const WORKOUT_TYPES = ["Strength", "Cardio", "HIIT", "Yoga", "Swimming", "Running", "Cycling", "Boxing", "Stretching", "Other"]

function WorkoutModal({ onSave, onClose }: { onSave: (d: any) => void; onClose: () => void }) {
  const [form, setForm] = useState({
    type: "Strength",
    duration: "45",
    calories: "300",
    exercises: "",
    notes: "",
    date: new Date().toISOString().split("T")[0],
  })
  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setForm(f => ({ ...f, [k]: e.target.value }))

  const handleSave = () => {
    if (!form.type) return
    onSave({
      type: form.type,
      duration: parseInt(form.duration) || 0,
      calories: parseInt(form.calories) || 0,
      exercises: form.exercises ? form.exercises.split(",").map(e => e.trim()).filter(Boolean) : [],
      notes: form.notes,
      date: new Date(form.date).toISOString(),
    })
  }

  return (
    <div className="modal-overlay animate-fade-in-scale" onClick={onClose}>
      <div className="modal-card max-w-md" onClick={e => e.stopPropagation()}>
        <div className="p-5 border-b border-border flex items-center justify-between">
          <h2 className="text-base font-semibold">Log Workout</h2>
          <button onClick={onClose}><X className="h-4 w-4 text-text-muted" /></button>
        </div>
        <div className="p-5 space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="section-label block mb-1.5">Type</label>
              <select value={form.type} onChange={set("type")} className="select-premium w-full text-sm">
                {WORKOUT_TYPES.map(t => <option key={t}>{t}</option>)}
              </select>
            </div>
            <div>
              <label className="section-label block mb-1.5">Date</label>
              <input type="date" value={form.date} onChange={set("date")} className="input-premium w-full text-sm" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="section-label block mb-1.5">Duration (min)</label>
              <input type="number" value={form.duration} onChange={set("duration")} className="input-premium w-full text-sm" />
            </div>
            <div>
              <label className="section-label block mb-1.5">Calories</label>
              <input type="number" value={form.calories} onChange={set("calories")} className="input-premium w-full text-sm" />
            </div>
          </div>
          <div>
            <label className="section-label block mb-1.5">Exercises</label>
            <input value={form.exercises} onChange={set("exercises")} className="input-premium w-full text-sm" placeholder="Bench press, Squats, Deadlifts..." />
          </div>
          <div>
            <label className="section-label block mb-1.5">Notes</label>
            <textarea value={form.notes} onChange={set("notes")} rows={2} className="input-premium w-full text-sm resize-none" placeholder="How was the session?" />
          </div>
        </div>
        <div className="p-5 pt-0 flex gap-2">
          <button onClick={handleSave} className="btn-gold px-5 py-2.5 text-sm">Log Workout</button>
          <button onClick={onClose} className="btn-ghost px-5 py-2.5 text-sm">Cancel</button>
        </div>
      </div>
    </div>
  )
}

function ReadingModal({ item, onSave, onClose }: { item?: ReadingItem; onSave: (d: any) => void; onClose: () => void }) {
  const [form, setForm] = useState({
    title: item?.title || "",
    author: item?.author || "",
    status: item?.status || "TO_READ",
    currentPage: item?.currentPage?.toString() || "0",
    totalPages: item?.totalPages?.toString() || "0",
    rating: item?.rating || 0,
    notes: item?.notes || "",
  })
  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setForm(f => ({ ...f, [k]: e.target.value }))

  const handleSave = () => {
    if (!form.title.trim()) return
    onSave({
      ...form,
      currentPage: parseInt(form.currentPage) || 0,
      totalPages: parseInt(form.totalPages) || 0,
    })
  }

  return (
    <div className="modal-overlay animate-fade-in-scale" onClick={onClose}>
      <div className="modal-card max-w-md" onClick={e => e.stopPropagation()}>
        <div className="p-5 border-b border-border flex items-center justify-between">
          <h2 className="text-base font-semibold">{item ? "Edit Book" : "Add Book"}</h2>
          <button onClick={onClose}><X className="h-4 w-4 text-text-muted" /></button>
        </div>
        <div className="p-5 space-y-3">
          <div>
            <label className="section-label block mb-1.5">Title *</label>
            <input value={form.title} onChange={set("title")} className="input-premium w-full" placeholder="Book title" autoFocus />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="section-label block mb-1.5">Author</label>
              <input value={form.author} onChange={set("author")} className="input-premium w-full text-sm" placeholder="Author name" />
            </div>
            <div>
              <label className="section-label block mb-1.5">Status</label>
              <select value={form.status} onChange={set("status")} className="select-premium w-full text-sm">
                <option value="TO_READ">To Read</option>
                <option value="READING">Reading</option>
                <option value="COMPLETED">Completed</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="section-label block mb-1.5">Current Page</label>
              <input type="number" value={form.currentPage} onChange={set("currentPage")} className="input-premium w-full text-sm" />
            </div>
            <div>
              <label className="section-label block mb-1.5">Total Pages</label>
              <input type="number" value={form.totalPages} onChange={set("totalPages")} className="input-premium w-full text-sm" />
            </div>
          </div>
          <div>
            <label className="section-label block mb-2">Rating</label>
            <div className="flex gap-1">
              {[1, 2, 3, 4, 5].map(r => (
                <button key={r} onClick={() => setForm(f => ({ ...f, rating: r }))}
                  className="transition-all hover:scale-110">
                  <Star className={`h-6 w-6 ${form.rating >= r ? "text-gold fill-gold" : "text-text-muted"}`} />
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="section-label block mb-1.5">Notes</label>
            <textarea value={form.notes} onChange={set("notes")} rows={2} className="input-premium w-full text-sm resize-none" placeholder="Your thoughts..." />
          </div>
        </div>
        <div className="p-5 pt-0 flex gap-2">
          <button onClick={handleSave} className="btn-gold px-5 py-2.5 text-sm">{item ? "Save" : "Add Book"}</button>
          <button onClick={onClose} className="btn-ghost px-5 py-2.5 text-sm">Cancel</button>
        </div>
      </div>
    </div>
  )
}

export default function HealthPage() {
  const { workouts, readingItems, createWorkout, createReadingItem, updateReadingItem, deleteWorkout } = useHealth()
  const [tab, setTab] = useState<"fitness" | "reading">("fitness")
  const [workoutModal, setWorkoutModal] = useState(false)
  const [readingModal, setReadingModal] = useState(false)
  const [editingBook, setEditingBook] = useState<ReadingItem | undefined>()

  // Fitness Stats
  const thisWeekWorkouts = useMemo(() => {
    const weekStart = new Date()
    weekStart.setDate(weekStart.getDate() - weekStart.getDay())
    weekStart.setHours(0, 0, 0, 0)
    return workouts.filter(w => new Date(w.date) >= weekStart)
  }, [workouts])

  const totalMinutes = thisWeekWorkouts.reduce((s, w) => s + (w.duration || 0), 0)
  const totalCalories = thisWeekWorkouts.reduce((s, w) => s + (w.calories || 0), 0)

  // Reading Stats
  const reading = readingItems.filter(r => r.status === "READING")
  const completed = readingItems.filter(r => r.status === "COMPLETED")

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-display font-bold uppercase tracking-wide">Health Hub</h1>
          <p className="text-xs text-text-muted mt-0.5">Fitness & Reading Tracker</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex gap-1 bg-surface-highlight p-1 rounded-lg border border-border">
            <button onClick={() => setTab("fitness")} className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-all ${tab === "fitness" ? "bg-background text-text-main" : "text-text-muted hover:text-text-main"}`}>
              <Dumbbell className="h-3.5 w-3.5" /> Fitness
            </button>
            <button onClick={() => setTab("reading")} className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-all ${tab === "reading" ? "bg-background text-text-main" : "text-text-muted hover:text-text-main"}`}>
              <BookOpen className="h-3.5 w-3.5" /> Reading
            </button>
          </div>
          <button onClick={() => tab === "fitness" ? setWorkoutModal(true) : setReadingModal(true)}
            className="btn-gold px-4 py-2 text-sm flex items-center gap-2">
            <Plus className="h-4 w-4" /> {tab === "fitness" ? "Log Workout" : "Add Book"}
          </button>
        </div>
      </div>

      {/* FITNESS TAB */}
      {tab === "fitness" && (
        <>
          {/* Stats */}
          <div className="grid grid-cols-4 gap-4">
            {[
              { label: "This Week", value: `${thisWeekWorkouts.length} sessions`, icon: Activity, color: "#4ADE80", border: "border-green/20" },
              { label: "Total Minutes", value: `${totalMinutes} min`, icon: Clock, color: "#38BDF8", border: "border-blue/20" },
              { label: "Calories Burned", value: `${totalCalories} kcal`, icon: Flame, color: "#F87171", border: "border-red/20" },
              { label: "All Time", value: `${workouts.length} sessions`, icon: TrendingUp, color: "#C9A24B", border: "border-gold/20" },
            ].map(s => (
              <div key={s.label} className={`glass-card rounded-xl p-4 border ${s.border}`}>
                <div className="flex items-center justify-between mb-2">
                  <span className="section-label">{s.label}</span>
                  <s.icon className="h-4 w-4" style={{ color: s.color }} />
                </div>
                <p className="text-lg font-mono font-bold" style={{ color: s.color }}>{s.value}</p>
              </div>
            ))}
          </div>

          {/* Workout Log */}
          {workouts.length === 0 ? (
            <div className="glass-card rounded-2xl p-16 text-center">
              <Dumbbell className="h-16 w-16 text-text-muted/20 mx-auto mb-4" />
              <h3 className="text-lg font-display text-text-muted">No workouts logged</h3>
              <p className="text-sm text-text-dim mt-1">Start tracking your fitness journey</p>
              <button onClick={() => setWorkoutModal(true)} className="btn-gold px-6 py-2.5 text-sm mt-5">Log First Workout</button>
            </div>
          ) : (
            <div className="glass-card rounded-2xl overflow-hidden">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Type</th>
                    <th>Duration</th>
                    <th>Calories</th>
                    <th>Exercises</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {workouts.map(w => (
                    <tr key={w.id}>
                      <td className="font-mono text-sm">{new Date(w.date).toLocaleDateString("en-IN", { day: "2-digit", month: "short" })}</td>
                      <td>
                        <span className="text-xs font-semibold bg-green/10 text-green border border-green/20 px-2 py-0.5 rounded-full">{w.type}</span>
                      </td>
                      <td className="font-mono text-sm text-blue">{w.duration}min</td>
                      <td className="font-mono text-sm text-red">{w.calories}kcal</td>
                      <td className="text-xs text-text-muted max-w-xs truncate">{(w.exercises || []).join(", ") || "—"}</td>
                      <td>
                        <button onClick={() => deleteWorkout(w.id)} className="p-1.5 text-text-muted hover:text-red rounded-lg hover:bg-red/10 transition-colors">
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}

      {/* READING TAB */}
      {tab === "reading" && (
        <>
          {/* Stats */}
          <div className="grid grid-cols-3 gap-4">
            <div className="glass-card rounded-xl p-4 border border-blue/20">
              <span className="section-label block mb-2">Currently Reading</span>
              <p className="text-2xl font-mono font-bold text-blue">{reading.length}</p>
            </div>
            <div className="glass-card rounded-xl p-4 border border-green/20">
              <span className="section-label block mb-2">Completed</span>
              <p className="text-2xl font-mono font-bold text-green">{completed.length}</p>
            </div>
            <div className="glass-card rounded-xl p-4 border border-gold/20">
              <span className="section-label block mb-2">Total Books</span>
              <p className="text-2xl font-mono font-bold text-gold">{readingItems.length}</p>
            </div>
          </div>

          {/* Book List */}
          {readingItems.length === 0 ? (
            <div className="glass-card rounded-2xl p-16 text-center">
              <BookOpen className="h-16 w-16 text-text-muted/20 mx-auto mb-4" />
              <h3 className="text-lg font-display text-text-muted">No books yet</h3>
              <p className="text-sm text-text-dim mt-1">Track your reading progress</p>
              <button onClick={() => setReadingModal(true)} className="btn-gold px-6 py-2.5 text-sm mt-5">Add First Book</button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {readingItems.map(book => {
                const pct = book.totalPages && book.totalPages > 0 ? Math.round((book.currentPage || 0) / book.totalPages * 100) : 0
                const statusColor = book.status === "COMPLETED" ? "text-green" : book.status === "READING" ? "text-blue" : "text-text-muted"
                return (
                  <div key={book.id} className="glass-card rounded-xl p-4 group hover:border-border-highlight transition-all cursor-pointer"
                    onClick={() => { setEditingBook(book); setReadingModal(true) }}>
                    <div className="flex items-start justify-between mb-2">
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold text-text-main truncate">{book.title}</p>
                        {book.author && <p className="text-xs text-text-muted">{book.author}</p>}
                      </div>
                      <span className={`text-[9px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full ${statusColor} bg-current/10 border border-current/20`}>{book.status?.replace("_", " ")}</span>
                    </div>
                    {book.totalPages && book.totalPages > 0 && (
                      <div className="mb-2">
                        <div className="flex justify-between text-[10px] mb-1">
                          <span className="text-text-muted">Page {book.currentPage || 0}/{book.totalPages}</span>
                          <span className="text-blue font-mono">{pct}%</span>
                        </div>
                        <div className="progress-bar">
                          <div className="progress-fill bg-blue" style={{ width: `${pct}%`, boxShadow: "0 0 6px #38BDF860" }} />
                        </div>
                      </div>
                    )}
                    {book.rating && book.rating > 0 && (
                      <div className="flex gap-0.5">
                        {[1, 2, 3, 4, 5].map(r => (
                          <Star key={r} className={`h-3.5 w-3.5 ${book.rating! >= r ? "text-gold fill-gold" : "text-text-muted/30"}`} />
                        ))}
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          )}
        </>
      )}

      {workoutModal && <WorkoutModal onSave={d => { createWorkout(d); setWorkoutModal(false) }} onClose={() => setWorkoutModal(false)} />}
      {readingModal && <ReadingModal item={editingBook} onSave={d => {
        if (editingBook) updateReadingItem(editingBook.id, d)
        else createReadingItem(d)
        setReadingModal(false)
        setEditingBook(undefined)
      }} onClose={() => { setReadingModal(false); setEditingBook(undefined) }} />}
    </div>
  )
}
