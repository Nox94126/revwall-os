"use client"

import { useState, useEffect } from "react"
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from "@dnd-kit/core"
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  rectSortingStrategy,
} from "@dnd-kit/sortable"
import { WidgetWrapper } from "./widget-wrapper"
import {
  GaugesWidget,
  QuoteWidget,
  FocusTimerWidget,
  ScheduleWidget,
  PrioritiesWidget,
  HabitsWidget,
  TodayOverviewWidget,
  TradingOverviewWidget,
  StudyProgressWidget,
  FinanceOverviewWidget,
  ProjectsOverviewWidget,
  QuickActionsWidget,
  CalendarOverviewWidget,
  RecentNotesWidget,
  RecentTradesWidget,
  SystemStatusWidget,
} from "../widgets/all-widgets"
import { LayoutGrid, RotateCcw, Eye, EyeOff, Plus, X, ChevronDown } from "lucide-react"
import type { DashboardWidget, Dashboard } from "@/lib/local-storage"

const ALL_WIDGET_TYPES = [
  { type: "GaugesWidget", label: "Life Gauges", description: "Life score radial gauges", w: 8, h: 2 },
  { type: "FocusTimerWidget", label: "Focus Timer", description: "Pomodoro & deep work timer", w: 4, h: 2 },
  { type: "HabitsWidget", label: "Habit Tracker", description: "7-day habit grid", w: 8, h: 2 },
  { type: "TodayOverviewWidget", label: "Today's Overview", description: "Daily progress bars", w: 4, h: 2 },
  { type: "TradingOverviewWidget", label: "Trading Overview", description: "P&L, win rate, balance chart", w: 6, h: 3 },
  { type: "FinanceOverviewWidget", label: "Finance Overview", description: "Monthly income/expense/savings", w: 6, h: 3 },
  { type: "PrioritiesWidget", label: "Top Priorities", description: "High priority tasks", w: 4, h: 2 },
  { type: "ScheduleWidget", label: "Today's Schedule", description: "Tasks due today", w: 4, h: 2 },
  { type: "QuickActionsWidget", label: "Quick Actions", description: "Shortcut buttons", w: 4, h: 2 },
  { type: "CalendarOverviewWidget", label: "Calendar", description: "Monthly calendar + upcoming events", w: 4, h: 3 },
  { type: "RecentNotesWidget", label: "Recent Notes", description: "Latest notes", w: 4, h: 3 },
  { type: "StudyProgressWidget", label: "Study Progress", description: "Subject hours progress", w: 4, h: 3 },
  { type: "QuoteWidget", label: "Quote of the Day", description: "Motivational quote", w: 6, h: 2 },
  { type: "RecentTradesWidget", label: "Recent Trades", description: "Latest trade log", w: 6, h: 2 },
  { type: "SystemStatusWidget", label: "System Status", description: "App health indicators", w: 4, h: 2 },
  { type: "ProjectsOverviewWidget", label: "Projects Overview", description: "Active project progress", w: 8, h: 2 },
]

interface DashboardGridProps {
  initialWidgets: DashboardWidget[]
  userData: any
  dashboards?: Dashboard[]
  activeDashboard?: Dashboard | null
  onSelectDashboard?: (id: string) => void
  onCreateDashboard?: (name: string) => void
  onRenameDashboard?: (id: string, name: string) => void
  onDeleteDashboard?: (id: string) => void
  onReorder?: (ids: string[]) => void
  onResize?: (id: string, w: number, h: number) => void
  onHide?: (id: string) => void
  onShow?: (id: string) => void
  onPin?: (id: string, pinned: boolean) => void
  onReset?: () => void
  onAddWidget?: (type: string, w: number, h: number) => void
}

export function DashboardGrid({
  initialWidgets,
  userData,
  dashboards = [],
  activeDashboard,
  onSelectDashboard,
  onCreateDashboard,
  onRenameDashboard,
  onDeleteDashboard,
  onReorder,
  onResize,
  onHide,
  onShow,
  onPin,
  onReset,
  onAddWidget,
}: DashboardGridProps) {
  const [widgets, setWidgets] = useState(initialWidgets)
  const [showManagePanel, setShowManagePanel] = useState(false)
  const [showDashboardMenu, setShowDashboardMenu] = useState(false)
  const [newDashboardName, setNewDashboardName] = useState("")

  useEffect(() => {
    setWidgets(initialWidgets)
  }, [initialWidgets])

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  )

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event
    if (over && active.id !== over.id) {
      setWidgets((items) => {
        const oldIndex = items.findIndex((item) => item.id === active.id)
        const newIndex = items.findIndex((item) => item.id === over.id)
        const newItems = arrayMove(items, oldIndex, newIndex)
        if (onReorder) onReorder(newItems.map((w) => w.id))
        return newItems
      })
    }
  }

  const handleResize = (id: string, w: number, h: number) => {
    setWidgets((items) => items.map((item) => (item.id === id ? { ...item, w, h } : item)))
    if (onResize) onResize(id, w, h)
  }

  const handleHide = (id: string) => {
    setWidgets((items) => items.map((item) => (item.id === id ? { ...item, hidden: true } : item)))
    if (onHide) onHide(id)
  }

  const handleShow = (id: string) => {
    setWidgets((items) => items.map((item) => (item.id === id ? { ...item, hidden: false } : item)))
    if (onShow) onShow(id)
  }

  const handlePin = (id: string, pinned: boolean) => {
    setWidgets((items) => items.map((item) => (item.id === id ? { ...item, pinned } : item)))
    if (onPin) onPin(id, pinned)
  }

  const handleReset = () => {
    if (onReset) {
      onReset()
      window.location.reload()
    }
  }

  const addWidget = (type: string, w: number, h: number) => {
    const existingHidden = widgets.find((ww) => ww.type === type && ww.hidden)
    if (existingHidden) {
      handleShow(existingHidden.id)
    } else if (onAddWidget) {
      onAddWidget(type, w, h)
    }
    setShowManagePanel(false)
  }

  const renderWidgetContent = (type: string) => {
    switch (type) {
      case "GaugesWidget": return <GaugesWidget habits={userData.habits} lifeScore={userData.lifeScore} />
      case "QuoteWidget": return <QuoteWidget />
      case "FocusTimerWidget": return <FocusTimerWidget />
      case "ScheduleWidget": return <ScheduleWidget tasks={userData.tasks} />
      case "PrioritiesWidget": return <PrioritiesWidget tasks={userData.tasks} />
      case "HabitsWidget": return <HabitsWidget habits={userData.habits} />
      case "TodayOverviewWidget": return <TodayOverviewWidget tasks={userData.tasks} trades={userData.trades} studySessions={userData.studySessions} />
      case "TradingOverviewWidget": return <TradingOverviewWidget trades={userData.trades} accountBalance={userData.accountBalance} />
      case "StudyProgressWidget": return <StudyProgressWidget subjects={userData.subjects} studySessions={userData.studySessions} />
      case "FinanceOverviewWidget": return <FinanceOverviewWidget transactions={userData.transactions} />
      case "ProjectsOverviewWidget": return <ProjectsOverviewWidget projects={userData.projects} />
      case "QuickActionsWidget": return <QuickActionsWidget />
      case "CalendarOverviewWidget": return <CalendarOverviewWidget />
      case "RecentNotesWidget": return <RecentNotesWidget notes={userData.notes} />
      case "RecentTradesWidget": return <RecentTradesWidget trades={userData.trades} />
      case "SystemStatusWidget": return <SystemStatusWidget />
      default: return <div className="text-text-muted text-sm">Unknown Widget: {type}</div>
    }
  }

  const visibleWidgets = widgets.filter((w) => !w.hidden)
  const hiddenWidgets = widgets.filter((w) => w.hidden)

  return (
    <div className="h-full w-full">
      {/* Header */}
      <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <div>
            <h1 className="text-xl font-display font-semibold tracking-wide text-text-main uppercase">
              Life Command Center
            </h1>
            <p className="text-xs text-text-muted mt-0.5">{visibleWidgets.length} active widgets</p>
          </div>
          {dashboards.length > 0 && onSelectDashboard && (
            <div className="relative">
              <button
                onClick={() => setShowDashboardMenu(!showDashboardMenu)}
                className="flex items-center gap-2 text-xs px-3 py-2 rounded-lg border border-gold/30 bg-gold/5 text-gold hover:bg-gold/10 transition-all"
              >
                <span>{activeDashboard?.icon || "📊"}</span>
                <span className="max-w-[120px] truncate">{activeDashboard?.name || "Dashboard"}</span>
                <ChevronDown className="h-3.5 w-3.5" />
              </button>
              {showDashboardMenu && (
                <div className="absolute top-full left-0 mt-2 w-64 glass-card rounded-xl border border-border shadow-card z-50 overflow-hidden animate-fade-in-scale">
                  <div className="p-2 border-b border-border">
                    {dashboards.map(d => (
                      <button
                        key={d.id}
                        onClick={() => { onSelectDashboard(d.id); setShowDashboardMenu(false) }}
                        className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-left transition-colors ${d.id === activeDashboard?.id ? "bg-gold/10 text-gold" : "text-text-muted hover:bg-surface-highlight hover:text-text-main"}`}
                      >
                        <span>{d.icon || "📊"}</span>
                        <span className="truncate flex-1">{d.name}</span>
                      </button>
                    ))}
                  </div>
                  {onCreateDashboard && (
                    <div className="p-3 flex gap-2">
                      <input
                        value={newDashboardName}
                        onChange={e => setNewDashboardName(e.target.value)}
                        placeholder="New dashboard name..."
                        className="input-premium flex-1 text-xs py-1.5"
                        onKeyDown={e => {
                          if (e.key === "Enter" && newDashboardName.trim()) {
                            onCreateDashboard(newDashboardName.trim())
                            setNewDashboardName("")
                            setShowDashboardMenu(false)
                          }
                        }}
                      />
                      <button
                        onClick={() => {
                          if (newDashboardName.trim()) {
                            onCreateDashboard(newDashboardName.trim())
                            setNewDashboardName("")
                            setShowDashboardMenu(false)
                          }
                        }}
                        className="btn-gold px-2 py-1.5 text-xs"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setShowManagePanel(!showManagePanel)}
            className={`flex items-center gap-2 text-xs px-3 py-2 rounded-lg border transition-all duration-200 ${
              showManagePanel
                ? "bg-gold/10 border-gold/30 text-gold"
                : "border-border text-text-muted hover:border-border-highlight hover:text-text-main bg-surface-highlight"
            }`}
          >
            <LayoutGrid className="h-3.5 w-3.5" />
            Manage Widgets
          </button>
          <button
            onClick={handleReset}
            className="flex items-center gap-2 text-xs border border-border px-3 py-2 rounded-lg hover:bg-surface-highlight hover:border-border-highlight text-text-muted hover:text-text-main transition-all duration-200"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Layout
          </button>
        </div>
      </div>

      {/* Manage Widgets Panel */}
      {showManagePanel && (
        <div className="mb-6 glass-card rounded-xl border border-border p-5 animate-fade-in">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-text-main">Widget Library</h3>
            <button onClick={() => setShowManagePanel(false)} className="text-text-muted hover:text-text-main transition-colors">
              <X className="h-4 w-4" />
            </button>
          </div>

          {hiddenWidgets.length > 0 && (
            <div className="mb-4">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-text-muted mb-3">Hidden Widgets — Click to Show</p>
              <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-2">
                {hiddenWidgets.map((w) => {
                  const meta = ALL_WIDGET_TYPES.find((wt) => wt.type === w.type)
                  return (
                    <button
                      key={w.id}
                      onClick={() => { handleShow(w.id); setShowManagePanel(false) }}
                      className="flex items-center gap-2 p-3 bg-surface-highlight/50 border border-dashed border-border rounded-lg hover:border-gold/40 hover:bg-gold/5 transition-all group text-left"
                    >
                      <Eye className="h-4 w-4 text-text-muted group-hover:text-gold shrink-0" />
                      <div className="min-w-0">
                        <p className="text-xs font-medium text-text-main truncate">{meta?.label || w.type}</p>
                        <p className="text-[10px] text-text-muted truncate">{meta?.description}</p>
                      </div>
                    </button>
                  )
                })}
              </div>
            </div>
          )}

          <div>
            <p className="text-[10px] font-semibold uppercase tracking-wider text-text-muted mb-3">
              Add Widgets
            </p>
            <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-2">
              {ALL_WIDGET_TYPES.filter(wt => !visibleWidgets.some(v => v.type === wt.type)).map(wt => (
                <button
                  key={wt.type}
                  onClick={() => addWidget(wt.type, wt.w, wt.h)}
                  className="flex items-center gap-2 p-3 bg-surface-highlight/30 border border-dashed border-border rounded-lg hover:border-gold/40 hover:bg-gold/5 transition-all group text-left"
                >
                  <Plus className="h-4 w-4 text-text-muted group-hover:text-gold shrink-0" />
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-text-main truncate">{wt.label}</p>
                    <p className="text-[10px] text-text-muted truncate">{wt.description}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="text-[10px] font-semibold uppercase tracking-wider text-text-muted mb-3">
              Active Widgets — Click widget ⋮ to hide
            </p>
            <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-2">
              {visibleWidgets.map((w) => {
                const meta = ALL_WIDGET_TYPES.find((wt) => wt.type === w.type)
                return (
                  <div
                    key={w.id}
                    className={`flex items-center gap-2 p-3 border rounded-lg ${
                      w.pinned ? "bg-gold/5 border-gold/20" : "bg-surface-highlight/30 border-border"
                    }`}
                  >
                    <LayoutGrid className="h-4 w-4 text-text-muted shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium text-text-main truncate">{meta?.label || w.type}</p>
                      <p className="text-[10px] text-text-muted">{w.w}×{w.h} {w.pinned && "· Pinned"}</p>
                    </div>
                    <button
                      onClick={() => handleHide(w.id)}
                      className="text-text-muted hover:text-red shrink-0 transition-colors"
                      title="Hide widget"
                    >
                      <EyeOff className="h-3.5 w-3.5" />
                    </button>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      )}

      {/* Widget Grid */}
      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={handleDragEnd}
      >
        <SortableContext
          items={visibleWidgets.map((w) => w.id)}
          strategy={rectSortingStrategy}
        >
          <div className="grid grid-cols-12 gap-4 auto-rows-[120px]">
            {visibleWidgets.map((widget) => (
              <WidgetWrapper
                key={widget.id}
                widget={widget}
                onResize={handleResize}
                onHide={handleHide}
                onPin={handlePin}
              >
                {renderWidgetContent(widget.type)}
              </WidgetWrapper>
            ))}
          </div>
        </SortableContext>
      </DndContext>

      {visibleWidgets.length === 0 && (
        <div className="flex flex-col items-center justify-center h-64 text-center">
          <LayoutGrid className="h-12 w-12 text-text-muted/30 mb-4" />
          <h3 className="text-lg font-display text-text-muted">No visible widgets</h3>
          <p className="text-sm text-text-dim mt-1 mb-4">Click "Manage Widgets" to restore them</p>
          <button
            onClick={handleReset}
            className="btn-gold px-4 py-2 text-sm"
          >
            Reset to Default Layout
          </button>
        </div>
      )}
    </div>
  )
}
