"use client"

import { useState, useEffect, useCallback } from "react"
import { FocusTimerWidget } from "@/components/widgets/all-widgets"
import { Play, Pause, RotateCcw, Coffee, Brain, Timer, Flame, BarChart3 } from "lucide-react"

const MODES = [
  { id: "pomodoro", label: "Pomodoro", mins: 25, color: "#A78BFA", icon: Timer, desc: "25 min focus + 5 min break" },
  { id: "deep", label: "Deep Work", mins: 60, color: "#38BDF8", icon: Brain, desc: "Extended focus session" },
  { id: "short", label: "Short Break", mins: 5, color: "#4ADE80", icon: Coffee, desc: "Quick recharge" },
  { id: "long", label: "Long Break", mins: 15, color: "#FBBF24", icon: Coffee, desc: "Extended rest" },
]

export default function FocusPage() {
  const [activeMode, setActiveMode] = useState(MODES[0])
  const [timeLeft, setTimeLeft] = useState(MODES[0].mins * 60)
  const [running, setRunning] = useState(false)
  const [sessions, setSessions] = useState(0)
  const [totalFocusMin, setTotalFocusMin] = useState(0)

  useEffect(() => {
    if (typeof window !== "undefined") {
      const stored = localStorage.getItem("revwall_focus_stats")
      if (stored) {
        const parsed = JSON.parse(stored)
        setSessions(parsed.sessions || 0)
        setTotalFocusMin(parsed.totalFocusMin || 0)
      }
    }
  }, [])

  const saveStats = useCallback((s: number, m: number) => {
    localStorage.setItem("revwall_focus_stats", JSON.stringify({ sessions: s, totalFocusMin: m }))
  }, [])

  useEffect(() => {
    if (!running) return
    const iv = setInterval(() => {
      setTimeLeft(t => {
        if (t <= 1) {
          setRunning(false)
          if (activeMode.id === "pomodoro" || activeMode.id === "deep") {
            const newSessions = sessions + 1
            const newTotal = totalFocusMin + activeMode.mins
            setSessions(newSessions)
            setTotalFocusMin(newTotal)
            saveStats(newSessions, newTotal)
          }
          return 0
        }
        return t - 1
      })
    }, 1000)
    return () => clearInterval(iv)
  }, [running, activeMode, sessions, totalFocusMin, saveStats])

  const selectMode = (mode: typeof MODES[0]) => {
    setActiveMode(mode)
    setTimeLeft(mode.mins * 60)
    setRunning(false)
  }

  const reset = () => {
    setTimeLeft(activeMode.mins * 60)
    setRunning(false)
  }

  const mins = Math.floor(timeLeft / 60)
  const secs = timeLeft % 60
  const progress = 1 - timeLeft / (activeMode.mins * 60)

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-display font-bold uppercase tracking-wide">Focus Center</h1>
        <p className="text-xs text-text-muted mt-0.5">Pomodoro timer & deep work sessions</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Timer */}
        <div className="lg:col-span-2 glass-card rounded-2xl p-8 flex flex-col items-center">
          <div className="flex gap-2 mb-8 flex-wrap justify-center">
            {MODES.map(mode => (
              <button
                key={mode.id}
                onClick={() => selectMode(mode)}
                className={`px-4 py-2 rounded-xl text-xs font-semibold border transition-all ${activeMode.id === mode.id ? "border-gold/40 bg-gold/10 text-gold" : "border-border text-text-muted hover:text-text-main"}`}
              >
                {mode.label}
              </button>
            ))}
          </div>

          <div className="relative w-64 h-64 mb-8">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 200 200">
              <circle cx="100" cy="100" r="90" className="fill-transparent stroke-surface-highlight stroke-[8]" />
              <circle cx="100" cy="100" r="90" fill="transparent" strokeWidth="8" strokeLinecap="round"
                stroke={activeMode.color}
                strokeDasharray={2 * Math.PI * 90}
                strokeDashoffset={2 * Math.PI * 90 * (1 - progress)}
                style={{ filter: `drop-shadow(0 0 12px ${activeMode.color}60)`, transition: "stroke-dashoffset 1s linear" }}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="font-mono text-5xl font-bold text-text-main tabular-nums">
                {String(mins).padStart(2, "0")}:{String(secs).padStart(2, "0")}
              </span>
              <span className="text-xs text-text-muted mt-2">{activeMode.desc}</span>
            </div>
          </div>

          <div className="flex gap-3">
            <button
              onClick={() => setRunning(!running)}
              className="btn-gold px-8 py-3 text-sm flex items-center gap-2"
            >
              {running ? <><Pause className="h-4 w-4" /> Pause</> : <><Play className="h-4 w-4" /> Start</>}
            </button>
            <button onClick={reset} className="btn-ghost px-6 py-3 text-sm flex items-center gap-2">
              <RotateCcw className="h-4 w-4" /> Reset
            </button>
          </div>
        </div>

        {/* Stats */}
        <div className="space-y-4">
          <div className="glass-card rounded-xl p-5">
            <div className="flex items-center gap-2 mb-3">
              <Flame className="h-4 w-4 text-amber" />
              <span className="section-label">Today&apos;s Stats</span>
            </div>
            <div className="space-y-4">
              <div>
                <p className="text-3xl font-mono font-bold text-text-main">{sessions}</p>
                <p className="text-xs text-text-muted">Sessions completed</p>
              </div>
              <div>
                <p className="text-3xl font-mono font-bold text-gold">{totalFocusMin}m</p>
                <p className="text-xs text-text-muted">Total focus time</p>
              </div>
            </div>
          </div>

          <div className="glass-card rounded-xl p-5 min-h-[200px]">
            <div className="flex items-center gap-2 mb-3">
              <BarChart3 className="h-4 w-4 text-purple" />
              <span className="section-label">Dashboard Widget</span>
            </div>
            <FocusTimerWidget />
          </div>
        </div>
      </div>
    </div>
  )
}
