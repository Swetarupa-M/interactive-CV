import type { Mood } from "./quotes";
import { useHaven, type Learned, type Tally } from "./store";

/** [Haven's usual voice, plain words] */
type Voice = [string, string];

export type CauseId = "unclear" | "big" | "worry" | "tired" | "dull" | "noise" | "toomuch" | "interrupted" | "unwell" | "forgot";
export type Track = "stuck" | "slipped";
type Pull = Partial<Record<CauseId, number>>;

export interface Idea {
  id: string;
  /** What to try, as an instruction. */
  text: string;
  /** What the task is called while the timer runs. */
  task: string;
  minutes: number;
  /** Opens another screen instead of starting a timer. */
  opens?: "breathe" | "rest";
  /** Changes the wording using what Haven knows, or returns null when it doesn't know enough. */
  personal?: (l: Learned, loves: string[]) => string | null;
}

export interface Cause {
  /** Finishes the sentence "My guess is that ..." */
  guess: string;
  /** Finishes "What I've learned: ..." */
  fact: string;
  mood: Mood;
  say: Voice;
  /** Being pulled towards this by a yes, away from it by a no. */
  whatIf: string;
  ideas: Idea[];
}

const pick = <T,>(list: T[]) => list[Math.floor(Math.random() * list.length)];

export const causes: Record<CauseId, Cause> = {
  unclear: {
    guess: "the first step isn't clear yet", fact: "You often get stuck when the first step isn't clear.", mood: "gentle-start",
    say: ["When there's no clear start, a task looks like one giant blob. It doesn't have to coalesce yet.", "It's hard to begin when there is no clear start."],
    whatIf: "Imagine I told you the exact first step. Would you start now?",
    ideas: [
      { id: "open", text: "Open the file, page or bag you need. Then look at it for two minutes.", task: "Open it and look", minutes: 2 },
      { id: "list3", text: "Write down three things you could do first. They don't have to be good.", task: "Write three possible first steps", minutes: 5 },
      { id: "ask", text: "Message someone who knows about it and ask, “Where would you start?”", task: "Ask someone where to start", minutes: 5 },
    ],
  },
  big: {
    guess: "it looks too big from here", fact: "Big tasks are easier for you in small pieces.", mood: "gentle-start",
    say: ["It's hard to begin when you can't see the end. That's a task size problem, not a you problem.", "This task is big, and that makes it hard to begin."],
    whatIf: "Imagine it only took two minutes. Would you do it now?",
    ideas: [
      { id: "slice", text: "Whittle off one tiny piece. Do only that, and leave the rest where it is.", task: "One tiny piece", minutes: 5 },
      { id: "two", text: "Do it for two minutes, then you're allowed to stop.", task: "Just two minutes", minutes: 2 },
      { id: "last", text: "Picture it finished. What was the very last thing you did? Work backwards from there on paper.", task: "Plan it backwards", minutes: 10 },
    ],
  },
  worry: {
    guess: "you're worried about getting it wrong", fact: "Worry about getting it wrong can hold you back.", mood: "overwhelm",
    say: ["That worry makes complete sense. It's trying to protect you.", "It makes sense to worry about that."],
    whatIf: "Imagine nobody would ever see the result. Would it be easier to start?",
    ideas: [
      { id: "bad", text: "Make a bad version on purpose. Let it be dishevelled. You can titivate it later.", task: "A bad version, on purpose", minutes: 10 },
      { id: "friend", text: "Write it as if you're explaining it to a friend who already likes you.", task: "Explain it to a friend", minutes: 10 },
      { id: "breath", text: "Slow your breathing for one minute first, then come back.", task: "Breathe first", minutes: 0, opens: "breathe" },
    ],
  },
  tired: {
    guess: "you haven't got the energy right now", fact: "Low energy stops you more than the task itself does.", mood: "rest",
    say: ["Then this isn't about willpower. A tired brain is recalcitrant for good reason.", "You are tired. That makes everything harder."],
    whatIf: "Imagine you'd just had a really good sleep. Would this feel different?",
    ideas: [
      { id: "easy", text: "Do the easiest part only, sitting somewhere comfortable.", task: "The easiest part", minutes: 5 },
      { id: "nap", text: "Rest properly for 20 minutes, with a sound you like. Then see how you feel.", task: "Rest first", minutes: 0, opens: "rest" },
      { id: "later", text: "Get everything ready now, and do the task when you have more energy.", task: "Get it ready for later", minutes: 5,
        personal: (l) => (l.answers.energy ? `You told me you have most energy in the ${l.answers.energy}. Get everything ready now, and do the task then.` : null) },
    ],
  },
  dull: {
    guess: "it's boring, and your brain wants something more interesting", fact: "Boring tasks go better when you add something you enjoy.", mood: "neurodivergent-affirming",
    say: ["Some brains need interest the way engines need fuel. Humdrum minutiae offer very little of it.", "It is hard to do things that are boring."],
    whatIf: "Imagine this was about something you love. Would you have started already?",
    ideas: [
      { id: "pair", text: "Put on something you love, and do the task alongside it.", task: "Do it with something I love on", minutes: 15,
        personal: (_, loves) => (loves.length ? `Put on something by ${pick(loves)}, and do the task alongside it.` : null) },
      { id: "race", text: "See how much you can do in five minutes. Beat your own guess.", task: "How much in five minutes?", minutes: 5 },
      { id: "place", text: "Take it somewhere different: another room, a café, the floor.", task: "Do it somewhere different", minutes: 15 },
    ],
  },
  noise: {
    guess: "too much else is going on around you", fact: "Noise and interruptions pull you away quickly.", mood: "neurodivergent-affirming",
    say: ["Everything at once is a bit of a cacophony. It's hard to hear yourself think.", "There is too much going on. That makes it hard to focus."],
    whatIf: "Imagine everything around you went quiet. Could you start then?",
    ideas: [
      { id: "phone", text: "Put your phone in another room, just for ten minutes.", task: "Ten minutes without my phone", minutes: 10 },
      { id: "dump", text: "Write down everything on your mind, so your head doesn't have to hold it.", task: "Empty my head onto paper", minutes: 5 },
      { id: "cover", text: "Cover the noise with a steady sound, then do one small part.", task: "One small part, with sound on", minutes: 10 },
    ],
  },
  toomuch: {
    guess: "there was more work than time", fact: "Your plans often hold more than the time allows.", mood: "overwhelm",
    say: ["Being inundated says something about the load, not about you.", "It was a lot of work. That is not about you."],
    whatIf: "Imagine you'd had twice as long. Would it have got done?",
    ideas: [
      { id: "half", text: "Cut the plan in half. Choose the half that matters most and do its first ten minutes.", task: "The half that matters most", minutes: 10 },
      { id: "extend", text: "If someone is waiting, ask for more time. Write that message now.", task: "Ask for more time", minutes: 5 },
    ],
  },
  interrupted: {
    guess: "something else came up and took the time", fact: "Your plans get interrupted. Leaving gaps helps.", mood: "small-wins",
    say: ["Life has its vicissitudes, its ups and downs, and they don't check the calendar first.", "Things come up. That happens to everyone."],
    whatIf: "Imagine nothing else had come up that day. Would it have happened?",
    ideas: [
      { id: "gap", text: "Pick a new time, and leave an empty half hour after it for surprises.", task: "Choose a new time, with a gap", minutes: 5 },
      { id: "still", text: "Decide which part still matters now. Do only that, and let the rest go.", task: "The part that still matters", minutes: 10 },
    ],
  },
  unwell: {
    guess: "you weren't feeling well enough", fact: "Your health affects your plans, and that's allowed.", mood: "rest",
    say: ["I'm sorry it's been rough. Your body and mind come before the task.", "I'm sorry you felt unwell. Your health comes first."],
    whatIf: "Imagine you'd felt well that day. Would it have happened?",
    ideas: [
      { id: "restfirst", text: "Rest first. The plan can wait until you feel better.", task: "Rest first", minutes: 0, opens: "rest" },
      { id: "newdate", text: "Pick a new date that suits the energy you have now, not the energy you had when you made the plan.", task: "Pick a kinder date", minutes: 5 },
    ],
  },
  forgot: {
    guess: "it slipped out of sight", fact: "Things you can't see are easy to forget.", mood: "neurodivergent-affirming",
    say: ["Out of sight really can mean out of mind. That's memory, not carelessness.", "You forgot. That is how memory works. It does not mean you don't care."],
    whatIf: "Imagine someone had reminded you at the right moment. Would it have happened?",
    ideas: [
      { id: "alarm", text: "Set an alarm for it now, with the first step written in the title.", task: "Set an alarm with the first step", minutes: 2 },
      { id: "visible", text: "Leave something where you'll trip over it: a note on the kettle, the bag by the door.", task: "Leave myself something I'll see", minutes: 2 },
    ],
  },
};

interface Noticing { ask: string; answers: Array<{ label: string; pull: Pull }> }

export const tracks: Record<Track, { causes: CauseId[]; noticing: Noticing }> = {
  stuck: {
    causes: ["unclear", "big", "worry", "tired", "dull", "noise"],
    noticing: {
      ask: "Picture yourself about to start. What do you notice first?",
      answers: [
        { label: "I don't know what I'd do first", pull: { unclear: 3, big: 1 } },
        { label: "It feels like a mountain", pull: { big: 3, unclear: 1 } },
        { label: "My stomach or shoulders tighten", pull: { worry: 3, big: 1 } },
        { label: "I feel heavy or sleepy", pull: { tired: 3, dull: 1 } },
        { label: "I'm already thinking about something else", pull: { dull: 2, noise: 2 } },
        { label: "I'm not sure", pull: {} },
      ],
    },
  },
  slipped: {
    causes: ["toomuch", "interrupted", "unwell", "forgot", "worry"],
    noticing: {
      ask: "Think back to that day. What was going on?",
      answers: [
        { label: "I was working on it, but ran out of time", pull: { toomuch: 3 } },
        { label: "I was busy with something else", pull: { interrupted: 3, toomuch: 1 } },
        { label: "I was tired or not well", pull: { unwell: 3 } },
        { label: "I didn't remember until later", pull: { forgot: 3 } },
        { label: "I remembered, but kept putting it off", pull: { worry: 3, toomuch: 1 } },
        { label: "I'm not sure", pull: {} },
      ],
    },
  },
};

export type Scores = Partial<Record<CauseId, number>>;
export const none: Tally = { yes: 0, no: 0 };

/** What was true before is a little more likely now. */
export function opening(track: Track, l: Learned): Scores {
  return Object.fromEntries(tracks[track].causes.map((c) => {
    const t = l.causes[c] ?? none;
    return [c, Math.max(-1, Math.min(1.5, t.yes * 0.5 - t.no * 0.3)) + Math.random() * 0.01];
  }));
}

export const add = (s: Scores, pull: Pull): Scores => {
  const next = { ...s };
  for (const [c, n] of Object.entries(pull) as Array<[CauseId, number]>) if (c in next) next[c] = (next[c] ?? 0) + n;
  return next;
};

export const ranked = (s: Scores): CauseId[] => (Object.keys(s) as CauseId[]).sort((a, b) => (s[b] ?? 0) - (s[a] ?? 0));

/** Someone who has confirmed the same thing at least twice can skip straight to it. */
export function usual(track: Track, l: Learned): CauseId | null {
  const best = tracks[track].causes.map((c) => [c, l.causes[c] ?? none] as const).sort((a, b) => b[1].yes - a[1].yes)[0];
  return best[1].yes >= 2 && best[1].yes > best[1].no ? best[0] : null;
}

/** Best first by what has helped this person. Untried ideas count as even odds, so they still get a turn. */
export function ideasFor(cause: CauseId, l: Learned, loves: string[]): Array<Idea & { helped: number }> {
  const score = (i: Idea) => {
    const t = l.ideas[i.id] ?? none;
    return (t.yes + 1) / (t.yes + t.no + 2);
  };
  return [...causes[cause].ideas]
    .sort((a, b) => score(b) - score(a))
    .map((i) => ({ ...i, text: i.personal?.(l, loves) ?? i.text, helped: l.ideas[i.id]?.yes ?? 0 }));
}

const allIdeas = Object.values(causes).flatMap((c) => c.ideas);
export const ideaById = (id: string) => allIdeas.find((i) => i.id === id);

/** One question at a time, only while the answer is missing. Each answer is used somewhere. */
export const questions: Array<{ id: "energy" | "love"; ask: string; why: string; answers?: string[] }> = [
  { id: "energy", ask: "When do you usually have the most energy?", why: "I'll suggest saving harder tasks for then.", answers: ["morning", "afternoon", "evening", "night"] },
  { id: "love", ask: "Whose films, books or music do you love?", why: "I'll use it when a task is boring, and when I pick quotes." },
];

export interface Offer { id: string; text: string; yes: string; apply: () => void }

/** Something Haven has noticed often enough to suggest. It never changes a setting without asking. */
export function offer(): Offer | null {
  const { learned: l, settings, set } = useHaven.getState();
  const now = l.lengths[settings.minutes];
  const better = Object.entries(l.lengths)
    .filter(([m, t]) => +m > 2 && +m !== settings.minutes && t.yes >= 2 && t.yes > t.no)
    .sort((a, b) => b[1].yes - a[1].yes)[0];
  if (better && now && now.no >= 2 && now.no > now.yes) {
    const m = +better[0];
    const id = `minutes-${settings.minutes}-${m}`;
    if (!l.declined.includes(id)) {
      return { id, text: `You often finish ${m}-minute tasks, and often stop ${settings.minutes}-minute ones early. Shall I make ${m} minutes your usual time?`, yes: `Yes, use ${m} minutes`, apply: () => set({ minutes: m }) };
    }
  }
  return null;
}

/** Plain statements about this person, each of which they can delete. */
export function facts(l: Learned, loves: string[]): Array<{ id: string; text: string; forget: (l: Learned) => Learned }> {
  const without = <T extends object>(o: T, k: string): T => { const { [k as keyof T]: _, ...rest } = o; return rest as T; };
  const list: ReturnType<typeof facts> = [];
  for (const [id, t] of Object.entries(l.causes)) {
    if (t.yes > t.no) list.push({ id: `cause-${id}`, text: causes[id as CauseId].fact, forget: (x) => ({ ...x, causes: without(x.causes, id) }) });
  }
  for (const [id, t] of Object.entries(l.ideas)) {
    const idea = ideaById(id);
    if (!idea || t.yes === t.no) continue;
    list.push({ id: `idea-${id}`, text: t.yes > t.no ? `“${idea.task}” helps you${t.yes > 1 ? ` (${t.yes} times so far)` : ""}.` : `“${idea.task}” doesn't suit you, so I'll suggest it less.`, forget: (x) => ({ ...x, ideas: without(x.ideas, id) }) });
  }
  const best = Object.entries(l.lengths).filter(([, t]) => t.yes >= 2 && t.yes > t.no).sort((a, b) => b[1].yes - a[1].yes)[0];
  if (best) list.push({ id: "length", text: `You often finish ${best[0]}-minute tasks.`, forget: (x) => ({ ...x, lengths: without(x.lengths, best[0]) }) });
  if (l.answers.energy) list.push({ id: "energy", text: `You have most energy in the ${l.answers.energy}.`, forget: (x) => ({ ...x, answers: without(x.answers, "energy") }) });
  for (const [kind, n] of Object.entries(l.kinds)) {
    if (n) list.push({ id: `kind-${kind}`, text: n > 0 ? `You like quotes from ${kind}s.` : `You'd like fewer quotes from ${kind}s.`, forget: (x) => ({ ...x, kinds: without(x.kinds, kind) }) });
  }
  l.own.forEach((text, i) => list.push({ id: `own-${i}-${text}`, text: `In your words: “${text}”`, forget: (x) => ({ ...x, own: x.own.filter((_, j) => j !== i) }) }));
  if (loves.length) list.push({ id: "loves", text: `You love ${loves.join(", ")}.`, forget: (x) => x });
  return list;
}
