"use server"

import { PrismaClient } from "@prisma/client"
import { getSession } from "@/lib/auth"
import { revalidatePath } from "next/cache"

const prisma = new PrismaClient()

export async function createTask(formData: FormData) {
  const session = await getSession()
  if (!session) throw new Error("Unauthorized")

  const title = formData.get('title') as string
  const priority = formData.get('priority') as string
  const dueDate = formData.get('dueDate') as string
  const scheduledTime = formData.get('scheduledTime') as string
  const projectId = formData.get('projectId') as string

  await prisma.task.create({
    data: {
      userId: session.userId,
      title,
      priority,
      dueDate: dueDate ? new Date(dueDate) : null,
      scheduledTime: scheduledTime ? new Date(scheduledTime) : null,
      projectId: projectId || null,
      status: 'TODO'
    }
  })

  revalidatePath('/tasks')
  revalidatePath('/dashboard')
  revalidatePath('/planner')
  revalidatePath('/')
}

export async function editTask(taskId: string, data: { title: string, priority: string, dueDate?: string, scheduledTime?: string, projectId?: string }) {
  const session = await getSession()
  if (!session) throw new Error("Unauthorized")

  await prisma.task.update({
    where: { id: taskId, userId: session.userId },
    data: {
      title: data.title,
      priority: data.priority,
      dueDate: data.dueDate ? new Date(data.dueDate) : null,
      scheduledTime: data.scheduledTime ? new Date(data.scheduledTime) : null,
      projectId: data.projectId || null,
    }
  })

  revalidatePath('/tasks')
  revalidatePath('/dashboard')
  revalidatePath('/planner')
  revalidatePath('/')
}

export async function toggleTaskComplete(taskId: string, currentStatus: string) {
  const session = await getSession()
  if (!session) throw new Error("Unauthorized")

  const newStatus = currentStatus === 'DONE' ? 'TODO' : 'DONE'
  
  await prisma.task.update({
    where: { id: taskId, userId: session.userId },
    data: { status: newStatus }
  })

  revalidatePath('/tasks')
  revalidatePath('/dashboard')
  revalidatePath('/planner')
  revalidatePath('/')
}

export async function deleteTask(taskId: string) {
  const session = await getSession()
  if (!session) throw new Error("Unauthorized")

  await prisma.task.delete({
    where: { id: taskId, userId: session.userId }
  })

  revalidatePath('/tasks')
  revalidatePath('/dashboard')
  revalidatePath('/planner')
  revalidatePath('/')
}
