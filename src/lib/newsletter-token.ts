import { createHmac, timingSafeEqual } from 'node:crypto'

const PURPOSE = 'newsletter-confirm'
const DEFAULT_TTL_MS = 24 * 60 * 60 * 1000

export type TokenError = 'invalid' | 'expired' | 'not-configured'

type Payload = {
  email: string
  exp: number
  purpose: typeof PURPOSE
}

function getSecret(): string | null {
  const secret =
    process.env.NEWSLETTER_CONFIRM_SECRET || process.env.SANITY_REVALIDATE_SECRET

  if (secret) return secret

  // Keep local dev usable without extra setup, but never sign with a
  // well-known secret in production.
  return process.env.NODE_ENV === 'production'
    ? null
    : 'dev-insecure-newsletter-confirm-secret'
}

function sign(value: string, secret: string): Buffer {
  return createHmac('sha256', secret).update(value).digest()
}

export function createConfirmToken(email: string, ttlMs = DEFAULT_TTL_MS): string | null {
  const secret = getSecret()
  if (!secret) return null

  const payload: Payload = {
    email: email.trim().toLowerCase(),
    exp: Date.now() + ttlMs,
    purpose: PURPOSE,
  }
  const encoded = Buffer.from(JSON.stringify(payload)).toString('base64url')
  const signature = sign(encoded, secret).toString('base64url')

  return `${encoded}.${signature}`
}

export function verifyConfirmToken(
  token: string
): { email: string } | { error: TokenError } {
  const secret = getSecret()
  if (!secret) return { error: 'not-configured' }

  const [encoded, signature] = token.split('.')
  if (!encoded || !signature) return { error: 'invalid' }

  const expected = sign(encoded, secret)
  let received: Buffer
  try {
    received = Buffer.from(signature, 'base64url')
  } catch {
    return { error: 'invalid' }
  }

  if (received.length !== expected.length || !timingSafeEqual(received, expected)) {
    return { error: 'invalid' }
  }

  let payload: Payload
  try {
    payload = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as Payload
  } catch {
    return { error: 'invalid' }
  }

  if (payload.purpose !== PURPOSE || typeof payload.email !== 'string') {
    return { error: 'invalid' }
  }
  if (typeof payload.exp !== 'number' || payload.exp < Date.now()) {
    return { error: 'expired' }
  }

  return { email: payload.email }
}
