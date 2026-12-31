import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { SoundId } from "./sound";

export type Theme = "cozy" | "minimal" | "warmDark";

export interface Settings {
  theme: Theme;
  plainWords: boolean;
  quotes: boolean;
  motion: "device" | "gentle" | "still";
  showTime: boolean;
  chimes: boolean;
  sound: SoundId;
  volume: number;
  bodyCheckIn: boolean;
  minutes: number;
  sleepSound: SoundId;
  /** 0 means play until stopped. */
  sleepMinutes: number;
  universe: string[];
  lettering: "display" | "simple";
  holdBass: boolean;
  catVariety: boolean;
  /** Hides the "press and hold" hint once it has been tried. */
  foundBass: boolean;
  /** Whose helpline numbers to show. Empty means the country this device's clock is set to. */
  country: string;
}

export interface Tally { yes: number; no: number }

/** Everything Haven has worked out with this person. It stays on their device. */
export interface Learned {
  causes: Record<string, Tally>;
  ideas: Record<string, Tally>;
  /** By planned minutes: finished, or stopped early. */
  lengths: Record<string, Tally>;
  /** Kinds of people quoted: above 0 means more, below 0 means fewer. */
  kinds: Record<string, number>;
  answers: { energy?: string };
  own: string[];
  /** Suggestions and questions already turned down. */
  declined: string[];
  sessions: number;
}

const blank: Learned = { causes: {}, ideas: {}, lengths: {}, kinds: {}, answers: {}, own: [], declined: [], sessions: 0 };

export const count = (all: Record<string, Tally>, id: string, yes: boolean): Record<string, Tally> => {
  const t = all[id] ?? { yes: 0, no: 0 };
  return { ...all, [id]: yes ? { ...t, yes: t.yes + 1 } : { ...t, no: t.no + 1 } };
};

export interface Session {
  task: string;
  /** The idea being tested, if this came from working something out together. */
  idea?: string;
  /** What to do about the task, if Haven suggested it. */
  how?: string;
  /** What was planned at the start, kept if someone carries on. */
  planned?: number;
  /** 0 means open-ended. */
  minutes: number;
  /** Time banked before the current run, in ms. */
  banked: number;
  /** When the current run began, or null while paused. */
  since: number | null;
}

const initial = {
  settings: {
    theme: "cozy",
    plainWords: false,
    quotes: true,
    motion: "device",
    showTime: true,
    chimes: true,
    sound: "none",
    volume: 0.5,
    bodyCheckIn: false,
    minutes: 25,
    sleepSound: "whales",
    sleepMinutes: 30,
    universe: [],
    lettering: "display",
    holdBass: true,
    catVariety: true,
    foundBass: false,
    country: "",
  } as Settings,
  session: null as Session | null,
  pile: [] as string[],
  seen: {} as Record<string, number>,
  learned: blank,
  /** What was typed on the first page, kept while someone gets help starting it. */
  wish: "",
  /** An idea that was tried and not yet asked about. */
  tried: null as string | null,
};

export const startingPoints: Array<{ label: string; about: string; settings: Partial<Settings> }> = [
  { label: "ADHD", about: "25 minutes, soft chimes, movement on", settings: { minutes: 25, motion: "gentle", sound: "chimes", showTime: true, bodyCheckIn: false, holdBass: true } },
  { label: "Autism", about: "45 minutes, no movement, no sound, plain words", settings: { minutes: 45, motion: "still", sound: "none", chimes: false, plainWords: true, lettering: "simple", holdBass: false, catVariety: false } },
  { label: "Anxiety", about: "15 minutes, clock hidden, a slow breath first", settings: { minutes: 15, showTime: false, bodyCheckIn: true, sound: "waves" } },
];

interface Haven {
  settings: Settings;
  session: Session | null;
  pile: string[];
  seen: Record<string, number>;
  learned: Learned;
  tried: string | null;
  wish: string;
  setWish: (wish: string) => void;
  learn: (change: (l: Learned) => Learned) => void;
  setTried: (idea: string | null) => void;
  set: (s: Partial<Settings>) => void;
  begin: (task: string, minutes: number, idea?: string, how?: string) => void;
  pause: () => void;
  resume: () => void;
  keepGoing: () => void;
  end: () => void;
  setPile: (items: string[]) => void;
  markSeen: (text: string) => void;
  forgetEverything: () => void;
}

export function elapsed(s: Session, now = Date.now()): number {
  return s.banked + (s.since === null ? 0 : Math.max(0, now - s.since));
}

export const useHaven = create<Haven>()(
  persist(
    (set) => ({
      ...initial,
      set: (s) => set((st) => ({ settings: { ...st.settings, ...s } })),
      learn: (change) => set((st) => ({ learned: change(st.learned) })),
      setTried: (tried) => set({ tried }),
      setWish: (wish) => set({ wish }),
      begin: (task, minutes, idea, how) => set({ wish: "", session: { task, minutes, planned: minutes, idea, how, banked: 0, since: Date.now() } }),
      pause: () => set((st) => ({ session: st.session && { ...st.session, banked: elapsed(st.session), since: null } })),
      resume: () => set((st) => ({ session: st.session && { ...st.session, since: Date.now() } })),
      keepGoing: () => set((st) => ({ session: st.session && { ...st.session, minutes: 0 } })),
      end: () => set((st) => {
        const s = st.session;
        if (!s) return {};
        const planned = s.planned ?? s.minutes;
        const spent = elapsed(s);
        const learned = { ...st.learned, sessions: st.learned.sessions + 1 };
        // Under a minute is a change of mind, not a sign of what suits someone.
        if (planned && spent > 60_000) learned.lengths = count(learned.lengths, String(planned), spent >= planned * 48_000);
        return { session: null, learned, tried: s.idea ?? st.tried };
      }),
      setPile: (pile) => set({ pile }),
      markSeen: (text) => set((st) => ({ seen: { ...st.seen, [text]: (st.seen[text] ?? 0) + 1 } })),
      forgetEverything: () => set(initial),
    }),
    {
      name: "haven-app",
      merge: (stored, fresh) => {
        const s = (stored ?? {}) as Partial<Haven>;
        const settings = { ...fresh.settings, ...s.settings };
        if (settings.lettering !== "simple") settings.lettering = "display"; // an earlier version saved "drawn"
        return { ...fresh, ...s, settings, learned: { ...blank, ...s.learned } };
      },
    }
  )
);
