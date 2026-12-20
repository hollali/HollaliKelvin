'use client'

import { useEffect, useState } from 'react'
import { FaArrowUp, FaCheck, FaLink } from 'react-icons/fa'

interface BlogMetaBarProps {
  slug: string
  title: string
  url: string
}

export default function BlogMetaBar({ slug, title, url }: BlogMetaBarProps) {
  const [visible, setVisible] = useState(false)
  const [progress, setProgress] = useState(0)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    const hero = document.getElementById('post-hero')
    const observer = hero
      ? new IntersectionObserver(
          ([entry]) => setVisible(!entry.isIntersecting),
          { rootMargin: '-80px 0px 0px 0px' }
        )
      : null
    if (hero && observer) observer.observe(hero)

    let raf = 0
    const update = () => {
      const scrollTop = window.scrollY
      const docHeight = document.documentElement.scrollHeight - window.innerHeight
      setProgress(docHeight > 0 ? Math.min(Math.round((scrollTop / docHeight) * 100), 100) : 0)
    }
    const onScroll = () => {
      if (raf) return
      raf = requestAnimationFrame(() => {
        raf = 0
        update()
      })
    }

    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll, { passive: true })
    return () => {
      observer?.disconnect()
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      if (raf) cancelAnimationFrame(raf)
    }
  }, [])

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // Ignore clipboard failures.
    }
  }

  return (
    <div
      className={`fixed top-0 inset-x-0 z-40 transition-transform duration-300 ${
        visible ? 'translate-y-0' : '-translate-y-full pointer-events-none'
      }`}
      aria-hidden={!visible}
      inert={!visible}
    >
      <div className="border-b border-[#2a2a2a] bg-[#0a0a0a]/95 backdrop-blur px-4 py-2">
        <div className="max-w-7xl mx-auto flex items-center gap-3 text-[10px] font-mono">
          <span className="truncate text-terminal-subtle flex-1 min-w-0">
            <span style={{ color: 'var(--terminal-accent)' }}>~</span> $ cat blogs/{slug}.md
          </span>
          <span className="hidden md:inline text-terminal-faint truncate max-w-[28%]">{title}</span>
          <span className="shrink-0 tabular-nums" style={{ color: 'var(--terminal-accent)' }}>
            {progress}%
          </span>
          <button
            onClick={copyLink}
            className="terminal-btn text-[10px] px-2 py-0.5 shrink-0 cursor-pointer flex items-center gap-1"
            aria-label="Copy link to this post"
          >
            {copied ? <FaCheck className="h-2.5 w-2.5" aria-hidden="true" /> : <FaLink className="h-2.5 w-2.5" aria-hidden="true" />}
            <span className="hidden sm:inline">{copied ? 'copied' : 'link'}</span>
          </button>
          <a
            href="#post-hero"
            className="terminal-btn text-[10px] px-2 py-0.5 shrink-0 flex items-center gap-1"
            aria-label="Back to top"
          >
            <FaArrowUp className="h-2.5 w-2.5" aria-hidden="true" />
          </a>
        </div>
      </div>
    </div>
  )
}
