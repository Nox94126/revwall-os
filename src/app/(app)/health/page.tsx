export const dynamic = "force-dynamic";

import { PrismaClient } from "@prisma/client"
import { getSession } from "@/lib/auth"
import { HealthClient } from "./HealthClient"

const prisma = new PrismaClient()

export default async function HealthPage() {
  const session = await getSession()
  if (!session) return null

  const workouts = await prisma.workoutLog.findMany({
    where: { userId: session.userId },
    orderBy: { date: "desc" }
  })

  const readingItems = await prisma.readingItem.findMany({
    where: { userId: session.userId },
    orderBy: { createdAt: "desc" }
  })

  return <HealthClient workouts={workouts} readingItems={readingItems} />
}
