"use client";

import { ArrowUpRight } from "lucide-react";
import { GithubIcon } from "@/components/icons";
import { ProjectCover } from "./project-cover";
import type { Project, ProjectCategory } from "@/data/schema";
import { cn } from "@/lib/utils";

export const CATEGORY_LABEL: Record<ProjectCategory, string> = { web3: "Web3", fintech: "Fintech", product: "My products", website: "Freelance sites" };

const host = (u: string) => u.replace(/^https?:\/\//, "").replace(/\/$/, "");

/** Screenshot card, for projects that have something to look at. */
export function ProjectCard({ project, onOpen, large = false, priority = false }: { project: Project; onOpen: (p: Project) => void; large?: boolean; priority?: boolean }) {
  return (
    <article className="group relative flex h-full flex-col">
      <div className={cn("relative overflow-hidden rounded-lg border border-line bg-ink-850", large ? "aspect-[2/1]" : "aspect-[16/10]")}>
        <ProjectCover project={project} priority={priority} sizes={large ? "(min-width: 1024px) 900px, 100vw" : "(min-width: 1024px) 440px, 100vw"} />
      </div>
      <div className="mt-4 flex items-baseline justify-between gap-4">
        <h3 className={cn("font-medium text-fg", large ? "text-xl" : "text-[1.05rem]")}>
          <button onClick={() => onOpen(project)} className="text-left after:absolute after:inset-0 after:z-0 focus-visible:after:rounded-lg focus-visible:after:outline-2 focus-visible:after:outline-cyan">
            {project.title}
          </button>
        </h3>
        {project.year && <span className="shrink-0 font-mono text-xs text-faint">{project.year}</span>}
      </div>
      <p className="text-sm text-faint">{project.kind}{project.role ? ` · ${project.role}` : ""}</p>
      <p className={cn("mt-2 text-[0.95rem] leading-relaxed text-muted", large && "max-w-2xl")}>{project.summary}</p>
      {(project.liveUrl || project.githubUrl) && (
        <div className="relative z-10 mt-3 flex flex-wrap items-center gap-x-5 gap-y-1 text-sm">
          {project.liveUrl && (
            <a href={project.liveUrl} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-8 items-center gap-1 text-fg underline decoration-line-strong underline-offset-4 hover:decoration-fg">
              {host(project.liveUrl)} <ArrowUpRight className="size-3.5" /><span className="sr-only">(opens in a new tab)</span>
            </a>
          )}
          {project.githubUrl && (
            <a href={project.githubUrl} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-8 items-center gap-1.5 text-muted hover:text-fg">
              <GithubIcon className="size-3.5" /> Source<span className="sr-only"> (opens in a new tab)</span>
            </a>
          )}
        </div>
      )}
    </article>
  );
}

/** A compact row, for work without screenshots and for small freelance sites. */
export function ProjectRow({ project, onOpen }: { project: Project; onOpen: (p: Project) => void }) {
  return (
    <div className="group relative grid grid-cols-[1fr_auto] items-baseline gap-x-6 gap-y-0.5 border-t border-line py-4 sm:grid-cols-[minmax(0,14rem)_1fr_auto]">
      <h3 className="text-[0.98rem] text-fg sm:col-start-1 sm:row-start-1">
        <button onClick={() => onOpen(project)} className="text-left after:absolute after:inset-0 after:z-0 focus-visible:after:outline-2 focus-visible:after:outline-cyan">
          {project.title}
        </button>
      </h3>
      <p className="col-span-2 row-start-2 text-sm text-faint sm:col-span-1 sm:col-start-2 sm:row-start-1 sm:text-muted">{project.kind}</p>
      <div className="relative z-10 col-start-2 row-start-1 flex items-center gap-4 sm:col-start-3">
        {project.year && <span className="font-mono text-xs text-faint">{project.year}</span>}
        {project.liveUrl && (
          <a href={project.liveUrl} target="_blank" rel="noopener noreferrer" aria-label={`Visit ${project.title} (opens in a new tab)`} className="-my-2 inline-flex size-9 items-center justify-center rounded-lg text-faint hover:bg-white/5 hover:text-fg">
            <ArrowUpRight className="size-4" />
          </a>
        )}
      </div>
    </div>
  );
}
