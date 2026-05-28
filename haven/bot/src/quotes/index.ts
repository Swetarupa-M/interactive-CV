import { getAffirmation } from "../db/userStore";
import type { AffirmationCategory } from "../types/haven";

export function pickAffirmation(
  userId: string,
  mood: AffirmationCategory
): string {
  const row = getAffirmation(userId, mood);
  return row?.text ?? "You're doing the best you can. That matters.";
}

export function moodFromContext(context: {
  feelResponse?: string;
  isStuck?: boolean;
  isMissedDeadline?: boolean;
  hourOfDay?: number;
}): AffirmationCategory {
  if (context.isMissedDeadline) return "overwhelm";
  if (context.isStuck) return "gentle-start";
  if (context.feelResponse === "hard") return "small-wins";
  if (context.feelResponse === "good" || context.feelResponse === "okay") return "small-wins";
  const hour = context.hourOfDay ?? new Date().getHours();
  if (hour >= 15) return "rest";
  return "gentle-start";
}
