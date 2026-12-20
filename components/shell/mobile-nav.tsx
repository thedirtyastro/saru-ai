"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { Download, Menu, MoreHorizontal, Search, X } from "lucide-react";
import { NAV, type SectionId } from "@/lib/nav";
import { useUI } from "@/store/ui-store";
import { SCoreMark } from "@/components/brand/s-core";
import { profile } from "@/data/profile";
import { resumeHref } from "./sidebar";
import { cn } from "@/lib/utils";

const PRIMARY: SectionId[] = ["ask", "projects", "experience", "contact"];

export function MobileHeader() {
  const { active, setDrawer, setPalette } = useUI();
  const current = NAV.find((n) => n.id === active) ?? { label: "Gallery" };
  return (
    <header className="relative z-20 flex h-14 shrink-0 items-center justify-between border-b border-line bg-ink-950/70 px-4 backdrop-blur-xl lg:hidden">
      <SCoreMark size={28} />
      <p className="hidden font-mono text-[0.7rem] uppercase tracking-[0.16em] text-faint min-[400px]:block" aria-hidden="true">
        {current.label}
      </p>
      <div className="-mr-2 flex items-center">
        <button onClick={() => setPalette(true)} aria-label="Search" className="inline-flex size-11 items-center justify-center rounded-xl text-muted hover:bg-white/5 hover:text-fg">
          <Search className="size-[19px]" />
        </button>
        <button onClick={() => setDrawer(true)} aria-label="Open navigation menu" className="inline-flex size-11 items-center justify-center rounded-xl text-muted hover:bg-white/5 hover:text-fg">
          <Menu className="size-5" />
        </button>
      </div>
    </header>
  );
}

export function MobileDrawer() {
  const { active, setActive, drawerOpen, setDrawer } = useUI();
  return (
    <Dialog.Root open={drawerOpen} onOpenChange={setDrawer}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm lg:hidden" />
        <Dialog.Content className="fixed inset-y-0 right-0 z-50 flex w-[min(88vw,22rem)] flex-col border-l border-line bg-ink-900 p-4 shadow-2xl lg:hidden">
          <div className="flex items-center justify-between">
            <Dialog.Title className="eyebrow">Navigate</Dialog.Title>
            <Dialog.Description className="sr-only">Jump to any section of the portfolio</Dialog.Description>
            <Dialog.Close aria-label="Close menu" className="inline-flex size-11 items-center justify-center rounded-xl text-muted hover:bg-white/5 hover:text-fg">
              <X className="size-5" />
            </Dialog.Close>
          </div>
          <nav aria-label="Sections" className="mt-2 flex-1 overflow-y-auto thin-scroll">
            <ul className="space-y-1">
              {NAV.map(({ id, label, icon: Icon, blurb }) => (
                <li key={id}>
                  <button
                    onClick={() => setActive(id)}
                    aria-current={active === id ? "page" : undefined}
                    className={cn("flex min-h-14 w-full items-center gap-3.5 rounded-xl px-3.5 text-left transition-colors", active === id ? "bg-white/[0.07] text-fg" : "text-muted hover:bg-white/5")}
                  >
                    <Icon className={cn("size-5 shrink-0", active === id && "text-fg")} />
                    <span className="min-w-0">
                      <span className="block text-[0.95rem]">{label}</span>
                      <span className="block truncate text-xs text-faint">{blurb}</span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </nav>
          <div className="border-t border-line pt-4">
            <p className="mb-3 text-xs text-faint">{profile.name} · {profile.location}</p>
            <a href={resumeHref} download className="btn-lit flex h-12 items-center justify-center gap-2 rounded-xl text-sm font-medium">
              <Download className="size-4" /> Download resume
            </a>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

export function MobileBottomNav() {
  const { active, setActive, setDrawer, composerFocused } = useUI();
  // The on-screen keyboard needs the room; the composer stays reachable above it.
  if (composerFocused && active === "ask") return null;
  return (
    <nav aria-label="Quick navigation" className="relative z-20 flex shrink-0 items-stretch justify-around border-t border-line bg-ink-950/75 px-2 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl lg:hidden">
      {PRIMARY.map((id) => {
        const item = NAV.find((n) => n.id === id)!;
        const isActive = active === id;
        return (
          <button key={id} onClick={() => setActive(id)} aria-current={isActive ? "page" : undefined} className={cn("relative flex min-h-14 flex-1 flex-col items-center justify-center gap-1 text-[0.68rem]", isActive ? "text-fg" : "text-faint")}>
            {isActive && <span aria-hidden="true" className="absolute top-0 h-[2px] w-6 rounded-b-full bg-fg" />}
            <item.icon className={cn("size-5", isActive && "text-fg")} />
            {item.label.replace("Ask Saruk", "Ask")}
          </button>
        );
      })}
      <button onClick={() => setDrawer(true)} className="flex min-h-14 flex-1 flex-col items-center justify-center gap-1 text-[0.68rem] text-faint">
        <MoreHorizontal className="size-5" />
        More
      </button>
    </nav>
  );
}
