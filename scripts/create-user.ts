import 'dotenv/config'
import { readFileSync, existsSync } from 'fs'
import { resolve } from 'path'
import bcrypt from 'bcryptjs'
import { PrismaClient } from '../app/generated/prisma/client'

function loadEnvLocal() {
  const path = resolve(process.cwd(), '.env.local')
  if (!existsSync(path)) return
  for (const line of readFileSync(path, 'utf-8').split('\n')) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/)
    if (!m) continue
    const [, key, rawValue] = m
    if (process.env[key]) continue
    process.env[key] = rawValue.replace(/^["']|["']$/g, '')
  }
}

loadEnvLocal()

async function main() {
  const [, , email, password, ...nameParts] = process.argv
  const name = nameParts.join(' ')

  if (!email || !password || !name) {
    console.error('Usage: npm run user:create -- <email> <password> <nom complet>')
    process.exit(1)
  }

  const prisma = new PrismaClient()
  try {
    const passwordHash = await bcrypt.hash(password, 10)
    const user = await prisma.user.upsert({
      where: { email: email.toLowerCase().trim() },
      update: { passwordHash, name },
      create: { email: email.toLowerCase().trim(), passwordHash, name },
    })
    console.log(`✓ Utilisateur ${user.email} (${user.name}) prêt.`)
  } finally {
    await prisma.$disconnect()
  }
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
