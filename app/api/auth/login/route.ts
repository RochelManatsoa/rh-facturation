import { NextRequest } from 'next/server'
import { authenticate, signSession, setSessionCookie } from '@/lib/auth'

export async function POST(req: NextRequest) {
  let body: { email?: string; password?: string }
  try {
    body = await req.json()
  } catch {
    return Response.json({ error: 'Requête invalide' }, { status: 400 })
  }

  const email = (body.email ?? '').trim()
  const password = body.password ?? ''
  if (!email || !password) {
    return Response.json({ error: 'Email et mot de passe requis' }, { status: 400 })
  }

  const session = await authenticate(email, password)
  if (!session) {
    return Response.json({ error: 'Identifiants invalides' }, { status: 401 })
  }

  const token = await signSession(session)
  await setSessionCookie(token)

  return Response.json({ email: session.email, name: session.name })
}
