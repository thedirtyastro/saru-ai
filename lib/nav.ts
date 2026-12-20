import { Briefcase, FileText, FolderKanban, Home, Layers, Link2, Mail, User, type LucideIcon } from "lucide-react";

// "gallery" stays a valid id so old links don't break; it isn't in the menu until there are photos to show.
export type SectionId = "ask" | "about" | "experience" | "projects" | "stack" | "gallery" | "resume" | "links" | "contact";

export const NAV: { id: SectionId; label: string; icon: LucideIcon; blurb: string }[] = [
  { id: "ask", label: "Home", icon: Home, blurb: "Intro, and ask anything about my work" },
  { id: "projects", label: "Work", icon: FolderKanban, blurb: "Things I've built" },
  { id: "experience", label: "Experience", icon: Briefcase, blurb: "Where I've worked" },
  { id: "about", label: "About", icon: User, blurb: "A bit more about me" },
  { id: "stack", label: "Stack", icon: Layers, blurb: "Tools I use" },
  { id: "resume", label: "Résumé", icon: FileText, blurb: "Read or download" },
  { id: "links", label: "Links", icon: Link2, blurb: "GitHub, LinkedIn and side projects" },
  { id: "contact", label: "Contact", icon: Mail, blurb: "Email me" },
];

export const SECTION_IDS: SectionId[] = [...NAV.map((n) => n.id), "gallery"];
export const isSectionId = (v: string): v is SectionId => (SECTION_IDS as string[]).includes(v);
