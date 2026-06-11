import nodemailer from 'nodemailer'

export function createTransporter() {
  const user = process.env.SMTP_USER
  const pass = process.env.SMTP_PASS
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT ?? 587),
    secure: Number(process.env.SMTP_PORT) === 465,
    auth: user && pass ? { user, pass } : undefined,
  })
}

function buildHtml(params: {
  missionTitle: string
  clientName: string
  talentName: string
  invoiceAmount: number | null
  currency: string
  billingDate: string
  periodStart: string
  periodEnd: string
}) {
  const fmtAmount = params.invoiceAmount === null
    ? '—'
    : params.invoiceAmount.toLocaleString('fr-FR', {
        style: 'currency',
        currency: params.currency,
        minimumFractionDigits: 2,
      })

  const row = (label: string, value: string) => `
    <tr>
      <td style="padding:10px 16px;font-size:13px;color:#64748b;font-weight:500;width:42%;border-bottom:1px solid #f1f5f9;white-space:nowrap;">${label}</td>
      <td style="padding:10px 16px;font-size:13px;color:#0f172a;font-weight:600;border-bottom:1px solid #f1f5f9;">${value}</td>
    </tr>`

  return `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>Rappel facturation</title>
</head>
<body style="margin:0;padding:0;background-color:#f1f5f9;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f1f5f9;padding:40px 16px;">
    <tr>
      <td align="center">
        <table width="560" cellpadding="0" cellspacing="0" style="max-width:560px;width:100%;">

          <!-- Logo header -->
          <tr>
            <td align="center" style="padding-bottom:24px;">
              <img
                src="https://olona-talents.com/images/logo-olona-talents-black.png"
                alt="Olona Talents"
                height="40"
                style="display:block;height:40px;width:auto;"
              />
            </td>
          </tr>

          <!-- Card -->
          <tr>
            <td style="background:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 1px 3px rgba(0,0,0,0.08),0 4px 16px rgba(0,0,0,0.04);">

              <!-- Orange top bar -->
              <table width="100%" cellpadding="0" cellspacing="0">
                <tr>
                  <td style="background:linear-gradient(135deg,#f97316,#ea580c);padding:28px 32px;">
                    <p style="margin:0 0 6px;font-size:11px;font-weight:700;letter-spacing:0.1em;text-transform:uppercase;color:rgba(255,255,255,0.75);">Rappel de facturation</p>
                    <h1 style="margin:0;font-size:20px;font-weight:700;color:#ffffff;line-height:1.3;">${params.missionTitle}</h1>
                    <p style="margin:6px 0 0;font-size:14px;color:rgba(255,255,255,0.85);">${params.clientName}</p>
                  </td>
                </tr>
              </table>

              <!-- Body -->
              <table width="100%" cellpadding="0" cellspacing="0" style="padding:24px 32px 8px;">
                <tr>
                  <td>
                    <p style="margin:0 0 20px;font-size:14px;color:#475569;line-height:1.6;">
                      Bonjour,<br><br>
                      Une mission est en attente de facturation. Merci de procéder à l'envoi de la facture dès que possible.
                    </p>
                  </td>
                </tr>
              </table>

              <!-- Details table -->
              <table width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 24px;">
                <tr>
                  <td style="padding:0 32px;">
                    <table width="100%" cellpadding="0" cellspacing="0" style="background:#f8fafc;border-radius:10px;overflow:hidden;border:1px solid #e2e8f0;">
                      ${row('Mission', params.missionTitle)}
                      ${row('Client', params.clientName)}
                      ${row('Talent', params.talentName)}
                      ${row('Montant HT', fmtAmount)}
                      ${row('Date de facturation', params.billingDate)}
                      <tr>
                        <td style="padding:10px 16px;font-size:13px;color:#64748b;font-weight:500;width:42%;white-space:nowrap;">Période</td>
                        <td style="padding:10px 16px;font-size:13px;color:#0f172a;font-weight:600;">${params.periodStart} – ${params.periodEnd}</td>
                      </tr>
                    </table>
                  </td>
                </tr>
              </table>

              <!-- CTA -->
              <table width="100%" cellpadding="0" cellspacing="0">
                <tr>
                  <td style="padding:0 32px 32px;" align="center">
                    <a href="#"
                      style="display:inline-block;background:#0f172a;color:#ffffff;text-decoration:none;font-size:13px;font-weight:600;padding:12px 28px;border-radius:8px;letter-spacing:0.02em;">
                      Accéder à l'application
                    </a>
                  </td>
                </tr>
              </table>

            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="padding:24px 0 8px;" align="center">
              <p style="margin:0;font-size:11px;color:#94a3b8;line-height:1.6;">
                Ce message est envoyé automatiquement par <strong style="color:#64748b;">RH Facturation · Olona Talents</strong><br>
                Merci de ne pas répondre à cet email.
              </p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>`
}

export async function sendReminderEmail(params: {
  to: string
  missionTitle: string
  clientName: string
  talentName: string
  invoiceAmount: number | null
  currency: string
  billingDate: Date
  periodStart: Date
  periodEnd: Date
}) {
  const transporter = createTransporter()
  const fmt = (d: Date) => new Date(d).toLocaleDateString('fr-FR')

  const fmtStr = {
    billingDate: fmt(params.billingDate),
    periodStart: fmt(params.periodStart),
    periodEnd:   fmt(params.periodEnd),
  }

  const subject = `Rappel facturation — ${params.missionTitle} (${params.clientName})`

  const text = `Rappel facturation — ${params.missionTitle}

Bonjour,

Une mission est en attente de facturation.

Mission     : ${params.missionTitle}
Client      : ${params.clientName}
Talent      : ${params.talentName}
Montant     : ${params.invoiceAmount === null ? '—' : `${params.invoiceAmount.toFixed(2)} ${params.currency}`}
Facturation : ${fmtStr.billingDate}
Période     : ${fmtStr.periodStart} – ${fmtStr.periodEnd}

Merci de procéder à l'envoi de la facture dès que possible.

— RH Facturation · Olona Talents (message automatique)`

  const html = buildHtml({ ...params, ...fmtStr })

  await transporter.sendMail({
    from: process.env.SMTP_FROM,
    to: params.to,
    subject,
    text,
    html,
  })

  return { subject, text }
}
