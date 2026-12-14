"use client";
import { useEffect } from "react";

// Registers the offline service worker (production only). Pages, clips and fonts are cached so the app works without internet.
export default function RegisterSW() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    // Wait until the page has loaded and gone quiet: the worker downloads about 30 files on install, which would compete with the page itself.
    const go = () => setTimeout(() => navigator.serviceWorker.register("/sw.js").catch(() => {}), 4000);
    if (document.readyState === "complete") go(); else window.addEventListener("load", go, { once: true });
  }, []);
  return null;
}
