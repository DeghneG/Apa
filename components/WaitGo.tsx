"use client";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { useApp } from "./AppProvider";
import Icon from "./Icon";

gsap.registerPlugin(useGSAP);

// A small "Wait... / Go!" loader for the AI helper. While `busy` it shows a calm open palm and the word "Wait…";
// when the answer arrives it flips to an arrow and "Go!" for a moment, then disappears.
// DECORATIVE ONLY: the palm and arrow are plain icons and the words carry the meaning. It does not depict
// the FSL signs for "wait" or "go" (those would need a verified human recording, and neither is in the dataset).
export default function WaitGo({ busy, className = "" }: { busy: boolean; className?: string }) {
  const [phase, setPhase] = useState<"idle" | "wait" | "go">("idle");
  const prev = useRef(false);
  const root = useRef<HTMLDivElement>(null);
  const { reduce } = useApp();

  useEffect(() => {
    let t: number | undefined;
    if (busy) setPhase("wait");
    else if (prev.current) { setPhase("go"); t = window.setTimeout(() => setPhase("idle"), 1100); }
    prev.current = busy;
    return () => window.clearTimeout(t);
  }, [busy]);

  useGSAP(() => {
    if (reduce || phase === "idle") return;
    if (phase === "wait") {
      gsap.to(".wg-icon", { y: -4, scale: 1.08, duration: 0.7, ease: "sine.inOut", yoyo: true, repeat: -1 });
      gsap.to(".wg-dot", { opacity: 0.2, duration: 0.4, stagger: { each: 0.18, repeat: -1, yoyo: true } });
    } else {
      gsap.from(".wg-icon", { x: -18, opacity: 0, duration: 0.45, ease: "back.out(2)" });
      gsap.from(".wg-word", { y: 8, opacity: 0, duration: 0.35 });
      gsap.to(".wg-icon", { x: 8, duration: 0.5, delay: 0.45, ease: "power2.inOut", yoyo: true, repeat: 1 });
    }
  }, { scope: root, dependencies: [phase, reduce] });

  if (phase === "idle") return null;
  return (
    <div ref={root} role="status" aria-live="polite" className={`inline-flex items-center gap-2 rounded-md bg-sun-soft px-4 py-2 text-lg font-extrabold ${className}`}>
      <span className="wg-icon inline-flex"><Icon name={phase === "wait" ? "hand" : "arrow"} size={26} /></span>
      {phase === "wait"
        ? <span>Wait<span className="wg-dot">.</span><span className="wg-dot">.</span><span className="wg-dot">.</span></span>
        : <span className="wg-word">Go!</span>}
    </div>
  );
}
