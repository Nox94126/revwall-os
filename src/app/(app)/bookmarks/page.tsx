"use client"

import { useState, useMemo } from "react"
import Image from "next/image"
import { useBookmarks } from "@/lib/storage-hooks"
import { Plus, X, Search, Bookmark, ExternalLink, Trash2, Tag, Grid3x3, List, Star } from "lucide-react"
import type { Bookmark as BookmarkType } from "@/lib/local-storage"

const CATEGORIES = ["Reading", "Tools", "Research", "Trading", "Finance", "Learning", "Entertainment", "News", "Dev", "Design"]

function BookmarkModal({ onSave, onClose }: { onSave: (d: any) => void; onClose: () => void }) {
  const [form, setForm] = useState({ title: "", url: "", description: "", collection: "", tags: "" })
  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setForm(f => ({ ...f, [k]: e.target.value }))

  const handleSave = () => {
    if (!form.title.trim() || !form.url.trim()) return
    let url = form.url
    if (!url.startsWith("http")) url = "https://" + url
    onSave({ ...form, url, tags: form.tags ? form.tags.split(",").map(t => t.trim()).filter(Boolean) : [] })
  }

  return (
    <div className="modal-overlay animate-fade-in-scale" onClick={onClose}>
      <div className="modal-card max-w-md" onClick={e => e.stopPropagation()}>
        <div className="p-5 border-b border-border flex items-center justify-between">
          <h2 className="text-base font-semibold">Add Bookmark</h2>
          <button onClick={onClose}><X className="h-4 w-4 text-text-muted" /></button>
        </div>
        <div className="p-5 space-y-3">
          <div>
            <label className="section-label block mb-1">URL *</label>
            <input value={form.url} onChange={set("url")} className="input-premium w-full text-sm" placeholder="https://example.com" autoFocus />
          </div>
          <div>
            <label className="section-label block mb-1">Title *</label>
            <input value={form.title} onChange={set("title")} className="input-premium w-full text-sm" placeholder="Bookmark title" />
          </div>
          <div>
            <label className="section-label block mb-1">Description</label>
            <input value={form.description} onChange={set("description")} className="input-premium w-full text-sm" placeholder="What is this about?" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="section-label block mb-1">Category</label>
              <select value={form.collection} onChange={set("collection")} className="select-premium w-full text-sm">
                <option value="">Uncategorized</option>
                {CATEGORIES.map(c => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="section-label block mb-1">Tags</label>
              <input value={form.tags} onChange={set("tags")} className="input-premium w-full text-sm" placeholder="tag1, tag2" />
            </div>
          </div>
        </div>
        <div className="p-5 pt-0 flex gap-2">
          <button onClick={handleSave} className="btn-gold px-5 py-2.5 text-sm">Add Bookmark</button>
          <button onClick={onClose} className="btn-ghost px-5 py-2.5 text-sm">Cancel</button>
        </div>
      </div>
    </div>
  )
}

export default function BookmarksPage() {
  const { bookmarks, create, remove } = useBookmarks()
  const [search, setSearch] = useState("")
  const [category, setCategory] = useState("ALL")
  const [view, setView] = useState<"grid" | "list">("grid")
  const [modal, setModal] = useState(false)

  const allCategories = useMemo(() => {
    const s = new Set(bookmarks.map(b => b.collection || "").filter(Boolean))
    return Array.from(s)
  }, [bookmarks])

  const filtered = useMemo(() => {
    let b = bookmarks
    if (search) b = b.filter(x => x.title.toLowerCase().includes(search.toLowerCase()) || (x.url || "").includes(search.toLowerCase()))
    if (category !== "ALL") b = b.filter(x => (x.collection || "") === category)
    return b
  }, [bookmarks, search, category])

  const getDomain = (url: string) => {
    try { return new URL(url).hostname.replace("www.", "") }
    catch { return url }
  }

  const getFavicon = (url: string) => {
    try { return `https://www.google.com/s2/favicons?domain=${new URL(url).hostname}&sz=64` }
    catch { return "" }
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-display font-bold uppercase tracking-wide">Bookmarks</h1>
          <p className="text-xs text-text-muted mt-0.5">{bookmarks.length} saved links</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex gap-1 bg-surface-highlight p-1 rounded-lg border border-border">
            <button onClick={() => setView("grid")} className={`p-1.5 rounded-md transition-colors ${view === "grid" ? "bg-background text-text-main" : "text-text-muted hover:text-text-main"}`}><Grid3x3 className="h-4 w-4" /></button>
            <button onClick={() => setView("list")} className={`p-1.5 rounded-md transition-colors ${view === "list" ? "bg-background text-text-main" : "text-text-muted hover:text-text-main"}`}><List className="h-4 w-4" /></button>
          </div>
          <button onClick={() => setModal(true)} className="btn-gold px-4 py-2 text-sm flex items-center gap-2">
            <Plus className="h-4 w-4" /> Add Bookmark
          </button>
        </div>
      </div>

      {/* Search + Categories */}
      <div className="flex items-center gap-3 flex-wrap">
        <div className="relative flex-1 max-w-xs">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-text-muted" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search bookmarks..."
            className="input-premium w-full pl-9 text-sm" />
        </div>
        <div className="flex gap-1 flex-wrap">
          {["ALL", ...allCategories].map(c => (
            <button key={c} onClick={() => setCategory(c)}
              className={`px-3 py-1 rounded-lg text-xs font-semibold border transition-all ${category === c ? "bg-gold/20 border-gold/40 text-gold" : "border-border text-text-muted hover:text-text-main"}`}>
              {c}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="glass-card rounded-2xl p-16 text-center">
          <Bookmark className="h-16 w-16 text-text-muted/20 mx-auto mb-4" />
          <h3 className="text-lg font-display text-text-muted">No bookmarks yet</h3>
          <p className="text-sm text-text-dim mt-1">Save links to access them instantly</p>
          <button onClick={() => setModal(true)} className="btn-gold px-6 py-2.5 text-sm mt-5">Add First Bookmark</button>
        </div>
      ) : view === "grid" ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filtered.map(b => (
            <div key={b.id} className="glass-card rounded-xl overflow-hidden group hover:border-border-highlight transition-all">
              <a href={b.url} target="_blank" rel="noopener noreferrer" className="block p-4">
                <div className="flex items-start gap-3 mb-2">
                  {b.url && (
                    <Image src={getFavicon(b.url)} alt="" width={24} height={24} unoptimized
                      className="w-6 h-6 rounded shrink-0 mt-0.5"
                      onError={e => { (e.target as HTMLImageElement).style.display = "none" }} />
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-text-main line-clamp-2 group-hover:text-gold transition-colors">{b.title}</p>
                    <p className="text-[10px] text-text-muted mt-0.5">{getDomain(b.url || "")}</p>
                  </div>
                </div>
                {b.description && <p className="text-xs text-text-muted line-clamp-2 mb-2">{b.description}</p>}
                <div className="flex items-center justify-between">
                  <div className="flex gap-1 flex-wrap">
                    {(b.tags || []).slice(0, 2).map(t => (
                      <span key={t} className="text-[9px] px-1.5 py-0.5 rounded bg-surface-highlight text-text-muted">#{t}</span>
                    ))}
                    {b.collection && (
                      <span className="text-[9px] px-1.5 py-0.5 rounded bg-gold/10 text-gold border border-gold/20">{b.collection}</span>
                    )}
                  </div>
                  <ExternalLink className="h-3 w-3 text-text-muted group-hover:text-gold transition-colors shrink-0" />
                </div>
              </a>
              <div className="px-4 pb-3 border-t border-border/30">
                <button onClick={() => remove(b.id)} className="w-full text-[10px] text-text-muted hover:text-red transition-colors flex items-center justify-center gap-1 pt-2">
                  <Trash2 className="h-3 w-3" />Remove
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="glass-card rounded-2xl divide-y divide-border">
          {filtered.map(b => (
            <div key={b.id} className="flex items-center gap-4 p-4 hover:bg-surface-highlight/30 group transition-colors">
              {b.url && (
                <Image src={getFavicon(b.url)} alt="" width={20} height={20} unoptimized
                  className="w-5 h-5 rounded shrink-0"
                  onError={e => { (e.target as HTMLImageElement).style.display = "none" }} />
              )}
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-text-main truncate">{b.title}</p>
                <p className="text-[10px] text-text-muted">{getDomain(b.url || "")}</p>
              </div>
              {b.collection && <span className="text-[9px] px-1.5 py-0.5 rounded bg-gold/10 text-gold border border-gold/20 shrink-0">{b.collection}</span>}
              <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <a href={b.url} target="_blank" rel="noopener noreferrer"
                  className="p-1.5 text-text-muted hover:text-gold rounded-lg hover:bg-surface-highlight transition-colors">
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
                <button onClick={() => remove(b.id)} className="p-1.5 text-text-muted hover:text-red rounded-lg hover:bg-red/10 transition-colors">
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {modal && <BookmarkModal onSave={d => { create(d); setModal(false) }} onClose={() => setModal(false)} />}
    </div>
  )
}
