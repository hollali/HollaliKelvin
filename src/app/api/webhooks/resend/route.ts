import { NextResponse } from 'next/server'
import { getOrCreateAudienceId, getResend } from '@/lib/newsletter'
import { reportError } from '@/lib/report-error'
import { verifySvixSignature } from '@/lib/svix'

type ResendEvent = {
  type?: string
  data?: {
    to?: string[]
    email_id?: string
    subject?: string
    bounce?: { message?: string; subType?: string; type?: string }
  }
}

function isHardBounce(event: ResendEvent) {
  const bounce = event.data?.bounce
  if (!bounce) return true
  const label = `${bounce.type ?? ''} ${bounce.subType ?? ''}`
  return /permanent|hard/i.test(label)
}

export async function POST(request: Request) {
  const secret = process.env.RESEND_WEBHOOK_SECRET
  if (!secret) {
    return NextResponse.json({ error: 'Webhook secret is not configured' }, { status: 500 })
  }

  const rawBody = await request.text()
  const valid = verifySvixSignature(
    rawBody,
    {
      id: request.headers.get('svix-id'),
      timestamp: request.headers.get('svix-timestamp'),
      signature: request.headers.get('svix-signature'),
    },
    secret
  )

  if (!valid) {
    return NextResponse.json({ error: 'Invalid signature' }, { status: 401 })
  }

  let event: ResendEvent
  try {
    event = JSON.parse(rawBody) as ResendEvent
  } catch {
    return NextResponse.json({ error: 'Invalid payload' }, { status: 400 })
  }

  const isComplaint = event.type === 'email.complained'
  const isBounce = event.type === 'email.bounced'
  if (!isComplaint && !isBounce) {
    return NextResponse.json({ received: true })
  }
  if (isBounce && !isHardBounce(event)) {
    // Transient bounce: keep the contact, just record it.
    await reportError(new Error('Transient email bounce'), {
      scope: 'resend-webhook',
      emailId: event.data?.email_id,
      bounce: event.data?.bounce,
    })
    return NextResponse.json({ received: true })
  }

  const emails = event.data?.to ?? []
  const resend = getResend()

  if (resend && emails.length) {
    const audienceId = await getOrCreateAudienceId(resend)
    if (audienceId) {
      for (const email of emails) {
        const updated = await resend.contacts.update({
          email,
          audienceId,
          unsubscribed: true,
        })
        if (updated.error) {
          await reportError(new Error(updated.error.message), {
            scope: 'resend-webhook-unsubscribe',
            email,
            resendError: updated.error,
          })
        }
      }
    }
  }

  return NextResponse.json({ received: true })
}
