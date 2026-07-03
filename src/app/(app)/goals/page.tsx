"use client"

import { useState } from "react"
import { useGoals } from "@/lib/storage-hooks"
import { Plus, X, Target, Check, Edit2, Trash2, Flag } from "lucide-react"
import type { Goal } from "@/lib/local-storage"
import { generateId } from "@/lib/local-storage"

const CATEGORIES = ["Career", "Finance", "Health", "Learning", "Relationships", "Personal", "Trading", "Business"]

function GoalCard({ goal, onEdit, onDelete, onProgress }: { goal: Goal; onEdit: (g: Goal) => void; onDelete: (id: string) => void; onProgress: (id: string, p: number) => void }) {
  return (
    <div className="glass-card rounded-2xl p-5 group transition-all hover:border-border-highlight">
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            {goal.category && (
              <span className="text-[9px] font-semibold uppercase tracking-widest text-gold bg-gold/10 border border-gold/20 px-2 py-0.5 rounded-full">{goal.category}</span>
            )}
          </div>
          <h3 className="text-sm font-semibold text-text-main">{goal.title}</h3>
          {goal.description && <p className="text-xs text-text-muted mt-1 line-clamp-2">{goal.description}</p>}
        </div>
        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity ml-2">
          <button onClick={() => onEdit(goal)} className="p-1.5 text-text-muted hover:text-gold rounded-lg hover:bg-surface-highlight"><Edit2 className="h-3.5 w-3.5" /></button>
          <button onClick={() => onDelete(goal.id)} className="p-1.5 text-text-muted hover:text-red rounded-lg hover:bg-red/10"><Trash2 className="h-3.5 w-3.5" /></button>
        </div>
      </div>

      {/* Progress */}
      <div className="mb-3">
        <div className="flex justify-between text-xs mb-1.5">
          <span className="text-text-muted">Progress</span>
          <span className={`font-mono font-semibold ${goal.progress >= 100 ? "text-green text-glow-green" : goal.progress >= 50 ? "text-gold text-glow-gold" : "text-text-main"}`}>{goal.progress}%</span>
        </div>
        <div className="progress-bar">
          <div className="progress-fill" style={{
            width: `${goal.progress}%`,
            background: goal.progress >= 100 ? "#4ADE80" : `linear-gradient(90deg, #C9A24B, #E8C56B)`,
            boxShadow: goal.progress >= 100 ? "0 0 8px #4ADE80" : "0 0 8px #C9A24B60"
          }} />
        </div>
      </div>

      {/* Quick progress buttons */}
      <div className="flex gap-1">
        {[0, 25, 50, 75, 100].map(p => (
          <button key={p} onClick={() => onProgress(goal.id, p)}
            className={`flex-1 py-1 text-[10px] font-semibold rounded-lg transition-all ${goal.progress === p ? "bg-gold/20 border border-gold/40 text-gold" : "bg-surface-highlight/50 text-text-muted hover:text-text-main hover:bg-surface-highlight"}`}>
            {p}%
          </button>
        ))}
      </div>

      {/* Due date */}
      {goal.targetDate && (
        <p className="text-[10px] text-text-muted mt-3 flex items-center gap-1">
          <Flag className="h-3 w-3" />
          Target: {new Date(goal.targetDate).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}
        </p>
      )}
    </div>
  )
}

function GoalModal({ goal, onSave, onClose }: { goal?: Goal; onSave: (d: any) => void; onClose: () => void }) {
  const [form, setForm] = useState({
    title: goal?.title || "",
    description: goal?.description || "",
    category: goal?.category || "Personal",
    progress: goal?.progress || 0,
    targetDate: goal?.targetDate ? new Date(goal.targetDate).toISOString().split("T")[0] : "",
  })
  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => setForm(f => ({ ...f, [k]: e.target.value }))

  return (
    <div className="modal-overlay animate-fade-in-scale" onClick={onClose}>
      <div className="modal-card max-w-md" onClick={e => e.stopPropagation()}>
        <div className="p-5 border-b border-border flex items-center justify-between">
          <h2 className="text-base font-semibold">{goal ? "Edit Goal" : "New Goal"}</h2>
          <button onClick={onClose}><X className="h-4 w-4 text-text-muted" /></button>
        </div>
        <div className="p-5 space-y-4">
          <div>
            <label className="section-label block mb-1.5">Title *</label>
            <input type="text" value={form.title} onChange={set("title")} className="input-premium w-full" placeholder="Goal title..." autoFocus />
          </div>
          <div>
            <label className="section-label block mb-1.5">Description</label>
            <textarea value={form.description} onChange={set("description")} rows={2} className="input-premium w-full resize-none text-sm" placeholder="What does achieving this goal mean to you?" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="section-label block mb-1.5">Category</label>
              <select value={form.category} onChange={set("category")} className="select-premium w-full text-sm">
                {CATEGORIES.map(c => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="section-label block mb-1.5">Target Date</label>
              <input type="date" value={form.targetDate} onChange={set("targetDate")} className="input-premium w-full text-sm" />
            </div>
          </div>
          <div>
            <label className="section-label block mb-1.5">Starting Progress: {form.progress}%</label>
            <input type="range" min="0" max="100" step="5" value={form.progress}
              onChange={e => setForm(f => ({ ...f, progress: parseInt(e.target.value) }))}
              className="w-full accent-gold" />
          </div>
        </div>
        <div className="p-5 pt-0 flex gap-2">
          <button onClick={() => { if (form.title.trim()) onSave({ ...form, targetDate: form.targetDate || undefined }) }}
            className="btn-gold px-5 py-2.5 text-sm">{goal ? "Save" : "Create Goal"}
          </button>
          <button onClick={onClose} className="btn-ghost px-5 py-2.5 text-sm">Cancel</button>
        </div>
      </div>
    </div>
  )
}

export default function GoalsPage() {
  const { goals, create, update, remove } = useGoals()
  const [modal, setModal] = useState(false)
  const [editing, setEditing] = useState<Goal | undefined>()
  const [filter, setFilter] = useState("ALL")

  const filtered = filter === "ALL" ? goals : filter === "DONE" ? goals.filter(g => g.progress >= 100) : filter === "ACTIVE" ? goals.filter(g => g.progress < 100 && g.progress > 0) : goals.filter(g => g.progress === 0)

  const handleSave = (data: any) => {
    if (editing) update(editing.id, data)
    else create(data)
    setModal(false)
    setEditing(undefined)
  }

  const avgProgress = goals.length > 0 ? Math.round(goals.reduce((s, g) => s + g.progress, 0) / goals.length) : 0

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-display font-bold uppercase tracking-wide">Goals</h1>
          <p className="text-xs text-text-muted mt-0.5">{goals.filter(g => g.progress >= 100).length} achieved · {avgProgress}% avg progress</p>
        </div>
        <button onClick={() => { setEditing(undefined); setModal(true) }} className="btn-gold px-4 py-2 text-sm flex items-center gap-2">
          <Plus className="h-4 w-4" /> New Goal
        </button>
      </div>

      {/* Summary */}
      {goals.length > 0 && (
        <div className="glass-card rounded-xl p-5">
          <div className="flex justify-between text-sm mb-2">
            <span className="text-text-muted">Average Achievement</span>
            <span className="font-mono font-semibold text-gold">{avgProgress}%</span>
          </div>
          <div className="progress-bar h-3">
            <div className="progress-fill" style={{ width: `${avgProgress}%`, background: "linear-gradient(90deg, #C9A24B, #E8C56B)", boxShadow: "0 0 12px #C9A24B60" }} />
          </div>
          <div className="flex gap-4 mt-4 text-xs text-text-muted">
            <span>{goals.length} total</span>
            <span>{goals.filter(g => g.progress >= 100).length} completed</span>
            <span>{goals.filter(g => g.progress > 0 && g.progress < 100).length} in progress</span>
            <span>{goals.filter(g => g.progress === 0).length} not started</span>
          </div>
        </div>
      )}

      {/* Filter */}
      <div className="flex gap-2">
        {["ALL", "ACTIVE", "DONE", "NOT_STARTED"].map(f => (
          <button key={f} onClick={() => setFilter(f)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold uppercase tracking-wider transition-all ${filter === f ? "bg-gold/20 border border-gold/40 text-gold" : "border border-border text-text-muted hover:text-text-main"}`}>
            {f.replace("_", " ")}
          </button>
        ))}
      </div>

      {/* Goal grid */}
      {filtered.length === 0 ? (
        <div className="glass-card rounded-2xl p-12 text-center">
          <Target className="h-12 w-12 text-text-muted/30 mx-auto mb-4" />
          <h3 className="text-text-muted font-display text-lg">No goals yet</h3>
          <p className="text-text-dim text-sm mt-1">Set your first goal and start tracking progress</p>
          <button onClick={() => { setEditing(undefined); setModal(true) }} className="btn-gold px-5 py-2.5 text-sm mt-4">Create Goal</button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map(goal => (
            <GoalCard key={goal.id} goal={goal}
              onEdit={g => { setEditing(g); setModal(true) }}
              onDelete={remove}
              onProgress={(id, p) => update(id, { progress: p })}
            />
          ))}
        </div>
      )}

      {modal && <GoalModal goal={editing} onSave={handleSave} onClose={() => { setModal(false); setEditing(undefined) }} />}
    </div>
  )
}
