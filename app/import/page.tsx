'use client'
import { useState, useRef } from 'react'
import Link from 'next/link'

interface ImportResult {
  created: number
  errors: { row: number; error: string }[]
}

const COLUMNS = ['clientName','clientEmail','talentName','missionTitle','invoiceAmount','currency','billingDate','periodStart','periodEnd','invoiceStatus','internalNote']

export default function ImportPage() {
  const [file, setFile] = useState<File | null>(null)
  const [result, setResult] = useState<ImportResult | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [dragOver, setDragOver] = useState(false)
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

  function handleDrop(e: React.DragEvent) {
    e.preventDefault()
    setDragOver(false)
    const dropped = e.dataTransfer.files[0]
    if (dropped) setFile(dropped)
  }

  return (
    <div className="space-y-8 max-w-2xl">
      <div>
        <h1 className="font-display text-2xl font-bold text-slate-900">Import CSV / Excel</h1>
        <p className="text-slate-500 text-sm mt-0.5">Importez plusieurs missions en une seule fois</p>
      </div>

      {/* Schema reference */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
        <h2 className="font-display font-semibold text-slate-900 text-sm mb-4">Colonnes attendues</h2>
        <div className="flex flex-wrap gap-2">
          {COLUMNS.map((col) => (
            <span key={col} className={`px-2.5 py-1 rounded-lg text-xs font-mono font-medium ${
              ['invoiceStatus','internalNote'].includes(col)
                ? 'bg-slate-100 text-slate-500'
                : 'bg-blue-50 text-blue-700 border border-blue-100'
            }`}>
              {col}
            </span>
          ))}
        </div>
        <p className="text-xs text-slate-500 mt-3">
          Dates au format <span className="font-mono bg-slate-100 px-1.5 py-0.5 rounded">YYYY-MM-DD</span>.
          Les colonnes en grisé sont optionnelles.
        </p>
      </div>

      {/* Upload */}
      <form onSubmit={handleSubmit} className="space-y-4">
        <div
          onDragOver={(e) => { e.preventDefault(); setDragOver(true) }}
          onDragLeave={() => setDragOver(false)}
          onDrop={handleDrop}
          onClick={() => inputRef.current?.click()}
          className={`
            relative cursor-pointer rounded-2xl border-2 border-dashed transition-all p-10 text-center
            ${dragOver
              ? 'border-orange-400 bg-orange-50'
              : file
                ? 'border-emerald-300 bg-emerald-50'
                : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50'
            }
          `}
        >
          <input ref={inputRef} type="file" accept=".csv,.xlsx,.xls" className="sr-only"
            onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
          <div className="flex flex-col items-center gap-3">
            {file ? (
              <>
                <div className="w-12 h-12 rounded-2xl bg-emerald-100 flex items-center justify-center">
                  <svg width="22" height="22" viewBox="0 0 22 22" fill="none"><path d="M4 12l5 5L18 6" stroke="#059669" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"/></svg>
                </div>
                <div>
                  <p className="font-medium text-emerald-700 text-sm">{file.name}</p>
                  <p className="text-emerald-600 text-xs mt-0.5">{(file.size / 1024).toFixed(1)} Ko</p>
                </div>
                <button type="button" onClick={(e) => { e.stopPropagation(); setFile(null) }}
                  className="text-xs text-slate-500 hover:text-red-500 transition-colors underline">
                  Retirer
                </button>
              </>
            ) : (
              <>
                <div className="w-12 h-12 rounded-2xl bg-slate-100 flex items-center justify-center">
                  <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
                    <path d="M11 14V4M7 8l4-4 4 4" stroke="#64748B" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
                    <path d="M4 16v1.5A1.5 1.5 0 005.5 19h11a1.5 1.5 0 001.5-1.5V16" stroke="#94A3B8" strokeWidth="1.8" strokeLinecap="round"/>
                  </svg>
                </div>
                <div>
                  <p className="font-medium text-slate-700 text-sm">Glissez votre fichier ici</p>
                  <p className="text-slate-400 text-xs mt-0.5">ou cliquez pour parcourir — CSV, XLS, XLSX</p>
                </div>
              </>
            )}
          </div>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-100 rounded-xl px-4 py-3 text-sm text-red-600">
            {error}
          </div>
        )}

        <button type="submit" disabled={loading || !file}
          className="inline-flex items-center gap-2 bg-slate-900 text-white px-5 py-2.5 rounded-xl text-sm font-medium hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors shadow-sm">
          {loading ? (
            <><div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin"/>Import en cours…</>
          ) : (
            <>
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M7 10V3M4 6l3-3 3 3" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/><path d="M2 11h10" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/></svg>
              Importer
            </>
          )}
        </button>
      </form>

      {/* Result */}
      {result && (
        <div className="space-y-3">
          <div className={`rounded-2xl p-5 border flex items-center gap-4 ${result.created > 0 ? 'bg-emerald-50 border-emerald-100' : 'bg-slate-50 border-slate-200'}`}>
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${result.created > 0 ? 'bg-emerald-100' : 'bg-slate-200'}`}>
              {result.created > 0
                ? <svg width="18" height="18" viewBox="0 0 18 18" fill="none"><path d="M3 9.5l4 4L15 5" stroke="#059669" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
                : <svg width="18" height="18" viewBox="0 0 18 18" fill="none"><path d="M9 5v5M9 13h.01" stroke="#94A3B8" strokeWidth="2" strokeLinecap="round"/></svg>
              }
            </div>
            <div>
              <p className={`font-semibold text-sm ${result.created > 0 ? 'text-emerald-800' : 'text-slate-600'}`}>
                {result.created} mission{result.created !== 1 ? 's' : ''} importée{result.created !== 1 ? 's' : ''}
              </p>
              {result.created > 0 && (
                <Link href="/invoices" className="text-orange-500 text-xs font-medium hover:text-orange-600 transition-colors mt-0.5 inline-block">
                  Voir les missions →
                </Link>
              )}
            </div>
          </div>

          {result.errors.length > 0 && (
            <div className="bg-red-50 border border-red-100 rounded-2xl p-5">
              <p className="font-semibold text-sm text-red-700 mb-3">{result.errors.length} erreur{result.errors.length !== 1 ? 's' : ''}</p>
              <ul className="space-y-1.5">
                {result.errors.map((e, i) => (
                  <li key={i} className="text-xs text-red-600 flex items-start gap-2">
                    <span className="font-mono bg-red-100 px-1.5 py-0.5 rounded text-red-500 shrink-0">L.{e.row}</span>
                    {e.error}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
