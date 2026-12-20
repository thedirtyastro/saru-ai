"use client";

import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { projectBySlug } from "@/data/projects";
import { useUI } from "@/store/ui-store";

const PICKS = ["kaching", "kana-swap", "picnsave"];

/** Three real screenshots under the intro, so the first screen shows actual work. */
export function RecentWork() {
  const { showProject, setActive } = useUI();
  const picks = PICKS.map(projectBySlug).filter((p): p is NonNullable<typeof p> => !!p);
  return (
    <section aria-labelledby="recent-work">
      <div className="mb-4 flex items-baseline justify-between gap-4">
        <h2 id="recent-work" className="text-[0.95rem] font-medium text-fg">Recent work</h2>
        <button onClick={() => setActive("projects")} className="inline-flex min-h-9 items-center gap-1 text-sm text-faint transition-colors hover:text-fg">
          Everything <ArrowRight className="size-3.5" aria-hidden="true" />
        </button>
      </div>
      <ul className="grid gap-4 sm:grid-cols-3">
        {picks.map((p) => (
          <li key={p.slug}>
            <button onClick={() => showProject(p.slug)} className="group block w-full text-left">
              <span className="relative block aspect-[16/10] overflow-hidden rounded-lg border border-line bg-ink-850">
                {p.cover && (
                  <Image src={p.cover} alt={`${p.title} screenshot`} fill sizes="(min-width: 640px) 30vw, 100vw" className="object-cover object-top transition-transform duration-500 group-hover:scale-[1.02]" />
                )}
              </span>
              <span className="mt-2.5 block text-sm text-fg">{p.title}</span>
              <span className="block text-xs text-faint">{p.kind}{p.year ? `, ${p.year}` : ""}</span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
