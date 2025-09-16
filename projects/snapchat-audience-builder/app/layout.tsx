import "./globals.css"
import { ThemeProvider } from "next-themes"
import type { ReactNode } from "react"
import { ThemeToggle } from "@/components/theme/theme-toggle"

export const metadata = {
  title: "Snapchat Audience Builder",
  description: "Build Snapchat ad audiences with cached options using Neon, Drizzle, and Upstash Redis",
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
          <div className="min-h-dvh bg-background text-foreground">
            <header className="border-b">
              <div className="container flex h-14 items-center justify-between">
                <h1 className="font-semibold">Snapchat Audience Builder</h1>
                <ThemeToggle />
              </div>
            </header>
            <main className="container py-6">{children}</main>
          </div>
        </ThemeProvider>
      </body>
    </html>
  )
}
