export const dynamic = "force-dynamic";

import { PrismaClient } from "@prisma/client"
import { getSession } from "@/lib/auth"
import { redirect } from "next/navigation"
import { createTask } from "@/app/actions/task-actions"
import { TaskItem } from "@/components/tasks/task-item"

const prisma = new PrismaClient()

export default async function TasksPage() {
  const session = await getSession()
  if (!session) redirect('/login')

  const tasks = await prisma.task.findMany({
    where: { userId: session.userId },
    orderBy: { createdAt: 'desc' }
  })

  const projects = await prisma.project.findMany({
    where: { userId: session.userId },
    orderBy: { createdAt: 'desc' }
  })

  return (
    <div className="h-full w-full max-w-4xl mx-auto p-6">
      <h1 className="text-3xl font-display font-semibold mb-8">TASKS</h1>
      
      {/* Create Task Form */}
      <div className="glass-card p-6 rounded-xl mb-8">
        <h2 className="text-sm font-semibold tracking-widest text-text-muted uppercase mb-4">New Task</h2>
        <form action={createTask} className="flex gap-4 flex-wrap">
          <input 
            type="text" 
            name="title" 
            placeholder="Task description..." 
            className="flex-1 bg-background border border-border rounded-md px-4 py-2 text-text-main focus:outline-none focus:border-gold min-w-[200px]"
            required 
          />
          <select name="priority" className="bg-background border border-border rounded-md px-4 py-2 text-text-main focus:outline-none focus:border-gold">
            <option value="LOW">Low Priority</option>
            <option value="MEDIUM">Medium Priority</option>
            <option value="HIGH">High Priority</option>
          </select>
          <input type="date" name="dueDate" className="bg-background border border-border rounded-md px-4 py-2 text-text-main focus:outline-none focus:border-gold" />
          <select name="projectId" className="bg-background border border-border rounded-md px-4 py-2 text-text-main focus:outline-none focus:border-gold">
            <option value="">No Project</option>
            {projects.map(p => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </select>
          <button type="submit" className="bg-gold text-background font-bold px-6 py-2 rounded-md hover:bg-gold-highlight transition-colors cursor-pointer">Add</button>
        </form>
      </div>

      {/* Task List */}
      <div className="glass-card rounded-xl overflow-hidden">
        {tasks.length === 0 ? (
          <div className="p-8 text-center text-text-muted">No tasks found.</div>
        ) : (
          <div className="divide-y divide-border">
            {tasks.map(task => (
              <TaskItem key={task.id} task={task} projects={projects} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
