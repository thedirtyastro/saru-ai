import { contactSchema } from "@/lib/schemas";
import { clientIp, rateLimit, sameOrigin } from "@/lib/rate-limit";

export const runtime = "nodejs";

const json = (body: unknown, status = 200, headers?: Record<string, string>) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json", "Cache-Control": "no-store", ...headers } });

export async function POST(req: Request) {
  if (!sameOrigin(req)) return json({ error: "forbidden" }, 403);

  const rl = await rateLimit("contact", clientIp(req), 3, 600);
  if (!rl.ok) return json({ error: "rate_limited", retryAfter: rl.retryAfter }, 429, { "Retry-After": String(rl.retryAfter) });

  const raw = await req.text();
  if (raw.length > 8000) return json({ error: "too_large" }, 413);

  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return json({ error: "invalid_json" }, 400);
  }

  const parsed = contactSchema.safeParse(body);
  if (!parsed.success) {
    const fields: Record<string, string> = {};
    for (const issue of parsed.error.issues) fields[String(issue.path[0] ?? "form")] ??= issue.message;
    // A filled honeypot gets a silent success so bots learn nothing.
    if (fields.website) return json({ ok: true });
    return json({ error: "validation", fields }, 422);
  }

  const { name, email, message } = parsed.data;
  const key = process.env.RESEND_API_KEY;
  const to = process.env.CONTACT_TO_EMAIL;
  const from = process.env.CONTACT_FROM_EMAIL;
  if (!key || !to || !from) return json({ error: "unavailable" }, 503);

  const safeName = name.replace(/[\r\n]+/g, " ");
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from,
        to: [to],
        reply_to: email,
        subject: `Portfolio message from ${safeName}`,
        text: `From: ${safeName} <${email}>\n\n${message}`,
      }),
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) {
      console.error("[contact] resend failed with status", res.status);
      return json({ error: "delivery_failed" }, 502);
    }
    return json({ ok: true });
  } catch (e) {
    console.error("[contact] delivery error:", e instanceof Error ? e.message : "unknown");
    return json({ error: "delivery_failed" }, 502);
  }
}
