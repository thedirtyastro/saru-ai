"use client";

import { ArrowUpRight } from "lucide-react";
import { ProjectCover } from "@/components/projects/project-cover";
import type { Project } from "@/data/schema";
import { useUI } from "@/store/ui-store";

export function ProjectMini({ project }: { project: Project }) {
  const showProject = useUI((s) => s.showProject);
  return (
    <div className="group relative flex items-center gap-3 rounded-lg border border-line p-2.5 transition-colors hover:border-line-strong">
      <div className="relative h-12 w-[4.5rem] shrink-0 overflow-hidden rounded-md border border-line text-sm">
        <ProjectCover project={project} sizes="80px" />
      </div>
      <div className="min-w-0 flex-1">
        <button onClick={() => showProject(project.slug)} className="block max-w-full truncate text-left text-sm text-fg after:absolute after:inset-0 after:z-0 focus-visible:after:rounded-lg focus-visible:after:outline-2 focus-visible:after:outline-cyan">
          {project.title}
        </button>
        <p className="truncate text-xs text-faint">{project.kind}{project.year ? `, ${project.year}` : ""}</p>
      </div>
      {project.liveUrl ? (
        <a href={project.liveUrl} target="_blank" rel="noopener noreferrer" aria-label={`Open ${project.title} (opens in a new tab)`} className="relative z-10 inline-flex size-10 shrink-0 items-center justify-center rounded-lg text-faint hover:bg-white/5 hover:text-fg">
          <ArrowUpRight className="size-4" />
        </a>
      ) : null}
    </div>
  );
}
