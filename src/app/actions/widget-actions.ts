"use server"

import { PrismaClient } from "@prisma/client"
import { getSession } from "@/lib/auth"
import { revalidatePath } from "next/cache"

const prisma = new PrismaClient()

export async function setWidgetHidden(widgetId: string, hidden: boolean) {
  const session = await getSession()
  if (!session) throw new Error("Unauthorized")

  await prisma.widget.update({
    where: { id: widgetId },
    data: { hidden }
  })

  revalidatePath('/dashboard')
}

export async function setWidgetPinned(widgetId: string, pinned: boolean) {
  const session = await getSession()
  if (!session) throw new Error("Unauthorized")

  await prisma.widget.update({
    where: { id: widgetId },
    data: { pinned }
  })

  revalidatePath('/dashboard')
}
