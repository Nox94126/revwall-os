export const dynamic = "force-dynamic";

import { PrismaClient } from "@prisma/client"
import { getSession } from "@/lib/auth"
import { redirect } from "next/navigation"
import TradingClient from "./TradingClient"

const prisma = new PrismaClient()

export default async function TradingPage() {
  const session = await getSession()
  if (!session) redirect('/login')

  const accounts = await prisma.tradingAccount.findMany({
    where: { userId: session.userId },
    include: { trades: { orderBy: { date: 'asc' } } },
    orderBy: { createdAt: 'asc' },
  })

  if (accounts.length === 0) {
    // Create a default account if none exist
    const newAccount = await prisma.tradingAccount.create({
      data: {
        userId: session.userId,
        name: "Main Account",
        balance: 100000,
      },
      include: { trades: true },
    })
    accounts.push(newAccount)
  }

  return (
    <TradingClient accounts={accounts} />
  )
}
