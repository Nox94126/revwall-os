export const dynamic = "force-dynamic";

import { PrismaClient } from "@prisma/client"
import { getSession } from "@/lib/auth"
import { NotesClient } from "./NotesClient"

const prisma = new PrismaClient()

export default async function NotesPage() {
  const session = await getSession()
  if (!session) return null

  const notes = await prisma.note.findMany({
    where: { userId: session.userId },
    orderBy: { createdAt: "desc" }
  })

  const journalEntries = await prisma.journalEntry.findMany({
    where: { userId: session.userId },
    orderBy: { date: "desc" }
  })

  return <NotesClient notes={notes} journalEntries={journalEntries} />
}
