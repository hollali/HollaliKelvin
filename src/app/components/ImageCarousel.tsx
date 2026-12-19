'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import Image from 'next/image'
import { sanityImageUrl } from '@/lib/image'

interface ImageCarouselProps {
  images: string[]
  alt: string
  className?: string
  autoPlayInterval?: number
  width?: number
  sizes?: string
  /** External pause control (e.g. while a details panel is open). */
  paused?: boolean
  /** Tailwind bottom offset for the dots / pause button (e.g. to clear a home indicator). */
  controlsBottomClass?: string
  /** Slide to show first (used when opening a specific photo). */
  initialIndex?: number
}

const SWIPE_THRESHOLD = 40

export default function ImageCarousel({
  images,
  alt,
  className = '',
  autoPlayInterval = 3000,
  width = 520,
  sizes = '(max-width: 768px) 200px, 260px',
  paused = false,
  controlsBottomClass = 'bottom-2',
  initialIndex = 0,
}: ImageCarouselProps) {
  const [currentIndex, setCurrentIndex] = useState(() =>
    Math.min(Math.max(initialIndex, 0), Math.max(images.length - 1, 0))
  )
  const [isHovered, setIsHovered] = useState(false)
  const [isFocusWithin, setIsFocusWithin] = useState(false)
  const [isPaused, setIsPaused] = useState(false)
  const [isDragging, setIsDragging] = useState(false)
  const [reduceMotion, setReduceMotion] = useState(false)
  const swipeStart = useRef<{ x: number; y: number } | null>(null)
  const swipeDelta = useRef({ x: 0, y: 0 })

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    setReduceMotion(mq.matches)
    const onChange = () => setReduceMotion(mq.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  const goToNext = useCallback(() => {
    setCurrentIndex((prev) => (prev + 1) % images.length)
  }, [images.length])

  const goToPrev = useCallback(() => {
    setCurrentIndex((prev) => (prev - 1 + images.length) % images.length)
  }, [images.length])

  useEffect(() => {
    if (isHovered || isFocusWithin || isPaused || isDragging || paused || reduceMotion || images.length <= 1) return

    const timer = setInterval(goToNext, autoPlayInterval)
    return () => clearInterval(timer)
  }, [isHovered, isFocusWithin, isPaused, isDragging, paused, reduceMotion, images.length, autoPlayInterval, goToNext])

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    // Let the controls handle their own clicks
    if ((e.target as HTMLElement).closest('button, a')) return
    swipeStart.current = { x: e.clientX, y: e.clientY }
    swipeDelta.current = { x: 0, y: 0 }
    setIsDragging(true)
  }

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!swipeStart.current) return
    swipeDelta.current = {
      x: e.clientX - swipeStart.current.x,
      y: e.clientY - swipeStart.current.y,
    }
  }

  const endSwipe = () => {
    setIsDragging(false)
    if (!swipeStart.current) return
    const { x, y } = swipeDelta.current
    swipeStart.current = null
    swipeDelta.current = { x: 0, y: 0 }
    // Ignore taps, vertical scrolling, and diagonal gestures
    if (Math.abs(x) < SWIPE_THRESHOLD || Math.abs(x) < Math.abs(y)) return
    if (x < 0) goToNext()
    else goToPrev()
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault()
      goToPrev()
    } else if (e.key === 'ArrowRight') {
      e.preventDefault()
      goToNext()
    }
  }

  if (images.length <= 1) {
    return (
      <div className={`relative w-full h-full ${className}`}>
        <Image
          src={sanityImageUrl(images[0], width)}
          alt={alt}
          fill
          unoptimized
          className="object-cover"
          sizes={sizes}
        />
      </div>
    )
  }

  return (
    <div
      className={`group relative w-full h-full overflow-hidden touch-pan-y select-none cursor-grab active:cursor-grabbing ${className}`}
      role="group"
      aria-roledescription="carousel"
      aria-label={`${alt} image carousel`}
      tabIndex={0}
      onKeyDown={handleKeyDown}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onFocus={() => setIsFocusWithin(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
          setIsFocusWithin(false)
        }
      }}
      onPointerDown={(e) => {
        handlePointerDown(e)
        if (swipeStart.current) {
          e.currentTarget.setPointerCapture(e.pointerId)
        }
      }}
      onPointerMove={handlePointerMove}
      onPointerUp={endSwipe}
      onPointerCancel={() => {
        setIsDragging(false)
        swipeStart.current = null
        swipeDelta.current = { x: 0, y: 0 }
      }}
    >
      {/* Images */}
      <div
        className="flex h-full transition-transform duration-500 ease-in-out"
        style={{ transform: `translateX(-${currentIndex * 100}%)` }}
      >
        {images.map((src, index) => (
          <div key={index} className="relative w-full h-full flex-shrink-0">
            <Image
              src={sanityImageUrl(src, width)}
              alt={`${alt} - Image ${index + 1}`}
              fill
              unoptimized
              className="object-cover"
              sizes={sizes}
              draggable={false}
            />
          </div>
        ))}
      </div>

      {/* Prev / next */}
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation()
          goToPrev()
        }}
        className={`absolute left-1.5 top-1/2 z-10 flex h-6 w-6 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-white/30 bg-black/55 pb-0.5 font-mono text-sm leading-none text-white/90 transition-opacity duration-200 hover:border-white/70 focus-visible:opacity-100 ${
          isHovered || isFocusWithin ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
        aria-label="Previous image"
      >
        ‹
      </button>
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation()
          goToNext()
        }}
        className={`absolute right-1.5 top-1/2 z-10 flex h-6 w-6 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-white/30 bg-black/55 pb-0.5 font-mono text-sm leading-none text-white/90 transition-opacity duration-200 hover:border-white/70 focus-visible:opacity-100 ${
          isHovered || isFocusWithin ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
        aria-label="Next image"
      >
        ›
      </button>

      {/* Announce the current slide to screen readers */}
      <span className="sr-only" aria-live="polite">
        Image {currentIndex + 1} of {images.length}
      </span>

      {/* Pause / resume, so auto-advancing can be stopped (WCAG 2.2.2) */}
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation()
          setIsPaused((prev) => !prev)
        }}
        className={`absolute ${controlsBottomClass} right-2 z-10 cursor-pointer rounded border border-white/30 bg-black/60 px-1.5 py-0.5 font-mono text-[9px] text-white/90 opacity-0 pointer-events-none transition-opacity duration-200 group-hover:opacity-100 group-hover:pointer-events-auto focus-visible:opacity-100 focus-visible:pointer-events-auto hover:border-white/70`}
        aria-label={isPaused ? 'Resume automatic slideshow' : 'Pause automatic slideshow'}
        aria-pressed={isPaused}
      >
        {isPaused ? '▶' : '❚❚'}
      </button>

      {/* Dot indicators */}
      <div className={`absolute ${controlsBottomClass} left-1/2 -translate-x-1/2 flex gap-1 z-10`}>
        {images.map((_, index) => (
          <button
            key={index}
            onClick={(e) => {
              e.stopPropagation()
              setCurrentIndex(index)
            }}
            className={`w-2 h-2 cursor-pointer rounded-full transition-all duration-300 ${
              index === currentIndex
                ? 'bg-white scale-125'
                : 'bg-white/40 hover:bg-white/60'
            }`}
            aria-label={`Go to image ${index + 1}`}
            aria-current={index === currentIndex}
          />
        ))}
      </div>
    </div>
  )
}
