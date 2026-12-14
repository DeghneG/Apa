import raw from "@/data/reviews.json";

// A "step" is a moment in the recording plus a caption written by a human reviewer (a Deaf signer or FSL teacher).
// The app never writes, guesses or edits step text. Steps stay hidden until a reviewer has approved the sign.
export interface Step { t: number; caption: string }
export interface Review {
  approved: boolean;
  reviewer: string;   // name the reviewer gave
  role: string;       // "Deaf signer" | "FSL teacher" | other
  date: string;       // ISO date
  take?: number;      // which candidate take was chosen
  note?: string;
  steps?: Step[];
}
// data/reviews.json is produced by `python scripts/apply_review.py <exported-file>`. Nothing else may flip a sign to verified.
export const REVIEWS = raw as Record<string, Review>;
