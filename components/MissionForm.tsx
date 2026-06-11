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
  clientName: '', clientEmail: '', talentName: '', missionTitle: '',
  invoiceAmount: '', currency: 'EUR', billingDate: '', periodStart: '',
  periodEnd: '', invoiceStatus: 'TO_INVOICE', internalNote: '',
}

const inputCls = 'w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-orange-400/40 focus:border-orange-400 focus:bg-white transition-all'
const labelCls = 'block text-xs font-semibold text-slate-600 uppercase tracking-wide mb-1.5'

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
      const trimmedAmount = values.invoiceAmount.trim()
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...values,
          invoiceAmount: trimmedAmount === '' ? null : parseFloat(trimmedAmount),
        }),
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

  const field = (label: string, key: keyof FormValues, type = 'text', required = true) => (
    <div>
      <label className={labelCls}>{label}{required && <span className="text-orange-400 ml-0.5">*</span>}</label>
      <input type={type} required={required} value={values[key]}
        onChange={(e) => set(key, e.target.value)} className={inputCls} />
    </div>
  )

  return (
    <form onSubmit={submit} className="space-y-6 max-w-2xl">
      {/* Client + Talent */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 space-y-4">
        <h2 className="font-display font-semibold text-slate-900 text-sm flex items-center gap-2">
          <span className="w-6 h-6 rounded-lg bg-blue-100 text-blue-600 flex items-center justify-center text-xs font-bold">1</span>
          Client &amp; Talent
        </h2>
        <div className="grid md:grid-cols-2 gap-4">
          {field('Nom du client', 'clientName')}
          {field('Email client', 'clientEmail', 'email')}
          {field('Nom du talent', 'talentName')}
        </div>
      </div>

      {/* Mission details */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 space-y-4">
        <h2 className="font-display font-semibold text-slate-900 text-sm flex items-center gap-2">
          <span className="w-6 h-6 rounded-lg bg-orange-100 text-orange-600 flex items-center justify-center text-xs font-bold">2</span>
          Mission &amp; Facturation
        </h2>
        <div className="grid md:grid-cols-2 gap-4">
          {field('Titre de la mission', 'missionTitle')}
          {field('Date de facturation', 'billingDate', 'date')}
          <div>
            <label className={labelCls}>Montant HT <span className="text-slate-400 font-normal normal-case tracking-normal">(optionnel)</span></label>
            <div className="flex gap-2">
              <input type="number" step="0.01" value={values.invoiceAmount}
                onChange={(e) => set('invoiceAmount', e.target.value)}
                className={`${inputCls} flex-1`} placeholder="0.00" />
              <select value={values.currency} onChange={(e) => set('currency', e.target.value)}
                className={`${inputCls} w-24`}>
                {['EUR','USD','GBP','CHF','CAD','MGA'].map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label className={labelCls}>Statut<span className="text-orange-400 ml-0.5">*</span></label>
            <select value={values.invoiceStatus} onChange={(e) => set('invoiceStatus', e.target.value as InvoiceStatus)}
              className={inputCls}>
              {(Object.keys(STATUS_LABELS) as InvoiceStatus[]).map((s) => (
                <option key={s} value={s}>{STATUS_LABELS[s]}</option>
              ))}
            </select>
          </div>
          {field('Début de période', 'periodStart', 'date')}
          {field('Fin de période', 'periodEnd', 'date')}
        </div>
      </div>

      {/* Note */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 space-y-4">
        <h2 className="font-display font-semibold text-slate-900 text-sm flex items-center gap-2">
          <span className="w-6 h-6 rounded-lg bg-slate-100 text-slate-600 flex items-center justify-center text-xs font-bold">3</span>
          Note interne
        </h2>
        <textarea value={values.internalNote} onChange={(e) => set('internalNote', e.target.value)}
          rows={3} placeholder="Informations complémentaires…"
          className={`${inputCls} resize-none`} />
      </div>

      {error && (
        <div className="bg-red-50 border border-red-100 rounded-xl px-4 py-3 text-sm text-red-600">
          {error}
        </div>
      )}

      <div className="flex items-center gap-3">
        <button type="submit" disabled={saving}
          className="inline-flex items-center gap-2 bg-slate-900 text-white px-5 py-2.5 rounded-xl text-sm font-medium hover:bg-slate-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-sm">
          {saving ? (
            <><div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin"/>Enregistrement…</>
          ) : (
            missionId ? 'Mettre à jour' : 'Créer la mission'
          )}
        </button>
        <button type="button" onClick={() => router.back()}
          className="px-5 py-2.5 bg-white border border-slate-200 text-slate-600 rounded-xl text-sm font-medium hover:bg-slate-50 transition-colors">
          Annuler
        </button>
      </div>
    </form>
  )
}
