"use client";
import { useEffect, useRef, useState } from "react";
import { SOURCE_URL, type Sign } from "@/lib/signs";
import Icon from "./Icon";

export default function SignClip({ sign, hideCaption = false, flush = false, autoPlay = false, compact = false, fill = false, captions = false, lazy = false, hideBadge = false }: { sign: Sign; hideCaption?: boolean; flush?: boolean; autoPlay?: boolean; compact?: boolean; fill?: boolean; captions?: boolean; lazy?: boolean; hideBadge?: boolean }) {
  const [missing, setMissing] = useState(false);
  // lazy: only load the clip once it is near the screen (the signs page has 22 clips)
  const box = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(!lazy);
  useEffect(() => {
    if (near || !box.current) return;
    const io = new IntersectionObserver((e) => { if (e.some((x) => x.isIntersecting)) { setNear(true); io.disconnect(); } }, { rootMargin: "600px" });
    io.observe(box.current);
    return () => io.disconnect();
  }, [near]);
  const [capsOn, setCapsOn] = useState(false); // tracks are added on first play: 22 clips with 2 tracks each slowed the signs page
  // Timed captions: the sign's meaning, shown while the clip plays. English by default; Filipino from the video's captions menu.
  const vtt = (text: string) => `data:text/vtt;charset=utf-8,${encodeURIComponent(`WEBVTT\n\n00:00.000 --> 00:10.000\n${text}\n`)}`;
  return (
    <figure className={`m-0 w-full ${flush || fill ? "" : "mx-auto max-w-xl"}`}>
      <div ref={box} className={`relative flex aspect-video w-full items-center justify-center overflow-hidden bg-ink text-white ${flush ? "" : "rounded-md"}`}>
        {/* Status badge: every sign stays "Unverified" until a Deaf signer / FSL teacher has reviewed its final clip (verified: true in lib/signs.ts) */}
        {!hideBadge && <span className={`absolute left-2 top-2 z-10 inline-flex items-center gap-1 rounded-full font-extrabold ${sign.verified ? "bg-good-soft text-good" : "bg-sun text-brand-dark"} ${compact ? "px-1.5 py-0.5 text-[.65rem]" : "px-3 py-1 text-sm"}`}>
          <Icon name={sign.verified ? "check" : "dot"} size={compact ? 10 : 14} />{sign.verified ? "Verified" : "Unverified"}
        </span>}
        {missing ? (
          <div className={`flex flex-col items-center bg-gradient-to-b from-ink to-[#1b2f5c] text-center text-white/90 ${compact ? "gap-1 p-2 text-[.7rem] leading-tight" : "gap-3 p-6"}`} title="Clip not added yet. See README for how to add clips from the FSL-105 dataset."><Icon name="hand" size={compact ? 22 : 40} className="text-sun" /><p className="font-bold">Clip coming soon</p></div>
        ) : (
          <video key={sign.clip} src={near ? sign.clip : undefined} loop muted playsInline controls autoPlay={autoPlay} preload="metadata" onError={() => setMissing(true)} onPlay={() => captions && setCapsOn(true)}
            aria-label={`Video of the sign for ${sign.meaning}`} className="h-full w-full object-cover">
            {captions && capsOn && <><track kind="captions" srcLang="en" label="English" src={vtt(sign.meaning)} default /><track kind="captions" srcLang="fil" label="Filipino" src={vtt(sign.filipino)} /></>}
          </video>
        )}
      </div>
      {/* Caption on every clip, always visible */}
      {!hideCaption && (
        <figcaption className={`text-lg ${flush ? "px-5 pt-4" : "mt-3"}`}>
          <span className="sr-only">Caption: </span>Signer says <strong>“{sign.meaning}”</strong> <span className="font-bold text-brand">{sign.filipino}</span>
          {!sign.verified && <span className="mt-1 block text-sm font-bold text-warn">Unverified: not yet reviewed by a Deaf signer or FSL teacher.</span>}
          {!missing && sign.source && <span className="mt-1 block text-sm text-ink-soft">Source: <a className="underline" href={SOURCE_URL}>{sign.source}</a></span>}
        </figcaption>
      )}
    </figure>
  );
}
