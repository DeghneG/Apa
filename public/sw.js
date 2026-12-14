// Offline support for Apa. Generated list of clips: keep CLIPS in step with lib/signs.ts.
const VERSION = "kk-v1";
const PAGES = ["/", "/signs", "/scenarios", "/quiz", "/etiquette", "/progress", "/print", "/certificate"];
const CLIPS = ["hello", "good-morning", "good-afternoon", "good-evening", "how-are-you", "im-fine", "nice-to-meet-you", "see-you-tomorrow", "thank-you", "welcome", "yes", "no", "understand", "dont-understand", "know", "dont-know", "slow", "fast", "correct", "wrong", "deaf", "hard-of-hearing"].map((id) => `/clips/${id}.mp4`);

self.addEventListener("install", (e) => {
  e.waitUntil((async () => {
    const c = await caches.open(VERSION);
    await Promise.allSettled([...PAGES, ...CLIPS, "/icon.svg"].map((u) => c.add(u)));
    self.skipWaiting();
  })());
});

self.addEventListener("activate", (e) => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k !== VERSION) await caches.delete(k);
    await self.clients.claim();
  })());
});

// Video elements ask for byte ranges; answer them from the cached full clip.
async function rangeResponse(req, res) {
  const range = req.headers.get("range");
  if (!range || !res) return res;
  const buf = await res.arrayBuffer();
  const m = /bytes=(\d*)-(\d*)/.exec(range);
  const start = m && m[1] ? Number(m[1]) : 0;
  const end = m && m[2] ? Math.min(Number(m[2]), buf.byteLength - 1) : buf.byteLength - 1;
  return new Response(buf.slice(start, end + 1), { status: 206, headers: {
    "Content-Type": res.headers.get("Content-Type") || "video/mp4",
    "Content-Range": `bytes ${start}-${end}/${buf.byteLength}`, "Content-Length": String(end - start + 1) } });
}

self.addEventListener("fetch", (e) => {
  const req = e.request;
  const url = new URL(req.url);
  if (req.method !== "GET" || url.origin !== location.origin || url.pathname.startsWith("/api/")) return;

  if (url.pathname.startsWith("/clips/")) {
    e.respondWith((async () => {
      const cached = await caches.match(url.pathname);
      if (cached) return rangeResponse(req, cached);
      return fetch(req);
    })());
    return;
  }
  if (req.mode === "navigate") {
    // Pages: network first, then the cached copy when offline.
    e.respondWith((async () => {
      try {
        const res = await fetch(req);
        const c = await caches.open(VERSION); c.put(req, res.clone());
        return res;
      } catch {
        return (await caches.match(req)) || (await caches.match("/")) || Response.error();
      }
    })());
    return;
  }
  // Scripts, styles, fonts, images: cache first, fill the cache as they load.
  e.respondWith((async () => {
    const hit = await caches.match(req);
    if (hit) return hit;
    const res = await fetch(req);
    if (res.ok) { const c = await caches.open(VERSION); c.put(req, res.clone()); }
    return res;
  })());
});
