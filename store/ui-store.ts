import { create } from "zustand";
import type { SectionId } from "@/lib/nav";

/** Only state that several distant components genuinely share lives here. */
type UIState = {
  active: SectionId;
  sidebarCollapsed: boolean;
  panelOpen: boolean;
  drawerOpen: boolean;
  composerFocused: boolean;
  paletteOpen: boolean;
  setPalette: (open: boolean) => void;
  setActive: (id: SectionId) => void;
  toggleSidebar: () => void;
  togglePanel: () => void;
  setDrawer: (open: boolean) => void;
  setComposerFocused: (v: boolean) => void;
  /** Queue a prompt for the chat to send (used by suggestion links elsewhere in the app). */
  pendingPrompt: string | null;
  openProject: string | null;
  showProject: (slug: string | null) => void;
  askChat: (q: string) => void;
  clearPending: () => void;
};

export const useUI = create<UIState>()((set) => ({
  active: "ask",
  sidebarCollapsed: false,
  panelOpen: true,
  drawerOpen: false,
  composerFocused: false,
  paletteOpen: false,
  setPalette: (paletteOpen) => set({ paletteOpen }),
  pendingPrompt: null,
  openProject: null,
  showProject: (slug) => set(slug ? { openProject: slug, active: "projects", drawerOpen: false, paletteOpen: false } : { openProject: null }),
  setActive: (active) => set({ active, drawerOpen: false, paletteOpen: false }),
  toggleSidebar: () => set((s) => ({ sidebarCollapsed: !s.sidebarCollapsed })),
  togglePanel: () => set((s) => ({ panelOpen: !s.panelOpen })),
  setDrawer: (drawerOpen) => set({ drawerOpen }),
  setComposerFocused: (composerFocused) => set({ composerFocused }),
  askChat: (q) => set({ active: "ask", pendingPrompt: q, drawerOpen: false, paletteOpen: false }),
  clearPending: () => set({ pendingPrompt: null }),
}));
