/**
 * Fixed-window rate limiter.
 *  - With UPSTASH_REDIS_REST_URL/TOKEN set → shared across serverless instances (recommended on Vercel).
 *  - Otherwise in-memory per instance, which is a best-effort guard rather than a hard guarantee.
 */
type Result = { ok: boolean; remaining: number; retryAfter: number };

const memory = new Map<string, { count: number; resetAt: number }>();

function memoryLimit(key: string, limit: number, windowSec: number): Result {
  const now = Date.now();
  if (memory.size > 5000) for (const [k, v] of memory) if (v.resetAt < now) memory.delete(k);
  const hit = memory.get(key);
  if (!hit || hit.resetAt < now) {
    memory.set(key, { count: 1, resetAt: now + windowSec * 1000 });
    return { ok: true, remaining: limit - 1, retryAfter: 0 };
  }
  hit.count += 1;
  return { ok: hit.count <= limit, remaining: Math.max(0, limit - hit.count), retryAfter: Math.ceil((hit.resetAt - now) / 1000) };
}

async function upstashLimit(key: string, limit: number, windowSec: number): Promise<Result | null> {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) return null;
  try {
    const res = await fetch(`${url}/pipeline`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify([["INCR", key], ["EXPIRE", key, String(windowSec), "NX"], ["TTL", key]]),
      cache: "no-store",
      signal: AbortSignal.timeout(1500),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { result: number }[];
    const count = Number(data[0]?.result ?? 1);
    const ttl = Math.max(1, Number(data[2]?.result ?? windowSec));
    return { ok: count <= limit, remaining: Math.max(0, limit - count), retryAfter: ttl };
  } catch {
    return null; // fall back to memory rather than failing the request
  }
}

export async function rateLimit(bucket: string, ip: string, limit: number, windowSec: number): Promise<Result> {
  const key = `saruk:${bucket}:${ip}`;
  return (await upstashLimit(key, limit, windowSec)) ?? memoryLimit(key, limit, windowSec);
}

export function clientIp(req: Request): string {
  const h = req.headers;
  return (
    h.get("x-vercel-forwarded-for")?.split(",")[0]?.trim() ||
    h.get("x-real-ip") ||
    h.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    "unknown"
  );
}

/** Reject cross-site browser requests. Non-browser clients (no Origin) are still rate limited. */
export function sameOrigin(req: Request): boolean {
  const origin = req.headers.get("origin");
  if (!origin) return true;
  const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}
