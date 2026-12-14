"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { useEffect, useMemo, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import type { Project } from "@/types";
import { sanityImageUrl } from "@/lib/image";
import { isMobileProject } from "@/lib/constants";
import SectionHeading from "../SectionHeading";
import SceneErrorBoundary from "./SceneErrorBoundary";
import { useSceneEnabled } from "./useSceneEnabled";

const ProjectScreenScene = dynamic(() => import("./ProjectScreenScene"), {
  ssr: false,
  loading: () => null,
});

function textureSource(url: string): string {
  if (!url.startsWith("https://")) return url;
  return `/_next/image?url=${encodeURIComponent(url)}&w=1080&q=75`;
}

function StaticPreview({ image, title }: { image: string; title: string }) {
  return (
    <div className="relative h-full w-full">
      <Image
        src={image}
        alt={`${title} preview`}
        fill
        unoptimized
        sizes="(max-width: 768px) 100vw, 60vw"
        className="object-contain p-4"
      />
    </div>
  );
}

export default function ProjectScreenShowcase({
  projects,
}: {
  projects: Project[];
}) {
  const enabled = useSceneEnabled(768);
  const section = useRef<HTMLElement>(null);
  const [inView, setInView] = useState(false);
  const [active, setActive] = useState(0);
  const [hovered, setHovered] = useState(false);
  const [manuallyPaused, setManuallyPaused] = useState(false);
  const reduceMotion = useReducedMotion();
  const paused = hovered || manuallyPaused || Boolean(reduceMotion);
  const showcaseProjects = useMemo(
    () =>
      projects
        .filter((project) => project.image && !isMobileProject(project.technologies))
        .slice(0, 5),
    [projects]
  );
  const images = useMemo(
    () =>
      showcaseProjects.map((project) =>
        textureSource(sanityImageUrl(project.image, 1024, 75))
      ),
    [showcaseProjects]
  );

  useEffect(() => {
    const element = section.current;
    if (!element || !enabled) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          observer.disconnect();
        }
      },
      { rootMargin: "200px" }
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [enabled]);

  useEffect(() => {
    if (!inView || paused || images.length < 2) return;
    const timer = setInterval(() => {
      setActive((current) => (current + 1) % images.length);
    }, 4500);
    return () => clearInterval(timer);
  }, [inView, paused, images.length]);

  if (showcaseProjects.length === 0) return null;

  const current = showcaseProjects[active % showcaseProjects.length];
  const sceneActive = enabled && inView;

  return (
    <section ref={section} className="py-12">
      <div className="max-w-6xl mx-auto px-4">
        <SectionHeading
          prompt="$ ./render_projects --display=3d"
          title="Projects on the Big Screen"
          description="Web apps I have built, rendered live on a 3D monitor."
        />
        <div
          className="terminal-card grid gap-6 p-4! md:grid-cols-[1.25fr_0.75fr] md:p-6!"
          onMouseEnter={() => setHovered(true)}
          onMouseLeave={() => setHovered(false)}
        >
          <div className="relative h-[300px] md:h-[420px] overflow-hidden rounded border border-[#2a2a2a] bg-[#0a0a0a]">
            {sceneActive ? (
              <SceneErrorBoundary
                fallback={<StaticPreview image={images[active]} title={current.title} />}
              >
                <ProjectScreenScene images={images} activeIndex={active} />
              </SceneErrorBoundary>
            ) : (
              <StaticPreview image={images[active]} title={current.title} />
            )}
          </div>
          <div className="min-w-0">
            <p className="text-[10px] text-terminal-muted font-mono uppercase tracking-wider mb-3">
              $ cat projects/display.list
            </p>
            <div className="flex flex-col gap-2">
              {showcaseProjects.map((project, index) => (
                <button
                  key={project.title}
                  type="button"
                  onClick={() => setActive(index)}
                  aria-pressed={active === index}
                  className="terminal-btn text-left text-xs cursor-pointer w-full px-3 py-2"
                  style={{
                    borderColor:
                      active === index
                        ? "var(--terminal-accent)"
                        : "var(--color-terminal-border)",
                    color: active === index ? "var(--terminal-accent)" : "#999",
                  }}
                >
                  [{String(index + 1).padStart(2, "0")}] {project.title}
                </button>
              ))}
            </div>
            <div className="mt-4 flex items-center justify-between gap-3">
              <p className="text-[11px] text-terminal-subtle">
                {sceneActive
                  ? "drag to view · auto-rotating showcase"
                  : "static preview · 3D view needs a larger screen and motion enabled"}
              </p>
              {images.length > 1 && (
                <button
                  type="button"
                  onClick={() => setManuallyPaused((prev) => !prev)}
                  aria-label={manuallyPaused ? "Resume automatic slideshow" : "Pause automatic slideshow"}
                  aria-pressed={manuallyPaused}
                  className="terminal-btn shrink-0 px-2 py-1 text-[10px]"
                >
                  {manuallyPaused ? "resume" : "pause"}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
