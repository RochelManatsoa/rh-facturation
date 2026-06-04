'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { InvoiceStatus, STATUS_LABELS } from '@/lib/types'

interface FormValues {
  clientName: string
  clientEmail: string
  talentName: string
  missionTitle: string
  invoiceAmount: string
  currency: string
  billingDate: string
  periodStart: string
  periodEnd: string
  invoiceStatus: InvoiceStatus
  internalNote: string
}

interface Props {
  initial?: Partial<FormValues>
  missionId?: string
}

const EMPTY: FormValues = {
  clientName: '',
  clientEmail: '',
  talentName: '',
  missionTitle: '',
  invoiceAmount: '',
  currency: 'EUR',
  billingDate: '',
  periodStart: '',
  periodEnd: '',
  invoiceStatus: 'TO_INVOICE',
  internalNote: '',
}

export default function MissionForm({ initial, missionId }: Props) {
  const router = useRouter()
  const [values, setValues] = useState<FormValues>({ ...EMPTY, ...initial })
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  function set(field: keyof FormValues, val: string) {
    setValues((v) => ({ ...v, [field]: val }))
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    setError('')
    try {
      const url = missionId ? `/api/invoices/${missionId}` : '/api/invoices'
      const method = missionId ? 'PUT' : 'POST'
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...values, invoiceAmount: parseFloat(values.invoiceAmount) }),
      })
      if (!res.ok) throw new Error(await res.text())
      router.push('/invoices')
      router.refresh()
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setSaving(false)
    }
  }

  const field = (
    label: string,
    key: keyof FormValues,
    type = 'text',
    required = true
  ) => (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">{label}{required && ' *'}</label>
      <input
        type={type}
        required={required}
        value={values[key]}
        onChange={(e) => set(key, e.target.value)}
        className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
      />
    </div>
  )

  return (
    <form onSubmit={submit} className="space-y-5 max-w-2xl">
      <div className="grid md:grid-cols-2 gap-4">
        {field('Nom du client', 'clientName')}
        {field('Email client', 'clientEmail', 'email')}
        {field('Nom du talent', 'talentName')}
        {field('Titre de la mission', 'missionTitle')}
        {field('Montant (HT)', 'invoiceAmount', 'number')}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Devise *</label>
          <select
            value={values.currency}
            onChange={(e) => set('currency', e.target.value)}
            className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
          >
            {['EUR', 'USD', 'GBP', 'CHF', 'CAD', 'MGA'].map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>
        {field('Date de facturation', 'billingDate', 'date')}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Statut *</label>
          <select
            value={values.invoiceStatus}
            onChange={(e) => set('invoiceStatus', e.target.value as InvoiceStatus)}
            className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
          >
            {(Object.keys(STATUS_LABELS) as InvoiceStatus[]).map((s) => (
              <option key={s} value={s}>{STATUS_LABELS[s]}</option>
            ))}
          </select>
        </div>
        {field('Début de période', 'periodStart', 'date')}
        {field('Fin de période', 'periodEnd', 'date')}
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Note interne</label>
        <textarea
          value={values.internalNote}
          onChange={(e) => set('internalNote', e.target.value)}
          rows={3}
          className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 resize-none"
        />
      </div>
      {error && <p className="text-red-600 text-sm">{error}</p>}
      <div className="flex gap-3">
        <button
          type="submit"
          disabled={saving}
          className="bg-indigo-600 text-white px-5 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700 disabled:opacity-50 transition-colors"
        >
          {saving ? 'Enregistrement…' : missionId ? 'Mettre à jour' : 'Créer la mission'}
        </button>
        <button
          type="button"
          onClick={() => router.back()}
          className="border border-gray-200 text-gray-600 px-5 py-2 rounded-lg text-sm font-medium hover:bg-gray-50 transition-colors"
        >
          Annuler
        </button>
      </div>
    </form>
  )
}
