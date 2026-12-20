import Image from "next/image";
import type { Project } from "@/data/schema";

/** A real screenshot when there is one; otherwise a plain panel with the project's initials. */
export function ProjectCover({ project, priority = false, sizes = "(min-width: 1024px) 480px, 100vw" }: { project: Pick<Project, "slug" | "title" | "cover">; priority?: boolean; sizes?: string }) {
  if (project.cover) {
    return <Image src={project.cover} alt={`${project.title} screenshot`} fill sizes={sizes} className="object-cover object-top" priority={priority} />;
  }
  const initials = project.title.replace(/[^A-Za-z0-9 ]/g, "").split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join("").toUpperCase();
  return (
    <span aria-hidden="true" className="absolute inset-0 grid place-items-center bg-ink-800 text-[1.05em] font-medium tracking-tight text-faint">
      {initials}
    </span>
  );
}
