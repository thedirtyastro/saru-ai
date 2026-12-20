"use client";

import Image from "next/image";
import { ViewFrame } from "@/components/shell/view-frame";
import { profile } from "@/data/profile";
import { personal } from "@/data/personal";
import { education } from "@/data/education";

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <section className="grid gap-x-10 gap-y-2 border-t border-line py-7 md:grid-cols-[13rem_1fr]">
      <h2 className="text-sm text-faint">{label}</h2>
      <div className="max-w-2xl text-[0.98rem] leading-relaxed text-muted">{children}</div>
    </section>
  );
}

export function About() {
  const interests = personal.interests.filter((i) => i.visibility === "public");
  return (
    <ViewFrame id="about" eyebrow="About" title="Hi, I'm Saruk.">
      <div className="flex flex-col gap-8 md:flex-row md:items-start md:gap-12">
        <Image src="/saruk.webp" alt={profile.name} width={320} height={356} className="w-48 shrink-0 rounded-lg object-cover grayscale md:w-64" />
        <div className="max-w-2xl space-y-4 text-[1.08rem] leading-relaxed text-fg/90">
          <p>{profile.intro}</p>
          {personal.philosophy.text && <p className="text-muted">{personal.philosophy.text}</p>}
        </div>
      </div>

      <div className="mt-14 border-b border-line">
        {personal.background.text && <Row label="Background"><p>{personal.background.text}</p></Row>}
        {education.length > 0 && (
          <Row label="Education">
            <ul className="space-y-1">
              {education.map((e) => <li key={e.institution}><span className="text-fg">{e.qualification}</span>, {e.institution}{e.period ? `, ${e.period}` : ""}</li>)}
            </ul>
          </Row>
        )}
        {interests.length > 0 && (
          <Row label="Outside work">
            <ul className="space-y-1">
              {interests.map((i) => <li key={i.label}><span className="text-fg">{i.label}</span>{i.detail ? `. ${i.detail}` : ""}</li>)}
            </ul>
          </Row>
        )}
        {personal.careerDirection.text && <Row label="Right now"><p>{personal.careerDirection.text}</p></Row>}
        <Row label="Based in"><p>{profile.location}</p></Row>
      </div>
    </ViewFrame>
  );
}
