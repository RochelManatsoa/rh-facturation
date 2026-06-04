'use client'
import { useEffect, useState } from 'react'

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
      RH_EMAIL: rhEmail,
      SMTP_HOST: smtpHost,
      SMTP_PORT: smtpPort,
      SMTP_USER: smtpUser,
      SMTP_FROM: smtpFrom,
      CRON_SECRET: cronSecret,
    }
    if (smtpPass) body.SMTP_PASS = smtpPass
    await fetch('/api/settings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })
    setSaving(false)
    setSaved(true)
    setTimeout(() => setSaved(false), 3000)
  }

  const field = (label: string, value: string, onChange: (v: string) => void, type = 'text') => (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
      />
    </div>
  )

  return (
    <div className="space-y-6 max-w-xl">
      <h1 className="text-2xl font-semibold text-gray-900">Paramètres</h1>

      <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-sm text-amber-800">
        Ces paramètres sont stockés dans la base de données. Les variables d&apos;environnement dans <code>.env.local</code> prennent priorité si configurées.
      </div>

      <form onSubmit={save} className="space-y-5">
        <div className="bg-white border border-gray-200 rounded-xl p-5 space-y-4">
          <h2 className="font-semibold text-gray-800">Email RH</h2>
          {field('Adresse email destinataire des rappels', rhEmail, setRhEmail, 'email')}
        </div>

        <div className="bg-white border border-gray-200 rounded-xl p-5 space-y-4">
          <h2 className="font-semibold text-gray-800">SMTP</h2>
          <div className="grid md:grid-cols-2 gap-4">
            {field('Hôte SMTP', smtpHost, setSmtpHost)}
            {field('Port SMTP', smtpPort, setSmtpPort)}
            {field('Utilisateur', smtpUser, setSmtpUser)}
            {field('Mot de passe (laisser vide pour ne pas modifier)', smtpPass, setSmtpPass, 'password')}
          </div>
          {field('Expéditeur (ex : RH Facturation <rh@example.com>)', smtpFrom, setSmtpFrom)}
        </div>

        <div className="bg-white border border-gray-200 rounded-xl p-5 space-y-4">
          <h2 className="font-semibold text-gray-800">Sécurité cron</h2>
          {field('CRON_SECRET', cronSecret, setCronSecret, 'password')}
          <p className="text-xs text-gray-500">
            Passé comme <code>Authorization: Bearer &lt;secret&gt;</code> lors de l&apos;appel à <code>/api/cron/send-reminders</code>.
          </p>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="bg-indigo-600 text-white px-5 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700 disabled:opacity-50 transition-colors"
        >
          {saving ? 'Enregistrement…' : 'Sauvegarder'}
        </button>
        {saved && <span className="text-green-600 text-sm ml-3">Sauvegardé !</span>}
      </form>
    </div>
  )
}
