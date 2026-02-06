import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'El Owl Game',
  description: 'Quien es el ultimo buho despierto?',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="es">
      <body className="min-h-screen bg-slate-50 text-slate-800 antialiased">
        <div className="max-w-md mx-auto min-h-screen flex flex-col">
          {children}
        </div>
      </body>
    </html>
  )
}
