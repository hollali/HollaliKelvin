import { NextResponse } from 'next/server'
import {
  SITE_URL,
  getOrCreateAudienceId,
  getResend,
  sendConfirmEmail,
} from '@/lib/newsletter'
import { createConfirmToken } from '@/lib/newsletter-token'
import { getClientIp, rateLimit } from '@/lib/rate-limit'
import { reportError } from '@/lib/report-error'

const WINDOW_MS = 10 * 60 * 1000
const MAX_PER_WINDOW = 5

function isValidEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) && email.length <= 254
}

export async function POST(request: Request) {
  const limit = await rateLimit(
    `newsletter:${getClientIp(request)}`,
    MAX_PER_WINDOW,
    WINDOW_MS
  )
  if (!limit.success) {
    return NextResponse.json(
      { error: 'Too many requests — try again later.' },
      { status: 429 }
    )
  }

  try {
    const body = await request.json()
    const email = body?.email

    if (typeof email !== 'string' || !isValidEmail(email)) {
      return NextResponse.json({ error: 'A valid email is required' }, { status: 400 })
    }

    const resend = getResend()
    if (!resend) {
      return NextResponse.json({ success: true, demo: true })
    }

    const audienceId = await getOrCreateAudienceId(resend)
    if (!audienceId) {
      return NextResponse.json({ error: 'Failed to prepare audience' }, { status: 500 })
    }

    // If the address is already subscribed, do not send another confirmation.
    // The response is identical either way so the endpoint cannot be used to
    // check who is on the list.
    let alreadySubscribed = false
    try {
      const existing = await resend.contacts.get({ email, audienceId })
      alreadySubscribed =
        Boolean(existing.data?.id) && !existing.error && !existing.data?.unsubscribed
    } catch {
      alreadySubscribed = false
    }

    if (!alreadySubscribed) {
      const token = createConfirmToken(email)
      if (!token) {
        return NextResponse.json(
          { error: 'Newsletter confirmation is not configured' },
          { status: 500 }
        )
      }

      const confirmUrl = new URL(
        `/api/newsletter/confirm?token=${encodeURIComponent(token)}`,
        SITE_URL
      ).toString()

      const sent = await sendConfirmEmail(resend, email, confirmUrl)
      if (!sent) {
        return NextResponse.json(
          { error: 'Failed to send confirmation email' },
          { status: 500 }
        )
      }
    }

    return NextResponse.json({ success: true })
  } catch (err) {
    await reportError(err, { scope: 'newsletter-subscribe' })
    return NextResponse.json({ error: 'Failed to subscribe' }, { status: 500 })
  }
}
