'use client'

import { useState } from 'react'
import Image from 'next/image'
import { FaGithub, FaExternalLinkAlt } from 'react-icons/fa'
import { techColors } from '@/lib/constants'
import { sanityImageUrl } from '@/lib/image'
import type { Project } from '@/types'
import ImageCarousel from './ImageCarousel'

interface ProjectPhoneProps {
  project: Project
}

export default function ProjectPhone({ project }: ProjectPhoneProps) {
  const [active, setActive] = useState(false)
  const allImages = [project.image, ...(project.images || [])].filter(Boolean)
  const coverImage = allImages[0] ?? '/3d/screen.webp'

  return (
    <div
      className="iphone-frame group"
      onClick={() => setActive((prev) => !prev)}
      onMouseEnter={() => setActive(true)}
      onMouseLeave={() => setActive(false)}
    >
      {/* Dynamic Island */}
      <div className="dynamic-island" />
      
      {/* Screen content */}
      <div className="iphone-screen">
        {/* Full-bleed project image or carousel */}
        <div className="absolute inset-0">
          {allImages.length > 1 ? (
            <ImageCarousel images={allImages} alt={project.title} />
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
        </div>
        
        {/* Persistent gradient for readability */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-black/10" />

        {/* Extra dark on active */}
        <div className={`absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent transition-opacity duration-300 ${active ? 'opacity-100' : 'opacity-0'}`} />
        
        {/* Project info - hidden by default, shown on hover/tap or keyboard focus */}
        <div className={`absolute inset-x-0 bottom-0 p-3 flex flex-col justify-end h-[60%] transition-all duration-300 group-focus-within:opacity-100 group-focus-within:translate-y-0 ${active ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2'}`}>
          <div className="text-[8px] text-white/80 mb-1 font-mono truncate">
            drwxr-xr-x  hollali  hollali  <span className="text-white/90">{project.title.toLowerCase().replace(/\s+/g, '-')}</span>
          </div>
          <h3 className="text-xs font-mono text-white mb-1 line-clamp-1">
            {project.title}
          </h3>
          <p className="text-[9px] text-white/85 mb-2 line-clamp-2 leading-relaxed">
            {project.description}
          </p>
          <div className="flex flex-wrap gap-1 mb-2">
            {project.technologies.slice(0, 3).map((tech) => (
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
            {project.technologies.length > 3 && (
              <span className="text-[7px] text-white/70">+{project.technologies.length - 3}</span>
            )}
          </div>
          <div className="flex gap-2 text-[8px]">
            {project.githubLink && (
              <a
                href={project.githubLink}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#00bfff] hover:text-[var(--terminal-accent)] flex items-center gap-0.5"
                aria-label={`${project.title} source code on GitHub`}
                onClick={(e) => e.stopPropagation()}
              >
                <FaGithub className="w-2 h-2" /> ./code
              </a>
            )}
            {project.demoLink && (
              <a
                href={project.demoLink}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#00bfff] hover:text-[var(--terminal-accent)] flex items-center gap-0.5"
                aria-label={`${project.title} live demo`}
                onClick={(e) => e.stopPropagation()}
              >
                <FaExternalLinkAlt className="w-2 h-2" /> ./demo
              </a>
            )}
          </div>
        </div>
      </div>
      
      {/* Side buttons (decorative) */}
      <div className="iphone-button iphone-button-power" />
      <div className="iphone-button iphone-button-volume-up" />
      <div className="iphone-button iphone-button-volume-down" />
      <div className="iphone-button iphone-button-action" />
    </div>
  )
}