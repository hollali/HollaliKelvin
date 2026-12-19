'use client'

import { useEffect, useState } from 'react'
import Image from 'next/image'
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from 'framer-motion'
import type { IconType } from 'react-icons'
import {
  FaBatteryFull,
  FaCamera,
  FaChevronLeft,
  FaExternalLinkAlt,
  FaGithub,
  FaImage,
  FaLightbulb,
  FaLock,
  FaSignal,
  FaTerminal,
  FaWifi,
} from 'react-icons/fa'
import { techColors } from '@/lib/constants'
import { sanityImageUrl } from '@/lib/image'
import type { Project } from '@/types'
import ImageCarousel from './ImageCarousel'

interface ProjectPhoneProps {
  project: Project
}

const appleFont =
  '-apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", "Helvetica Neue", Helvetica, Arial, sans-serif'

const screenTransition = { duration: 0.22, ease: 'easeOut' } as const

type PhoneScreen = 'home' | 'photos' | 'info'

interface AppIconProps {
  label: string
  icon: IconType
  gradient: string
  onClick?: () => void
  href?: string
}

function AppIcon({ label, icon: Icon, gradient, onClick, href }: AppIconProps) {
  const inner = (
    <>
      <span
        className={`flex h-9 w-9 items-center justify-center rounded-[10px] bg-gradient-to-br ${gradient} shadow-[0_4px_10px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.35)]`}
      >
        <Icon className="h-4 w-4 text-white drop-shadow" />
      </span>
      <span className="mt-1 block max-w-full truncate text-[7px] font-medium text-white/90 drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)]">
        {label}
      </span>
    </>
  )

  const className = 'flex min-w-0 flex-col items-center rounded-lg'

  if (href) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className={className}
        aria-label={label}
      >
        {inner}
      </a>
    )
  }

  return (
    <button type="button" onClick={onClick} className={`${className} cursor-pointer`} aria-label={label}>
      {inner}
    </button>
  )
}

function HomeIndicator({ onHome }: { onHome: () => void }) {
  return (
    <button
      type="button"
      onClick={onHome}
      aria-label="Back to home screen"
      className="absolute inset-x-0 bottom-0 z-30 flex h-7 cursor-pointer items-end justify-center pb-1.5"
    >
      <span className="h-1 w-24 rounded-full bg-white/80 transition-colors hover:bg-white" />
    </button>
  )
}

export default function ProjectPhone({ project }: ProjectPhoneProps) {
  const reduceMotion = useReducedMotion()
  const [locked, setLocked] = useState(true)
  const [screen, setScreen] = useState<PhoneScreen>('home')
  const [now, setNow] = useState<Date | null>(null)

  const allImages = [project.image, ...(project.images || [])].filter(Boolean)
  const coverImage = allImages[0] ?? '/3d/screen.webp'
  const slug = project.title.toLowerCase().replace(/\s+/g, '-')

  // Live clock (set after mount to avoid hydration mismatch)
  useEffect(() => {
    setNow(new Date())
    const id = window.setInterval(() => setNow(new Date()), 30_000)
    return () => window.clearInterval(id)
  }, [])

  const rawTime = now
    ? now.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
    : '--:--'
  // Apple's lock screen drops the AM/PM suffix
  const time = rawTime.replace(/\s*(AM|PM|a\.m\.|p\.m\.)$/i, '')
  const date = now
    ? now.toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' })
    : ''

  const lockPhone = () => {
    setLocked(true)
    setScreen('home')
  }

  // Pointer-following 3D tilt
  const pointerX = useMotionValue(0)
  const pointerY = useMotionValue(0)
  const rotateX = useSpring(useTransform(pointerY, [-0.5, 0.5], [4, -4]), {
    stiffness: 140,
    damping: 22,
  })
  const rotateY = useSpring(useTransform(pointerX, [-0.5, 0.5], [-5, 5]), {
    stiffness: 140,
    damping: 22,
  })

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (reduceMotion || e.pointerType !== 'mouse') return
    const rect = e.currentTarget.getBoundingClientRect()
    pointerX.set((e.clientX - rect.left) / rect.width - 0.5)
    pointerY.set((e.clientY - rect.top) / rect.height - 0.5)
  }

  const resetTilt = () => {
    pointerX.set(0)
    pointerY.set(0)
  }

  return (
    <motion.div
      className="relative flex justify-center [perspective:1000px]"
      initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 36 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-80px' }}
      transition={{ duration: 0.6, ease: 'easeOut' }}
      onPointerMove={handlePointerMove}
      onPointerLeave={resetTilt}
    >
      {/* Floor shadow for depth */}
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-5 left-1/2 h-6 w-40 -translate-x-1/2 rounded-[50%] bg-black/60 blur-xl"
      />

      <motion.div
        className="relative"
        style={{
          rotateX: reduceMotion ? 0 : rotateX,
          rotateY: reduceMotion ? 0 : rotateY,
          transformPerspective: 1000,
        }}
      >
        <div className="iphone-frame group">
          {/* Dynamic Island */}
          <div className="dynamic-island" />

          <div className="iphone-screen">
            {/* Status bar */}
            <div
              className="pointer-events-none absolute inset-x-0 top-0 z-30 flex items-center justify-between px-3 pt-1.5 text-[9px] font-semibold text-white drop-shadow-[0_1px_1px_rgba(0,0,0,0.8)]"
              style={{ fontFamily: appleFont }}
            >
              <span className="tabular-nums">{locked ? '' : time}</span>
              <span className="flex items-center gap-1">
                <FaSignal className="h-2 w-2" />
                <FaWifi className="h-2 w-2" />
                <FaBatteryFull className="h-2.5 w-2.5" />
              </span>
            </div>

            {/* App layer */}
            <div className="absolute inset-0" inert={locked} aria-hidden={locked}>
              <AnimatePresence mode="wait" initial={false}>
                {screen === 'home' && (
                  <motion.div
                    key="home"
                    className="absolute inset-0 overflow-hidden bg-black"
                    initial={{ opacity: 0, scale: 1.03 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.98 }}
                    transition={screenTransition}
                  >
                    <Image
                      src={sanityImageUrl(coverImage, 520)}
                      alt=""
                      fill
                      unoptimized
                      className="object-cover brightness-[0.6]"
                      sizes="(max-width: 768px) 200px, 260px"
                    />
                    <div className="absolute inset-0 bg-gradient-to-b from-black/45 via-black/20 to-black/70" />

                    <div className="relative flex h-full flex-col px-4 pt-14 pb-8">
                      {/* Clock widget */}
                      <div className="mb-6 text-center" style={{ fontFamily: appleFont }}>
                        <div className="text-[10px] font-semibold tracking-tight text-white/85">
                          {date}
                        </div>
                        <div className="mt-0.5 text-[44px] font-extralight leading-none tracking-[-0.04em] tabular-nums text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.6)]">
                          {time}
                        </div>
                      </div>

                      {/* App grid */}
                      <div className="grid grid-cols-4 gap-x-2 gap-y-4">
                        <AppIcon
                          label="Photos"
                          icon={FaImage}
                          gradient="from-amber-300 via-rose-400 to-fuchsia-500"
                          onClick={() => setScreen('photos')}
                        />
                        <AppIcon
                          label="Terminal"
                          icon={FaTerminal}
                          gradient="from-neutral-700 to-neutral-950"
                          onClick={() => setScreen('info')}
                        />
                        {project.githubLink && (
                          <AppIcon
                            label="GitHub"
                            icon={FaGithub}
                            gradient="from-neutral-600 to-neutral-900"
                            href={project.githubLink}
                          />
                        )}
                        {project.demoLink && (
                          <AppIcon
                            label="Demo"
                            icon={FaExternalLinkAlt}
                            gradient="from-sky-400 to-blue-700"
                            href={project.demoLink}
                          />
                        )}
                        <AppIcon
                          label="Lock"
                          icon={FaLock}
                          gradient="from-neutral-500 to-neutral-800"
                          onClick={lockPhone}
                        />
                      </div>

                      {/* Page dots */}
                      <div className="mt-auto flex justify-center gap-1.5">
                        <span className="h-1.5 w-1.5 rounded-full bg-white" />
                        <span className="h-1.5 w-1.5 rounded-full bg-white/35" />
                      </div>
                    </div>
                  </motion.div>
                )}

                {screen === 'photos' && (
                  <motion.div
                    key="photos"
                    className="absolute inset-0 bg-black"
                    initial={{ opacity: 0, scale: 1.03 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.98 }}
                    transition={screenTransition}
                  >
                    {allImages.length > 1 ? (
                      <ImageCarousel
                        images={allImages}
                        alt={project.title}
                        paused={locked}
                        controlsBottomClass="bottom-7"
                      />
                    ) : (
                      <Image
                        src={sanityImageUrl(coverImage, 520)}
                        alt={project.title}
                        fill
                        unoptimized
                        className="object-cover"
                        sizes="(max-width: 768px) 200px, 260px"
                      />
                    )}
                    <div className="pointer-events-none absolute inset-x-0 top-0 h-10 bg-gradient-to-b from-black/60 to-transparent" />
                    <button
                      type="button"
                      onClick={() => setScreen('home')}
                      aria-label="Back to home screen"
                      className="absolute left-2 top-6 z-20 flex cursor-pointer items-center gap-1 rounded-full border border-white/20 bg-black/40 px-2 py-1 text-[8px] text-white/85 backdrop-blur-sm transition-colors hover:border-white/50 hover:text-white"
                    >
                      <FaChevronLeft className="h-2 w-2" /> home
                    </button>
                  </motion.div>
                )}

                {screen === 'info' && (
                  <motion.div
                    key="info"
                    className="absolute inset-0 flex flex-col bg-[#0b0b0c]"
                    initial={{ opacity: 0, scale: 1.03 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.98 }}
                    transition={screenTransition}
                  >
                    <div className="min-h-0 flex-1 overflow-y-auto px-4 pt-9 pb-9 font-mono">
                      <button
                        type="button"
                        onClick={() => setScreen('home')}
                        aria-label="Back to home screen"
                        className="mb-3 flex cursor-pointer items-center gap-1 text-[8px] text-white/55 transition-colors hover:text-white"
                      >
                        <FaChevronLeft className="h-2 w-2" /> home
                      </button>
                      <p className="text-[8px] text-white/50">~/projects/{slug}</p>
                      <h3 className="mt-1 text-[13px] text-white">{project.title}</h3>
                      <p className="mt-2 text-[9px] leading-relaxed text-white/75">
                        {project.description}
                      </p>

                      <div className="mt-3 flex flex-wrap gap-1">
                        {project.technologies.map((tech) => (
                          <span
                            key={tech}
                            className="terminal-tag text-[7px] px-1 py-0.5"
                            style={{
                              borderColor: techColors[tech] || '#666',
                              color: techColors[tech] || '#666',
                            }}
                          >
                            {tech}
                          </span>
                        ))}
                      </div>

                      <div className="mt-4 space-y-1.5 border-t border-white/10 pt-3 text-[8px]">
                        {project.githubLink && (
                          <a
                            href={project.githubLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-1 text-[#00bfff] hover:text-white"
                          >
                            <FaGithub className="h-2 w-2" /> ./code
                          </a>
                        )}
                        {project.demoLink && (
                          <a
                            href={project.demoLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-1 text-[#00bfff] hover:text-white"
                          >
                            <FaExternalLinkAlt className="h-2 w-2" /> ./demo
                          </a>
                        )}
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Home gesture */}
              {screen === 'home' ? (
                <div
                  aria-hidden
                  className="pointer-events-none absolute inset-x-0 bottom-1.5 z-30 flex justify-center"
                >
                  <span className="h-1 w-24 rounded-full bg-white/80" />
                </div>
              ) : (
                <HomeIndicator onHome={() => setScreen('home')} />
              )}
            </div>

            {/* Lock screen */}
            <AnimatePresence>
              {locked && (
                <motion.div
                  key="lock-screen"
                  className="absolute inset-0 z-20 overflow-hidden"
                  initial={false}
                  exit={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 1.03 }}
                  transition={{ duration: 0.35, ease: 'easeOut' }}
                >
                  {/* Wallpaper */}
                  <span aria-hidden className="absolute inset-0">
                    <Image
                      src={sanityImageUrl(coverImage, 520)}
                      alt=""
                      fill
                      unoptimized
                      className="object-cover brightness-[0.55]"
                      sizes="(max-width: 768px) 200px, 260px"
                    />
                    <span className="absolute inset-0 bg-gradient-to-b from-black/40 via-black/10 to-black/60" />
                  </span>

                  {/* Unlock surface (tap or swipe up) */}
                  <motion.button
                    type="button"
                    onClick={() => setLocked(false)}
                    aria-label={`Unlock ${project.title} preview`}
                    className="relative z-10 flex h-full w-full cursor-pointer flex-col items-center px-4 pt-11 pb-2 text-white"
                    drag="y"
                    dragConstraints={{ top: 0, bottom: 0 }}
                    dragElastic={0.35}
                    onDragEnd={(_, info) => {
                      if (info.offset.y < -40 || info.velocity.y < -400) setLocked(false)
                    }}
                  >
                    <span className="block text-center" style={{ fontFamily: appleFont }}>
                      <span className="block text-[11px] font-semibold tracking-[-0.01em] text-white/90">
                        {date}
                      </span>
                      <span className="mt-1 block text-[56px] font-extralight leading-[0.95] tracking-[-0.045em] tabular-nums">
                        {time}
                      </span>
                    </span>

                    {/* iOS utility buttons */}
                    <span aria-hidden className="mt-auto flex w-full items-center justify-between px-3">
                      <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white/15 text-white shadow-lg backdrop-blur-md">
                        <FaLightbulb className="h-4 w-4" />
                      </span>
                      <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white/15 text-white shadow-lg backdrop-blur-md">
                        <FaCamera className="h-4 w-4" />
                      </span>
                    </span>

                    {/* Home indicator */}
                    <span aria-hidden className="mx-auto mt-2 h-1 w-24 rounded-full bg-white/85" />
                  </motion.button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Glass reflection */}
          <div aria-hidden className="iphone-glare" />

          {/* Side buttons */}
          <div className="iphone-button iphone-button-power" />
          <div className="iphone-button iphone-button-volume-up" />
          <div className="iphone-button iphone-button-volume-down" />
          <div className="iphone-button iphone-button-action" />
        </div>
      </motion.div>
    </motion.div>
  )
}
