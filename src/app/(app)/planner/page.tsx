export const dynamic = "force-dynamic";

import { PrismaClient } from "@prisma/client"
import { getSession } from "@/lib/auth"
import { redirect } from "next/navigation"
import { PlannerClient } from "./PlannerClient"

const prisma = new PrismaClient()

export default async function PlannerPage() {
  const session = await getSession()
  if (!session) redirect("/login")

  const tasks = await prisma.task.findMany({
    where: { userId: session.userId },
    include: { project: true },
    orderBy: { scheduledTime: "asc" },
  })

  const projects = await prisma.project.findMany({
    where: { userId: session.userId },
    orderBy: { createdAt: "desc" },
  })

  return <PlannerClient tasks={tasks} projects={projects} />
}
