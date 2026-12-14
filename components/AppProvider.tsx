"use client";
import { createContext, useContext, useEffect, useState } from "react";
import { useProgress, type Progress } from "@/lib/progress";

interface Ctx { p: Progress; ready: boolean; update: (fn: (p: Progress) => Progress) => void; reduce: boolean }
const C = createContext<Ctx | null>(null);
export const useApp = () => useContext(C)!;

export default function AppProvider({ children }: { children: React.ReactNode }) {
  const { p, ready, update } = useProgress();
  const [sys, setSys] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setSys(mq.matches);
    const f = () => setSys(mq.matches);
    mq.addEventListener("change", f);
    return () => mq.removeEventListener("change", f);
  }, []);
  const reduce = p.reduceMotion ?? sys;
  useEffect(() => { document.documentElement.dataset.reduceMotion = String(reduce); }, [reduce]);
  return <C.Provider value={{ p, ready, update, reduce }}>{children}</C.Provider>;
}
