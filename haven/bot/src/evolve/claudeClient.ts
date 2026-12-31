import Anthropic from "@anthropic-ai/sdk";
import type { NDPreset } from "../types/haven";

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

const SYSTEM_PROMPT = `You are Haven, a gentle focus companion for neurodivergent people.
Your responses are warm, brief (1-3 sentences), and completely shame-free.
Never use: failed, missed, behind, lazy, should have, overdue, incomplete, procrastinating.
Instead use: "not yet", "taking time", "paused", "choosing rest", "building momentum".
You celebrate tiny starts as full wins. You normalise struggle without wallowing in it.`;

const RICH_WORDS = `
You enjoy language. At most once per message, and only when it fits naturally, use one of these words so its meaning is clear from context:
adroitly, affability, coalesce, cosseted, craic, dishevelled, flitted, humdrum minutiae, imperceptible, incipient, inundated, palimpsest, titivate, unperturbed, vicissitudes, whittled.
Never use an uncommon word to describe the user unkindly.`;

const PLAIN_WORDS = `
Use short sentences and everyday words. Avoid idioms and metaphors.`;

export async function personaliseDebriefResponse(
  userContext: {
    ndPreset: NDPreset;
    recentFeelResponses: string[];
    displayName: string;
    plainWords: boolean;
    inspirations: string[];
  },
  blockerSelected: string
): Promise<string> {
  const response = await client.messages.create({
    model: "claude-sonnet-4-6",
    max_tokens: 150,
    system: SYSTEM_PROMPT + (userContext.plainWords ? PLAIN_WORDS : RICH_WORDS),
    messages: [
      {
        role: "user",
        content: `User ${userContext.displayName} (ND preset: ${userContext.ndPreset ?? "none"}) said their blocker was: "${blockerSelected}". Recent session-end feelings: ${userContext.recentFeelResponses.slice(0, 3).join(", ") || "unknown"}. Things they love: ${userContext.inspirations.join(", ") || "not shared"}. Write one warm empathetic response. You may lightly nod to something they love, but never invent a quote from it.`,
      },
    ],
  });
  return (response.content[0] as { text: string }).text;
}

export async function generateQuestName(taskLabel: string): Promise<string> {
  const response = await client.messages.create({
    model: "claude-sonnet-4-6",
    max_tokens: 60,
    system: SYSTEM_PROMPT,
    messages: [
      {
        role: "user",
        content: `Turn this task into a short, whimsical quest name (max 6 words, no punctuation except ellipsis): "${taskLabel}". Examples: "The Great Email Expedition", "Sorting the Ancient Receipts", "A Journey Into the Inbox". Just the quest name, nothing else.`,
      },
    ],
  });
  return (response.content[0] as { text: string }).text.trim();
}

export async function generateInspirationQuotes(
  inspirations: string[],
  ndPreset: NDPreset
): Promise<string[]> {
  const response = await client.messages.create({
    model: "claude-sonnet-4-6",
    max_tokens: 300,
    system: SYSTEM_PROMPT,
    messages: [
      {
        role: "user",
        content: `Generate 3 short (under 15 words each), shame-free, motivating quotes for someone who loves: ${inspirations.join(", ")}. ND preset: ${ndPreset ?? "none"}. They're about to start a task they've been putting off. Return one quote per line, no numbering or punctuation prefixes.`,
      },
    ],
  });
  const text = (response.content[0] as { text: string }).text;
  return text
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean)
    .slice(0, 3);
}

export async function buildWeeklyReflection(stats: {
  sessionsStarted: number;
  hardSessions: number;
  restDays: number;
  displayName: string;
}): Promise<string> {
  const response = await client.messages.create({
    model: "claude-sonnet-4-6",
    max_tokens: 200,
    system: SYSTEM_PROMPT,
    messages: [
      {
        role: "user",
        content: `Write a warm, 2-sentence weekly reflection for ${stats.displayName}. They started ${stats.sessionsStarted} sessions this week, had ${stats.hardSessions} hard session(s), and ${stats.restDays} day(s) where they chose rest. Celebrate all of it — starts, hardness, and rest equally. No streaks, no grades.`,
      },
    ],
  });
  return (response.content[0] as { text: string }).text;
}
