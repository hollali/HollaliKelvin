import { timingSafeEqual } from 'node:crypto'
import { NextResponse } from 'next/server'
import { BlogEmail } from '@/emails/terminal-email'
import { renderEmail } from '@/lib/email'
import {
  AUDIENCE_NAME,
  NEWSLETTER_FROM,
  SITE_URL,
  getOrCreateAudienceId,
  getResend,
} from '@/lib/newsletter'
import { reportError } from '@/lib/report-error'
import { client } from '@/sanity/client'
import type { Resend } from 'resend'

type BlogPost = {
  title: string
  excerpt: string
  date?: string
  slug: string
}

const BROADCAST_PREFIX = 'Blog: '

function isAuthorized(request: Request) {
  const secret = process.env.SANITY_REVALIDATE_SECRET
  if (!secret) return false

  const provided = request.headers.get('x-webhook-secret') ?? ''
  const expected = Buffer.from(secret)
  const received = Buffer.from(provided)
  return received.length === expected.length && timingSafeEqual(received, expected)
}

function extractSlug(body: unknown): string | null {
  if (!body || typeof body !== 'object') return null
  const slug = (body as { slug?: unknown }).slug
  if (typeof slug === 'string') return slug
  if (slug && typeof slug === 'object' && 'current' in slug) {
    const current = (slug as { current?: unknown }).current
    if (typeof current === 'string') return current
  }
  return null
}

/**
 * Walk every page of broadcasts instead of only the first 100, so the
 * idempotency check keeps working as the list grows.
 */
async function hasSentBroadcast(resend: Resend, name: string): Promise<boolean> {
  let after: string | undefined

  do {
    const page = await resend.broadcasts.list(
      after ? { limit: 100, after } : { limit: 100 }
    )
    const data = page.data?.data ?? []
    const found = data.some(
      (broadcast) =>
        broadcast.name === name &&
        (broadcast.status === 'sent' || broadcast.status === 'queued')
    )
    if (found) return true
    after = page.data?.has_more ? data.at(-1)?.id : undefined
  } while (after)

  return false
}

export async function POST(request: Request) {
  if (!process.env.SANITY_REVALIDATE_SECRET) {
    return NextResponse.json({ error: 'Webhook secret is not configured' }, { status: 500 })
  }
  if (!isAuthorized(request)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Invalid request body' }, { status: 400 })
  }

  const slug = extractSlug(body)
  if (!slug) {
    return NextResponse.json({ error: 'Missing blog slug' }, { status: 400 })
  }

  // Bypass Sanity's CDN: a webhook fires right after publish, before the CDN
  // has the new document, which would 404 here and skip the email.
  const post = await client.withConfig({ useCdn: false }).fetch<BlogPost | null>(
    `*[_type == "blog" && slug.current == $slug][0] {
      title,
      excerpt,
      date,
      "slug": slug.current
    }`,
    { slug }
  )

  if (!post) {
    return NextResponse.json({ error: 'Blog post not found' }, { status: 404 })
  }

  const resend = getResend()
  const dryRun = new URL(request.url).searchParams.get('dryRun') === '1'

  // The broadcast name doubles as the idempotency key, so re-publishing a post
  // from Sanity never sends the same email twice.
  const broadcastName = `${BROADCAST_PREFIX}${post.slug}`
  const alreadySent = resend ? await hasSentBroadcast(resend, broadcastName) : false

  const url = `${SITE_URL}/blogs/${post.slug}`
  const { html, text } = await renderEmail(
    BlogEmail({
      title: post.title,
      excerpt: post.excerpt,
      slug: post.slug,
      url,
      siteUrl: SITE_URL,
    })
  )
  const subject = `New post: ${post.title}`

  if (dryRun) {
    return NextResponse.json({
      dryRun: true,
      audience: AUDIENCE_NAME,
      subject,
      alreadySent,
      html,
      text,
    })
  }

  if (alreadySent) {
    return NextResponse.json({ skipped: true, reason: 'Already sent for this post' })
  }

  if (!resend) {
    return NextResponse.json({ success: true, demo: true })
  }

  const audienceId = await getOrCreateAudienceId(resend)
  if (!audienceId) {
    return NextResponse.json({ error: 'Failed to prepare audience' }, { status: 500 })
  }

  const result = await resend.broadcasts.create({
    name: broadcastName,
    audienceId,
    from: NEWSLETTER_FROM,
    replyTo: 'hello@hollali.dev',
    subject,
    previewText: post.excerpt,
    html,
    text,
    send: true,
  })

  if (result.error) {
    await reportError(new Error(result.error.message), {
      scope: 'newsletter-broadcast',
      slug: post.slug,
      resendError: result.error,
    })
    return NextResponse.json({ error: 'Failed to send newsletter' }, { status: 500 })
  }

  return NextResponse.json({ sent: true, id: result.data?.id })
}
