import { Sidebar } from "@/components/layout/sidebar"
import { Topbar } from "@/components/layout/topbar"
import { getSession } from "@/lib/auth"
import { redirect } from "next/navigation"
import { PrismaClient } from "@prisma/client"

const prisma = new PrismaClient()

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const session = await getSession()
  if (!session?.email) {
    redirect("/login")
  }

  const user = await prisma.user.findUnique({
    where: { email: session.email },
    select: { id: true, name: true, email: true }
  })

  return (
    <div className="flex h-screen w-full bg-background overflow-hidden text-text-main">
      <Sidebar />
      <div className="flex flex-1 flex-col overflow-hidden relative">
        <Topbar user={user} />
        <main className="flex-1 overflow-y-auto p-8 relative">
          {/* Subtle global radial glow in background */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-3/4 h-[500px] bg-gold/5 blur-[120px] rounded-full pointer-events-none -z-10" />
          {children}
        </main>
      </div>
    </div>
  )
}
