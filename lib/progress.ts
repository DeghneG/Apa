"use client";
import { useCallback, useEffect, useState } from "react";
import { LEVELS } from "./dialogues";

export interface Progress { learned: string[]; quizBest: number; scenarios: string[]; reduceMotion: boolean | null }
const KEY = "kamay-progress-v1";
const empty: Progress = { learned: [], quizBest: 0, scenarios: [], reduceMotion: null };

export function levelFor(count: number) {
  let cur = LEVELS[0];
  for (const l of LEVELS) if (count >= l.need) cur = l;
  return cur;
}

export function useProgress() {
  const [p, setP] = useState<Progress>(empty);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    try { const raw = localStorage.getItem(KEY); if (raw) setP({ ...empty, ...JSON.parse(raw) }); } catch {}
    setReady(true);
  }, []);
  const update = useCallback((fn: (p: Progress) => Progress) => {
    setP((prev) => { const next = fn(prev); try { localStorage.setItem(KEY, JSON.stringify(next)); } catch {} return next; });
  }, []);
  return { p, ready, update };
}
