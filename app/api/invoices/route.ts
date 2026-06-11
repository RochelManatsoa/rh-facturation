import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { InvoiceStatus } from '@/app/generated/prisma/client'

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl
  const search = searchParams.get('search') ?? ''
  const status = searchParams.get('status') as InvoiceStatus | null

  const missions = await prisma.mission.findMany({
    where: {
      AND: [
        status ? { invoiceStatus: status } : {},
        search
          ? {
              OR: [
                { clientName: { contains: search } },
                { talentName: { contains: search } },
                { missionTitle: { contains: search } },
              ],
            }
          : {},
      ],
    },
    orderBy: { billingDate: 'asc' },
  })
  return Response.json(missions)
}

function parseAmount(v: unknown): number | null {
  if (v === null || v === undefined || v === '') return null
  const n = typeof v === 'number' ? v : parseFloat(String(v))
  return Number.isFinite(n) ? n : null
}

export async function POST(req: NextRequest) {
  const body = await req.json()
  const mission = await prisma.mission.create({
    data: {
      clientName: body.clientName,
      clientEmail: body.clientEmail,
      talentName: body.talentName,
      missionTitle: body.missionTitle,
      invoiceAmount: parseAmount(body.invoiceAmount),
      currency: body.currency ?? 'EUR',
      billingDate: new Date(body.billingDate),
      periodStart: new Date(body.periodStart),
      periodEnd: new Date(body.periodEnd),
      invoiceStatus: body.invoiceStatus ?? 'TO_INVOICE',
      internalNote: body.internalNote ?? null,
    },
  })
  return Response.json(mission, { status: 201 })
}
