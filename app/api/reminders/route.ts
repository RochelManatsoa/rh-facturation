import { prisma } from '@/lib/prisma'

export async function GET() {
  const reminders = await prisma.reminder.findMany({
    include: { mission: { select: { clientName: true, missionTitle: true, talentName: true } } },
    orderBy: { sentAt: 'desc' },
    take: 200,
  })
  return Response.json(reminders)
}
