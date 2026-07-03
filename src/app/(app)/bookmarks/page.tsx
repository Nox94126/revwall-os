export const dynamic = "force-dynamic";

import { PrismaClient } from "@prisma/client"
import { getSession } from "@/lib/auth"
import { BookmarksClient } from "./BookmarksClient"

const prisma = new PrismaClient()

export default async function BookmarksPage() {
  const session = await getSession()
  if (!session) return null

  const bookmarks = await prisma.bookmark.findMany({
    where: { userId: session.userId },
    orderBy: { createdAt: "desc" }
  })

  return <BookmarksClient bookmarks={bookmarks} />
}
