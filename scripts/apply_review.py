"""Apply a reviewer's exported file to the app.

Usage:  python -I scripts/apply_review.py path/to/kamay-review-export.json

For every sign the reviewer APPROVED it
  - copies the chosen take from clips-review/<id>/take-<n>.mp4 to public/clips/<id>.mp4
  - writes the approval (who, role, date, optional step captions) to data/reviews.json
Signs the reviewer did not approve are removed from data/reviews.json, so they show as Unverified again.
Text in the export is written by the human reviewer. This script never creates or edits step text.
"""
import json, shutil, sys
from pathlib import Path

root = Path(__file__).resolve().parent.parent
src = Path(sys.argv[1]) if len(sys.argv) > 1 else sys.exit(__doc__)
data = json.loads(src.read_text(encoding="utf-8"))
who, role = str(data.get("reviewer", "")).strip(), str(data.get("role", "")).strip()
if not who or not role:
    sys.exit("The export must name the reviewer and their role.")

out_path = root / "data" / "reviews.json"
out = json.loads(out_path.read_text(encoding="utf-8")) if out_path.exists() else {}
for sid, r in data.get("signs", {}).items():
    if not r.get("approved"):
        out.pop(sid, None)
        continue
    take = int(r.get("take", 1))
    take_file = root / "clips-review" / sid / f"take-{take}.mp4"
    if not take_file.exists():
        sys.exit(f"Missing {take_file}")
    shutil.copyfile(take_file, root / "public" / "clips" / f"{sid}.mp4")
    steps = [{"t": round(float(s["t"]), 2), "caption": str(s["caption"]).strip()[:200]} for s in r.get("steps", []) if str(s.get("caption", "")).strip()]
    out[sid] = {"approved": True, "reviewer": who, "role": role, "date": data.get("date", ""), "take": take, "note": str(r.get("note", ""))[:300], "steps": steps}
out_path.write_text(json.dumps(out, indent=1, ensure_ascii=False) + "\n", encoding="utf-8")
print(f"{sum(1 for v in out.values() if v['approved'])} signs approved by {who} ({role}).")
