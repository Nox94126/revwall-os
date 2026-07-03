"use client"

import { useState } from "react"
import { toggleTaskComplete, deleteTask, editTask } from "@/app/actions/task-actions"

export function TaskItem({ task, projects }: { task: any, projects: any[] }) {
  const [isEditing, setIsEditing] = useState(false)
  const [optimisticStatus, setOptimisticStatus] = useState(task.status)
  const [title, setTitle] = useState(task.title)
  const [priority, setPriority] = useState(task.priority)
  const [dueDate, setDueDate] = useState(task.dueDate ? new Date(task.dueDate).toISOString().split('T')[0] : '')
  const [projectId, setProjectId] = useState(task.projectId || '')

  // Optimistic toggle — updates UI instantly, syncs to DB in background
  const handleToggle = async () => {
    const newStatus = optimisticStatus === 'DONE' ? 'TODO' : 'DONE'
    setOptimisticStatus(newStatus)
    await toggleTaskComplete(task.id, optimisticStatus)
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    await editTask(task.id, { title, priority, dueDate, projectId })
    setIsEditing(false)
  }

  if (isEditing) {
    return (
      <div className="p-4 bg-surface-highlight/50 transition-colors">
        <form onSubmit={handleSave} className="flex flex-col gap-3">
          <input 
            type="text" 
            value={title} 
            onChange={(e) => setTitle(e.target.value)} 
            className="w-full bg-background border border-border rounded-md px-3 py-1.5 text-text-main text-sm focus:outline-none focus:border-gold"
            required 
          />
          <div className="flex gap-3">
            <select value={priority} onChange={(e) => setPriority(e.target.value)} className="bg-background border border-border rounded-md px-3 py-1.5 text-text-main text-sm focus:outline-none focus:border-gold">
              <option value="LOW">Low Priority</option>
              <option value="MEDIUM">Medium Priority</option>
              <option value="HIGH">High Priority</option>
            </select>
            <input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} className="bg-background border border-border rounded-md px-3 py-1.5 text-text-main text-sm focus:outline-none focus:border-gold" />
            <select value={projectId} onChange={(e) => setProjectId(e.target.value)} className="bg-background border border-border rounded-md px-3 py-1.5 text-text-main text-sm focus:outline-none focus:border-gold">
              <option value="">No Project</option>
              {projects.map(p => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
          </div>
          <div className="flex gap-2">
            <button type="submit" className="bg-gold text-background text-xs font-bold px-4 py-1.5 rounded-md hover:bg-gold-highlight transition-colors cursor-pointer">Save</button>
            <button type="button" onClick={() => setIsEditing(false)} className="text-text-muted hover:text-text-main text-xs px-2 py-1.5 transition-colors cursor-pointer">Cancel</button>
          </div>
        </form>
      </div>
    )
  }

  const project = projects.find(p => p.id === task.projectId)

  return (
    <div className={`p-4 flex items-center gap-4 transition-colors hover:bg-surface-highlight/50 ${optimisticStatus === 'DONE' ? 'opacity-50' : ''}`}>
      <button 
        onClick={handleToggle}
        className={`w-5 h-5 rounded border flex items-center justify-center transition-colors cursor-pointer ${optimisticStatus === 'DONE' ? 'bg-gold border-gold text-background' : 'border-text-muted hover:border-gold'}`}
      >
        {optimisticStatus === 'DONE' && <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7"></path></svg>}
      </button>
      
      <div className="flex-1 cursor-pointer" onClick={() => setIsEditing(true)}>
        <p className={`text-text-main ${optimisticStatus === 'DONE' ? 'line-through text-text-muted' : ''}`}>{task.title}</p>
        <div className="flex gap-3 mt-1 text-xs text-text-muted">
          {task.dueDate && <span>Due: {new Date(task.dueDate).toLocaleDateString()}</span>}
          <span className={task.priority === 'HIGH' ? 'text-status-fall font-semibold' : ''}>{task.priority} Priority</span>
          {project && <span className="px-1.5 py-0.5 rounded bg-surface-highlight text-[10px]">{project.name}</span>}
        </div>
      </div>

      <button onClick={() => deleteTask(task.id)} className="text-text-muted hover:text-status-fall transition-colors text-xs uppercase tracking-widest font-semibold p-2 cursor-pointer">Delete</button>
    </div>
  )
}
