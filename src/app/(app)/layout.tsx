import { Sidebar } from "@/components/layout/sidebar"
import { Topbar } from "@/components/layout/topbar"
import { ThemeProvider } from "@/components/providers/theme-provider"
import { getSession } from "@/lib/auth"
import { redirect } from "next/navigation"

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode
}) {
  // Check session — if not authenticated, redirect to login
  // This does NOT require a database connection
  const session = await getSession()
  if (!session?.email && !session?.userId) {
    redirect("/login")
  }

  // User data comes from the session cookie (set at login)
  // No Prisma call here — prevents crash when DB is unavailable
  const user = {
    id: session.userId || "local",
    name: session.name || session.email?.split("@")[0] || "User",
    email: session.email || "",
  }

  return (
    <ThemeProvider>
      <div className="flex h-screen w-full bg-background overflow-hidden text-text-main">
      <Sidebar />
      <div className="flex flex-1 flex-col overflow-hidden relative min-w-0">
        <Topbar user={user} />
        <main className="flex-1 overflow-y-auto p-6 lg:p-8 relative scrollbar-thin">
          {/* Ambient background glow */}
          <div className="fixed top-0 left-1/2 -translate-x-1/2 w-3/4 h-[600px] bg-gold/3 blur-[150px] rounded-full pointer-events-none -z-10" />
          <div className="fixed bottom-0 right-0 w-[500px] h-[500px] bg-purple/3 blur-[120px] rounded-full pointer-events-none -z-10" />
          {children}
        </main>
      </div>
      </div>
    </ThemeProvider>
  )
}
