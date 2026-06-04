export const dynamic = 'force-dynamic'

import { prisma } from '@/lib/prisma'
import Link from 'next/link'
import { STATUS_LABELS, STATUS_COLORS, InvoiceStatus } from '@/lib/types'

export default async function DashboardPage() {
  const [missions, recentReminders] = await Promise.all([
    prisma.mission.findMany({ orderBy: { billingDate: 'asc' } }),
    prisma.reminder.findMany({
      include: { mission: { select: { missionTitle: true, clientName: true } } },
      orderBy: { sentAt: 'desc' },
      take: 5,
    }),
  ])

  const counts = {
    TO_INVOICE: missions.filter((m) => m.invoiceStatus === 'TO_INVOICE').length,
    LATE: missions.filter((m) => m.invoiceStatus === 'LATE').length,
    INVOICED: missions.filter((m) => m.invoiceStatus === 'INVOICED').length,
    CANCELLED: missions.filter((m) => m.invoiceStatus === 'CANCELLED').length,
  }

  const urgent = missions.filter(
    (m) => m.invoiceStatus === 'TO_INVOICE' || m.invoiceStatus === 'LATE'
  ).slice(0, 8)

  const fmt = (d: Date) => new Date(d).toLocaleDateString('fr-FR')
  const fmtAmount = (n: number, c: string) =>
    n.toLocaleString('fr-FR', { style: 'currency', currency: c })

  const statCards = [
    { label: 'À facturer', status: 'TO_INVOICE', count: counts.TO_INVOICE, color: 'bg-blue-50 border-blue-200 text-blue-700' },
    { label: 'En retard', status: 'LATE', count: counts.LATE, color: 'bg-red-50 border-red-200 text-red-700' },
    { label: 'Facturé', status: 'INVOICED', count: counts.INVOICED, color: 'bg-green-50 border-green-200 text-green-700' },
    { label: 'Annulé', status: 'CANCELLED', count: counts.CANCELLED, color: 'bg-gray-50 border-gray-200 text-gray-600' },
  ]

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-gray-900">Tableau de bord</h1>
        <Link
          href="/invoices/new"
          className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors"
        >
          + Nouvelle mission
        </Link>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {statCards.map((c) => (
          <Link key={c.status} href={`/invoices?status=${c.status}`}>
            <div className={`border rounded-xl p-5 ${c.color} hover:opacity-80 transition-opacity`}>
              <div className="text-3xl font-bold">{c.count}</div>
              <div className="text-sm font-medium mt-1">{c.label}</div>
            </div>
          </Link>
        ))}
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-gray-200">
          <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
            <h2 className="font-semibold text-gray-800">Missions urgentes</h2>
            <Link href="/invoices" className="text-indigo-600 text-sm hover:underline">Voir tout</Link>
          </div>
          {urgent.length === 0 ? (
            <p className="px-5 py-8 text-gray-400 text-sm text-center">Aucune mission urgente</p>
          ) : (
            <ul className="divide-y divide-gray-100">
              {urgent.map((m) => (
                <li key={m.id} className="px-5 py-3 flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">{m.missionTitle}</p>
                    <p className="text-xs text-gray-500 truncate">{m.clientName} · {m.talentName}</p>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${STATUS_COLORS[m.invoiceStatus as InvoiceStatus]}`}>
                      {STATUS_LABELS[m.invoiceStatus as InvoiceStatus]}
                    </span>
                    <span className="text-xs text-gray-500">{fmt(m.billingDate)}</span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="bg-white rounded-xl border border-gray-200">
          <div className="px-5 py-4 border-b border-gray-100">
            <h2 className="font-semibold text-gray-800">Derniers rappels envoyés</h2>
          </div>
          {recentReminders.length === 0 ? (
            <p className="px-5 py-8 text-gray-400 text-sm text-center">Aucun rappel envoyé</p>
          ) : (
            <ul className="divide-y divide-gray-100">
              {recentReminders.map((r) => (
                <li key={r.id} className="px-5 py-3">
                  <p className="text-sm font-medium text-gray-900 truncate">{r.mission.missionTitle}</p>
                  <p className="text-xs text-gray-500">
                    {r.mission.clientName} · {new Date(r.sentAt).toLocaleString('fr-FR')}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  )
}
