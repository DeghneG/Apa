"use client";
import { useEffect, useMemo, useState } from "react";
import { SIGNS, type Sign } from "@/lib/signs";
import { ai } from "@/lib/ai";
import SignClip from "@/components/SignClip";
import { useApp } from "@/components/AppProvider";
import Icon from "@/components/Icon";
import PageHead from "@/components/PageHead";

interface Q { sign: Sign; options: string[]; stem: string }
const shuffle = <T,>(a: T[]) => [...a].sort(() => Math.random() - 0.5);
const FALLBACK_STEMS = ["What is the signer saying?", "Which meaning matches this sign?", "A classmate signs this to you. What do they mean?", "Pick the meaning of this sign."];
const N = 8;

function build(): Q[] {
  return shuffle(SIGNS).slice(0, N).map((sign, k) => ({
    sign,
    options: shuffle([sign.meaning, ...shuffle(SIGNS.filter((s) => s.id !== sign.id)).slice(0, 3).map((s) => s.meaning)]),
    stem: FALLBACK_STEMS[k % FALLBACK_STEMS.length],
  }));
}

export default function Quiz() {
  const [qs, setQs] = useState<Q[] | null>(null);
  const [i, setI] = useState(0);
  const [score, setScore] = useState(0);
  const [ans, setAns] = useState<string | null>(null);
  const [msg, setMsg] = useState("");
  const [msgSrc, setMsgSrc] = useState<"live" | "example" | null>(null);
  const { update } = useApp();

  const start = () => {
    const q = build(); setQs(q); setI(0); setScore(0); setAns(null); setMsg(""); setMsgSrc(null);
    ai<{ stems: string[] }>({ kind: "quiz-copy", items: q.map((x) => ({ meaning: x.sign.meaning })) }).then((r) => {
      if (r?.stems?.length) setQs((cur) => cur === q ? q.map((x, k) => ({ ...x, stem: typeof r.stems[k] === "string" ? r.stems[k] : x.stem })) : cur);
    });
  };
  useEffect(start, []);

  const done = qs && i >= qs.length;
  useEffect(() => {
    if (!done || !qs) return;
    update((p) => ({ ...p, quizBest: Math.max(p.quizBest, score) }));
    setMsg(score >= qs.length * 0.7 ? "Great work! Keep practicing and try a scenario next." : "Good start. Every sign you learn makes someone feel included.");
    ai<{ message: string }>({ kind: "quiz-feedback", score, total: qs.length }).then((r) => { if (r?.message) { setMsg(r.message); setMsgSrc(r.source); } });
  }, [done]); // eslint-disable-line

  if (qs && done) return (
    <div className="flex flex-col items-start gap-5">
      <span className="stamp">Quiz complete</span>
      <h1 className="text-5xl md:text-6xl">You got <span className="pencil">{score}</span> of {qs.length}</h1>
      <p className="measure text-xl" aria-live="polite">{msg}</p>
      {msgSrc && <p className="text-sm font-bold text-ink-soft">{msgSrc === "live" ? "Written live by AI" : "Example AI output, pre-written for this demo"}</p>}
      <button className="btn btn-primary" onClick={start}>Play again</button>
    </div>
  );
  // Before the questions are built, the same layout renders with question 1's heading, so the heading is in the server HTML and is never replaced
  const q = qs ? qs[i] : null;
  const total = qs?.length ?? N;
  const choose = (o: string) => {
    if (ans || !q) return;
    setAns(o);
    if (o === q.sign.meaning) setScore((s) => s + 1);
    update((p) => (o === q.sign.meaning && !p.learned.includes(q.sign.id) ? { ...p, learned: [...p.learned, q.sign.id] } : p));
  };
  return (
    <div>
      <PageHead title="Quiz" />
      <div className="mb-5 flex items-center gap-3" role="img" aria-label={`Question ${i + 1} of ${total}`}>
        <div className="flex flex-1 gap-1.5">{Array.from({ length: total }, (_, k) => <span key={k} className={`h-2.5 flex-1 rounded-sm ${k < i ? "bg-ink" : k === i ? "bg-brand" : "bg-sand"}`} />)}</div>
        <span className="font-bold tabular-nums">{i + 1}/{total}</span>
      </div>
      <div className="card grid gap-5 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:gap-x-12">
        <div className="flex flex-col gap-5">
          <h2 className="text-2xl font-bold">{q ? q.stem : FALLBACK_STEMS[0]}</h2>
          {q ? <SignClip sign={q.sign} hideCaption fill /> : <div className="aspect-video w-full rounded-md bg-brand-dark/90" aria-hidden="true" />}
        </div>
        <div className="flex flex-col gap-5 lg:justify-center">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1" role="group" aria-label="Answers">
          {!q && [0, 1, 2, 3].map((k) => <div key={k} aria-hidden="true" className="min-h-16 rounded-md border-2 border-brand/20" />)}
          {q?.options.map((o) => (
            <button key={o} className="btn btn-option !min-h-16 !text-lg lg:!px-6" disabled={!!ans} onClick={() => choose(o)}
              data-state={ans && o === q!.sign.meaning ? "right" : ans === o ? "wrong" : undefined}>
              {ans && o === q!.sign.meaning && <Icon name="check" />}{ans && ans === o && o !== q!.sign.meaning && <Icon name="x" />}{o}
            </button>
          ))}
        </div>
        <div aria-live="polite" className="text-lg font-bold">
          {q && ans && (ans === q.sign.meaning ? "Yes! That's right." : `Not quite. It means “${q.sign.meaning}”. You'll get it next time.`)}
        </div>
        {ans && <button className="btn btn-primary self-start" onClick={() => { setI(i + 1); setAns(null); }}>{i + 1 === total ? "See results" : "Next question"} <Icon name="arrow" /></button>}
        </div>
      </div>
    </div>
  );
}
