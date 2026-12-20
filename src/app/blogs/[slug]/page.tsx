import { client } from '@/sanity/client'
import { PortableText } from '@portabletext/react'
import { urlFor } from '@/sanity/lib/image'
import Image from 'next/image'
import Link from 'next/link'
import { FaCalendarAlt, FaClock, FaArrowLeft, FaTag, FaArrowUp } from 'react-icons/fa'
import type { ReactNode } from 'react'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import ReadingProgress from '@/app/components/ReadingProgress'
import ShareButtons from '@/app/components/ShareButtons'
import TableOfContents from '@/app/components/TableOfContents'
import BlogMetaBar from '@/app/components/BlogMetaBar'
import CopyButton from '@/app/components/CopyButton'
import { tagColors } from '@/lib/constants'

interface Props {
  params: Promise<{ slug: string }>
}

export const revalidate = 60

export async function generateStaticParams() {
  const slugs = await client.fetch<{ slug: string }[]>(
    `*[_type == "blog" && defined(slug.current)] { "slug": slug.current }`
  )
  return slugs.map(({ slug }) => ({ slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const blog = await client.fetch(
    `*[_type == "blog" && slug.current == $slug][0] { title, excerpt }`,
    { slug }
  )
  if (!blog) return { title: 'Blog not found' }
  return {
    title: `${blog.title} | Hollali`,
    description: blog.excerpt,
    openGraph: {
      title: blog.title,
      description: blog.excerpt,
      type: 'article',
      images: [{ url: `/api/og?title=${encodeURIComponent(blog.title)}`, width: 1200, height: 630 }],
    },
    twitter: {
      card: 'summary_large_image',
      title: blog.title,
      description: blog.excerpt,
      images: [`/api/og?title=${encodeURIComponent(blog.title)}`],
    },
  }
}

function headingId(text: string) {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
}

function extractHeadingText(children: ReactNode): string {
  if (typeof children === 'string') return children
  if (Array.isArray(children)) return children.map(extractHeadingText).join('')
  if (children && typeof children === 'object' && 'props' in children) {
    return extractHeadingText((children as { props: { children: ReactNode } }).props.children)
  }
  return ''
}

const components = {
  block: {
    normal: ({ children }: { children?: ReactNode }) => <p className="text-sm md:text-base text-[#d0d0d0] leading-[1.85] mb-5">{children}</p>,
    h1: ({ children }: { children?: ReactNode }) => {
      const id = headingId(extractHeadingText(children))
      return <h1 id={id} className="text-lg md:text-xl font-mono text-terminal-text mt-7 mb-3 scroll-mt-24" style={{ color: 'var(--terminal-accent)' }}>{children}</h1>
    },
    h2: ({ children }: { children?: ReactNode }) => {
      const id = headingId(extractHeadingText(children))
      return <h2 id={id} className="text-base md:text-lg font-mono text-terminal-text mt-6 mb-2.5 scroll-mt-24" style={{ color: 'var(--terminal-accent)' }}>{children}</h2>
    },
    h3: ({ children }: { children?: ReactNode }) => {
      const id = headingId(extractHeadingText(children))
      return <h3 id={id} className="text-sm md:text-base font-mono text-terminal-text mt-5 mb-2 scroll-mt-24" style={{ color: 'var(--terminal-accent)' }}>{children}</h3>
    },
    blockquote: ({ children }: { children?: ReactNode }) => (
      <blockquote className="border-l-2 px-4 py-2 my-5 text-sm text-terminal-subtle italic" style={{ borderColor: 'var(--terminal-accent)' }}>
        {children}
      </blockquote>
    ),
    code: ({ children }: { children?: ReactNode }) => (
      <code className="text-[0.85em] bg-[#151515] px-1.5 py-0.5 border border-[#2a2a2a]" style={{ color: 'var(--terminal-accent)' }}>
        {children}
      </code>
    ),
  },
  list: {
    bullet: ({ children }: { children?: ReactNode }) => <ul className="list-disc list-inside space-y-1.5 text-sm md:text-base text-[#d0d0d0] mb-5">{children}</ul>,
    number: ({ children }: { children?: ReactNode }) => <ol className="list-decimal list-inside space-y-1.5 text-sm md:text-base text-[#d0d0d0] mb-5">{children}</ol>,
  },
  listItem: {
    bullet: ({ children }: { children?: ReactNode }) => <li className="text-sm md:text-base text-[#d0d0d0]">{children}</li>,
    number: ({ children }: { children?: ReactNode }) => <li className="text-sm md:text-base text-[#d0d0d0]">{children}</li>,
  },
  marks: {
    link: ({ children, value }: { children?: ReactNode; value?: { href?: string } }) => (
      <a href={value?.href} target="_blank" rel="noopener noreferrer" className="terminal-link text-sm md:text-base">{children}</a>
    ),
    code: ({ children }: { children?: ReactNode }) => (
      <code className="text-[0.85em] bg-[#151515] px-1.5 py-0.5 border border-[#2a2a2a]" style={{ color: 'var(--terminal-accent)' }}>{children}</code>
    ),
    strong: ({ children }: { children?: ReactNode }) => <strong className="text-terminal-text font-bold">{children}</strong>,
    em: ({ children }: { children?: ReactNode }) => <em className="italic">{children}</em>,
  },
  types: {
    image: ({ value }: { value: { alt?: string } }) => {
      const src = urlFor(value).width(1200).quality(75).auto('format').url()
      return (
        <div className="relative my-5 border border-[#2a2a2a] overflow-hidden" style={{ aspectRatio: '16/9' }}>
          <Image src={src} alt={value?.alt || ''} fill className="object-cover" sizes="(max-width: 768px) 100vw, (max-width: 1280px) 70ch, 900px" unoptimized />
        </div>
      )
    },
    code: ({ value }: { value: { code?: string; language?: string; filename?: string } }) => {
      const code = value?.code ?? ''
      return (
        <div className="my-5 border border-[#2a2a2a] bg-[#0d0d0d]">
          <div className="flex items-center justify-between gap-3 border-b border-[#2a2a2a] px-3 py-1.5 text-[10px] text-terminal-subtle font-mono">
            <span className="truncate">
              <span style={{ color: 'var(--terminal-accent)' }}>$</span>{' '}
              {value?.filename || value?.language || 'code'}
            </span>
            <CopyButton text={code} />
          </div>
          <pre className="overflow-x-auto p-3 text-xs leading-relaxed">
            <code>{code}</code>
          </pre>
        </div>
      )
    },
  },
  hardBreak: () => <br />,
}

export default async function BlogPost({ params }: Props) {
  const { slug } = await params
  const blog = await client.fetch(
    `*[_type == "blog" && slug.current == $slug][0] {
      title, excerpt, date, readTime, tags, "slug": slug.current, content
    }`,
    { slug }
  )

  if (!blog) notFound()

  const relatedPosts = blog.tags && blog.tags.length > 0
    ? await client.fetch(
        `*[_type == "blog" && slug.current != $slug && count(tags[@ in $tags]) > 0] | order(date desc) [0...3] {
          title, excerpt, date, readTime, tags, "slug": slug.current
        }`,
        { slug, tags: blog.tags }
      )
    : []

  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://hollali.dev'
  const postUrl = `${baseUrl}/blogs/${slug}`

  return (
    <>
      <ReadingProgress />
      <BlogMetaBar slug={slug} title={blog.title} url={postUrl} />

      <div className="max-w-7xl mx-auto py-8 sm:py-10 px-4 sm:px-6">
        {/* Hero */}
        <header id="post-hero" className="max-w-4xl mx-auto scroll-mt-24">
          <Link
            href="/blogs"
            className="inline-flex items-center gap-1 text-xs text-terminal-muted hover:opacity-80 transition-opacity"
            style={{ color: 'var(--terminal-accent)' }}
          >
            <FaArrowLeft className="h-3 w-3" aria-hidden="true" />
            $ cd ../blogs
          </Link>
          <hr className="terminal-separator my-4" />

          <p className="text-xs md:text-sm font-mono mb-3" style={{ color: 'var(--terminal-accent)' }}>
            ~ $ cat blogs/{blog.slug}.md
          </p>
          <h1 className="text-2xl md:text-4xl font-mono text-terminal-text leading-tight mb-4">
            {blog.title}
          </h1>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-[10px] md:text-xs text-terminal-subtle">
            <span className="flex items-center gap-2">
              <Image
                src="/hollali.jpeg"
                alt="Hollali Kelvin"
                width={28}
                height={28}
                className="shrink-0 rounded-full border border-[#2a2a2a]"
              />
              <span>
                written by <span style={{ color: 'var(--terminal-accent)' }}>hollali</span>
              </span>
            </span>
            <span className="hidden sm:block h-3 w-px bg-[#2a2a2a]" aria-hidden="true" />
            <span className="flex items-center gap-1">
              <FaCalendarAlt className="h-3 w-3" aria-hidden="true" />
              {new Date(blog.date).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' })}
            </span>
            <span className="flex items-center gap-1">
              <FaClock className="h-3 w-3" aria-hidden="true" />
              {blog.readTime}
            </span>
          </div>

          {blog.tags && blog.tags.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mt-4">
              {blog.tags.map((tag: string) => (
                <Link
                  key={tag}
                  href={`/blogs?tag=${encodeURIComponent(tag)}`}
                  className="terminal-tag text-[10px] flex items-center gap-1"
                  style={{
                    borderColor: tagColors[tag] || '#666',
                    color: tagColors[tag] || '#666',
                  }}
                >
                  <FaTag className="h-2 w-2" aria-hidden="true" />
                  {tag}
                </Link>
              ))}
            </div>
          )}
        </header>

        {/* Article + rails */}
        <div className="mt-8 grid gap-8 lg:grid-cols-[220px_minmax(0,1fr)] xl:grid-cols-[220px_minmax(0,1fr)_220px]">
          <aside className="hidden lg:block">
            <div className="sticky top-20">
              {blog.content && blog.content.length > 0 && (
                <TableOfContents content={blog.content as Record<string, unknown>[]} />
              )}
            </div>
          </aside>

          <article className="min-w-0">
            <div className="terminal-card p-4 sm:p-6 md:p-10">
              <div className="mx-auto max-w-[72ch]">
                {blog.content && blog.content.length > 0 ? (
                  <PortableText value={blog.content} components={components} />
                ) : (
                  <p className="text-xs text-terminal-subtle italic">No content</p>
                )}

                <hr className="terminal-separator my-8" />
                <div className="text-[10px] text-terminal-faint text-center font-mono">--- EOF ---</div>
              </div>
            </div>
          </article>

          <aside className="hidden xl:block">
            <div className="sticky top-20 space-y-4">
              <ShareButtons title={blog.title} url={postUrl} variant="rail" />

              <div className="terminal-card p-3 text-[10px]">
                <div className="text-terminal-subtle font-mono mb-2">
                  <span style={{ color: 'var(--terminal-accent)' }}>$</span> whoami
                </div>
                <div className="flex items-center gap-2">
                  <Image
                    src="/hollali.jpeg"
                    alt="Hollali Kelvin"
                    width={32}
                    height={32}
                    className="shrink-0 rounded-full border border-[#2a2a2a]"
                  />
                  <div>
                    <div className="text-terminal-text">hollali</div>
                    <div className="text-terminal-faint">software engineer</div>
                  </div>
                </div>
                <Link href="/about" className="terminal-link inline-block mt-2">
                  ./about
                </Link>
              </div>

              <a
                href="#post-hero"
                className="terminal-btn text-[10px] w-full justify-center flex items-center gap-1"
              >
                <FaArrowUp className="h-2.5 w-2.5" aria-hidden="true" />
                back to top
              </a>
            </div>
          </aside>
        </div>

        {/* Related posts */}
        {relatedPosts.length > 0 && (
          <section className="mt-14">
            <div className="flex items-center gap-2 text-[10px] text-terminal-faint font-mono mb-4">
              <span style={{ color: 'var(--terminal-accent)' }}>$</span> ls -la related/
            </div>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {relatedPosts.map((rp: { slug: string; title: string; excerpt?: string; date: string; readTime: string; tags?: string[] }) => (
                <Link
                  key={rp.slug}
                  href={`/blogs/${rp.slug}`}
                  className="group terminal-card transition-colors h-full"
                >
                  <div className="text-[10px] text-terminal-subtle font-mono mb-2">
                    {new Date(rp.date).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: '2-digit', timeZone: 'UTC' })}
                  </div>
                  <div className="text-sm font-mono text-terminal-text mb-2 group-hover:text-[var(--terminal-accent)] transition-colors line-clamp-2">
                    {rp.title}
                  </div>
                  {rp.excerpt && (
                    <div className="text-xs text-terminal-subtle line-clamp-2 mb-3">{rp.excerpt}</div>
                  )}
                  <div className="flex flex-wrap items-center gap-3 text-[10px] text-terminal-subtle">
                    <span className="flex items-center gap-1">
                      <FaClock className="h-2.5 w-2.5" aria-hidden="true" />
                      {rp.readTime}
                    </span>
                    {rp.tags?.slice(0, 2).map((tag) => (
                      <span key={tag} className="font-mono" style={{ color: tagColors[tag] || '#666' }}>
                        #{tag}
                      </span>
                    ))}
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </>
  )
}
