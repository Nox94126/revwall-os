"use client"

import { useState, useMemo } from "react"
import { useStudy } from "@/lib/storage-hooks"
import {
  Plus, X, BookOpen, Clock, Timer, Brain, GraduationCap,
  Play, Pause, RotateCcw, Check, Trash2, Edit2, Star, Calendar
} from "lucide-react"
import type { Subject, StudySession, Exam } from "@/lib/local-storage"
import { useEffect, useRef } from "react"

const SUBJECT_COLORS = [
  "#38BDF8", "#4ADE80", "#A78BFA", "#F87171", "#FBBF24", "#2DD4BF", "#F472B6", "#818CF8"
]

function SubjectModal({ subject, onSave, onClose }: { subject?: Subject; onSave: (d: any) => void; onClose: () => void }) {
  const [form, setForm] = useState({
    name: subject?.name || "",
    color: subject?.color || SUBJECT_COLORS[0],
    targetHours: subject?.targetHours?.toString() || "100",
    examDate: subject?.examDate ? new Date(subject.examDate).toISOString().split("T")[0] : "",
  })
  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement>) => setForm(f => ({ ...f, [k]: e.target.value }))

  return (
    <div className="modal-overlay animate-fade-in-scale" onClick={onClose}>
      <div className="modal-card max-w-md" onClick={e => e.stopPropagation()}>
        <div className="p-5 border-b border-border flex items-center justify-between">
          <h2 className="text-base font-semibold">{subject ? "Edit Subject" : "Add Subject"}</h2>
          <button onClick={onClose}><X className="h-4 w-4 text-text-muted" /></button>
        </div>
        <div className="p-5 space-y-4">
          <div>
            <label className="section-label block mb-1.5">Subject Name *</label>
            <input value={form.name} onChange={set("name")} className="input-premium w-full" placeholder="e.g. Mathematics, Physics..." autoFocus />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="section-label block mb-1.5">Target Hours</label>
              <input type="number" value={form.targetHours} onChange={set("targetHours")} className="input-premium w-full text-sm" placeholder="100" />
            </div>
            <div>
              <label className="section-label block mb-1.5">Exam Date</label>
              <input type="date" value={form.examDate} onChange={set("examDate")} className="input-premium w-full text-sm" />
            </div>
          </div>
          <div>
            <label className="section-label block mb-2">Color</label>
            <div className="flex gap-2 flex-wrap">
              {SUBJECT_COLORS.map(c => (
                <button key={c} onClick={() => setForm(f => ({ ...f, color: c }))}
                  className={`w-8 h-8 rounded-lg transition-all hover:scale-110 ${form.color === c ? "ring-2 ring-white scale-110" : ""}`}
                  style={{ backgroundColor: c }} />
              ))}
            </div>
          </div>
        </div>
        <div className="p-5 pt-0 flex gap-2">
          <button onClick={() => { if (form.name.trim()) onSave({ ...form, targetHours: parseInt(form.targetHours) || 100, examDate: form.examDate ? new Date(form.examDate).toISOString() : undefined }) }}
            className="btn-gold px-5 py-2.5 text-sm">{subject ? "Save" : "Add Subject"}</button>
          <button onClick={onClose} className="btn-ghost px-5 py-2.5 text-sm">Cancel</button>
        </div>
      </div>
    </div>
  )
}

function StudyTimer({ subjects, onLog }: { subjects: Subject[]; onLog: (subjectId: string, duration: number) => void }) {
  const [selectedSubject, setSelectedSubject] = useState("")
  const [running, setRunning] = useState(false)
  const [elapsed, setElapsed] = useState(0)
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)

  useEffect(() => {
    if (running) {
      intervalRef.current = setInterval(() => setElapsed(e => e + 1), 1000)
    } else {
      if (intervalRef.current) clearInterval(intervalRef.current)
    }
    return () => { if (intervalRef.current) clearInterval(intervalRef.current) }
  }, [running])

  const reset = () => { setRunning(false); setElapsed(0) }
  const stop = () => {
    setRunning(false)
    if (elapsed > 0 && selectedSubject) {
      onLog(selectedSubject, Math.round(elapsed / 60))
    }
    setElapsed(0)
  }

  const fmt = (s: number) => `${String(Math.floor(s / 3600)).padStart(2, "0")}:${String(Math.floor((s % 3600) / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`

  return (
    <div className="glass-card rounded-2xl p-5">
      <div className="flex items-center gap-3 mb-4">
        <div className="w-10 h-10 rounded-xl bg-blue/10 border border-blue/20 flex items-center justify-center">
          <Timer className="h-5 w-5 text-blue" />
        </div>
        <div>
          <h3 className="text-sm font-semibold text-text-main">Study Timer</h3>
          <p className="text-[10px] text-text-muted">Track your study sessions</p>
        </div>
      </div>

      <select value={selectedSubject} onChange={e => setSelectedSubject(e.target.value)} className="select-premium w-full text-sm mb-4">
        <option value="">Select subject...</option>
        {subjects.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
      </select>

      <div className="text-center mb-4">
        <p className={`font-mono text-5xl font-bold ${running ? "text-blue text-glow-blue" : "text-text-main"}`}>{fmt(elapsed)}</p>
        <p className="text-xs text-text-muted mt-1">session time</p>
      </div>

      <div className="flex gap-2">
        <button onClick={() => setRunning(r => !r)} disabled={!selectedSubject}
          className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-semibold transition-all ${selectedSubject ? "bg-blue text-background hover:bg-blue/90" : "bg-surface-highlight text-text-muted cursor-not-allowed"}`}>
          {running ? <><Pause className="h-4 w-4" />Pause</> : <><Play className="h-4 w-4" />Start</>}
        </button>
        {elapsed > 0 && (
          <button onClick={stop} className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold bg-green/10 border border-green/20 text-green hover:bg-green/20 transition-all">
            <Check className="h-4 w-4" />Save
          </button>
        )}
        {elapsed > 0 && (
          <button onClick={reset} className="p-2.5 rounded-xl bg-surface-highlight text-text-muted hover:text-text-main transition-colors">
            <RotateCcw className="h-4 w-4" />
          </button>
        )}
      </div>
    </div>
  )
}

export default function StudyPage() {
  const { subjects, sessions, exams, createSubject, createSession, createExam, updateSubject, deleteSubject, createChapter, updateChapter, deleteExam } = useStudy()
  const [modal, setModal] = useState(false)
  const [editingSubject, setEditingSubject] = useState<Subject | undefined>()
  const [selectedSubject, setSelectedSubject] = useState<string | null>(null)
  const [newChapter, setNewChapter] = useState("")
  const [examForm, setExamForm] = useState({ name: "", date: "", type: "MOCK" as const })
  const [showExamForm, setShowExamForm] = useState(false)

  const getSubjectStats = (subjectId: string) => {
    const subjectSessions = sessions.filter(s => s.subjectId === subjectId)
    const totalMinutes = subjectSessions.reduce((s, ss) => s + ss.duration, 0)
    const hours = Math.round(totalMinutes / 60 * 10) / 10
    return { hours, sessionCount: subjectSessions.length }
  }

  const totalStudyHours = Math.round(sessions.reduce((s, ss) => s + ss.duration, 0) / 60 * 10) / 10

  const handleLogSession = (subjectId: string, duration: number) => {
    createSession({
      subjectId,
      duration,
      date: new Date().toISOString(),
      notes: "",
    })
  }

  const recentSessions = sessions.slice(-10).reverse()

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-display font-bold uppercase tracking-wide">Study Center</h1>
          <p className="text-xs text-text-muted mt-0.5">{totalStudyHours}h total study time · {subjects.length} subjects</p>
        </div>
        <button onClick={() => { setEditingSubject(undefined); setModal(true) }} className="btn-gold px-4 py-2 text-sm flex items-center gap-2">
          <Plus className="h-4 w-4" /> Add Subject
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Study Timer */}
        <div>
          <StudyTimer subjects={subjects} onLog={handleLogSession} />
        </div>

        {/* Subjects */}
        <div className="lg:col-span-2">
          {subjects.length === 0 ? (
            <div className="glass-card rounded-2xl p-16 text-center">
              <GraduationCap className="h-16 w-16 text-text-muted/20 mx-auto mb-4" />
              <h3 className="text-lg font-display text-text-muted">No subjects yet</h3>
              <p className="text-sm text-text-dim mt-1">Add subjects to start tracking your study progress</p>
              <button onClick={() => { setEditingSubject(undefined); setModal(true) }} className="btn-gold px-6 py-2.5 text-sm mt-5">Add Subject</button>
            </div>
          ) : (
            <div className="space-y-3">
              {subjects.map(subject => {
                const { hours, sessionCount } = getSubjectStats(subject.id)
                const target = subject.targetHours || 100
                const pct = Math.min(100, Math.round((hours / target) * 100))
                const isSelected = selectedSubject === subject.id

                return (
                  <div key={subject.id}
                    className={`glass-card rounded-xl p-4 cursor-pointer transition-all ${isSelected ? "border-[var(--subject-color)] bg-[var(--subject-color)]/5" : "hover:border-border-highlight"}`}
                    style={{ "--subject-color": subject.color } as any}
                    onClick={() => setSelectedSubject(isSelected ? null : subject.id)}>
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-3 flex-1 min-w-0">
                        <div className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: subject.color, boxShadow: `0 0 8px ${subject.color}80` }} />
                        <div className="min-w-0">
                          <h3 className="text-sm font-semibold text-text-main">{subject.name}</h3>
                          <p className="text-[10px] text-text-muted">{sessionCount} sessions · {hours}h studied</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button onClick={e => { e.stopPropagation(); setEditingSubject(subject); setModal(true) }} className="p-1.5 text-text-muted hover:text-gold rounded-lg"><Edit2 className="h-3.5 w-3.5" /></button>
                        <button onClick={e => { e.stopPropagation(); deleteSubject(subject.id); if (selectedSubject === subject.id) setSelectedSubject(null) }} className="p-1.5 text-text-muted hover:text-red rounded-lg"><Trash2 className="h-3.5 w-3.5" /></button>
                        <div className="text-right ml-2">
                          <p className="text-lg font-mono font-bold" style={{ color: subject.color }}>{pct}%</p>
                          <p className="text-[9px] text-text-muted">{hours}h / {target}h</p>
                        </div>
                      </div>
                    </div>
                    <div className="progress-bar">
                      <div className="progress-fill transition-all duration-700" style={{ width: `${pct}%`, backgroundColor: subject.color, boxShadow: `0 0 8px ${subject.color}60` }} />
                    </div>
                    {isSelected && (
                      <div className="mt-4 pt-4 border-t border-border/50 space-y-2" onClick={e => e.stopPropagation()}>
                        <p className="section-label">Chapters</p>
                        {(subject.chapters || []).map(ch => (
                          <div key={ch.id} className="flex items-center gap-2 text-xs">
                            <button onClick={() => updateChapter(ch.id, { status: ch.status === "COMPLETED" ? "NOT_STARTED" : "COMPLETED" })}
                              className={`w-5 h-5 rounded border flex items-center justify-center ${ch.status === "COMPLETED" ? "bg-green/20 border-green/40 text-green" : "border-border"}`}>
                              {ch.status === "COMPLETED" && <Check className="h-3 w-3" />}
                            </button>
                            <span className={ch.status === "COMPLETED" ? "line-through text-text-muted" : "text-text-main"}>{ch.name}</span>
                          </div>
                        ))}
                        <div className="flex gap-2 mt-2">
                          <input value={newChapter} onChange={e => setNewChapter(e.target.value)} placeholder="Add chapter..." className="input-premium flex-1 text-xs py-1.5" />
                          <button onClick={() => { if (newChapter.trim()) { createChapter({ subjectId: subject.id, name: newChapter.trim(), status: "NOT_STARTED" }); setNewChapter("") } }}
                            className="btn-gold px-3 py-1.5 text-xs">Add</button>
                        </div>
                      </div>
                    )}
                    {subject.examDate && (
                      <p className="text-[10px] text-text-muted mt-2 flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        Exam: {new Date(subject.examDate).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}
                        {new Date(subject.examDate) > new Date() && (
                          <span className="text-amber ml-1">
                            ({Math.ceil((new Date(subject.examDate).getTime() - Date.now()) / 86400000)} days left)
                          </span>
                        )}
                      </p>
                    )}
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>

      {/* Recent Sessions */}
      {recentSessions.length > 0 && (
        <div className="glass-card rounded-2xl p-5">
          <h3 className="section-label mb-4">Recent Sessions</h3>
          <div className="space-y-2">
            {recentSessions.map(session => {
              const subject = subjects.find(s => s.id === session.subjectId)
              return (
                <div key={session.id} className="flex items-center gap-3 p-3 bg-surface-highlight/40 rounded-xl">
                  <div className="w-2 h-8 rounded-full" style={{ backgroundColor: subject?.color || "#6B7280" }} />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-text-main">{subject?.name || "Unknown"}</p>
                    <p className="text-[10px] text-text-muted">{new Date(session.date).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}</p>
                  </div>
                  <div className="flex items-center gap-1 text-sm font-mono text-blue">
                    <Clock className="h-3.5 w-3.5" />
                    {session.duration}min
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* Upcoming Exams */}
      <div className="glass-card rounded-2xl p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="section-label">Upcoming Exams</h3>
          <button onClick={() => setShowExamForm(!showExamForm)} className="text-xs text-gold hover:text-gold-highlight flex items-center gap-1">
            <Plus className="h-3.5 w-3.5" /> Add Exam
          </button>
        </div>
        {showExamForm && (
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-2 mb-4 p-4 bg-surface-highlight/40 rounded-xl">
            <input value={examForm.name} onChange={e => setExamForm(f => ({ ...f, name: e.target.value }))} placeholder="Exam name" className="input-premium text-sm sm:col-span-2" />
            <input type="date" value={examForm.date} onChange={e => setExamForm(f => ({ ...f, date: e.target.value }))} className="input-premium text-sm" />
            <button onClick={() => {
              if (examForm.name && examForm.date) {
                createExam({ name: examForm.name, date: new Date(examForm.date).toISOString(), type: examForm.type })
                setExamForm({ name: "", date: "", type: "MOCK" })
                setShowExamForm(false)
              }
            }} className="btn-gold text-sm py-2">Save</button>
          </div>
        )}
        {exams.length === 0 ? (
          <p className="text-sm text-text-muted text-center py-6">No exams scheduled</p>
        ) : (
          <div className="space-y-2">
            {exams.slice().sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()).map(exam => (
              <div key={exam.id} className="flex items-center justify-between p-3 bg-surface-highlight/40 rounded-xl group">
                <div>
                  <p className="text-sm font-medium text-text-main">{exam.name}</p>
                  <p className="text-[10px] text-text-muted">{new Date(exam.date).toLocaleDateString("en-IN")} · {exam.type.replace("_", " ")}</p>
                </div>
                <button onClick={() => deleteExam(exam.id)} className="p-1.5 text-text-muted hover:text-red opacity-0 group-hover:opacity-100 transition-opacity"><Trash2 className="h-3.5 w-3.5" /></button>
              </div>
            ))}
          </div>
        )}
      </div>

      {modal && (
        <SubjectModal
          subject={editingSubject}
          onSave={d => {
            if (editingSubject) updateSubject(editingSubject.id, d)
            else createSubject(d)
            setModal(false)
            setEditingSubject(undefined)
          }}
          onClose={() => { setModal(false); setEditingSubject(undefined) }}
        />
      )}
    </div>
  )
}
