import { useState, useEffect, useRef, useCallback } from "react";

interface TimerState {
  totalSeconds: number;
  elapsed: number;
  isRunning: boolean;
  progress: number;
  minutesLeft: number;
  secondsLeft: number;
}

export function useTimer(durationMinutes: number) {
  const totalSeconds = durationMinutes * 60;
  const [elapsed, setElapsed] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (isRunning) {
      intervalRef.current = setInterval(() => {
        setElapsed((e) => {
          if (e >= totalSeconds) {
            setIsRunning(false);
            return e;
          }
          return e + 1;
        });
      }, 1000);
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isRunning, totalSeconds]);

  const remaining = Math.max(0, totalSeconds - elapsed);
  const progress = totalSeconds > 0 ? elapsed / totalSeconds : 0;

  const start = useCallback(() => {
    setElapsed(0);
    setIsRunning(true);
  }, []);

  const pause = useCallback(() => setIsRunning(false), []);
  const resume = useCallback(() => setIsRunning(true), []);
  const reset = useCallback(() => {
    setIsRunning(false);
    setElapsed(0);
  }, []);

  const state: TimerState = {
    totalSeconds,
    elapsed,
    isRunning,
    progress,
    minutesLeft: Math.floor(remaining / 60),
    secondsLeft: remaining % 60,
  };

  return { ...state, start, pause, resume, reset };
}
