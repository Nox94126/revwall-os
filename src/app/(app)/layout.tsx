import { ThemeProvider } from "@/components/providers/theme-provider"
import { AppShell } from "@/components/layout/app-shell"
import { getSession } from "@/lib/auth"
import { redirect } from "next/navigation"

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const session = await getSession()
  if (!session?.email && !session?.userId) {
    redirect("/login")
  }

  const user = {
    id: session.userId || "local",
    name: session.name || session.email?.split("@")[0] || "User",
    email: session.email || "",
  }

  return (
    <ThemeProvider>
      <AppShell user={user}>{children}</AppShell>
    </ThemeProvider>
  )
}
