"use client"

import { useState } from "react"
import { createBookmark, updateBookmark, deleteBookmark } from "@/app/actions/bookmark-actions"

export function BookmarksClient({ bookmarks }: { bookmarks: any[] }) {
  return (
    <div className="h-full w-full max-w-4xl mx-auto p-6">
      <h1 className="text-3xl font-display font-semibold mb-8">Bookmarks</h1>

      <div className="glass-card p-6 rounded-xl mb-8">
        <h2 className="text-sm font-semibold tracking-widest text-text-muted uppercase mb-4">New Bookmark</h2>
        <form action={createBookmark} className="flex flex-col gap-4">
          <input
            type="text"
            name="title"
            placeholder="Bookmark title"
            className="w-full bg-background border border-border rounded-md px-4 py-2 text-text-main focus:outline-none focus:border-gold"
            required
          />
          <input
            type="url"
            name="url"
            placeholder="https://example.com"
            className="w-full bg-background border border-border rounded-md px-4 py-2 text-text-main focus:outline-none focus:border-gold"
            required
          />
          <button
            type="submit"
            className="bg-gold text-background font-bold px-6 py-2 rounded-md hover:bg-gold-highlight transition-colors self-start"
          >
            Add Bookmark
          </button>
        </form>
      </div>

      <div className="space-y-4">
        {bookmarks.length === 0 ? (
          <div className="glass-card p-8 rounded-xl text-center text-text-muted">
            No bookmarks yet. Create your first bookmark above!
          </div>
        ) : (
          bookmarks.map((bookmark) => (
            <BookmarkItem key={bookmark.id} bookmark={bookmark} />
          ))
        )}
      </div>
    </div>
  )
}

function BookmarkItem({ bookmark }: { bookmark: any }) {
  const [isEditing, setIsEditing] = useState(false)
  const [title, setTitle] = useState(bookmark.title)
  const [url, setUrl] = useState(bookmark.url)

  const handleSave = async () => {
    await updateBookmark(bookmark.id, { title, url })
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
            type="url"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            className="w-full bg-background border border-border rounded-md px-4 py-2 text-text-main focus:outline-none focus:border-gold"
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
        <div className="flex items-center gap-4">
          <div className="flex-1">
            <a
              href={bookmark.url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-lg text-gold font-semibold hover:underline"
            >
              {bookmark.title}
            </a>
            <p className="text-sm text-text-muted mt-1 truncate">{bookmark.url}</p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setIsEditing(true)}
              className="border border-border px-4 py-2 rounded-md text-xs font-semibold uppercase tracking-widest hover:border-gold hover:text-gold transition-colors"
            >
              Edit
            </button>
            <form action={deleteBookmark.bind(null, bookmark.id)}>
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
