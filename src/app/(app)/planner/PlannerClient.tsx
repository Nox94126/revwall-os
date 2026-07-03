"use client"

import React, { useState } from "react"
import { useTasks, useProjects } from "@/lib/storage-hooks"
import type { Task, Priority } from "@/lib/local-storage"

const TIME_SLOTS = Array.from({ length: 24 }, (_, i) => {
  const hour = i
  const period = hour >= 12 ? "PM" : "AM"
  const displayHour = hour === 0 ? 12 : hour > 12 ? hour - 12 : hour
  return {
    hour,
    display: `${displayHour} ${period}`,
    time: `${hour.toString().padStart(2, "0")}:00`,
  }
})

export function PlannerClient() {
  const { tasks, create, update, remove, toggle } = useTasks()
  const { projects } = useProjects()
  const [editingSlot, setEditingSlot] = useState<string | null>(null)
  const [newTaskTitle, setNewTaskTitle] = useState("")
  const [newTaskPriority, setNewTaskPriority] = useState<Priority>("MEDIUM")

  const getTasksForSlot = (hour: number) => {
    const today = new Date()
    return tasks.filter((task) => {
      if (!task.scheduledTime) return false
      const scheduledDate = new Date(task.scheduledTime)
      return (
        scheduledDate.getDate() === today.getDate() &&
        scheduledDate.getMonth() === today.getMonth() &&
        scheduledDate.getFullYear() === today.getFullYear() &&
        scheduledDate.getHours() === hour
      )
    })
  }

  const addTaskToSlot = (hour: number) => {
    if (!newTaskTitle.trim()) return

    const today = new Date()
    const scheduledTime = new Date(today)
    scheduledTime.setHours(hour, 0, 0, 0)

    create({
      title: newTaskTitle.trim(),
      priority: newTaskPriority,
      status: "TODO",
      scheduledTime: scheduledTime.toISOString(),
    })
    setNewTaskTitle("")
    setEditingSlot(null)
  }

  return (
    <div className="h-full w-full max-w-5xl mx-auto p-4 sm:p-6">
      <h1 className="text-2xl sm:text-3xl font-display font-semibold mb-6 sm:mb-8 text-text-main">
        Daily Planner
      </h1>

      <div className="flex flex-col gap-4">
        {TIME_SLOTS.map((slot) => {
          const slotTasks = getTasksForSlot(slot.hour)
          return (
            <div key={slot.hour} className="flex gap-3 sm:gap-6">
              <div className="w-16 sm:w-24 flex-shrink-0">
                <span className="text-xs sm:text-sm font-mono text-text-muted">{slot.display}</span>
              </div>
              <div className="flex-1 glass-card rounded-md min-h-[60px] p-3">
                <div className="flex flex-col gap-2">
                  {slotTasks.map((task) => (
                    <TaskInSlot
                      key={task.id}
                      task={task}
                      projects={projects}
                      onToggle={toggle}
                      onUpdate={update}
                      onRemove={remove}
                    />
                  ))}
                  {editingSlot === slot.time ? (
                    <form
                      onSubmit={(e) => {
                        e.preventDefault()
                        addTaskToSlot(slot.hour)
                      }}
                      className="flex flex-col sm:flex-row gap-2"
                    >
                      <input
                        type="text"
                        placeholder="Add a task..."
                        value={newTaskTitle}
                        onChange={(e) => setNewTaskTitle(e.target.value)}
                        className="flex-1 input-premium text-sm py-1.5"
                        autoFocus
                      />
                      <select
                        value={newTaskPriority}
                        onChange={(e) => setNewTaskPriority(e.target.value as Priority)}
                        className="select-premium text-sm py-1.5"
                      >
                        <option value="LOW">Low</option>
                        <option value="MEDIUM">Medium</option>
                        <option value="HIGH">High</option>
                      </select>
                      <button type="submit" className="btn-gold px-3 py-1.5 text-xs">
                        Add
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingSlot(null)}
                        className="btn-ghost px-3 py-1.5 text-xs"
                      >
                        Cancel
                      </button>
                    </form>
                  ) : (
                    <button
                      onClick={() => {
                        setEditingSlot(slot.time)
                        setNewTaskTitle("")
                      }}
                      className="text-left text-text-muted hover:text-text-main text-xs px-1 py-1 transition-colors"
                    >
                      + Add task
                    </button>
                  )}
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

function TaskInSlot({
  task,
  projects,
  onToggle,
  onUpdate,
  onRemove,
}: {
  task: Task
  projects: { id: string; name: string }[]
  onToggle: (id: string, status: string) => void
  onUpdate: (id: string, updates: Partial<Task>) => void
  onRemove: (id: string) => void
}) {
  const [isEditing, setIsEditing] = useState(false)
  const [title, setTitle] = useState(task.title)
  const [priority, setPriority] = useState(task.priority)
  const [projectId, setProjectId] = useState(task.projectId || "")

  const handleToggle = () => onToggle(task.id, task.status)

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault()
    onUpdate(task.id, {
      title,
      priority: priority as Priority,
      projectId: projectId || undefined,
    })
    setIsEditing(false)
  }

  const getPriorityColorClass = (p: string) => {
    if (p === "HIGH") return "text-red shadow-glow-red"
    if (p === "MEDIUM") return "text-amber shadow-glow-amber"
    return "text-text-muted"
  }

  const project = projects.find((p) => p.id === task.projectId)
  const isDone = task.status === "DONE"

  if (isEditing) {
    return (
      <div className="p-3 bg-surface-highlight/50 rounded-md">
        <form onSubmit={handleSave} className="flex flex-col gap-2">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="input-premium text-sm"
            required
          />
          <div className="flex flex-wrap gap-2">
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value as Priority)}
              className="select-premium text-xs"
            >
              <option value="LOW">Low</option>
              <option value="MEDIUM">Medium</option>
              <option value="HIGH">High</option>
            </select>
            <select
              value={projectId}
              onChange={(e) => setProjectId(e.target.value)}
              className="select-premium text-xs"
            >
              <option value="">No Project</option>
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
            <button type="submit" className="btn-gold px-3 py-1 text-xs">
              Save
            </button>
            <button type="button" onClick={() => setIsEditing(false)} className="btn-ghost px-3 py-1 text-xs">
              Cancel
            </button>
            <button
              type="button"
              onClick={() => onRemove(task.id)}
              className="text-red hover:text-red/80 text-xs px-3 py-1"
            >
              Delete
            </button>
          </div>
        </form>
      </div>
    )
  }

  return (
    <div
      className={`p-2 rounded-md border transition-all ${isDone ? "opacity-40 border-border" : "border-border-highlight"}`}
    >
      <div className="flex items-center gap-2">
        <button
          onClick={handleToggle}
          className={`w-4 h-4 rounded border flex items-center justify-center transition-colors ${isDone ? "bg-green border-green text-background" : "border-border hover:border-green"}`}
        >
          {isDone && (
            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" />
            </svg>
          )}
        </button>
        <div className="flex-1 cursor-pointer" onClick={() => setIsEditing(true)}>
          <p className={`text-sm text-text-main ${isDone ? "line-through text-text-muted" : ""}`}>
            {task.title}
          </p>
          <div className="flex gap-2 mt-1 text-xs text-text-muted">
            <span className={`font-semibold ${getPriorityColorClass(task.priority)}`}>
              {task.priority}
            </span>
            {project && (
              <span className="px-1.5 py-0.5 rounded bg-surface-highlight/50">
                {project.name}
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
