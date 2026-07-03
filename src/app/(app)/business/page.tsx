export const dynamic = "force-dynamic";

import { PrismaClient } from "@prisma/client"
import { getSession } from "@/lib/auth"
import { redirect } from "next/navigation"
import BusinessClient from "./BusinessClient"

const prisma = new PrismaClient()

export default async function BusinessPage() {
  const session = await getSession()
  if (!session) redirect('/login')

  const contacts = await prisma.crmContact.findMany({
    where: { userId: session.userId },
    orderBy: { createdAt: "desc" },
  })

  return <BusinessClient contacts={contacts} />
}
