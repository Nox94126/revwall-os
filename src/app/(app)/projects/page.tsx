export const dynamic = "force-dynamic";

import { PrismaClient } from "@prisma/client"
import { getSession } from "@/lib/auth"
import { ProjectsClient } from "./ProjectsClient"

const prisma = new PrismaClient()

export default async function ProjectsPage() {
  const session = await getSession()
  if (!session) return null

  const projects = await prisma.project.findMany({
    where: { userId: session.userId },
    include: { tasks: true },
    orderBy: { createdAt: "desc" }
  })

  return <ProjectsClient projects={projects} />
}
