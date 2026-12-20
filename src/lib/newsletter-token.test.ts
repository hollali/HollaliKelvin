import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import { createConfirmToken, verifyConfirmToken } from './newsletter-token'

const SECRET = 'unit-test-secret'

describe('newsletter confirm tokens', () => {
  beforeEach(() => {
    vi.stubEnv('NEWSLETTER_CONFIRM_SECRET', SECRET)
    vi.stubEnv('SANITY_REVALIDATE_SECRET', '')
  })

  afterEach(() => {
    vi.unstubAllEnvs()
  })

  test('round-trips a valid email (normalized to lowercase)', () => {
    const token = createConfirmToken('Someone@Example.COM')
    expect(token).toBeTruthy()
    expect(verifyConfirmToken(token as string)).toEqual({ email: 'someone@example.com' })
  })

  test('rejects a tampered payload', () => {
    const token = createConfirmToken('a@example.com') as string
    const [, signature] = token.split('.')
    const forgedPayload = Buffer.from(
      JSON.stringify({
        email: 'attacker@example.com',
        exp: Date.now() + 60_000,
        purpose: 'newsletter-confirm',
      })
    ).toString('base64url')

    expect(verifyConfirmToken(`${forgedPayload}.${signature}`)).toEqual({ error: 'invalid' })
  })

  test('rejects an expired token', () => {
    const token = createConfirmToken('a@example.com', -1_000) as string
    expect(verifyConfirmToken(token)).toEqual({ error: 'expired' })
  })

  test('rejects malformed tokens', () => {
    expect(verifyConfirmToken('nope')).toEqual({ error: 'invalid' })
    expect(verifyConfirmToken('a.b.c')).toEqual({ error: 'invalid' })
  })

  test('returns not-configured in production without a secret', () => {
    vi.stubEnv('NODE_ENV', 'production')
    vi.stubEnv('NEWSLETTER_CONFIRM_SECRET', '')
    vi.stubEnv('SANITY_REVALIDATE_SECRET', '')

    expect(createConfirmToken('a@example.com')).toBeNull()
    expect(verifyConfirmToken('a.b')).toEqual({ error: 'not-configured' })
  })
})
