"use client"

import { useState } from "react"
import { createGoal, updateGoal, deleteGoal } from "@/app/actions/goal-actions"

export function GoalsClient({ goals }: { goals: any[] }) {
  return (
    <div className="h-full w-full max-w-4xl mx-auto p-6">
      <h1 className="text-3xl font-display font-semibold mb-8">Goals</h1>

      <div className="glass-card p-6 rounded-xl mb-8">
        <h2 className="text-sm font-semibold tracking-widest text-text-muted uppercase mb-4">New Goal</h2>
        <form action={createGoal} className="flex flex-col gap-4">
          <input
            type="text"
            name="title"
            placeholder="Goal title"
            className="w-full bg-background border border-border rounded-md px-4 py-2 text-text-main focus:outline-none focus:border-gold"
            required
          />
          <input
            type="date"
            name="targetDate"
            placeholder="Target date (optional)"
            className="bg-background border border-border rounded-md px-4 py-2 text-text-main focus:outline-none focus:border-gold"
          />
          <button
            type="submit"
            className="bg-gold text-background font-bold px-6 py-2 rounded-md hover:bg-gold-highlight transition-colors self-start"
          >
            Add Goal
          </button>
        </form>
      </div>

      <div className="space-y-4">
        {goals.length === 0 ? (
          <div className="glass-card p-8 rounded-xl text-center text-text-muted">
            No goals yet. Create your first goal above!
          </div>
        ) : (
          goals.map((goal) => (
            <GoalItem key={goal.id} goal={goal} />
          ))
        )}
      </div>
    </div>
  )
}

function GoalItem({ goal }: { goal: any }) {
  const [isEditing, setIsEditing] = useState(false)
  const [title, setTitle] = useState(goal.title)
  const [targetDate, setTargetDate] = useState(
    goal.targetDate ? new Date(goal.targetDate).toISOString().split("T")[0] : ""
  )
  const [progress, setProgress] = useState(goal.progress)

  const handleSave = async () => {
    await updateGoal(goal.id, { title, targetDate, progress })
    setIsEditing(false)
  }

  return (
    <div className="glass-card p-6 rounded-xl">
      {isEditing ? (
        <div className="space-y-4">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full bg-background border border-border rounded-md px-4 py-2 text-text-main focus:outline-none focus:border-gold"
          />
          <div className="flex gap-4 items-center">
            <input
              type="date"
              value={targetDate}
              onChange={(e) => setTargetDate(e.target.value)}
              className="bg-background border border-border rounded-md px-4 py-2 text-text-main focus:outline-none focus:border-gold"
            />
            <div className="flex-1">
              <label className="text-xs text-text-muted uppercase tracking-widest">Progress: {progress}%</label>
              <input
                type="range"
                min="0"
                max="100"
                value={progress}
                onChange={(e) => setProgress(Number(e.target.value))}
                className="w-full"
              />
            </div>
          </div>
          <div className="flex gap-2">
            <button
              onClick={handleSave}
              className="bg-gold text-background font-bold px-4 py-2 rounded-md hover:bg-gold-highlight transition-colors"
            >
              Save
            </button>
            <button
              onClick={() => setIsEditing(false)}
              className="border border-border px-4 py-2 rounded-md text-text-muted hover:text-text-main transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      ) : (
        <div className="flex items-center gap-4">
          <div className="flex-1">
            <h3 className="text-lg text-text-main font-semibold">{goal.title}</h3>
            <div className="mt-2">
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs text-text-muted uppercase tracking-widest">Progress</span>
                <span className="text-xs font-mono text-gold">{goal.progress}%</span>
              </div>
              <div className="w-full h-2 bg-surface-highlight rounded-full overflow-hidden">
                <div
                  className="h-full bg-gold transition-all duration-500"
                  style={{ width: `${goal.progress}%` }}
                />
              </div>
            </div>
            {goal.targetDate && (
              <p className="text-xs text-text-muted mt-2">
                Target: {new Date(goal.targetDate).toLocaleDateString()}
              </p>
            )}
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setIsEditing(true)}
              className="border border-border px-4 py-2 rounded-md text-xs font-semibold uppercase tracking-widest hover:border-gold hover:text-gold transition-colors"
            >
              Edit
            </button>
            <form action={deleteGoal.bind(null, goal.id)}>
              <button
                type="submit"
                className="border border-border px-4 py-2 rounded-md text-xs font-semibold uppercase tracking-widest text-status-fall hover:border-status-fall transition-colors"
              >
                Delete
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
