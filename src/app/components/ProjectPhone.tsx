'use client'

import { useEffect, useId, useRef, useState } from 'react'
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
import { sanityImageUrl } from '@/lib/image'
import type { Project } from '@/types'
import ImageCarousel from './ImageCarousel'

interface ProjectPhoneProps {
  project: Project
}

const appleFont =
  '-apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", "Helvetica Neue", Helvetica, Arial, sans-serif'

type PhoneScreen = 'home' | 'photos' | 'info'

interface AppIconProps {
  label: string
  icon: IconType
  gradient: string
  onClick?: () => void
  href?: string
  layoutId?: string
}

function AppIcon({ label, icon: Icon, gradient, onClick, href, layoutId }: AppIconProps) {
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
    <motion.button
      layoutId={layoutId}
      type="button"
      onClick={onClick}
      className={`${className} cursor-pointer`}
      aria-label={label}
    >
      {inner}
    </motion.button>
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

interface PhotosAppProps {
  images: string[]
  title: string
  onHome: () => void
  paused?: boolean
}

function PhotosApp({ images, title, onHome, paused = false }: PhotosAppProps) {
  return (
    <motion.div layoutId="app-photos" className="absolute inset-0 overflow-hidden bg-black">
      {images.length > 1 ? (
        <ImageCarousel
          images={images}
          alt={title}
          paused={paused}
          controlsBottomClass="bottom-7"
        />
      ) : (
        <Image
          src={sanityImageUrl(images[0], 520)}
          alt={title}
          fill
          unoptimized
          className="object-cover"
          sizes="(max-width: 768px) 200px, 260px"
        />
      )}

      <div className="pointer-events-none absolute inset-x-0 top-0 h-10 bg-gradient-to-b from-black/60 to-transparent" />
      <button
        type="button"
        onClick={onHome}
        aria-label="Back to home screen"
        className="absolute left-2 top-6 z-20 flex cursor-pointer items-center gap-1 rounded-full border border-white/20 bg-black/40 px-2 py-1 text-[8px] text-white/85 backdrop-blur-sm transition-colors hover:border-white/50 hover:text-white"
      >
        <FaChevronLeft className="h-2 w-2" /> home
      </button>
    </motion.div>
  )
}

interface TerminalAppProps {
  project: Project
  slug: string
  onHome: () => void
}

interface TerminalLine {
  kind: 'input' | 'output'
  text: string
}

function TerminalApp({ project, slug, onHome }: TerminalAppProps) {
  const inputId = useId()
  const scrollRef = useRef<HTMLDivElement>(null)
  const [value, setValue] = useState('')
  const [lines, setLines] = useState<TerminalLine[]>([
    { kind: 'output', text: `hollali@portfolio:~$ welcome to ${project.title}` },
    { kind: 'output', text: "type 'help' to see available commands." },
  ])

  useEffect(() => {
    const el = scrollRef.current
    if (el) el.scrollTop = el.scrollHeight
  }, [lines])

  const runCommand = (raw: string) => {
    const cmd = raw.trim()
    if (!cmd) return
    setValue('')

    if (cmd === 'clear') {
      setLines([])
      return
    }
    if (cmd === 'exit') {
      onHome()
      return
    }

    const [rawName, ...args] = cmd.split(/\s+/)
    const name = rawName.toLowerCase()
    let output: string[] = []

    switch (name) {
      case 'help':
        output = [
          'available commands:',
          '  help            show this message',
          '  about           project description',
          '  stack           technologies used',
          '  ls              list files',
          '  cat <file>      read about.txt, stack.txt, links.txt',
          '  pwd             current directory',
          '  whoami          current user',
          '  github          open the source repository',
          '  demo            open the live demo',
          '  clear           clear the screen',
          '  exit            go back home',
        ]
        break
      case 'about':
        output = [project.title, '', project.description]
        break
      case 'stack':
        output = [project.technologies.join(' · ')]
        break
      case 'ls':
        output = ['about.txt  stack.txt  links.txt']
        break
      case 'pwd':
        output = [`~/projects/${slug}`]
        break
      case 'whoami':
        output = ['hollali']
        break
      case 'cat': {
        const file = args[0]
        if (!file) output = ['usage: cat <file>']
        else if (file === 'about.txt') output = [project.title, '', project.description]
        else if (file === 'stack.txt') output = [project.technologies.join(' · ')]
        else if (file === 'links.txt')
          output = [
            project.githubLink && `code: ${project.githubLink}`,
            project.demoLink && `demo: ${project.demoLink}`,
          ].filter(Boolean) as string[]
        else output = [`cat: ${file}: no such file or directory`]
        break
      }
      case 'github':
        if (project.githubLink) {
          window.open(project.githubLink, '_blank', 'noopener,noreferrer')
          output = [`opening ${project.githubLink}`]
        } else {
          output = ['no repository link for this project']
        }
        break
      case 'demo':
        if (project.demoLink) {
          window.open(project.demoLink, '_blank', 'noopener,noreferrer')
          output = [`opening ${project.demoLink}`]
        } else {
          output = ['no demo link for this project']
        }
        break
      default:
        output = [`command not found: ${rawName}. type 'help'.`]
    }

    setLines((prev) => [
      ...prev,
      { kind: 'input', text: cmd },
      ...output.map((text) => ({ kind: 'output' as const, text })),
    ])
  }

  return (
    <motion.div
      layoutId="app-terminal"
      className="absolute inset-0 flex flex-col bg-[#0b0b0c]"
    >
      <div
        ref={scrollRef}
        className="min-h-0 flex-1 overflow-y-auto px-3 pt-9 pb-3 font-mono text-[8.5px] leading-relaxed"
      >
        <button
          type="button"
          onClick={onHome}
          aria-label="Back to home screen"
          className="mb-3 flex cursor-pointer items-center gap-1 text-[8px] text-white/55 transition-colors hover:text-white"
        >
          <FaChevronLeft className="h-2 w-2" /> home
        </button>
        <p className="mb-2 text-white/45">~/projects/{slug}</p>

        {lines.map((line, index) =>
          line.kind === 'input' ? (
            <p key={index} className="mt-1 text-[#00ff41]">
              <span className="text-white/50">$</span> {line.text}
            </p>
          ) : (
            <p key={index} className="whitespace-pre-wrap text-white/75">
              {line.text}
            </p>
          )
        )}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault()
          runCommand(value)
        }}
        className="shrink-0 border-t border-white/10 px-3 pt-2 pb-8"
      >
        <label htmlFor={inputId} className="sr-only">
          Terminal command
        </label>
        <div className="flex items-center gap-1 font-mono text-[9px] text-[#00ff41]">
          <span className="shrink-0">$</span>
          <input
            id={inputId}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            placeholder="type a command…"
            className="min-w-0 flex-1 bg-transparent text-[9px] text-white caret-[#00ff41] outline-none placeholder:text-white/30"
          />
        </div>
      </form>
    </motion.div>
  )
}

export default function ProjectPhone({ project }: ProjectPhoneProps) {
  const reduceMotion = useReducedMotion()
  const [locked, setLocked] = useState(true)
  const [screenOn, setScreenOn] = useState(true)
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

  const wake = () => {
    setScreenOn(true)
    setLocked(true)
    setScreen('home')
  }

  const togglePower = () => {
    if (screenOn) setScreenOn(false)
    else wake()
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

  const isInteractionBlocked = locked || !screenOn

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
            <div className="absolute inset-0" inert={isInteractionBlocked} aria-hidden={isInteractionBlocked}>
              <AnimatePresence initial={false}>
                {screen === 'home' && (
                  <motion.div
                    key="home"
                    className="absolute inset-0 overflow-hidden bg-black"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.18 }}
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
                          layoutId="app-photos"
                          onClick={() => setScreen('photos')}
                        />
                        <AppIcon
                          label="Terminal"
                          icon={FaTerminal}
                          gradient="from-neutral-700 to-neutral-950"
                          layoutId="app-terminal"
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
                  <PhotosApp
                    key="photos"
                    images={allImages.length ? allImages : [coverImage]}
                    title={project.title}
                    onHome={() => setScreen('home')}
                    paused={locked || !screenOn}
                  />
                )}

                {screen === 'info' && (
                  <TerminalApp
                    key="info"
                    project={project}
                    slug={slug}
                    onHome={() => setScreen('home')}
                  />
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
              {locked && screenOn && (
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

            {/* Screen off */}
            {!screenOn && (
              <button
                type="button"
                onClick={wake}
                aria-label="Wake phone"
                className="absolute inset-0 z-[60] cursor-pointer bg-black"
              >
                <span
                  aria-hidden
                  className="absolute inset-0 bg-[radial-gradient(ellipse_at_30%_0%,rgba(255,255,255,0.07),transparent_55%)]"
                />
              </button>
            )}
          </div>

          {/* Glass reflection */}
          <div aria-hidden className="iphone-glare" />

          {/* Side buttons */}
          <button
            type="button"
            onClick={togglePower}
            aria-label={screenOn ? 'Turn screen off' : 'Wake phone'}
            className="iphone-button iphone-button-power cursor-pointer"
          />
          <div className="iphone-button iphone-button-volume-up" />
          <div className="iphone-button iphone-button-volume-down" />
          <div className="iphone-button iphone-button-action" />
        </div>
      </motion.div>
    </motion.div>
  )
}
