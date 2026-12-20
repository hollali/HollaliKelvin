import { afterEach, describe, expect, test, vi } from 'vitest'

describe('confirmUrlFor', () => {
  afterEach(() => {
    vi.unstubAllEnvs()
    vi.resetModules()
  })

  test('points at the public site, not the request origin', async () => {
    vi.stubEnv('NEXT_PUBLIC_SITE_URL', 'https://hollali.dev')
    const { confirmUrlFor } = await import('./newsletter')

    const url = confirmUrlFor('abc.def')
    expect(url).toBe('https://hollali.dev/api/newsletter/confirm?token=abc.def')
    expect(url).not.toContain('localhost')
  })

  test('url-encodes the token', async () => {
    vi.stubEnv('NEXT_PUBLIC_SITE_URL', 'https://hollali.dev')
    const { confirmUrlFor } = await import('./newsletter')

    expect(confirmUrlFor('a+b/c=')).toContain(encodeURIComponent('a+b/c='))
  })
})
