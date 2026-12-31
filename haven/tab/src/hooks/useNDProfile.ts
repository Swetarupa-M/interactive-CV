import { create } from "zustand";
import { persist } from "zustand/middleware";

export type NDPreset = "adhd" | "autism" | "anxiety" | "custom" | null;
export type ThemeMode = "cozy" | "minimal" | "warmDark";

export interface NDProfile {
  preset: NDPreset;
  theme: ThemeMode;
  themeChosen: boolean;
  reduceMotion: boolean;
  motionOverride: boolean;
  checkInTime: string;
  defaultSessionMinutes: number;
  questMode: boolean;
  somaticCheckin: boolean;
  quotesEnabled: boolean;
  plainWords: boolean;
  inspirations: string[];
}

const PRESET_DEFAULTS: Record<NonNullable<NDPreset>, Partial<NDProfile>> = {
  adhd: {
    defaultSessionMinutes: 25,
    checkInTime: "09:00",
    reduceMotion: false,
    quotesEnabled: true,
    questMode: true,
    somaticCheckin: false,
  },
  autism: {
    defaultSessionMinutes: 45,
    checkInTime: "09:00",
    reduceMotion: true,
    quotesEnabled: true,
    questMode: false,
    somaticCheckin: true,
  },
  anxiety: {
    defaultSessionMinutes: 15,
    checkInTime: "10:00",
    reduceMotion: true,
    quotesEnabled: true,
    questMode: false,
    somaticCheckin: true,
  },
  custom: {},
};

interface NDProfileStore {
  profile: NDProfile;
  setPreset: (preset: NDPreset) => void;
  updateProfile: (updates: Partial<NDProfile>) => void;
}

export const useNDProfile = create<NDProfileStore>()(
  persist(
    (set) => ({
      profile: {
        preset: null,
        theme: "cozy",
        themeChosen: false,
        reduceMotion: false,
        motionOverride: false,
        checkInTime: "09:00",
        defaultSessionMinutes: 25,
        questMode: false,
        somaticCheckin: false,
        quotesEnabled: true,
        plainWords: false,
        inspirations: [],
      },
      setPreset: (preset) =>
        set((state) => ({
          profile: {
            ...state.profile,
            preset,
            ...(preset && preset !== "custom" ? PRESET_DEFAULTS[preset] : {}),
          },
        })),
      updateProfile: (updates) =>
        set((state) => ({ profile: { ...state.profile, ...updates } })),
    }),
    {
      name: "haven-nd-profile",
      // Fill in settings added since this device last saved.
      merge: (stored, initial) => ({
        ...initial,
        profile: { ...initial.profile, ...(stored as Partial<NDProfileStore> | undefined)?.profile },
      }),
    }
  )
);
