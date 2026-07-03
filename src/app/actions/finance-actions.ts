"use server"

import { PrismaClient } from "@prisma/client"
import { getSession } from "@/lib/auth"
import { revalidatePath } from "next/cache"

const prisma = new PrismaClient()

export async function getOrCreateFinanceAccounts() {
  const session = await getSession()
  if (!session) throw new Error("Unauthorized")

  let accounts = await prisma.financeAccount.findMany({
    where: { userId: session.userId },
  })

  if (accounts.length === 0) {
    // Create default personal and business accounts
    const personal = await prisma.financeAccount.create({
      data: {
        userId: session.userId,
        name: "Personal",
        type: "PERSONAL",
      },
    })
    const business = await prisma.financeAccount.create({
      data: {
        userId: session.userId,
        name: "Business",
        type: "BUSINESS",
      },
    })
    accounts = [personal, business]
  }

  return accounts
}

export async function createTransaction(formData: FormData) {
  const session = await getSession()
  if (!session) throw new Error("Unauthorized")

  const amount = parseFloat(formData.get("amount") as string)
  const type = formData.get("type") as string
  const category = formData.get("category") as string
  const date = formData.get("date") as string
  const accountId = formData.get("accountId") as string

  await prisma.transaction.create({
    data: {
      userId: session.userId,
      accountId,
      amount,
      type,
      category,
      date: new Date(date),
    },
  })

  revalidatePath("/finance")
  revalidatePath("/dashboard")
  revalidatePath("/")
}

export async function updateTransaction(id: string, data: any) {
  const session = await getSession()
  if (!session) throw new Error("Unauthorized")

  await prisma.transaction.update({
    where: { id, userId: session.userId },
    data: {
      ...data,
      date: data.date ? new Date(data.date) : undefined,
      amount: data.amount ? parseFloat(data.amount) : undefined,
    },
  })

  revalidatePath("/finance")
  revalidatePath("/dashboard")
  revalidatePath("/")
}

export async function deleteTransaction(id: string) {
  const session = await getSession()
  if (!session) throw new Error("Unauthorized")

  await prisma.transaction.delete({
    where: { id, userId: session.userId },
  })

  revalidatePath("/finance")
  revalidatePath("/dashboard")
  revalidatePath("/")
}

export async function setBudget(formData: FormData) {
  const session = await getSession()
  if (!session) throw new Error("Unauthorized")

  const accountId = formData.get("accountId") as string
  const month = parseInt(formData.get("month") as string)
  const year = parseInt(formData.get("year") as string)
  const target = parseFloat(formData.get("target") as string)

  await prisma.budget.upsert({
    where: {
      userId_accountId_month_year: {
        userId: session.userId,
        accountId,
        month,
        year,
      },
    },
    create: {
      userId: session.userId,
      accountId,
      month,
      year,
      target,
    },
    update: { target },
  })

  revalidatePath("/finance")
  revalidatePath("/dashboard")
  revalidatePath("/")
}
