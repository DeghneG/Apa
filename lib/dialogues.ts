// Short signed dialogues: sequences of verified sign ids. Unlock by conversation level.
export interface Dialogue { level: number; title: string; lines: { who: "You" | "Mika"; sign: string }[] }

export const LEVELS = [
  { level: 0, name: "Just starting", need: 0 },
  { level: 1, name: "Friendly hello", need: 4 },
  { level: 2, name: "Polite classmate", need: 8 },
  { level: 3, name: "Helpful partner", need: 14 },
  { level: 4, name: "Confident includer", need: 20 },
];

export const DIALOGUES: Dialogue[] = [
  { level: 1, title: "Saying hello", lines: [{ who: "You", sign: "hello" }, { who: "Mika", sign: "hello" }, { who: "You", sign: "nice-to-meet-you" }] },
  { level: 2, title: "Morning chat", lines: [{ who: "You", sign: "good-morning" }, { who: "Mika", sign: "good-morning" }, { who: "You", sign: "how-are-you" }, { who: "Mika", sign: "im-fine" }] },
  { level: 3, title: "Stuck on homework", lines: [{ who: "You", sign: "dont-understand" }, { who: "Mika", sign: "slow" }, { who: "You", sign: "understand" }, { who: "You", sign: "thank-you" }] },
  { level: 4, title: "End of the day", lines: [{ who: "You", sign: "dont-know" }, { who: "Mika", sign: "know" }, { who: "You", sign: "thank-you" }, { who: "Mika", sign: "welcome" }, { who: "You", sign: "see-you-tomorrow" }] },
];
