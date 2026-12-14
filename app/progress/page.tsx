"use client";
import { SIGNS, byId } from "@/lib/signs";
import { LEVELS, DIALOGUES } from "@/lib/dialogues";
import { levelFor } from "@/lib/progress";
import { useApp } from "@/components/AppProvider";
import SignClip from "@/components/SignClip";
import PageHead from "@/components/PageHead";
import { useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import Icon from "@/components/Icon";

export default function ProgressPage() {
  const { p, ready, update, reduce } = useApp();
  const [open, setOpen] = useState<string | null>(null);
  const bar = useRef<HTMLDivElement>(null);
  useGSAP(() => {
    if (!ready || !bar.current || reduce) return;
    gsap.from(bar.current, { scaleX: 0, duration: 1.1, ease: "expo.out" });
  }, { dependencies: [ready, reduce] });
  if (!ready) return <div><PageHead title="Your progress" /><div className="min-h-[60rem]" aria-hidden="true" /></div>;
  const count = p.learned.length;
  const lvl = levelFor(count);
  const next = LEVELS.find((l) => l.need > count);
  return (
    <div>
      <PageHead title="Your progress" intro={next ? `Learn ${next.need - count} more sign${next.need - count === 1 ? "" : "s"} to reach level ${next.level}.` : "You reached the top level. Thank you for including your classmate!"}>
        <div className="mt-6 space-y-5">
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <p className="display text-3xl font-bold"><span className="stamp mr-3 align-middle !text-base">Level {lvl.level}</span>{lvl.name}</p>
          <p className="font-bold tabular-nums text-ink-soft">{count} / {SIGNS.length} signs</p>
        </div>
        <div role="progressbar" aria-label="Signs learned" aria-valuemin={0} aria-valuemax={SIGNS.length} aria-valuenow={count} className="h-4 overflow-hidden rounded-sm border-2 border-brand bg-white">
          <div ref={bar} className="h-full origin-left bg-sun" style={{ width: `${(count / SIGNS.length) * 100}%` }} />
        </div>
        <dl className="flex flex-wrap gap-x-10 gap-y-2 pt-2 text-ink-soft">
          <div className="flex gap-2"><dt>Best quiz score</dt><dd className="font-bold tabular-nums text-ink">{p.quizBest}</dd></div>
          <div className="flex gap-2"><dt>Scenarios tried</dt><dd className="font-bold tabular-nums text-ink">{p.scenarios.length}</dd></div>
        </dl>
      </div>
      </PageHead>
      <h2 className="mb-4 mt-12 text-4xl">Signed dialogues</h2>
      <div className="grid gap-4 md:grid-cols-2">
        {DIALOGUES.map((d) => {
          const locked = lvl.level < d.level;
          return (
            <section key={d.title} className={locked ? "space-y-2 rounded-lg border-2 border-dashed border-brand/40 p-5 sm:p-6" : "card space-y-3"}>
              <h3 className={`text-2xl font-bold ${locked ? "text-ink-soft" : ""}`}>{d.title}</h3>
              {locked ? <p className="flex items-center gap-2 text-ink-soft"><Icon name="lock" />Unlocks at level {d.level} ({LEVELS[d.level].need} signs learned).</p> : (
                <>
                  <button className="btn" aria-expanded={open === d.title} onClick={() => setOpen(open === d.title ? null : d.title)}>{open === d.title ? "Hide dialogue" : "Watch dialogue"}</button>
                  {open === d.title && (
                    <ol className="space-y-3">
                      {d.lines.map((l, k) => <li key={k}><p className="font-bold">{l.who}</p><SignClip sign={byId(l.sign)} /></li>)}
                    </ol>
                  )}
                </>
              )}
            </section>
          );
        })}
      </div>
      <button className="btn btn-ghost mt-8 underline" onClick={() => confirm("Reset all progress?") && update((q) => ({ ...q, learned: [], quizBest: 0, scenarios: [] }))}>Reset progress</button>
    </div>
  );
}
