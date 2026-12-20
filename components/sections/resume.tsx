"use client";

import { Download, Printer } from "lucide-react";
import { ViewFrame } from "@/components/shell/view-frame";
import { Button } from "@/components/ui/button";
import { resumeHref } from "@/components/shell/sidebar";
import { profile } from "@/data/profile";
import { experience } from "@/data/experience";
import { skillCategories } from "@/data/skills";
import { projects } from "@/data/projects";
import { education } from "@/data/education";
import { socialLinks } from "@/data/social-links";

function H({ children }: { children: React.ReactNode }) {
  return <h2 className="mb-2 mt-6 border-b border-neutral-300 pb-1 text-[0.8rem] font-semibold uppercase tracking-[0.08em] text-neutral-700">{children}</h2>;
}

export function ResumeSection() {
  return (
    <ViewFrame id="resume" eyebrow="Résumé" title="Résumé" lead="The short version. Download it as a PDF or print this page.">
      <div className="no-print mb-8 flex flex-wrap gap-3">
        <Button asChild variant="gradient" size="lg">
          <a href={resumeHref} download><Download /> Download PDF</a>
        </Button>
        <Button variant="outline" size="lg" onClick={() => window.print()}>
          <Printer /> Print
        </Button>
      </div>

      <article id="resume-sheet" aria-label="Resume preview" className="max-w-[760px] rounded-md bg-neutral-50 p-8 text-neutral-900 sm:p-12">
        <header>
          <h1 className="text-3xl font-semibold tracking-tight">{profile.name}</h1>
          <p className="mt-1 text-neutral-600">{profile.role} · {profile.location}</p>
          <p className="mt-2 break-words text-xs text-neutral-500">
            {[profile.email, ...socialLinks.filter((l) => l.kind !== "project").map((l) => l.url.replace(/^https?:\/\//, ""))].filter(Boolean).join("  ·  ")}
          </p>
        </header>

        <H>Summary</H>
        <p className="text-sm leading-relaxed">{profile.intro}</p>

        <H>Experience</H>
        <ul className="space-y-4">
          {experience.map((e) => (
            <li key={e.id}>
              <p className="text-sm font-semibold">{e.title}, {e.employer}</p>
              <p className="text-xs text-neutral-500">{e.displayDuration}</p>
              {[...e.responsibilities, ...e.achievements].length > 0 && (
                <ul className="mt-1 list-disc pl-5 text-sm">
                  {[...e.responsibilities, ...e.achievements].map((b) => <li key={b}>{b}</li>)}
                </ul>
              )}
            </li>
          ))}
        </ul>

        <H>Technical skills</H>
        <ul className="space-y-1 text-sm">
          {skillCategories.map((c) => <li key={c.id}><strong className="font-medium">{c.label}:</strong> {c.items.map((i) => i.name).join(", ")}</li>)}
        </ul>

        <H>Selected projects</H>
        <ul className="space-y-1 text-sm">
          {projects.filter((p) => p.featured).map((p) => (
            <li key={p.slug}><strong className="font-medium">{p.title}</strong> ({p.kind.toLowerCase()}). {p.summary}{p.liveUrl ? <span className="text-neutral-500"> {p.liveUrl.replace(/^https?:\/\//, "").replace(/\/$/, "")}</span> : null}</li>
          ))}
        </ul>

        {education.length > 0 && (
          <>
            <H>Education</H>
            <ul className="space-y-1 text-sm">{education.map((e) => <li key={e.institution}>{e.qualification}, {e.institution}{e.period ? ` (${e.period})` : ""}</li>)}</ul>
          </>
        )}
      </article>
    </ViewFrame>
  );
}
