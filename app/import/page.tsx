'use client'
import { useState, useRef } from 'react'
import Link from 'next/link'

interface ImportResult {
  created: number
  errors: { row: number; error: string }[]
}

export default function ImportPage() {
  const [file, setFile] = useState<File | null>(null)
  const [result, setResult] = useState<ImportResult | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!file) return
    setLoading(true)
    setResult(null)
    setError('')
    try {
      const fd = new FormData()
      fd.append('file', file)
      const res = await fetch('/api/import', { method: 'POST', body: fd })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error ?? 'Erreur import')
      setResult(data)
      setFile(null)
      if (inputRef.current) inputRef.current.value = ''
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6 max-w-2xl">
      <h1 className="text-2xl font-semibold text-gray-900">Import CSV / Excel</h1>

      <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 text-sm text-blue-800">
        <p className="font-medium mb-2">Colonnes attendues (CSV ou .xlsx)</p>
        <code className="text-xs break-all">
          clientName, clientEmail, talentName, missionTitle, invoiceAmount, currency, billingDate, periodStart, periodEnd, invoiceStatus, internalNote
        </code>
        <p className="mt-2 text-xs text-blue-700">
          Les dates doivent être au format <strong>YYYY-MM-DD</strong>. Les champs <em>invoiceStatus</em> et <em>internalNote</em> sont optionnels.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Fichier *</label>
          <input
            ref={inputRef}
            type="file"
            accept=".csv,.xlsx,.xls"
            required
            onChange={(e) => setFile(e.target.files?.[0] ?? null)}
            className="block w-full text-sm text-gray-600 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100"
          />
        </div>
        {error && <p className="text-red-600 text-sm">{error}</p>}
        <button
          type="submit"
          disabled={loading || !file}
          className="bg-indigo-600 text-white px-5 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700 disabled:opacity-50 transition-colors"
        >
          {loading ? 'Import en cours…' : 'Importer'}
        </button>
      </form>

      {result && (
        <div className="space-y-3">
          <div className={`rounded-xl p-4 border ${result.created > 0 ? 'bg-green-50 border-green-200' : 'bg-gray-50 border-gray-200'}`}>
            <p className="text-sm font-medium text-green-800">
              {result.created} mission{result.created > 1 ? 's' : ''} importée{result.created > 1 ? 's' : ''}
            </p>
          </div>
          {result.errors.length > 0 && (
            <div className="bg-red-50 border border-red-200 rounded-xl p-4">
              <p className="text-sm font-medium text-red-800 mb-2">{result.errors.length} erreur(s)</p>
              <ul className="text-xs text-red-700 space-y-1">
                {result.errors.map((e, i) => (
                  <li key={i}>Ligne {e.row} : {e.error}</li>
                ))}
              </ul>
            </div>
          )}
          {result.created > 0 && (
            <Link href="/invoices" className="text-indigo-600 text-sm hover:underline">
              Voir les missions →
            </Link>
          )}
        </div>
      )}
    </div>
  )
}
