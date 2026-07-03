export const dynamic = "force-dynamic";

import { PrismaClient } from "@prisma/client"
import { getSession } from "@/lib/auth"
import { redirect } from "next/navigation"
import { getOrCreateFinanceAccounts } from "@/app/actions/finance-actions"
import FinanceClient from "./FinanceClient"

const prisma = new PrismaClient()

export default async function FinancePage() {
  const session = await getSession()
  if (!session) redirect('/login')

  const accounts = await getOrCreateFinanceAccounts()

  // Fetch transactions and budgets for all accounts
  const transactions = await prisma.transaction.findMany({
    where: { userId: session.userId },
    orderBy: { date: "desc" },
    include: { account: true },
  })

  const budgets = await prisma.budget.findMany({
    where: { userId: session.userId },
    include: { account: true },
  })

  return (
    <FinanceClient
      accounts={accounts}
      transactions={transactions}
      budgets={budgets}
    />
  )
}
