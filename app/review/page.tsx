"use client";
import { useEffect, useRef, useState } from "react";
import { SIGNS } from "@/lib/signs";
import PageHead from "@/components/PageHead";
import Icon from "@/components/Icon";

// Reviewer screen: for a Deaf signer or FSL teacher. They choose the best recording of each sign, approve or flag it,
// and may add step captions in their own words. Everything is saved in this browser; "Export" produces a file that
// `python scripts/apply_review.py <file>` applies to the app. Nothing on this screen is written by AI.
interface Draft { take: number; approved: boolean; note: string; steps: { t: number; caption: string }[] }
interface State { reviewer: string; role: string; signs: Record<string, Draft> }
const KEY = "kamay-review-v1";
const empty: Draft = { take: 1, approved: false, note: "", steps: [] };
const ROLES = ["Deaf signer", "FSL teacher", "FSL interpreter", "Other"];

export default function Review() {
  const [st, setSt] = useState<State>({ reviewer: "", role: ROLES[0], signs: {} });
  const [ready, setReady] = useState(false);
  const [id, setId] = useState(SIGNS[0].id);
  const [msg, setMsg] = useState("");
  const vid = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    try { const raw = localStorage.getItem(KEY); if (raw) setSt(JSON.parse(raw)); } catch {}
    setReady(true);
  }, []);
  useEffect(() => { if (ready) try { localStorage.setItem(KEY, JSON.stringify(st)); } catch {} }, [st, ready]);

  const d = st.signs[id] ?? empty;
  const set = (patch: Partial<Draft>) => setSt((s) => ({ ...s, signs: { ...s.signs, [id]: { ...(s.signs[id] ?? empty), ...patch } } }));
  const sign = SIGNS.find((x) => x.id === id)!;
  const approvedCount = Object.values(st.signs).filter((x) => x.approved).length;

  const exportJson = () => JSON.stringify({ reviewer: st.reviewer.trim(), role: st.role, date: new Date().toISOString().slice(0, 10), signs: st.signs }, null, 1);
  const canExport = st.reviewer.trim().length > 1;
  const download = () => {
    const url = URL.createObjectURL(new Blob([exportJson()], { type: "application/json" }));
    const a = document.createElement("a"); a.href = url; a.download = "kamay-review-export.json"; a.click(); URL.revokeObjectURL(url);
    setMsg("Downloaded kamay-review-export.json.");
  };
  const copy = async () => { try { await navigator.clipboard.writeText(exportJson()); setMsg("Copied to the clipboard."); } catch { setMsg("Could not copy. Use Download instead."); } };

  const addStep = () => {
    const t = Math.round((vid.current?.currentTime ?? 0) * 100) / 100;
    set({ steps: [...d.steps, { t, caption: "" }].sort((a, b) => a.t - b.t) });
  };

  if (!ready) return <div><PageHead title="Reviewer screen" /><div className="min-h-[80rem]" aria-hidden="true" /></div>;
  return (
    <div>
      <PageHead title="Reviewer screen" intro="For a Deaf signer or FSL teacher: pick the best take, approve it, add step captions." />
      <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:max-w-3xl">
        <label className="block font-bold">Your name
          <input value={st.reviewer} onChange={(e) => setSt({ ...st, reviewer: e.target.value })} className="mt-1 block min-h-12 w-full rounded-md border-2 border-brand bg-white px-3 font-normal" autoComplete="name" />
        </label>
        <label className="block font-bold">Your role
          <select value={st.role} onChange={(e) => setSt({ ...st, role: e.target.value })} className="mt-1 block min-h-12 w-full rounded-md border-2 border-brand bg-white px-3 font-normal">
            {ROLES.map((r) => <option key={r}>{r}</option>)}
          </select>
        </label>
      </div>

      <div className="grid gap-8 lg:grid-cols-[16rem_minmax(0,1fr)]">
        <div role="group" aria-label="Signs to review" className="flex flex-wrap gap-2 lg:flex-col lg:flex-nowrap">
          {SIGNS.map((x) => {
            const dx = st.signs[x.id];
            return (
              <button key={x.id} className="btn !min-h-12 !py-1 lg:w-full" aria-pressed={id === x.id} onClick={() => setId(x.id)}>
                {dx?.approved && <Icon name="check" size={18} />}{x.meaning}
              </button>
            );
          })}
        </div>

        <section aria-labelledby="rv-title" className="card space-y-6">
          <h2 id="rv-title" className="text-3xl">{sign.meaning} <span className="text-ink-soft">· {sign.filipino}</span></h2>

          <fieldset>
            <legend className="mb-2 font-bold">Which recording shows this sign best?</legend>
            <div className="grid gap-4 sm:grid-cols-3">
              {[1, 2, 3].map((n) => (
                <label key={n} className={`block cursor-pointer rounded-md border-2 p-2 ${d.take === n ? "border-brand-dark bg-sun-soft" : "border-brand/40 bg-white"}`}>
                  <video src={`/review-takes/${id}/take-${n}.mp4`} muted loop playsInline controls preload="metadata" className="aspect-video w-full rounded-sm bg-brand-dark object-cover" aria-label={`Recording ${n} of ${sign.meaning}`} />
                  <span className="mt-2 flex items-center gap-2 font-bold">
                    <input type="radio" name={`take-${id}`} checked={d.take === n} onChange={() => set({ take: n })} className="size-5" />Recording {n}
                  </span>
                </label>
              ))}
            </div>
          </fieldset>

          <fieldset className="space-y-3">
            <legend className="font-bold">Step captions (optional, in your own words)</legend>
            <p className="text-ink-soft">Play the chosen recording, pause where a new step starts, then add a step and type what you want learners to read. Learners only see these after you approve the sign.</p>
            <video ref={vid} key={`${id}-${d.take}`} src={`/review-takes/${id}/take-${d.take}.mp4`} muted loop playsInline controls preload="metadata" className="aspect-video w-full max-w-xl rounded-md bg-brand-dark object-cover" aria-label={`Chosen recording of ${sign.meaning}`} />
            <div><button className="btn" onClick={addStep}>Add a step at this moment</button></div>
            <ol className="space-y-3">
              {d.steps.map((s, k) => (
                <li key={k} className="flex flex-wrap items-center gap-3">
                  <span className="font-bold tabular-nums">Step {k + 1} · {s.t.toFixed(2)} s</span>
                  <input aria-label={`Caption for step ${k + 1}`} value={s.caption} maxLength={200} onChange={(e) => set({ steps: d.steps.map((y, j) => (j === k ? { ...y, caption: e.target.value } : y)) })}
                    className="min-h-12 min-w-[14rem] flex-1 rounded-md border-2 border-brand bg-white px-3" />
                  <button className="btn btn-ghost !min-h-12" onClick={() => vid.current && (vid.current.currentTime = s.t)}>Go to</button>
                  <button className="btn btn-ghost !min-h-12" onClick={() => set({ steps: d.steps.filter((_, j) => j !== k) })}>Remove</button>
                </li>
              ))}
            </ol>
          </fieldset>

          <label className="block font-bold">Note for the team (optional)
            <textarea value={d.note} maxLength={300} onChange={(e) => set({ note: e.target.value })} rows={2} className="mt-1 block w-full rounded-md border-2 border-brand bg-white p-3 font-normal" />
          </label>

          <label className="flex items-center gap-3 text-lg font-bold">
            <input type="checkbox" checked={d.approved} onChange={(e) => set({ approved: e.target.checked })} className="size-6" />
            I approve this sign: the chosen recording is a correct FSL sign
          </label>
        </section>
      </div>

      <section className="mt-12 space-y-3" aria-labelledby="rv-export">
        <h2 id="rv-export" className="text-3xl">Send your review</h2>
        <p>{approvedCount} of {SIGNS.length} signs approved. Your review stays in this browser until you export it.</p>
        <div className="flex flex-wrap gap-3">
          <button className="btn btn-primary" disabled={!canExport} onClick={download}>Download review file</button>
          <button className="btn" disabled={!canExport} onClick={copy}>Copy to clipboard</button>
        </div>
        {!canExport && <p className="text-ink-soft">Enter your name first.</p>}
        <p role="status" aria-live="polite" className="font-bold">{msg}</p>
        <p className="text-ink-soft">Send the file to the project team. They apply it with <code>python scripts/apply_review.py kamay-review-export.json</code>, which marks approved signs Verified and shows your name and role on them.</p>
      </section>
    </div>
  );
}
