import { getOrCreateAudienceId, getResend, sendWelcomeEmail, SITE_URL } from '@/lib/newsletter'
import { verifyConfirmToken } from '@/lib/newsletter-token'
import { getClientIp, rateLimit } from '@/lib/rate-limit'
import { reportError } from '@/lib/report-error'

const WINDOW_MS = 10 * 60 * 1000
const MAX_PER_WINDOW = 10

function page(title: string, message: string, ok = true) {
  const accent = ok ? '#22c55e' : '#ef4444'
  const html = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${title} · Hollali Kelvin</title>
  </head>
  <body style="margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;background:#050507;color:#e6e6e6;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;padding:24px;">
    <main style="max-width:480px;width:100%;background:#0b0b0f;border:1px solid #1f1f26;border-radius:12px;padding:32px;">
      <p style="color:${accent};font-size:13px;margin:0 0 16px;">$ ./subscribe --newsletter --confirm</p>
      <h1 style="font-size:20px;margin:0 0 12px;">${title}</h1>
      <p style="color:#c9c9c9;font-size:14px;line-height:1.6;margin:0 0 24px;">${message}</p>
      <a href="${SITE_URL}" style="color:#22c55e;font-size:13px;text-decoration:none;">[← back to hollali.dev]</a>
    </main>
  </body>
</html>`

  return new Response(html, {
    status: ok ? 200 : 400,
    headers: { 'Content-Type': 'text/html; charset=utf-8' },
  })
}

export async function GET(request: Request) {
  const limit = await rateLimit(
    `newsletter-confirm:${getClientIp(request)}`,
    MAX_PER_WINDOW,
    WINDOW_MS
  )
  if (!limit.success) {
    return page('Slow down', 'Too many confirmation attempts. Try again in a few minutes.', false)
  }

  const token = new URL(request.url).searchParams.get('token')
  if (!token) {
    return page('Missing token', 'This confirmation link is incomplete.', false)
  }

  const result = verifyConfirmToken(token)
  if ('error' in result) {
    if (result.error === 'expired') {
      return page(
        'Link expired',
        'This confirmation link has expired. Subscribe again to get a fresh one.',
        false
      )
    }
    if (result.error === 'not-configured') {
      return page(
        'Not configured',
        'Newsletter confirmation is not configured on this deployment.',
        false
      )
    }
    return page('Invalid link', 'This confirmation link is not valid.', false)
  }

  const resend = getResend()
  if (!resend) {
    return page('Subscribed', 'Demo mode: no Resend key is configured, so nothing was sent.')
  }

  try {
    const audienceId = await getOrCreateAudienceId(resend)
    if (!audienceId) throw new Error('Failed to prepare audience')

    const existing = await resend.contacts.get({ email: result.email, audienceId })
    const isSubscribed =
      Boolean(existing.data?.id) && !existing.error && !existing.data?.unsubscribed

    if (!isSubscribed) {
      if (existing.data?.id) {
        const updated = await resend.contacts.update({
          email: result.email,
          audienceId,
          unsubscribed: false,
        })
        if (updated.error) throw new Error(updated.error.message)
      } else {
        const created = await resend.contacts.create({
          email: result.email,
          segments: [{ id: audienceId }],
        })
        if (created.error) throw new Error(created.error.message)
      }

      await sendWelcomeEmail(resend, result.email)
    }

    return page(
      'Subscribed',
      isSubscribed
        ? 'You are already on the list. Nothing else to do.'
        : 'You are on the list — welcome aboard! A welcome email is on its way.'
    )
  } catch (err) {
    await reportError(err, { scope: 'newsletter-confirm', email: result.email })
    return page('Something went wrong', 'Could not confirm your subscription. Please try again.', false)
  }
}
