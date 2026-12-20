'use client'

import { FaTwitter, FaLinkedin, FaLink, FaCheck } from 'react-icons/fa'
import { useState } from 'react'

interface ShareButtonsProps {
  title: string
  url: string
  variant?: 'bar' | 'rail'
}

export default function ShareButtons({ title, url, variant = 'bar' }: ShareButtonsProps) {
  const [copied, setCopied] = useState(false)
  const rail = variant === 'rail'

  const shareLinks = [
    {
      label: 'Twitter',
      href: `https://twitter.com/intent/tweet?text=${encodeURIComponent(title)}&url=${encodeURIComponent(url)}`,
      icon: FaTwitter,
    },
    {
      label: 'LinkedIn',
      href: `https://linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`,
      icon: FaLinkedin,
    },
  ]

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // Clipboard access can fail on insecure origins; don't claim success.
    }
  }

  const buttons = (
    <>
      {shareLinks.map((link) => (
        <a
          key={link.label}
          href={link.href}
          target="_blank"
          rel="noopener noreferrer"
          className={`terminal-btn text-[10px] flex items-center gap-1 ${rail ? 'justify-center' : ''}`}
        >
          <link.icon className="h-3 w-3" aria-hidden="true" />
          {link.label}
        </a>
      ))}
      <button
        onClick={copyLink}
        className={`terminal-btn text-[10px] flex items-center gap-1 cursor-pointer ${rail ? 'justify-center' : ''}`}
      >
        {copied ? <FaCheck className="h-3 w-3" aria-hidden="true" /> : <FaLink className="h-3 w-3" aria-hidden="true" />}
        {copied ? 'Copied!' : 'Copy link'}
      </button>
    </>
  )

  return (
    <div className="terminal-card p-3">
      <div className="text-[10px] text-terminal-subtle font-mono mb-2 truncate">
        <span style={{ color: 'var(--terminal-accent)' }}>$</span> ./share --post
      </div>
      <div className={rail ? 'flex flex-col gap-2' : 'flex flex-wrap gap-2'}>{buttons}</div>
    </div>
  )
}
