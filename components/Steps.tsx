"use client";
import { useRef, useState } from "react";
import type { Sign } from "@/lib/signs";
import Icon from "./Icon";

// Step-by-step view of the REAL recording. Each step plays one segment of the clip in slow motion with a caption
// that a human reviewer (Deaf signer or FSL teacher) wrote. The app writes no step text itself.
export default function Steps({ sign }: { sign: Sign }) {
  const steps = sign.steps ?? [];
  const [k, setK] = useState(0);
  const v = useRef<HTMLVideoElement>(null);
  if (!steps.length) return null;

  const end = (i: number) => (i + 1 < steps.length ? steps[i + 1].t : Infinity);
  const play = (i: number) => {
    const el = v.current; if (!el) return;
    setK(i); el.currentTime = steps[i].t; el.playbackRate = 0.5; el.loop = false; void el.play().catch(() => {});
  };
  const onTime = () => {
    const el = v.current; if (!el) return;
    if (el.currentTime >= end(k) - 0.02) { el.pause(); el.currentTime = steps[k].t; }
  };

  return (
    <section className="space-y-3 border-t-2 border-dashed border-brand/30 px-5 py-4" aria-label={`Step by step: ${sign.meaning}`}>
      <h3 className="text-xl">Step by step</h3>
      <video ref={v} src={sign.clip} muted playsInline preload="metadata" onTimeUpdate={onTime} onLoadedMetadata={() => { if (v.current) v.current.currentTime = steps[0].t; }}
        aria-label={`Recording of ${sign.meaning}, step ${k + 1}`} className="aspect-video w-full rounded-md bg-brand-dark object-cover" />
      <p aria-live="polite" className="text-lg"><strong>Step {k + 1} of {steps.length}:</strong> {steps[k].caption}</p>
      <div className="flex flex-wrap gap-2">
        <button className="btn !min-h-12" disabled={k === 0} onClick={() => play(k - 1)}><Icon name="back" />Back</button>
        <button className="btn !min-h-12" onClick={() => play(k)}>Play this step</button>
        <button className="btn btn-primary !min-h-12" disabled={k === steps.length - 1} onClick={() => play(k + 1)}>Next step<Icon name="arrow" /></button>
      </div>
      <p className="text-sm text-ink-soft">Steps written by {sign.reviewedBy}.</p>
    </section>
  );
}
