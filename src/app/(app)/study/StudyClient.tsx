"use client"

import { useState } from "react"
import {
  createSubject,
  deleteSubject,
  createChapter,
  updateChapterStatus,
  deleteChapter,
  createRevision,
  markRevisionComplete,
  logStudySession,
  createExam,
  deleteExam,
} from "@/app/actions/study-actions"
import { LineChart, Line, ResponsiveContainer, XAxis, Tooltip } from "recharts"

// Helper to get days left for an exam
const getDaysLeft = (dateStr: string) => {
  const examDate = new Date(dateStr)
  const today = new Date()
  const timeDiff = examDate.getTime() - today.getTime()
  return Math.ceil(timeDiff / (1000 * 3600 * 24))
}

export default function StudyClient({
  subjects,
  studySessions,
  exams,
}: {
  subjects: any[]
  studySessions: any[]
  exams: any[]
}) {
  const [activeTab, setActiveTab] = useState<"overview" | "sessions">("overview")

  // Prepare weekly study hours chart data
  const weeklyChartData = (() => {
    const last7Days = Array(7)
      .fill(0)
      .map((_, i) => {
        const d = new Date()
        d.setDate(d.getDate() - (6 - i))
        const dateStr = d.toISOString().split("T")[0]
        const daySessions = studySessions.filter(
          (s) => new Date(s.date).toISOString().split("T")[0] === dateStr
        )
        const totalMinutes = daySessions.reduce(
          (sum, s) => sum + s.duration,
          0
        )
        return {
          name: d.toLocaleDateString("en-US", { weekday: "short" }),
          hours: (totalMinutes / 60).toFixed(1),
        }
      })
    return last7Days
  })()

  return (
    <div className="h-full w-full max-w-7xl mx-auto p-6">
      <h1 className="text-3xl font-display font-semibold mb-6">Study Hub</h1>

      {/* Exam Countdown Section */}
      {exams.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          {exams.map((exam) => {
            const daysLeft = getDaysLeft(exam.date)
            return (
              <div key={exam.id} className="glass-card p-4 rounded-xl">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-xs font-semibold tracking-widest text-text-muted uppercase">
                      {exam.type}
                    </span>
                    <h3 className="text-lg font-semibold">{exam.name}</h3>
                    <p className="text-sm text-text-muted">
                      {new Date(exam.date).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-4xl font-display font-bold text-gold">
                      {daysLeft}
                    </p>
                    <p className="text-sm text-text-muted uppercase tracking-widest">
                      days left
                    </p>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      <div className="flex gap-4 mb-6">
        <button
          onClick={() => setActiveTab("overview")}
          className={`px-4 py-2 rounded-md text-xs font-semibold uppercase tracking-widest transition-colors ${
            activeTab === "overview"
              ? "bg-gold text-background"
              : "border border-border text-text-muted hover:text-text-main"
          }`}
        >
          Overview
        </button>
        <button
          onClick={() => setActiveTab("sessions")}
          className={`px-4 py-2 rounded-md text-xs font-semibold uppercase tracking-widest transition-colors ${
            activeTab === "sessions"
              ? "bg-gold text-background"
              : "border border-border text-text-muted hover:text-text-main"
          }`}
        >
          Study Sessions
        </button>
      </div>

      {activeTab === "overview" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Subjects & Chapters Column */}
          <div className="lg:col-span-2 space-y-6">
            {/* Add Subject */}
            <div className="glass-card p-4 rounded-xl">
              <h3 className="text-sm font-semibold tracking-widest text-text-muted uppercase mb-4">
                Add Subject
              </h3>
              <form action={createSubject} className="flex gap-2">
                <input
                  type="text"
                  name="name"
                  placeholder="e.g. Physics"
                  className="flex-1 bg-background border border-border rounded-md px-4 py-2 text-text-main focus:outline-none focus:border-gold"
                  required
                />
                <button
                  type="submit"
                  className="bg-gold text-background font-bold px-4 py-2 rounded-md hover:bg-gold-highlight transition-colors"
                >
                  Add
                </button>
              </form>
            </div>

            {/* Subjects List */}
            <div className="space-y-4">
              {subjects.map((subject) => {
                const totalChapters = subject.chapters.length
                const completedChapters = subject.chapters.filter(
                  (c: any) => c.status === "COMPLETED"
                ).length
                const progress =
                  totalChapters > 0
                    ? Math.round((completedChapters / totalChapters) * 100)
                    : 0

                return (
                  <div key={subject.id} className="glass-card p-4 rounded-xl">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="text-lg font-semibold">{subject.name}</h3>
                      <form
                        action={deleteSubject.bind(null, subject.id)}
                        className="inline"
                      >
                        <button
                          type="submit"
                          className="text-text-muted hover:text-status-fall text-xs uppercase tracking-widest font-semibold"
                        >
                          Delete
                        </button>
                      </form>
                    </div>
                    <div className="w-full h-2 bg-surface-highlight rounded-full mb-4">
                      <div
                        className="h-full bg-gold transition-all duration-500"
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                    <p className="text-xs text-text-muted mb-4">
                      {completedChapters}/{totalChapters} chapters complete
                    </p>

                    {/* Add Chapter Form */}
                    <form action={createChapter} className="flex gap-2 mb-4">
                      <input
                        type="hidden"
                        name="subjectId"
                        value={subject.id}
                      />
                      <input
                        type="text"
                        name="name"
                        placeholder="Chapter name"
                        className="flex-1 bg-background border border-border rounded-md px-3 py-1.5 text-text-main text-sm focus:outline-none focus:border-gold"
                        required
                      />
                      <select
                        name="status"
                        className="bg-background border border-border rounded-md px-3 py-1.5 text-text-main text-sm focus:outline-none focus:border-gold"
                      >
                        <option value="NOT_STARTED">Not Started</option>
                        <option value="IN_PROGRESS">In Progress</option>
                        <option value="COMPLETED">Completed</option>
                        <option value="REVISION_PENDING">Revision Pending</option>
                      </select>
                      <button
                        type="submit"
                        className="bg-gold text-background font-bold px-3 py-1.5 rounded-md hover:bg-gold-highlight transition-colors text-sm"
                      >
                        Add Chapter
                      </button>
                    </form>

                    {/* Chapters */}
                    <div className="space-y-2">
                      {subject.chapters.map((chapter: any) => (
                        <div
                          key={chapter.id}
                          className="flex items-center justify-between gap-4 bg-surface-highlight/30 rounded-md p-3"
                        >
                          <div className="flex-1">
                            <p className="text-sm">{chapter.name}</p>
                            <p className="text-xs text-text-muted">
                              Status: {chapter.status}
                            </p>
                          </div>
                          <div className="flex items-center gap-2">
                            <select
                              value={chapter.status}
                              onChange={(e) =>
                                updateChapterStatus(
                                  chapter.id,
                                  e.target.value
                                )
                              }
                              className="bg-background border border-border rounded-md px-2 py-1 text-xs focus:outline-none"
                            >
                              <option value="NOT_STARTED">Not Started</option>
                              <option value="IN_PROGRESS">In Progress</option>
                              <option value="COMPLETED">Completed</option>
                              <option value="REVISION_PENDING">
                                Revision Pending
                              </option>
                            </select>
                            <form
                              action={createChapter.bind(null)}
                              className="flex gap-1"
                            >
                              <input
                                type="hidden"
                                name="chapterId"
                                value={chapter.id}
                              />
                              <select
                                name="daysFromNow"
                                className="bg-background border border-border rounded-md px-2 py-1 text-xs focus:outline-none"
                              >
                                <option value="1">1d</option>
                                <option value="3">3d</option>
                                <option value="7">1w</option>
                                <option value="14">2w</option>
                              </select>
                              <button
                                type="submit"
                                className="text-gold hover:text-gold-highlight text-xs font-semibold uppercase"
                              >
                                Sched Rev
                              </button>
                            </form>
                            <form
                              action={deleteChapter.bind(null, chapter.id)}
                            >
                              <button
                                type="submit"
                                className="text-text-muted hover:text-status-fall text-xs"
                              >
                                ×
                              </button>
                            </form>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Right Column: Add Exam, Chart */}
          <div className="space-y-6">
            <div className="glass-card p-4 rounded-xl">
              <h3 className="text-sm font-semibold tracking-widest text-text-muted uppercase mb-4">
                Add Exam
              </h3>
              <form action={createExam} className="flex flex-col gap-3">
                <input
                  type="text"
                  name="name"
                  placeholder="Exam name"
                  className="w-full bg-background border border-border rounded-md px-3 py-2 text-text-main text-sm focus:outline-none focus:border-gold"
                  required
                />
                <input
                  type="date"
                  name="date"
                  className="w-full bg-background border border-border rounded-md px-3 py-2 text-text-main text-sm focus:outline-none focus:border-gold"
                  required
                />
                <select
                  name="type"
                  className="w-full bg-background border border-border rounded-md px-3 py-2 text-text-main text-sm focus:outline-none focus:border-gold"
                >
                  <option value="BOARD">Board Exam</option>
                  <option value="UNIT_TEST">Unit Test</option>
                  <option value="MOCK">Mock Exam</option>
                </select>
                <button
                  type="submit"
                  className="bg-gold text-background font-bold px-4 py-2 rounded-md hover:bg-gold-highlight transition-colors w-full"
                >
                  Add Exam
                </button>
              </form>
            </div>

            {/* Weekly Study Hours Chart */}
            <div className="glass-card p-4 rounded-xl">
              <h3 className="text-sm font-semibold tracking-widest text-text-muted uppercase mb-4">
                Weekly Study Hours
              </h3>
              <div className="h-60">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={weeklyChartData}>
                    <Line
                      type="monotone"
                      dataKey="hours"
                      stroke="#C9A24B"
                      strokeWidth={3}
                      dot={{ fill: "#C9A24B" }}
                    />
                    <XAxis
                      dataKey="name"
                      stroke="#8B8A87"
                      fontSize={12}
                      tickLine={false}
                      axisLine={false}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#16161A",
                        border: "1px solid #232329",
                      }}
                      itemStyle={{
                        color: "#F6F4EF",
                        fontFamily: "var(--font-manrope)",
                      }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === "sessions" && (
        <div className="space-y-6">
          {/* Log New Session */}
          <div className="glass-card p-4 rounded-xl">
            <h3 className="text-sm font-semibold tracking-widest text-text-muted uppercase mb-4">
              Log Study Session
            </h3>
            <form
              action={logStudySession}
              className="flex flex-wrap gap-3 items-end"
            >
              <input
                type="date"
                name="date"
                defaultValue={new Date().toISOString().split("T")[0]}
                className="bg-background border border-border rounded-md px-3 py-2 text-text-main text-sm focus:outline-none focus:border-gold"
                required
              />
              <select
                name="subjectId"
                className="bg-background border border-border rounded-md px-3 py-2 text-text-main text-sm focus:outline-none focus:border-gold"
              >
                <option value="">No Subject</option>
                {subjects.map((subj) => (
                  <option key={subj.id} value={subj.id}>
                    {subj.name}
                  </option>
                ))}
              </select>
              <input
                type="number"
                name="duration"
                placeholder="Duration (min)"
                className="bg-background border border-border rounded-md px-3 py-2 text-text-main text-sm focus:outline-none focus:border-gold"
                required
              />
              <input
                type="text"
                name="notes"
                placeholder="Notes (optional)"
                className="flex-1 bg-background border border-border rounded-md px-3 py-2 text-text-main text-sm focus:outline-none focus:border-gold"
              />
              <button
                type="submit"
                className="bg-gold text-background font-bold px-4 py-2 rounded-md hover:bg-gold-highlight transition-colors"
              >
                Log Session
              </button>
            </form>
          </div>

          {/* Sessions List */}
          <div className="glass-card rounded-xl overflow-hidden">
            {studySessions.length === 0 ? (
              <div className="p-8 text-center text-text-muted">
                No study sessions logged yet.
              </div>
            ) : (
              <div className="divide-y divide-border">
                {studySessions.map((session) => (
                  <div key={session.id} className="p-4 flex items-center gap-4">
                    <div className="text-sm font-mono">
                      {new Date(session.date).toLocaleDateString()}
                    </div>
                    <div className="text-gold font-mono font-bold">
                      {session.duration} min
                    </div>
                    {session.subject && (
                      <div className="text-sm text-text-muted">
                        {session.subject.name}
                      </div>
                    )}
                    {session.notes && (
                      <p className="flex-1 text-sm text-text-muted">
                        {session.notes}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
