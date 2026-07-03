"use client"

import { useState } from "react"
import { createProject, updateProject, deleteProject } from "@/app/actions/project-actions"

export function ProjectsClient({ projects }: { projects: any[] }) {
  return (
    <div className="h-full w-full max-w-4xl mx-auto p-6">
      <h1 className="text-3xl font-display font-semibold mb-8">Projects</h1>

      <div className="glass-card p-6 rounded-xl mb-8">
        <h2 className="text-sm font-semibold tracking-widest text-text-muted uppercase mb-4">New Project</h2>
        <form action={createProject} className="flex gap-4">
          <input
            type="text"
            name="name"
            placeholder="Project name"
            className="flex-1 bg-background border border-border rounded-md px-4 py-2 text-text-main focus:outline-none focus:border-gold"
            required
          />
          <button
            type="submit"
            className="bg-gold text-background font-bold px-6 py-2 rounded-md hover:bg-gold-highlight transition-colors"
          >
            Add Project
          </button>
        </form>
      </div>

      <div className="space-y-4">
        {projects.length === 0 ? (
          <div className="glass-card p-8 rounded-xl text-center text-text-muted">
            No projects yet. Create your first project above!
          </div>
        ) : (
          projects.map((project) => (
            <ProjectItem key={project.id} project={project} />
          ))
        )}
      </div>
    </div>
  )
}

function ProjectItem({ project }: { project: any }) {
  const [isEditing, setIsEditing] = useState(false)
  const [name, setName] = useState(project.name)
  const [status, setStatus] = useState(project.status)

  const handleSave = async () => {
    await updateProject(project.id, { name, status })
    setIsEditing(false)
  }

  const completedTasks = project.tasks.filter((t: any) => t.status === "DONE").length
  const totalTasks = project.tasks.length

  return (
    <div className="glass-card p-6 rounded-xl">
      {isEditing ? (
        <div className="space-y-4">
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full bg-background border border-border rounded-md px-4 py-2 text-text-main focus:outline-none focus:border-gold"
          />
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="bg-background border border-border rounded-md px-4 py-2 text-text-main focus:outline-none focus:border-gold"
          >
            <option value="ACTIVE">Active</option>
            <option value="COMPLETED">Completed</option>
            <option value="PAUSED">Paused</option>
          </select>
          <div className="flex gap-2">
            <button
              onClick={handleSave}
              className="bg-gold text-background font-bold px-4 py-2 rounded-md hover:bg-gold-highlight transition-colors"
            >
              Save
            </button>
            <button
              onClick={() => setIsEditing(false)}
              className="border border-border px-4 py-2 rounded-md text-text-muted hover:text-text-main transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      ) : (
        <div className="flex items-center gap-4">
          <div className="flex-1">
            <h3 className="text-lg text-text-main font-semibold">{project.name}</h3>
            <div className="mt-2 flex items-center gap-4">
              <span className={`text-xs font-semibold uppercase tracking-widest px-2 py-1 rounded ${
                project.status === "ACTIVE" ? "bg-gold/20 text-gold" :
                project.status === "COMPLETED" ? "bg-status-rise/20 text-status-rise" :
                "bg-surface-highlight text-text-muted"
              }`}>
                {project.status}
              </span>
              <span className="text-xs text-text-muted">
                {totalTasks} tasks ({completedTasks} completed)
              </span>
            </div>
            {project.tasks.length > 0 && (
              <div className="mt-2 pl-4 border-l border-border space-y-2">
                {project.tasks.slice(0, 3).map((task: any) => (
                  <p key={task.id} className={`text-sm ${task.status === "DONE" ? "line-through text-text-muted" : "text-text-main"}`}>
                    {task.title}
                  </p>
                ))}
                {project.tasks.length > 3 && (
                  <p className="text-xs text-text-muted">
                    +{project.tasks.length - 3} more tasks
                  </p>
                )}
              </div>
            )}
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setIsEditing(true)}
              className="border border-border px-4 py-2 rounded-md text-xs font-semibold uppercase tracking-widest hover:border-gold hover:text-gold transition-colors"
            >
              Edit
            </button>
            <form action={deleteProject.bind(null, project.id)}>
              <button
                type="submit"
                className="border border-border px-4 py-2 rounded-md text-xs font-semibold uppercase tracking-widest text-status-fall hover:border-status-fall transition-colors"
              >
                Delete
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
