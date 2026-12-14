'use client'

import { useState, useEffect, useCallback } from 'react'
import Image from 'next/image'
import { sanityImageUrl } from '@/lib/image'

interface ImageCarouselProps {
  images: string[]
  alt: string
  className?: string
  autoPlayInterval?: number
  width?: number
  sizes?: string
}

export default function ImageCarousel({
  images,
  alt,
  className = '',
  autoPlayInterval = 3000,
  width = 520,
  sizes = '(max-width: 768px) 200px, 260px',
}: ImageCarouselProps) {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [isHovered, setIsHovered] = useState(false)
  const [isFocusWithin, setIsFocusWithin] = useState(false)
  const [isPaused, setIsPaused] = useState(false)

  const goToNext = useCallback(() => {
    setCurrentIndex((prev) => (prev + 1) % images.length)
  }, [images.length])

  useEffect(() => {
    if (isHovered || isFocusWithin || isPaused || images.length <= 1) return

    const timer = setInterval(goToNext, autoPlayInterval)
    return () => clearInterval(timer)
  }, [isHovered, isFocusWithin, isPaused, images.length, autoPlayInterval, goToNext])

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
      className={`relative w-full h-full overflow-hidden ${className}`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onFocus={() => setIsFocusWithin(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
          setIsFocusWithin(false)
        }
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
            />
          </div>
        ))}
      </div>

      {/* Pause / resume, so auto-advancing can be stopped (WCAG 2.2.2) */}
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation()
          setIsPaused((prev) => !prev)
        }}
        className="absolute bottom-2 right-2 z-10 rounded border border-white/30 bg-black/60 px-1.5 py-0.5 font-mono text-[9px] text-white/90 opacity-0 pointer-events-none transition-opacity duration-200 group-hover:opacity-100 group-hover:pointer-events-auto focus-visible:opacity-100 focus-visible:pointer-events-auto hover:border-white/70"
        aria-label={isPaused ? 'Resume automatic slideshow' : 'Pause automatic slideshow'}
        aria-pressed={isPaused}
      >
        {isPaused ? '▶' : '❚❚'}
      </button>

      {/* Dot indicators */}
      <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex gap-1 z-10">
        {images.map((_, index) => (
          <button
            key={index}
            onClick={(e) => {
              e.stopPropagation()
              setCurrentIndex(index)
            }}
            className={`w-2 h-2 rounded-full transition-all duration-300 ${
              index === currentIndex 
                ? 'bg-white scale-125' 
                : 'bg-white/40 hover:bg-white/60'
            }`}
            aria-label={`Go to image ${index + 1}`}
          />
        ))}
      </div>
    </div>
  )
}