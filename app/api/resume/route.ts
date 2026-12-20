import { PDFDocument, StandardFonts, rgb, type PDFFont, type PDFPage } from "pdf-lib";
import { profile } from "@/data/profile";
import { experience } from "@/data/experience";
import { skillCategories } from "@/data/skills";
import { projects } from "@/data/projects";
import { education } from "@/data/education";
import { socialLinks } from "@/data/social-links";

export const runtime = "nodejs";
export const dynamic = "force-static";

/** Standard PDF fonts only cover WinAnsi; map or drop anything else instead of crashing. */
const clean = (s: string) =>
  s.replace(/[\u2018\u2019]/g, "'").replace(/[\u201C\u201D]/g, '"').replace(/[^\x20-\x7E\u00A0-\u00FF\u2013\u2014\u2022]/g, "");

export async function GET() {
  const pdf = await PDFDocument.create();
  pdf.setTitle(`${profile.name} - Resume`);
  pdf.setAuthor(profile.name);
  const reg = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);

  const W = 595.28, H = 841.89, M = 54;
  let page: PDFPage = pdf.addPage([W, H]);
  let y = H - M;

  const ink = rgb(0.07, 0.07, 0.1);
  const grey = rgb(0.38, 0.38, 0.45);
  const accent = rgb(0.35, 0.3, 0.8);

  const ensure = (need: number) => {
    if (y - need < M) {
      page = pdf.addPage([W, H]);
      y = H - M;
    }
  };
  const wrap = (text: string, font: PDFFont, size: number, width: number) => {
    const words = clean(text).split(/\s+/);
    const lines: string[] = [];
    let line = "";
    for (const w of words) {
      const t = line ? `${line} ${w}` : w;
      if (font.widthOfTextAtSize(t, size) > width && line) {
        lines.push(line);
        line = w;
      } else line = t;
    }
    if (line) lines.push(line);
    return lines;
  };
  const text = (t: string, o: { size?: number; font?: PDFFont; color?: ReturnType<typeof rgb>; x?: number; gap?: number } = {}) => {
    const size = o.size ?? 10, font = o.font ?? reg, x = o.x ?? M;
    for (const l of wrap(t, font, size, W - M - x)) {
      ensure(size * 1.5);
      page.drawText(l, { x, y: y - size, size, font, color: o.color ?? ink });
      y -= size * 1.45;
    }
    y -= o.gap ?? 0;
  };
  const heading = (t: string) => {
    ensure(40);
    y -= 14;
    page.drawText(clean(t).toUpperCase(), { x: M, y: y - 9, size: 9, font: bold, color: accent });
    y -= 14;
    page.drawLine({ start: { x: M, y }, end: { x: W - M, y }, thickness: 0.6, color: rgb(0.8, 0.8, 0.86) });
    y -= 10;
  };

  text(profile.name, { size: 24, font: bold });
  text(`${profile.role}  |  ${profile.location}`, { size: 11, color: grey, gap: 2 });
  const contactBits = [profile.email, ...socialLinks.filter((l) => l.kind !== "project").map((l) => l.url.replace(/^https?:\/\//, ""))].filter(Boolean) as string[];
  text(contactBits.join("  |  "), { size: 9, color: grey });

  heading("Summary");
  text(profile.intro, { size: 10 });

  heading("Experience");
  for (const e of experience) {
    ensure(34);
    text(`${e.title}, ${e.employer}`, { size: 10.5, font: bold });
    text(e.displayDuration, { size: 9, color: grey, gap: 2 });
    for (const b of [...e.responsibilities, ...e.achievements]) text(`\u2022 ${b}`, { size: 9.5, x: M + 10 });
    y -= 6;
  }

  heading("Technical skills");
  for (const c of skillCategories) text(`${c.label}: ${c.items.map((i) => i.name).join(", ")}`, { size: 9.5 });

  heading("Selected projects");
  text(projects.map((p) => p.title).join(", "), { size: 9.5 });
  for (const p of projects.filter((x) => x.liveUrl)) text(`${p.title}: ${p.liveUrl}`, { size: 9, color: grey });

  if (education.length) {
    heading("Education");
    for (const e of education) text(`${e.qualification}, ${e.institution}${e.period ? ` (${e.period})` : ""}`, { size: 9.5 });
  }

  const bytes = await pdf.save();
  return new Response(Buffer.from(bytes), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${profile.name.replace(/\s+/g, "-")}-Resume.pdf"`,
      "Cache-Control": "public, max-age=3600",
    },
  });
}
