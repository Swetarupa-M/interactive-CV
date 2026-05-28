import type { TargetAndTransition } from "framer-motion";

export type CatState = "resting" | "alert" | "stretching" | "happy" | "concerned";

export interface CatStateConfig {
  ariaLabel: string;
  body: TargetAndTransition;
  tail: TargetAndTransition;
  pupils: TargetAndTransition;
  ears: TargetAndTransition;
}

export const catStateConfigs: Record<CatState, CatStateConfig> = {
  resting: {
    ariaLabel: "Cat companion is resting — no active session",
    body: { rotate: -5, scaleY: 0.85 },
    tail: { rotate: 30 },
    pupils: { scaleY: 0.2 },
    ears: { opacity: 0.7 },
  },
  alert: {
    ariaLabel: "Cat companion is alert — session in progress",
    body: { rotate: 0, scaleY: 1 },
    tail: { rotate: 10 },
    pupils: { scaleY: 1 },
    ears: { opacity: 1 },
  },
  stretching: {
    ariaLabel: "Cat companion is stretching — time for a break",
    body: { rotate: 0, scaleX: 1.15, scaleY: 0.9 },
    tail: { rotate: -20 },
    pupils: { scaleY: 0.5 },
    ears: { opacity: 1 },
  },
  happy: {
    ariaLabel: "Cat companion is happy — task completed",
    body: { rotate: 0, scaleY: 1.05 },
    tail: { rotate: -40 },
    pupils: { scaleY: 0.3 },
    ears: { opacity: 1 },
  },
  concerned: {
    ariaLabel: "Cat companion is tilting head — here to help",
    body: { rotate: 8, scaleY: 1 },
    tail: { rotate: 15 },
    pupils: { scaleY: 1 },
    ears: { opacity: 1 },
  },
};
