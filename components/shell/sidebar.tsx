"use client";

import Image from "next/image";
import { Download, PanelLeftClose, PanelLeftOpen, Search } from "lucide-react";
import { NAV } from "@/lib/nav";
import { useUI } from "@/store/ui-store";
import { SCoreMark } from "@/components/brand/s-core";
import { Tip } from "@/components/ui/tooltip";
import { profile } from "@/data/profile";
import { cn } from "@/lib/utils";

export const resumeHref = profile.resumeFile ?? "/api/resume";

export function Sidebar() {
  const { active, setActive, sidebarCollapsed: collapsed, toggleSidebar, setPalette } = useUI();

  return (
    <aside
      aria-label="Sidebar"
      className={cn(
        "relative z-20 hidden shrink-0 flex-col border-r border-line transition-[width] duration-300 ease-[var(--ease-out-soft)] lg:flex",
        collapsed ? "w-[72px]" : "w-[248px]",
      )}
    >
      <div className={cn("flex h-16 items-center", collapsed ? "justify-center" : "justify-between pl-5 pr-3")}>
        {collapsed ? <SCoreMark size={30} label={false} /> : <SCoreMark size={30} />}
        {!collapsed && (
          <button onClick={toggleSidebar} aria-label="Collapse sidebar" className="inline-flex size-9 items-center justify-center rounded-lg text-faint transition-colors hover:bg-white/5 hover:text-fg">
            <PanelLeftClose className="size-4" />
          </button>
        )}
      </div>

      <nav aria-label="Primary" className="thin-scroll mt-2 flex-1 overflow-y-auto px-3">
        <ul className="space-y-0.5">
          {NAV.map(({ id, label, icon: Icon }, i) => {
            const isActive = active === id;
            const btn = (
              <button
                onClick={() => setActive(id)}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "flex h-10 w-full items-center gap-3 rounded-lg text-[0.92rem] transition-colors",
                  collapsed ? "justify-center" : "px-3",
                  isActive ? "bg-white/[0.07] text-fg" : "text-muted hover:bg-white/[0.04] hover:text-fg",
                )}
              >
                <Icon className="size-[17px] shrink-0" strokeWidth={isActive ? 2 : 1.75} />
                {!collapsed && <span className="truncate">{label}</span>}
                {collapsed && <span className="sr-only">{label}</span>}
              </button>
            );
            return (
              <li key={id} className={cn(i === 4 && "mt-4")}>
                {collapsed ? <Tip label={label}>{btn}</Tip> : btn}
              </li>
            );
          })}
        </ul>

        <div className={cn("mt-4", collapsed && "flex justify-center")}>
          {collapsed ? (
            <Tip label="Search">
              <button onClick={() => setPalette(true)} aria-label="Search" className="inline-flex size-10 items-center justify-center rounded-lg text-faint hover:bg-white/[0.04] hover:text-fg">
                <Search className="size-[17px]" strokeWidth={1.75} />
              </button>
            </Tip>
          ) : (
            <button onClick={() => setPalette(true)} title="Search (Ctrl/⌘ K)" className="flex h-10 w-full items-center gap-3 rounded-lg px-3 text-[0.92rem] text-muted transition-colors hover:bg-white/[0.04] hover:text-fg">
              <Search className="size-[17px]" strokeWidth={1.75} /> Search
            </button>
          )}
        </div>
      </nav>

      <div className="border-t border-line p-3">
        {collapsed ? (
          <>
            <Tip label="Download résumé">
              <a href={resumeHref} download className="flex size-10 w-full items-center justify-center rounded-lg text-faint hover:bg-white/[0.04] hover:text-fg">
                <Download className="size-[17px]" />
                <span className="sr-only">Download résumé (PDF)</span>
              </a>
            </Tip>
            <Tip label="Expand sidebar">
              <button onClick={toggleSidebar} aria-label="Expand sidebar" className="flex size-10 w-full items-center justify-center rounded-lg text-faint hover:bg-white/[0.04] hover:text-fg">
                <PanelLeftOpen className="size-[17px]" />
              </button>
            </Tip>
          </>
        ) : (
          <div className="flex items-center gap-3 px-1 py-1">
            <Image src="/saruk.webp" alt="" width={36} height={36} className="size-9 shrink-0 rounded-full object-cover grayscale" />
            <div className="min-w-0 flex-1 leading-tight">
              <p className="truncate text-sm text-fg">{profile.availability.note ?? profile.role}</p>
              <a href={resumeHref} download className="text-xs text-faint underline-offset-2 hover:text-fg hover:underline">
                Download résumé
              </a>
            </div>
            {profile.availability.status === "open" && <span aria-hidden="true" className="size-2 shrink-0 rounded-full bg-ok" />}
          </div>
        )}
      </div>
    </aside>
  );
}
