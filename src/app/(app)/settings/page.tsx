"use client"

import { useState } from "react"

export default function SettingsPage() {
  const [theme, setTheme] = useState("dark")

  return (
    <div className="h-full w-full max-w-4xl mx-auto p-6">
      <h1 className="text-3xl font-display font-semibold mb-8">Settings</h1>

      <div className="space-y-6">
        <div className="glass-card p-6 rounded-xl">
          <h2 className="text-sm font-semibold tracking-widest text-text-muted uppercase mb-4">Theme</h2>
          <div className="flex gap-4">
            <button
              onClick={() => setTheme("dark")}
              className={`px-4 py-2 rounded-md text-sm transition-colors ${
                theme === "dark" ? "bg-gold text-background font-bold" : "border border-border text-text-muted hover:text-text-main"
              }`}
            >
              Dark
            </button>
            <button
              onClick={() => setTheme("light")}
              className={`px-4 py-2 rounded-md text-sm transition-colors ${
                theme === "light" ? "bg-gold text-background font-bold" : "border border-border text-text-muted hover:text-text-main"
              }`}
            >
              Light
            </button>
          </div>
        </div>

        <div className="glass-card p-6 rounded-xl">
          <h2 className="text-sm font-semibold tracking-widest text-text-muted uppercase mb-4">Profile</h2>
          <div className="space-y-4">
            <div>
              <label className="text-xs text-text-muted uppercase tracking-widest block mb-1">Name</label>
              <input
                type="text"
                placeholder="Your name"
                className="w-full bg-background border border-border rounded-md px-4 py-2 text-text-main focus:outline-none focus:border-gold"
              />
            </div>
            <div>
              <label className="text-xs text-text-muted uppercase tracking-widest block mb-1">Email</label>
              <input
                type="email"
                placeholder="you@example.com"
                className="w-full bg-background border border-border rounded-md px-4 py-2 text-text-main focus:outline-none focus:border-gold"
                disabled
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
