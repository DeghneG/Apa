# Apa

Helps hearing classmates, teachers and staff in the Philippines include a Deaf student.
Next.js + Tailwind + GSAP. Progress is stored in the browser (localStorage). Deploys to Vercel.

## Run
    npm install
    npm run dev          # http://localhost:3000
Optional: copy `.env.example` to `.env.local` and set `ANTHROPIC_API_KEY`. Without it, the app uses built-in human-written content and the AI buttons say the helper is unavailable.
On Vercel, add the same variable under Project Settings → Environment Variables.

## Sign clips (make-or-break)
Source: the open **FSL-105** dataset (105 Filipino Sign Language signs, adult Deaf FSL signers, reviewed by an FSL expert), CC BY 4.0: https://data.mendeley.com/datasets/48y2y99mb9/2
1. Confirm the license and citation on the Mendeley page.
2. Download the clips (about 379 MB, .MOV, ~20 takes per sign). For each sign in `lib/signs.ts`, pick the best take of its `fslLabel`, trim to a 2-4 s loop and export `public/clips/<id>.mp4` (under 1 MB).
3. Ask a Deaf person or FSL teacher to review the final selection, then set `verified: true`.
4. The credit line under each clip links to the dataset. Keep it.
Until a clip exists, the card shows "Clip not added yet". Nothing in the app describes how to make a sign.
Signs the dataset lacks (sorry, please, help, goodbye, classroom words) are deliberately not included. Add them only with a human source.

## Responsible AI
- Signs come only from verified human recordings. AI never generates, describes or judges signs.
- AI only writes scenarios, varies quiz question wording, explains etiquette, and gives encouraging feedback (`app/api/ai/route.ts`, system prompt forbids describing signs).
- Every AI call has a human-written fallback. Every AI-style text on screen is labelled: **"Written live by AI"** when the model wrote it just now, or **"Example AI output, pre-written for this demo"** when it is one of our hand-written examples (`lib/demo.ts`).
- **Demo mode is automatic.** With no `ANTHROPIC_API_KEY`, or when a live call fails or hits a limit, the app shows the labelled examples. Set the key (Vercel → Environment Variables, or `.env.local`) and the same screens switch to live answers with no code change. Never put the key in code.

## Accessibility
High-contrast palette, 56px+ touch targets, visible focus rings, skip link, captions on every clip, `aria-live` feedback, and a Reduce-motion toggle (also follows the OS setting; GSAP is skipped when on).
Lighthouse: the previous design scored mobile 72 / desktop 77 performance and 100 for accessibility, best practices and SEO. **The pad-paper redesign has not been re-measured yet.** To run: `/`, `/signs`, `/quiz`.

## Planning workflow
Planning skills from https://github.com/mattpocock/skills are vendored in `.claude/skills` (MIT). Restart Claude Code in this folder, then run `/setup-matt-pocock-skills` once (choose local files as the issue tracker, since this isn't a git repo), then `/grill-with-docs` or `/wayfinder`.

## Data source and citation
Clips are trimmed from **FSL-105: A dataset for recognizing 105 Filipino sign language videos** (Mendeley Data, v2, 2 June 2023, DOI 10.17632/48y2y99mb9.2, https://data.mendeley.com/datasets/48y2y99mb9/2).
Related paper: Tupal and Cabatuan, "FSL105: The Video Filipino Sign Language Sign Database of Introductory 105 FSL Signs", SSRN 4476867.
License: CC BY 4.0 is what the SEACrowd mirror on Hugging Face lists. **Still to confirm on the Mendeley page itself** (the license field and its preferred citation text) before the public demo.

## Review, steps, offline, teacher kit, certificate
- **Reviewer screen** (`/review`, not linked in the nav, not indexed): a Deaf signer or FSL teacher picks the best of the 3 candidate recordings per sign, approves or flags it, and can add step captions in their own words. It saves in their browser and exports a file. Apply it with `python -I scripts/apply_review.py kamay-review-export.json`: that copies the chosen take to `public/clips/`, writes `data/reviews.json`, and only then does a sign show **Verified** with the reviewer's name and role. Nothing else can set `verified`.
- **Step by step**: a sign card shows a step-by-step player only if its reviewer wrote steps. Each step plays one segment of the real recording in slow motion with the reviewer's caption. **The app and the AI never write step text** (it would break the hard rule: signs are never described by AI). Until a reviewer adds steps, no sign has any.
- **Clip captions**: timed captions (English, Filipino) on sign cards. Slower playback is in the video's own controls menu.
- **Offline / installable**: `public/sw.js` caches pages, clips and fonts (production build only). Keep its `CLIPS` list in step with `lib/signs.ts` when signs change.
- **Teacher kit** (`/print`): printable sign cards and an etiquette poster. **Certificate** (`/certificate`): printable at level 4.
