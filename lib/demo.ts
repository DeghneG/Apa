// Pre-written stand-ins for the AI helper. They are shown, clearly labelled "Example", when no live AI answer is available
// (no API key, rate limit, network error). They are written by hand: a live call replaces them with the same shape.
// None of them describes or judges a sign.
import type { Scenario } from "./scenarios";

export const DEMO_SCENARIOS: Scenario[] = [
  {
    id: "demo-lunch",
    title: "Lunch line, no way to ask",
    story: "At recess you notice Mika standing alone at the canteen counter. The tindera is asking something, and Mika can't tell what. People behind them are getting impatient.",
    signs: ["hello", "slow"],
    choices: [
      { text: "Step beside Mika, smile, and point to the menu board so they can show what they want.", tone: "great", feedback: "Nice. Pointing and gesturing is a real way to communicate, and you stayed beside Mika instead of speaking for them." },
      { text: "Order for Mika without asking them.", tone: "okay", feedback: "Kind, but Mika may want to choose. Offer help first and let them decide." },
      { text: "Wait and hope the tindera figures it out.", tone: "tryagain", feedback: "A small gesture would help a lot here. Try pointing, writing the item, or showing it on your phone." },
    ],
  },
  {
    id: "demo-group-chat",
    title: "The group chat keeps going without Mika",
    story: "Your group is planning a presentation by chatting out loud. Mika is sitting with you but has stopped joining in. Someone says, \"We'll just tell them later.\"",
    signs: ["understand", "dont-understand"],
    choices: [
      { text: "Suggest writing ideas on a shared paper or note so everyone can follow.", tone: "great", feedback: "Great. A written or shared note keeps Mika in the conversation right now, not later." },
      { text: "Tell Mika the plan after the meeting.", tone: "tryagain", feedback: "Being told afterwards isn't the same as taking part. Include Mika while the group is deciding." },
      { text: "Ask Mika how they prefer the group to share ideas.", tone: "great", feedback: "Asking is respectful. Mika knows best what works for them." },
    ],
  },
];

export const DEMO_FEEDBACK = {
  high: "Great work! You are already helping Mika feel included. Keep practicing, then try a scenario next.",
  low: "A good start. Every sign you learn is one more way to say \"you belong here.\" Try the quiz again tomorrow.",
};

export const DEMO_ETIQUETTE: Record<string, string> = {
  "Get attention gently": "Wave where Mika can see you, or tap their shoulder lightly, then wait for them to look up. For example, if you need to ask about homework, wave first and smile before you start writing or speaking.",
  "Face the person": "Stand where Mika can see your face and hands, and keep looking at them while you talk. For example, if you're explaining a task, put the paper between you instead of turning to the board.",
  "Keep eye contact": "Look at Mika, not at a friend or interpreter, so they know you are talking to them. For example, if a friend is helping explain, still turn to Mika when you reply.",
  "Don't shout": "Shouting doesn't make words easier to understand. For example, instead of repeating louder, write your message or use a note on your phone.",
  "Be patient and honest": "If you didn't understand, say so and try another way, such as writing or gesturing. For example, if you miss what Mika wrote, say \"Sorry, can you write that again?\" instead of nodding.",
  "Make sure they're included": "Share notes and speak to the group in a way that Mika can follow. For example, pass the meeting notes around so Mika sees them too.",
};
