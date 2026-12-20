import { z } from "zod";
import { socialLinkSchema } from "./schema";

export const socialLinks = z.array(socialLinkSchema).parse([
  { id: "github", label: "GitHub", url: "https://github.com/thedirtyastro", handle: "@thedirtyastro", kind: "profile" },
  { id: "linkedin", label: "LinkedIn", url: "https://www.linkedin.com/in/sarukhan-muthuraman/", handle: "sarukhan-muthuraman", kind: "profile" },
  { id: "x", label: "X", url: "https://x.com/thedirtyastro", handle: "@thedirtyastro", kind: "profile" },
  { id: "picnsave", label: "PicnSave", url: "https://picnsave-website.vercel.app/", handle: "picnsave-website.vercel.app", kind: "project" },
  { id: "outreach-crm", label: "OutReach CRM", url: "https://outreach-crm-web-five.vercel.app/", handle: "outreach-crm-web-five.vercel.app", kind: "project" },
  { id: "natural-writing", label: "Natural Writing", url: "https://github.com/thedirtyastro/natural-writing", handle: "thedirtyastro/natural-writing", kind: "project" },
]);

export const linkById = (id: string) => socialLinks.find((l) => l.id === id);
