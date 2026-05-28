const replacements: Array<[RegExp, string]> = [
  [/\bfailed?\b/gi, "didn't happen yet"],
  [/\bfailure\b/gi, "a difficult moment"],
  [/\bmissed?\b/gi, "didn't get to"],
  [/\bbehind\b/gi, "at your own pace"],
  [/\blazy\b/gi, "taking it slow"],
  [/\bshould have\b/gi, "could try"],
  [/\bshould\b/gi, "might"],
  [/\boverdue\b/gi, "waiting for you"],
  [/\bincomplete\b/gi, "in progress"],
  [/\bnot done\b/gi, "not yet"],
  [/\bprocrastinat(ing|ed|ion)\b/gi, "taking time to start"],
];

export function sanitise(text: string): string {
  return replacements.reduce((t, [pattern, replacement]) => t.replace(pattern, replacement), text);
}
