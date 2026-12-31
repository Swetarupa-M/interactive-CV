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
}

export interface Session {
  task: string;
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
  } as Settings,
  session: null as Session | null,
  pile: [] as string[],
  seen: {} as Record<string, number>,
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
  set: (s: Partial<Settings>) => void;
  begin: (task: string, minutes: number) => void;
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
      begin: (task, minutes) => set({ session: { task, minutes, banked: 0, since: Date.now() } }),
      pause: () => set((st) => ({ session: st.session && { ...st.session, banked: elapsed(st.session), since: null } })),
      resume: () => set((st) => ({ session: st.session && { ...st.session, since: Date.now() } })),
      keepGoing: () => set((st) => ({ session: st.session && { ...st.session, minutes: 0 } })),
      end: () => set({ session: null }),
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
        return { ...fresh, ...s, settings };
      },
    }
  )
);
