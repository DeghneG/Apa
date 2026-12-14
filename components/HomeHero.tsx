"use client";
import { useRef, useState } from "react";
import Link from "next/link";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { useApp } from "./AppProvider";
import Icon from "./Icon";
import { byId, SIGNS, SOURCE_URL } from "@/lib/signs";

gsap.registerPlugin(useGSAP);

// The hero shows a real human recording, taped to the page. Picking a word swaps the clip.
// Signs come only from the human recordings: nothing here draws, describes or judges a sign.
const HEADLINE = ["A", "new", "Deaf", "classmate", "joined.", "Say", "hello."];
const WORDS = ["hello", "thank-you", "understand", "yes", "welcome", "slow"];

export default function HomeHero() {
  const root = useRef<HTMLDivElement>(null);
  const { reduce } = useApp();
  const [id, setId] = useState(WORDS[0]);
  const sign = byId(id);

  useGSAP(() => {
    if (reduce) return;
    // Only the decoration moves in; the headline and button paint immediately.
    gsap.from(".h-taped", { y: 36, rotate: -3, opacity: 0, duration: 1, ease: "expo.out" });
    
  }, { scope: root, dependencies: [reduce] });

  return (
    <div ref={root} className="grid items-start gap-12 md:grid-cols-[1.15fr_.85fr] md:gap-14 2xl:grid-cols-[1fr_1fr]">
      <div>
        <h1 className="mb-6 text-[2.5rem] sm:text-6xl md:text-[5rem] xl:text-[5.5rem] 2xl:text-[6.25rem]" style={{ lineHeight: 1.12 }}>
          <span className="sr-only">A new Deaf classmate joined. Say hello.</span>
          <span aria-hidden="true">
            {HEADLINE.map((w, i) => (
              <span key={i}>
                {w === "hello." ? <span className="pencil" style={{ ["--pencil-delay" as string]: `${HEADLINE.length * 0.32 + 0.3}s` }}><span className="write-word" style={{ ["--i" as string]: i }}>{w}</span></span>
                  : <span className="write-word" style={{ ["--i" as string]: i }}>{w}</span>}{" "}
              </span>
            ))}
          </span>
        </h1>
        <p className="measure mb-6 text-lg sm:text-xl md:mb-8 xl:text-2xl">
          For <strong>hearing</strong> classmates, teachers and school staff. Learn a few Filipino Sign Language signs and the habits that make a Deaf student feel included.
        </p>
        <div className="flex flex-wrap items-center gap-x-8 gap-y-4">
          <Link href="/signs" className="btn btn-primary !min-h-[60px] !pl-5 !pr-10 text-lg"
          style={{ clipPath: "polygon(0 0, calc(100% - 1.2rem) 0, 100% 50%, calc(100% - 1.2rem) 100%, 0 100%)", border: 0 }}>
          Start with 22 signs <Icon name="arrow" />
        </Link>
        </div>
      </div>

      <div className="h-taped">
        <figure className="taped m-0 rotate-[1.6deg]">
          <div className="relative">
            <span className="absolute left-2 top-2 z-10 rounded-full bg-sun px-3 py-0.5 text-sm font-extrabold text-brand-dark">{sign.verified ? "Verified" : "Unverified"}</span>
            <video key={sign.clip} src={sign.clip} loop muted playsInline autoPlay={!reduce} controls preload="metadata"
              aria-label={`Video of the sign for ${sign.meaning}`} className="block aspect-video w-full bg-brand-dark object-cover" />
          </div>
          <figcaption className="mt-2 px-1">
            <p className="hand text-2xl leading-tight text-brand"><span className="sr-only">Caption: signer says </span>{sign.meaning} <span className="text-[#e2506a]" aria-hidden="true">·</span> {sign.filipino}</p>
            <small className="mt-1 block text-sm text-ink-soft">
              Source: <a className="underline" href={SOURCE_URL}>{sign.source}</a>.{!sign.verified && " Not yet reviewed by a Deaf signer or FSL teacher."}
            </small>
          </figcaption>
        </figure>
        <div role="group" aria-label="Pick a word to watch the signer" className="mt-5 flex flex-wrap gap-2 2xl:flex-nowrap">
          {WORDS.map((w) => (
            <button key={w} className="btn !min-h-12 !px-3 !py-1 2xl:!px-2.5 2xl:!text-base 2xl:whitespace-nowrap" aria-pressed={id === w} onClick={() => setId(w)}>{byId(w).meaning}</button>
          ))}
        </div>
      </div>
    </div>
  );
}
