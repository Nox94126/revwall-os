export const dynamic = "force-dynamic";

import { PrismaClient } from "@prisma/client"
import { getSession } from "@/lib/auth"
import StudyClient from "./StudyClient"

const prisma = new PrismaClient()

export default async function StudyPage() {
  const session = await getSession()
  if (!session) return null

  // Fetch all study data
  const subjects = await prisma.subject.findMany({
    where: { userId: session.userId },
    include: { chapters: { include: { revisions: true } } },
    orderBy: { createdAt: "asc" },
  })

  const studySessions = await prisma.studySession.findMany({
    where: { userId: session.userId },
    include: { subject: true },
    orderBy: { date: "desc" },
  })

  const exams = await prisma.exam.findMany({
    where: { userId: session.userId },
    orderBy: { date: "asc" },
  })

  return (
    <StudyClient
      subjects={subjects}
      studySessions={studySessions}
      exams={exams}
    />
  )
}
