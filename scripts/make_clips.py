#!/usr/bin/env python3
"""Download FSL-105 and export short MP4 clips for the app.

Source: https://data.mendeley.com/datasets/48y2y99mb9/2  (CC BY 4.0, keep the credit in the app)

For each sign in lib/signs.ts this script:
  1. finds its clips in the dataset (matching `fslLabel`),
  2. exports N candidate takes to clips-review/<id>/take-K.mp4 (NOT served by the app),
  3. copies take 1 to public/clips/<id>.mp4 as a default (only if that file doesn't exist yet).
A Deaf person / FSL teacher should look at the candidates, and you copy the chosen one over public/clips/<id>.mp4.

Usage:  python scripts/make_clips.py [--takes 3] [--dry-run] [--only hello,thank-you]
Needs: ffmpeg on PATH. Reads only the needed clips from the remote zip with HTTP range requests (no 379 MB download).
Existing files in public/clips/ are kept unless you pass --overwrite.
"""
import argparse, csv, io, re, shutil, subprocess, sys, urllib.request, zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CACHE = ROOT / "scripts" / ".cache"
BASE = "https://prod-dcd-datasets-public-files-eu-west-1.s3.eu-west-1.amazonaws.com/"
ZIP_URL = BASE + "de95a3c3-02f4-4a3f-9a9e-ce2371160275"
CSV_URLS = {"train.csv": BASE + "09c71779-3a2a-4c98-8d9b-0ef74f54d92a", "test.csv": BASE + "39af8117-6b44-47b9-a551-0bdc40837295"}


def norm(s: str) -> str:
    return re.sub(r"[^A-Z0-9]", "", s.upper())


def signs():
    txt = (ROOT / "lib" / "signs.ts").read_text(encoding="utf-8")
    return re.findall(r'\bs\("([a-z0-9-]+)",\s*"([^"]+)"', txt)  # (id, fslLabel)


def fetch(url: str, dest: Path):
    if dest.exists() and dest.stat().st_size > 0:
        return
    dest.parent.mkdir(parents=True, exist_ok=True)
    tmp = dest.with_suffix(dest.suffix + ".part")
    print(f"Downloading {dest.name} ...")
    with urllib.request.urlopen(url) as r, open(tmp, "wb") as f:
        total = int(r.headers.get("Content-Length", 0)); done = 0
        while chunk := r.read(1 << 20):
            f.write(chunk); done += len(chunk)
            if total: print(f"\r  {done >> 20}/{total >> 20} MB", end="", flush=True)
    print(); tmp.replace(dest)


class HTTPFile(io.RawIOBase):
    """Seekable read-only file over HTTP range requests, with a small block cache."""
    BLOCK = 1 << 19

    def __init__(self, url):
        self.url, self.pos, self.cache = url, 0, {}
        req = urllib.request.Request(url, headers={"Range": "bytes=0-0"})
        with urllib.request.urlopen(req, timeout=60) as r:
            self.size = int(r.headers["Content-Range"].split("/")[1])

    def seekable(self): return True
    def readable(self): return True
    def tell(self): return self.pos

    def seek(self, off, whence=0):
        self.pos = off if whence == 0 else self.pos + off if whence == 1 else self.size + off
        return self.pos

    def _block(self, i):
        if i not in self.cache:
            a = i * self.BLOCK
            b = min(a + self.BLOCK, self.size) - 1
            for attempt in range(5):
                try:
                    req = urllib.request.Request(self.url, headers={"Range": f"bytes={a}-{b}"})
                    with urllib.request.urlopen(req, timeout=60) as r:
                        self.cache[i] = r.read()
                    break
                except Exception:
                    if attempt == 4: raise
        return self.cache[i]

    def read(self, n=-1):
        if n < 0: n = self.size - self.pos
        n = min(n, self.size - self.pos)
        out, end = [], self.pos + n
        while self.pos < end:
            i, off = divmod(self.pos, self.BLOCK)
            chunk = self._block(i)[off: off + (end - self.pos)]
            out.append(chunk); self.pos += len(chunk)
        return b"".join(out)

    def readinto(self, b):
        d = self.read(len(b)); b[: len(d)] = d; return len(d)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--takes", type=int, default=3)
    ap.add_argument("--dry-run", action="store_true", help="only match labels, download nothing except the small CSVs")
    ap.add_argument("--overwrite", action="store_true", help="replace existing files in public/clips/")
    ap.add_argument("--only", default="", help="comma-separated sign ids")
    a = ap.parse_args()

    for name, url in CSV_URLS.items():
        fetch(url, CACHE / name)
    rows = []
    for name in CSV_URLS:
        text = (CACHE / name).read_bytes().decode("cp1252", errors="replace")
        rows += list(csv.DictReader(io.StringIO(text)))
    by_label = {}
    for r in rows:
        by_label.setdefault(norm(r["label"]), []).append(r["vid_path"].replace("\\", "/").strip())

    wanted = [x for x in signs() if not a.only or x[0] in a.only.split(",")]
    plan, missing = {}, []
    for sid, label in wanted:
        paths = sorted(by_label.get(norm(label), []))
        (plan.__setitem__(sid, paths[: a.takes]) if paths else missing.append((sid, label)))
    print(f"{len(plan)} signs matched, {len(missing)} not found: {missing}")
    for sid, p in plan.items():
        print(f"  {sid}: {len(p)} takes e.g. {p[0]}")
    if a.dry_run:
        return
    if missing:
        sys.exit("Fix the missing labels first.")
    if not shutil.which("ffmpeg"):
        sys.exit("ffmpeg not found on PATH. Install it first (e.g. winget install Gyan.FFmpeg).")

    out_pub, out_rev = ROOT / "public" / "clips", ROOT / "clips-review"
    out_pub.mkdir(parents=True, exist_ok=True)
    with zipfile.ZipFile(HTTPFile(ZIP_URL)) as z:
        names = {n.replace("\\", "/").lower(): n for n in z.namelist()}
        for sid, paths in plan.items():
            for k, p in enumerate(paths, 1):
                member = next((v for key, v in names.items() if key.endswith(p.lower())), None)
                if not member:
                    print(f"  ! {p} not in zip"); continue
                src = CACHE / "raw" / sid / Path(p).name
                src.parent.mkdir(parents=True, exist_ok=True)
                src.write_bytes(z.read(member))
                dst = out_rev / sid / f"take-{k}.mp4"
                dst.parent.mkdir(parents=True, exist_ok=True)
                subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(src), "-t", "4", "-an",
                                "-vf", "scale='min(640,iw)':-2", "-c:v", "libx264", "-crf", "28", "-preset", "slow",
                                "-pix_fmt", "yuv420p", "-movflags", "+faststart", str(dst)], check=True)
                src.unlink()
            first = out_rev / sid / "take-1.mp4"
            if first.exists() and (a.overwrite or not (out_pub / f"{sid}.mp4").exists()):
                shutil.copy(first, out_pub / f"{sid}.mp4")
        print(f"Done. Review candidates in {out_rev}; defaults are in {out_pub}.")


if __name__ == "__main__":
    main()
