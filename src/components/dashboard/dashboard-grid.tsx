"use client"

import { useState } from "react"
import { 
  DndContext, 
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent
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
  SystemStatusWidget
} from "../widgets/all-widgets"

export function DashboardGrid({ initialWidgets, userData }: { initialWidgets: any[], userData: any }) {
  // Sort initial widgets by x to ensure array matches DB order
  const sortedWidgets = [...initialWidgets].sort((a, b) => a.x - b.x);
  const [widgets, setWidgets] = useState(sortedWidgets)

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 5,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  )

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event

    if (over && active.id !== over.id) {
      setWidgets((items) => {
        const oldIndex = items.findIndex((item) => item.id === active.id)
        const newIndex = items.findIndex((item) => item.id === over.id)
        
        const newItems = arrayMove(items, oldIndex, newIndex)
        
        // Optimistically update DB
        fetch(`/api/widgets/reorder`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ widgets: newItems.map((w, i) => ({ id: w.id, order: i })) })
        })

        return newItems
      })
    }
  }

  const handleResize = async (id: string, w: number, h: number) => {
    setWidgets(items => items.map(item => item.id === id ? { ...item, w, h } : item));
    
    // Update DB
    fetch(`/api/widgets/update`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, w, h })
    });
  }

  const renderWidgetContent = (type: string) => {
    switch (type) {
      case 'GaugesWidget': return <GaugesWidget habits={userData.habits} />
      case 'QuoteWidget': return <QuoteWidget />
      case 'FocusTimerWidget': return <FocusTimerWidget />
      case 'ScheduleWidget': return <ScheduleWidget tasks={userData.tasks} />
      case 'PrioritiesWidget': return <PrioritiesWidget tasks={userData.tasks} />
      case 'HabitsWidget': return <HabitsWidget habits={userData.habits} />
      case 'TodayOverviewWidget': return <TodayOverviewWidget tasks={userData.tasks} trades={userData.trades} studySessions={userData.studySessions} />
      case 'TradingOverviewWidget': return <TradingOverviewWidget trades={userData.trades} accountBalance={userData.accountBalance} />
      case 'StudyProgressWidget': return <StudyProgressWidget subjects={userData.subjects} studySessions={userData.studySessions} />
      case 'FinanceOverviewWidget': return <FinanceOverviewWidget transactions={userData.transactions} />
      case 'ProjectsOverviewWidget': return <ProjectsOverviewWidget projects={userData.projects} />
      case 'QuickActionsWidget': return <QuickActionsWidget />
      case 'CalendarOverviewWidget': return <CalendarOverviewWidget />
      case 'RecentNotesWidget': return <RecentNotesWidget notes={userData.notes} />
      case 'RecentTradesWidget': return <RecentTradesWidget trades={userData.trades} />
      case 'SystemStatusWidget': return <SystemStatusWidget />
      default: return <div>Unknown Widget: {type}</div>
    }
  }

  return (
    <DndContext 
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={handleDragEnd}
    >
      <SortableContext 
        items={widgets.map(w => w.id)}
        strategy={rectSortingStrategy}
      >
        <div className="grid grid-cols-12 gap-6 auto-rows-[120px]">
          {widgets.map((widget) => (
            <WidgetWrapper 
              key={widget.id} 
              widget={widget}
              onResize={handleResize}
            >
              {renderWidgetContent(widget.type)}
            </WidgetWrapper>
          ))}
        </div>
      </SortableContext>
    </DndContext>
  )
}
