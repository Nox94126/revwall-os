export const dynamic = "force-dynamic";

import { getSession } from "@/lib/auth"
import { PrismaClient } from "@prisma/client"
import { DashboardGrid } from "@/components/dashboard/dashboard-grid"
import { redirect } from "next/navigation"

const prisma = new PrismaClient()

export default async function DashboardPage() {
  const session = await getSession()
  if (!session) redirect('/login')

  const todayStr = new Date().toISOString().split('T')[0]
  const thirtyDaysAgo = new Date()
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)

  const user = await prisma.user.findUnique({
    where: { id: session.userId },
    include: {
      dashboards: {
        where: { isDefault: true },
        include: {
          widgets: {
            orderBy: [{ y: 'asc' }, { x: 'asc' }]
          }
        }
      },
      habits: { 
        include: { 
          logs: {
            where: { date: { gte: thirtyDaysAgo } }
          } 
        } 
      },
      tasks: { 
        where: { 
          status: 'TODO',
          OR: [
            { dueDate: { lte: new Date(todayStr + "T23:59:59.999Z") } },
            { dueDate: null }
          ]
        },
        take: 50
      },
      trades: { 
        where: { date: { gte: thirtyDaysAgo } },
        orderBy: { date: 'asc' } 
      },
      tradingAccounts: true,
      transactions: { orderBy: { date: 'desc' }, take: 20 },
      projects: true,
      notes: { orderBy: { createdAt: 'desc' }, take: 5 },
      subjects: true,
      studySessions: true,
    }
  })

  if (!user) redirect('/login')

  const dashboard = user.dashboards[0]
  if (!dashboard) {
    return <div className="p-8 text-text-muted">No dashboard found. Please run `npm run prisma:seed`.</div>
  }

  return (
    <div className="h-full w-full">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-xl font-display font-semibold">LIFE COMMAND CENTER</h1>
        <div className="flex gap-2">
          <button className="text-xs border border-border px-3 py-1.5 rounded-md hover:bg-surface-highlight transition-colors flex items-center gap-2">
            Manage Widgets
          </button>
          <button className="text-xs border border-border px-3 py-1.5 rounded-md hover:bg-surface-highlight transition-colors flex items-center gap-2">
            Reset Layout
          </button>
        </div>
      </div>
      
      <DashboardGrid 
        initialWidgets={dashboard.widgets} 
        userData={{
          habits: user.habits,
          tasks: user.tasks,
          trades: user.trades,
          accountBalance: user.tradingAccounts[0]?.balance || 0,
          transactions: user.transactions,
          projects: user.projects,
          notes: user.notes,
          subjects: user.subjects,
          studySessions: user.studySessions
        }} 
      />
    </div>
  )
}
