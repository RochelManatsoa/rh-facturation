export const dynamic = 'force-dynamic'

import { prisma } from '@/lib/prisma'
import Link from 'next/link'
import { STATUS_LABELS, STATUS_COLORS, STATUS_DOT, InvoiceStatus } from '@/lib/types'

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
    LATE:       missions.filter((m) => m.invoiceStatus === 'LATE').length,
    INVOICED:   missions.filter((m) => m.invoiceStatus === 'INVOICED').length,
    CANCELLED:  missions.filter((m) => m.invoiceStatus === 'CANCELLED').length,
  }

  const urgent = missions
    .filter((m) => m.invoiceStatus === 'TO_INVOICE' || m.invoiceStatus === 'LATE')
    .slice(0, 8)

  const fmt = (d: Date) => new Date(d).toLocaleDateString('fr-FR')

  const statCards = [
    { label: 'À facturer',  status: 'TO_INVOICE', count: counts.TO_INVOICE, num: 'text-blue-600',    bg: 'bg-blue-50',    border: 'border-blue-100' },
    { label: 'En retard',   status: 'LATE',        count: counts.LATE,       num: 'text-red-600',     bg: 'bg-red-50',     border: 'border-red-100'  },
    { label: 'Facturé',     status: 'INVOICED',    count: counts.INVOICED,   num: 'text-emerald-600', bg: 'bg-emerald-50', border: 'border-emerald-100' },
    { label: 'Annulé',      status: 'CANCELLED',   count: counts.CANCELLED,  num: 'text-slate-500',   bg: 'bg-slate-50',   border: 'border-slate-200' },
  ]

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900">Tableau de bord</h1>
          <p className="text-slate-500 text-sm mt-0.5">Vue d&apos;ensemble de vos missions</p>
        </div>
        <Link
          href="/invoices/new"
          className="inline-flex items-center gap-2 bg-slate-900 text-white px-4 py-2.5 rounded-xl text-sm font-medium hover:bg-slate-800 transition-colors shadow-sm"
        >
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M7 1v12M1 7h12" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>
          Nouvelle mission
        </Link>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((c) => (
          <Link key={c.status} href={`/invoices?status=${c.status}`}
            className={`group ${c.bg} border ${c.border} rounded-2xl p-5 hover:shadow-md transition-all duration-200`}>
            <div className={`font-display text-4xl font-extrabold ${c.num} leading-none`}>
              {c.count}
            </div>
            <div className="text-slate-600 text-sm font-medium mt-2">{c.label}</div>
            <div className="text-slate-400 text-xs mt-1 group-hover:text-slate-500 transition-colors">
              Voir les missions →
            </div>
          </Link>
        ))}
      </div>

      {/* Two-column panels */}
      <div className="grid md:grid-cols-2 gap-5">
        {/* Urgent missions */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
            <h2 className="font-display font-semibold text-slate-900 text-sm">Missions urgentes</h2>
            <Link href="/invoices" className="text-orange-500 text-xs font-medium hover:text-orange-600 transition-colors">
              Voir tout →
            </Link>
          </div>
          {urgent.length === 0 ? (
            <div className="px-6 py-12 text-center">
              <div className="w-10 h-10 rounded-full bg-emerald-50 flex items-center justify-center mx-auto mb-3">
                <svg width="18" height="18" viewBox="0 0 18 18" fill="none"><path d="M4 9l3 3 7-7" stroke="#059669" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
              </div>
              <p className="text-slate-400 text-sm">Aucune mission urgente</p>
            </div>
          ) : (
            <ul className="divide-y divide-slate-50">
              {urgent.map((m) => (
                <li key={m.id}>
                  <Link href={`/invoices/${m.id}/edit`}
                    className="flex items-center justify-between gap-3 px-6 py-3.5 hover:bg-slate-50 transition-colors">
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-slate-900 truncate">{m.missionTitle}</p>
                      <p className="text-xs text-slate-400 truncate mt-0.5">{m.clientName} · {m.talentName}</p>
                    </div>
                    <div className="flex items-center gap-2.5 shrink-0">
                      <span className={`inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-full font-medium ${STATUS_COLORS[m.invoiceStatus as InvoiceStatus]}`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${STATUS_DOT[m.invoiceStatus as InvoiceStatus]}`}/>
                        {STATUS_LABELS[m.invoiceStatus as InvoiceStatus]}
                      </span>
                      <span className="text-[11px] text-slate-400 tabular-nums">{fmt(m.billingDate)}</span>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Recent reminders */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100">
            <h2 className="font-display font-semibold text-slate-900 text-sm">Derniers rappels envoyés</h2>
          </div>
          {recentReminders.length === 0 ? (
            <div className="px-6 py-12 text-center">
              <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center mx-auto mb-3">
                <svg width="18" height="18" viewBox="0 0 18 18" fill="none"><path d="M9 2a6 6 0 016 6v2l1.5 2.5H1.5L3 10V8a6 6 0 016-6zM7 15a2 2 0 004 0" stroke="#94A3B8" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
              </div>
              <p className="text-slate-400 text-sm">Aucun rappel envoyé</p>
            </div>
          ) : (
            <ul className="divide-y divide-slate-50">
              {recentReminders.map((r) => (
                <li key={r.id} className="px-6 py-3.5 flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-orange-100 flex items-center justify-center shrink-0">
                    <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M1 10.5L7 2l6 8.5H1z" fill="#F97316" opacity=".3"/><path d="M1 10.5h12" stroke="#F97316" strokeWidth="1.2" strokeLinecap="round"/></svg>
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-slate-900 truncate">{r.mission.missionTitle}</p>
                    <p className="text-xs text-slate-400 mt-0.5">
                      {r.mission.clientName} · {new Date(r.sentAt).toLocaleString('fr-FR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  )
}
