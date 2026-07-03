"use client"

import { useState } from "react"
import { createWorkoutLog, deleteWorkoutLog, createReadingItem, updateReadingItem, deleteReadingItem } from "@/app/actions/health-actions"

export function HealthClient({ workouts, readingItems }: { workouts: any[], readingItems: any[] }) {
  const [activeTab, setActiveTab] = useState<"workouts" | "reading">("workouts")

  return (
    <div className="h-full w-full max-w-4xl mx-auto p-6">
      <h1 className="text-3xl font-display font-semibold mb-8">Health Hub</h1>

      <div className="flex gap-2 mb-8">
        <button
          onClick={() => setActiveTab("workouts")}
          className={`px-4 py-2 rounded-md text-xs font-semibold uppercase tracking-widest transition-colors ${activeTab === "workouts" ? "bg-gold text-background" : "border border-border text-text-muted hover:text-text-main"}`}
        >
          Workouts
        </button>
        <button
          onClick={() => setActiveTab("reading")}
          className={`px-4 py-2 rounded-md text-xs font-semibold uppercase tracking-widest transition-colors ${activeTab === "reading" ? "bg-gold text-background" : "border border-border text-text-muted hover:text-text-main"}`}
        >
          Reading
        </button>
      </div>

      {activeTab === "workouts" ? (
        <WorkoutsSection workouts={workouts} />
      ) : (
        <ReadingSection items={readingItems} />
      )}
    </div>
  )
}

function WorkoutsSection({ workouts }: { workouts: any[] }) {
  const totalMinutes = workouts.reduce((sum, w) => sum + w.duration, 0)

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="glass-card p-4 rounded-xl">
          <span className="text-xs font-semibold tracking-widest text-text-muted uppercase block mb-1">Total Workouts</span>
          <span className="text-xl font-mono text-text-main">{workouts.length}</span>
        </div>
        <div className="glass-card p-4 rounded-xl">
          <span className="text-xs font-semibold tracking-widest text-text-muted uppercase block mb-1">Total Time</span>
          <span className="text-xl font-mono text-text-main">{Math.floor(totalMinutes / 60)}h {totalMinutes % 60}m</span>
        </div>
        <div className="glass-card p-4 rounded-xl">
          <span className="text-xs font-semibold tracking-widest text-text-muted uppercase block mb-1">Avg Duration</span>
          <span className="text-xl font-mono text-text-main">{workouts.length > 0 ? Math.round(totalMinutes / workouts.length) : 0}m</span>
        </div>
      </div>

      <div className="glass-card p-6 rounded-xl">
        <h2 className="text-sm font-semibold tracking-widest text-text-muted uppercase mb-4">New Workout</h2>
        <form action={createWorkoutLog} className="flex flex-wrap gap-4">
          <input
            type="text"
            name="type"
            placeholder="Workout type (e.g., Run, Gym)"
            className="bg-background border border-border rounded-md px-4 py-2 text-text-main focus:outline-none focus:border-gold"
            required
          />
          <input
            type="number"
            name="duration"
            placeholder="Duration (minutes)"
            className="bg-background border border-border rounded-md px-4 py-2 text-text-main focus:outline-none focus:border-gold"
            required
          />
          <input
            type="text"
            name="notes"
            placeholder="Notes (optional)"
            className="bg-background border border-border rounded-md px-4 py-2 text-text-main focus:outline-none focus:border-gold"
          />
          <input
            type="date"
            name="date"
            defaultValue={new Date().toISOString().split('T')[0]}
            className="bg-background border border-border rounded-md px-4 py-2 text-text-main focus:outline-none focus:border-gold"
            required
          />
          <button
            type="submit"
            className="bg-gold text-background font-bold px-6 py-2 rounded-md hover:bg-gold-highlight transition-colors"
          >
            Log Workout
          </button>
        </form>
      </div>

      <div className="space-y-4">
        {workouts.length === 0 ? (
          <div className="glass-card p-8 rounded-xl text-center text-text-muted">
            No workouts yet. Log your first workout above!
          </div>
        ) : (
          workouts.map((workout) => (
            <div key={workout.id} className="glass-card p-6 rounded-xl flex items-center justify-between">
              <div>
                <h3 className="text-lg text-text-main font-semibold">{workout.type}</h3>
                <p className="text-sm text-text-muted">
                  {new Date(workout.date).toLocaleDateString()} • {workout.duration}m
                </p>
                {workout.notes && (
                  <p className="text-sm text-text-muted mt-1">{workout.notes}</p>
                )}
              </div>
              <form action={deleteWorkoutLog.bind(null, workout.id)}>
                <button
                  type="submit"
                  className="border border-border px-4 py-2 rounded-md text-xs font-semibold uppercase tracking-widest text-status-fall hover:border-status-fall transition-colors"
                >
                  Delete
                </button>
              </form>
            </div>
          ))
        )}
      </div>
    </div>
  )
}

function ReadingSection({ items }: { items: any[] }) {
  return (
    <div className="space-y-6">
      <div className="glass-card p-6 rounded-xl">
        <h2 className="text-sm font-semibold tracking-widest text-text-muted uppercase mb-4">New Book</h2>
        <form action={createReadingItem} className="flex gap-4">
          <input
            type="text"
            name="title"
            placeholder="Book title"
            className="flex-1 bg-background border border-border rounded-md px-4 py-2 text-text-main focus:outline-none focus:border-gold"
            required
          />
          <input
            type="text"
            name="author"
            placeholder="Author (optional)"
            className="bg-background border border-border rounded-md px-4 py-2 text-text-main focus:outline-none focus:border-gold"
          />
          <button
            type="submit"
            className="bg-gold text-background font-bold px-6 py-2 rounded-md hover:bg-gold-highlight transition-colors"
          >
            Add Book
          </button>
        </form>
      </div>

      <div className="space-y-4">
        {items.length === 0 ? (
          <div className="glass-card p-8 rounded-xl text-center text-text-muted">
            No books yet. Add your first book above!
          </div>
        ) : (
          items.map((item) => (
            <ReadingItem key={item.id} item={item} />
          ))
        )}
      </div>
    </div>
  )
}

function ReadingItem({ item }: { item: any }) {
  const [isEditing, setIsEditing] = useState(false)
  const [title, setTitle] = useState(item.title)
  const [author, setAuthor] = useState(item.author || "")
  const [status, setStatus] = useState(item.status)
  const [progress, setProgress] = useState(item.progress)

  const handleSave = async () => {
    await updateReadingItem(item.id, { title, author, status, progress })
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
          <input
            type="text"
            value={author}
            onChange={(e) => setAuthor(e.target.value)}
            className="w-full bg-background border border-border rounded-md px-4 py-2 text-text-main focus:outline-none focus:border-gold"
          />
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="bg-background border border-border rounded-md px-4 py-2 text-text-main focus:outline-none focus:border-gold"
          >
            <option value="TO_READ">To Read</option>
            <option value="READING">Reading</option>
            <option value="COMPLETED">Completed</option>
          </select>
          <div>
            <label className="text-xs text-text-muted uppercase tracking-widest block mb-1">Progress: {progress}%</label>
            <input
              type="range"
              min="0"
              max="100"
              value={progress}
              onChange={(e) => setProgress(parseInt(e.target.value))}
              className="w-full"
            />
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
            <div className="flex items-center gap-3">
              <h3 className="text-lg text-text-main font-semibold">{item.title}</h3>
              <span className={`text-xs font-semibold uppercase tracking-widest px-2 py-1 rounded ${
                item.status === "TO_READ" ? "bg-surface-highlight text-text-muted" :
                item.status === "READING" ? "bg-gold/20 text-gold" :
                "bg-status-rise/20 text-status-rise"
              }`}>
                {item.status}
              </span>
            </div>
            {item.author && (
              <p className="text-sm text-text-muted mt-1">by {item.author}</p>
            )}
            <div className="mt-2">
              <div className="w-full h-2 bg-surface-highlight rounded-full overflow-hidden">
                <div
                  className="h-full bg-gold transition-all duration-500"
                  style={{ width: `${item.progress}%` }}
                />
              </div>
              <span className="text-xs text-text-muted">{item.progress}%</span>
            </div>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setIsEditing(true)}
              className="border border-border px-4 py-2 rounded-md text-xs font-semibold uppercase tracking-widest hover:border-gold hover:text-gold transition-colors"
            >
              Edit
            </button>
            <form action={deleteReadingItem.bind(null, item.id)}>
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
