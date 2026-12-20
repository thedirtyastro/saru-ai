"use client";

import { useState } from "react";
import { ViewFrame } from "@/components/shell/view-frame";
import { ProjectCard, ProjectRow, CATEGORY_LABEL } from "@/components/projects/project-card";
import { ProjectDetail } from "@/components/projects/project-detail";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { projects } from "@/data/projects";
import type { Project, ProjectCategory } from "@/data/schema";
import { useUI } from "@/store/ui-store";
import { cn } from "@/lib/utils";

type Filter = "all" | ProjectCategory;
const FILTERS: Filter[] = ["all", "web3", "fintech", "product", "website"];

function Group({ items, onOpen, bigFirst = false, rowsOnly = false }: { items: Project[]; onOpen: (p: Project) => void; bigFirst?: boolean; rowsOnly?: boolean }) {
  const withShot = rowsOnly ? [] : items.filter((p) => p.cover);
  const rest = rowsOnly ? items : items.filter((p) => !p.cover);
  const [first, ...others] = withShot;
  return (
    <>
      {bigFirst && first && <div className="mb-12"><ProjectCard project={first} onOpen={onOpen} large priority /></div>}
      {(bigFirst ? others : withShot).length > 0 && (
        <ul className="grid gap-x-8 gap-y-12 sm:grid-cols-2">
          {(bigFirst ? others : withShot).map((p) => <li key={p.slug}><ProjectCard project={p} onOpen={onOpen} /></li>)}
        </ul>
      )}
      {rest.length > 0 && (
        <ul className={cn("border-b border-line", withShot.length > 0 && "mt-12")}>
          {rest.map((p) => <li key={p.slug}><ProjectRow project={p} onOpen={onOpen} /></li>)}
        </ul>
      )}
    </>
  );
}

export function ProjectsSection() {
  const [filter, setFilter] = useState<Filter>("all");
  // The open dialog is store state, so chat cards and other views can deep-link straight to a project.
  const { openProject, showProject } = useUI();
  const selected = projects.find((x) => x.slug === openProject) ?? null;
  const setSelected = (p: Project | null) => showProject(p ? p.slug : null);

  const work = projects.filter((p) => p.context === "work");
  const own = projects.filter((p) => p.context === "personal");
  const freelance = projects.filter((p) => p.context === "freelance");
  const visible = filter === "all" ? projects : projects.filter((p) => p.categories.includes(filter));

  return (
    <ViewFrame
      id="projects"
      eyebrow="Work"
      title="Things I've built"
      lead="Most of my professional work is frontend for Web3 and fintech products. Alongside that I build my own tools, and I've done a handful of sites for small businesses."
    >
      <div role="group" aria-label="Filter projects" className="-mx-1 flex flex-wrap gap-1">
        {FILTERS.map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            aria-pressed={filter === f}
            className={cn("inline-flex min-h-9 items-center rounded-full px-3.5 text-sm transition-colors", filter === f ? "bg-white/[0.09] text-fg" : "text-faint hover:text-fg")}
          >
            {f === "all" ? "All" : CATEGORY_LABEL[f]}
          </button>
        ))}
      </div>

      <div className="mt-10" aria-live="polite">
        {filter === "all" ? (
          <div className="space-y-20">
            <section aria-labelledby="g-work">
              <h2 id="g-work" className="mb-6 text-sm text-faint">Professional work</h2>
              <Group items={work} onOpen={setSelected} bigFirst />
            </section>
            <section aria-labelledby="g-own">
              <h2 id="g-own" className="mb-6 text-sm text-faint">My own projects</h2>
              <Group items={own} onOpen={setSelected} />
            </section>
            <section aria-labelledby="g-free">
              <h2 id="g-free" className="mb-2 text-sm text-faint">Freelance sites</h2>
              <Group items={freelance} onOpen={setSelected} rowsOnly />
            </section>
          </div>
        ) : (
          <Group items={visible} onOpen={setSelected} rowsOnly={filter === "website"} />
        )}
      </div>

      <Dialog open={!!selected} onOpenChange={(o) => !o && setSelected(null)}>
        <DialogContent aria-describedby={undefined}>{selected && <ProjectDetail project={selected} onAsk={() => setSelected(null)} />}</DialogContent>
      </Dialog>
    </ViewFrame>
  );
}
