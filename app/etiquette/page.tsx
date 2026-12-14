"use client";
import { useState } from "react";
import { ai } from "@/lib/ai";
import Reveal from "@/components/Reveal";
import PageHead from "@/components/PageHead";
import WaitGo from "@/components/WaitGo";
import Icon from "@/components/Icon";
import { TIPS } from "@/lib/etiquette";



export default function Etiquette() {
  const [ex, setEx] = useState<Record<string, { text: string }>>({});
  const [busy, setBusy] = useState<string | null>(null);
  const explain = async (t: string, d: string) => {
    setBusy(t);
    const r = await ai<{ text: string }>({ kind: "etiquette", tip: `${t}: ${d}` });
    setBusy(null);
    setEx((e) => ({ ...e, [t]: { text: r?.text ?? "No example is available for this tip right now, but the tip above is the main idea." } }));
  };
  return (
    <div>
      <PageHead title="Etiquette tips" intro="Small habits that matter more than any sign." />
      <Reveal className="grid gap-x-12 md:grid-cols-2 xl:grid-cols-3">
        {TIPS.map(({ t, d }) => (
          <section key={t} className="space-y-3 border-t-2 border-brand/50 py-8">
            <h2 className="text-3xl font-bold">{t}</h2>
            <p className="text-lg text-ink-soft">{d}</p>
            <button className="btn btn-ghost !justify-start !px-0 !text-brand" disabled={busy === t} onClick={() => explain(t, d)}><Icon name="spark" />{busy === t ? "Loading…" : "Show an example"}</button>
            <div><WaitGo busy={busy === t} /></div>
            <div aria-live="polite" className={ex[t] ? "rounded-md bg-sun-soft p-4 text-lg" : ""}>
              {ex[t] && <><p className="mb-1 text-sm font-bold text-ink-soft">Pre-written example</p><p>{ex[t].text}</p></>}
            </div>
          </section>
        ))}
      </Reveal>
    </div>
  );
}
