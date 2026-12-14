import { DEMO_ETIQUETTE, DEMO_FEEDBACK, DEMO_SCENARIOS } from "./demo";

export type AiSource = "example";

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

// No AI service is called. Every answer is a pre-written example from lib/demo.ts, and the screens say so.
export async function ai<T>(payload: Record<string, unknown>): Promise<(T & { source: AiSource }) | null> {
  const ex = example(payload);
  return ex ? ({ ...ex, source: "example" } as T & { source: AiSource }) : null;
}
