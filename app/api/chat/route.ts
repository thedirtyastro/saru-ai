import { streamText, convertToModelMessages, createUIMessageStreamResponse, toUIMessageStream, type UIMessage, type UIMessageChunk } from "ai";
import { openai } from "@ai-sdk/openai";
import { buildInstructions } from "@/lib/knowledge";
import { answerOffline, formatOffline } from "@/lib/offline";
import { CHAT_LIMITS, chatRequestSchema } from "@/lib/schemas";
import { clientIp, rateLimit, sameOrigin } from "@/lib/rate-limit";
import { parseAssistantText } from "@/components/chat/parse";

export const runtime = "nodejs";
export const maxDuration = 30;

const MODEL = process.env.OPENAI_MODEL || "gpt-4.1-mini";

const json = (body: unknown, status: number, headers?: Record<string, string>) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json", "Cache-Control": "no-store", ...headers } });

/** Streams text in the same UI-message protocol the AI SDK uses, so the client needs no special path. */
function offlineResponse(text: string) {
  const id = "offline-text";
  const words = text.match(/\S+\s*|\n+/g) ?? [text];
  let i = 0;
  const stream = new ReadableStream<UIMessageChunk>({
    start(c) {
      c.enqueue({ type: "start" });
      c.enqueue({ type: "text-start", id });
    },
    async pull(c) {
      if (i >= words.length) {
        c.enqueue({ type: "text-end", id });
        c.enqueue({ type: "finish" });
        c.close();
        return;
      }
      c.enqueue({ type: "text-delta", id, delta: words[i++] });
      await new Promise((r) => setTimeout(r, 14));
    },
  });
  return createUIMessageStreamResponse({ stream, headers: { "Cache-Control": "no-store", "X-Assistant-Mode": "offline" } });
}

export async function POST(req: Request) {
  if (!sameOrigin(req)) return json({ error: "forbidden" }, 403);

  const ip = clientIp(req);
  const rl = await rateLimit("chat", ip, 20, 60);
  if (!rl.ok) return json({ error: "rate_limited", retryAfter: rl.retryAfter }, 429, { "Retry-After": String(rl.retryAfter) });

  const raw = await req.text();
  if (raw.length > CHAT_LIMITS.maxBodyBytes) return json({ error: "too_large" }, 413);

  let parsed;
  try {
    parsed = chatRequestSchema.safeParse(JSON.parse(raw));
  } catch {
    return json({ error: "invalid_json" }, 400);
  }
  if (!parsed.success) return json({ error: "invalid_request" }, 400);

  // Keep only text, cap length and history, and make sure the conversation ends with a user turn.
  const messages: UIMessage[] = parsed.data.messages
    .map((m, idx) => {
      const text = m.parts.filter((p) => p.type === "text" && typeof p.text === "string").map((p) => p.text as string).join("");
      const clean = m.role === "assistant" ? parseAssistantText(text).markdown.slice(0, 3000) : text.slice(0, CHAT_LIMITS.maxChars);
      return { id: m.id ?? `m${idx}`, role: m.role, parts: [{ type: "text" as const, text: clean }] } satisfies UIMessage;
    })
    .filter((m) => (m.parts[0] as { text: string }).text.trim().length > 0)
    .slice(-CHAT_LIMITS.maxMessages);

  const last = messages[messages.length - 1];
  if (!last || last.role !== "user") return json({ error: "invalid_request" }, 400);
  const question = (last.parts[0] as { text: string }).text;

  if (parsed.data.offline || !process.env.OPENAI_API_KEY) {
    return offlineResponse(formatOffline(answerOffline(question)));
  }

  const result = streamText({
    model: openai(MODEL),
    instructions: buildInstructions(),
    messages: await convertToModelMessages(messages),
    maxOutputTokens: 700,
    temperature: 0.3,
    abortSignal: req.signal,
    onError: ({ error }) => console.error("[chat] model error:", error instanceof Error ? error.message : "unknown"),
  });

  return createUIMessageStreamResponse({
    stream: toUIMessageStream({ stream: result.stream, onError: () => "ai_unavailable" }),
    headers: { "Cache-Control": "no-store" },
  });
}

/** Lets the client show whether the live model or the offline responder is answering. */
export async function GET() {
  return json({ ai: Boolean(process.env.OPENAI_API_KEY) }, 200);
}
