import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'WOD + Nutrition Tracker',
  description: 'Personal fitness app combining CrossFit workout tracking with adaptive nutrition coaching',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className="font-sans">{children}</body>
    </html>
  )
}
