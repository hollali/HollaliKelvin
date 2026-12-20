import { Resend } from 'resend'
import { ConfirmEmail, WelcomeEmail } from '@/emails/terminal-email'
import { renderEmail } from './email'
import { reportError } from './report-error'

export const AUDIENCE_NAME = 'Portfolio Subscribers'

export const NEWSLETTER_FROM =
  process.env.NEWSLETTER_FROM || 'Hollali Kelvin <onboarding@resend.dev>'

export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || 'https://hollali.dev'

export function confirmUrlFor(token: string): string {
  return new URL(
    `/api/newsletter/confirm?token=${encodeURIComponent(token)}`,
    SITE_URL
  ).toString()
}

export function getResend() {
  return process.env.RESEND_API_KEY ? new Resend(process.env.RESEND_API_KEY) : null
}

export async function getOrCreateAudienceId(resend: Resend): Promise<string | null> {
  let after: string | undefined

  // Walk every page so an existing audience is never missed once you have
  // more than one page of them.
  do {
    const list = await resend.audiences.list(
      after ? { limit: 100, after } : { limit: 100 }
    )
    const page = list.data
    const existing = page?.data?.find((audience) => audience.name === AUDIENCE_NAME)?.id
    if (existing) return existing
    after = page?.has_more ? page.data.at(-1)?.id : undefined
  } while (after)

  const created = await resend.audiences.create({ name: AUDIENCE_NAME })
  return created.data?.id ?? null
}

export async function sendWelcomeEmail(resend: Resend, email: string) {
  try {
    const { html, text } = await renderEmail(WelcomeEmail({ siteUrl: SITE_URL }))
    const result = await resend.emails.send({
      from: NEWSLETTER_FROM,
      to: email,
      subject: 'Subscribed — welcome aboard',
      html,
      text,
    })

    if (result.error) {
      await reportError(new Error(result.error.message), {
        scope: 'welcome-email',
        email,
        resendError: result.error,
      })
    }
  } catch (err) {
    // A failed welcome email should never block the subscription itself.
    await reportError(err, { scope: 'welcome-email', email })
  }
}

export async function sendConfirmEmail(resend: Resend, email: string, confirmUrl: string) {
  try {
    const { html, text } = await renderEmail(
      ConfirmEmail({ email, confirmUrl, siteUrl: SITE_URL })
    )
    const result = await resend.emails.send({
      from: NEWSLETTER_FROM,
      to: email,
      subject: 'Confirm your newsletter subscription',
      html,
      text,
    })

    if (result.error) {
      await reportError(new Error(result.error.message), {
        scope: 'confirm-email',
        email,
        resendError: result.error,
      })
      return false
    }
    return true
  } catch (err) {
    await reportError(err, { scope: 'confirm-email', email })
    return false
  }
}
