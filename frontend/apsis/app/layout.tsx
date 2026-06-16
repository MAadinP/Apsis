import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Apsis — Enterprise Research Accelerator',
  description: '',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className="bg-space-obsidian min-h-screen antialiased">
        {children}
      </body>
    </html>
  )
}
