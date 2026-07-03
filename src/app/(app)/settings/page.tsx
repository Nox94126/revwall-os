"use client"

import { useState } from "react"
import Link from "next/link"
import { useSettings, useProfile, useWorkspaces } from "@/lib/storage-hooks"
import { exportData, importData, clearAllData } from "@/lib/local-storage"
import {
  User, Palette, Bell, Database, Keyboard, Globe,
  Download, Upload, Trash2, Check, ChevronRight, Moon,
  Sun, Type, Layout, Shield, Zap, Save, RefreshCw, Layers, LayoutDashboard, Plus
} from "lucide-react"

const ACCENT_COLORS = [
  { value: "#C9A24B", label: "Gold" },
  { value: "#A78BFA", label: "Purple" },
  { value: "#38BDF8", label: "Sky Blue" },
  { value: "#4ADE80", label: "Green" },
  { value: "#F87171", label: "Red" },
  { value: "#FBBF24", label: "Amber" },
  { value: "#2DD4BF", label: "Teal" },
  { value: "#F472B6", label: "Pink" },
  { value: "#818CF8", label: "Indigo" },
  { value: "#34D399", label: "Emerald" },
]

const FONT_OPTIONS = [
  { value: "manrope", label: "Manrope", preview: "Aa" },
  { value: "inter", label: "Inter", preview: "Aa" },
  { value: "outfit", label: "Outfit", preview: "Aa" },
]

const CURRENCY_OPTIONS = ["INR", "USD", "EUR", "GBP", "JPY", "AUD", "CAD", "SGD"]
const TIMEZONE_OPTIONS = [
  "Asia/Kolkata", "America/New_York", "America/Los_Angeles", "Europe/London",
  "Europe/Paris", "Asia/Tokyo", "Asia/Singapore", "Australia/Sydney"
]

const SECTIONS = [
  { id: "profile", label: "Profile", icon: User },
  { id: "appearance", label: "Appearance", icon: Palette },
  { id: "workspaces", label: "Workspaces", icon: Layers },
  { id: "dashboard", label: "Dashboard Builder", icon: LayoutDashboard },
  { id: "notifications", label: "Notifications", icon: Bell },
  { id: "regional", label: "Regional", icon: Globe },
  { id: "keyboard", label: "Keyboard Shortcuts", icon: Keyboard },
  { id: "data", label: "Data & Backup", icon: Database },
  { id: "security", label: "Security", icon: Shield },
]

export default function SettingsPage() {
  const { settings, save: saveSettings } = useSettings()
  const { profile, save: saveProfile } = useProfile()
  const { workspaces, activeWorkspace, setActiveWorkspace, createWorkspace, updateWorkspace, deleteWorkspace } = useWorkspaces()
  const [activeSection, setActiveSection] = useState("profile")
  const [saved, setSaved] = useState(false)
  const [profileForm, setProfileForm] = useState({ ...profile })
  const [newWorkspaceName, setNewWorkspaceName] = useState("")
  const [customTheme, setCustomTheme] = useState(settings.customTheme || {})

  const handleSaveProfile = () => {
    saveProfile(profileForm)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  const handleExport = () => {
    const json = exportData()
    const blob = new Blob([json], { type: "application/json" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `revwall-os-backup-${new Date().toISOString().split("T")[0]}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  const handleImport = () => {
    const input = document.createElement("input")
    input.type = "file"
    input.accept = ".json"
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0]
      if (!file) return
      const reader = new FileReader()
      reader.onload = (ev) => {
        const json = ev.target?.result as string
        if (importData(json)) {
          window.location.reload()
        } else {
          alert("Failed to import data. Invalid format.")
        }
      }
      reader.readAsText(file)
    }
    input.click()
  }

  const handleClearData = () => {
    if (confirm("This will delete ALL your data permanently. Are you sure?")) {
      clearAllData()
      window.location.reload()
    }
  }

  const KEYBOARD_SHORTCUTS = [
    { key: "Ctrl + K", description: "Open Command Palette / Search" },
    { key: "Ctrl + N", description: "New Task" },
    { key: "Ctrl + D", description: "Go to Dashboard" },
    { key: "Ctrl + T", description: "Go to Tasks" },
    { key: "Ctrl + G", description: "Go to Goals" },
    { key: "Ctrl + H", description: "Go to Habits" },
    { key: "Ctrl + J", description: "Go to Journal" },
    { key: "Escape", description: "Close modals / panels" },
    { key: "?", description: "Show keyboard shortcuts" },
  ]

  const inputCls = "input-premium w-full text-sm"
  const sectionTitle = (title: string, desc: string) => (
    <div className="mb-6">
      <h2 className="text-lg font-semibold text-text-main">{title}</h2>
      <p className="text-sm text-text-muted mt-0.5">{desc}</p>
    </div>
  )

  return (
    <div className="max-w-5xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-display font-bold uppercase tracking-wide">Settings</h1>
        <p className="text-xs text-text-muted mt-0.5">Customize your REVWALL OS experience</p>
      </div>

      <div className="flex gap-6">
        {/* Sidebar Nav */}
        <div className="w-52 shrink-0">
          <div className="glass-card rounded-2xl p-2 space-y-0.5 sticky top-0">
            {SECTIONS.map(s => (
              <button key={s.id} onClick={() => setActiveSection(s.id)}
                className={`flex items-center gap-3 w-full px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${activeSection === s.id ? "bg-gold/10 text-gold border border-gold/20" : "text-text-muted hover:text-text-main hover:bg-surface-highlight"}`}>
                <s.icon className="h-4 w-4 shrink-0" />
                {s.label}
              </button>
            ))}
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0 space-y-5 animate-fade-in">

          {/* === PROFILE === */}
          {activeSection === "profile" && (
            <div className="glass-card rounded-2xl p-6">
              {sectionTitle("Profile", "Your personal information and identity")}
              <div className="space-y-4">
                <div className="flex items-center gap-4 mb-6 p-4 bg-surface-highlight/50 rounded-xl">
                  <div className="w-16 h-16 rounded-2xl bg-gold/10 border border-gold/30 flex items-center justify-center shadow-gold-sm">
                    <span className="text-gold font-display text-2xl font-bold">{(profileForm.name || "U").charAt(0)}</span>
                  </div>
                  <div>
                    <p className="text-lg font-semibold text-text-main">{profileForm.name}</p>
                    <p className="text-sm text-gold">{profileForm.role}</p>
                    <p className="text-xs text-text-muted">{profileForm.email}</p>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="section-label block mb-1.5">Display Name</label>
                    <input type="text" value={profileForm.name} onChange={e => setProfileForm(f => ({ ...f, name: e.target.value }))} className={inputCls} />
                  </div>
                  <div>
                    <label className="section-label block mb-1.5">Email</label>
                    <input type="email" value={profileForm.email} onChange={e => setProfileForm(f => ({ ...f, email: e.target.value }))} className={inputCls} />
                  </div>
                  <div>
                    <label className="section-label block mb-1.5">Role / Title</label>
                    <input type="text" value={profileForm.role} onChange={e => setProfileForm(f => ({ ...f, role: e.target.value }))} className={inputCls} placeholder="Elite Trader" />
                  </div>
                </div>
                <button onClick={handleSaveProfile} className={`btn-gold px-5 py-2.5 text-sm flex items-center gap-2 ${saved ? "bg-green text-background" : ""}`}>
                  {saved ? <><Check className="h-4 w-4" /> Saved!</> : <><Save className="h-4 w-4" /> Save Profile</>}
                </button>
              </div>
            </div>
          )}

          {/* === APPEARANCE === */}
          {activeSection === "appearance" && (
            <div className="space-y-5">
              <div className="glass-card rounded-2xl p-6">
                {sectionTitle("Appearance", "Customize the look and feel of your workspace")}
                
                {/* Accent Color */}
                <div className="mb-6">
                  <label className="section-label block mb-3">Accent Color</label>
                  <div className="flex gap-3 flex-wrap">
                    {ACCENT_COLORS.map(c => (
                      <button key={c.value} onClick={() => saveSettings({ accentColor: c.value })} title={c.label}
                        className={`w-9 h-9 rounded-xl transition-all hover:scale-110 ${settings.accentColor === c.value ? "ring-2 ring-white ring-offset-2 ring-offset-background scale-110" : ""}`}
                        style={{ backgroundColor: c.value, boxShadow: settings.accentColor === c.value ? `0 0 12px ${c.value}60` : undefined }} />
                    ))}
                  </div>
                </div>

                {/* Font Size */}
                <div className="mb-6">
                  <label className="section-label block mb-3">Font Size</label>
                  <div className="flex gap-2">
                    {(["sm", "md", "lg"] as const).map(size => (
                      <button key={size} onClick={() => saveSettings({ fontSize: size })}
                        className={`px-4 py-2 rounded-xl border text-sm font-medium transition-all ${settings.fontSize === size ? "bg-gold/20 border-gold/40 text-gold" : "border-border text-text-muted hover:text-text-main"}`}>
                        {size === "sm" ? "Small" : size === "md" ? "Medium" : "Large"}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Animations */}
                <div className="flex items-center justify-between p-4 bg-surface-highlight/50 rounded-xl">
                  <div>
                    <p className="text-sm font-medium text-text-main">Animations</p>
                    <p className="text-xs text-text-muted">Enable smooth transitions and micro-animations</p>
                  </div>
                  <button onClick={() => saveSettings({ animations: !settings.animations })}
                    className={`w-12 h-6 rounded-full transition-all duration-200 relative ${settings.animations ? "bg-gold" : "bg-surface-highlight border border-border"}`}>
                    <div className={`w-5 h-5 rounded-full bg-white absolute top-0.5 transition-all duration-200 shadow-sm ${settings.animations ? "right-0.5" : "left-0.5"}`} />
                  </button>
                </div>
              </div>

              {/* Theme Builder */}
              <div className="glass-card rounded-2xl p-6">
                {sectionTitle("Theme Builder", "Customize core colors without touching code")}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {[
                    { key: "background", label: "Background", default: "#0a0e27" },
                    { key: "surface", label: "Surface", default: "#151b3d" },
                    { key: "gold", label: "Accent", default: settings.accentColor },
                  ].map(({ key, label, default: def }) => (
                    <div key={key}>
                      <label className="section-label block mb-2">{label}</label>
                      <div className="flex items-center gap-2">
                        <input
                          type="color"
                          value={(customTheme as Record<string, string>)[key] || def}
                          onChange={e => setCustomTheme(t => ({ ...t, [key]: e.target.value }))}
                          className="w-10 h-10 rounded-lg cursor-pointer border border-border bg-transparent"
                        />
                        <input
                          type="text"
                          value={(customTheme as Record<string, string>)[key] || def}
                          onChange={e => setCustomTheme(t => ({ ...t, [key]: e.target.value }))}
                          className="input-premium flex-1 text-xs font-mono"
                        />
                      </div>
                    </div>
                  ))}
                </div>
                <div className="flex gap-2 mt-4">
                  <button
                    onClick={() => saveSettings({ customTheme })}
                    className="btn-gold px-4 py-2 text-sm"
                  >
                    Apply Theme
                  </button>
                  <button
                    onClick={() => { setCustomTheme({}); saveSettings({ customTheme: {} }) }}
                    className="btn-ghost px-4 py-2 text-sm"
                  >
                    Reset Theme
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* === WORKSPACES === */}
          {activeSection === "workspaces" && (
            <div className="glass-card rounded-2xl p-6">
              {sectionTitle("Workspace Manager", "Organize your life into unlimited workspaces")}
              <div className="space-y-3 mb-6">
                {workspaces.map(ws => (
                  <div key={ws.id} className={`flex items-center gap-4 p-4 rounded-xl border transition-all ${activeWorkspace?.id === ws.id ? "bg-gold/5 border-gold/30" : "bg-surface-highlight/30 border-border"}`}>
                    <span className="text-2xl">{ws.icon || "🏠"}</span>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-text-main">{ws.name}</p>
                      {ws.description && <p className="text-xs text-text-muted truncate">{ws.description}</p>}
                    </div>
                    {activeWorkspace?.id === ws.id ? (
                      <span className="text-[10px] text-gold bg-gold/10 px-2 py-0.5 rounded-full border border-gold/20">Active</span>
                    ) : (
                      <button onClick={() => setActiveWorkspace(ws.id)} className="text-xs text-text-muted hover:text-gold transition-colors">Switch</button>
                    )}
                    {workspaces.length > 1 && (
                      <button onClick={() => deleteWorkspace(ws.id)} className="text-xs text-red hover:text-red/80">Delete</button>
                    )}
                  </div>
                ))}
              </div>
              <div className="flex gap-2">
                <input
                  value={newWorkspaceName}
                  onChange={e => setNewWorkspaceName(e.target.value)}
                  placeholder="New workspace name..."
                  className="input-premium flex-1 text-sm"
                />
                <button
                  onClick={() => {
                    if (newWorkspaceName.trim()) {
                      createWorkspace({ name: newWorkspaceName.trim(), icon: "📁", color: "#C9A24B" })
                      setNewWorkspaceName("")
                    }
                  }}
                  className="btn-gold px-4 py-2 text-sm flex items-center gap-2"
                >
                  <Plus className="h-4 w-4" /> Add
                </button>
              </div>
            </div>
          )}

          {/* === DASHBOARD BUILDER === */}
          {activeSection === "dashboard" && (
            <div className="space-y-5">
              <div className="glass-card rounded-2xl p-6">
                {sectionTitle("Dashboard Builder", "Customize widgets, layouts, and multiple dashboards")}
                <p className="text-sm text-text-muted mb-5">
                  Build unlimited dashboards with drag-and-drop widgets. Resize, pin, hide, and add widgets from the library — all stored locally in your browser.
                </p>
                <Link href="/dashboard" className="btn-gold inline-flex items-center gap-2 px-5 py-2.5 text-sm">
                  <LayoutDashboard className="h-4 w-4" /> Open Dashboard Builder
                </Link>
              </div>
              <div className="glass-card rounded-2xl p-6">
                <h3 className="text-sm font-semibold text-text-main mb-3">Available Widgets</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  {[
                    "Life Gauges", "Focus Timer", "Habit Tracker", "Today's Overview",
                    "Trading Overview", "Finance Overview", "Top Priorities", "Schedule",
                    "Quick Actions", "Calendar", "Recent Notes", "Study Progress",
                    "Quote of the Day", "Recent Trades", "System Status", "Projects Overview",
                  ].map(w => (
                    <div key={w} className="px-3 py-2 rounded-lg bg-surface-highlight/50 border border-border text-text-muted">{w}</div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* === NOTIFICATIONS === */}
          {activeSection === "notifications" && (
            <div className="glass-card rounded-2xl p-6">
              {sectionTitle("Notifications", "Control what alerts you receive")}
              <div className="space-y-3">
                {[
                  { key: "notifications", label: "Enable Notifications", desc: "Receive system notifications" },
                  { key: "soundEnabled", label: "Sound Effects", desc: "Play sounds for notifications and actions" },
                ].map(item => (
                  <div key={item.key} className="flex items-center justify-between p-4 bg-surface-highlight/50 rounded-xl">
                    <div>
                      <p className="text-sm font-medium text-text-main">{item.label}</p>
                      <p className="text-xs text-text-muted">{item.desc}</p>
                    </div>
                    <button onClick={() => saveSettings({ [item.key]: !(settings as any)[item.key] })}
                      className={`w-12 h-6 rounded-full transition-all duration-200 relative ${(settings as any)[item.key] ? "bg-gold" : "bg-surface-highlight border border-border"}`}>
                      <div className={`w-5 h-5 rounded-full bg-white absolute top-0.5 transition-all duration-200 shadow-sm ${(settings as any)[item.key] ? "right-0.5" : "left-0.5"}`} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* === REGIONAL === */}
          {activeSection === "regional" && (
            <div className="glass-card rounded-2xl p-6">
              {sectionTitle("Regional", "Language, currency, and locale settings")}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="section-label block mb-1.5">Currency</label>
                  <select value={settings.currency} onChange={e => saveSettings({ currency: e.target.value })} className="select-premium w-full">
                    {CURRENCY_OPTIONS.map(c => <option key={c}>{c}</option>)}
                  </select>
                </div>
                <div>
                  <label className="section-label block mb-1.5">Timezone</label>
                  <select value={settings.timezone} onChange={e => saveSettings({ timezone: e.target.value })} className="select-premium w-full">
                    {TIMEZONE_OPTIONS.map(tz => <option key={tz}>{tz}</option>)}
                  </select>
                </div>
                <div>
                  <label className="section-label block mb-1.5">Start of Week</label>
                  <select value={settings.startOfWeek} onChange={e => saveSettings({ startOfWeek: e.target.value as any })} className="select-premium w-full">
                    <option value="mon">Monday</option>
                    <option value="sun">Sunday</option>
                  </select>
                </div>
                <div>
                  <label className="section-label block mb-1.5">Date Format</label>
                  <select value={settings.dateFormat} onChange={e => saveSettings({ dateFormat: e.target.value })} className="select-premium w-full">
                    <option value="DD/MM/YYYY">DD/MM/YYYY</option>
                    <option value="MM/DD/YYYY">MM/DD/YYYY</option>
                    <option value="YYYY-MM-DD">YYYY-MM-DD</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {/* === KEYBOARD SHORTCUTS === */}
          {activeSection === "keyboard" && (
            <div className="glass-card rounded-2xl p-6">
              {sectionTitle("Keyboard Shortcuts", "Power user shortcuts for maximum efficiency")}
              <div className="space-y-1">
                {KEYBOARD_SHORTCUTS.map((s, i) => (
                  <div key={i} className="flex items-center justify-between py-3 border-b border-border/50 last:border-0">
                    <span className="text-sm text-text-main">{s.description}</span>
                    <kbd className="font-mono text-xs bg-surface-highlight border border-border px-2.5 py-1 rounded-lg text-gold">{s.key}</kbd>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* === DATA & BACKUP === */}
          {activeSection === "data" && (
            <div className="space-y-5">
              <div className="glass-card rounded-2xl p-6">
                {sectionTitle("Data & Backup", "Export, import, and manage your data")}
                <div className="space-y-3">
                  <button onClick={handleExport}
                    className="flex items-center gap-3 w-full p-4 bg-green/5 border border-green/20 rounded-xl hover:bg-green/10 transition-colors group">
                    <div className="w-10 h-10 rounded-xl bg-green/10 flex items-center justify-center">
                      <Download className="h-5 w-5 text-green" />
                    </div>
                    <div className="text-left">
                      <p className="text-sm font-semibold text-text-main">Export Data</p>
                      <p className="text-xs text-text-muted">Download all your data as JSON backup</p>
                    </div>
                    <ChevronRight className="h-4 w-4 text-text-muted ml-auto group-hover:text-green transition-colors" />
                  </button>

                  <button onClick={handleImport}
                    className="flex items-center gap-3 w-full p-4 bg-blue/5 border border-blue/20 rounded-xl hover:bg-blue/10 transition-colors group">
                    <div className="w-10 h-10 rounded-xl bg-blue/10 flex items-center justify-center">
                      <Upload className="h-5 w-5 text-blue" />
                    </div>
                    <div className="text-left">
                      <p className="text-sm font-semibold text-text-main">Import Data</p>
                      <p className="text-xs text-text-muted">Restore from a JSON backup file</p>
                    </div>
                    <ChevronRight className="h-4 w-4 text-text-muted ml-auto group-hover:text-blue transition-colors" />
                  </button>
                </div>
              </div>

              <div className="glass-card rounded-2xl p-6 border border-red/20">
                <h3 className="text-sm font-semibold text-red mb-2">Danger Zone</h3>
                <p className="text-xs text-text-muted mb-4">These actions cannot be undone. Proceed with caution.</p>
                <button onClick={handleClearData}
                  className="flex items-center gap-2 px-4 py-2.5 bg-red/10 border border-red/20 text-red rounded-xl text-sm hover:bg-red/20 transition-colors">
                  <Trash2 className="h-4 w-4" />
                  Clear All Data
                </button>
              </div>
            </div>
          )}

          {/* === SECURITY === */}
          {activeSection === "security" && (
            <div className="glass-card rounded-2xl p-6">
              {sectionTitle("Security", "Authentication and session settings")}
              <div className="space-y-4">
                <div className="p-4 bg-gold/5 border border-gold/20 rounded-xl">
                  <div className="flex items-center gap-2 mb-2">
                    <Shield className="h-4 w-4 text-gold" />
                    <p className="text-sm font-semibold text-gold">Local Mode Active</p>
                  </div>
                  <p className="text-xs text-text-muted">
                    REVWALL OS is running in local mode. All data is stored securely in your browser's localStorage.
                    No data is sent to external servers.
                  </p>
                </div>
                <div className="p-4 bg-surface-highlight/50 rounded-xl space-y-2">
                  <p className="text-sm font-medium text-text-main">Session</p>
                  <p className="text-xs text-text-muted">Your session is managed via secure JWT cookies (30-day expiry in local mode)</p>
                  <button
                    onClick={() => { document.cookie = "session=; path=/; expires=Thu, 01 Jan 1970 00:00:01 GMT"; window.location.href = "/login" }}
                    className="text-xs text-red hover:text-red/80 transition-colors mt-1 flex items-center gap-1">
                    Sign out of all sessions
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
