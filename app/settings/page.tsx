'use client'
import { useEffect, useState } from 'react'

const inputCls = 'w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-orange-400/40 focus:border-orange-400 focus:bg-white transition-all'
const labelCls = 'block text-xs font-semibold text-slate-600 uppercase tracking-wide mb-1.5'

export default function SettingsPage() {
  const [rhEmail, setRhEmail] = useState('')
  const [smtpHost, setSmtpHost] = useState('')
  const [smtpPort, setSmtpPort] = useState('587')
  const [smtpUser, setSmtpUser] = useState('')
  const [smtpPass, setSmtpPass] = useState('')
  const [smtpFrom, setSmtpFrom] = useState('')
  const [cronSecret, setCronSecret] = useState('')
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    fetch('/api/settings').then((r) => r.json()).then((data) => {
      if (data.RH_EMAIL) setRhEmail(data.RH_EMAIL)
      if (data.SMTP_HOST) setSmtpHost(data.SMTP_HOST)
      if (data.SMTP_PORT) setSmtpPort(data.SMTP_PORT)
      if (data.SMTP_USER) setSmtpUser(data.SMTP_USER)
      if (data.SMTP_FROM) setSmtpFrom(data.SMTP_FROM)
      if (data.CRON_SECRET) setCronSecret(data.CRON_SECRET)
    })
  }, [])

  async function save(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    setSaved(false)
    const body: Record<string, string> = {
      RH_EMAIL: rhEmail, SMTP_HOST: smtpHost, SMTP_PORT: smtpPort,
      SMTP_USER: smtpUser, SMTP_FROM: smtpFrom, CRON_SECRET: cronSecret,
    }
    if (smtpPass) body.SMTP_PASS = smtpPass
    await fetch('/api/settings', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })
    setSaving(false)
    setSaved(true)
    setTimeout(() => setSaved(false), 3000)
  }

  const F = (label: string, value: string, onChange: (v: string) => void, type = 'text', placeholder = '') => (
    <div>
      <label className={labelCls}>{label}</label>
      <input type={type} value={value} onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder} className={inputCls} />
    </div>
  )

  return (
    <div className="space-y-8 max-w-xl">
      <div>
        <h1 className="font-display text-2xl font-bold text-slate-900">Paramètres</h1>
        <p className="text-slate-500 text-sm mt-0.5">Configuration SMTP et sécurité</p>
      </div>

      <div className="bg-amber-50 border border-amber-100 rounded-2xl px-5 py-4 flex items-start gap-3">
        <svg className="shrink-0 mt-0.5" width="16" height="16" viewBox="0 0 16 16" fill="none">
          <path d="M8 2a6 6 0 100 12A6 6 0 008 2zm0 4v3m0 2h.01" stroke="#D97706" strokeWidth="1.5" strokeLinecap="round"/>
        </svg>
        <p className="text-sm text-amber-800">
          Ces paramètres sont stockés en base. Les variables dans <code className="font-mono bg-amber-100 px-1 rounded text-xs">.env.local</code> ont priorité.
        </p>
      </div>

      <form onSubmit={save} className="space-y-5">
        {/* Email RH */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 space-y-4">
          <h2 className="font-display font-semibold text-slate-900 text-sm flex items-center gap-2">
            <span className="w-6 h-6 rounded-lg bg-orange-100 text-orange-600 flex items-center justify-center text-xs">
              <svg width="12" height="12" viewBox="0 0 12 12" fill="none"><path d="M1 3l5 3.5L11 3M1 3v6h10V3H1z" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"/></svg>
            </span>
            Email RH
          </h2>
          {F('Destinataire des rappels automatiques', rhEmail, setRhEmail, 'email', 'rh@entreprise.com')}
        </div>

        {/* SMTP */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 space-y-4">
          <h2 className="font-display font-semibold text-slate-900 text-sm flex items-center gap-2">
            <span className="w-6 h-6 rounded-lg bg-blue-100 text-blue-600 flex items-center justify-center text-xs">
              <svg width="12" height="12" viewBox="0 0 12 12" fill="none"><path d="M6 1l1.5 3h3L8 6l1 3.5-3-2-3 2L4 6 1.5 4h3L6 1z" stroke="currentColor" strokeWidth="1.1" strokeLinejoin="round"/></svg>
            </span>
            Serveur SMTP
          </h2>
          <div className="grid grid-cols-2 gap-4">
            {F('Hôte', smtpHost, setSmtpHost, 'text', 'smtp.gmail.com')}
            {F('Port', smtpPort, setSmtpPort, 'text', '587')}
            {F('Utilisateur', smtpUser, setSmtpUser, 'text', 'user@gmail.com')}
            {F('Mot de passe', smtpPass, setSmtpPass, 'password', '• • • • • • • •')}
          </div>
          {F('Expéditeur', smtpFrom, setSmtpFrom, 'text', 'RH Facturation <rh@exemple.com>')}
        </div>

        {/* Cron */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 space-y-4">
          <h2 className="font-display font-semibold text-slate-900 text-sm flex items-center gap-2">
            <span className="w-6 h-6 rounded-lg bg-slate-100 text-slate-600 flex items-center justify-center text-xs">
              <svg width="12" height="12" viewBox="0 0 12 12" fill="none"><rect x="1" y="4" width="10" height="7" rx="1.5" stroke="currentColor" strokeWidth="1.2"/><path d="M4 4V3a2 2 0 014 0v1" stroke="currentColor" strokeWidth="1.2"/></svg>
            </span>
            Sécurité cron
          </h2>
          {F('CRON_SECRET', cronSecret, setCronSecret, 'password', '• • • • • • • •')}
          <p className="text-xs text-slate-400">
            Utilisé comme <code className="font-mono bg-slate-100 px-1.5 py-0.5 rounded">Authorization: Bearer &lt;secret&gt;</code> sur <code className="font-mono bg-slate-100 px-1.5 py-0.5 rounded">/api/cron/send-reminders</code>
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button type="submit" disabled={saving}
            className="inline-flex items-center gap-2 bg-slate-900 text-white px-5 py-2.5 rounded-xl text-sm font-medium hover:bg-slate-800 disabled:opacity-50 transition-colors shadow-sm">
            {saving ? (
              <><div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin"/>Enregistrement…</>
            ) : 'Sauvegarder'}
          </button>
          {saved && (
            <span className="inline-flex items-center gap-1.5 text-sm text-emerald-600 font-medium">
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M2 7.5l3.5 3.5L12 4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg>
              Sauvegardé
            </span>
          )}
        </div>
      </form>
    </div>
  )
}
