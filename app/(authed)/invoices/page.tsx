'use client'
import { Suspense, useEffect, useState, useCallback } from 'react'
import { useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { STATUS_LABELS, STATUS_COLORS, STATUS_DOT, InvoiceStatus } from '@/lib/types'

interface Mission {
  id: string
  clientName: string
  clientEmail: string
  talentName: string
  missionTitle: string
  invoiceAmount: number | null
  currency: string
  billingDate: string
  invoiceStatus: InvoiceStatus
  lastReminderSentAt: string | null
}

const STATUSES: InvoiceStatus[] = ['TO_INVOICE', 'LATE', 'INVOICED', 'CANCELLED']

function InvoicesList() {
  const params = useSearchParams()
  const [missions, setMissions] = useState<Mission[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState<InvoiceStatus | ''>((params.get('status') as InvoiceStatus) ?? '')

  const load = useCallback(async () => {
    setLoading(true)
    const qs = new URLSearchParams()
    if (search) qs.set('search', search)
    if (status) qs.set('status', status)
    const res = await fetch(`/api/invoices?${qs}`)
    setMissions(await res.json())
    setLoading(false)
  }, [search, status])

  useEffect(() => { load() }, [load])

  async function deleteM(id: string) {
    if (!confirm('Supprimer cette mission ?')) return
    await fetch(`/api/invoices/${id}`, { method: 'DELETE' })
    load()
  }

  const fmt = (d: string) => new Date(d).toLocaleDateString('fr-FR')
  const fmtAmount = (n: number | null, c: string) =>
    n === null ? '—' : n.toLocaleString('fr-FR', { style: 'currency', currency: c })

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900">Missions</h1>
          <p className="text-slate-500 text-sm mt-0.5">{missions.length} mission{missions.length !== 1 ? 's' : ''}</p>
        </div>
        <Link
          href="/invoices/new"
          className="inline-flex items-center gap-2 bg-slate-900 text-white px-4 py-2.5 rounded-xl text-sm font-medium hover:bg-slate-800 transition-colors shadow-sm"
        >
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M7 1v12M1 7h12" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>
          Nouvelle mission
        </Link>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-2.5">
        <div className="relative">
          <svg className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" width="14" height="14" viewBox="0 0 14 14" fill="none">
            <circle cx="6" cy="6" r="4.5" stroke="currentColor" strokeWidth="1.4"/>
            <path d="M9.5 9.5L12 12" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/>
          </svg>
          <input
            type="text"
            placeholder="Rechercher…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-8 pr-4 py-2 bg-white border border-slate-200 rounded-xl text-sm w-56 focus:outline-none focus:ring-2 focus:ring-orange-400/40 focus:border-orange-400 transition-all placeholder:text-slate-400"
          />
        </div>
        <div className="flex gap-1.5">
          <button
            onClick={() => setStatus('')}
            className={`px-3 py-2 rounded-xl text-xs font-medium transition-colors ${status === '' ? 'bg-slate-900 text-white' : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'}`}
          >
            Tous
          </button>
          {STATUSES.map((s) => (
            <button key={s}
              onClick={() => setStatus(s === status ? '' : s)}
              className={`px-3 py-2 rounded-xl text-xs font-medium transition-colors ${status === s ? STATUS_COLORS[s] : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'}`}
            >
              {STATUS_LABELS[s]}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-16">
            <div className="w-6 h-6 border-2 border-orange-500 border-t-transparent rounded-full animate-spin"/>
          </div>
        ) : missions.length === 0 ? (
          <div className="py-16 text-center">
            <div className="w-12 h-12 rounded-2xl bg-slate-100 flex items-center justify-center mx-auto mb-3">
              <svg width="22" height="22" viewBox="0 0 22 22" fill="none"><path d="M4 3a1 1 0 011-1h7.586a1 1 0 01.707.293l4.414 4.414A1 1 0 0118 7.414V19a1 1 0 01-1 1H5a1 1 0 01-1-1V3z" fill="#CBD5E1"/><path d="M12 2.5V7a1 1 0 001 1h4.5" stroke="#94A3B8" strokeWidth="1.2"/></svg>
            </div>
            <p className="text-slate-500 font-medium text-sm">Aucune mission trouvée</p>
            <p className="text-slate-400 text-xs mt-1">Modifiez votre recherche ou créez une nouvelle mission</p>
          </div>
        ) : (
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/70">
                <th className="px-5 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide">Mission</th>
                <th className="px-5 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide">Client</th>
                <th className="px-5 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide">Talent</th>
                <th className="px-5 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide">Montant</th>
                <th className="px-5 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide">Facturation</th>
                <th className="px-5 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide">Statut</th>
                <th className="px-5 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide">Rappel</th>
                <th className="px-5 py-3"/>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {missions.map((m) => (
                <tr key={m.id} className="group hover:bg-orange-50/40 transition-colors">
                  <td className="px-5 py-3.5">
                    <span className="font-medium text-slate-900 text-sm">{m.missionTitle}</span>
                  </td>
                  <td className="px-5 py-3.5 text-sm text-slate-600 max-w-[140px]">
                    <span className="truncate block">{m.clientName}</span>
                  </td>
                  <td className="px-5 py-3.5 text-sm text-slate-600">{m.talentName}</td>
                  <td className="px-5 py-3.5 text-sm font-semibold text-slate-900 tabular-nums whitespace-nowrap">
                    {fmtAmount(m.invoiceAmount, m.currency)}
                  </td>
                  <td className="px-5 py-3.5 text-sm text-slate-500 tabular-nums whitespace-nowrap">{fmt(m.billingDate)}</td>
                  <td className="px-5 py-3.5">
                    <span className={`inline-flex items-center gap-1.5 text-[11px] px-2.5 py-1 rounded-full font-semibold ${STATUS_COLORS[m.invoiceStatus]}`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${STATUS_DOT[m.invoiceStatus]}`}/>
                      {STATUS_LABELS[m.invoiceStatus]}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-xs text-slate-400 tabular-nums whitespace-nowrap">
                    {m.lastReminderSentAt ? fmt(m.lastReminderSentAt) : <span className="text-slate-300">—</span>}
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-3 opacity-0 group-hover:opacity-100 transition-opacity justify-end">
                      <Link href={`/invoices/${m.id}/edit`}
                        className="text-xs font-medium text-orange-500 hover:text-orange-600 transition-colors">
                        Modifier
                      </Link>
                      <button onClick={() => deleteM(m.id)}
                        className="text-xs font-medium text-slate-400 hover:text-red-500 transition-colors">
                        Supprimer
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}

export default function InvoicesPage() {
  return (
    <Suspense fallback={
      <div className="flex items-center justify-center py-24">
        <div className="w-6 h-6 border-2 border-orange-500 border-t-transparent rounded-full animate-spin"/>
      </div>
    }>
      <InvoicesList />
    </Suspense>
  )
}
