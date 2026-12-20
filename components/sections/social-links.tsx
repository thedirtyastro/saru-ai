"use client";

import { ArrowUpRight, Globe, FolderGit2 } from "lucide-react";
import { ViewFrame } from "@/components/shell/view-frame";
import { GithubIcon, LinkedinIcon } from "@/components/icons";
import { socialLinks } from "@/data/social-links";
import { cn } from "@/lib/utils";

const ICON: Record<string, React.ReactNode> = {
  github: <GithubIcon className="size-5" />,
  linkedin: <LinkedinIcon className="size-5" />,
  x: <span className="text-[1.05rem] font-semibold leading-none">𝕏</span>,
  portfolio: <Globe className="size-5" />,
};

export function SocialLinks() {
  return (
    <ViewFrame id="links" eyebrow="Links" title="Elsewhere" lead="Where else to find me, plus a few side projects.">
      <ul className="max-w-2xl border-b border-line">
        {socialLinks.map((l) => (
          <li key={l.id}>
            <a href={l.url} target="_blank" rel="noopener noreferrer" className={cn("group flex min-h-14 items-center gap-4 border-t border-line py-3")}>
              <span className="grid size-6 shrink-0 place-items-center text-muted">{ICON[l.id] ?? <FolderGit2 className="size-5" />}</span>
              <span className="min-w-0 flex-1 sm:flex sm:items-baseline sm:gap-4">
                <span className="block text-fg sm:w-40">{l.label}</span>
                <span className="block truncate text-sm text-faint">{l.handle}</span>
              </span>
              <ArrowUpRight className="size-5 text-faint transition-colors group-hover:text-fg" />
              <span className="sr-only">(opens in a new tab)</span>
            </a>
          </li>
        ))}
      </ul>
    </ViewFrame>
  );
}
