"use server"

import { PrismaClient } from "@prisma/client"
import { getSession } from "@/lib/auth"
import { revalidatePath } from "next/cache"

const prisma = new PrismaClient()

// Subjects
export async function createSubject(formData: FormData) {
  const session = await getSession()
  if (!session) throw new Error("Unauthorized")

  await prisma.subject.create({
    data: {
      userId: session.userId,
      name: formData.get("name") as string,
    },
  })

  revalidatePath("/study")
}

export async function deleteSubject(subjectId: string) {
  const session = await getSession()
  if (!session) throw new Error("Unauthorized")

  await prisma.subject.delete({
    where: { id: subjectId, userId: session.userId },
  })

  revalidatePath("/study")
}

// Chapters
export async function createChapter(formData: FormData) {
  const session = await getSession()
  if (!session) throw new Error("Unauthorized")

  await prisma.chapter.create({
    data: {
      subjectId: formData.get("subjectId") as string,
      name: formData.get("name") as string,
      status: formData.get("status") as string || "NOT_STARTED",
    },
  })

  revalidatePath("/study")
}

export async function updateChapterStatus(chapterId: string, status: string) {
  const session = await getSession()
  if (!session) throw new Error("Unauthorized")

  await prisma.chapter.update({
    where: { id: chapterId },
    data: { status },
  })

  revalidatePath("/study")
}

export async function deleteChapter(chapterId: string) {
  const session = await getSession()
  if (!session) throw new Error("Unauthorized")

  await prisma.chapter.delete({
    where: { id: chapterId },
  })

  revalidatePath("/study")
}

// Revisions
export async function createRevision(formData: FormData) {
  const session = await getSession()
  if (!session) throw new Error("Unauthorized")

  const chapterId = formData.get("chapterId") as string
  const daysFromNow = parseInt(formData.get("daysFromNow") as string)
  const scheduledDate = new Date()
  scheduledDate.setDate(scheduledDate.getDate() + daysFromNow)

  await prisma.revision.create({
    data: {
      chapterId,
      scheduledDate,
    },
  })

  revalidatePath("/study")
}

export async function markRevisionComplete(revisionId: string, completed: boolean) {
  const session = await getSession()
  if (!session) throw new Error("Unauthorized")

  await prisma.revision.update({
    where: { id: revisionId },
    data: { completed },
  })

  revalidatePath("/study")
}

// Study Sessions
export async function logStudySession(formData: FormData) {
  const session = await getSession()
  if (!session) throw new Error("Unauthorized")

  const duration = parseInt(formData.get("duration") as string)
  const dateStr = formData.get("date") as string
  const subjectId = formData.get("subjectId") as string | null

  await prisma.studySession.create({
    data: {
      userId: session.userId,
      duration,
      date: new Date(dateStr),
      subjectId: subjectId || null,
      notes: formData.get("notes") as string || null,
    },
  })

  // Also create a habit log for "Study" (create habit if doesn't exist)
  let studyHabit = await prisma.habit.findFirst({
    where: { userId: session.userId, name: "Study" },
  })
  if (!studyHabit) {
    studyHabit = await prisma.habit.create({
      data: {
        userId: session.userId,
        name: "Study",
        frequency: "DAILY",
      },
    })
  }

  await prisma.habitLog.upsert({
    where: {
      habitId_date: { habitId: studyHabit.id, date: new Date(dateStr) },
    },
    update: { completed: true },
    create: {
      habitId: studyHabit.id,
      date: new Date(dateStr),
      completed: true,
    },
  })

  revalidatePath("/study")
  revalidatePath("/dashboard")
}

// Exams
export async function createExam(formData: FormData) {
  const session = await getSession()
  if (!session) throw new Error("Unauthorized")

  await prisma.exam.create({
    data: {
      userId: session.userId,
      name: formData.get("name") as string,
      date: new Date(formData.get("date") as string),
      type: formData.get("type") as string,
    },
  })

  revalidatePath("/study")
}

export async function deleteExam(examId: string) {
  const session = await getSession()
  if (!session) throw new Error("Unauthorized")

  await prisma.exam.delete({
    where: { id: examId, userId: session.userId },
  })

  revalidatePath("/study")
}
