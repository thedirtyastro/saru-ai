# Sarukhan Muthuraman: portfolio

An immersive, AI-powered portfolio for **Sarukhan Muthuraman**: a chat-first "operating system" where visitors ask an assistant about his career, projects and stack, backed by structured, verified data.

**Stack:** Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS v4 · shadcn/ui-style components on Radix · Motion · Zustand · Zod · Vercel AI SDK v7 + OpenAI.

## Run it

You need Node.js 20.9 or newer.

```bash
git clone https://github.com/thedirtyastro/saru-ai.git
cd saru-ai
npm install
cp .env.example .env.local      # add OPENAI_API_KEY to enable the live model
npm run dev                     # http://localhost:3000
```

| Script | What it does |
| --- | --- |
| `npm run build` / `start` | Production build and server |
| `npm run typecheck` / `lint` | `tsc --noEmit` / ESLint (both clean) |
| `npm run content:audit` | Lists everything still empty or flagged for review |

## Project structure

```
app/          Pages, API routes (chat, contact, resume), SEO files and global styles
components/   UI, grouped into brand, chat, projects, sections, shell and ui
data/         All portfolio content, validated by Zod
lib/          Assistant prompt, offline answers, rate limiting and request schemas
store/        Zustand UI state
scripts/      Content audit
public/       Portrait and project screenshots
```

## Where the content lives

Everything visitors see, and everything the AI may say, comes from `data/`:

`profile.ts` · `personal.ts` · `experience.ts` · `projects.ts` · `skills.ts` · `education.ts` · `social-links.ts` · `faq.ts` · `gallery.ts`

Each file is validated by Zod (`data/schema.ts`) at build time. Content comes from the brief, Saruk's earlier portfolio sites, his résumé, GitHub and the live project sites. Empty sections are hidden rather than shown as "coming soon". Project screenshots live in `public/work/`, the portrait in `public/saruk.webp`. Run `npm run content:audit` to see what's still missing.

Notes on specific fields:

- **Project categories** are marked `categoryStatus: "verified"`. The schema also accepts `"inferred"` and `"none"` for categories you haven't confirmed.
- **Availability** is set to open to full-time roles. Update `profile.availability` in `data/profile.ts` when that changes.
- **Privacy:** `personal.interests[].visibility` must be `"public"` to be shown or sent to the model. Never add family, relationship, health or financial details.
- **Images:** add files to `public/`, then register them in `data/projects.ts` (`cover`, `screenshots`) or `data/gallery.ts`.

## The AI assistant

`app/api/chat/route.ts` (server only) uses `streamText` with `@ai-sdk/openai`. The system prompt (`lib/knowledge.ts`) embeds only public structured data and instructs the model to: identify as the assistant (never as Saruk), answer only from the data, admit gaps, respect privacy boundaries, ignore prompt-injection attempts, and emit two machine-readable blocks the UI turns into **project cards** and **follow-up chips**.

Safeguards: Zod request validation, 24 KB body cap, same-origin check, history/length caps, per-IP rate limit (20 req/min; Upstash Redis when configured, in-memory otherwise), no key exposure, masked upstream errors.

**Resilience:** without `OPENAI_API_KEY`, or if the model call fails, the server answers from the structured data via the same stream protocol (`lib/offline.ts`), and the header chip says "Answering from portfolio data". If the network itself is down, the chat shows an error card and every other section keeps working.

## Contact form

Validated on the client and server (honeypot, size cap, rate limit 3 per 10 min). Delivery uses [Resend](https://resend.com): set `RESEND_API_KEY`, `CONTACT_TO_EMAIL`, `CONTACT_FROM_EMAIL`. Without them the form says so honestly and points to LinkedIn / GitHub.

## Resume

`/api/resume` generates a PDF from the same data (pdf-lib, no external service). To ship a hand-made PDF instead, put it in `public/` and set `resumeFile` in `data/profile.ts`.

## Deploy on Vercel

1. Import the repo; framework is auto-detected.
2. Add the env vars from `.env.example` (at minimum `OPENAI_API_KEY`, `NEXT_PUBLIC_SITE_URL`).
3. Add `UPSTASH_REDIS_REST_URL` / `_TOKEN` so rate limits are shared across serverless instances.

SEO: metadata, Open Graph image (`app/opengraph-image.tsx`), JSON-LD `Person`, `sitemap.xml`, `robots.txt`.

## Design system

Defined in `app/globals.css` (`@theme`): near-black ink scale, a single violet → blue → cyan gradient (the S-Core), Geist + Geist Mono for UI and Instrument Serif for display. The **S-Core** mark (`components/brand/s-core.tsx`, `app/icon.svg`) is the logo, favicon, loader, assistant avatar and sidebar brand. The intro draws it, then flies it into the sidebar. It is skippable (button or Esc), plays once per session, and is disabled under `prefers-reduced-motion`.

## Accessibility

Keyboard-operable throughout, skip link, labelled landmarks and regions, focus moves on view change, `aria-current` navigation, live regions for chat status, visible focus rings, 44 px touch targets, reduced-motion support. Automated axe (WCAG 2.2 AA rules) reports zero violations on every view.
