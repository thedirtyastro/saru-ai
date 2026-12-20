export type ParsedMessage = { markdown: string; projects: string[]; followups: string[] };

const BLOCK = /```(projects|followups)[ \t]*\n([\s\S]*?)```/g;

/**
 * Splits an assistant reply into body, project slugs and follow-up questions.
 * Also hides a block that is still streaming in (opening fence without its closing fence).
 */
export function parseAssistantText(raw: string): ParsedMessage {
  const projects: string[] = [];
  const followups: string[] = [];

  let text = raw.replace(BLOCK, (_m, kind: string, body: string) => {
    if (kind === "projects") {
      for (const s of body.split(/[,\n]/)) {
        const slug = s.trim().toLowerCase();
        if (slug && !projects.includes(slug)) projects.push(slug);
      }
    } else {
      for (const l of body.split("\n")) {
        const q = l.replace(/^[-*\d.\s]+/, "").trim();
        if (q && followups.length < 3) followups.push(q);
      }
    }
    return "";
  });

  // A special block that is still streaming in (opening fence, no closing fence yet) must not flash on screen.
  const fences = (text.match(/```/g) ?? []).length;
  if (fences % 2 === 1) {
    const idx = text.lastIndexOf("```");
    const label = text.slice(idx + 3).split("\n")[0].trim().toLowerCase();
    const looksSpecial = label === "" || "projects".startsWith(label) || "followups".startsWith(label) || label.startsWith("projects") || label.startsWith("followups");
    if (looksSpecial) text = text.slice(0, idx);
  }
  text = text.replace(/`{1,2}$/, "");
  return { markdown: text.trim(), projects, followups };
}
