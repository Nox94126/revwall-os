"use server"

import { PrismaClient } from "@prisma/client"
import { getSession } from "@/lib/auth"
import { revalidatePath } from "next/cache"

const prisma = new PrismaClient()

export async function createContact(formData: FormData) {
  const session = await getSession()
  if (!session) throw new Error("Unauthorized")

  const name = formData.get("name") as string
  const email = formData.get("email") as string || null
  const phone = formData.get("phone") as string || null
  const company = formData.get("company") as string || null
  const stage = formData.get("stage") as string
  const dealValue = formData.get("dealValue")
    ? parseFloat(formData.get("dealValue") as string)
    : null

  await prisma.crmContact.create({
    data: {
      userId: session.userId,
      name,
      email,
      phone,
      company,
      stage,
      dealValue,
    },
  })

  revalidatePath("/business")
}

export async function updateContactStage(id: string, stage: string) {
  const session = await getSession()
  if (!session) throw new Error("Unauthorized")

  await prisma.crmContact.update({
    where: { id, userId: session.userId },
    data: { stage },
  })

  revalidatePath("/business")
}

export async function updateContact(id: string, data: any) {
  const session = await getSession()
  if (!session) throw new Error("Unauthorized")

  await prisma.crmContact.update({
    where: { id, userId: session.userId },
    data: {
      ...data,
      dealValue: data.dealValue ? parseFloat(data.dealValue) : null,
    },
  })

  revalidatePath("/business")
}

export async function deleteContact(id: string) {
  const session = await getSession()
  if (!session) throw new Error("Unauthorized")

  await prisma.crmContact.delete({
    where: { id, userId: session.userId },
  })

  revalidatePath("/business")
}
