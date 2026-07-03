export const dynamic = "force-dynamic";

import { PrismaClient } from "@prisma/client"
import { getSession } from "@/lib/auth"
import { redirect } from "next/navigation"
import { createHabit, deleteHabit, toggleHabitLogServer } from "@/app/actions/habit-actions"

const prisma = new PrismaClient()

export default async function HabitsPage() {
  const session = await getSession()
  if (!session) redirect('/login')

  const habits = await prisma.habit.findMany({
    where: { userId: session.userId },
    include: { logs: true },
    orderBy: { createdAt: 'asc' }
  })

  const today = new Date();
  const days = Array(7).fill(0).map((_, i) => {
    const d = new Date(today);
    d.setDate(d.getDate() - (6 - i));
    return d;
  });

  return (
    <div className="h-full w-full max-w-5xl mx-auto p-6">
      <h1 className="text-3xl font-display font-semibold mb-8">HABIT TRACKER</h1>
      
      <div className="glass-card p-6 rounded-xl mb-8">
        <h2 className="text-sm font-semibold tracking-widest text-text-muted uppercase mb-4">New Habit</h2>
        <form action={createHabit} className="flex gap-4">
          <input 
            type="text" 
            name="name" 
            placeholder="Habit name (e.g. Meditation)" 
            className="flex-1 bg-background border border-border rounded-md px-4 text-text-main focus:outline-none focus:border-gold"
            required 
          />
          <select name="frequency" className="bg-background border border-border rounded-md px-4 text-text-main focus:outline-none focus:border-gold">
            <option value="DAILY">Daily</option>
            <option value="WEEKLY">Weekly</option>
          </select>
          <button type="submit" className="bg-gold text-background font-bold px-6 py-2 rounded-md hover:bg-gold-highlight transition-colors">Add</button>
        </form>
      </div>

      <div className="glass-card rounded-xl p-6">
        <div className="flex mb-4 border-b border-border pb-2">
           <div className="w-48 text-sm font-semibold text-text-muted uppercase tracking-widest">Habit</div>
           {days.map((d, i) => (
             <div key={i} className="flex-1 text-center text-xs text-text-muted">
               <div>{d.toLocaleDateString('en-US', { weekday: 'short' })}</div>
               <div className="font-mono mt-1">{d.getDate()}</div>
             </div>
           ))}
           <div className="w-20 text-center text-xs text-text-muted uppercase tracking-widest">Action</div>
        </div>
        
        {habits.length === 0 ? (
          <div className="p-8 text-center text-text-muted">No habits tracked yet.</div>
        ) : (
          <div className="space-y-4">
            {habits.map(habit => (
              <div key={habit.id} className="flex items-center hover:bg-surface-highlight/30 p-2 rounded-md transition-colors -mx-2">
                <span className="w-48 text-sm text-text-main font-medium pl-2">{habit.name}</span>
                {days.map((d, j) => {
                  const dateStr = d.toISOString().split('T')[0];
                  const log = habit.logs.find((l: any) => new Date(l.date).toISOString().split('T')[0] === dateStr);
                  const completed = log?.completed || false;
                  
                  return (
                    <div key={j} className="flex-1 flex justify-center">
                      <form action={toggleHabitLogServer.bind(null, habit.id, dateStr, !completed)}>
                        <button 
                          type="submit"
                          className={`w-6 h-6 rounded-full transition-all duration-300 hover:scale-110 ${completed ? 'bg-status-rise shadow-[0_0_8px_rgba(79,209,165,0.4)]' : 'border-2 border-surface-highlight bg-transparent'}`}
                        />
                      </form>
                    </div>
                  )
                })}
                <div className="w-20 text-center">
                  <form action={deleteHabit.bind(null, habit.id)}>
                    <button type="submit" className="text-text-muted hover:text-status-fall transition-colors text-xs uppercase tracking-widest font-semibold p-2">Delete</button>
                  </form>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
