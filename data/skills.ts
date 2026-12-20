import { z } from "zod";
import { skillCategorySchema } from "./schema";

/** Grouped the way Saruk groups them on his résumé. `projects` links a tool to projects where it was used. */
const t = (name: string, projects: string[] = []) => ({ name, projects });

export const skillCategories = z.array(skillCategorySchema).parse([
  {
    id: "frontend",
    label: "Frontend",
    items: [
      t("React", ["kaching", "saru-ui"]), t("Next.js", ["kaching", "kana-swap", "outreach-crm"]), t("TypeScript", ["outreach-crm"]),
      t("JavaScript"), t("Tailwind CSS", ["kaching", "perps-swap-ui"]), t("HTML & CSS / SCSS"), t("Framer Motion", ["kaching", "kanalabs-hero"]),
      t("Zustand"), t("Redux"),
    ],
  },
  { id: "web3", label: "Web3", items: [t("Solana", ["kaching"]), t("Wallet integration", ["kaching"]), t("Trading & swap UIs", ["kana-swap", "perps-swap-ui"]), t("TradingView", ["tradingview-plugins"])] },
  { id: "backend", label: "Backend", items: [t("Java", ["rocket-finance"]), t("Spring Boot", ["rocket-finance", "mifos-admin-tool"]), t("REST APIs", ["rocket-finance"]), t("Angular / AngularJS", ["mifos-admin-tool"])] },
  { id: "data", label: "Databases", items: [t("MySQL", ["rocket-finance"]), t("MongoDB", ["kaching"]), t("PostgreSQL", ["points-leaderboard"]), t("Supabase", ["outreach-crm"])] },
  { id: "tooling", label: "Tools & cloud", items: [t("Git & GitHub"), t("AWS (EC2, RDS)"), t("Figma"), t("Vercel")] },
]);

export const allSkillNames = skillCategories.flatMap((c) => c.items.map((i) => i.name));
