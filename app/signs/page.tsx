"use client";
import { useState } from "react";
import { SIGNS, type Category } from "@/lib/signs";
import SignClip from "@/components/SignClip";
import Steps from "@/components/Steps";
import Reveal from "@/components/Reveal";
import PageHead from "@/components/PageHead";
import { useApp } from "@/components/AppProvider";
import Icon from "@/components/Icon";

const cats: ("All" | Category)[] = ["All", "Greetings", "Politeness", "Understanding", "People"];

export default function Signs() {
  const [cat, setCat] = useState<"All" | Category>("All");
  const { p, update } = useApp();
  const list = SIGNS.filter((s) => cat === "All" || s.category === cat);
  const toggle = (id: string) => update((q) => ({ ...q, learned: q.learned.includes(id) ? q.learned.filter((x) => x !== id) : [...q.learned, id] }));
  return (
    <div>
      <PageHead title="Sign cards" intro={`${p.learned.length} of ${SIGNS.length} learned`} />
      <p className="mb-6 max-w-3xl rounded-md border-l-4 border-sun bg-sun-soft/60 px-4 py-2 text-ink-soft"><strong>Unverified</strong> · no Deaf signer has reviewed these clips yet. <a href="https://data.mendeley.com/datasets/48y2y99mb9/2" className="underline">Source</a></p>
      <div role="group" aria-label="Filter by category" className="-mx-4 mb-10 flex gap-2 overflow-x-auto px-4 pb-2 md:mx-0 md:flex-wrap md:overflow-visible md:px-0">
        {cats.map((c) => <button key={c} className="btn shrink-0" aria-pressed={cat === c} onClick={() => setCat(c)}>{c}</button>)}
      </div>
      <Reveal className="grid gap-8 md:grid-cols-2 xl:grid-cols-3" deps={[cat]}>
        {list.map((s) => {
          const learned = p.learned.includes(s.id);
          return (
            <article key={s.id} className={`card card-link flex flex-col overflow-hidden !p-0 ${learned ? "!border-brand-dark ring-4 ring-sun" : ""}`} aria-labelledby={`t-${s.id}`}>
              <div className="relative">
                <SignClip sign={s} hideCaption hideBadge={!s.verified} flush captions lazy />
                {learned && <span className="absolute right-3 top-3 z-10 flex items-center gap-1.5 rounded-md border-2 border-brand-dark bg-good-soft px-3 py-1 text-sm font-bold text-brand-dark shadow-lift"><Icon name="check" size={16} />Learned</span>}
              </div>
              <div className="flex flex-1 flex-col gap-2 px-5 pb-5 pt-5">
                <h2 id={`t-${s.id}`} className="text-3xl font-bold">{s.meaning}</h2>
                <p className="display text-xl font-bold text-brand">{s.filipino}</p>
              </div>
              <Steps sign={s} />
              <div className="flex flex-wrap items-center justify-start gap-x-4 gap-y-2 border-t border-ink/10 bg-sand/50 px-5 py-3.5">
                <button className={`btn ${learned ? "!border-good !bg-good-soft !text-good" : ""}`} aria-pressed={learned} onClick={() => toggle(s.id)}>{learned && <Icon name="check" />}{learned ? "I know this sign" : "Mark as learned"}</button>
              </div>
            </article>
          );
        })}
      </Reveal>
    </div>
  );
}
