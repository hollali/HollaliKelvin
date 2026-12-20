import { createHmac } from 'node:crypto'
import { describe, expect, test } from 'vitest'
import { verifySvixSignature } from './svix'

const SECRET_KEY = 'unit-test-svix-secret'
const SECRET = `whsec_${Buffer.from(SECRET_KEY).toString('base64')}`

function sign(body: string, id = 'msg_1', timestamp = Math.floor(Date.now() / 1000)) {
  const signature = createHmac('sha256', Buffer.from(SECRET_KEY))
    .update(`${id}.${timestamp}.${body}`)
    .digest('base64')
  return {
    id,
    timestamp: String(timestamp),
    signature: `v1,${signature}`,
  }
}

describe('svix signature verification', () => {
  const body = JSON.stringify({ type: 'email.bounced' })

  test('accepts a valid signature', () => {
    expect(verifySvixSignature(body, sign(body), SECRET)).toBe(true)
  })

  test('rejects a tampered body', () => {
    expect(verifySvixSignature(`${body} `, sign(body), SECRET)).toBe(false)
  })

  test('rejects a stale timestamp', () => {
    const stale = Math.floor(Date.now() / 1000) - 10 * 60
    expect(verifySvixSignature(body, sign(body, 'msg_1', stale), SECRET)).toBe(false)
  })

  test('rejects missing headers', () => {
    expect(
      verifySvixSignature(body, { id: null, timestamp: null, signature: null }, SECRET)
    ).toBe(false)
  })

  test('accepts when one of several signatures matches', () => {
    const valid = sign(body)
    const headers = { ...valid, signature: `v1,AAAA ${valid.signature}` }
    expect(verifySvixSignature(body, headers, SECRET)).toBe(true)
  })
})
