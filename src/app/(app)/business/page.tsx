"use client"

import { useState, useMemo } from "react"
import { useCRM } from "@/lib/storage-hooks"
import {
  Plus, X, Search, Briefcase, Edit2, Trash2,
  Phone, Mail, Building2, ChevronRight, DollarSign,
  TrendingUp, Users, Target
} from "lucide-react"
import type { CrmContact, CrmStage } from "@/lib/local-storage"

const STAGES: { id: CrmStage; label: string; color: string; bg: string }[] = [
  { id: "LEAD",        label: "Lead",        color: "text-text-muted", bg: "bg-surface-highlight" },
  { id: "CONTACTED",  label: "Contacted",   color: "text-blue",       bg: "bg-blue/10"           },
  { id: "NEGOTIATING",label: "Negotiating", color: "text-amber",      bg: "bg-amber/10"          },
  { id: "WON",        label: "Won",         color: "text-green",      bg: "bg-green/10"          },
  { id: "LOST",       label: "Lost",        color: "text-red",        bg: "bg-red/10"            },
]

function ContactModal({ contact, onSave, onClose }: { contact?: CrmContact; onSave: (d: any) => void; onClose: () => void }) {
  const [form, setForm] = useState({
    name: contact?.name || "",
    email: contact?.email || "",
    phone: contact?.phone || "",
    company: contact?.company || "",
    stage: contact?.stage || "LEAD" as CrmStage,
    notes: contact?.notes || "",
    dealValue: contact?.dealValue?.toString() || "",
    tags: contact?.tags?.join(", ") || "",
  })
  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setForm(f => ({ ...f, [k]: e.target.value }))

  const handleSave = () => {
    if (!form.name.trim()) return
    onSave({
      ...form,
      dealValue: form.dealValue ? parseFloat(form.dealValue) : undefined,
      tags: form.tags ? form.tags.split(",").map(t => t.trim()).filter(Boolean) : [],
    })
  }

  return (
    <div className="modal-overlay animate-fade-in-scale" onClick={onClose}>
      <div className="modal-card max-w-lg" onClick={e => e.stopPropagation()}>
        <div className="p-5 border-b border-border flex items-center justify-between">
          <h2 className="text-base font-semibold">{contact ? "Edit Contact" : "New Contact"}</h2>
          <button onClick={onClose}><X className="h-4 w-4 text-text-muted" /></button>
        </div>
        <div className="p-5 space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div className="col-span-2">
              <label className="section-label block mb-1">Name *</label>
              <input value={form.name} onChange={set("name")} className="input-premium w-full" placeholder="Full name" autoFocus />
            </div>
            <div>
              <label className="section-label block mb-1">Email</label>
              <input type="email" value={form.email} onChange={set("email")} className="input-premium w-full text-sm" placeholder="email@company.com" />
            </div>
            <div>
              <label className="section-label block mb-1">Phone</label>
              <input value={form.phone} onChange={set("phone")} className="input-premium w-full text-sm" placeholder="+91 98765 43210" />
            </div>
            <div>
              <label className="section-label block mb-1">Company</label>
              <input value={form.company} onChange={set("company")} className="input-premium w-full text-sm" placeholder="Company name" />
            </div>
            <div>
              <label className="section-label block mb-1">Stage</label>
              <select value={form.stage} onChange={set("stage")} className="select-premium w-full text-sm">
                {STAGES.map(s => <option key={s.id} value={s.id}>{s.label}</option>)}
              </select>
            </div>
            <div>
              <label className="section-label block mb-1">Deal Value (₹)</label>
              <input type="number" value={form.dealValue} onChange={set("dealValue")} className="input-premium w-full text-sm" placeholder="0" />
            </div>
            <div>
              <label className="section-label block mb-1">Tags</label>
              <input value={form.tags} onChange={set("tags")} className="input-premium w-full text-sm" placeholder="vip, hot-lead, referral" />
            </div>
            <div className="col-span-2">
              <label className="section-label block mb-1">Notes</label>
              <textarea value={form.notes} onChange={set("notes")} rows={2} className="input-premium w-full text-sm resize-none" placeholder="Contact notes..." />
            </div>
          </div>
        </div>
        <div className="p-5 pt-0 flex gap-2">
          <button onClick={handleSave} className="btn-gold px-5 py-2.5 text-sm">{contact ? "Save" : "Add Contact"}</button>
          <button onClick={onClose} className="btn-ghost px-5 py-2.5 text-sm">Cancel</button>
        </div>
      </div>
    </div>
  )
}

export default function BusinessPage() {
  const { contacts, create, update, remove } = useCRM()
  const [view, setView] = useState<"kanban" | "list">("kanban")
  const [search, setSearch] = useState("")
  const [modal, setModal] = useState(false)
  const [editing, setEditing] = useState<CrmContact | undefined>()

  const filtered = useMemo(() => {
    let c = contacts
    if (search) c = c.filter(x =>
      x.name.toLowerCase().includes(search.toLowerCase()) ||
      (x.company || "").toLowerCase().includes(search.toLowerCase()) ||
      (x.email || "").toLowerCase().includes(search.toLowerCase())
    )
    return c
  }, [contacts, search])

  const handleSave = (data: any) => {
    if (editing) update(editing.id, data)
    else create(data)
    setModal(false)
    setEditing(undefined)
  }

  const totalDealValue = contacts.filter(c => c.stage === "WON").reduce((s, c) => s + (c.dealValue || 0), 0)
  const pipelineValue = contacts.filter(c => ["LEAD","CONTACTED","NEGOTIATING"].includes(c.stage)).reduce((s, c) => s + (c.dealValue || 0), 0)

  const formatCurrencyShort = (n: number) => n >= 100000 ? `₹${(n / 100000).toFixed(1)}L` : n >= 1000 ? `₹${(n / 1000).toFixed(0)}K` : `₹${n}`

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-display font-bold uppercase tracking-wide">Business Hub</h1>
          <p className="text-xs text-text-muted mt-0.5">CRM — Contacts & Pipeline</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex gap-1 bg-surface-highlight p-1 rounded-lg border border-border">
            <button onClick={() => setView("kanban")} className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all ${view === "kanban" ? "bg-background text-text-main" : "text-text-muted hover:text-text-main"}`}>Kanban</button>
            <button onClick={() => setView("list")} className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all ${view === "list" ? "bg-background text-text-main" : "text-text-muted hover:text-text-main"}`}>List</button>
          </div>
          <button onClick={() => { setEditing(undefined); setModal(true) }} className="btn-gold px-4 py-2 text-sm flex items-center gap-2">
            <Plus className="h-4 w-4" /> Add Contact
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-4">
        {[
          { label: "Total Contacts", value: contacts.length, icon: Users, color: "text-blue", border: "border-blue/20" },
          { label: "Won Deals", value: contacts.filter(c => c.stage === "WON").length, icon: TrendingUp, color: "text-green", border: "border-green/20" },
          { label: "Pipeline Value", value: formatCurrencyShort(pipelineValue), icon: Target, color: "text-amber", border: "border-amber/20" },
          { label: "Revenue Won", value: formatCurrencyShort(totalDealValue), icon: DollarSign, color: "text-gold", border: "border-gold/20" },
        ].map(s => (
          <div key={s.label} className={`glass-card rounded-xl p-4 border ${s.border}`}>
            <div className="flex items-center justify-between mb-2">
              <span className="section-label">{s.label}</span>
              <s.icon className={`h-4 w-4 ${s.color}`} />
            </div>
            <p className={`text-xl font-mono font-bold ${s.color}`}>{s.value}</p>
          </div>
        ))}
      </div>

      {/* Search */}
      <div className="relative max-w-xs">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-text-muted" />
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search contacts..."
          className="input-premium w-full pl-9 text-sm" />
      </div>

      {/* Kanban View */}
      {view === "kanban" && (
        <div className="grid grid-cols-5 gap-4">
          {STAGES.map(stage => {
            const stageContacts = filtered.filter(c => c.stage === stage.id)
            const stagePipeline = stageContacts.reduce((s, c) => s + (c.dealValue || 0), 0)
            return (
              <div key={stage.id} className="glass-card rounded-2xl p-4">
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <h3 className={`text-xs font-semibold ${stage.color}`}>{stage.label}</h3>
                    <p className="text-[9px] text-text-muted">{stageContacts.length} contacts</p>
                  </div>
                  {stagePipeline > 0 && <span className="text-[9px] text-text-muted font-mono">{formatCurrencyShort(stagePipeline)}</span>}
                </div>
                <div className="space-y-2 min-h-[200px]">
                  {stageContacts.map(c => (
                    <div key={c.id} className="glass-card rounded-xl p-3 cursor-pointer hover:border-border-highlight transition-all group"
                      onClick={() => { setEditing(c); setModal(true) }}>
                      <div className="flex items-start justify-between">
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-semibold text-text-main truncate">{c.name}</p>
                          {c.company && <p className="text-[10px] text-text-muted truncate flex items-center gap-1 mt-0.5"><Building2 className="h-2.5 w-2.5" />{c.company}</p>}
                        </div>
                        <button onClick={e => { e.stopPropagation(); remove(c.id) }}
                          className="opacity-0 group-hover:opacity-100 text-text-muted hover:text-red transition-all ml-1 shrink-0">
                          <X className="h-3 w-3" />
                        </button>
                      </div>
                      {c.dealValue && <p className="text-[10px] text-gold font-mono mt-1.5">{formatCurrencyShort(c.dealValue)}</p>}
                      {c.tags && c.tags.length > 0 && (
                        <div className="flex gap-1 mt-1.5 flex-wrap">
                          {c.tags.slice(0, 2).map(t => (
                            <span key={t} className="text-[8px] px-1 py-0.5 rounded bg-surface-highlight text-text-muted uppercase tracking-wider">{t}</span>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* List View */}
      {view === "list" && (
        <div className="glass-card rounded-2xl overflow-hidden">
          <table className="data-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Company</th>
                <th>Contact</th>
                <th>Stage</th>
                <th>Deal Value</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr><td colSpan={6} className="text-center py-8 text-text-muted">No contacts found</td></tr>
              ) : filtered.map(c => {
                const stage = STAGES.find(s => s.id === c.stage)
                return (
                  <tr key={c.id}>
                    <td>
                      <div>
                        <p className="text-sm font-semibold text-text-main">{c.name}</p>
                        {c.notes && <p className="text-[10px] text-text-muted truncate max-w-xs">{c.notes}</p>}
                      </div>
                    </td>
                    <td className="text-sm text-text-muted">{c.company || "—"}</td>
                    <td>
                      <div className="space-y-0.5">
                        {c.email && <p className="text-[10px] text-text-muted flex items-center gap-1"><Mail className="h-3 w-3" />{c.email}</p>}
                        {c.phone && <p className="text-[10px] text-text-muted flex items-center gap-1"><Phone className="h-3 w-3" />{c.phone}</p>}
                      </div>
                    </td>
                    <td>
                      {stage && <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${stage.bg} ${stage.color} border border-current/20`}>{stage.label}</span>}
                    </td>
                    <td className="font-mono text-sm text-gold">{c.dealValue ? formatCurrencyShort(c.dealValue) : "—"}</td>
                    <td>
                      <div className="flex gap-1">
                        <button onClick={() => { setEditing(c); setModal(true) }} className="p-1.5 text-text-muted hover:text-gold rounded-md hover:bg-surface-highlight transition-colors"><Edit2 className="h-3.5 w-3.5" /></button>
                        <button onClick={() => remove(c.id)} className="p-1.5 text-text-muted hover:text-red rounded-md hover:bg-red/10 transition-colors"><Trash2 className="h-3.5 w-3.5" /></button>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}

      {modal && <ContactModal contact={editing} onSave={handleSave} onClose={() => { setModal(false); setEditing(undefined) }} />}
    </div>
  )
}
