"use client";
import { useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { SCENARIOS, type Scenario, type Choice } from "@/lib/scenarios";
import { byId } from "@/lib/signs";
import { ai } from "@/lib/ai";
import { useApp } from "@/components/AppProvider";
import Reveal from "@/components/Reveal";
import WaitGo from "@/components/WaitGo";
import Icon from "@/components/Icon";
import PageHead from "@/components/PageHead";

const toneLabel = { great: "Great choice", okay: "Good start. Here's more", tryagain: "Here's another way to see it" } as const;

function valid(s: any): s is Scenario {
  return s && typeof s.title === "string" && typeof s.story === "string" && Array.isArray(s.choices) && s.choices.length >= 2 &&
    s.choices.every((c: any) => typeof c.text === "string" && typeof c.feedback === "string" && ["great", "okay", "tryagain"].includes(c.tone));
}

export default function Scenarios() {
  const [list, setList] = useState<Scenario[]>(SCENARIOS);
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<Choice | null>(null);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState("");
  const { update } = useApp();
  const sc = list[i];

  const choose = (c: Choice) => {
    setPicked(c);
    update((p) => ({ ...p, scenarios: p.scenarios.includes(sc.id) ? p.scenarios : [...p.scenarios, sc.id] }));
  };
  const go = (n: number) => { setI(n); setPicked(null); setNote(""); };
  const generate = async () => {
    setBusy(true); setNote("");
    const r = await ai<any>({ kind: "scenario", avoid: list.map((s) => s.title) });
    setBusy(false);
    const live = r?.source === "live";
    if (valid(r)) {
      const n: Scenario = { id: `${live ? "ai" : "demo"}-${Date.now()}`, title: r.title, story: r.story, choices: r.choices.slice(0, 3), signs: [] };
      setList((l) => [...l, n]); go(list.length);
    } else setNote("No more new scenarios to show right now. Try one of the others.");
  };

  return (
    <div>
      <PageHead title="Mini scenarios" intro="There are no wrong answers, only kinder ones." />
      <div className="mb-5 flex items-center gap-3" role="img" aria-label={`Scenario ${i + 1} of ${list.length}`}>
        <div className="flex flex-1 gap-1.5">{list.map((x, k) => <span key={x.id} className={`h-2.5 flex-1 rounded-sm ${k < i ? "bg-ink" : k === i ? "bg-brand" : "bg-sand"}`} />)}</div>
        <span className="font-bold tabular-nums">{i + 1}/{list.length}</span>
      </div>
      <article className="card overflow-hidden !p-0" aria-labelledby="sc-title">
        <Reveal className="grid gap-6 p-5 sm:p-8 lg:grid-cols-2 lg:gap-x-12" deps={[i]}>
          <div className="space-y-6">
          <h2 id="sc-title" className="text-3xl font-bold md:text-4xl">{sc.title}{(sc.id.startsWith("ai-") || sc.id.startsWith("demo-")) && <span className="ml-3 inline-block rounded-md bg-sun px-3 py-0.5 align-middle font-sans text-base font-bold text-brand-dark">{sc.id.startsWith("ai-") ? "Written live by AI" : "Example AI output, pre-written for this demo"}</span>}</h2>
          <p className="border-l-4 border-sun py-1 pl-4 text-lg leading-relaxed sm:text-xl">{sc.story}</p>
          </div>
          <div className="space-y-6">
          <div className="space-y-3">
            <h3 className="text-xl font-bold">What do you do?</h3>
            <div className="grid gap-3" role="group" aria-label="Your choices">
              {sc.choices.map((c, k) => (
                <button key={c.text} className="btn btn-option !gap-4 !py-3 !text-base" disabled={!!picked} aria-pressed={picked === c} onClick={() => choose(c)}
                  style={picked && picked !== c ? { opacity: 0.55 } : undefined}>
                  <span aria-hidden="true" className={`grid size-8 shrink-0 place-items-center rounded-md text-sm font-extrabold ${picked === c ? "bg-white/20" : "bg-sand"}`}>{"ABC"[k]}</span>
                  <span>{c.text}</span>
                </button>
              ))}
            </div>
          </div>
          <div aria-live="polite">{picked && <Feedback key={picked.text} picked={picked} signs={sc.signs} />}</div>
          </div>
        </Reveal>
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-ink/10 bg-sand/50 px-5 py-3.5 sm:px-8">
          <div className="flex gap-3">
            <button className="btn" disabled={i === 0} onClick={() => go(i - 1)}><Icon name="back" />Previous</button>
            <button className="btn btn-primary" disabled={i === list.length - 1} onClick={() => go(i + 1)}>Next<Icon name="arrow" /></button>
          </div>
          <button className="btn btn-ghost !text-brand" disabled={busy} onClick={generate}><Icon name="spark" />{busy ? "Writing…" : "Write me a new scenario"}</button>
        </div>
      </article>
      <WaitGo busy={busy} className="mt-3" />
      <p aria-live="polite" role="status" className="mt-3">{note}</p>
    </div>
  );
}

function Feedback({ picked, signs }: { picked: Choice; signs: string[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const { reduce } = useApp();
  useGSAP(() => {
    if (reduce || !ref.current) return;
    gsap.from(ref.current, { y: 14, opacity: 0, duration: 0.6, ease: "expo.out", clearProps: "transform,opacity" });
  }, { scope: ref, dependencies: [reduce] });
  const good = picked.tone === "great";
  return (
    <div ref={ref} className={`space-y-3 rounded-md p-5 ${good ? "bg-good-soft" : "bg-sand"}`}>
      <p className={`flex items-center gap-2 text-lg font-bold ${good ? "text-good" : "text-ink"}`}><Icon name={good ? "check" : "spark"} size={20} />{toneLabel[picked.tone]}</p>
      <p className="text-lg">{picked.feedback}</p>
      {signs.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 border-t border-ink/10 pt-3">
          <span className="font-bold">Signs to practice:</span>
          {signs.map((id) => <span key={id} className="rounded-md border-2 border-brand/40 bg-white px-3 py-0.5 font-bold">{byId(id).meaning}</span>)}
        </div>
      )}
    </div>
  );
}
