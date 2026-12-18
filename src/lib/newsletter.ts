import { Resend } from 'resend'

export const AUDIENCE_NAME = 'Portfolio Subscribers'

export const NEWSLETTER_FROM =
  process.env.NEWSLETTER_FROM || 'Hollali Kelvin <onboarding@resend.dev>'

export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || 'https://hollali.dev'

export function getResend() {
  return process.env.RESEND_API_KEY ? new Resend(process.env.RESEND_API_KEY) : null
}

export async function getOrCreateAudienceId(resend: Resend): Promise<string | null> {
  const list = await resend.audiences.list()
  const existing = list.data?.data?.find((audience) => audience.name === AUDIENCE_NAME)?.id
  if (existing) return existing

  const created = await resend.audiences.create({ name: AUDIENCE_NAME })
  return created.data?.id ?? null
}

export function escapeHtml(value: string) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
}

export async function sendWelcomeEmail(resend: Resend, email: string) {
  try {
    const result = await resend.emails.send({
      from: NEWSLETTER_FROM,
      to: email,
      subject: 'Subscribed — welcome aboard',
      text: [
        '$ ./subscribe --newsletter',
        '',
        '> subscribed — welcome aboard!',
        '',
        "Thanks for subscribing to Hollali Kelvin's newsletter. You'll get occasional updates on projects, blog posts, and tech insights.",
        '',
        `# one email per month · unsubscribe anytime · ${SITE_URL}`,
      ].join('\n'),
      html: `
        <div style="font-family: ui-monospace, SFMono-Regular, Menlo, monospace; background: #0b0b0f; color: #e6e6e6; padding: 32px; border-radius: 12px;">
          <p style="color: #22c55e; margin: 0 0 16px;">$ ./subscribe --newsletter</p>
          <p style="margin: 0 0 16px;">&gt; subscribed — welcome aboard!</p>
          <p style="margin: 0 0 16px; line-height: 1.6;">
            Thanks for subscribing to Hollali Kelvin's newsletter. You'll get occasional updates on
            projects, blog posts, and tech insights.
          </p>
          <p style="font-size: 12px; color: #8b8b8b; margin: 24px 0 0;">
            # one email per month · unsubscribe anytime ·
            <a href="${SITE_URL}" style="color: #22c55e;">${SITE_URL}</a>
          </p>
        </div>
      `.trim(),
    })

    if (result.error) {
      console.error('Welcome email failed:', result.error)
    }
  } catch (err) {
    // A failed welcome email should never block the subscription itself.
    console.error('Welcome email failed:', err)
  }
}
