'use client'
import { Suspense, useState } from 'react'
import { useSearchParams } from 'next/navigation'

function LoginForm() {
  const params = useSearchParams()
  const rawRedirect = params.get('redirect') || '/dashboard'
  const redirectTo = rawRedirect.startsWith('/') && !rawRedirect.startsWith('//') ? rawRedirect : '/dashboard'

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      })
      if (!res.ok) {
        const data = await res.json().catch(() => ({}))
        throw new Error(data.error ?? 'Erreur de connexion')
      }
      window.location.assign(redirectTo)
    } catch (e) {
      setError((e as Error).message)
      setLoading(false)
    }
  }

  const inputCls = 'w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-orange-400/40 focus:border-orange-400 focus:bg-white transition-all'
  const labelCls = 'block text-xs font-semibold text-slate-600 uppercase tracking-wide mb-1.5'

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <div className="flex items-center justify-center gap-3 mb-8">
          <div className="w-10 h-10 rounded-xl bg-orange-500 flex items-center justify-center shrink-0">
            <span className="text-white font-display font-bold text-sm tracking-tight">RH</span>
          </div>
          <div>
            <p className="text-slate-900 font-display font-semibold text-base leading-none">Facturation</p>
            <p className="text-slate-500 text-[11px] mt-1 font-sans">Gestion des missions</p>
          </div>
        </div>

        <form onSubmit={submit} className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 space-y-4">
          <div>
            <h1 className="font-display text-lg font-bold text-slate-900">Connexion</h1>
            <p className="text-slate-500 text-xs mt-0.5">Connectez-vous pour accéder à l&apos;application</p>
          </div>

          <div>
            <label className={labelCls}>Email</label>
            <input type="email" required value={email} autoComplete="email"
              onChange={(e) => setEmail(e.target.value)} className={inputCls} placeholder="vous@exemple.com" />
          </div>

          <div>
            <label className={labelCls}>Mot de passe</label>
            <input type="password" required value={password} autoComplete="current-password"
              onChange={(e) => setPassword(e.target.value)} className={inputCls} placeholder="• • • • • • • •" />
          </div>

          {error && (
            <div className="bg-red-50 border border-red-100 rounded-xl px-3.5 py-2.5 text-xs text-red-600">
              {error}
            </div>
          )}

          <button type="submit" disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 bg-slate-900 text-white px-5 py-2.5 rounded-xl text-sm font-medium hover:bg-slate-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-sm">
            {loading ? (
              <><div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin"/>Connexion…</>
            ) : 'Se connecter'}
          </button>
        </form>

        <p className="text-center text-[11px] text-slate-400 mt-6">RH Facturation · Olona Talents</p>
      </div>
    </div>
  )
}

export default function LoginPage() {
  return (
    <Suspense fallback={null}>
      <LoginForm />
    </Suspense>
  )
}
