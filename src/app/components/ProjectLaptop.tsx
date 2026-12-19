'use client'

import { useState } from 'react'
import dynamic from 'next/dynamic'
import Image from 'next/image'
import { FaGithub, FaExternalLinkAlt, FaTerminal } from 'react-icons/fa'
import { techColors } from '@/lib/constants'
import { sanityImageUrl } from '@/lib/image'
import type { Project } from '@/types'
import { useSceneEnabled } from './three/useSceneEnabled'
import SceneErrorBoundary from './three/SceneErrorBoundary'
import type { RgbMode } from './three/ProjectLaptopScene'

const ProjectLaptopScene = dynamic(() => import('./three/ProjectLaptopScene'), {
  ssr: false,
  loading: () => null,
})

function textureSource(url: string): string {
  if (!url.startsWith('https://')) return url
  const sized = sanityImageUrl(url, 1200)
  return `/_next/image?url=${encodeURIComponent(sized)}&w=1080&q=75`
}

function Preview({ image, title }: { image: string; title: string }) {
  return (
    <div className="relative h-full w-full p-4">
      <Image
        src={sanityImageUrl(image, 1200)}
        alt={`${title} preview`}
        fill
        unoptimized
        className="object-contain"
        sizes="(max-width: 768px) 100vw, 50vw"
      />
    </div>
  )
}

export default function ProjectLaptop({ project }: { project: Project }) {
  const enabled = useSceneEnabled()
  const [detailsOpen, setDetailsOpen] = useState(false)
  const [rgbMode, setRgbMode] = useState<RgbMode>('rainbow')
  const allImages = [project.image, ...(project.images || [])].filter(Boolean)
  const coverImage = allImages[0] ?? '/3d/screen.webp'
  const link = project.demoLink || project.githubLink
  const firstTech = project.technologies[0]
  const accent = (firstTech && techColors[firstTech]) || '#00ff41'

  const cycleRgb = () =>
    setRgbMode((mode) =>
      mode === 'rainbow' ? 'breathing' : mode === 'breathing' ? 'off' : 'rainbow'
    )

  const chipClass =
    'flex cursor-pointer items-center gap-1 rounded border border-white/15 bg-black/60 px-2 py-1 font-mono text-[10px] text-white/75 backdrop-blur-sm transition-colors hover:border-white/40 hover:text-white'

  return (
    <div className="w-full">
      {/* Standalone laptop, like the phone */}
      <div className="relative aspect-[4/3] w-full">
        <div className="absolute inset-0" aria-hidden={enabled}>
          {enabled ? (
            <SceneErrorBoundary
              fallback={<Preview image={coverImage} title={project.title} />}
            >
              <ProjectLaptopScene
                image={textureSource(coverImage)}
                link={link}
                accent={accent}
                title={project.title}
                description={project.description}
                technologies={project.technologies}
                githubLink={project.githubLink}
                demoLink={project.demoLink}
                detailsOpen={detailsOpen}
                rgbMode={rgbMode}
                onRgbToggle={cycleRgb}
              />
            </SceneErrorBoundary>
          ) : (
            <Preview image={coverImage} title={project.title} />
          )}
        </div>

        <div className="absolute right-1 bottom-1 z-10 flex items-center gap-1">
          <button
            type="button"
            onClick={cycleRgb}
            aria-label={`RGB lighting: ${rgbMode}. Change mode`}
            className={chipClass}
          >
            rgb: {rgbMode}
          </button>
          <button
            type="button"
            onClick={() => setDetailsOpen((open) => !open)}
            aria-expanded={detailsOpen}
            className={chipClass}
          >
            <FaTerminal className="h-3 w-3" /> {detailsOpen ? 'close' : 'details'}
          </button>
        </div>
      </div>

      {/* Details for screen readers and non-3D fallbacks */}
      {detailsOpen && enabled && (
        <div className="sr-only">
          <p>{project.title}</p>
          <p>{project.description}</p>
          <p>Stack: {project.technologies.join(', ')}</p>
          {project.githubLink && <p>Code: {project.githubLink}</p>}
          {project.demoLink && <p>Demo: {project.demoLink}</p>}
        </div>
      )}
      {detailsOpen && !enabled && (
        <div className="mt-2 border border-[#2a2a2a] bg-[#0b0b0c] p-3 font-mono text-[10px] leading-relaxed text-terminal-subtle">
          <p className="text-[var(--terminal-accent)]">$ cat about.txt</p>
          <p className="text-terminal-text">{project.title}</p>
          <p>{project.description}</p>
          <p className="mt-2 text-[var(--terminal-accent)]">$ stack --list</p>
          <p>{project.technologies.join(' · ')}</p>
        </div>
      )}

      <div className="mt-3 flex items-center justify-between gap-3 font-mono text-[10px] text-terminal-subtle">
        <span className="truncate">{project.title}</span>
        <span className="flex shrink-0 items-center gap-3">
          {project.githubLink && (
            <a
              href={project.githubLink}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1 transition-colors hover:text-[var(--terminal-accent)]"
              aria-label={`${project.title} source code on GitHub`}
            >
              <FaGithub className="h-3 w-3" /> code
            </a>
          )}
          {project.demoLink && (
            <a
              href={project.demoLink}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1 transition-colors hover:text-[var(--terminal-accent)]"
              aria-label={`${project.title} live demo`}
            >
              <FaExternalLinkAlt className="h-3 w-3" /> demo
            </a>
          )}
        </span>
      </div>
    </div>
  )
}
