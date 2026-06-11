export const dynamic = 'force-dynamic'

import { prisma } from '@/lib/prisma'
import { notFound } from 'next/navigation'
import MissionForm from '@/components/MissionForm'

function toDateInput(d: Date) {
  return new Date(d).toISOString().slice(0, 10)
}

export default async function EditMissionPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const mission = await prisma.mission.findUnique({ where: { id } })
  if (!mission) notFound()

  const initial = {
    clientName: mission.clientName,
    clientEmail: mission.clientEmail,
    talentName: mission.talentName,
    missionTitle: mission.missionTitle,
    invoiceAmount: mission.invoiceAmount === null ? '' : String(mission.invoiceAmount),
    currency: mission.currency,
    billingDate: toDateInput(mission.billingDate),
    periodStart: toDateInput(mission.periodStart),
    periodEnd: toDateInput(mission.periodEnd),
    invoiceStatus: mission.invoiceStatus as 'TO_INVOICE' | 'INVOICED' | 'LATE' | 'CANCELLED',
    internalNote: mission.internalNote ?? '',
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-slate-900">Modifier la mission</h1>
        <p className="text-slate-500 text-sm mt-0.5">{mission.missionTitle} · {mission.clientName}</p>
      </div>
      <MissionForm initial={initial} missionId={id} />
    </div>
  )
}
