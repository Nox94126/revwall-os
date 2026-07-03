"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"

export default function RegisterPage() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setLoading(true)

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, name: email.split("@")[0] || "User" })
      })

      if (res.ok) {
        router.push("/dashboard")
        router.refresh()
      } else {
        const data = await res.json()
        setError(data.error || "Registration failed")
      }
    } catch (err) {
      setError("An unexpected error occurred")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md bg-surface p-8 rounded-xl border border-border shadow-2xl relative overflow-hidden">
        {/* Subtle gold glow behind the card */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-3/4 h-1 bg-gold/50 blur-xl"></div>
        
        <div className="text-center mb-8">
          <h1 className="font-display text-3xl tracking-wider text-text-main uppercase mb-2">
            RevWall <span className="text-gold">OS</span>
          </h1>
          <p className="text-text-muted text-sm font-sans">Initialize your workspace</p>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-status-fall/10 border border-status-fall/20 text-status-fall text-sm rounded-md text-center">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium text-text-muted" htmlFor="email">Email</label>
            <input 
              id="email"
              type="email" 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-background-secondary border border-border rounded-md px-4 py-2 text-text-main focus:outline-none focus:border-gold transition-colors"
              placeholder="Enter your email"
              required
            />
          </div>
          
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium text-text-muted" htmlFor="password">Password</label>
            </div>
            <input 
              id="password"
              type="password" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-background-secondary border border-border rounded-md px-4 py-2 text-text-main focus:outline-none focus:border-gold transition-colors"
              placeholder="Create a strong password"
              required
            />
          </div>

          <button 
            type="submit" 
            disabled={loading}
            className="w-full bg-gold hover:bg-gold-highlight text-background font-bold py-2.5 rounded-md transition-all flex items-center justify-center mt-6 disabled:opacity-50"
          >
            {loading ? "Initializing..." : "Create Account"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-text-muted">
          Already have an account?{' '}
          <Link href="/login" className="text-gold hover:text-gold-highlight transition-colors">
            Sign In
          </Link>
        </p>
      </div>
    </div>
  )
}
