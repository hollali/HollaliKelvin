'use client'

import { useState, useEffect, useRef, useMemo } from 'react'

interface Heading {
  level: number
  text: string
  id: string
}

interface TableOfContentsProps {
  content: Record<string, unknown>[]
}

function extractText(block: Record<string, unknown>): string {
  if (typeof block.children === 'string') return block.children
  if (Array.isArray(block.children)) {
    return block.children.map((c: Record<string, unknown>) => c.text || '').join('')
  }
  return ''
}

export default function TableOfContents({ content }: TableOfContentsProps) {
  const [activeId, setActiveId] = useState('')
  const [collapsed, setCollapsed] = useState(false)
  const observerRef = useRef<IntersectionObserver | null>(null)

  const headings: Heading[] = useMemo(
    () =>
      content
        .filter((block) => ['h2', 'h3'].includes(block.style as string))
        .map((block) => {
          const text = extractText(block)
          const id = text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
          return { level: block.style === 'h2' ? 2 : 3, text, id }
        }),
    [content]
  )

  useEffect(() => {
    if (headings.length === 0) return

    observerRef.current = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveId(entry.target.id)
          }
        }
      },
      { rootMargin: '-80px 0px -80% 0px' }
    )

    for (const h of headings) {
      const el = document.getElementById(h.id)
      if (el) observerRef.current.observe(el)
    }

    return () => observerRef.current?.disconnect()
  }, [headings])

  if (headings.length === 0) return null

  const activeIndex = headings.findIndex((h) => h.id === activeId)

  return (
    <div className="terminal-card p-3">
      <button
        onClick={() => setCollapsed(!collapsed)}
        className="w-full flex items-center justify-between gap-2 text-[10px] text-terminal-subtle font-mono cursor-pointer"
        aria-expanded={!collapsed}
      >
        <span className="truncate">
          <span style={{ color: 'var(--terminal-accent)' }}>$</span> cat TOC.md
        </span>
        <span className="text-terminal-faint shrink-0">
          {activeIndex >= 0 ? `[${activeIndex + 1}/${headings.length}] ` : ''}
          {collapsed ? '[+]' : '[-]'}
        </span>
      </button>

      {!collapsed && (
        <>
          <div className="mt-2 h-0.5 bg-[#1a1a1a]" aria-hidden="true">
            <div
              className="h-full transition-all duration-300"
              style={{
                width: `${headings.length ? ((activeIndex + 1) / headings.length) * 100 : 0}%`,
                background: 'var(--terminal-accent)',
              }}
            />
          </div>
          <nav className="mt-2 space-y-1" aria-label="Table of contents">
            {headings.map((h) => {
              const active = activeId === h.id
              return (
                <a
                  key={h.id}
                  href={`#${h.id}`}
                  className="block text-[10px] font-mono transition-colors truncate border-l"
                  style={{
                    paddingLeft: h.level === 3 ? '16px' : '8px',
                    borderColor: active ? 'var(--terminal-accent)' : 'transparent',
                    color: active ? 'var(--terminal-accent)' : '#666',
                  }}
                >
                  {active ? '› ' : ''}
                  {h.text}
                </a>
              )
            })}
          </nav>
        </>
      )}
    </div>
  )
}
