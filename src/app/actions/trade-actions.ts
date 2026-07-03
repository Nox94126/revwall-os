"use server"

import { PrismaClient } from "@prisma/client"
import { getSession } from "@/lib/auth"
import { revalidatePath } from "next/cache"

const prisma = new PrismaClient()

export async function getOrCreateTradingAccount() {
  const session = await getSession()
  if (!session) throw new Error("Unauthorized")

  let account = await prisma.tradingAccount.findFirst({
    where: { userId: session.userId }
  })

  if (!account) {
    account = await prisma.tradingAccount.create({
      data: {
        userId: session.userId,
        name: "Main Account",
        balance: 100000 // default starting balance
      }
    })
  }

  return account
}

export async function getTradingAccounts() {
  const session = await getSession()
  if (!session) throw new Error("Unauthorized")

  return prisma.tradingAccount.findMany({
    where: { userId: session.userId },
    include: { trades: true },
    orderBy: { createdAt: "asc" }
  })
}

export async function createTradingAccount(data: {
  name: string,
  broker?: string,
  balance: number
}) {
  const session = await getSession()
  if (!session) throw new Error("Unauthorized")

  await prisma.tradingAccount.create({
    data: {
      userId: session.userId,
      name: data.name,
      broker: data.broker,
      balance: data.balance
    }
  })

  revalidatePath('/trading')
  revalidatePath('/dashboard')
  revalidatePath('/')
}

export async function updateTradingAccount(accountId: string, data: {
  name?: string,
  broker?: string,
  balance?: number
}) {
  const session = await getSession()
  if (!session) throw new Error("Unauthorized")

  await prisma.tradingAccount.update({
    where: { id: accountId, userId: session.userId },
    data: {
      ...data
    }
  })

  revalidatePath('/trading')
  revalidatePath('/dashboard')
  revalidatePath('/')
}

export async function deleteTradingAccount(accountId: string) {
  const session = await getSession()
  if (!session) throw new Error("Unauthorized")

  const account = await prisma.tradingAccount.findUnique({
    where: { id: accountId, userId: session.userId },
    include: { trades: true }
  })

  if (!account) throw new Error("Account not found")

  const accountsCount = await prisma.tradingAccount.count({
    where: { userId: session.userId }
  })

  if (accountsCount <= 1) {
    throw new Error("Cannot delete the last account")
  }

  if (account.trades.length > 0) {
    throw new Error("Cannot delete account with existing trades")
  }

  await prisma.tradingAccount.delete({
    where: { id: accountId, userId: session.userId }
  })

  revalidatePath('/trading')
  revalidatePath('/dashboard')
  revalidatePath('/')
}

export async function createTrade(data: { 
  pair: string, 
  direction: string, 
  size: number, 
  entry: number,
  exit?: number,
  pnl?: number,
  accountId: string,
  date: string
}) {
  const session = await getSession()
  if (!session) throw new Error("Unauthorized")

  await prisma.trade.create({
    data: {
      userId: session.userId,
      accountId: data.accountId,
      pair: data.pair,
      direction: data.direction,
      size: data.size,
      entry: data.entry,
      exit: data.exit,
      pnl: data.pnl,
      date: new Date(data.date),
      tags: []
    }
  })

  revalidatePath('/trading')
  revalidatePath('/dashboard')
  revalidatePath('/')
}

export async function editTrade(tradeId: string, data: { 
  pair: string, 
  direction: string, 
  size: number, 
  entry: number,
  exit?: number,
  pnl?: number,
  date: string
}) {
  const session = await getSession()
  if (!session) throw new Error("Unauthorized")

  await prisma.trade.update({
    where: { id: tradeId, userId: session.userId },
    data: {
      pair: data.pair,
      direction: data.direction,
      size: data.size,
      entry: data.entry,
      exit: data.exit,
      pnl: data.pnl,
      date: new Date(data.date),
    }
  })

  revalidatePath('/trading')
  revalidatePath('/dashboard')
  revalidatePath('/')
}

export async function deleteTrade(tradeId: string) {
  const session = await getSession()
  if (!session) throw new Error("Unauthorized")

  await prisma.trade.delete({
    where: { id: tradeId, userId: session.userId }
  })

  revalidatePath('/trading')
  revalidatePath('/dashboard')
  revalidatePath('/')
}
