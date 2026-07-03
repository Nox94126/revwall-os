export const dynamic = "force-dynamic";

import { PrismaClient } from "@prisma/client"
import { getSession } from "@/lib/auth"
import { GoalsClient } from "./GoalsClient"

const prisma = new PrismaClient()

export default async function GoalsPage() {
  const session = await getSession()
  if (!session) return null

  const goals = await prisma.goal.findMany({
    where: { userId: session.userId },
    orderBy: { createdAt: "desc" }
  })

  return <GoalsClient goals={goals} />
}
