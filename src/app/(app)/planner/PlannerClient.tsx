"use client"

import React, { useState } from "react"
import { createTask, toggleTaskComplete, deleteTask, editTask } from "@/app/actions/task-actions"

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

export function PlannerClient({ tasks, projects }: { tasks: any[], projects: any[] }) {
  const [editingSlot, setEditingSlot] = useState<string | null>(null)
  const [newTaskTitle, setNewTaskTitle] = useState("")
  const [newTaskPriority, setNewTaskPriority] = useState("MEDIUM")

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

  const addTaskToSlot = async (hour: number) => {
    if (!newTaskTitle.trim()) return

    const today = new Date()
    const scheduledTime = new Date(today)
    scheduledTime.setHours(hour, 0, 0, 0)

    const formData = new FormData()
    formData.append("title", newTaskTitle)
    formData.append("priority", newTaskPriority)
    formData.append("scheduledTime", scheduledTime.toISOString())

    await createTask(formData)
    setNewTaskTitle("")
    setEditingSlot(null)
  }

  return (
    <div className="h-full w-full max-w-5xl mx-auto p-6">
      <h1 className="text-3xl font-display font-semibold mb-8 text-white">
        Daily Planner
      </h1>

      <div className="flex flex-col gap-4">
        {TIME_SLOTS.map((slot) => {
          const slotTasks = getTasksForSlot(slot.hour)
          return (
            <div key={slot.hour} className="flex gap-6">
              <div className="w-24 flex-shrink-0">
                <span className="text-sm font-mono text-gray-400">{slot.display}</span>
              </div>
              <div className="flex-1 glass-card rounded-md min-h-[60px] p-3">
                <div className="flex flex-col gap-2">
                  {slotTasks.map((task) => (
                    <TaskInSlot
                      key={task.id}
                      task={task}
                      projects={projects}
                    />
                  ))}
                  {editingSlot === slot.time ? (
                    <form
                      onSubmit={(e) => {
                        e.preventDefault()
                        addTaskToSlot(slot.hour)
                      }}
                      className="flex gap-2"
                    >
                      <input
                        type="text"
                        placeholder="Add a task..."
                        value={newTaskTitle}
                        onChange={(e) => setNewTaskTitle(e.target.value)}
                        className="flex-1 bg-background border border-border rounded-md px-3 py-1.5 text-sm text-white focus:outline-none focus:border-purple-400"
                        autoFocus
                      />
                      <select
                        value={newTaskPriority}
                        onChange={(e) => setNewTaskPriority(e.target.value)}
                        className="bg-background border border-border rounded-md px-3 py-1.5 text-sm text-white focus:outline-none focus:border-purple-400"
                      >
                        <option value="LOW">Low</option>
                        <option value="MEDIUM">Medium</option>
                        <option value="HIGH">High</option>
                      </select>
                      <button
                        type="submit"
                        className="bg-purple-500 text-white text-xs font-bold px-3 py-1.5 rounded-md hover:bg-purple-400 transition-colors cursor-pointer"
                      >
                        Add
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingSlot(null)}
                        className="text-gray-400 hover:text-white text-xs px-3 py-1.5 transition-colors cursor-pointer"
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
                      className="text-left text-gray-500 hover:text-white text-xs px-1 py-1 transition-colors cursor-pointer"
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

function TaskInSlot({ task, projects }: { task: any; projects: any[] }) {
  const [isEditing, setIsEditing] = useState(false)
  const [optimisticStatus, setOptimisticStatus] = useState(task.status)
  const [title, setTitle] = useState(task.title)
  const [priority, setPriority] = useState(task.priority)
  const [projectId, setProjectId] = useState(task.projectId || "")

  const handleToggle = async () => {
    const newStatus = optimisticStatus === "DONE" ? "TODO" : "DONE"
    setOptimisticStatus(newStatus)
    await toggleTaskComplete(task.id, optimisticStatus)
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    await editTask(task.id, { title, priority, projectId })
    setIsEditing(false)
  }

  const getPriorityColorClass = (priority: string) => {
    if (priority === "HIGH") return "text-red-400 shadow-glow-red"
    if (priority === "MEDIUM") return "text-amber-400 shadow-glow-amber"
    return "text-gray-400"
  }

  const project = projects.find((p) => p.id === task.projectId)

  if (isEditing) {
    return (
      <div className="p-3 bg-surface-highlight/50 rounded-md">
        <form onSubmit={handleSave} className="flex flex-col gap-2">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full bg-background border border-border rounded-md px-2 py-1 text-sm text-white focus:outline-none focus:border-purple-400"
            required
          />
          <div className="flex gap-2">
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
              className="bg-background border border-border rounded-md px-2 py-1 text-xs text-white focus:outline-none focus:border-purple-400"
            >
              <option value="LOW">Low</option>
              <option value="MEDIUM">Medium</option>
              <option value="HIGH">High</option>
            </select>
            <select
              value={projectId}
              onChange={(e) => setProjectId(e.target.value)}
              className="bg-background border border-border rounded-md px-2 py-1 text-xs text-white focus:outline-none focus:border-purple-400"
            >
              <option value="">No Project</option>
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
            <button
              type="submit"
              className="bg-purple-500 text-white text-xs font-bold px-3 py-1 rounded-md hover:bg-purple-400 transition-colors cursor-pointer"
            >
              Save
            </button>
            <button
              type="button"
              onClick={() => setIsEditing(false)}
              className="text-gray-400 hover:text-white text-xs px-3 py-1 transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => deleteTask(task.id)}
              className="text-red-400 hover:text-red-300 text-xs px-3 py-1 transition-colors cursor-pointer"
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
      className={`p-2 rounded-md border transition-all ${optimisticStatus === "DONE" ? "opacity-40 border-gray-700" : "border-gray-600"}`}
    >
      <div className="flex items-center gap-2">
        <button
          onClick={handleToggle}
          className={`w-4 h-4 rounded border flex items-center justify-center transition-colors cursor-pointer ${optimisticStatus === "DONE" ? "bg-green-500 border-green-500 text-slate-900" : "border-gray-500 hover:border-green-500"}`}
        >
          {optimisticStatus === "DONE" && (
            <svg
              className="w-3 h-3"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="3"
                d="M5 13l4 4L19 7"
              />
            </svg>
          )}
        </button>
        <div className="flex-1 cursor-pointer" onClick={() => setIsEditing(true)}>
          <p className={`text-sm text-white ${optimisticStatus === "DONE" ? "line-through text-gray-400" : ""}`}>
            {task.title}
          </p>
          <div className="flex gap-2 mt-1 text-xs text-gray-500">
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
