import { z } from "zod";

/**
 * Every content file validates against these schemas at module load, so a typo in
 * a data file fails the build instead of shipping a broken page.
 *
 * Conventions
 *  - `null` / `[]`  = not provided yet. The UI renders a designed empty state and the
 *                     AI assistant is told it cannot answer from this field.
 *  - `needsReview`  = a human must confirm the entry before it is treated as verified.
 *  - `visibility`   = "public" content may be shown and given to the AI. "private" never leaves the server.
 */

export const visibility = z.enum(["public", "private"]);

export const projectCategory = z.enum(["web3", "fintech", "product", "website"]);
export type ProjectCategory = z.infer<typeof projectCategory>;

export const profileSchema = z.object({
  name: z.string(),
  preferredName: z.string(),
  headline: z.string(),
  role: z.string(),
  subtitle: z.string(),
  location: z.string(),
  intro: z.string(),
  availability: z.object({
    status: z.enum(["open", "closed", "unspecified"]),
    note: z.string().nullable(),
    needsReview: z.boolean(),
  }),
  /** Path under /public, or null. When null the resume page prints the on-screen preview to PDF. */
  resumeFile: z.string().nullable(),
  /** Public contact email. null → the contact page uses the form + social links only. */
  email: z.string().email().nullable(),
  siteUrl: z.string().url(),
});
export type Profile = z.infer<typeof profileSchema>;

export const personalSchema = z.object({
  background: z.object({ text: z.string().nullable(), needsReview: z.boolean() }),
  careerDirection: z.object({ text: z.string().nullable(), needsReview: z.boolean() }),
  philosophy: z.object({ text: z.string().nullable(), needsReview: z.boolean() }),
  interests: z.array(
    z.object({ label: z.string(), detail: z.string().nullable(), visibility, needsReview: z.boolean() }),
  ),
});
export type Personal = z.infer<typeof personalSchema>;

export const experienceSchema = z.object({
  id: z.string(),
  employer: z.string(),
  title: z.string(),
  start: z.string(), // "2025-04"
  end: z.string().nullable(), // null = present
  displayDuration: z.string(),
  type: z.string().nullable(),
  responsibilities: z.array(z.string()),
  technologies: z.array(z.string()),
  achievements: z.array(z.string()),
  relatedProjects: z.array(z.string()), // project slugs
  needsReview: z.boolean(),
});
export type Experience = z.infer<typeof experienceSchema>;

export const projectSchema = z.object({
  slug: z.string(),
  title: z.string(),
  /** Short label shown under the title, e.g. "Web3 lottery platform". */
  kind: z.string(),
  year: z.string().nullable(),
  role: z.string().nullable(),
  context: z.enum(["work", "personal", "freelance"]),
  /** What I actually did, in my own words. */
  highlights: z.array(z.string()),
  summary: z.string().nullable(),
  problem: z.string().nullable(),
  solution: z.string().nullable(),
  contribution: z.string().nullable(),
  technologies: z.array(z.string()),
  categories: z.array(projectCategory),
  /** "inferred" = derived from the project's name or the owner's role, not stated by the owner. */
  categoryStatus: z.enum(["verified", "inferred", "none"]),
  cover: z.string().nullable(),
  screenshots: z.array(z.object({ src: z.string(), alt: z.string() })),
  githubUrl: z.string().url().nullable(),
  liveUrl: z.string().url().nullable(),
  featured: z.boolean(),
  needsReview: z.boolean(),
});
export type Project = z.infer<typeof projectSchema>;

export const skillCategorySchema = z.object({
  id: z.string(),
  label: z.string(),
  items: z.array(
    z.object({
      name: z.string(),
      /** Project slugs where this is known to be used. Empty = association not yet recorded. */
      projects: z.array(z.string()),
    }),
  ),
});
export type SkillCategory = z.infer<typeof skillCategorySchema>;

export const educationSchema = z.object({
  institution: z.string(),
  qualification: z.string(),
  period: z.string().nullable(),
  needsReview: z.boolean(),
});
export type Education = z.infer<typeof educationSchema>;

export const socialLinkSchema = z.object({
  id: z.string(),
  label: z.string(),
  url: z.string().url(),
  handle: z.string(),
  kind: z.enum(["profile", "project", "site"]),
});
export type SocialLink = z.infer<typeof socialLinkSchema>;

export const faqSchema = z.object({
  id: z.string(),
  question: z.string(),
  /** Keywords used by the offline responder when the AI service is unavailable. */
  keywords: z.array(z.string()),
  answer: z.string(), // markdown
  projects: z.array(z.string()),
  followups: z.array(z.string()),
});
export type Faq = z.infer<typeof faqSchema>;

export const galleryItemSchema = z.object({
  id: z.string(),
  src: z.string(),
  alt: z.string(),
  caption: z.string().nullable(),
  kind: z.enum(["photography", "design", "personal"]),
  width: z.number(),
  height: z.number(),
  approved: z.boolean(),
});
export type GalleryItem = z.infer<typeof galleryItemSchema>;
