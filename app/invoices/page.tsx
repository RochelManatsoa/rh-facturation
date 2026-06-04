'use client'
import { Suspense, useEffect, useState, useCallback } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { STATUS_LABELS, STATUS_COLORS, InvoiceStatus } from '@/lib/types'

interface Mission {
  id: string
  clientName: string
  clientEmail: string
  talentName: string
  missionTitle: string
  invoiceAmount: number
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
  const fmtAmount = (n: number, c: string) =>
    n.toLocaleString('fr-FR', { style: 'currency', currency: c })

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-gray-900">Missions</h1>
        <Link
          href="/invoices/new"
          className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors"
        >
          + Nouvelle mission
        </Link>
      </div>

      <div className="flex flex-wrap gap-3">
        <input
          type="text"
          placeholder="Rechercher…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="border border-gray-200 rounded-lg px-3 py-2 text-sm w-56 focus:outline-none focus:ring-2 focus:ring-indigo-400"
        />
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value as InvoiceStatus | '')}
          className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
        >
          <option value="">Tous les statuts</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>{STATUS_LABELS[s]}</option>
          ))}
        </select>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        {loading ? (
          <p className="text-center text-gray-400 py-12 text-sm">Chargement…</p>
        ) : missions.length === 0 ? (
          <p className="text-center text-gray-400 py-12 text-sm">Aucune mission trouvée</p>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50 text-gray-500 text-left">
                <th className="px-4 py-3 font-medium">Mission</th>
                <th className="px-4 py-3 font-medium">Client</th>
                <th className="px-4 py-3 font-medium">Talent</th>
                <th className="px-4 py-3 font-medium">Montant</th>
                <th className="px-4 py-3 font-medium">Facturation</th>
                <th className="px-4 py-3 font-medium">Statut</th>
                <th className="px-4 py-3 font-medium">Rappel</th>
                <th className="px-4 py-3 font-medium"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {missions.map((m) => (
                <tr key={m.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3 font-medium text-gray-900 max-w-[180px] truncate">{m.missionTitle}</td>
                  <td className="px-4 py-3 text-gray-600 max-w-[150px] truncate">{m.clientName}</td>
                  <td className="px-4 py-3 text-gray-600">{m.talentName}</td>
                  <td className="px-4 py-3 text-gray-900 whitespace-nowrap">{fmtAmount(m.invoiceAmount, m.currency)}</td>
                  <td className="px-4 py-3 text-gray-600 whitespace-nowrap">{fmt(m.billingDate)}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${STATUS_COLORS[m.invoiceStatus]}`}>
                      {STATUS_LABELS[m.invoiceStatus]}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-gray-400 text-xs whitespace-nowrap">
                    {m.lastReminderSentAt ? fmt(m.lastReminderSentAt) : '—'}
                  </td>
                  <td className="px-4 py-3 flex gap-2 justify-end">
                    <Link href={`/invoices/${m.id}/edit`} className="text-indigo-600 hover:underline text-xs font-medium">
                      Modifier
                    </Link>
                    <button onClick={() => deleteM(m.id)} className="text-red-500 hover:underline text-xs font-medium">
                      Supprimer
                    </button>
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
    <Suspense fallback={<p className="text-gray-400 text-sm">Chargement…</p>}>
      <InvoicesList />
    </Suspense>
  )
}
