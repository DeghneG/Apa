import { NextResponse } from "next/server";

export const runtime = "nodejs";
const MODEL = "claude-haiku-5-5";

const SYSTEM = `You write friendly, short, encouraging supporting text for a school app that helps hearing classmates and teachers in the Philippines include a Deaf student.
Hard rules:
- NEVER describe how to make any sign (no handshapes, movements, locations). Signs come only from verified human video clips.
- NEVER judge whether someone signed correctly.
- Use plain, warm English. Do not use the word "deaf-mute". Say "Deaf" for the community.
- Reply with ONLY the JSON requested, no markdown fences.`;

const clip = (v: unknown, n = 120) => String(v ?? "").slice(0, n);

function prompt(body: any): string | null {
  switch (body.kind) {
    case "quiz-copy": {
      const items = Array.isArray(body.items) ? body.items.slice(0, 10).map((i: any) => clip(i.meaning, 40)) : [];
      if (!items.length) return null;
      return `For each meaning below, write one varied quiz question stem asking which meaning matches the signer in the video clip. Keep each under 14 words; vary wording and situation (classroom, recess, group work). Do not describe the sign. Meanings: ${JSON.stringify(items)}. Return JSON: {"stems": [string, ...]} in the same order.`;
    }
    case "quiz-feedback":
      return `A hearing student scored ${Number(body.score) || 0} out of ${Number(body.total) || 0} on a sign-meaning quiz. Write 2 encouraging sentences. Return JSON: {"message": string}`;
    case "scenario":
      return `Write a NEW short classroom scenario (3-4 sentences) in a Philippine school where a hearing student must decide how to include a Deaf classmate named Mika. Avoid these titles: ${JSON.stringify(Array.isArray(body.avoid) ? body.avoid.slice(0, 8).map((x: unknown) => clip(x, 80)) : [])}. Give exactly 3 choices with tone "great", "okay" or "tryagain" (at least one "great") and gentle one-sentence feedback each. Return JSON: {"title": string, "story": string, "choices": [{"text": string, "tone": "great"|"okay"|"tryagain", "feedback": string}]}`;
    case "etiquette":
      return `Explain this Deaf etiquette tip in friendly words with a tiny classroom example, max 3 sentences: "${clip(body.tip, 200)}". Return JSON: {"text": string}`;
    default:
      return null;
  }
}

// ---- Abuse protection -------------------------------------------------------------------------------------------
// Per-IP: at most PER_IP_LIMIT requests per rolling minute. Global: at most DAILY_CAP model calls per UTC day.
// When a limit is hit we answer 429 and the app falls back to its built-in human-written content.
// NOTE: counters live in this server instance's memory. On Vercel (serverless) that makes them best-effort: each warm
// instance counts separately and counts reset on a cold start. For a hard cap, move the counters to Upstash Redis / Vercel KV.
const PER_IP_LIMIT = Number(process.env.AI_RATE_LIMIT_PER_MIN ?? 8);
const DAILY_CAP = Number(process.env.AI_DAILY_CAP ?? 300);
const MAX_BODY = 4096;
const hits = new Map<string, number[]>();
const day = { key: "", n: 0 };

function clientIp(req: Request) {
  return (req.headers.get("x-forwarded-for")?.split(",")[0] ?? req.headers.get("x-real-ip") ?? "unknown").trim();
}

function checkLimits(ip: string): { ok: true } | { ok: false; retry: number; reason: "rate" | "daily" } {
  const now = Date.now();
  const today = new Date(now).toISOString().slice(0, 10);
  if (day.key !== today) { day.key = today; day.n = 0; }
  if (day.n >= DAILY_CAP) {
    const tomorrow = Date.UTC(new Date(now).getUTCFullYear(), new Date(now).getUTCMonth(), new Date(now).getUTCDate() + 1);
    return { ok: false, retry: Math.ceil((tomorrow - now) / 1000), reason: "daily" };
  }
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 60_000);
  if (recent.length >= PER_IP_LIMIT) {
    hits.set(ip, recent);
    return { ok: false, retry: Math.max(1, Math.ceil((60_000 - (now - recent[0])) / 1000)), reason: "rate" };
  }
  recent.push(now); hits.set(ip, recent); day.n++;
  if (hits.size > 5000) for (const [k, v] of hits) if (!v.some((t) => now - t < 60_000)) hits.delete(k); // keep memory bounded
  return { ok: true };
}

export async function POST(req: Request) {
  const key = process.env.ANTHROPIC_API_KEY;
  let body: any;
  try {
    const raw = await req.text();
    if (raw.length > MAX_BODY) return NextResponse.json({ error: "too large" }, { status: 413 });
    body = JSON.parse(raw);
  } catch { return NextResponse.json({ error: "bad request" }, { status: 400 }); }
  const user = prompt(body);
  if (!user) return NextResponse.json({ error: "bad request" }, { status: 400 });
  const lim = checkLimits(clientIp(req));
  if (!lim.ok) {
    return NextResponse.json({ error: lim.reason === "daily" ? "daily limit reached" : "too many requests" }, { status: 429, headers: { "Retry-After": String(lim.retry) } });
  }
  // No key: answer 200 so the browser logs no network error; the client then shows its labelled examples.
  if (!key) return NextResponse.json({ unavailable: true });
  try {
    const r = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "content-type": "application/json", "x-api-key": key, "anthropic-version": "2023-06-01" },
      body: JSON.stringify({ model: MODEL, max_tokens: 900, system: SYSTEM, messages: [{ role: "user", content: user }] }),
      signal: AbortSignal.timeout(15000),
    });
    if (!r.ok) return NextResponse.json({ error: "AI unavailable" }, { status: 502 });
    const data = await r.json();
    const text: string = data.content?.[0]?.text ?? "";
    const json = JSON.parse(text.slice(text.indexOf("{"), text.lastIndexOf("}") + 1));
    return NextResponse.json(json);
  } catch {
    return NextResponse.json({ error: "AI unavailable" }, { status: 502 });
  }
}
