import { client } from '@/sanity/client'
import { NextResponse } from 'next/server'

interface FeedBlog {
  title: string
  slug: string
  excerpt: string
  date: string
}

function escapeXml(value: string) {
  return value.replace(/[<>&'"]/g, (char) => {
    switch (char) {
      case '<': return '&lt;'
      case '>': return '&gt;'
      case '&': return '&amp;'
      case "'": return '&apos;'
      default: return '&quot;'
    }
  })
}

// CDATA cannot contain "]]>"; split it across two sections if it appears.
function cdata(value: string) {
  return `<![CDATA[${(value ?? '').replaceAll(']]>', ']]]]><![CDATA[>')}]]>`
}

export async function GET() {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://hollali.dev'

  let blogs: FeedBlog[] = []
  try {
    blogs = await client.fetch(
      `*[_type == "blog" && defined(slug.current)] | order(date desc) {
        title,
        excerpt,
        date,
        "slug": slug.current
      }`
    )
  } catch {
    // Serve an empty feed rather than a 500 if Sanity is unreachable.
  }

  const items = blogs.map((blog) => {
    const url = escapeXml(`${baseUrl}/blogs/${blog.slug}`)
    const date = new Date(blog.date)
    return `
    <item>
      <title>${cdata(blog.title)}</title>
      <link>${url}</link>
      <description>${cdata(blog.excerpt)}</description>
      ${Number.isNaN(date.getTime()) ? '' : `<pubDate>${date.toUTCString()}</pubDate>`}
      <guid>${url}</guid>
    </item>
  `
  }).join('')

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>Hollali's Blog</title>
    <link>${escapeXml(baseUrl)}</link>
    <description>Blog posts by Hollali</description>
    <language>en</language>
    <atom:link href="${escapeXml(`${baseUrl}/feed.xml`)}" rel="self" type="application/rss+xml"/>
    ${items}
  </channel>
</rss>`

  return new NextResponse(xml, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  })
}
