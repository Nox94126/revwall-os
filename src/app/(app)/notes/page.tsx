"use client"

import { useState, useMemo, useEffect } from "react"
import { useNotes, useJournal } from "@/lib/storage-hooks"
import { Plus, X, Search, BookOpen, Pin, Trash2, Edit2, Tag, NotebookPen, Smile } from "lucide-react"
import type { Note, JournalEntry } from "@/lib/local-storage"

const NOTE_COLORS = [
  { value: "", label: "Default", bg: "bg-surface" },
  { value: "#C9A24B20", label: "Gold", bg: "bg-gold/10" },
  { value: "#A78BFA20", label: "Purple", bg: "bg-purple/10" },
  { value: "#38BDF820", label: "Blue", bg: "bg-blue/10" },
  { value: "#4ADE8020", label: "Green", bg: "bg-green/10" },
  { value: "#F8717120", label: "Red", bg: "bg-red/10" },
]

function NoteEditor({ note, onSave, onClose }: { note?: Note; onSave: (d: any) => void; onClose: () => void }) {
  const [form, setForm] = useState({
    title: note?.title || "",
    content: note?.content || "",
    tags: note?.tags?.join(", ") || "",
    pinned: note?.pinned || false,
    color: note?.color || "",
  })

  const handleSave = () => {
    if (!form.title.trim()) return
    onSave({
      ...form,
      tags: form.tags ? form.tags.split(",").map(t => t.trim()).filter(Boolean) : [],
    })
  }

  return (
    <div className="modal-overlay animate-fade-in-scale" onClick={onClose}>
      <div className="modal-card max-w-2xl w-full" onClick={e => e.stopPropagation()}>
        <div className="p-5 border-b border-border flex items-center justify-between">
          <h2 className="text-base font-semibold">{note ? "Edit Note" : "New Note"}</h2>
          <div className="flex items-center gap-2">
            <button onClick={() => setForm(f => ({ ...f, pinned: !f.pinned }))}
              className={`p-1.5 rounded-lg transition-colors ${form.pinned ? "text-gold bg-gold/10" : "text-text-muted hover:text-gold"}`}>
              <Pin className="h-4 w-4" />
            </button>
            <button onClick={onClose} className="text-text-muted hover:text-text-main"><X className="h-4 w-4" /></button>
          </div>
        </div>
        <div className="p-5 space-y-4">
          <input type="text" value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
            className="w-full text-lg font-semibold bg-transparent border-none outline-none text-text-main placeholder:text-text-dim"
            placeholder="Note title..." autoFocus />
          <textarea value={form.content} onChange={e => setForm(f => ({ ...f, content: e.target.value }))}
            className="w-full min-h-[200px] bg-transparent border-none outline-none text-sm text-text-muted placeholder:text-text-dim resize-none leading-relaxed"
            placeholder="Start writing..." />
          <div className="pt-3 border-t border-border flex items-center justify-between gap-3 flex-wrap">
            <div className="flex items-center gap-2 flex-1">
              <Tag className="h-3.5 w-3.5 text-text-muted shrink-0" />
              <input type="text" value={form.tags} onChange={e => setForm(f => ({ ...f, tags: e.target.value }))}
                className="flex-1 bg-transparent text-xs text-text-muted outline-none placeholder:text-text-dim"
                placeholder="Tags: work, ideas, important..." />
            </div>
            <div className="flex gap-1.5">
              {NOTE_COLORS.map(c => (
                <button key={c.value} onClick={() => setForm(f => ({ ...f, color: c.value }))} title={c.label}
                  className={`w-5 h-5 rounded-full transition-all ${c.value ? "" : "border border-border"} ${form.color === c.value ? "ring-1 ring-white scale-110" : "hover:scale-110"}`}
                  style={c.value ? { backgroundColor: c.value } : { backgroundColor: "#151b3d" }} />
              ))}
            </div>
          </div>
        </div>
        <div className="p-5 pt-0 flex gap-2">
          <button onClick={handleSave} className="btn-gold px-5 py-2.5 text-sm">{note ? "Save" : "Create Note"}</button>
          <button onClick={onClose} className="btn-ghost px-5 py-2.5 text-sm">Cancel</button>
        </div>
      </div>
    </div>
  )
}

function JournalEditor({ entry, onSave, onClose }: { entry?: JournalEntry; onSave: (d: any) => void; onClose: () => void }) {
  const [form, setForm] = useState({
    content: entry?.content || "",
    mood: entry?.mood ?? 3,
    date: entry?.date ? entry.date.split("T")[0] : new Date().toISOString().split("T")[0],
    tags: entry?.tags?.join(", ") || "",
  })

  const MOODS = ["😔", "😕", "😐", "🙂", "😄"]

  const handleSave = () => {
    if (!form.content.trim()) return
    onSave({
      content: form.content,
      mood: form.mood,
      date: new Date(form.date).toISOString(),
      tags: form.tags ? form.tags.split(",").map(t => t.trim()).filter(Boolean) : [],
    })
  }

  return (
    <div className="modal-overlay animate-fade-in-scale" onClick={onClose}>
      <div className="modal-card max-w-2xl w-full" onClick={e => e.stopPropagation()}>
        <div className="p-5 border-b border-border flex items-center justify-between">
          <h2 className="text-base font-semibold">{entry ? "Edit Journal Entry" : "New Journal Entry"}</h2>
          <button onClick={onClose}><X className="h-4 w-4 text-text-muted" /></button>
        </div>
        <div className="p-5 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="section-label block mb-1.5">Date</label>
              <input type="date" value={form.date} onChange={e => setForm(f => ({ ...f, date: e.target.value }))} className="input-premium w-full text-sm" />
            </div>
            <div>
              <label className="section-label block mb-1.5">Mood</label>
              <div className="flex gap-2">
                {MOODS.map((m, i) => (
                  <button key={i} type="button" onClick={() => setForm(f => ({ ...f, mood: i + 1 }))}
                    className={`text-xl p-1.5 rounded-lg transition-all ${form.mood === i + 1 ? "bg-gold/20 ring-1 ring-gold/40 scale-110" : "hover:bg-surface-highlight"}`}>
                    {m}
                  </button>
                ))}
              </div>
            </div>
          </div>
          <textarea value={form.content} onChange={e => setForm(f => ({ ...f, content: e.target.value }))}
            className="w-full min-h-[220px] bg-transparent border border-border rounded-xl p-4 text-sm text-text-muted placeholder:text-text-dim resize-none leading-relaxed input-premium"
            placeholder="How was your day? Reflect on wins, lessons, and gratitude..." autoFocus />
          <input type="text" value={form.tags} onChange={e => setForm(f => ({ ...f, tags: e.target.value }))}
            className="input-premium w-full text-sm" placeholder="Tags: reflection, gratitude, trading..." />
        </div>
        <div className="p-5 pt-0 flex gap-2">
          <button onClick={handleSave} className="btn-gold px-5 py-2.5 text-sm">{entry ? "Save Entry" : "Add Entry"}</button>
          <button onClick={onClose} className="btn-ghost px-5 py-2.5 text-sm">Cancel</button>
        </div>
      </div>
    </div>
  )
}

export default function NotesPage() {
  const { notes, create, update, remove } = useNotes()
  const { entries, create: createJournal, update: updateJournal, remove: removeJournal } = useJournal()
  const [tab, setTab] = useState<"notes" | "journal">("notes")
  const [search, setSearch] = useState("")
  const [selectedTag, setSelectedTag] = useState("")
  const [modal, setModal] = useState(false)
  const [journalModal, setJournalModal] = useState(false)
  const [editing, setEditing] = useState<Note | undefined>()
  const [editingJournal, setEditingJournal] = useState<JournalEntry | undefined>()

  useEffect(() => {
    if (typeof window === "undefined") return
    const params = new URLSearchParams(window.location.search)
    if (params.get("tab") === "journal") setTab("journal")
    if (params.get("new") === "1") {
      if (params.get("tab") === "journal") setJournalModal(true)
      else setModal(true)
    }
  }, [])

  const allTags = useMemo(() => {
    const t = new Set<string>()
    notes.forEach(n => n.tags?.forEach(tag => t.add(tag)))
    return Array.from(t)
  }, [notes])

  const filtered = useMemo(() => {
    let n = notes
    if (search) n = n.filter(x => x.title.toLowerCase().includes(search.toLowerCase()) || x.content.toLowerCase().includes(search.toLowerCase()))
    if (selectedTag) n = n.filter(x => x.tags?.includes(selectedTag))
    return n
  }, [notes, search, selectedTag])

  const pinned = filtered.filter(n => n.pinned)
  const unpinned = filtered.filter(n => !n.pinned)

  const handleSave = (data: any) => {
    if (editing) update(editing.id, data)
    else create(data)
    setModal(false)
    setEditing(undefined)
  }

  const handleJournalSave = (data: any) => {
    if (editingJournal) updateJournal(editingJournal.id, data)
    else createJournal(data)
    setJournalModal(false)
    setEditingJournal(undefined)
  }

  const MOODS = ["😔", "😕", "😐", "🙂", "😄"]

  const NoteCard = ({ note }: { note: Note }) => (
    <div
      className="glass-card rounded-xl p-4 cursor-pointer group transition-all hover:border-border-highlight relative"
      style={note.color ? { backgroundColor: note.color } : undefined}
      onClick={() => { setEditing(note); setModal(true) }}
    >
      {note.pinned && <Pin className="h-3 w-3 text-gold absolute top-3 right-3" />}
      <h3 className="text-sm font-semibold text-text-main mb-2 pr-5 line-clamp-1">{note.title}</h3>
      {note.content && <p className="text-xs text-text-muted line-clamp-3 leading-relaxed">{note.content}</p>}
      {note.tags && note.tags.length > 0 && (
        <div className="flex gap-1 mt-3 flex-wrap">
          {note.tags.slice(0, 3).map(tag => (
            <span key={tag} className="text-[9px] bg-surface-highlight/60 px-1.5 py-0.5 rounded-full text-text-muted uppercase tracking-wider">{tag}</span>
          ))}
        </div>
      )}
      <div className="flex items-center justify-between mt-3 pt-2 border-t border-border/30">
        <span className="text-[10px] text-text-muted">{new Date(note.updatedAt).toLocaleDateString("en-IN", { day: "2-digit", month: "short" })}</span>
        <button onClick={e => { e.stopPropagation(); remove(note.id) }}
          className="opacity-0 group-hover:opacity-100 text-text-muted hover:text-red transition-all">
          <Trash2 className="h-3 w-3" />
        </button>
      </div>
    </div>
  )

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-display font-bold uppercase tracking-wide">Notes & Journal</h1>
          <p className="text-xs text-text-muted mt-0.5">
            {tab === "notes" ? `${notes.length} notes · ${pinned.length} pinned` : `${entries.length} journal entries`}
          </p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <div className="flex gap-1 bg-surface-highlight p-1 rounded-lg border border-border">
            <button onClick={() => setTab("notes")} className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-all ${tab === "notes" ? "bg-background text-text-main" : "text-text-muted"}`}>
              <BookOpen className="h-3.5 w-3.5 inline mr-1" />Notes
            </button>
            <button onClick={() => setTab("journal")} className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-all ${tab === "journal" ? "bg-background text-text-main" : "text-text-muted"}`}>
              <NotebookPen className="h-3.5 w-3.5 inline mr-1" />Journal
            </button>
          </div>
          {tab === "notes" ? (
            <button onClick={() => { setEditing(undefined); setModal(true) }} className="btn-gold px-4 py-2 text-sm flex items-center gap-2">
              <Plus className="h-4 w-4" /> New Note
            </button>
          ) : (
            <button onClick={() => { setEditingJournal(undefined); setJournalModal(true) }} className="btn-gold px-4 py-2 text-sm flex items-center gap-2">
              <Plus className="h-4 w-4" /> New Entry
            </button>
          )}
        </div>
      </div>

      {tab === "notes" ? (
      <>
      {/* Search + Tags */}
      <div className="flex items-center gap-3 flex-wrap">
        <div className="relative flex-1 max-w-xs">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-text-muted" />
          <input type="text" value={search} onChange={e => setSearch(e.target.value)} placeholder="Search notes..."
            className="input-premium w-full pl-9 text-sm" />
        </div>
        {allTags.map(tag => (
          <button key={tag} onClick={() => setSelectedTag(selectedTag === tag ? "" : tag)}
            className={`px-3 py-1 rounded-full text-xs transition-all border ${selectedTag === tag ? "bg-gold/20 border-gold/40 text-gold" : "border-border text-text-muted hover:text-text-main"}`}>
            #{tag}
          </button>
        ))}
      </div>

      {notes.length === 0 ? (
        <div className="glass-card rounded-2xl p-12 text-center">
          <BookOpen className="h-12 w-12 text-text-muted/30 mx-auto mb-4" />
          <h3 className="text-text-muted font-display text-lg">No notes yet</h3>
          <p className="text-text-dim text-sm mt-1">Capture your ideas, thoughts, and insights</p>
          <button onClick={() => { setEditing(undefined); setModal(true) }} className="btn-gold px-5 py-2.5 text-sm mt-4">Create Note</button>
        </div>
      ) : (
        <div>
          {pinned.length > 0 && (
            <div className="mb-6">
              <p className="section-label mb-3">📌 Pinned</p>
              <div className="columns-1 sm:columns-2 lg:columns-3 xl:columns-4 gap-4">
                {pinned.map(note => <div key={note.id} className="mb-4 break-inside-avoid"><NoteCard note={note} /></div>)}
              </div>
            </div>
          )}
          {unpinned.length > 0 && (
            <div>
              {pinned.length > 0 && <p className="section-label mb-3">All Notes</p>}
              <div className="columns-1 sm:columns-2 lg:columns-3 xl:columns-4 gap-4">
                {unpinned.map(note => <div key={note.id} className="mb-4 break-inside-avoid"><NoteCard note={note} /></div>)}
              </div>
            </div>
          )}
        </div>
      )}

      {modal && <NoteEditor note={editing} onSave={handleSave} onClose={() => { setModal(false); setEditing(undefined) }} />}
      </>
      ) : (
        <div className="space-y-4">
          {entries.length === 0 ? (
            <div className="glass-card rounded-2xl p-12 text-center">
              <NotebookPen className="h-12 w-12 text-text-muted/30 mx-auto mb-4" />
              <h3 className="text-text-muted font-display text-lg">No journal entries yet</h3>
              <p className="text-text-dim text-sm mt-1">Capture daily reflections and track your mood</p>
              <button onClick={() => setJournalModal(true)} className="btn-gold px-5 py-2.5 text-sm mt-4">Write First Entry</button>
            </div>
          ) : (
            entries.slice().sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).map(entry => (
              <div key={entry.id} className="glass-card rounded-xl p-5 group hover:border-border-highlight transition-all">
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div className="flex items-center gap-2">
                    <span className="text-xl">{MOODS[(entry.mood || 3) - 1]}</span>
                    <span className="text-xs text-text-muted">{new Date(entry.date).toLocaleDateString("en-IN", { weekday: "long", day: "2-digit", month: "long", year: "numeric" })}</span>
                  </div>
                  <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onClick={() => { setEditingJournal(entry); setJournalModal(true) }} className="p-1.5 text-text-muted hover:text-gold rounded-lg"><Edit2 className="h-3.5 w-3.5" /></button>
                    <button onClick={() => removeJournal(entry.id)} className="p-1.5 text-text-muted hover:text-red rounded-lg"><Trash2 className="h-3.5 w-3.5" /></button>
                  </div>
                </div>
                <p className="text-sm text-text-muted leading-relaxed whitespace-pre-wrap">{entry.content}</p>
                {entry.tags && entry.tags.length > 0 && (
                  <div className="flex gap-1 mt-3 flex-wrap">
                    {entry.tags.map(tag => (
                      <span key={tag} className="text-[9px] bg-surface-highlight px-1.5 py-0.5 rounded-full text-text-muted">#{tag}</span>
                    ))}
                  </div>
                )}
              </div>
            ))
          )}
          {journalModal && <JournalEditor entry={editingJournal} onSave={handleJournalSave} onClose={() => { setJournalModal(false); setEditingJournal(undefined) }} />}
        </div>
      )}
    </div>
  )
}
