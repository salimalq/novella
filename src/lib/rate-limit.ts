import "server-only";
import { NextRequest, NextResponse } from "next/server";

/**
 * In-process sliding-window rate limiting.
 *
 * Scope, stated plainly: this protects one server instance. Behind several
 * instances each keeps its own counters, so the effective ceiling multiplies
 * by the instance count, and every counter resets on deploy. That is the right
 * trade for this app — it stops the abuse that actually threatens it (one
 * client hammering the paid AI endpoints in a loop) with no infrastructure —
 * but it is not a defence against a distributed attack. If this ever needs to
 * hold across instances, swap the Map for Redis/Upstash behind `consume()`;
 * nothing outside this file needs to change.
 */

export interface RateLimitRule {
  /** Bucket name, so one client's chat budget is separate from its search budget. */
  name: string;
  /** Requests permitted per window. */
  max: number;
  windowMs: number;
}

const MINUTE = 60_000;

/**
 * Budgets are set by what a request costs us, not by what feels generous.
 * The AI routes each spend real money per call and are the only endpoints
 * where a loop is expensive rather than merely rude.
 */
export const LIMITS = {
  /** Up to six Groq completions per request — the priciest thing here. */
  aiChat: { name: "ai-chat", max: 12, windowMs: 5 * MINUTE },
  /** Vision on a multi-megabyte image, plus catalogue lookups per candidate. */
  aiScan: { name: "ai-scan", max: 8, windowMs: 5 * MINUTE },
  /** Cheap for us, but spam here risks our IP with the upstream catalogue. */
  search: { name: "search", max: 60, windowMs: MINUTE },
  /** Two upstream queries per call, one of them large. */
  related: { name: "related", max: 30, windowMs: MINUTE },
  detail: { name: "detail", max: 60, windowMs: MINUTE },
  /** Hits third-party retail APIs that have their own hard quotas. */
  prices: { name: "prices", max: 30, windowMs: MINUTE },
  /** Irreversible and authenticated; a human needs it once, ever. */
  accountDelete: { name: "account-delete", max: 5, windowMs: 60 * MINUTE },
} as const satisfies Record<string, RateLimitRule>;

/** Timestamps of recent hits per key. Length is bounded by the rule's `max`. */
const hits = new Map<string, number[]>();

/**
 * A spoofed `x-forwarded-for` would otherwise let one attacker mint unlimited
 * keys and exhaust memory — which turns the rate limiter itself into the
 * denial-of-service vector. Bounded, with the coldest keys evicted first.
 */
const MAX_TRACKED_KEYS = 20_000;

function sweep(now: number) {
  for (const [key, times] of hits) {
    // Nothing in the last hour is dead weight regardless of which rule made it.
    if (times.length === 0 || now - times[times.length - 1] > 60 * MINUTE) {
      hits.delete(key);
    }
  }
  if (hits.size <= MAX_TRACKED_KEYS) return;

  // Still oversized: drop the least recently seen keys.
  const byAge = [...hits.entries()].sort((a, b) => a[1][a[1].length - 1] - b[1][b[1].length - 1]);
  for (const [key] of byAge.slice(0, hits.size - MAX_TRACKED_KEYS)) hits.delete(key);
}

let requestsSinceSweep = 0;

/**
 * Best-effort client identity.
 *
 * `x-forwarded-for` is trusted here because this app is expected to run behind
 * a proxy that overwrites it (Vercel and friends do). Deployed with the port
 * exposed directly, the header is attacker-controlled and this degrades to
 * per-claimed-identity limiting — the key-count cap above is what keeps that
 * from becoming a memory attack.
 */
function clientKey(request: NextRequest): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first.slice(0, 64);
  }
  return request.headers.get("x-real-ip")?.slice(0, 64) ?? "local";
}

export interface RateLimitResult {
  ok: boolean;
  limit: number;
  remaining: number;
  /** Seconds until the caller may retry. Only meaningful when `ok` is false. */
  retryAfter: number;
}

export function checkRateLimit(request: NextRequest, rule: RateLimitRule): RateLimitResult {
  const now = Date.now();

  if (++requestsSinceSweep >= 500) {
    requestsSinceSweep = 0;
    sweep(now);
  }

  const key = `${rule.name}:${clientKey(request)}`;
  const cutoff = now - rule.windowMs;
  const recent = (hits.get(key) ?? []).filter((t) => t > cutoff);

  if (recent.length >= rule.max) {
    hits.set(key, recent);
    const retryAfter = Math.max(1, Math.ceil((recent[0] + rule.windowMs - now) / 1000));
    return { ok: false, limit: rule.max, remaining: 0, retryAfter };
  }

  recent.push(now);
  hits.set(key, recent);
  return { ok: true, limit: rule.max, remaining: rule.max - recent.length, retryAfter: 0 };
}

/** Advertises the budget on successful responses so clients can self-pace. */
export function withRateLimitHeaders<T extends NextResponse>(
  response: T,
  result: RateLimitResult
): T {
  response.headers.set("RateLimit-Limit", String(result.limit));
  response.headers.set("RateLimit-Remaining", String(result.remaining));
  return response;
}

export function rateLimitedResponse(result: RateLimitResult, message: string): NextResponse {
  const response = NextResponse.json({ error: message }, { status: 429 });
  response.headers.set("Retry-After", String(result.retryAfter));
  response.headers.set("RateLimit-Limit", String(result.limit));
  response.headers.set("RateLimit-Remaining", "0");
  return response;
}

/**
 * Rejects a body before it is parsed.
 *
 * Every route here calls `request.json()`, which will happily buffer whatever
 * arrives into memory; the scan route's size check ran only *after* the whole
 * payload had already been parsed. Content-Length is client-supplied and so
 * only a first line of defence, but it is a free one.
 */
export function isBodyTooLarge(request: NextRequest, maxBytes: number): boolean {
  const declared = Number(request.headers.get("content-length") ?? 0);
  return Number.isFinite(declared) && declared > maxBytes;
}

/**
 * Blocks cross-site form posts at state-changing endpoints. Supabase's session
 * cookie is SameSite=Lax, which already stops the basic case; this closes the
 * gap for anything that sets a laxer cookie later.
 */
export function isSameOrigin(request: NextRequest): boolean {
  const origin = request.headers.get("origin");
  // Same-origin fetches from some browsers omit Origin entirely; absence is
  // not evidence of an attack, and requiring it would break those clients.
  if (!origin) return true;
  try {
    return new URL(origin).host === request.headers.get("host");
  } catch {
    return false;
  }
}
