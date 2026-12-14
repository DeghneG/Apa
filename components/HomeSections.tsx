"use client";
import Link from "next/link";
import { SIGNS } from "@/lib/signs";
import { levelFor } from "@/lib/progress";
import { useApp } from "./AppProvider";

// Real progress from localStorage, written as a checklist on the pad. Done items are struck through in red pen.
export function ProgressSheet() {
  const { p, ready } = useApp();
  const count = ready ? p.learned.length : 0;
  const lvl = levelFor(count);
  return (
    <section className="section-gap" aria-labelledby="pr">
      <div className="stack-gap flex flex-wrap items-center gap-x-6 gap-y-2">
        <h2 id="pr" className="text-4xl md:text-5xl">Your signs so far</h2>
        <span className="stamp">Level {lvl.level} · {lvl.name}</span>
      </div>
      <p className="hand m-0 text-3xl text-brand md:text-4xl">{count} of {SIGNS.length} signs learned</p>
      <p className="mt-4 text-lg">
        <Link href="/progress" className="font-bold text-brand underline">See your progress</Link>
      </p>
    </section>
  );
}

const HABITS = [
  { t: "Get their attention gently.", d: "Wave in their line of sight or lightly tap the shoulder. Don't shout." },
  { t: "Face the person.", d: "Stand where they can see your face and hands. Don't talk to the board." },
  { t: "Say when you don't understand.", d: "Then write, gesture or draw. Don't nod to avoid awkwardness." },
];

export function Habits() {
  return (
    <section className="section-gap" aria-labelledby="et">
      <h2 id="et" className="stack-gap text-4xl md:text-5xl">Three habits to start</h2>
      <div className="grid gap-8 md:grid-cols-3 md:gap-10">
        {HABITS.map((h) => (
          <p key={h.t} className="m-0">
            <strong className="block text-[1.7rem] font-bold text-brand">{h.t}</strong>
          </p>
        ))}
      </div>
      <p className="mt-8 text-lg"><Link href="/etiquette" className="font-bold text-brand underline">More etiquette tips</Link></p>
    </section>
  );
}
