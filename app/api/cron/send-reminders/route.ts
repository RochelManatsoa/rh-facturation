import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { sendReminderEmail } from '@/lib/email'

export async function POST(req: NextRequest) {
  const auth = req.headers.get('authorization')
  if (!process.env.CRON_SECRET || auth !== `Bearer ${process.env.CRON_SECRET}`) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const rhEmail = process.env.RH_EMAIL
  if (!rhEmail) return Response.json({ error: 'RH_EMAIL not configured' }, { status: 500 })

  const today = new Date()
  today.setHours(0, 0, 0, 0)

  // Missions TO_INVOICE whose billingDate is today or in the past, not reminded in last 24h
  const missions = await prisma.mission.findMany({
    where: {
      invoiceStatus: 'TO_INVOICE',
      billingDate: { lte: new Date() },
      OR: [
        { lastReminderSentAt: null },
        { lastReminderSentAt: { lte: new Date(Date.now() - 24 * 60 * 60 * 1000) } },
      ],
    },
  })

  // Mark overdue missions as LATE
  const overdueIds = missions
    .filter((m) => m.billingDate < today)
    .map((m) => m.id)

  if (overdueIds.length > 0) {
    await prisma.mission.updateMany({
      where: { id: { in: overdueIds } },
      data: { invoiceStatus: 'LATE' },
    })
  }

  const sent: string[] = []
  const errors: { id: string; error: string }[] = []

  for (const mission of missions) {
    try {
      const { subject, text } = await sendReminderEmail({
        to: rhEmail,
        missionTitle: mission.missionTitle,
        clientName: mission.clientName,
        talentName: mission.talentName,
        invoiceAmount: mission.invoiceAmount,
        currency: mission.currency,
        billingDate: mission.billingDate,
        periodStart: mission.periodStart,
        periodEnd: mission.periodEnd,
      })

      await prisma.$transaction([
        prisma.reminder.create({
          data: { missionId: mission.id, sentTo: rhEmail, subject, body: text },
        }),
        prisma.mission.update({
          where: { id: mission.id },
          data: { lastReminderSentAt: new Date() },
        }),
      ])

      sent.push(mission.id)
    } catch (e) {
      errors.push({ id: mission.id, error: (e as Error).message })
    }
  }

  return Response.json({ sent: sent.length, errors })
}
