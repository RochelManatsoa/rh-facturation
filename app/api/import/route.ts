import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import Papa from 'papaparse'
import * as XLSX from 'xlsx'

interface RawRow {
  clientName?: string
  clientEmail?: string
  talentName?: string
  missionTitle?: string
  invoiceAmount?: string | number
  currency?: string
  billingDate?: string
  periodStart?: string
  periodEnd?: string
  invoiceStatus?: string
  internalNote?: string
}

function parseDate(v: string | undefined): Date {
  if (!v) throw new Error('Missing date')
  // Excel serial number
  if (/^\d{4,5}$/.test(String(v))) {
    return XLSX.SSF.parse_date_code(Number(v)) as unknown as Date
  }
  const d = new Date(v)
  if (isNaN(d.getTime())) throw new Error(`Invalid date: ${v}`)
  return d
}

function parseAmount(v: string | number | undefined): number | null {
  if (v === null || v === undefined) return null
  const raw = String(v).trim()
  if (raw === '') return null
  const n = parseFloat(raw)
  return Number.isFinite(n) ? n : null
}

function toMissionData(row: RawRow) {
  return {
    clientName: String(row.clientName ?? '').trim(),
    clientEmail: String(row.clientEmail ?? '').trim(),
    talentName: String(row.talentName ?? '').trim(),
    missionTitle: String(row.missionTitle ?? '').trim(),
    invoiceAmount: parseAmount(row.invoiceAmount),
    currency: String(row.currency ?? 'EUR').trim(),
    billingDate: parseDate(row.billingDate),
    periodStart: parseDate(row.periodStart),
    periodEnd: parseDate(row.periodEnd),
    invoiceStatus: (['TO_INVOICE', 'INVOICED', 'LATE', 'CANCELLED'].includes(
      String(row.invoiceStatus)
    )
      ? row.invoiceStatus
      : 'TO_INVOICE') as 'TO_INVOICE' | 'INVOICED' | 'LATE' | 'CANCELLED',
    internalNote: row.internalNote ? String(row.internalNote).trim() : null,
  }
}

export async function POST(req: NextRequest) {
  const formData = await req.formData()
  const file = formData.get('file') as File | null
  if (!file) return Response.json({ error: 'No file' }, { status: 400 })

  const buffer = Buffer.from(await file.arrayBuffer())
  const name = file.name.toLowerCase()
  let rows: RawRow[] = []

  if (name.endsWith('.csv')) {
    const text = buffer.toString('utf-8')
    const result = Papa.parse<RawRow>(text, { header: true, skipEmptyLines: true })
    rows = result.data
  } else if (name.endsWith('.xlsx') || name.endsWith('.xls')) {
    const wb = XLSX.read(buffer, { type: 'buffer', cellDates: true })
    const ws = wb.Sheets[wb.SheetNames[0]]
    rows = XLSX.utils.sheet_to_json<RawRow>(ws)
  } else {
    return Response.json({ error: 'Unsupported file format' }, { status: 400 })
  }

  const created: string[] = []
  const errors: { row: number; error: string }[] = []

  for (let i = 0; i < rows.length; i++) {
    try {
      const data = toMissionData(rows[i])
      if (!data.clientName || !data.talentName || !data.missionTitle) {
        errors.push({ row: i + 2, error: 'Champs obligatoires manquants' })
        continue
      }
      const m = await prisma.mission.create({ data })
      created.push(m.id)
    } catch (e) {
      errors.push({ row: i + 2, error: (e as Error).message })
    }
  }

  return Response.json({ created: created.length, errors })
}
