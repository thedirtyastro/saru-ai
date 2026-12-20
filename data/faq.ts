import { z } from "zod";
import { faqSchema } from "./schema";
import { profile } from "./profile";

/**
 * Used word for word when the AI service isn't available, and as the suggested questions.
 * Only restates facts from the other data files.
 */
const mail = profile.email ? `[${profile.email}](mailto:${profile.email})` : "the Contact page";

export const faq = z.array(faqSchema).parse([
  {
    id: "projects",
    question: "What has he worked on?",
    keywords: ["project", "projects", "built", "build", "work", "worked", "portfolio", "made"],
    answer:
      "Mostly Web3 and fintech frontends. At Xyra Labs he built the interface for **Kaching**, a Solana lottery, plus the **Kana Labs swap**, perps trading screens and the points leaderboard. Before that he was on the backend at **Rocket Finance**, a lending app.\n\nOn the side he makes his own tools: **PicnSave**, a one-click image saver for the browser, and **OutReach CRM** for freelance outreach.",
    projects: ["kaching", "kana-swap", "picnsave", "outreach-crm"],
    followups: ["What did he do on Kaching?", "Is he open to work?"],
  },
  {
    id: "available",
    question: "Is he open to work?",
    keywords: ["available", "availability", "hire", "hiring", "open", "job", "role", "freelance", "opportunity", "opportunities"],
    answer: `Yes. He's looking for a full-time frontend role and is open to remote work and freelance projects. The quickest way to reach him is ${mail}.`,
    projects: [],
    followups: ["What has he worked on?", "What's his tech stack?"],
  },
  {
    id: "picnsave",
    question: "Tell me about PicnSave",
    keywords: ["picnsave", "extension", "browser", "pixora"],
    answer:
      "PicnSave is a browser extension he built on his own. You hover over an image, a small download button appears, and one click saves it. It picks up regular images, SVGs and CSS backgrounds, needs no account and runs locally.\n\nThe Firefox listing is in review, and bulk downloads are planned next.",
    projects: ["picnsave"],
    followups: ["What else has he built?", "What's his tech stack?"],
  },
  {
    id: "experience",
    question: "Where has he worked?",
    keywords: ["experience", "career", "job", "jobs", "worked", "employer", "company", "companies", "zoho", "rocket", "xyra", "tradala"],
    answer:
      "- **Tradala Trade Solutions / Xyra Labs**, developer, April 2025 to October 2026. Web3 frontends: lottery, swaps, trading.\n- **Rocket Finance**, developer / full stack, February 2023 to April 2024. Spring Boot APIs and Mifos X work for a lending product.\n- **Zoho**, incubation trainee in 2022, a short Java and C++ programme.",
    projects: [],
    followups: ["What did he do on Kaching?", "Is he open to work?"],
  },
  {
    id: "tech",
    question: "What's his tech stack?",
    keywords: ["tech", "stack", "technologies", "tools", "skills", "languages", "react", "next", "typescript", "java"],
    answer:
      "Day to day it's **React, Next.js, TypeScript and Tailwind CSS**, with Framer Motion for animation. On the Web3 side he's done Solana wallet integration and trading UIs. He also has backend experience with **Java, Spring Boot and MySQL** from his time at Rocket Finance, and has used MongoDB, PostgreSQL and Supabase.",
    projects: [],
    followups: ["What has he worked on?", "Where has he worked?"],
  },
  {
    id: "contact",
    question: "How can I reach him?",
    keywords: ["contact", "email", "reach", "message", "linkedin", "connect", "talk"],
    answer: `Email is best: ${mail}. He's also on [LinkedIn](https://www.linkedin.com/in/sarukhan-muthuraman/) and [GitHub](https://github.com/thedirtyastro).`,
    projects: [],
    followups: ["Is he open to work?", "What has he worked on?"],
  },
  {
    id: "who",
    question: "Who is Saruk?",
    keywords: ["who", "about", "introduce", "saruk", "sarukhan", "background", "yourself"],
    answer: `${profile.name}, Saruk for short, is a frontend developer from Madurai. He studied IT at PSNA College of Engineering and Technology, started out writing Spring Boot APIs at Rocket Finance, and spent the last stretch building Web3 interfaces at Xyra Labs. Outside work he's into photography and travel.`,
    projects: [],
    followups: ["What has he worked on?", "Is he open to work?"],
  },
]);

export const suggestedQuestions = faq.map((f) => f.question);
