"use client"

import { useState, useMemo } from "react"
import { useProjects, useTasks } from "@/lib/storage-hooks"
import {
  Plus, X, FolderKanban, Edit2, Trash2, CheckCircle2,
  Pause, Archive, ChevronRight, Calendar, BarChart3
} from "lucide-react"
import type { Project } from "@/lib/local-storage"

const STATUS_CONFIG: Record<string, { label: string; color: string; bg: string; border: string }> = {
  ACTIVE:    { label: "Active",    color: "text-green",  bg: "bg-green/10",  border: "border-green/20"  },
  COMPLETED: { label: "Completed", color: "text-blue",   bg: "bg-blue/10",   border: "border-blue/20"   },
  PAUSED:    { label: "Paused",    color: "text-amber",  bg: "bg-amber/10",  border: "border-amber/20"  },
  ARCHIVED:  { label: "Archived",  color: "text-text-muted", bg: "bg-surface-highlight", border: "border-border" },
}

const PROJECT_EMOJIS = ["📁", "🚀", "💎", "🏗️", "📈", "🎯", "💡", "🔥", "⚡", "🎨", "📊", "🛠️", "🌟", "💰", "📱", "🤖"]
const PROJECT_COLORS = ["#C9A24B", "#4ADE80", "#38BDF8", "#A78BFA", "#F87171", "#FBBF24", "#2DD4BF", "#F472B6", "#818CF8"]

function ProjectModal({ project, onSave, onClose }: { project?: Project; onSave: (d: any) => void; onClose: () => void }) {
  const [form, setForm] = useState({
    name: project?.name || "",
    description: project?.description || "",
    status: project?.status || "ACTIVE",
    emoji: project?.emoji || "📁",
    color: project?.color || PROJECT_COLORS[0],
    progress: project?.progress || 0,
    dueDate: project?.dueDate ? new Date(project.dueDate).toISOString().split("T")[0] : "",
  })
  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setForm(f => ({ ...f, [k]: e.target.value }))

  const handleSave = () => {
    if (!form.name.trim()) return
    onSave({ ...form, progress: parseInt(String(form.progress)) || 0, dueDate: form.dueDate ? new Date(form.dueDate).toISOString() : undefined })
  }

  return (
    <div className="modal-overlay animate-fade-in-scale" onClick={onClose}>
      <div className="modal-card max-w-lg" onClick={e => e.stopPropagation()}>
        <div className="p-5 border-b border-border flex items-center justify-between">
          <h2 className="text-base font-semibold">{project ? "Edit Project" : "New Project"}</h2>
          <button onClick={onClose}><X className="h-4 w-4 text-text-muted" /></button>
        </div>
        <div className="p-5 space-y-4">
          <div className="flex items-start gap-3">
            <div>
              <label className="section-label block mb-2">Icon</label>
              <div className="flex flex-wrap gap-1.5 max-w-[180px]">
                {PROJECT_EMOJIS.map(e => (
                  <button key={e} onClick={() => setForm(f => ({ ...f, emoji: e }))}
                    className={`w-8 h-8 rounded-lg text-sm flex items-center justify-center transition-all ${form.emoji === e ? "bg-gold/20 border-2 border-gold scale-110" : "bg-surface-highlight hover:bg-surface-elevated border border-border"}`}>
                    {e}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex-1 space-y-3">
              <div>
                <label className="section-label block mb-1.5">Name *</label>
                <input value={form.name} onChange={set("name")} className="input-premium w-full" placeholder="Project name..." autoFocus />
              </div>
              <div>
                <label className="section-label block mb-1.5">Description</label>
                <textarea value={form.description} onChange={set("description")} rows={2} className="input-premium w-full text-sm resize-none" placeholder="Project description..." />
              </div>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="section-label block mb-1.5">Status</label>
              <select value={form.status} onChange={set("status")} className="select-premium w-full text-sm">
                <option value="ACTIVE">Active</option>
                <option value="COMPLETED">Completed</option>
                <option value="PAUSED">Paused</option>
                <option value="ARCHIVED">Archived</option>
              </select>
            </div>
            <div>
              <label className="section-label block mb-1.5">Progress</label>
              <input type="number" min="0" max="100" value={form.progress} onChange={e => setForm(f => ({ ...f, progress: parseInt(e.target.value) || 0 }))} className="input-premium w-full text-sm" />
            </div>
            <div>
              <label className="section-label block mb-1.5">Due Date</label>
              <input type="date" value={form.dueDate} onChange={set("dueDate")} className="input-premium w-full text-sm" />
            </div>
          </div>
          <div>
            <label className="section-label block mb-2">Color</label>
            <div className="flex gap-2">
              {PROJECT_COLORS.map(c => (
                <button key={c} onClick={() => setForm(f => ({ ...f, color: c }))}
                  className={`w-7 h-7 rounded-full transition-all hover:scale-110 ${form.color === c ? "ring-2 ring-white ring-offset-2 ring-offset-background scale-110" : ""}`}
                  style={{ backgroundColor: c }} />
              ))}
            </div>
          </div>
        </div>
        <div className="p-5 pt-0 flex gap-2">
          <button onClick={handleSave} className="btn-gold px-5 py-2.5 text-sm">{project ? "Save" : "Create Project"}</button>
          <button onClick={onClose} className="btn-ghost px-5 py-2.5 text-sm">Cancel</button>
        </div>
      </div>
    </div>
  )
}

export default function ProjectsPage() {
  const { projects, create, update, remove } = useProjects()
  const { tasks } = useTasks()
  const [modal, setModal] = useState(false)
  const [editing, setEditing] = useState<Project | undefined>()
  const [filter, setFilter] = useState<string>("ALL")

  const filtered = filter === "ALL" ? projects : projects.filter(p => p.status === filter)

  const getProjectTasks = (projectId: string) => tasks.filter(t => t.projectId === projectId)

  const handleSave = (data: any) => {
    if (editing) update(editing.id, data)
    else create(data)
    setModal(false)
    setEditing(undefined)
  }

  const activeCount = projects.filter(p => p.status === "ACTIVE").length
  const completedCount = projects.filter(p => p.status === "COMPLETED").length

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-display font-bold uppercase tracking-wide">Projects</h1>
          <p className="text-xs text-text-muted mt-0.5">{activeCount} active · {completedCount} completed</p>
        </div>
        <button onClick={() => { setEditing(undefined); setModal(true) }} className="btn-gold px-4 py-2 text-sm flex items-center gap-2">
          <Plus className="h-4 w-4" /> New Project
        </button>
      </div>

      {/* Filter tabs */}
      <div className="flex gap-2">
        {["ALL", "ACTIVE", "PAUSED", "COMPLETED", "ARCHIVED"].map(f => (
          <button key={f} onClick={() => setFilter(f)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold uppercase tracking-wider transition-all border ${filter === f ? "bg-gold/20 border-gold/40 text-gold" : "border-border text-text-muted hover:text-text-main"}`}>
            {f.replace("_", " ")}
          </button>
        ))}
      </div>

      {/* Projects grid */}
      {filtered.length === 0 ? (
        <div className="glass-card rounded-2xl p-16 text-center">
          <FolderKanban className="h-16 w-16 text-text-muted/20 mx-auto mb-4" />
          <h3 className="text-lg font-display text-text-muted">No projects yet</h3>
          <p className="text-sm text-text-dim mt-1">Organize your work into projects</p>
          <button onClick={() => { setEditing(undefined); setModal(true) }} className="btn-gold px-6 py-2.5 text-sm mt-5">Create Project</button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map(project => {
            const pTasks = getProjectTasks(project.id)
            const doneTasks = pTasks.filter(t => t.status === "DONE").length
            const taskPct = pTasks.length > 0 ? Math.round((doneTasks / pTasks.length) * 100) : 0
            const sc = STATUS_CONFIG[project.status] || STATUS_CONFIG.ACTIVE
            const pct = project.progress || taskPct

            return (
              <div key={project.id} className="glass-card rounded-2xl p-5 group transition-all hover:border-border-highlight">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center text-xl shrink-0"
                      style={{ backgroundColor: (project.color || "#C9A24B") + "15", border: `1px solid ${project.color || "#C9A24B"}30` }}>
                      {project.emoji || "📁"}
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-sm font-semibold text-text-main truncate">{project.name}</h3>
                      <span className={`inline-flex items-center text-[9px] font-semibold px-2 py-0.5 rounded-full ${sc.bg} ${sc.color} ${sc.border} border`}>{sc.label}</span>
                    </div>
                  </div>
                  <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                    <button onClick={() => { setEditing(project); setModal(true) }} className="p-1.5 text-text-muted hover:text-gold rounded-lg hover:bg-surface-highlight"><Edit2 className="h-3.5 w-3.5" /></button>
                    <button onClick={() => remove(project.id)} className="p-1.5 text-text-muted hover:text-red rounded-lg hover:bg-red/10"><Trash2 className="h-3.5 w-3.5" /></button>
                  </div>
                </div>

                {project.description && (
                  <p className="text-xs text-text-muted mb-3 line-clamp-2">{project.description}</p>
                )}

                {/* Progress */}
                <div className="mb-3">
                  <div className="flex justify-between text-xs mb-1.5">
                    <span className="text-text-muted">Progress</span>
                    <span className="font-mono font-semibold" style={{ color: project.color || "#C9A24B" }}>{pct}%</span>
                  </div>
                  <div className="progress-bar">
                    <div className="progress-fill" style={{ width: `${pct}%`, backgroundColor: project.color || "#C9A24B", boxShadow: `0 0 6px ${project.color || "#C9A24B"}60` }} />
                  </div>
                </div>

                {/* Meta */}
                <div className="flex items-center justify-between text-[10px] text-text-muted">
                  <div className="flex items-center gap-3">
                    {pTasks.length > 0 && (
                      <span className="flex items-center gap-1">
                        <CheckCircle2 className="h-3 w-3" />
                        {doneTasks}/{pTasks.length} tasks
                      </span>
                    )}
                    {project.dueDate && (
                      <span className="flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        {new Date(project.dueDate).toLocaleDateString("en-IN", { day: "2-digit", month: "short" })}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {modal && <ProjectModal project={editing} onSave={handleSave} onClose={() => { setModal(false); setEditing(undefined) }} />}
    </div>
  )
}
