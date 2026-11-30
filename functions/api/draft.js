// Cloudflare Pages Function: GET/POST /api/draft
// Same behaviour as the Vercel version in api/draft.js; shared logic is in
// lib/review-prompt.js. Set ANTHROPIC_API_KEY (and optionally CLAUDE_MODEL)
// under the Pages project's Settings -> Variables and Secrets.

import Anthropic from "@anthropic-ai/sdk";
import { DEFAULT_MODEL, SLUG_RE, validate, draftReview, makeRateLimiter } from "../../lib/review-prompt.js";

const limited = makeRateLimiter(12);

function json(status, obj) {
  return new Response(JSON.stringify(obj), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" },
  });
}

// Business configs are static files of the same site, so read them through the asset server.
async function loadBusiness(env, requestUrl, slug) {
  if (!SLUG_RE.test(slug)) return null;
  const res = await env.ASSETS.fetch(new URL(`/businesses/${slug}.json`, requestUrl));
  if (!res.ok) return null;
  try { return await res.json(); } catch { return null; }
}

export async function onRequestGet({ env }) {
  // Tells the page whether AI drafting is switched on (no key, no AI).
  return json(200, { ai: Boolean(env.ANTHROPIC_API_KEY) });
}

export async function onRequestPost({ request, env }) {
  const ip = request.headers.get("CF-Connecting-IP") || "?";
  if (limited(ip)) return json(429, { error: "slow down" });

  const raw = await request.text();
  if (raw.length > 20_000) return json(400, { error: "too large" });
  let body;
  try { body = JSON.parse(raw || "{}"); } catch { return json(400, { error: "bad json" }); }

  const biz = await loadBusiness(env, request.url, String(body.slug || ""));
  if (!biz) return json(404, { error: "unknown business" });

  const input = validate(biz, body);
  if (input.error) return json(400, { error: input.error });

  if (!env.ANTHROPIC_API_KEY) return json(503, { error: "no_ai" });

  try {
    const client = new Anthropic({ apiKey: env.ANTHROPIC_API_KEY });
    const out = await draftReview(client, env.CLAUDE_MODEL || DEFAULT_MODEL, biz, input);
    return json(out.status, out.body);
  } catch (err) {
    if (err instanceof Anthropic.RateLimitError) return json(429, { error: "busy" });
    if (err instanceof Anthropic.APIError) {
      console.error("anthropic error", err.status, err.message);
      return json(502, { error: "ai_error" });
    }
    console.error(err);
    return json(500, { error: "server_error" });
  }
}

export async function onRequest() {
  return json(405, { error: "GET or POST only" });
}
