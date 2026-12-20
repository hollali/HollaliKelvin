import { afterEach, describe, expect, test, vi } from 'vitest'
import { rateLimit } from './rate-limit'

describe('rateLimit (in-memory fallback)', () => {
  afterEach(() => {
    vi.unstubAllEnvs()
    vi.useRealTimers()
  })

  test('allows requests up to the limit and blocks the rest', async () => {
    vi.stubEnv('UPSTASH_REDIS_REST_URL', '')
    vi.stubEnv('UPSTASH_REDIS_REST_TOKEN', '')
    const key = `test:${Math.random()}`

    expect((await rateLimit(key, 2, 60_000)).success).toBe(true)
    expect((await rateLimit(key, 2, 60_000)).success).toBe(true)
    const blocked = await rateLimit(key, 2, 60_000)
    expect(blocked.success).toBe(false)
    expect(blocked.remaining).toBe(0)
  })

  test('resets after the window expires', async () => {
    vi.stubEnv('UPSTASH_REDIS_REST_URL', '')
    vi.stubEnv('UPSTASH_REDIS_REST_TOKEN', '')
    vi.useFakeTimers()
    const key = `test:${Math.random()}`

    expect((await rateLimit(key, 1, 1_000)).success).toBe(true)
    expect((await rateLimit(key, 1, 1_000)).success).toBe(false)

    vi.advanceTimersByTime(1_001)
    expect((await rateLimit(key, 1, 1_000)).success).toBe(true)
  })
})
