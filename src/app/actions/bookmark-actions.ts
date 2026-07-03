"use server"

import { PrismaClient } from "@prisma/client"
import { getSession } from "@/lib/auth"
import { revalidatePath } from "next/cache"

const prisma = new PrismaClient()

export async function createBookmark(formData: FormData) {
  const session = await getSession()
  if (!session) throw new Error("Unauthorized")

  const title = formData.get('title') as string
  const url = formData.get('url') as string

  await prisma.bookmark.create({
    data: {
      userId: session.userId,
      title,
      url
    }
  })

  revalidatePath('/bookmarks')
  revalidatePath('/dashboard')
  revalidatePath('/')
}

export async function updateBookmark(bookmarkId: string, data: { title: string, url: string }) {
  const session = await getSession()
  if (!session) throw new Error("Unauthorized")

  await prisma.bookmark.update({
    where: { id: bookmarkId, userId: session.userId },
    data: {
      title: data.title,
      url: data.url
    }
  })

  revalidatePath('/bookmarks')
  revalidatePath('/dashboard')
  revalidatePath('/')
}

export async function deleteBookmark(bookmarkId: string) {
  const session = await getSession()
  if (!session) throw new Error("Unauthorized")

  await prisma.bookmark.delete({
    where: { id: bookmarkId, userId: session.userId }
  })

  revalidatePath('/bookmarks')
  revalidatePath('/dashboard')
  revalidatePath('/')
}
