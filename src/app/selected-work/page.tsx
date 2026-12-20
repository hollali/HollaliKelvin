"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import { useReducedMotion } from "framer-motion";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import {
  SiAmazonwebservices,
  SiAppwrite,
  SiClerk,
  SiDocker,
  SiDrizzle,
  SiExpo,
  SiFigma,
  SiFirebase,
  SiFramer,
  SiGithub,
  SiGooglemaps,
  SiJavascript,
  SiMongodb,
  SiMysql,
  SiNextdotjs,
  SiNotion,
  SiPhp,
  SiPostgresql,
  SiReact,
  SiSanity,
  SiSentry,
  SiShadcnui,
  SiSupabase,
  SiTailwindcss,
  SiTypescript,
  SiVercel,
} from "react-icons/si";
import { getProjects } from "@/contents/projects";
import { isMobileProject } from "@/lib/constants";
import { sanityImageUrl } from "@/lib/image";
import type { Project } from "@/types";
import SectionHeading from "@/app/components/SectionHeading";

const SelectedWorkScene = dynamic(
  () => import("@/app/components/three/SelectedWorkScene"),
  {
    ssr: false,
    loading: () => null,
  }
);

const PROJECT_INTERVAL = 9000;
const IMAGE_INTERVAL = 3000;

interface WorkProject extends Project {
  desc?: string;
  subdesc?: string;
  texture?: string;
}

function webProjects(projects: Project[]): WorkProject[] {
  return projects.filter(
    (project) => !isMobileProject(project.technologies ?? [])
  );
}

function projectImages(project: WorkProject): string[] {
  const images = [project.image, ...(project.images ?? [])].filter(
    (image): image is string => Boolean(image)
  );
  const unique = Array.from(new Set(images));
  return unique.length > 0 ? unique : ["/3d/screen.webp"];
}

function proxyImage(url: string): string {
  if (!url.startsWith("https://")) return url;
  const sized = sanityImageUrl(url, 1200);
  return `/_next/image?url=${encodeURIComponent(sized)}&w=1080&q=75`;
}

function techIcon(name: string): ReactNode {
  const key = name.toLowerCase().replace(/[\s._-]+/g, "");
  if (key.includes("next")) return <SiNextdotjs />;
  if (key.includes("react")) return <SiReact />;
  if (key.includes("tailwind") || key.includes("nativewind"))
    return <SiTailwindcss />;
  if (key.includes("typescript")) return <SiTypescript />;
  if (key.includes("javascript")) return <SiJavascript />;
  if (key.includes("neon") || key.includes("postgres") || key.includes("neondb"))
    return <SiPostgresql />;
  if (key.includes("clerk")) return <SiClerk />;
  if (key.includes("appwrite")) return <SiAppwrite />;
  if (key.includes("firebase")) return <SiFirebase />;
  if (key.includes("sanity")) return <SiSanity />;
  if (key.includes("expo")) return <SiExpo />;
  if (key.includes("shadcn")) return <SiShadcnui />;
  if (key.includes("drizzle")) return <SiDrizzle />;
  if (key.includes("vercel")) return <SiVercel />;
  if (key.includes("php")) return <SiPhp />;
  if (key.includes("mysql")) return <SiMysql />;
  if (key.includes("maps")) return <SiGooglemaps />;
  if (key.includes("sentry")) return <SiSentry />;
  if (key.includes("supabase")) return <SiSupabase />;
  if (key.includes("mongo")) return <SiMongodb />;
  if (key.includes("docker")) return <SiDocker />;
  if (key.includes("aws") || key.includes("amazon"))
    return <SiAmazonwebservices />;
  if (key.includes("github")) return <SiGithub />;
  if (key.includes("figma")) return <SiFigma />;
  if (key.includes("framer")) return <SiFramer />;
  if (key.includes("notion")) return <SiNotion />;
  return null;
}

function TechBadge({ name, large = false }: { name: string; large?: boolean }) {
  const icon = techIcon(name);
  return (
    <span
      title={name}
      aria-label={name}
      className={`tech-badge flex items-center justify-center rounded ${
        large ? "h-11 w-11 text-xl" : "h-8 w-8 text-sm"
      }`}
    >
      {icon ?? <span className="text-[10px] uppercase">{name.slice(0, 2)}</span>}
    </span>
  );
}

export default function SelectedWorkPage({
  initial,
}: {
  initial?: Project[];
} = {}) {
  const [projects, setProjects] = useState<WorkProject[]>(() =>
    webProjects(initial ?? [])
  );
  const [loading, setLoading] = useState(initial === undefined);
  const [selectedProjectIndex, setSelectedProjectIndex] = useState(0);
  const [hovered, setHovered] = useState(false);
  const [manuallyPaused, setManuallyPaused] = useState(false);
  const reduceMotion = useReducedMotion();
  const paused = hovered || manuallyPaused || Boolean(reduceMotion);

  useEffect(() => {
    getProjects()
      .then((data) => setProjects(webProjects(data)))
      .catch(() => undefined)
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    setSelectedProjectIndex((index) =>
      index >= projects.length ? 0 : index
    );
  }, [projects.length]);

  const projectCount = projects.length;

  useEffect(() => {
    if (paused || projectCount < 2) return;
    const timer = setTimeout(() => {
      setSelectedProjectIndex((index) => (index + 1) % projectCount);
    }, PROJECT_INTERVAL);
    return () => clearTimeout(timer);
  }, [paused, projectCount, selectedProjectIndex]);

  const handleNavigation = (direction: "previous" | "next") => {
    setSelectedProjectIndex((prevIndex) => {
      if (direction === "previous") {
        return prevIndex === 0 ? projectCount - 1 : prevIndex - 1;
      }
      return prevIndex === projectCount - 1 ? 0 : prevIndex + 1;
    });
  };

  const currentProject = projects[selectedProjectIndex];

  useGSAP(() => {
    if (!currentProject) return;
    gsap.fromTo(
      ".animatedText",
      { opacity: 0 },
      { opacity: 1, duration: 0.6, stagger: 0.12, ease: "power2.inOut" }
    );
  }, [selectedProjectIndex, currentProject]);

  const sceneImages = useMemo(() => {
    if (!currentProject) return ["/3d/screen.webp"];
    return projectImages(currentProject).map(proxyImage);
  }, [currentProject]);

  if (!currentProject) {
    return (
      <section className="py-12">
        <div className="max-w-6xl mx-auto px-4">
          <SectionHeading
            prompt="~ $ ls -la selected-work/"
            title="My Selected Work"
            description="A selection of web apps I've designed, built, and shipped."
          />
          <div className="terminal-card text-xs text-terminal-subtle font-mono">
            {loading ? (
              <>
                <span style={{ color: "var(--terminal-accent)" }}>$</span>{" "}
                fetching selected work
                <span className="terminal-loading" />
              </>
            ) : (
              <>
                <span style={{ color: "var(--terminal-accent)" }}>$</span> no web
                projects found
              </>
            )}
          </div>
        </div>
      </section>
    );
  }

  const description = currentProject.description || currentProject.desc;
  const link = currentProject.demoLink || currentProject.githubLink;
  const firstTech = currentProject.technologies?.[0];

  return (
    <section
      className="py-12"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div className="max-w-6xl mx-auto px-4">
        <SectionHeading
          prompt="~ $ ls -la selected-work/"
          title="My Selected Work"
          description="A selection of web apps I've designed, built, and shipped."
          action={
            <span className="text-[11px] font-mono text-terminal-subtle">
              [{String(selectedProjectIndex + 1).padStart(2, "0")} /{" "}
              {String(projectCount).padStart(2, "0")}]
            </span>
          }
        />

        <div className="grid lg:grid-cols-2 grid-cols-1 gap-6 w-full items-stretch">
          <div className="terminal-card relative flex flex-col gap-5 overflow-hidden sm:p-8">
            <div className="flex items-center justify-between">
              <div
                className="flex h-11 w-11 items-center justify-center rounded-lg border"
                style={{
                  borderColor: "var(--color-terminal-border)",
                  color: "var(--terminal-accent)",
                  background: "var(--color-terminal-bg)",
                }}
              >
                {firstTech ? (
                  techIcon(firstTech) ?? (
                    <span className="text-xs uppercase">
                      {firstTech.slice(0, 2)}
                    </span>
                  )
                ) : (
                  <span className="text-xs uppercase">HW</span>
                )}
              </div>
              <span className="text-[10px] font-mono text-terminal-subtle">
                {String(selectedProjectIndex + 1).padStart(2, "0")} /{" "}
                {String(projectCount).padStart(2, "0")}
              </span>
            </div>

            <div className="flex flex-col gap-3">
              <p className="animatedText text-xl font-semibold text-terminal-text">
                {currentProject.title}
              </p>
              {description && (
                <p className="animatedText text-sm leading-relaxed text-terminal-subtle">
                  {description}
                </p>
              )}
              {currentProject.subdesc && (
                <p className="animatedText text-sm leading-relaxed text-terminal-subtle">
                  {currentProject.subdesc}
                </p>
              )}
            </div>

            <div className="mt-auto flex flex-col gap-5">
              <div className="flex flex-wrap items-center gap-2">
                {currentProject.technologies?.map((tag) => (
                  <TechBadge key={tag} name={tag} />
                ))}
              </div>

              <div className="flex items-center justify-between gap-4 flex-wrap">
                {link ? (
                  <a
                    className="flex items-center gap-2 text-xs text-terminal-subtle transition-colors hover:text-[var(--terminal-accent)]"
                    href={link}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Check Live Site
                    <Image
                      src="/assets/arrow-up.png"
                      alt=""
                      aria-hidden="true"
                      width={12}
                      height={12}
                      className="w-3 h-3"
                    />
                  </a>
                ) : (
                  <span />
                )}

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    aria-label={manuallyPaused ? "Resume automatic slideshow" : "Pause automatic slideshow"}
                    aria-pressed={manuallyPaused}
                    className="terminal-btn flex h-9 w-9 items-center justify-center p-0 text-[10px]"
                    onClick={() => setManuallyPaused((prev) => !prev)}
                  >
                    {manuallyPaused ? "▶" : "❚❚"}
                  </button>
                  <button
                    type="button"
                    aria-label="Previous project"
                    className="terminal-btn flex h-9 w-9 items-center justify-center p-0"
                    onClick={() => handleNavigation("previous")}
                  >
                    <Image src="/assets/left-arrow.png" alt="" width={14} height={14} className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    aria-label="Next project"
                    className="terminal-btn flex h-9 w-9 items-center justify-center p-0"
                    onClick={() => handleNavigation("next")}
                  >
                    <Image
                      src="/assets/right-arrow.png"
                      alt=""
                      width={14}
                      height={14}
                      className="w-3.5 h-3.5"
                    />
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className="h-80 overflow-hidden rounded-lg border bg-[#0a0a0a] sm:h-96 lg:h-auto lg:min-h-[420px]">
            <SelectedWorkScene
              images={sceneImages}
              imageInterval={IMAGE_INTERVAL}
              paused={paused}
              link={link}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
