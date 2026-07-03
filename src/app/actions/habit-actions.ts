"use server"

import { PrismaClient } from "@prisma/client"
import { getSession } from "@/lib/auth"
import { revalidatePath } from "next/cache"

const prisma = new PrismaClient()

export async function createHabit(formData: FormData) {
  const session = await getSession()
  if (!session) throw new Error("Unauthorized")

  const name = formData.get('name') as string
  const frequency = formData.get('frequency') as string

  await prisma.habit.create({
    data: {
      userId: session.userId,
      name,
      frequency
    }
  })

  revalidatePath('/habits')
  revalidatePath('/dashboard')
  revalidatePath('/')
}

export async function deleteHabit(habitId: string) {
  const session = await getSession()
  if (!session) throw new Error("Unauthorized")

  await prisma.habit.delete({
    where: { id: habitId, userId: session.userId }
  })

  revalidatePath('/habits')
  revalidatePath('/dashboard')
  revalidatePath('/')
}

export async function toggleHabitLogServer(habitId: string, date: string, completed: boolean) {
  const session = await getSession()
  if (!session) throw new Error("Unauthorized")

  await prisma.habitLog.upsert({
    where: {
      habitId_date: {
        habitId,
        date: new Date(date)
      }
    },
    update: { completed },
    create: {
      habitId,
      date: new Date(date),
      completed
    }
  })

  revalidatePath('/habits')
  revalidatePath('/dashboard')
  revalidatePath('/')
}
