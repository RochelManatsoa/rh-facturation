import type { Metadata } from 'next'
import { Geist } from 'next/font/google'
import './globals.css'
import NavLink from '@/components/NavLink'

const geist = Geist({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'RH Facturation',
  description: 'Gestion des rappels de facturation',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" className={`${geist.className} h-full`}>
      <body className="bg-gray-50 min-h-full">
        <nav className="bg-white border-b border-gray-200 px-6 py-3 flex items-center gap-1">
          <span className="font-semibold text-gray-900 mr-6">RH Facturation</span>
          <NavLink href="/dashboard">Tableau de bord</NavLink>
          <NavLink href="/invoices">Missions</NavLink>
          <NavLink href="/import">Import</NavLink>
          <NavLink href="/settings">Paramètres</NavLink>
        </nav>
        <main className="max-w-7xl mx-auto px-6 py-8">{children}</main>
      </body>
    </html>
  )
}
