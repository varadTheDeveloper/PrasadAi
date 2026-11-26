// Vercel: GET/POST /api/draft
// Turns one customer's own selections into a short review draft with Claude.
// The shared logic lives in lib/review-prompt.js; Cloudflare's version is
// functions/api/draft.js.
//
// Without ANTHROPIC_API_KEY this returns 503 and the page falls back to the
// in-browser template composer, so the site works with no AI at all.

import Anthropic from "@anthropic-ai/sdk";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { DEFAULT_MODEL, SLUG_RE, validate, draftReview, makeRateLimiter } from "../lib/review-prompt.js";

const MODEL = process.env.CLAUDE_MODEL || DEFAULT_MODEL;
const limited = makeRateLimiter(12);

let client;
function getClient() {
  if (!client) client = new Anthropic();
  return client;
}

async function loadBusiness(slug) {
  if (!SLUG_RE.test(slug)) return null;
  try {
    const file = path.join(process.cwd(), "businesses", `${slug}.json`);
    return JSON.parse(await readFile(file, "utf8"));
  } catch {
    return null;
  }
}

function readBody(req) {
  if (req.body && typeof req.body === "object") return Promise.resolve(req.body);
  return new Promise((resolve, reject) => {
    let data = "";
    req.on("data", (c) => {
      data += c;
      if (data.length > 20_000) reject(new Error("too large"));
    });
    req.on("end", () => {
      try { resolve(JSON.parse(data || "{}")); } catch (e) { reject(e); }
    });
    req.on("error", reject);
  });
}

function send(res, status, obj) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.end(JSON.stringify(obj));
}

export { validate };

export default async function handler(req, res) {
  // GET tells the page whether AI drafting is switched on (no key, no AI).
  if (req.method === "GET") return send(res, 200, { ai: Boolean(process.env.ANTHROPIC_API_KEY) });
  if (req.method !== "POST") return send(res, 405, { error: "GET or POST only" });

  const ip = String(req.headers["x-forwarded-for"] || req.socket?.remoteAddress || "?").split(",")[0].trim();
  if (limited(ip)) return send(res, 429, { error: "slow down" });

  let body;
  try { body = await readBody(req); } catch { return send(res, 400, { error: "bad json" }); }

  const biz = await loadBusiness(String(body.slug || ""));
  if (!biz) return send(res, 404, { error: "unknown business" });

  const input = validate(biz, body);
  if (input.error) return send(res, 400, { error: input.error });

  if (!process.env.ANTHROPIC_API_KEY) return send(res, 503, { error: "no_ai" });

  try {
    const out = await draftReview(getClient(), MODEL, biz, input);
    return send(res, out.status, out.body);
  } catch (err) {
    if (err instanceof Anthropic.RateLimitError) return send(res, 429, { error: "busy" });
    if (err instanceof Anthropic.APIError) {
      console.error("anthropic error", err.status, err.message);
      return send(res, 502, { error: "ai_error" });
    }
    console.error(err);
    return send(res, 500, { error: "server_error" });
  }
}
