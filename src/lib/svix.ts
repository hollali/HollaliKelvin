import { createHmac, timingSafeEqual } from 'node:crypto'

export type SvixHeaders = {
  id: string | null
  timestamp: string | null
  signature: string | null
}

const TOLERANCE_MS = 5 * 60 * 1000

/**
 * Verifies a Svix-signed webhook (Resend uses Svix).
 * https://docs.svix.com/receiving/verifying-payloads/how-manual
 */
export function verifySvixSignature(
  rawBody: string,
  headers: SvixHeaders,
  secret: string
): boolean {
  const { id, timestamp, signature } = headers
  if (!id || !timestamp || !signature) return false

  const timestampMs = Number(timestamp) * 1000
  if (!Number.isFinite(timestampMs)) return false
  if (Math.abs(Date.now() - timestampMs) > TOLERANCE_MS) return false

  const secretBytes = Buffer.from(secret.replace(/^whsec_/, ''), 'base64')
  const expected = Buffer.from(
    createHmac('sha256', secretBytes).update(`${id}.${timestamp}.${rawBody}`).digest('base64')
  )

  return signature.split(' ').some((entry) => {
    const [version, value] = entry.split(',')
    if (version !== 'v1' || !value) return false
    const received = Buffer.from(value)
    return received.length === expected.length && timingSafeEqual(received, expected)
  })
}
