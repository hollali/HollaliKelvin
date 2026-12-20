import { timingSafeEqual } from 'node:crypto'
import { NextResponse } from 'next/server'
import { client } from '@/sanity/client'
import {
  AUDIENCE_NAME,
  NEWSLETTER_FROM,
  SITE_URL,
  escapeHtml,
  getOrCreateAudienceId,
  getResend,
} from '@/lib/newsletter'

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

function renderBlogEmail(post: BlogPost, url: string) {
  const title = escapeHtml(post.title)
  const excerpt = escapeHtml(post.excerpt)
  const safeUrl = escapeHtml(url)

  const html = `
    <div style="font-family: ui-monospace, SFMono-Regular, Menlo, monospace; background: #0b0b0f; color: #e6e6e6; padding: 32px; border-radius: 12px;">
      <p style="color: #22c55e; margin: 0 0 16px;">$ cat ./blogs/${escapeHtml(post.slug)}</p>
      <h1 style="font-size: 22px; margin: 0 0 16px;">${title}</h1>
      <p style="margin: 0 0 24px; line-height: 1.6; color: #c9c9c9;">${excerpt}</p>
      <p style="margin: 0 0 24px;">
        <a href="${safeUrl}" style="display: inline-block; padding: 10px 16px; border: 1px solid #22c55e; border-radius: 8px; color: #22c55e; text-decoration: none;">
          [Read the post →]
        </a>
      </p>
      <p style="font-size: 12px; color: #8b8b8b; margin: 24px 0 0;">
        # you get this because you subscribed at
        <a href="${SITE_URL}" style="color: #22c55e;">${SITE_URL}</a>
        · unsubscribe anytime
      </p>
    </div>
  `.trim()

  const text = [
    `$ cat ./blogs/${post.slug}`,
    '',
    post.title,
    '',
    post.excerpt,
    '',
    `Read the post: ${url}`,
    '',
    `# you get this because you subscribed at ${SITE_URL} · unsubscribe anytime`,
  ].join('\n')

  return { html, text }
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
  let alreadySent = false
  if (resend) {
    const broadcasts = await resend.broadcasts.list({ limit: 100 })
    alreadySent = Boolean(
      broadcasts.data?.data?.some(
        (broadcast) =>
          broadcast.name === broadcastName &&
          (broadcast.status === 'sent' || broadcast.status === 'queued')
      )
    )
  }

  const url = `${SITE_URL}/blogs/${post.slug}`
  const { html, text } = renderBlogEmail(post, url)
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
    subject,
    previewText: post.excerpt,
    html,
    text,
    send: true,
  })

  if (result.error) {
    console.error('Broadcast failed:', result.error)
    return NextResponse.json({ error: 'Failed to send newsletter' }, { status: 500 })
  }

  return NextResponse.json({ sent: true, id: result.data?.id })
}
