'use client'

import { useState } from 'react'
import { FaCheck, FaCopy } from 'react-icons/fa'

interface CopyButtonProps {
  text: string
  label?: string
}

export default function CopyButton({ text, label = 'copy' }: CopyButtonProps) {
  const [copied, setCopied] = useState(false)

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // Clipboard access can fail on insecure origins; nothing to do.
    }
  }

  return (
    <button
      onClick={copy}
      className="terminal-btn text-[10px] px-2 py-0.5 cursor-pointer flex items-center gap-1"
      aria-label="Copy code"
    >
      {copied ? <FaCheck className="h-2.5 w-2.5" aria-hidden="true" /> : <FaCopy className="h-2.5 w-2.5" aria-hidden="true" />}
      {copied ? 'copied' : label}
    </button>
  )
}
