"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { CornerDownLeft, FolderKanban, MessageSquareText, Search, Sparkles, type LucideIcon } from "lucide-react";
import { NAV } from "@/lib/nav";
import { projects } from "@/data/projects";
import { suggestedQuestions } from "@/data/faq";
import { useUI } from "@/store/ui-store";
import { cn } from "@/lib/utils";

type Item = { id: string; group: string; label: string; hint?: string; icon: LucideIcon; run: () => void };

/** ⌘K / Ctrl+K: jump to any section or project, or hand a question straight to the assistant. */
export function CommandPalette() {
  const { paletteOpen, setPalette, setActive, showProject, askChat } = useUI();
  const [query, setQuery] = useState("");
  const [cursor, setCursor] = useState(0);
  const listRef = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPalette(!useUI.getState().paletteOpen);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [setPalette]);

  const items = useMemo<Item[]>(() => {
    const q = query.trim().toLowerCase();
    const match = (s: string) => !q || s.toLowerCase().includes(q);
    const out: Item[] = [];
    if (q) out.push({ id: "ask-free", group: "Ask", label: `Ask: "${query.trim()}"`, hint: "Send to the assistant", icon: Sparkles, run: () => askChat(query.trim()) });
    NAV.filter((n) => match(n.label) || match(n.blurb)).forEach((n) => out.push({ id: `nav-${n.id}`, group: "Go to", label: n.label, hint: n.blurb, icon: n.icon, run: () => setActive(n.id) }));
    projects.filter((p) => match(p.title)).forEach((p) => out.push({ id: `p-${p.slug}`, group: "Projects", label: p.title, icon: FolderKanban, run: () => showProject(p.slug) }));
    suggestedQuestions.filter(match).forEach((s, i) => out.push({ id: `q-${i}`, group: "Suggested questions", label: s, icon: MessageSquareText, run: () => askChat(s) }));
    return out;
  }, [query, askChat, setActive, showProject]);

  const safeCursor = Math.min(cursor, Math.max(0, items.length - 1));
  const activeId = items[safeCursor]?.id;

  useEffect(() => {
    listRef.current?.querySelector<HTMLElement>(`[data-id="${activeId}"]`)?.scrollIntoView({ block: "nearest" });
  }, [activeId]);

  function onOpenChange(open: boolean) {
    setPalette(open);
    if (!open) {
      setQuery("");
      setCursor(0);
    }
  }

  let lastGroup = "";

  return (
    <Dialog.Root open={paletteOpen} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[60] bg-black/60 backdrop-blur-sm" />
        <Dialog.Content
          aria-describedby={undefined}
          className="glass fixed left-1/2 top-[12vh] z-[60] w-[calc(100vw-1.5rem)] max-w-xl -translate-x-1/2 overflow-hidden rounded-2xl bg-ink-850/90 shadow-2xl"
        >
          <Dialog.Title className="sr-only">Search the portfolio</Dialog.Title>
          <div className="flex items-center gap-3 border-b border-line px-4">
            <Search className="size-[18px] shrink-0 text-faint" aria-hidden="true" />
            <input
              autoFocus
              role="combobox"
              aria-expanded="true"
              aria-controls="palette-list"
              aria-activedescendant={activeId ? `palette-${activeId}` : undefined}
              aria-label="Search sections and projects, or type a question"
              value={query}
              onChange={(e) => { setQuery(e.target.value); setCursor(0); }}
              onKeyDown={(e) => {
                if (e.key === "ArrowDown") { e.preventDefault(); setCursor((c) => Math.min(items.length - 1, c + 1)); }
                else if (e.key === "ArrowUp") { e.preventDefault(); setCursor((c) => Math.max(0, c - 1)); }
                else if (e.key === "Enter" && items[safeCursor]) { e.preventDefault(); items[safeCursor].run(); onOpenChange(false); }
              }}
              placeholder="Search or ask anything…"
              className="h-14 flex-1 bg-transparent text-[0.98rem] text-fg placeholder:text-faint focus:outline-none focus-visible:outline-none"
            />
            <span className="kbd hidden sm:inline">Esc</span>
          </div>
          <ul id="palette-list" ref={listRef} role="listbox" aria-label="Results" className="thin-scroll max-h-[min(60vh,26rem)] overflow-y-auto p-2">
            {items.length === 0 && <li className="px-3 py-6 text-center text-sm text-faint">Nothing matches.</li>}
            {items.map((it, i) => {
              const header = it.group !== lastGroup ? it.group : null;
              lastGroup = it.group;
              const selected = i === safeCursor;
              return (
                <li key={it.id} role="presentation">
                  {header && <p className="eyebrow px-3 pb-1.5 pt-3 text-[0.64rem]" aria-hidden="true">{header}</p>}
                  <div
                    id={`palette-${it.id}`}
                    data-id={it.id}
                    role="option"
                    aria-selected={selected}
                    onMouseMove={() => setCursor(i)}
                    onClick={() => { it.run(); onOpenChange(false); }}
                    className={cn("flex min-h-11 cursor-pointer items-center gap-3 rounded-xl px-3 py-2 text-sm", selected ? "bg-white/[0.07] text-fg shadow-[inset_0_1px_0_rgb(255_255_255/0.06)]" : "text-muted")}
                  >
                    <it.icon className={cn("size-4 shrink-0", selected ? "text-accent-soft" : "text-faint")} aria-hidden="true" />
                    <span className="min-w-0 flex-1 truncate">{it.label}</span>
                    {it.hint && <span className="hidden max-w-[45%] truncate text-xs text-faint sm:block">{it.hint}</span>}
                    {selected && <CornerDownLeft className="size-3.5 shrink-0 text-faint" aria-hidden="true" />}
                  </div>
                </li>
              );
            })}
          </ul>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
