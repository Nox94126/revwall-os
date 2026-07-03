"use client"

import React, { useState, useEffect, useMemo } from "react"
import { Checkbox } from "@/components/ui/checkbox"
import { LineChart, Line, BarChart, Bar, ResponsiveContainer, YAxis, Tooltip as RechartsTooltip, XAxis, Cell } from "recharts"
import { toggleTaskComplete } from "@/app/actions/task-actions"
import { toggleHabitLogServer } from "@/app/actions/habit-actions"
import Link from "next/link"

const RadialGauge = ({ value, label, subtitle, color }: { value: number, label: string, subtitle: string, color: string }) => {
  const radius = 35
  const circumference = 2 * Math.PI * radius
  const strokeDashoffset = circumference - (value / 100) * circumference
  const glowIntensity = Math.max(0.15, value / 100 * 0.4)
  return (
    <div className="flex flex-col items-center">
      <span className="text-[10px] font-semibold tracking-widest text-gray-400 uppercase mb-3">{label}</span>
      <div className="relative w-24 h-24 flex items-center justify-center">
        <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
          <circle cx="50" cy="50" r={radius} className="stroke-slate-700 stroke-[6px] fill-transparent" />
          <circle 
            cx="50" cy="50" r={radius} 
            className="stroke-[6px] fill-transparent transition-all duration-1000 ease-out"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            style={{ 
              stroke: color,
              filter: `drop-shadow(0 0 ${glowIntensity * 6}px ${color})`
            }}
          />
        </svg>
        <div className="absolute flex flex-col items-center justify-center">
          <span className="font-display text-3xl font-semibold leading-none" style={{ 
            color, 
            textShadow: `0 0 ${glowIntensity * 4}px ${color}` 
          }}>{value}</span>
          <span className="text-[10px] text-gray-400">/100</span>
        </div>
      </div>
      <span className="text-xs mt-3" style={{ 
        color, 
        textShadow: `0 0 ${glowIntensity * 3}px ${color}` 
      }}>{subtitle}</span>
    </div>
  )
}

export const GaugesWidget = ({ habits }: { habits?: any[] }) => {
  const consistency = useMemo(() => {
    if (!habits || habits.length === 0) return 0;
    
    const today = new Date();
    // Calculate for last 7 days for better consistency tracking
    const sevenDaysAgo = new Date(today);
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);
    
    let totalLogsPossible = 0;
    let totalLogsCompleted = 0;
    
    habits.forEach(habit => {
      // For each habit, check each of the last 7 days
      for (let i = 0; i < 7; i++) {
        totalLogsPossible++;
        const checkDate = new Date(today);
        checkDate.setDate(checkDate.getDate() - i);
        const checkDateStr = checkDate.toISOString().split('T')[0];
        
        const logForDay = habit.logs?.find((log: any) => {
          const logDateStr = new Date(log.date).toISOString().split('T')[0];
          return logDateStr === checkDateStr;
        });
        
        if (logForDay && logForDay.completed) {
          totalLogsCompleted++;
        }
      }
    });
    
    return totalLogsPossible > 0 ? Math.round((totalLogsCompleted / totalLogsPossible) * 100) : 0;
  }, [habits]);

  return (
    <div className="h-full flex flex-col">
      <div className="mb-4">
        <h2 className="text-2xl font-display font-bold text-white">LIFE COMMAND CENTER</h2>
        <p className="text-sm text-gray-400 mt-1">Your complete overview across all areas of life.</p>
      </div>
      <div className="flex-1 flex items-center justify-around px-4">
        <RadialGauge value={84} label="Life Score" subtitle="Excellent" color="#A78BFA" />
        <RadialGauge value={90} label="Discipline" subtitle="Outstanding" color="#38BDF8" />
        <RadialGauge value={consistency} label="Consistency" subtitle={consistency > 80 ? "Unstoppable" : "Building"} color="#4ADE80" />
        <RadialGauge value={78} label="Productivity" subtitle="Good" color="#FBBF24" />
        <RadialGauge value={88} label="Momentum" subtitle="On Fire" color="#F87171" />
      </div>
    </div>
  )
}

export const QuoteWidget = () => (
  <div className="h-full flex flex-col">
    <span className="text-[10px] font-semibold tracking-widest text-gray-400 uppercase mb-4">QUOTE OF THE DAY</span>
    <div className="flex-1 flex flex-col justify-center">
      <p className="font-display text-xl leading-relaxed text-white">
        "Success is the sum of small efforts, repeated day in and day out."
      </p>
      <span className="text-sm text-gray-400 mt-4">— Robert Collier</span>
    </div>
  </div>
)

export const FocusTimerWidget = () => {
  const [timeLeft, setTimeLeft] = useState(25 * 60)
  const [isActive, setIsActive] = useState(false)
  const [mode, setMode] = useState('Pomodoro')

  useEffect(() => {
    let interval: NodeJS.Timeout | null = null
    if (isActive && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft(t => t - 1)
      }, 1000)
    } else if (timeLeft === 0) {
      setIsActive(false)
    }
    return () => { if (interval) clearInterval(interval) }
  }, [isActive, timeLeft])

  const toggleTimer = () => setIsActive(!isActive)
  const setTimer = (m: number, label: string) => {
    setIsActive(false)
    setTimeLeft(m * 60)
    setMode(label)
  }

  const mins = Math.floor(timeLeft / 60)
  const secs = timeLeft % 60
  const display = `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`

  return (
    <div className="h-full flex flex-col">
      <span className="text-[10px] font-semibold tracking-widest text-gray-400 uppercase mb-4">FOCUS TIMER</span>
      <div className="flex gap-2 mb-4">
        <button onClick={() => setTimer(25, 'Pomodoro')} className={`text-[10px] px-3 py-1 rounded-full transition-colors ${mode === 'Pomodoro' ? 'bg-purple-500/20 text-purple-400 shadow-glow-purple' : 'text-gray-400 hover:text-white'}`}>Pomodoro</button>
        <button onClick={() => setTimer(60, 'Deep Work')} className={`text-[10px] px-3 py-1 rounded-full transition-colors ${mode === 'Deep Work' ? 'bg-purple-500/20 text-purple-400 shadow-glow-purple' : 'text-gray-400 hover:text-white'}`}>Deep Work</button>
        <button onClick={() => setTimer(5, 'Short Break')} className={`text-[10px] px-3 py-1 rounded-full transition-colors ${mode === 'Short Break' ? 'bg-purple-500/20 text-purple-400 shadow-glow-purple' : 'text-gray-400 hover:text-white'}`}>Break</button>
      </div>
      <div className="flex-1 flex flex-col items-center justify-center relative">
         <div className={`w-32 h-32 rounded-full border-[6px] flex items-center justify-center transition-colors duration-1000 ${isActive ? 'border-purple-500 shadow-glow-purple' : 'border-slate-700'}`}>
            <div className="flex flex-col items-center">
              <span className="font-mono text-4xl text-white text-glow-purple">{display}</span>
              <span className="text-[10px] text-gray-400">{mode}</span>
            </div>
         </div>
         <button onClick={toggleTimer} className="absolute bottom-2 right-4 w-10 h-10 bg-purple-500 rounded-full flex items-center justify-center text-slate-900 shadow-glow-purple hover:bg-purple-400 transition-colors cursor-pointer">
            {isActive ? '⏸' : '▶'}
         </button>
      </div>
      <div className="text-right text-xs text-gray-400 mt-2">Completed Cycles: 4/8</div>
    </div>
  )
}

export const ScheduleWidget = ({ tasks }: { tasks?: any[] }) => {
  const dueToday = useMemo(() => {
    const todayStr = new Date().toISOString().split('T')[0];
    const d = (tasks || []).filter(t => t.dueDate && new Date(t.dueDate).toISOString().split('T')[0] === todayStr && t.status !== 'DONE');
    const priorityWeight: any = { HIGH: 3, MEDIUM: 2, LOW: 1 };
    d.sort((a, b) => priorityWeight[b.priority] - priorityWeight[a.priority]);
    return d;
  }, [tasks]);

  const getPriorityColor = (priority: string) => {
    if (priority === 'HIGH') return 'text-red-400';
    if (priority === 'MEDIUM') return 'text-amber-400';
    return 'text-gray-500';
  };

  return (
    <div className="h-full flex flex-col">
      <span className="text-[10px] font-semibold tracking-widest text-gray-400 uppercase mb-4">TODAY'S SCHEDULE</span>
      <div className="flex-1 overflow-hidden space-y-4">
        {dueToday.map((task) => (
          <div key={task.id} className="flex gap-4 items-center hover:bg-surface-highlight/50 p-2 rounded-md transition-colors">
            <span className={`text-xs font-mono ${getPriorityColor(task.priority)} text-glow-${task.priority.toLowerCase()} w-16`}>{task.priority}</span>
            <div className={`w-2 h-2 rounded-full ${task.priority === 'HIGH' ? 'bg-red-500 shadow-glow-red' : task.priority === 'MEDIUM' ? 'bg-amber-500 shadow-glow-amber' : 'bg-gray-500'}`}></div>
            <span className="text-sm text-white truncate" title={task.title}>{task.title}</span>
          </div>
        ))}
        {dueToday.length === 0 && <div className="text-sm text-gray-400">No tasks due today.</div>}
      </div>
    </div>
  )
}

export const PrioritiesWidget = ({ tasks }: { tasks?: any[] }) => {
  const topTasks = useMemo(() => tasks ? tasks.slice(0, 5) : [], [tasks]);

  const getPriorityBadgeClass = (priority: string) => {
    if (priority === 'HIGH') return 'bg-red-500/20 text-red-400 shadow-glow-red';
    if (priority === 'MEDIUM') return 'bg-amber-500/20 text-amber-400 shadow-glow-amber';
    return 'bg-gray-500/20 text-gray-400';
  };

  return (
    <div className="h-full flex flex-col">
      <span className="text-[10px] font-semibold tracking-widest text-gray-400 uppercase mb-4">TOP PRIORITIES</span>
      <div className="flex-1 space-y-4">
        {topTasks.map((task: any) => (
          <div key={task.id} className="flex items-center gap-3">
            <Checkbox 
              id={`task-${task.id}`} 
              checked={task.status === 'DONE'} 
              onCheckedChange={() => toggleTaskComplete(task.id, task.status)}
            />
            <label htmlFor={`task-${task.id}`} className="text-sm text-white flex-1 cursor-pointer truncate pr-2">
              {task.title}
            </label>
            <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${getPriorityBadgeClass(task.priority)} text-glow-${task.priority.toLowerCase()}`}>
              {task.priority}
            </span>
          </div>
        ))}
        {topTasks.length === 0 && <div className="text-sm text-gray-400">No priorities set.</div>}
      </div>
    </div>
  )
}

export const HabitsWidget = ({ habits }: { habits?: any[] }) => {
  const habitList = habits || [];
  const today = useMemo(() => new Date(), []);
  const days = useMemo(() => {
    return Array(7).fill(0).map((_, i) => {
      const d = new Date(today);
      d.setDate(d.getDate() - (6 - i));
      return d;
    });
  }, [today]);

  const [logs, setLogs] = useState<Record<string, Record<string, boolean>>>({});
  useEffect(() => {
    const initialLogs: Record<string, Record<string, boolean>> = {};
    if (habits) {
      habits.forEach(h => {
        initialLogs[h.id] = {};
        if (h.logs) {
          h.logs.forEach((log: any) => {
            const dateStr = new Date(log.date).toISOString().split('T')[0];
            initialLogs[h.id][dateStr] = log.completed;
          });
        }
      });
      setLogs(initialLogs);
    }
  }, [habits]);

  const toggleHabit = async (habitId: string, date: Date) => {
    const dateStr = date.toISOString().split('T')[0];
    const isCompleted = logs[habitId]?.[dateStr] || false;
    const newStatus = !isCompleted;
    setLogs(prev => ({ ...prev, [habitId]: { ...prev[habitId], [dateStr]: newStatus } }));
    try { await toggleHabitLogServer(habitId, dateStr, newStatus); } catch (e) { console.error("Failed to toggle habit"); }
  };

  const calculateStreak = (habitId: string) => {
    let currentStreak = 0;
    const checkDate = new Date(today);
    const todayStr = today.toISOString().split('T')[0];
    while (true) {
      const dStr = checkDate.toISOString().split('T')[0];
      const isCompleted = logs[habitId]?.[dStr] || false;
      if (isCompleted) currentStreak++;
      else if (dStr !== todayStr) break;
      checkDate.setDate(checkDate.getDate() - 1);
      if (currentStreak > 365) break;
    }
    return currentStreak;
  };

  return (
    <div className="h-full flex flex-col">
      <span className="text-[10px] font-semibold tracking-widest text-gray-400 uppercase mb-4">HABIT TRACKER</span>
      <div className="flex-1">
        <div className="flex mb-2">
           <div className="w-32"></div>
           {days.map((d, i) => <div key={i} className="flex-1 text-center text-[10px] text-gray-400">{d.toLocaleDateString('en-US', { weekday: 'narrow' })}</div>)}
        </div>
        {habitList.map((habit, i) => {
          const streak = calculateStreak(habit.id);
          return (
            <div key={habit.id || i} className="flex items-center mb-3 group">
              <div className="w-32 flex items-center pr-2">
                <span className="text-sm text-white truncate" title={habit.name}>{habit.name}</span>
                {streak >= 3 && <span className="ml-1 text-[10px] text-green-400 text-glow-green flex items-center font-bold" title={`${streak} day streak!`}><span className="text-sm">🔥</span>{streak}</span>}
              </div>
              {days.map((d, j) => {
                const dateStr = d.toISOString().split('T')[0];
                const completed = logs[habit.id]?.[dateStr] || false;
                return (
                  <div key={j} className="flex-1 flex justify-center">
                    <button 
                      onClick={() => toggleHabit(habit.id, d)}
                      className={`w-4 h-4 rounded-full transition-all duration-300 hover:scale-110 hover:ring-2 hover:ring-green-500/50 cursor-pointer ${completed ? 'bg-green-500 shadow-glow-green' : 'border-2 border-gray-600 bg-transparent'}`}
                    />
                  </div>
                )
              })}
            </div>
          )
        })}
        {habitList.length === 0 && <div className="text-sm text-gray-400 text-center pt-4">No habits tracked.</div>}
      </div>
    </div>
  )
}

export const TodayOverviewWidget = ({ tasks, trades, studySessions }: { tasks?: any[], trades?: any[], studySessions?: any[] }) => {
  const completedToday = useMemo(() => {
    const todayStr = new Date().toISOString().split('T')[0];
    return (tasks || []).filter(t => t.status === 'DONE' && new Date(t.updatedAt).toISOString().split('T')[0] === todayStr).length;
  }, [tasks]);
  const studyHours = useMemo(() => {
    const todayStr = new Date().toISOString().split('T')[0];
    return (studySessions || []).filter(s => new Date(s.date).toISOString().split('T')[0] === todayStr).reduce((sum, s) => sum + (s.duration || 0), 0) / 60;
  }, [studySessions]);
  const tradingPnl = useMemo(() => {
    const todayStr = new Date().toISOString().split('T')[0];
    return (trades || []).filter(t => new Date(t.date).toISOString().split('T')[0] === todayStr).reduce((sum, t) => sum + (t.pnl || 0), 0);
  }, [trades]);

  const items = [
    { label: 'Tasks Completed', value: completedToday, target: 5, color: '#4ADE80', glow: 'text-glow-green' },
    { label: 'Study Hours', value: studyHours, target: 4, color: '#38BDF8', glow: 'text-glow-blue' },
    { label: 'Trading P&L', value: tradingPnl, target: 5000, color: tradingPnl >= 0 ? '#4ADE80' : '#F87171', glow: tradingPnl >= 0 ? 'text-glow-green' : 'text-glow-red', prefix: '₹' },
    { label: 'Water Intake', value: 6, target: 8, color: '#38BDF8', glow: 'text-glow-blue', suffix: ' glasses' },
    { label: 'Calories', value: 1800, target: 2000, color: '#FBBF24', glow: 'text-glow-amber', suffix: ' kcal' },
    { label: 'Steps', value: 8500, target: 10000, color: '#A78BFA', glow: 'text-glow-purple', suffix: '' }
  ];

  return (
    <div className="h-full flex flex-col">
      <span className="text-[10px] font-semibold tracking-widest text-gray-400 uppercase mb-4">TODAY'S OVERVIEW</span>
      <div className="flex-1 space-y-3 overflow-hidden">
        {items.map((item, i) => {
          const progress = Math.min(100, Math.max(0, (item.value / item.target) * 100));
          return (
            <div key={i} className="flex flex-col">
              <div className="flex justify-between text-sm mb-1">
                <span className="text-white">{item.label}</span>
                <span className={`font-mono ${item.glow}`} style={{ color: item.color }}>
                  {item.prefix || ''}{Number.isInteger(item.value) ? item.value : item.value.toFixed(1)}{item.suffix || ''}
                </span>
              </div>
              <div className="h-2 bg-slate-700 rounded-full overflow-hidden">
                <div className="h-full transition-all duration-700" style={{ 
                  width: `${progress}%`, 
                  backgroundColor: item.color,
                  boxShadow: `0 0 8px ${item.color}`
                }} />
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export const TradingOverviewWidget = ({ trades, accountBalance }: { trades?: any[], accountBalance?: number }) => {
  const { totalTrades, winRate, currentBalance, todayPnl, chartData, rrRatio } = useMemo(() => {
    const actualTrades = trades || [];
    const totalTrades = actualTrades.length
    const winningTrades = actualTrades.filter(t => t.pnl && t.pnl > 0).length
    const winRate = totalTrades > 0 ? Math.round((winningTrades / totalTrades) * 100) : 0
    const totalPnl = actualTrades.reduce((sum, t) => sum + (t.pnl || 0), 0)
    const currentBalance = (accountBalance || 0) + totalPnl;

    const todayStr = new Date().toISOString().split('T')[0];
    const todayPnl = actualTrades.filter(t => new Date(t.date).toISOString().split('T')[0] === todayStr).reduce((sum, t) => sum + (t.pnl || 0), 0);
    
    const winningAmount = actualTrades.filter(t => t.pnl && t.pnl > 0).reduce((sum, t) => sum + t.pnl, 0);
    const losingAmount = Math.abs(actualTrades.filter(t => t.pnl && t.pnl < 0).reduce((sum, t) => sum + t.pnl, 0));
    const rrRatio = losingAmount > 0 ? (winningAmount / losingAmount).toFixed(2) : '0.00';

    let tempBalance = accountBalance || 0;
    let chartData = actualTrades.map(trade => {
      tempBalance += (trade.pnl || 0);
      return {
        date: new Date(trade.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        balance: tempBalance
      }
    });
    if (chartData.length === 0) {
      chartData = [{ date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' }), balance: currentBalance }];
    }

    return { totalTrades, winRate, currentBalance, todayPnl, chartData, rrRatio }
  }, [trades, accountBalance])

  return (
    <div className="h-full flex flex-col">
      <div className="flex justify-between items-center mb-4">
        <span className="text-[10px] font-semibold tracking-widest text-gray-400 uppercase">TRADING OVERVIEW</span>
      </div>
      <div className="grid grid-cols-2 gap-4 mb-4">
        <div>
          <span className="text-[10px] font-semibold tracking-widest text-gray-400 uppercase block mb-1">Account Balance</span>
          <span className="text-lg font-mono text-white">₹{currentBalance.toLocaleString()}</span>
        </div>
        <div>
          <span className="text-[10px] font-semibold tracking-widest text-gray-400 uppercase block mb-1">Today's P&L</span>
          <span className={`text-lg font-mono ${todayPnl >= 0 ? 'text-green-400 text-glow-green' : 'text-red-400 text-glow-red'}`}>
            {todayPnl >= 0 ? `+₹${todayPnl.toLocaleString()}` : `-₹${Math.abs(todayPnl).toLocaleString()}`}
          </span>
        </div>
        <div>
          <span className="text-[10px] font-semibold tracking-widest text-gray-400 uppercase block mb-1">Win Rate</span>
          <span className="text-lg font-mono text-purple-400 text-glow-purple">{winRate}%</span>
        </div>
        <div>
          <span className="text-[10px] font-semibold tracking-widest text-gray-400 uppercase block mb-1">R:R Ratio</span>
          <span className="text-lg font-mono text-blue-400 text-glow-blue">{rrRatio}</span>
        </div>
      </div>
      <div className="flex-1 w-full min-h-[120px]">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chartData}>
            <Line type="stepAfter" dataKey="balance" stroke="#A78BFA" strokeWidth={3} dot={false} style={{ filter: 'drop-shadow(0 0 8px #A78BFA)' }} />
            <XAxis dataKey="date" stroke="#9ca3af" fontSize={10} axisLine={false} tickLine={false} />
            <RechartsTooltip 
              contentStyle={{ backgroundColor: '#151b3d', border: '1px solid #293158' }}
              itemStyle={{ color: '#ffffff', fontFamily: 'var(--font-jetbrains-mono)' }} 
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
      <Link href="/trading" className="text-xs text-purple-400 text-glow-purple mt-2 hover:underline text-right">Go to Trading Hub →</Link>
    </div>
  )
}

export const StudyProgressWidget = ({ subjects, studySessions }: { subjects?: any[], studySessions?: any[] }) => {
  const subjectData = useMemo(() => {
    const subj = subjects || [];
    const sessions = studySessions || [];
    return subj.map(s => {
      const totalMinutes = sessions.filter(sess => sess.subjectId === s.id).reduce((sum, sess) => sum + (sess.duration || 0), 0);
      return {
        name: s.name,
        hours: totalMinutes / 60,
        target: s.targetHours || 10
      }
    })
  }, [subjects, studySessions])

  return (
    <div className="h-full flex flex-col">
      <span className="text-[10px] font-semibold tracking-widest text-gray-400 uppercase mb-4">STUDY PROGRESS</span>
      <div className="flex-1 space-y-3 overflow-hidden">
        {subjectData.map((s, i) => {
          const progress = Math.min(100, Math.max(0, (s.hours / s.target) * 100));
          return (
            <div key={i} className="flex flex-col">
              <div className="flex justify-between text-sm mb-1">
                <span className="text-white">{s.name}</span>
                <span className="font-mono text-blue-400 text-glow-blue">{s.hours.toFixed(1)}h</span>
              </div>
              <div className="h-2 bg-slate-700 rounded-full overflow-hidden">
                <div className="h-full bg-blue-500 transition-all duration-700" style={{ width: `${progress}%`, boxShadow: '0 0 8px #38BDF8' }} />
              </div>
            </div>
          )
        })}
        {subjectData.length === 0 && <div className="text-sm text-gray-400 text-center">No subjects added.</div>}
      </div>
    </div>
  )
}

export const FinanceOverviewWidget = ({ transactions }: { transactions?: any[] }) => {
  const monthlyData = useMemo(() => {
    const today = new Date();
    const thisMonth = today.getMonth();
    const thisYear = today.getFullYear();
    const trans = transactions || [];
    let income = 0, expenses = 0, savings = 0;
    
    trans.forEach(t => {
      const d = new Date(t.date);
      if (d.getMonth() === thisMonth && d.getFullYear() === thisYear) {
        if (t.type === 'INCOME') income += t.amount;
        else if (t.type === 'EXPENSE') expenses += t.amount;
        else if (t.type === 'SAVINGS') savings += t.amount;
      }
    });
    return { income, expenses, savings };
  }, [transactions])

  const chartData = [
    { name: 'Income', value: monthlyData.income },
    { name: 'Expenses', value: monthlyData.expenses },
    { name: 'Savings', value: monthlyData.savings }
  ];

  const COLORS = ['#4ADE80', '#F87171', '#A78BFA'];

  return (
    <div className="h-full flex flex-col">
      <span className="text-[10px] font-semibold tracking-widest text-gray-400 uppercase mb-4">FINANCE OVERVIEW</span>
      <div className="grid grid-cols-3 gap-2 mb-4">
        <div className="text-center">
          <span className="text-[10px] font-semibold tracking-widest text-gray-400 uppercase block mb-1">Income</span>
          <span className="text-lg font-mono text-green-400 text-glow-green">₹{monthlyData.income.toLocaleString()}</span>
        </div>
        <div className="text-center">
          <span className="text-[10px] font-semibold tracking-widest text-gray-400 uppercase block mb-1">Expenses</span>
          <span className="text-lg font-mono text-red-400 text-glow-red">₹{monthlyData.expenses.toLocaleString()}</span>
        </div>
        <div className="text-center">
          <span className="text-[10px] font-semibold tracking-widest text-gray-400 uppercase block mb-1">Savings</span>
          <span className="text-lg font-mono text-purple-400 text-glow-purple">₹{monthlyData.savings.toLocaleString()}</span>
        </div>
      </div>
      <div className="flex-1 w-full min-h-[100px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData}>
            <Bar dataKey="value" radius={[4, 4, 0, 0]}>
              {chartData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Bar>
            <XAxis dataKey="name" stroke="#9ca3af" fontSize={10} axisLine={false} tickLine={false} />
            <RechartsTooltip
              contentStyle={{ backgroundColor: '#151b3d', border: '1px solid #293158' }}
              itemStyle={{ color: '#ffffff', fontFamily: 'var(--font-jetbrains-mono)' }}
              formatter={(value) => [`₹${value}`, 'Amount']}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
      <Link href="/finance" className="text-xs text-purple-400 text-glow-purple mt-2 hover:underline text-right">View Full Finances →</Link>
    </div>
  )
}

export const ProjectsOverviewWidget = ({ projects }: { projects?: any[] }) => {
  const projectList = projects || [];
  return (
    <div className="h-full flex flex-col">
      <span className="text-[10px] font-semibold tracking-widest text-gray-400 uppercase mb-4">PROJECTS OVERVIEW</span>
      <div className="flex-1 space-y-4 overflow-hidden">
        {projectList.map((p, i) => (
          <div key={i} className="flex flex-col">
            <div className="flex justify-between text-sm mb-1">
              <span className="text-white">{p.name}</span>
              <span className="font-mono text-amber-400 text-glow-amber">75%</span>
            </div>
            <div className="h-2 bg-slate-700 rounded-full overflow-hidden">
              <div className="h-full bg-amber-500 transition-all duration-700" style={{ width: '75%', boxShadow: '0 0 8px #FBBF24' }} />
            </div>
          </div>
        ))}
        {projectList.length === 0 && <div className="text-sm text-gray-400 text-center">No projects added.</div>}
      </div>
    </div>
  )
}

export const QuickActionsWidget = () => {
  const actions = [
    { icon: '📝', label: 'New Task', href: '/tasks' },
    { icon: '📄', label: 'Add Note', href: '/notes' },
    { icon: '📈', label: 'Log Trade', href: '/trading' },
    { icon: '🎯', label: 'New Goal', href: '/goals' },
    { icon: '📤', label: 'Upload File', href: '/files' },
    { icon: '💪', label: 'New Habit', href: '/habits' },
    { icon: '💰', label: 'Add Expense', href: '/finance' },
    { icon: '⏱️', label: 'Start Timer', href: '/#timer' }
  ]

  return (
    <div className="h-full flex flex-col">
      <span className="text-[10px] font-semibold tracking-widest text-gray-400 uppercase mb-4">QUICK ACTIONS</span>
      <div className="flex-1 grid grid-cols-4 gap-2">
        {actions.map((a, i) => (
          <Link key={i} href={a.href} className="flex flex-col items-center justify-center p-2 bg-surface-highlight/30 rounded-lg hover:bg-surface-highlight/50 hover:shadow-glow-purple transition-all duration-300 hover:scale-105">
            <span className="text-2xl mb-1">{a.icon}</span>
            <span className="text-[10px] text-gray-400 text-center">{a.label}</span>
          </Link>
        ))}
      </div>
    </div>
  )
}

export const CalendarOverviewWidget = () => {
  const today = new Date();
  const year = today.getFullYear();
  const month = today.getMonth();
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const days: (number | null)[] = [];
  for (let i = 0; i < firstDay; i++) days.push(null);
  for (let i = 1; i <= daysInMonth; i++) days.push(i);
  
  const upcomingEvents = [
    { date: 'July 5', title: 'Math Exam' },
    { date: 'July 7', title: 'Trading Review' },
    { date: 'July 10', title: 'Project Deadline' }
  ];

  return (
    <div className="h-full flex flex-col">
      <span className="text-[10px] font-semibold tracking-widest text-gray-400 uppercase mb-4">CALENDAR OVERVIEW</span>
      <div className="flex-1 flex flex-col gap-2">
        <div className="grid grid-cols-7 gap-1 text-center text-[10px] text-gray-400 mb-1">
          <span>Sun</span><span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span><span>Sat</span>
        </div>
        <div className="grid grid-cols-7 gap-1 text-center">
          {days.map((d, i) => (
            <div key={i} className={`text-xs ${d === today.getDate() ? 'bg-purple-500 text-slate-900 font-bold rounded-full shadow-glow-purple' : d ? 'text-white' : 'text-transparent'} py-1`}>{d}</div>
          ))}
        </div>
        <div className="mt-4 flex-1">
          <span className="text-[10px] font-semibold tracking-widest text-gray-400 uppercase block mb-2">Upcoming Events</span>
          {upcomingEvents.map((e, i) => (
            <div key={i} className="flex justify-between py-1 border-b border-slate-700 text-xs">
              <span className="text-purple-400 text-glow-purple font-mono">{e.date}</span>
              <span className="text-white">{e.title}</span>
            </div>
          ))}
        </div>
      </div>
      <Link href="/calendar" className="text-xs text-purple-400 text-glow-purple mt-2 hover:underline text-right">View Full Calendar →</Link>
    </div>
  )
}

export const RecentNotesWidget = ({ notes }: { notes?: any[] }) => {
  const recentNotes = (notes || []).slice(0, 5);
  return (
    <div className="h-full flex flex-col">
      <span className="text-[10px] font-semibold tracking-widest text-gray-400 uppercase mb-4">RECENT NOTES</span>
      <div className="flex-1 space-y-3 overflow-hidden">
        {recentNotes.map((n, i) => (
          <div key={i} className="p-2 bg-surface-highlight/30 rounded-lg hover:bg-surface-highlight/50 transition-colors">
            <span className="text-sm font-medium text-white">{n.title}</span>
            <span className="text-[10px] text-gray-400 block mt-1">{new Date(n.createdAt).toLocaleDateString()}</span>
          </div>
        ))}
        {recentNotes.length === 0 && <div className="text-sm text-gray-400 text-center">No notes yet.</div>}
      </div>
    </div>
  )
}

export const RecentTradesWidget = ({ trades }: { trades?: any[] }) => {
  const recentTrades = (trades || []).slice(0, 5);
  return (
    <div className="h-full flex flex-col">
      <span className="text-[10px] font-semibold tracking-widest text-gray-400 uppercase mb-4">RECENT TRADES</span>
      <div className="flex-1 space-y-2 overflow-hidden">
        {recentTrades.map((t, i) => (
          <div key={i} className="flex justify-between py-1 border-b border-slate-700 text-xs">
            <div className="flex flex-col">
              <span className="font-mono text-white">{t.pair}</span>
              <span className="text-gray-400">{new Date(t.date).toLocaleDateString()}</span>
            </div>
            <span className={`font-mono ${t.pnl >= 0 ? 'text-green-400 text-glow-green' : 'text-red-400 text-glow-red'}`}>
              {t.pnl >= 0 ? `+₹${t.pnl.toLocaleString()}` : `-₹${Math.abs(t.pnl).toLocaleString()}`}
            </span>
          </div>
        ))}
        {recentTrades.length === 0 && <div className="text-sm text-gray-400 text-center">No trades logged yet.</div>}
      </div>
    </div>
  )
}

export const SystemStatusWidget = () => {
  const services = [
    { name: 'Trading Engine', status: 'online' },
    { name: 'WooCommerce', status: 'online' },
    { name: 'Database', status: 'online' },
    { name: 'Storage', status: 'online' }
  ];
  
  return (
    <div className="h-full flex flex-col">
      <span className="text-[10px] font-semibold tracking-widest text-gray-400 uppercase mb-4">SYSTEM STATUS</span>
      <div className="flex-1 space-y-2">
        {services.map((s, i) => (
          <div key={i} className="flex justify-between items-center py-1 text-xs">
            <span className="text-white">{s.name}</span>
            <div className="flex items-center gap-1">
              <div className="w-2 h-2 rounded-full bg-green-500 shadow-glow-green animate-pulse"></div>
              <span className="text-gray-400 capitalize">{s.status}</span>
            </div>
          </div>
        ))}
        <div className="mt-4 p-2 bg-surface-highlight/30 rounded-lg text-xs text-center text-gray-400">
          Last updated: {new Date().toLocaleTimeString()}
        </div>
      </div>
    </div>
  )
}
