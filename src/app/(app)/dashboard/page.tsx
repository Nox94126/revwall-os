"use client"

import { DashboardGrid } from "@/components/dashboard/dashboard-grid"
import { useDashboardWidgets, useHabits, useTasks, useTrading, useFinance, useNotes, useStudy, useAnalytics, useProjects, useDashboards } from "@/lib/storage-hooks"

export default function DashboardPage() {
  const { dashboards, activeDashboard, setActiveDashboard, createDashboard, renameDashboard, deleteDashboard } = useDashboards()
  const { widgets, reorder, resize, hide, show, pin, reset, addWidget } = useDashboardWidgets(activeDashboard?.id)
  const { habits } = useHabits()
  const { tasks } = useTasks()
  const { accounts: tradingAccounts, trades } = useTrading()
  const { transactions } = useFinance()
  const { notes } = useNotes()
  const { projects } = useProjects()
  const { subjects, sessions: studySessions } = useStudy()
  const { lifeScore } = useAnalytics()

  const accountBalance = tradingAccounts[0]?.balance || 0

  const userData = {
    habits,
    tasks,
    trades,
    accountBalance,
    transactions,
    projects,
    notes,
    subjects,
    studySessions,
    lifeScore,
  }

  return (
    <div className="h-full w-full">
      <DashboardGrid
        initialWidgets={widgets}
        userData={userData}
        dashboards={dashboards}
        activeDashboard={activeDashboard}
        onSelectDashboard={setActiveDashboard}
        onCreateDashboard={createDashboard}
        onRenameDashboard={renameDashboard}
        onDeleteDashboard={deleteDashboard}
        onReorder={reorder}
        onResize={resize}
        onHide={hide}
        onShow={show}
        onPin={pin}
        onReset={reset}
        onAddWidget={addWidget}
      />
    </div>
  )
}
