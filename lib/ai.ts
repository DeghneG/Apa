import { DEMO_ETIQUETTE, DEMO_FEEDBACK, DEMO_SCENARIOS } from "./demo";

// "live" = written by the AI model just now. "example" = pre-written by us, shown when the live helper isn't available.
export type AiSource = "live" | "example";

function example(payload: Record<string, unknown>): object | null {
  switch (payload.kind) {
    case "scenario": {
      const avoid = Array.isArray(payload.avoid) ? payload.avoid : [];
      return DEMO_SCENARIOS.find((s) => !avoid.includes(s.title)) ?? null;
    }
    case "quiz-feedback": {
      const hi = Number(payload.score) >= Number(payload.total) * 0.7;
      return { message: hi ? DEMO_FEEDBACK.high : DEMO_FEEDBACK.low };
    }
    case "etiquette": {
      const title = String(payload.tip ?? "").split(":")[0];
      return DEMO_ETIQUETTE[title] ? { text: DEMO_ETIQUETTE[title] } : null;
    }
    default:
      return null; // quiz-copy: the built-in question wording is used as is
  }
}

// Asks the live AI first. If that fails for any reason, falls back to a hand-written example, and says which one it is.
export async function ai<T>(payload: Record<string, unknown>): Promise<(T & { source: AiSource }) | null> {
  try {
    const r = await fetch("/api/ai", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(payload) });
    if (r.ok) {
      const j = await r.json();
      if (!j.unavailable) return { ...j, source: "live" } as T & { source: AiSource };
    }
  } catch { /* fall through to the example */ }
  const ex = example(payload);
  return ex ? ({ ...ex, source: "example" } as T & { source: AiSource }) : null;
}
