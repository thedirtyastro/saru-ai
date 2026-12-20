import { profileSchema } from "./schema";

export const profile = profileSchema.parse({
  name: "Sarukhan Muthuraman",
  preferredName: "Saruk",
  headline: "Software Developer / Digital Creator",
  role: "Frontend Developer",
  subtitle: "SOFTWARE DEVELOPER / DIGITAL CREATOR",
  location: "Madurai, Tamil Nadu, India",
  intro:
    "I'm a frontend developer from Madurai. For the last few years I've been building interfaces for Web3 and fintech products: a Solana lottery, token swaps, perps trading screens, lending tools. Mostly React, Next.js and TypeScript, with enough Java and Spring Boot to work on the other side of the API.",
  availability: {
    status: "open",
    note: "Open to full-time roles",
    needsReview: false,
  },
  resumeFile: null,
  email: process.env.NEXT_PUBLIC_CONTACT_EMAIL || "s.saru7072@gmail.com",
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL || "https://sarukhanmuthuraman.online",
});
