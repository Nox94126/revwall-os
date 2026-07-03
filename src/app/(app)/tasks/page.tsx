"use client"

import { useState, useMemo } from "react"
import { useTasks, useProjects } from "@/lib/storage-hooks"
import {
  Plus, CheckSquare, LayoutGrid, List, Trash2, Edit2,
  X, Calendar, Flag, FolderKanban, Filter, ChevronDown,
  CheckCircle2, Circle, Clock
} from "lucide-react"
import type { Task, Priority, TaskStatus } from "@/lib/local-storage"

const PRIORITY_CONFIG = {
  HIGH: { color: "text-red", bg: "bg-red/10", border: "border-red/20", label: "High" },
  MEDIUM: { color: "text-amber", bg: "bg-amber/10", border: "border-amber/20", label: "Medium" },
  LOW: { color: "text-green", bg: "bg-green/10", border: "border-green/20", label: "Low" },
}

const STATUS_COLUMNS: { id: TaskStatus; label: string; color: string }[] = [
  { id: "TODO", label: "To Do", color: "text-text-muted" },
  { id: "IN_PROGRESS", label: "In Progress", color: "text-blue" },
  { id: "DONE", label: "Done", color: "text-green" },
]

function TaskCard({ task, projects, onEdit, onDelete, onToggle }: {
  task: Task
  projects: any[]
  onEdit: (t: Task) => void
  onDelete: (id: string) => void
  onToggle: (id: string, status: string) => void
}) {
  const p = PRIORITY_CONFIG[task.priority]
  const project = projects.find(pr => pr.id === task.projectId)

  return (
    <div className={`glass-card rounded-xl p-4 group transition-all duration-200 hover:border-border-highlight ${task.status === "DONE" ? "opacity-60" : ""}`}>
      <div className="flex items-start gap-3">
        <button onClick={() => onToggle(task.id, task.status)} className="mt-0.5 shrink-0 transition-colors">
          {task.status === "DONE"
            ? <CheckCircle2 className="h-5 w-5 text-green" />
            : task.status === "IN_PROGRESS"
            ? <Clock className="h-5 w-5 text-blue" />
            : <Circle className="h-5 w-5 text-text-muted hover:text-text-main" />}
        </button>
        <div className="flex-1 min-w-0">
          <p className={`text-sm font-medium ${task.status === "DONE" ? "line-through text-text-muted" : "text-text-main"}`}>
            {task.title}
          </p>
          <div className="flex items-center gap-2 mt-2 flex-wrap">
            <span className={`inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full border ${p.bg} ${p.color} ${p.border}`}>
              <Flag className="h-2.5 w-2.5" />
              {p.label}
            </span>
            {task.dueDate && (
              <span className="flex items-center gap-1 text-[10px] text-text-muted">
                <Calendar className="h-2.5 w-2.5" />
                {new Date(task.dueDate).toLocaleDateString("en-IN", { day: "2-digit", month: "short" })}
              </span>
            )}
            {project && (
              <span className="flex items-center gap-1 text-[10px] text-purple border border-purple/20 bg-purple/10 px-1.5 py-0.5 rounded-full">
                <FolderKanban className="h-2.5 w-2.5" />
                {project.name}
              </span>
            )}
          </div>
        </div>
        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
          <button onClick={() => onEdit(task)} className="p-1 text-text-muted hover:text-gold rounded">
            <Edit2 className="h-3.5 w-3.5" />
          </button>
          <button onClick={() => onDelete(task.id)} className="p-1 text-text-muted hover:text-red rounded">
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  )
}

function TaskModal({ task, projects, onSave, onClose }: {
  task?: Task
  projects: any[]
  onSave: (data: any) => void
  onClose: () => void
}) {
  const [form, setForm] = useState({
    title: task?.title || "",
    priority: task?.priority || "MEDIUM" as Priority,
    status: task?.status || "TODO" as TaskStatus,
    dueDate: task?.dueDate ? new Date(task.dueDate).toISOString().split("T")[0] : "",
    projectId: task?.projectId || "",
  })
  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setForm(f => ({ ...f, [k]: e.target.value }))

  const handleSave = () => {
    if (!form.title.trim()) return
    onSave({ ...form, dueDate: form.dueDate || undefined, projectId: form.projectId || undefined })
  }

  return (
    <div className="modal-overlay animate-fade-in-scale" onClick={onClose}>
      <div className="modal-card max-w-lg" onClick={e => e.stopPropagation()}>
        <div className="p-6 border-b border-border flex items-center justify-between">
          <h2 className="text-base font-semibold text-text-main">{task ? "Edit Task" : "New Task"}</h2>
          <button onClick={onClose} className="text-text-muted hover:text-text-main"><X className="h-4 w-4" /></button>
        </div>
        <div className="p-6 space-y-4">
          <div>
            <label className="section-label block mb-1.5">Title *</label>
            <input type="text" value={form.title} onChange={set("title")} placeholder="Task description..." className="input-premium w-full" autoFocus />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="section-label block mb-1.5">Priority</label>
              <select value={form.priority} onChange={set("priority")} className="select-premium w-full">
                <option value="LOW">Low</option>
                <option value="MEDIUM">Medium</option>
                <option value="HIGH">High</option>
              </select>
            </div>
            <div>
              <label className="section-label block mb-1.5">Status</label>
              <select value={form.status} onChange={set("status")} className="select-premium w-full">
                <option value="TODO">To Do</option>
                <option value="IN_PROGRESS">In Progress</option>
                <option value="DONE">Done</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="section-label block mb-1.5">Due Date</label>
              <input type="date" value={form.dueDate} onChange={set("dueDate")} className="input-premium w-full" />
            </div>
            <div>
              <label className="section-label block mb-1.5">Project</label>
              <select value={form.projectId} onChange={set("projectId")} className="select-premium w-full">
                <option value="">No Project</option>
                {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
            </div>
          </div>
        </div>
        <div className="p-6 pt-0 flex gap-2">
          <button onClick={handleSave} className="btn-gold px-5 py-2.5 text-sm">
            {task ? "Save Changes" : "Create Task"}
          </button>
          <button onClick={onClose} className="btn-ghost px-5 py-2.5 text-sm">Cancel</button>
        </div>
      </div>
    </div>
  )
}

export default function TasksPage() {
  const { tasks, create, update, remove, toggle } = useTasks()
  const { projects } = useProjects()
  const [view, setView] = useState<"list" | "kanban">("list")
  const [modalOpen, setModalOpen] = useState(false)
  const [editingTask, setEditingTask] = useState<Task | undefined>(undefined)
  const [filterStatus, setFilterStatus] = useState<TaskStatus | "ALL">("ALL")
  const [filterPriority, setFilterPriority] = useState<Priority | "ALL">("ALL")
  const [filterProject, setFilterProject] = useState("")
  const [search, setSearch] = useState("")

  const filtered = useMemo(() => {
    let t = tasks
    if (filterStatus !== "ALL") t = t.filter(x => x.status === filterStatus)
    if (filterPriority !== "ALL") t = t.filter(x => x.priority === filterPriority)
    if (filterProject) t = t.filter(x => x.projectId === filterProject)
    if (search) t = t.filter(x => x.title.toLowerCase().includes(search.toLowerCase()))
    return t
  }, [tasks, filterStatus, filterPriority, filterProject, search])

  const handleSave = (data: any) => {
    if (editingTask) update(editingTask.id, data)
    else create({ ...data, status: data.status || "TODO" })
    setModalOpen(false)
    setEditingTask(undefined)
  }

  const openEdit = (task: Task) => { setEditingTask(task); setModalOpen(true) }
  const openCreate = () => { setEditingTask(undefined); setModalOpen(true) }

  const doneCount = tasks.filter(t => t.status === "DONE").length
  const todoCount = tasks.filter(t => t.status === "TODO").length
  const inProgressCount = tasks.filter(t => t.status === "IN_PROGRESS").length

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-display font-bold uppercase tracking-wide">Tasks</h1>
          <p className="text-xs text-text-muted mt-0.5">{doneCount} done · {inProgressCount} in progress · {todoCount} todo</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex gap-1 bg-surface-highlight p-1 rounded-lg border border-border">
            <button onClick={() => setView("list")} className={`p-1.5 rounded-md transition-colors ${view === "list" ? "bg-background text-text-main shadow-sm" : "text-text-muted hover:text-text-main"}`}>
              <List className="h-4 w-4" />
            </button>
            <button onClick={() => setView("kanban")} className={`p-1.5 rounded-md transition-colors ${view === "kanban" ? "bg-background text-text-main shadow-sm" : "text-text-muted hover:text-text-main"}`}>
              <LayoutGrid className="h-4 w-4" />
            </button>
          </div>
          <button onClick={openCreate} className="btn-gold px-4 py-2 text-sm flex items-center gap-2">
            <Plus className="h-4 w-4" /> New Task
          </button>
        </div>
      </div>

      {/* Progress bar */}
      <div className="glass-card rounded-xl p-4">
        <div className="flex justify-between text-xs text-text-muted mb-2">
          <span>Overall Completion</span>
          <span>{tasks.length > 0 ? Math.round((doneCount / tasks.length) * 100) : 0}%</span>
        </div>
        <div className="progress-bar">
          <div className="progress-fill bg-green" style={{ width: `${tasks.length > 0 ? (doneCount / tasks.length) * 100 : 0}%`, boxShadow: "0 0 8px #4ADE80" }} />
        </div>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-3 flex-wrap">
        <input type="text" placeholder="Search tasks..." value={search} onChange={e => setSearch(e.target.value)} className="input-premium text-sm w-48" />
        <select value={filterStatus} onChange={e => setFilterStatus(e.target.value as any)} className="select-premium text-sm">
          <option value="ALL">All Status</option>
          <option value="TODO">To Do</option>
          <option value="IN_PROGRESS">In Progress</option>
          <option value="DONE">Done</option>
        </select>
        <select value={filterPriority} onChange={e => setFilterPriority(e.target.value as any)} className="select-premium text-sm">
          <option value="ALL">All Priorities</option>
          <option value="HIGH">High</option>
          <option value="MEDIUM">Medium</option>
          <option value="LOW">Low</option>
        </select>
        {projects.length > 0 && (
          <select value={filterProject} onChange={e => setFilterProject(e.target.value)} className="select-premium text-sm">
            <option value="">All Projects</option>
            {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
        )}
        <span className="ml-auto text-xs text-text-muted">{filtered.length} tasks</span>
      </div>

      {/* List View */}
      {view === "list" && (
        <div className="space-y-2">
          {filtered.length === 0 && (
            <div className="glass-card rounded-2xl p-12 text-center">
              <CheckSquare className="h-12 w-12 text-text-muted/30 mx-auto mb-4" />
              <h3 className="text-text-muted font-display text-lg">No tasks found</h3>
              <p className="text-text-dim text-sm mt-1">Create your first task to get started</p>
              <button onClick={openCreate} className="btn-gold px-5 py-2.5 text-sm mt-4">Create Task</button>
            </div>
          )}
          {filtered.map(task => (
            <TaskCard key={task.id} task={task} projects={projects}
              onEdit={openEdit} onDelete={remove} onToggle={toggle} />
          ))}
        </div>
      )}

      {/* Kanban View */}
      {view === "kanban" && (
        <div className="grid grid-cols-3 gap-4">
          {STATUS_COLUMNS.map(col => {
            const colTasks = filtered.filter(t => t.status === col.id)
            return (
              <div key={col.id} className="glass-card rounded-2xl p-4">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <h3 className={`text-sm font-semibold ${col.color}`}>{col.label}</h3>
                    <span className="text-[10px] bg-surface-highlight px-1.5 py-0.5 rounded-full text-text-muted">{colTasks.length}</span>
                  </div>
                  <button onClick={openCreate} className="text-text-muted hover:text-gold transition-colors">
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
                <div className="space-y-2 min-h-[200px]">
                  {colTasks.map(task => (
                    <TaskCard key={task.id} task={task} projects={projects}
                      onEdit={openEdit} onDelete={remove} onToggle={toggle} />
                  ))}
                </div>
              </div>
            )
          })}
        </div>
      )}

      {modalOpen && (
        <TaskModal
          task={editingTask}
          projects={projects}
          onSave={handleSave}
          onClose={() => { setModalOpen(false); setEditingTask(undefined) }}
        />
      )}
    </div>
  )
}
