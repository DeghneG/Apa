"use client";
import { SIGNS } from "@/lib/signs";
import { TIPS } from "@/lib/etiquette";
import PageHead from "@/components/PageHead";

// Teacher kit: a printable sheet of the sign cards and an etiquette poster. Uses only the app's human-written text.
// It carries no description of how a sign is made; it points people to the recordings in the app.
export default function PrintKit() {
  return (
    <div>
      <div className="no-print">
        <PageHead title="Teacher kit" intro="Sign cards and an etiquette poster for your classroom wall." />
        <button className="btn btn-primary mb-10" onClick={() => window.print()}>Print this kit</button>
      </div>

      <section aria-labelledby="pk-cards" className="print-page">
        <h2 id="pk-cards" className="mb-4 text-4xl">Sign cards ({SIGNS.length})</h2>
        <ul className="m-0 grid list-none grid-cols-1 gap-4 p-0 sm:grid-cols-2 xl:grid-cols-3 print:grid-cols-3">
          {SIGNS.map((s) => (
            <li key={s.id} className="break-inside-avoid rounded-md border-2 border-brand bg-white p-4">
              <p className="m-0 text-sm font-bold uppercase tracking-wide text-ink-soft">{s.category}</p>
              <p className="hand m-0 text-3xl leading-tight text-brand">{s.meaning}</p>
              <p className="hand m-0 text-xl text-coral">{s.filipino}</p>
              <p className="mb-0 mt-2 text-base">{s.tip}</p>
            </li>
          ))}
        </ul>
        <p className="mt-4 text-sm text-ink-soft">Every sign is a recording of a human FSL signer (FSL-105 dataset, CC BY 4.0). Watch each one in the Apa app.</p>
      </section>

      <section aria-labelledby="pk-poster" className="print-page mt-16">
        <h2 id="pk-poster" className="mb-4 text-4xl">Etiquette poster</h2>
        <p className="hand mb-4 text-3xl text-brand">How we include our Deaf classmate</p>
        <ol className="m-0 grid list-none gap-5 p-0 md:grid-cols-2">
          {TIPS.map((t, i) => (
            <li key={t.t} className="break-inside-avoid">
              <p className="hand m-0 text-2xl text-brand"><span className="text-coral">{i + 1}.</span> {t.t}</p>
              <p className="m-0 text-lg">{t.d}</p>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
