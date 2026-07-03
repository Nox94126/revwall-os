"use server"

import { PrismaClient } from "@prisma/client"
import { getSession } from "@/lib/auth"
import { revalidatePath } from "next/cache"

const prisma = new PrismaClient()

export async function createGoal(formData: FormData) {
  const session = await getSession()
  if (!session) throw new Error("Unauthorized")

  const title = formData.get('title') as string
  const targetDateStr = formData.get('targetDate') as string

  await prisma.goal.create({
    data: {
      userId: session.userId,
      title,
      targetDate: targetDateStr ? new Date(targetDateStr) : null,
      progress: 0
    }
  })

  revalidatePath('/goals')
  revalidatePath('/dashboard')
  revalidatePath('/')
}

export async function updateGoal(goalId: string, data: { title: string, targetDate?: string, progress?: number }) {
  const session = await getSession()
  if (!session) throw new Error("Unauthorized")

  await prisma.goal.update({
    where: { id: goalId, userId: session.userId },
    data: {
      title: data.title,
      targetDate: data.targetDate ? new Date(data.targetDate) : null,
      progress: data.progress !== undefined ? data.progress : undefined
    }
  })

  revalidatePath('/goals')
  revalidatePath('/dashboard')
  revalidatePath('/')
}

export async function deleteGoal(goalId: string) {
  const session = await getSession()
  if (!session) throw new Error("Unauthorized")

  await prisma.goal.delete({
    where: { id: goalId, userId: session.userId }
  })

  revalidatePath('/goals')
  revalidatePath('/dashboard')
  revalidatePath('/')
}
