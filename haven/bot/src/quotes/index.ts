import { getAffirmation, getUser } from "../db/userStore";
import type { AffirmationCategory } from "../types/haven";

// Append after sanitise(), never inside it: the filter would reword what someone actually said.
export function quoteBlock(userId: string, mood: AffirmationCategory): string {
  if (getUser(userId)?.quotes_enabled === 0) return "";
  const row = getAffirmation(userId, mood);
  if (!row) return "";
  return `\n\n*"${row.text}"*` + (row.attribution ? `\n\n— ${row.attribution}` : "");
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
