"use client";

import { Fragment } from "react";
import { ViewFrame } from "@/components/shell/view-frame";
import { skillCategories } from "@/data/skills";
import { projectBySlug } from "@/data/projects";
import { useUI } from "@/store/ui-store";

export function TechStack() {
  const showProject = useUI((s) => s.showProject);
  return (
    <ViewFrame id="stack" eyebrow="Stack" title="Tools I use" lead="React, Next.js and TypeScript every day. Java and Spring Boot from my backend years. The project names show where I've used each one.">
      <div className="grid gap-x-12 gap-y-12 md:grid-cols-2">
        {skillCategories.map((cat) => (
          <section key={cat.id} aria-labelledby={`cat-${cat.id}`}>
            <h2 id={`cat-${cat.id}`} className="text-sm text-faint">{cat.label}</h2>
            <ul className="mt-3 border-b border-line">
              {cat.items.map((item) => {
                const used = item.projects.map(projectBySlug).filter((p): p is NonNullable<typeof p> => !!p).slice(0, 3);
                return (
                  <li key={item.name} className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-0.5 border-t border-line py-3">
                    <span className="text-fg">{item.name}</span>
                    {used.length > 0 && (
                      <span className="text-xs text-faint">
                        {used.map((p, i) => (
                          <Fragment key={p.slug}>
                            {i > 0 && ", "}
                            <button onClick={() => showProject(p.slug)} className="hover:text-fg hover:underline">{p.title}</button>
                          </Fragment>
                        ))}
                      </span>
                    )}
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>
    </ViewFrame>
  );
}
