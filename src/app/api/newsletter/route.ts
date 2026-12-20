import { NextResponse } from 'next/server'
import { getOrCreateAudienceId, getResend, sendWelcomeEmail } from '@/lib/newsletter'

function isValidEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) && email.length <= 254
}

export async function POST(request: Request) {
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

    let alreadySubscribed = false
    try {
      const existing = await resend.contacts.get({ email, audienceId })
      alreadySubscribed = Boolean(existing.data?.id) && !existing.error

      if (alreadySubscribed && existing.data?.unsubscribed) {
        const updated = await resend.contacts.update({ email, audienceId, unsubscribed: false })
        if (updated.error) {
          return NextResponse.json({ error: 'Failed to resubscribe' }, { status: 500 })
        }
      }
    } catch {
      // Contact not found means it is a new subscriber.
      alreadySubscribed = false
    }

    if (!alreadySubscribed) {
      const created = await resend.contacts.create({ email, segments: [{ id: audienceId }] })
      if (created.error) {
        return NextResponse.json({ error: 'Failed to subscribe' }, { status: 500 })
      }
      await sendWelcomeEmail(resend, email)
    }

    return NextResponse.json({ success: true })
  } catch {
    return NextResponse.json({ error: 'Failed to subscribe' }, { status: 500 })
  }
}
