import 'dotenv/config'
import { createTransporter } from '@/lib/email'

async function main() {
  const to = process.argv[2]
  if (!to) {
    console.error('Usage: npm run email:test -- destinataire@example.com')
    process.exit(1)
  }

  const transporter = createTransporter()

  console.log('Vérification de la connexion SMTP…')
  await transporter.verify()
  console.log('✓ Connexion SMTP OK')

  console.log(`Envoi d'un message de test à ${to}…`)
  const info = await transporter.sendMail({
    from: process.env.SMTP_FROM,
    to,
    subject: 'Test SMTP — RH Facturation',
    text: `Ceci est un message de test envoyé depuis le serveur o2switch.\nDate : ${new Date().toISOString()}`,
  })
  console.log('✓ Message envoyé. ID:', info.messageId)
  console.log('Response:', info.response)
}

main().catch((err) => {
  console.error('✗ Échec:', err)
  process.exit(1)
})
