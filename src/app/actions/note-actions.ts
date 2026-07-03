"use server"

import { PrismaClient } from "@prisma/client"
import { getSession } from "@/lib/auth"
import { revalidatePath } from "next/cache"

const prisma = new PrismaClient()

export async function createNote(formData: FormData) {
  const session = await getSession()
  if (!session) throw new Error("Unauthorized")

  const title = formData.get('title') as string
  const content = formData.get('content') as string

  await prisma.note.create({
    data: {
      userId: session.userId,
      title,
      content
    }
  })

  revalidatePath('/notes')
  revalidatePath('/dashboard')
  revalidatePath('/')
}

export async function updateNote(noteId: string, data: { title: string, content: string }) {
  const session = await getSession()
  if (!session) throw new Error("Unauthorized")

  await prisma.note.update({
    where: { id: noteId, userId: session.userId },
    data: {
      title: data.title,
      content: data.content
    }
  })

  revalidatePath('/notes')
  revalidatePath('/dashboard')
  revalidatePath('/')
}

export async function deleteNote(noteId: string) {
  const session = await getSession()
  if (!session) throw new Error("Unauthorized")

  await prisma.note.delete({
    where: { id: noteId, userId: session.userId }
  })

  revalidatePath('/notes')
  revalidatePath('/dashboard')
  revalidatePath('/')
}

export async function createJournalEntry(formData: FormData) {
  const session = await getSession()
  if (!session) throw new Error("Unauthorized")

  const content = formData.get('content') as string
  const dateStr = formData.get('date') as string

  await prisma.journalEntry.create({
    data: {
      userId: session.userId,
      date: new Date(dateStr),
      content
    }
  })

  revalidatePath('/notes')
  revalidatePath('/dashboard')
  revalidatePath('/')
}

export async function updateJournalEntry(entryId: string, data: { content: string, date: string }) {
  const session = await getSession()
  if (!session) throw new Error("Unauthorized")

  await prisma.journalEntry.update({
    where: { id: entryId, userId: session.userId },
    data: {
      content: data.content,
      date: new Date(data.date)
    }
  })

  revalidatePath('/notes')
  revalidatePath('/dashboard')
  revalidatePath('/')
}

export async function deleteJournalEntry(entryId: string) {
  const session = await getSession()
  if (!session) throw new Error("Unauthorized")

  await prisma.journalEntry.delete({
    where: { id: entryId, userId: session.userId }
  })

  revalidatePath('/notes')
  revalidatePath('/dashboard')
  revalidatePath('/')
}
