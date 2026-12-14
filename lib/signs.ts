// SIGN CONTENT RULE: every sign comes from a verified human source.
// Nothing here describes HOW a sign is made. The clip is the only source of truth.
//
// Source: FSL-105 dataset (Filipino Sign Language, 105 signs, adult Deaf FSL signers, reviewed by an FSL expert),
// Mendeley Data v2, licensed CC BY 4.0. https://data.mendeley.com/datasets/48y2y99mb9/2
// Confirm the license and the exact citation on that page before publishing.
//
// To add a clip: pick the best take of `fslLabel` from the dataset, trim/re-encode to public/clips/<id>.mp4,
// then set `verified: true` after a Deaf person or FSL teacher has reviewed the final selection.

import { REVIEWS, type Step } from "./review";

export type Category = "Greetings" | "Politeness" | "Understanding" | "People";

export interface Sign {
  id: string;
  fslLabel: string;    // label in the FSL-105 dataset
  meaning: string;     // English meaning (shown as caption)
  filipino: string;    // Filipino gloss for captions
  category: Category;
  tip: string;         // "when to use it"
  clip: string;        // /clips/<id>.mp4
  verified: boolean;   // true only after human review of the final clip
  source: string;      // credit line shown under the clip
  reviewedBy?: string; // "Name (role)" once a human reviewer approved this sign
  steps?: Step[];      // reviewer-written step captions, only present for approved signs
}

export const SOURCE_CREDIT = "FSL-105 dataset, Mendeley Data v2 (CC BY 4.0)";
export const SOURCE_URL = "https://data.mendeley.com/datasets/48y2y99mb9/2";

// verified is true ONLY when data/reviews.json holds an approval from a human reviewer for this sign.
const s = (id: string, fslLabel: string, meaning: string, filipino: string, category: Category, tip: string): Sign => {
  const r = REVIEWS[id];
  const ok = !!r?.approved;
  return {
    id, fslLabel, meaning, filipino, category, tip, clip: `/clips/${id}.mp4`, verified: ok, source: SOURCE_CREDIT,
    reviewedBy: ok ? `${r.reviewer} (${r.role})` : undefined,
    steps: ok && r.steps?.length ? [...r.steps].sort((a, b) => a.t - b.t) : undefined,
  };
};

export const SIGNS: Sign[] = [
  s("hello", "HELLO", "Hello", "Kumusta", "Greetings", "Use it first, every day. Get their attention gently, make eye contact, then greet."),
  s("good-morning", "GOOD MORNING", "Good morning", "Magandang umaga", "Greetings", "A friendly way to start the school day."),
  s("good-afternoon", "GOOD AFTERNOON", "Good afternoon", "Magandang hapon", "Greetings", "Use after lunch, when classes resume."),
  s("good-evening", "GOOD EVENING", "Good evening", "Magandang gabi", "Greetings", "For evening events, like a school program or practice."),
  s("how-are-you", "HOW ARE YOU", "How are you?", "Kumusta ka?", "Greetings", "Shows you care. Wait and look at them for the answer."),
  s("im-fine", "IM FINE", "I'm fine", "Mabuti ako", "Greetings", "A simple reply when someone asks how you are."),
  s("nice-to-meet-you", "NICE TO MEET YOU", "Nice to meet you", "Ikinagagalak kitang makilala", "Greetings", "Pair it with a smile when a new student joins."),
  s("see-you-tomorrow", "SEE YOU TOMORROW", "See you tomorrow", "Kita tayo bukas", "Greetings", "A warm goodbye at the end of the school day."),
  s("thank-you", "THANK YOU", "Thank you", "Salamat", "Politeness", "Use when someone helps, shares notes, or waits for you."),
  s("welcome", "YOURE WELCOME", "You're welcome", "Walang anuman", "Politeness", "Reply to a thank-you."),
  s("yes", "YES", "Yes", "Oo", "Politeness", "Clear yes/no answers make group work faster."),
  s("no", "NO", "No", "Hindi", "Politeness", "Pair with a kind face so it never feels harsh."),
  s("understand", "UNDERSTAND", "I understand", "Naiintindihan ko", "Understanding", "Show you got their message."),
  s("dont-understand", "DON'T UNDERSTAND", "I don't understand", "Hindi ko naiintindihan", "Understanding", "It is always okay to say this. Then try writing or gesturing."),
  s("know", "KNOW", "I know", "Alam ko", "Understanding", "Use it when you already know the answer or the plan."),
  s("dont-know", "DON'T KNOW", "I don't know", "Hindi ko alam", "Understanding", "Honest and fine. Then ask or look it up together."),
  s("slow", "SLOW", "Slow", "Dahan-dahan", "Understanding", "Ask someone to go slower, or remind yourself to."),
  s("fast", "FAST", "Fast", "Mabilis", "Understanding", "Useful for saying something went too fast."),
  s("correct", "CORRECT", "Correct", "Tama", "Understanding", "Cheer a classmate on when they get it right."),
  s("wrong", "WRONG", "Wrong", "Mali", "Understanding", "Say it kindly, and follow with a way to fix it."),
  s("deaf", "DEAF", "Deaf", "Bingi (Deaf)", "People", "The respectful word for a person who is Deaf. Capital D refers to the Deaf community."),
  s("hard-of-hearing", "HARD OF HEARING", "Hard of hearing", "Mahina ang pandinig", "People", "Not everyone who can't hear well identifies as Deaf. Ask how they like to communicate."),
];

export const byId = (id: string) => SIGNS.find((x) => x.id === id)!;
