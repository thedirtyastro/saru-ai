/**
 * Lists everything in /data that is still empty or flagged `needsReview`.
 * Run:  npm run content:audit
 */
import { profile } from "../data/profile";
import { personal } from "../data/personal";
import { experience } from "../data/experience";
import { projects } from "../data/projects";
import { education } from "../data/education";
import { gallery } from "../data/gallery";

const rows: string[] = [];
const add = (area: string, what: string) => rows.push(`  - [${area}] ${what}`);

if (profile.availability.status === "unspecified") add("profile", "availability is not stated");
if (!profile.email) add("profile", "no public email (set NEXT_PUBLIC_CONTACT_EMAIL or data/profile.ts)");
if (!profile.resumeFile) add("profile", "no resumeFile: the generated PDF is served instead (fine, or drop one in /public)");

for (const [k, v] of Object.entries({ background: personal.background, careerDirection: personal.careerDirection, philosophy: personal.philosophy })) if (!v.text) add("personal", `${k} is empty`);
if (personal.interests.length === 0) add("personal", "no interests");

for (const e of experience) {
  const missing = (["responsibilities", "technologies"] as const).filter((f) => e[f].length === 0);
  if (missing.length) add("experience", `${e.employer}: missing ${missing.join(", ")}`);
}
for (const p of projects) {
  const missing: string[] = [];
  if (!p.summary) missing.push("summary");
  if (p.context !== "freelance" && !p.year) missing.push("year");
  if (p.featured && !p.cover) missing.push("screenshot");
  if (missing.length) add("projects", `${p.title}: ${missing.join(", ")}`);
}
if (education.length === 0) add("education", "no entries");
if (gallery.length === 0) add("gallery", "no photos yet (the Gallery stays out of the menu until there are some)");

console.log(`\nContent audit: ${rows.length} item(s) still need Saruk's input\n`);
console.log(rows.join("\n") + "\n");
