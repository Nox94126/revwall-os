"use client"

import { useState } from "react"
import { useAutomation } from "@/lib/storage-hooks"
import { Plus, X, Zap, Play, Pause, Trash2, Clock, ArrowRight } from "lucide-react"
import type { AutomationRule } from "@/lib/local-storage"

const TRIGGERS = [
  "Task completed",
  "Habit logged",
  "Trade logged",
  "Daily at 9:00 AM",
  "Weekly on Monday",
  "Goal milestone reached",
]

const ACTIONS = [
  "Create notification",
  "Log habit completion",
  "Add journal entry",
  "Open dashboard",
  "Export backup reminder",
]

function RuleModal({ rule, onSave, onClose }: { rule?: AutomationRule; onSave: (d: Partial<AutomationRule>) => void; onClose: () => void }) {
  const [form, setForm] = useState({
    name: rule?.name || "",
    trigger: rule?.trigger || TRIGGERS[0],
    action: rule?.action || ACTIONS[0],
    enabled: rule?.enabled ?? true,
  })

  return (
    <div className="modal-overlay animate-fade-in-scale" onClick={onClose}>
      <div className="modal-card max-w-md" onClick={e => e.stopPropagation()}>
        <div className="p-5 border-b border-border flex items-center justify-between">
          <h2 className="text-base font-semibold">{rule ? "Edit Rule" : "New Automation Rule"}</h2>
          <button onClick={onClose}><X className="h-4 w-4 text-text-muted" /></button>
        </div>
        <div className="p-5 space-y-4">
          <div>
            <label className="section-label block mb-1.5">Rule Name</label>
            <input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
              className="input-premium w-full text-sm" placeholder="Morning habit reminder" autoFocus />
          </div>
          <div>
            <label className="section-label block mb-1.5">When (Trigger)</label>
            <select value={form.trigger} onChange={e => setForm(f => ({ ...f, trigger: e.target.value }))} className="select-premium w-full text-sm">
              {TRIGGERS.map(t => <option key={t}>{t}</option>)}
            </select>
          </div>
          <div>
            <label className="section-label block mb-1.5">Then (Action)</label>
            <select value={form.action} onChange={e => setForm(f => ({ ...f, action: e.target.value }))} className="select-premium w-full text-sm">
              {ACTIONS.map(a => <option key={a}>{a}</option>)}
            </select>
          </div>
        </div>
        <div className="p-5 pt-0 flex gap-2">
          <button onClick={() => { if (form.name.trim()) onSave(form) }} className="btn-gold px-5 py-2.5 text-sm">
            {rule ? "Save Rule" : "Create Rule"}
          </button>
          <button onClick={onClose} className="btn-ghost px-5 py-2.5 text-sm">Cancel</button>
        </div>
      </div>
    </div>
  )
}

export default function AutomationPage() {
  const { rules, create, update, remove, toggle } = useAutomation()
  const [modal, setModal] = useState(false)
  const [editing, setEditing] = useState<AutomationRule | undefined>()

  const handleSave = (data: Partial<AutomationRule>) => {
    if (editing) {
      update(editing.id, data)
    } else {
      create({
        name: data.name || "Untitled Rule",
        trigger: data.trigger || TRIGGERS[0],
        action: data.action || ACTIONS[0],
        enabled: data.enabled ?? true,
        runCount: 0,
      })
    }
    setModal(false)
    setEditing(undefined)
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-display font-bold uppercase tracking-wide">Automation</h1>
          <p className="text-xs text-text-muted mt-0.5">{rules.filter(r => r.enabled).length} active rules · runs locally in your browser</p>
        </div>
        <button onClick={() => { setEditing(undefined); setModal(true) }} className="btn-gold px-4 py-2 text-sm flex items-center gap-2">
          <Plus className="h-4 w-4" /> New Rule
        </button>
      </div>

      <div className="glass-card rounded-xl p-4 border border-amber/20 bg-amber/5">
        <div className="flex items-start gap-3">
          <Zap className="h-5 w-5 text-amber shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-semibold text-text-main">Local Automation Engine</p>
            <p className="text-xs text-text-muted mt-1">
              Rules are stored in your browser and execute without a server — perfect for Hostinger static deployment.
            </p>
          </div>
        </div>
      </div>

      {rules.length === 0 ? (
        <div className="glass-card rounded-2xl p-16 text-center">
          <Zap className="h-16 w-16 text-text-muted/20 mx-auto mb-4" />
          <h3 className="text-lg font-display text-text-muted">No automation rules yet</h3>
          <p className="text-sm text-text-dim mt-1">Automate repetitive workflows across REVWALL OS</p>
          <button onClick={() => setModal(true)} className="btn-gold px-6 py-2.5 text-sm mt-5">Create First Rule</button>
        </div>
      ) : (
        <div className="space-y-3">
          {rules.map(rule => (
            <div key={rule.id} className={`glass-card rounded-xl p-5 transition-all ${rule.enabled ? "border-border" : "opacity-60 border-border/50"}`}>
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-3 flex-1 min-w-0">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${rule.enabled ? "bg-amber/10" : "bg-surface-highlight"}`}>
                    <Zap className={`h-5 w-5 ${rule.enabled ? "text-amber" : "text-text-muted"}`} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-text-main">{rule.name}</p>
                    <div className="flex items-center gap-2 mt-2 flex-wrap">
                      <span className="text-xs px-2 py-1 rounded-lg bg-surface-highlight text-text-muted">{rule.trigger}</span>
                      <ArrowRight className="h-3 w-3 text-text-muted" />
                      <span className="text-xs px-2 py-1 rounded-lg bg-gold/10 text-gold border border-gold/20">{rule.action}</span>
                    </div>
                    <div className="flex items-center gap-3 mt-2 text-[10px] text-text-muted">
                      <span className="flex items-center gap-1"><Clock className="h-3 w-3" />{rule.runCount} runs</span>
                      {rule.lastRun && <span>Last: {new Date(rule.lastRun).toLocaleDateString()}</span>}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    onClick={() => toggle(rule.id, !rule.enabled)}
                    className={`p-2 rounded-lg transition-colors ${rule.enabled ? "text-green hover:bg-green/10" : "text-text-muted hover:bg-surface-highlight"}`}
                    title={rule.enabled ? "Disable" : "Enable"}
                  >
                    {rule.enabled ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
                  </button>
                  <button
                    onClick={() => { setEditing(rule); setModal(true) }}
                    className="p-2 rounded-lg text-text-muted hover:text-gold hover:bg-gold/10 transition-colors text-xs"
                  >
                    Edit
                  </button>
                  <button onClick={() => remove(rule.id)} className="p-2 rounded-lg text-text-muted hover:text-red hover:bg-red/10 transition-colors">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {modal && <RuleModal rule={editing} onSave={handleSave} onClose={() => { setModal(false); setEditing(undefined) }} />}
    </div>
  )
}
