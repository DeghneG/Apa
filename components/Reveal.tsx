"use client";
import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { useApp } from "./AppProvider";

gsap.registerPlugin(useGSAP);

// Staggered rise-in of direct children. Fully skipped when reduce-motion is on.
export default function Reveal({ children, className = "", deps = [] }: { children: React.ReactNode; className?: string; deps?: unknown[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const { reduce } = useApp();
  useGSAP(() => {
    if (reduce || !ref.current) return;
    gsap.from(ref.current.children, { y: 24, opacity: 0, duration: 0.7, stagger: 0.07, ease: "expo.out", clearProps: "transform,opacity" });
  }, { scope: ref, dependencies: [reduce, ...deps] });
  return <div ref={ref} className={className}>{children}</div>;
}
