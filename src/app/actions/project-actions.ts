"use server"

import { PrismaClient } from "@prisma/client"
import { getSession } from "@/lib/auth"
import { revalidatePath } from "next/cache"

const prisma = new PrismaClient()

export async function createProject(formData: FormData) {
  const session = await getSession()
  if (!session) throw new Error("Unauthorized")

  const name = formData.get('name') as string

  await prisma.project.create({
    data: {
      userId: session.userId,
      name,
      status: "ACTIVE"
    }
  })

  revalidatePath('/projects')
  revalidatePath('/tasks')
  revalidatePath('/dashboard')
  revalidatePath('/')
}

export async function updateProject(projectId: string, data: { name: string, status?: string }) {
  const session = await getSession()
  if (!session) throw new Error("Unauthorized")

  await prisma.project.update({
    where: { id: projectId, userId: session.userId },
    data: {
      name: data.name,
      status: data.status
    }
  })

  revalidatePath('/projects')
  revalidatePath('/tasks')
  revalidatePath('/dashboard')
  revalidatePath('/')
}

export async function deleteProject(projectId: string) {
  const session = await getSession()
  if (!session) throw new Error("Unauthorized")

  await prisma.project.delete({
    where: { id: projectId, userId: session.userId }
  })

  revalidatePath('/projects')
  revalidatePath('/tasks')
  revalidatePath('/dashboard')
  revalidatePath('/')
}
