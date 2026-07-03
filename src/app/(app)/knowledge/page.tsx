"use client"

import { useState, useMemo } from "react"
import { useKnowledge } from "@/lib/storage-hooks"
import {
  Plus, X, Search, Brain, Star, BookOpen, Tag,
  Trash2, Edit2, Grid3x3, List, Filter
} from "lucide-react"
import type { KnowledgeItem } from "@/lib/local-storage"

const COLLECTIONS = ["Notes", "Ideas", "Research", "Books", "Courses", "Resources", "Projects", "Personal"]

function KnowledgeModal({ item, onSave, onClose }: { item?: KnowledgeItem; onSave: (d: any) => void; onClose: () => void }) {
  const [form, setForm] = useState({
    title: item?.title || "",
    content: item?.content || "",
    tags: item?.tags?.join(", ") || "",
    collection: item?.collection || "Notes",
    source: item?.source || "",
    isFavorite: item?.isFavorite || false,
  })
  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setForm(f => ({ ...f, [k]: e.target.value }))

  const handleSave = () => {
    if (!form.title.trim()) return
    onSave({ ...form, tags: form.tags ? form.tags.split(",").map((t: string) => t.trim()).filter(Boolean) : [] })
  }

  return (
    <div className="modal-overlay animate-fade-in-scale" onClick={onClose}>
      <div className="modal-card max-w-2xl" onClick={e => e.stopPropagation()}>
        <div className="p-5 border-b border-border flex items-center justify-between">
          <h2 className="text-base font-semibold">{item ? "Edit Knowledge" : "Add to Vault"}</h2>
          <div className="flex items-center gap-2">
            <button onClick={() => setForm(f => ({ ...f, isFavorite: !f.isFavorite }))}
              className={`p-1.5 rounded-lg transition-colors ${form.isFavorite ? "text-gold bg-gold/10" : "text-text-muted hover:text-gold"}`}>
              <Star className="h-4 w-4" fill={form.isFavorite ? "currentColor" : "none"} />
            </button>
            <button onClick={onClose}><X className="h-4 w-4 text-text-muted" /></button>
          </div>
        </div>
        <div className="p-5 space-y-4">
          <input value={form.title} onChange={set("title")} className="w-full text-lg font-semibold bg-transparent border-none outline-none text-text-main placeholder:text-text-dim"
            placeholder="Title..." autoFocus />
          <textarea value={form.content} onChange={set("content")} rows={6}
            className="w-full bg-transparent border-none outline-none text-sm text-text-muted placeholder:text-text-dim resize-none leading-relaxed"
            placeholder="Write your knowledge, notes, insights..." />
          <div className="grid grid-cols-3 gap-3 pt-3 border-t border-border">
            <div>
              <label className="section-label block mb-1">Collection</label>
              <select value={form.collection} onChange={set("collection")} className="select-premium w-full text-sm">
                {COLLECTIONS.map(c => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="section-label block mb-1">Source URL</label>
              <input value={form.source} onChange={set("source")} className="input-premium w-full text-sm" placeholder="https://..." />
            </div>
            <div>
              <label className="section-label block mb-1">Tags</label>
              <input value={form.tags} onChange={set("tags")} className="input-premium w-full text-sm" placeholder="ai, productivity, trading" />
            </div>
          </div>
        </div>
        <div className="p-5 pt-0 flex gap-2">
          <button onClick={handleSave} className="btn-gold px-5 py-2.5 text-sm">{item ? "Save" : "Add to Vault"}</button>
          <button onClick={onClose} className="btn-ghost px-5 py-2.5 text-sm">Cancel</button>
        </div>
      </div>
    </div>
  )
}

export default function KnowledgePage() {
  const { items, create, update, remove, search: searchFn } = useKnowledge()
  const [query, setQuery] = useState("")
  const [collection, setCollection] = useState("ALL")
  const [view, setView] = useState<"grid" | "list">("grid")
  const [showFavorites, setShowFavorites] = useState(false)
  const [modal, setModal] = useState(false)
  const [editing, setEditing] = useState<KnowledgeItem | undefined>()

  const filtered = useMemo(() => {
    let list = query.length >= 2 ? searchFn(query) : items
    if (collection !== "ALL") list = list.filter(i => i.collection === collection)
    if (showFavorites) list = list.filter(i => i.isFavorite)
    return list
  }, [items, query, collection, showFavorites, searchFn])

  const allCollections = useMemo(() => {
    const s = new Set(items.map(i => i.collection).filter(Boolean))
    return Array.from(s) as string[]
  }, [items])

  const handleSave = (data: any) => {
    if (editing) update(editing.id, data)
    else create(data)
    setModal(false)
    setEditing(undefined)
  }

  const KnowledgeCard = ({ item }: { item: KnowledgeItem }) => (
    <div className="glass-card rounded-xl p-4 cursor-pointer group hover:border-border-highlight transition-all"
      onClick={() => { setEditing(item); setModal(true) }}>
      <div className="flex items-start justify-between mb-2">
        <h3 className="text-sm font-semibold text-text-main line-clamp-2 flex-1">{item.title}</h3>
        <div className="flex items-center gap-1 ml-2 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
          {item.isFavorite && <Star className="h-3.5 w-3.5 text-gold fill-current" />}
          <button onClick={e => { e.stopPropagation(); remove(item.id) }} className="text-text-muted hover:text-red transition-colors">
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
      {item.content && <p className="text-xs text-text-muted line-clamp-3 mb-3 leading-relaxed">{item.content}</p>}
      <div className="flex items-center justify-between">
        <div className="flex gap-1 flex-wrap">
          {item.tags.slice(0, 3).map(t => (
            <span key={t} className="text-[9px] px-1.5 py-0.5 rounded-full bg-gold/10 text-gold border border-gold/20">#{t}</span>
          ))}
        </div>
        {item.collection && <span className="text-[9px] text-text-muted bg-surface-highlight px-1.5 py-0.5 rounded-full">{item.collection}</span>}
      </div>
    </div>
  )

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-display font-bold uppercase tracking-wide">Knowledge Vault</h1>
          <p className="text-xs text-text-muted mt-0.5">{items.length} items · {items.filter(i => i.isFavorite).length} starred</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex gap-1 bg-surface-highlight p-1 rounded-lg border border-border">
            <button onClick={() => setView("grid")} className={`p-1.5 rounded-md transition-colors ${view === "grid" ? "bg-background text-text-main" : "text-text-muted hover:text-text-main"}`}><Grid3x3 className="h-4 w-4" /></button>
            <button onClick={() => setView("list")} className={`p-1.5 rounded-md transition-colors ${view === "list" ? "bg-background text-text-main" : "text-text-muted hover:text-text-main"}`}><List className="h-4 w-4" /></button>
          </div>
          <button onClick={() => { setEditing(undefined); setModal(true) }} className="btn-gold px-4 py-2 text-sm flex items-center gap-2">
            <Plus className="h-4 w-4" /> Add Knowledge
          </button>
        </div>
      </div>

      {/* Search + Filters */}
      <div className="flex items-center gap-3 flex-wrap">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-text-muted" />
          <input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search knowledge vault..."
            className="input-premium w-full pl-9 text-sm" />
        </div>
        <button onClick={() => setShowFavorites(!showFavorites)}
          className={`flex items-center gap-1.5 px-3 py-2 rounded-lg border text-sm transition-all ${showFavorites ? "bg-gold/10 border-gold/40 text-gold" : "border-border text-text-muted hover:text-text-main"}`}>
          <Star className="h-3.5 w-3.5" fill={showFavorites ? "currentColor" : "none"} /> Starred
        </button>
        <div className="flex gap-1">
          <button onClick={() => setCollection("ALL")}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all border ${collection === "ALL" ? "bg-gold/20 border-gold/40 text-gold" : "border-border text-text-muted hover:text-text-main"}`}>
            All
          </button>
          {allCollections.map(c => (
            <button key={c} onClick={() => setCollection(c)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all border ${collection === c ? "bg-gold/20 border-gold/40 text-gold" : "border-border text-text-muted hover:text-text-main"}`}>
              {c}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="glass-card rounded-2xl p-16 text-center">
          <Brain className="h-16 w-16 text-text-muted/20 mx-auto mb-4" />
          <h3 className="text-lg font-display text-text-muted">Your vault is empty</h3>
          <p className="text-sm text-text-dim mt-1">Capture knowledge, ideas, notes, and resources</p>
          <button onClick={() => { setEditing(undefined); setModal(true) }} className="btn-gold px-6 py-2.5 text-sm mt-5">Add First Item</button>
        </div>
      ) : view === "grid" ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filtered.map(i => <KnowledgeCard key={i.id} item={i} />)}
        </div>
      ) : (
        <div className="glass-card rounded-2xl divide-y divide-border">
          {filtered.map(i => (
            <div key={i.id} className="flex items-center gap-4 p-4 hover:bg-surface-highlight/30 cursor-pointer group transition-colors"
              onClick={() => { setEditing(i); setModal(true) }}>
              {i.isFavorite && <Star className="h-4 w-4 text-gold fill-current shrink-0" />}
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-text-main">{i.title}</p>
                {i.content && <p className="text-xs text-text-muted truncate">{i.content}</p>}
              </div>
              <div className="flex gap-1 shrink-0">
                {i.tags.slice(0, 2).map(t => <span key={t} className="text-[9px] px-1.5 py-0.5 rounded-full bg-gold/10 text-gold">#{t}</span>)}
              </div>
              {i.collection && <span className="text-[9px] text-text-muted bg-surface-highlight px-2 py-0.5 rounded-full shrink-0">{i.collection}</span>}
              <button onClick={e => { e.stopPropagation(); remove(i.id) }} className="opacity-0 group-hover:opacity-100 text-text-muted hover:text-red transition-all">
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}

      {modal && <KnowledgeModal item={editing} onSave={handleSave} onClose={() => { setModal(false); setEditing(undefined) }} />}
    </div>
  )
}
