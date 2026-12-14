"use client";
import { useState } from "react";
import Link from "next/link";
import { useApp } from "@/components/AppProvider";
import { levelFor } from "@/lib/progress";
import { LEVELS } from "@/lib/dialogues";
import { SIGNS } from "@/lib/signs";
import PageHead from "@/components/PageHead";

const TOP = LEVELS[LEVELS.length - 1];

export default function Certificate() {
  const { p, ready } = useApp();
  const [name, setName] = useState("");
  if (!ready) return <div><PageHead title="Certificate" /><div className="min-h-[14rem]" aria-hidden="true" /></div>;
  const count = p.learned.length;
  const lvl = levelFor(count);
  const earned = lvl.level >= TOP.level;
  const today = new Date().toLocaleDateString("en-PH", { year: "numeric", month: "long", day: "numeric" });

  return (
    <div>
      <div className="no-print">
        <PageHead title="Certificate" intro={earned ? "You reached the top level. Type your name, then print your certificate." : `Reach level ${TOP.level} (${TOP.need} signs learned) to earn your certificate. You have ${count} so far.`} />
        {earned ? (
          <div className="mb-8 flex flex-wrap items-end gap-4">
            <label className="block font-bold">Name on the certificate
              <input value={name} onChange={(e) => setName(e.target.value)} maxLength={60} className="mt-1 block min-h-12 w-full min-w-[16rem] rounded-md border-2 border-brand bg-white px-3 font-normal" autoComplete="name" />
            </label>
            <button className="btn btn-primary" disabled={!name.trim()} onClick={() => window.print()}>Print certificate</button>
          </div>
        ) : <Link href="/signs" className="btn btn-primary mb-8">Learn more signs</Link>}
      </div>

      {earned && (
        <section aria-label="Certificate" className="print-page mx-auto max-w-3xl rounded-md border-[6px] border-double border-brand bg-white p-8 text-center sm:p-12">
          <p className="m-0 text-sm font-bold uppercase tracking-widest text-coral">Apa</p>
          <h2 className="mt-2 text-5xl">Certificate of inclusion</h2>
          <p className="mb-0 mt-8 text-lg">This certifies that</p>
          <p className="hand m-0 border-b-2 border-brand/40 py-2 text-5xl text-brand">{name.trim() || "Your name"}</p>
          <p className="mx-auto mb-0 mt-6 max-w-xl text-xl">learned {count} of {SIGNS.length} everyday Filipino Sign Language signs, reached conversation level {lvl.level} ({lvl.name}), and practiced including a Deaf classmate.</p>
          <p className="mb-0 mt-8 text-base text-ink-soft">{today}</p>
          <p className="mx-auto mb-0 mt-6 max-w-xl text-sm text-ink-soft">Signs come from recordings of human FSL signers (FSL-105 dataset, CC BY 4.0). Signs are Unverified until a Deaf signer or FSL teacher has reviewed them.</p>
        </section>
      )}
    </div>
  );
}
