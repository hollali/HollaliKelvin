type Bucket = { count: number; resetAt: number }

export type RateLimitResult = {
  success: boolean
  remaining: number
  resetAt: number
}

// In-memory fallback for local dev / single-instance deploys. On serverless,
// set UPSTASH_REDIS_REST_URL + UPSTASH_REDIS_REST_TOKEN for a shared counter.
const buckets = new Map<string, Bucket>()
const MAX_BUCKETS = 10_000

export function getClientIp(request: Request): string {
  const forwarded = request.headers.get('x-forwarded-for')
  if (forwarded) return forwarded.split(',')[0].trim()
  return request.headers.get('x-real-ip') || 'unknown'
}

function memoryLimit(key: string, limit: number, windowMs: number): RateLimitResult {
  const now = Date.now()
  let bucket = buckets.get(key)

  if (!bucket || bucket.resetAt <= now) {
    bucket = { count: 0, resetAt: now + windowMs }
    buckets.set(key, bucket)
  }

  bucket.count += 1

  // Opportunistic cleanup so the map cannot grow without bound.
  if (buckets.size > MAX_BUCKETS) {
    for (const [bucketKey, entry] of buckets) {
      if (entry.resetAt <= now) buckets.delete(bucketKey)
    }
  }

  return {
    success: bucket.count <= limit,
    remaining: Math.max(0, limit - bucket.count),
    resetAt: bucket.resetAt,
  }
}

async function redisLimit(
  key: string,
  limit: number,
  windowMs: number
): Promise<RateLimitResult | null> {
  const url = process.env.UPSTASH_REDIS_REST_URL
  const token = process.env.UPSTASH_REDIS_REST_TOKEN
  if (!url || !token) return null

  try {
    const response = await fetch(`${url.replace(/\/$/, '')}/pipeline`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify([
        ['INCR', key],
        ['PEXPIRE', key, windowMs, 'NX'],
        ['PTTL', key],
      ]),
      cache: 'no-store',
    })
    if (!response.ok) return null

    const results = (await response.json()) as Array<{ result?: number; error?: string }>
    if (results.some((result) => result.error)) return null

    const count = Number(results[0]?.result ?? 0)
    const ttl = Number(results[2]?.result ?? windowMs)

    return {
      success: count <= limit,
      remaining: Math.max(0, limit - count),
      resetAt: Date.now() + (ttl > 0 ? ttl : windowMs),
    }
  } catch {
    return null
  }
}

export async function rateLimit(
  key: string,
  limit: number,
  windowMs: number
): Promise<RateLimitResult> {
  const shared = await redisLimit(key, limit, windowMs)
  return shared ?? memoryLimit(key, limit, windowMs)
}
