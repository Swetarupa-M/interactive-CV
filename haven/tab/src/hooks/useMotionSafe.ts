import { useEffect, useState } from "react";
import { useNDProfile } from "./useNDProfile";

export function useMotionSafe(): boolean {
  const { profile } = useNDProfile();
  const [osReduceMotion, setOsReduceMotion] = useState(() =>
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const handler = (e: MediaQueryListEvent) => setOsReduceMotion(e.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);

  // OS preference wins unless user explicitly overrides to allow motion
  if (osReduceMotion && !profile.motionOverride) return false;
  return !profile.reduceMotion;
}
