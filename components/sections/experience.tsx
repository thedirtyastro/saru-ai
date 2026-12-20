"use client";

import { Fragment } from "react";
import { ViewFrame } from "@/components/shell/view-frame";
import { experience } from "@/data/experience";
import { projectBySlug } from "@/data/projects";
import { useUI } from "@/store/ui-store";

export function ExperienceSection() {
  const showProject = useUI((s) => s.showProject);
  return (
    <ViewFrame id="experience" eyebrow="Experience" title="Where I've worked" lead="I started on the backend writing Spring Boot APIs for a lending product, then moved to frontend work on Web3 products.">
      <ol className="border-b border-line">
        {experience.map((e) => {
          const related = e.relatedProjects.map(projectBySlug).filter((p): p is NonNullable<typeof p> => !!p);
          return (
            <li key={e.id} className="grid gap-x-10 gap-y-3 border-t border-line py-9 md:grid-cols-[13rem_1fr]">
              <div>
                <p className="font-mono text-xs text-faint">{e.displayDuration}</p>
              </div>
              <article>
                <h2 className="text-xl font-medium text-fg">{e.employer}</h2>
                <p className="text-muted">{e.title}</p>
                {e.responsibilities.length > 0 && (
                  <ul className="mt-4 max-w-2xl space-y-2 text-[0.96rem] leading-relaxed text-muted">
                    {e.responsibilities.map((r) => (
                      <li key={r} className="flex gap-3"><span aria-hidden="true" className="mt-[0.72rem] h-px w-2.5 shrink-0 bg-faint" />{r}</li>
                    ))}
                  </ul>
                )}
                {e.technologies.length > 0 && <p className="mt-4 text-sm text-faint">{e.technologies.join(", ")}</p>}
                {related.length > 0 && (
                  <p className="mt-1.5 text-sm text-faint">
                    Projects:{" "}
                    {related.map((p, i) => (
                      <Fragment key={p.slug}>
                        {i > 0 && ", "}
                        <button onClick={() => showProject(p.slug)} className="text-muted underline decoration-line-strong underline-offset-4 hover:text-fg hover:decoration-fg">{p.title}</button>
                      </Fragment>
                    ))}
                  </p>
                )}
              </article>
            </li>
          );
        })}
      </ol>
    </ViewFrame>
  );
}
