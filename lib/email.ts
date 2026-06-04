import nodemailer from 'nodemailer'

export function createTransporter() {
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT ?? 587),
    secure: Number(process.env.SMTP_PORT) === 465,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  })
}

export async function sendReminderEmail(params: {
  to: string
  missionTitle: string
  clientName: string
  talentName: string
  invoiceAmount: number
  currency: string
  billingDate: Date
  periodStart: Date
  periodEnd: Date
}) {
  const transporter = createTransporter()
  const fmt = (d: Date) => new Date(d).toLocaleDateString('fr-FR')

  const subject = `Rappel facturation — ${params.missionTitle} (${params.clientName})`
  const text = `Bonjour,

Rappel : la mission suivante est en attente de facturation.

Mission     : ${params.missionTitle}
Client      : ${params.clientName}
Talent      : ${params.talentName}
Montant     : ${params.invoiceAmount.toFixed(2)} ${params.currency}
Date de facturation : ${fmt(params.billingDate)}
Période     : ${fmt(params.periodStart)} – ${fmt(params.periodEnd)}

Merci de procéder à l'envoi de la facture dès que possible.

— RH Facturation (message automatique)`

  await transporter.sendMail({
    from: process.env.SMTP_FROM,
    to: params.to,
    subject,
    text,
  })

  return { subject, text }
}
