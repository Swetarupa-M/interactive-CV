import { useHaven } from "./store";

export type Mood = "overwhelm" | "rest" | "small-wins" | "gentle-start" | "neurodivergent-affirming";

export interface Quote {
  category: Mood;
  text: string;
  attribution: string | null;
}

// Only add quotes whose wording has been checked against a named source.
export const quotes: Quote[] = [
  {
    category: "overwhelm",
    text: "I'm not shy to admit that I was feeling mentally down. This is a very normal thing to feel.",
    attribution: "Virat Kohli, cricketer (Star Sports, 2022)",
  },
  {
    category: "overwhelm",
    text: "I felt the anxiety for 10-12 years, had many sleepless nights before a game.",
    attribution: "Sachin Tendulkar, cricketer (Unacademy session, 2021)",
  },
  {
    category: "overwhelm",
    text: "I also feel angry at times, disappointed.",
    attribution: "MS Dhoni, cricketer (2019)",
  },
  {
    category: "overwhelm",
    text: "I was almost putting emotions and feelings into a glass bottle.",
    attribution: "Ben Stokes, cricketer, on why he started talking about it (2022)",
  },
  {
    category: "overwhelm",
    text: "Caring for myself is not self-indulgence, it is self-preservation, and that is an act of political warfare.",
    attribution: "Audre Lorde, poet (A Burst of Light, 1988)",
  },
  { category: "rest", text: "Mountains can only be climbed after a restful day.", attribution: null },
  {
    category: "rest",
    text: "Rest belongs to the work as the eyelids to the eyes.",
    attribution: "Rabindranath Tagore, poet (Stray Birds, 1916)",
  },
  {
    category: "rest",
    text: "If you just have non-stop action with no breathing space at all, it's just busyness.",
    attribution: "Hayao Miyazaki, filmmaker (to Roger Ebert, 2002)",
  },
  {
    category: "rest",
    text: "Almost everything will work again if you unplug it for a few minutes, including you.",
    attribution: "Anne Lamott, writer (2015)",
  },
  {
    category: "rest",
    text: "Rest is not idleness, and to lie sometimes on the grass under trees on a summer's day, listening to the murmur of the water, or watching the clouds float across the sky, is by no means a waste of time.",
    attribution: "John Lubbock, writer (The Use of Life, 1894)",
  },
  {
    category: "small-wins",
    text: "You may encounter many defeats, but you must not be defeated.",
    attribution: "Maya Angelou, writer (Black Women Writers at Work, 1983)",
  },
  {
    category: "small-wins",
    text: "Isn't it nice to think that tomorrow is a new day with no mistakes in it yet?",
    attribution: "L. M. Montgomery, author (Anne of Green Gables, 1908)",
  },
  {
    category: "gentle-start",
    text: "It's okay to ask for help.",
    attribution: "Jemimah Rodrigues, cricketer (after the World Cup semi-final, 2025)",
  },
  {
    category: "gentle-start",
    text: "Films start with a fragment, a piece of the puzzle.",
    attribution: "David Lynch, filmmaker (Wallpaper*, 2010)",
  },
  {
    category: "neurodivergent-affirming",
    text: "I've always had a tremendous amount of enthusiasm.",
    attribution: "Greta Gerwig, filmmaker, on her ADHD diagnosis as an adult (2023)",
  },
  {
    category: "neurodivergent-affirming",
    text: "No need to hurry. No need to sparkle. No need to be anybody but oneself.",
    attribution: "Virginia Woolf, author (A Room of One's Own, 1929)",
  },
  {
    category: "gentle-start",
    text: "Follow your bliss and don't be afraid, and doors will open where you didn't know they were going to be.",
    attribution: "Joseph Campbell, mythologist and writer (The Power of Myth, 1988)",
  },
  {
    category: "small-wins",
    text: "Where you stumble, there lies your treasure.",
    attribution: "Joseph Campbell, mythologist and writer (A Joseph Campbell Companion, 1991)",
  },
  {
    category: "overwhelm",
    text: "Because we're doing the best we can, we really are.",
    attribution: "Fredrik Backman, author (Anxious People)",
  },
  {
    category: "neurodivergent-affirming",
    text: "My brain and I, we are not friends.",
    attribution: "Fredrik Backman, author (Simon & Schuster centenary speech, 2024)",
  },
  {
    category: "gentle-start",
    text: "Each time I work on a novel, I endure the questions, I live inside them.",
    attribution: "Han Kang, author, on books that take her one to seven years (Nobel lecture, 2024)",
  },
  {
    category: "overwhelm",
    text: "Just keep going. No feeling is final.",
    attribution: "Rainer Maria Rilke, poet (Book of Hours, tr. Anita Barrows and Joanna Macy)",
  },
  {
    category: "gentle-start",
    text: "…be patient toward all that is unsolved in your heart and … try to love the questions themselves…",
    attribution: "Rainer Maria Rilke, poet (Letters to a Young Poet, 1903, tr. M. D. Herter Norton)",
  },
  {
    category: "rest",
    text: "Those who hasten to live are in a hurry to miss.",
    attribution: "Fredrik Backman, author (And Every Morning the Way Home Gets Longer and Longer)",
  },
  {
    category: "small-wins",
    text: "“Our teacher made us write a story about what we want to be when we're big,” Noah tells him. “What did you write?” “I wrote that I wanted to concentrate on being little first.”",
    attribution: "Fredrik Backman, author (And Every Morning the Way Home Gets Longer and Longer)",
  },
  {
    category: "neurodivergent-affirming",
    text: "Noah's feet don't touch the ground when his legs dangle over the edge of the bench, but his head reaches all the way to space, because he hasn't been alive long enough to allow anyone to keep his thoughts on Earth.",
    attribution: "Fredrik Backman, author (And Every Morning the Way Home Gets Longer and Longer)",
  },
];

/** Least-seen first. About half the time, favours someone the person has named. */
export type Kind = "cricketer" | "filmmaker" | "writer";

export const kindOf = (q: Quote): Kind | null =>
  !q.attribution ? null : /cricketer/.test(q.attribution) ? "cricketer" : /filmmaker/.test(q.attribution) ? "filmmaker" : "writer";

export function pickQuote(mood: Mood): Quote | null {
  const { settings, seen, markSeen, learned } = useHaven.getState();
  if (!settings.quotes) return null;
  const taste = (q: Quote) => learned.kinds[kindOf(q) ?? ""] ?? 0;
  const all = quotes.filter((q) => q.category === mood);
  const welcome = all.filter((q) => taste(q) >= 0);
  const pool = welcome.length ? welcome : all;
  const loved = pool.filter((q) =>
    taste(q) > 0 || settings.universe.some((u) => u.length > 2 && q.attribution?.toLowerCase().includes(u.toLowerCase()))
  );
  const from = loved.length > 0 && Math.random() < 0.6 ? loved : pool;
  const least = Math.min(...from.map((q) => seen[q.text] ?? 0));
  const options = from.filter((q) => (seen[q.text] ?? 0) === least);
  const chosen = options[Math.floor(Math.random() * options.length)];
  markSeen(chosen.text);
  return chosen;
}
