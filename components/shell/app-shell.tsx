"use client";

import { useEffect, useRef } from "react";
import { animate, motion, useReducedMotion } from "motion/react";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Intro } from "./intro";
import { Sidebar } from "./sidebar";
import { MobileBottomNav, MobileDrawer, MobileHeader } from "./mobile-nav";
import { Backdrop } from "./backdrop";
import { CommandPalette } from "./command-palette";
import { ChatWorkspace } from "@/components/chat/chat-workspace";
import { About } from "@/components/sections/about";
import { ExperienceSection } from "@/components/sections/experience";
import { ProjectsSection } from "@/components/sections/projects";
import { TechStack } from "@/components/sections/tech-stack";
import { GallerySection } from "@/components/sections/gallery";
import { ResumeSection } from "@/components/sections/resume";
import { SocialLinks } from "@/components/sections/social-links";
import { ContactSection } from "@/components/sections/contact";
import { NAV, isSectionId, type SectionId } from "@/lib/nav";
import { useUI } from "@/store/ui-store";
import { profile } from "@/data/profile";

const VIEWS: Record<Exclude<SectionId, "ask">, () => React.JSX.Element> = {
  about: About,
  experience: ExperienceSection,
  projects: ProjectsSection,
  stack: TechStack,
  gallery: GallerySection,
  resume: ResumeSection,
  links: SocialLinks,
  contact: ContactSection,
};

const WIPE_FROM = "inset(0% 0% 100% 0%)";
const WIPE_TO = "inset(0% 0% 0% 0%)";

/** Views arrive as a wipe with a light edge, not a crossfade. */
function Wipe({ children }: { children: React.ReactNode }) {
  const reduce = useReducedMotion();
  return (
    <motion.div className="absolute inset-0" initial={reduce ? false : { clipPath: WIPE_FROM }} animate={{ clipPath: WIPE_TO }} transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}>
      {children}
      {!reduce && (
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 z-30 h-px bg-[image:var(--score-gradient)] shadow-[0_0_18px_2px_rgb(255_255_255/0.35)]"
          initial={{ top: "0%", opacity: 1 }}
          animate={{ top: "100%", opacity: [1, 1, 0] }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        />
      )}
    </motion.div>
  );
}

export function AppShell() {
  const { active, setActive } = useUI();
  const reduce = useReducedMotion();
  const chatRef = useRef<HTMLDivElement>(null);
  const first = useRef(true);

  // hash <-> section sync, so every section is deep-linkable
  useEffect(() => {
    const read = () => {
      const h = window.location.hash.replace("#", "");
      setActive(isSectionId(h) ? h : "ask");
    };
    read();
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, [setActive]);

  useEffect(() => {
    const url = active === "ask" ? window.location.pathname : `#${active}`;
    if (window.location.hash.replace("#", "") !== (active === "ask" ? "" : active)) window.history.replaceState(null, "", url);
    const label = NAV.find((n) => n.id === active)?.label ?? "Gallery";
    document.title = active === "ask" ? `${profile.name} | ${profile.headline}` : `${label} | ${profile.name}`;

    if (first.current) {
      first.current = false;
      return;
    }
    // wipe the always-mounted chat back in, and move focus so assistive tech follows the change
    if (active === "ask" && chatRef.current && !reduce) animate(chatRef.current, { clipPath: [WIPE_FROM, WIPE_TO] }, { duration: 0.55, ease: [0.22, 1, 0.36, 1] });
    // Move focus to the new view's heading so screen readers announce it, without drawing a ring around the whole page.
    requestAnimationFrame(() => (active === "ask" ? document.getElementById("view-ask") : document.querySelector<HTMLElement>(`#view-${active} h1`))?.focus({ preventScroll: true }));
  }, [active, reduce]);

  const View = active === "ask" ? null : VIEWS[active];

  return (
    <TooltipProvider>
      <a href="#main" onClick={(e) => { e.preventDefault(); document.getElementById("main")?.focus(); }} className="sr-only z-[120] rounded-lg bg-fg px-4 py-2 text-ink-950 focus:not-sr-only focus:fixed focus:left-4 focus:top-4">
        Skip to content
      </a>
      <Intro />
      <div className="flex h-dvh w-full overflow-hidden bg-ink-950">
        <Sidebar />
        <div className="flex min-w-0 flex-1 flex-col">
          <MobileHeader />
          <main id="main" tabIndex={-1} className="relative min-h-0 flex-1 outline-none">
            <Backdrop />
            <div ref={chatRef} className={active === "ask" ? "absolute inset-0" : "hidden"}>
              <ChatWorkspace active={active === "ask"} />
            </div>
            {View && (
              <Wipe key={active}>
                <View />
              </Wipe>
            )}
          </main>
          <MobileBottomNav />
        </div>
      </div>
      <MobileDrawer />
      <CommandPalette />
    </TooltipProvider>
  );
}
