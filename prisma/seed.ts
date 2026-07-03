import { PrismaClient } from '@prisma/client'
import * as bcrypt from 'bcrypt'

const prisma = new PrismaClient()

async function main() {
  const hashedPassword = await bcrypt.hash('password123', 10)

  const user = await prisma.user.upsert({
    where: { email: 'anant@revwall.os' },
    update: {
      dashboards: {
        deleteMany: {},
        create: {
          name: 'Life Command Center',
          isDefault: true,
          widgets: {
            create: [
              // Row 1: Full-width GaugesWidget
              { type: 'GaugesWidget', x: 0, y: 0, w: 12, h: 2, pinned: true },
              
              // Row 2: Quote (3 cols), Focus Timer (3 cols)
              { type: 'QuoteWidget', x: 0, y: 2, w: 3, h: 2, pinned: true },
              { type: 'FocusTimerWidget', x: 3, y: 2, w: 3, h: 2, pinned: true },
              
              // Row 3: Schedule (3 cols), Priorities (3 cols), Habits (3 cols), Today's Overview (3 cols)
              { type: 'ScheduleWidget', x: 0, y: 4, w: 3, h: 3, pinned: true },
              { type: 'PrioritiesWidget', x: 3, y: 4, w: 3, h: 3, pinned: true },
              { type: 'HabitsWidget', x: 6, y: 4, w: 3, h: 3, pinned: true },
              { type: 'TodayOverviewWidget', x: 9, y: 4, w: 3, h: 3, pinned: true },
              
              // Row 4: Trading Overview (3 cols), Study Progress (3 cols), Finance Overview (3 cols), Projects Overview (3 cols)
              { type: 'TradingOverviewWidget', x: 0, y: 7, w: 3, h: 3, pinned: true },
              { type: 'StudyProgressWidget', x: 3, y: 7, w: 3, h: 3, pinned: true },
              { type: 'FinanceOverviewWidget', x: 6, y: 7, w: 3, h: 3, pinned: true },
              { type: 'ProjectsOverviewWidget', x: 9, y: 7, w: 3, h: 3, pinned: true },
              
              // Row 5: Quick Actions (3 cols), Calendar Overview (3 cols), Recent Notes (2 cols), Recent Trades (2 cols), System Status (2 cols)
              { type: 'QuickActionsWidget', x: 0, y: 10, w: 3, h: 2, pinned: true },
              { type: 'CalendarOverviewWidget', x: 3, y: 10, w: 3, h: 2, pinned: true },
              { type: 'RecentNotesWidget', x: 6, y: 10, w: 2, h: 2, pinned: true },
              { type: 'RecentTradesWidget', x: 8, y: 10, w: 2, h: 2, pinned: true },
              { type: 'SystemStatusWidget', x: 10, y: 10, w: 2, h: 2, pinned: true },
            ]
          }
        }
      }
    },
    create: {
      email: 'anant@revwall.os',
      name: 'Anant Bhardwaj',
      password: hashedPassword,
      settings: {
        create: {
          theme: 'dark'
        }
      },
      dashboards: {
        create: {
          name: 'Life Command Center',
          isDefault: true,
          widgets: {
            create: [
              // Row 1: Full-width GaugesWidget
              { type: 'GaugesWidget', x: 0, y: 0, w: 12, h: 2, pinned: true },
              
              // Row 2: Quote (3 cols), Focus Timer (3 cols)
              { type: 'QuoteWidget', x: 0, y: 2, w: 3, h: 2, pinned: true },
              { type: 'FocusTimerWidget', x: 3, y: 2, w: 3, h: 2, pinned: true },
              
              // Row 3: Schedule (3 cols), Priorities (3 cols), Habits (3 cols), Today's Overview (3 cols)
              { type: 'ScheduleWidget', x: 0, y: 4, w: 3, h: 3, pinned: true },
              { type: 'PrioritiesWidget', x: 3, y: 4, w: 3, h: 3, pinned: true },
              { type: 'HabitsWidget', x: 6, y: 4, w: 3, h: 3, pinned: true },
              { type: 'TodayOverviewWidget', x: 9, y: 4, w: 3, h: 3, pinned: true },
              
              // Row 4: Trading Overview (3 cols), Study Progress (3 cols), Finance Overview (3 cols), Projects Overview (3 cols)
              { type: 'TradingOverviewWidget', x: 0, y: 7, w: 3, h: 3, pinned: true },
              { type: 'StudyProgressWidget', x: 3, y: 7, w: 3, h: 3, pinned: true },
              { type: 'FinanceOverviewWidget', x: 6, y: 7, w: 3, h: 3, pinned: true },
              { type: 'ProjectsOverviewWidget', x: 9, y: 7, w: 3, h: 3, pinned: true },
              
              // Row 5: Quick Actions (3 cols), Calendar Overview (3 cols), Recent Notes (2 cols), Recent Trades (2 cols), System Status (2 cols)
              { type: 'QuickActionsWidget', x: 0, y: 10, w: 3, h: 2, pinned: true },
              { type: 'CalendarOverviewWidget', x: 3, y: 10, w: 3, h: 2, pinned: true },
              { type: 'RecentNotesWidget', x: 6, y: 10, w: 2, h: 2, pinned: true },
              { type: 'RecentTradesWidget', x: 8, y: 10, w: 2, h: 2, pinned: true },
              { type: 'SystemStatusWidget', x: 10, y: 10, w: 2, h: 2, pinned: true },
            ]
          }
        }
      }
    }
  })

  console.log('Database seeded with demo user!', { userId: user.id })
}

main()
  .then(async () => {
    await prisma.$disconnect()
  })
  .catch(async (e) => {
    console.error(e)
    await prisma.$disconnect()
    process.exit(1)
  })
