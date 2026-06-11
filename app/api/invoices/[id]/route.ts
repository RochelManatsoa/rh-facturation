import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'

function parseAmount(v: unknown): number | null {
  if (v === null || v === undefined || v === '') return null
  const n = typeof v === 'number' ? v : parseFloat(String(v))
  return Number.isFinite(n) ? n : null
}

export async function GET(_req: NextRequest, ctx: RouteContext<'/api/invoices/[id]'>) {
  const { id } = await ctx.params
  const mission = await prisma.mission.findUnique({ where: { id } })
  if (!mission) return Response.json({ error: 'Not found' }, { status: 404 })
  return Response.json(mission)
}

export async function PUT(req: NextRequest, ctx: RouteContext<'/api/invoices/[id]'>) {
  const { id } = await ctx.params
  const body = await req.json()
  const mission = await prisma.mission.update({
    where: { id },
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
      invoiceStatus: body.invoiceStatus,
      internalNote: body.internalNote ?? null,
    },
  })
  return Response.json(mission)
}

export async function DELETE(_req: NextRequest, ctx: RouteContext<'/api/invoices/[id]'>) {
  const { id } = await ctx.params
  await prisma.mission.delete({ where: { id } })
  return new Response(null, { status: 204 })
}
