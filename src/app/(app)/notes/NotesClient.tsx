"use client"

import { useState } from "react"
import { createNote, updateNote, deleteNote, createJournalEntry, updateJournalEntry, deleteJournalEntry } from "@/app/actions/note-actions"

export function NotesClient({ notes, journalEntries }: { notes: any[], journalEntries: any[] }) {
  const [activeTab, setActiveTab] = useState<"notes" | "journal">("notes")

  return (
    <div className="h-full w-full max-w-4xl mx-auto p-6">
      <h1 className="text-3xl font-display font-semibold mb-8">Notes & Journal</h1>

      <div className="flex gap-2 mb-8">
        <button
          onClick={() => setActiveTab("notes")}
          className={`px-4 py-2 rounded-md text-xs font-semibold uppercase tracking-widest transition-colors ${activeTab === "notes" ? "bg-gold text-background" : "border border-border text-text-muted hover:text-text-main"}`}
        >
          Notes
        </button>
        <button
          onClick={() => setActiveTab("journal")}
          className={`px-4 py-2 rounded-md text-xs font-semibold uppercase tracking-widest transition-colors ${activeTab === "journal" ? "bg-gold text-background" : "border border-border text-text-muted hover:text-text-main"}`}
        >
          Journal
        </button>
      </div>

      {activeTab === "notes" ? (
        <NotesSection notes={notes} />
      ) : (
        <JournalSection entries={journalEntries} />
      )}
    </div>
  )
}

function NotesSection({ notes }: { notes: any[] }) {
  return (
    <div className="space-y-6">
      <div className="glass-card p-6 rounded-xl">
        <h2 className="text-sm font-semibold tracking-widest text-text-muted uppercase mb-4">New Note</h2>
        <form action={createNote} className="flex flex-col gap-4">
          <input
            type="text"
            name="title"
            placeholder="Note title"
            className="w-full bg-background border border-border rounded-md px-4 py-2 text-text-main focus:outline-none focus:border-gold"
            required
          />
          <textarea
            name="content"
            placeholder="Write your note here..."
            className="w-full min-h-[150px] bg-background border border-border rounded-md px-4 py-2 text-text-main focus:outline-none focus:border-gold"
            required
          />
          <button
            type="submit"
            className="bg-gold text-background font-bold px-6 py-2 rounded-md hover:bg-gold-highlight transition-colors self-start"
          >
            Add Note
          </button>
        </form>
      </div>

      <div className="space-y-4">
        {notes.length === 0 ? (
          <div className="glass-card p-8 rounded-xl text-center text-text-muted">
            No notes yet. Create your first note above!
          </div>
        ) : (
          notes.map((note) => (
            <NoteItem key={note.id} note={note} />
          ))
        )}
      </div>
    </div>
  )
}

function NoteItem({ note }: { note: any }) {
  const [isEditing, setIsEditing] = useState(false)
  const [title, setTitle] = useState(note.title)
  const [content, setContent] = useState(note.content)

  const handleSave = async () => {
    await updateNote(note.id, { title, content })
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
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className="w-full min-h-[150px] bg-background border border-border rounded-md px-4 py-2 text-text-main focus:outline-none focus:border-gold"
          />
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
        <div className="flex gap-4">
          <div className="flex-1">
            <h3 className="text-lg text-text-main font-semibold">{note.title}</h3>
            <p className="text-sm text-text-muted mt-2 line-clamp-3">{note.content}</p>
            <p className="text-xs text-text-muted mt-2">
              {new Date(note.createdAt).toLocaleDateString()}
            </p>
          </div>
          <div className="flex flex-col gap-2">
            <button
              onClick={() => setIsEditing(true)}
              className="border border-border px-4 py-2 rounded-md text-xs font-semibold uppercase tracking-widest hover:border-gold hover:text-gold transition-colors"
            >
              Edit
            </button>
            <form action={deleteNote.bind(null, note.id)}>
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

function JournalSection({ entries }: { entries: any[] }) {
  return (
    <div className="space-y-6">
      <div className="glass-card p-6 rounded-xl">
        <h2 className="text-sm font-semibold tracking-widest text-text-muted uppercase mb-4">New Journal Entry</h2>
        <form action={createJournalEntry} className="flex flex-col gap-4">
          <input
            type="date"
            name="date"
            defaultValue={new Date().toISOString().split('T')[0]}
            className="bg-background border border-border rounded-md px-4 py-2 text-text-main focus:outline-none focus:border-gold"
            required
          />
          <textarea
            name="content"
            placeholder="Write your journal entry here..."
            className="w-full min-h-[150px] bg-background border border-border rounded-md px-4 py-2 text-text-main focus:outline-none focus:border-gold"
            required
          />
          <button
            type="submit"
            className="bg-gold text-background font-bold px-6 py-2 rounded-md hover:bg-gold-highlight transition-colors self-start"
          >
            Add Entry
          </button>
        </form>
      </div>

      <div className="space-y-4">
        {entries.length === 0 ? (
          <div className="glass-card p-8 rounded-xl text-center text-text-muted">
            No journal entries yet. Create your first entry above!
          </div>
        ) : (
          entries.map((entry) => (
            <JournalEntryItem key={entry.id} entry={entry} />
          ))
        )}
      </div>
    </div>
  )
}

function JournalEntryItem({ entry }: { entry: any }) {
  const [isEditing, setIsEditing] = useState(false)
  const [date, setDate] = useState(new Date(entry.date).toISOString().split('T')[0])
  const [content, setContent] = useState(entry.content)

  const handleSave = async () => {
    await updateJournalEntry(entry.id, { content, date })
    setIsEditing(false)
  }

  return (
    <div className="glass-card p-6 rounded-xl">
      {isEditing ? (
        <div className="space-y-4">
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="bg-background border border-border rounded-md px-4 py-2 text-text-main focus:outline-none focus:border-gold"
          />
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className="w-full min-h-[150px] bg-background border border-border rounded-md px-4 py-2 text-text-main focus:outline-none focus:border-gold"
          />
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
        <div className="flex gap-4">
          <div className="flex-1">
            <h3 className="text-lg text-text-main font-semibold">
              {new Date(entry.date).toLocaleDateString()}
            </h3>
            <p className="text-sm text-text-muted mt-2 line-clamp-3">{entry.content}</p>
          </div>
          <div className="flex flex-col gap-2">
            <button
              onClick={() => setIsEditing(true)}
              className="border border-border px-4 py-2 rounded-md text-xs font-semibold uppercase tracking-widest hover:border-gold hover:text-gold transition-colors"
            >
              Edit
            </button>
            <form action={deleteJournalEntry.bind(null, entry.id)}>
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
