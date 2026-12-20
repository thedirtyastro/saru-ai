import { faq } from "@/data/faq";
import { projects } from "@/data/projects";
import { profile } from "@/data/profile";
import { suggestedQuestions } from "@/data/faq";

const STOP = new Set(["the", "a", "an", "is", "are", "of", "to", "and", "or", "in", "on", "for", "with", "his", "he", "him", "does", "do", "did", "what", "how", "can", "i", "me", "about", "tell", "has", "have", "he's", "was", "it", "any"]);

const tokens = (s: string) =>
  s.toLowerCase().replace(/[^a-z0-9\s-]/g, " ").split(/\s+/).filter((t) => t && !STOP.has(t));

export type OfflineAnswer = { text: string; projects: string[]; followups: string[]; matched: boolean };

/** Answers strictly from the structured data, with no model involved. */
export function answerOffline(question: string): OfflineAnswer {
  const q = question.trim();
  const qt = new Set(tokens(q));

  const exact = faq.find((f) => f.question.toLowerCase() === q.toLowerCase());
  if (exact) return { text: exact.answer, projects: exact.projects, followups: exact.followups, matched: true };

  // A specific project name wins.
  const mentioned = projects.filter((p) => q.toLowerCase().includes(p.title.toLowerCase()));
  if (mentioned.length === 1 && !qt.has("projects")) {
    const p = mentioned[0];
    const who = p.context === "work" ? `Saruk worked on it as ${p.role?.toLowerCase().startsWith("a") ? "an" : "a"} ${p.role?.toLowerCase() ?? "developer"}` : p.context === "personal" ? "It's one of his own projects" : "It was a freelance job";
    const lines = [`**${p.title}** (${p.kind.toLowerCase()}${p.year ? `, ${p.year}` : ""}). ${p.summary ?? ""}`.trim(), `${who}.`];
    if (p.highlights.length) lines.push(p.highlights.map((h) => `- ${h}`).join("\n"));
    if (p.liveUrl) lines.push(`Live at [${p.liveUrl.replace(/^https?:\/\//, "").replace(/\/$/, "")}](${p.liveUrl}).`);
    return {
      text: lines.join("\n\n"),
      projects: [p.slug],
      followups: ["What else has he built?", "Is he open to work?"],
      matched: true,
    };
  }

  let best: { score: number; f: (typeof faq)[number] } | null = null;
  for (const f of faq) {
    let score = 0;
    for (const k of f.keywords) if (qt.has(k)) score += 2;
    for (const t of tokens(f.question)) if (qt.has(t)) score += 1;
    if (!best || score > best.score) best = { score, f };
  }
  if (best && best.score >= 2) return { text: best.f.answer, projects: best.f.projects, followups: best.f.followups, matched: true };

  return {
    text: `I don't know that one. ${profile.email ? `You could ask ${profile.preferredName} directly at [${profile.email}](mailto:${profile.email}).` : `You could ask ${profile.preferredName} directly through the Contact page.`}`,
    projects: [],
    followups: suggestedQuestions.slice(0, 2),
    matched: false,
  };
}

/** Formats an offline answer with the same special blocks the AI is instructed to emit. */
export function formatOffline(a: OfflineAnswer): string {
  const parts = [a.text];
  if (a.projects.length) parts.push("```projects\n" + a.projects.join(", ") + "\n```");
  if (a.followups.length) parts.push("```followups\n" + a.followups.join("\n") + "\n```");
  return parts.join("\n\n");
}
