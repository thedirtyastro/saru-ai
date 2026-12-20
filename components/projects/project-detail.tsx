"use client";

import { ArrowUpRight } from "lucide-react";
import { GithubIcon } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { ProjectCover } from "./project-cover";
import type { Project } from "@/data/schema";
import { useUI } from "@/store/ui-store";

const host = (u: string) => u.replace(/^https?:\/\//, "").replace(/\/$/, "");

export function ProjectDetail({ project, onAsk }: { project: Project; onAsk: () => void }) {
  const askChat = useUI((s) => s.askChat);
  return (
    <div>
      {project.cover && (
        <div className="relative -mx-6 -mt-6 mb-6 aspect-[16/9] overflow-hidden rounded-t-2xl border-b border-line sm:-mx-8 sm:-mt-8">
          <ProjectCover project={project} sizes="(min-width: 768px) 720px, 100vw" />
        </div>
      )}
      <p className="text-sm text-faint">
        {project.kind}
        {project.year ? ` · ${project.year}` : ""}
        {project.role ? ` · ${project.role}` : ""}
      </p>
      <DialogTitle className="display mt-1.5 text-4xl">{project.title}</DialogTitle>
      <DialogDescription className="mt-3 max-w-xl leading-relaxed text-muted">{project.summary}</DialogDescription>

      {project.highlights.length > 0 && (
        <section className="mt-7">
          <h3 className="text-sm font-medium text-fg">What I did</h3>
          <ul className="mt-2 space-y-1.5 text-[0.95rem] text-muted">
            {project.highlights.map((h) => (
              <li key={h} className="flex gap-2.5"><span aria-hidden="true" className="mt-[0.6rem] h-px w-2.5 shrink-0 bg-faint" />{h}</li>
            ))}
          </ul>
        </section>
      )}

      {project.technologies.length > 0 && (
        <p className="mt-6 text-sm text-faint">
          <span className="text-muted">Stack: </span>
          {project.technologies.join(", ")}
        </p>
      )}

      <div className="mt-8 flex flex-wrap gap-3 border-t border-line pt-6">
        {project.liveUrl && (
          <Button asChild variant="gradient">
            <a href={project.liveUrl} target="_blank" rel="noopener noreferrer">{host(project.liveUrl)} <ArrowUpRight /><span className="sr-only">(opens in a new tab)</span></a>
          </Button>
        )}
        {project.githubUrl && (
          <Button asChild variant="outline">
            <a href={project.githubUrl} target="_blank" rel="noopener noreferrer"><GithubIcon className="size-4" /> Source<span className="sr-only">(opens in a new tab)</span></a>
          </Button>
        )}
        <Button variant="ghost" onClick={() => { onAsk(); askChat(`Tell me more about ${project.title}.`); }}>
          Ask a question about it
        </Button>
      </div>
    </div>
  );
}
