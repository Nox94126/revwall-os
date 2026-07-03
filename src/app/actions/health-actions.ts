"use server"

import { PrismaClient } from "@prisma/client"
import { getSession } from "@/lib/auth"
import { revalidatePath } from "next/cache"

const prisma = new PrismaClient()

export async function createWorkoutLog(formData: FormData) {
  const session = await getSession()
  if (!session) throw new Error("Unauthorized")

  const type = formData.get('type') as string
  const duration = parseInt(formData.get('duration') as string)
  const notes = formData.get('notes') as string
  const dateStr = formData.get('date') as string

  await prisma.workoutLog.create({
    data: {
      userId: session.userId,
      type,
      duration,
      notes,
      date: new Date(dateStr)
    }
  })

  revalidatePath('/health')
  revalidatePath('/dashboard')
  revalidatePath('/')
}

export async function deleteWorkoutLog(logId: string) {
  const session = await getSession()
  if (!session) throw new Error("Unauthorized")

  await prisma.workoutLog.delete({
    where: { id: logId, userId: session.userId }
  })

  revalidatePath('/health')
  revalidatePath('/dashboard')
  revalidatePath('/')
}

export async function createReadingItem(formData: FormData) {
  const session = await getSession()
  if (!session) throw new Error("Unauthorized")

  const title = formData.get('title') as string
  const author = formData.get('author') as string

  await prisma.readingItem.create({
    data: {
      userId: session.userId,
      title,
      author,
      status: "TO_READ",
      progress: 0
    }
  })

  revalidatePath('/health')
  revalidatePath('/dashboard')
  revalidatePath('/')
}

export async function updateReadingItem(itemId: string, data: { title: string, author?: string, status: string, progress: number }) {
  const session = await getSession()
  if (!session) throw new Error("Unauthorized")

  await prisma.readingItem.update({
    where: { id: itemId, userId: session.userId },
    data: {
      title: data.title,
      author: data.author,
      status: data.status,
      progress: data.progress
    }
  })

  revalidatePath('/health')
  revalidatePath('/dashboard')
  revalidatePath('/')
}

export async function deleteReadingItem(itemId: string) {
  const session = await getSession()
  if (!session) throw new Error("Unauthorized")

  await prisma.readingItem.delete({
    where: { id: itemId, userId: session.userId }
  })

  revalidatePath('/health')
  revalidatePath('/dashboard')
  revalidatePath('/')
}
