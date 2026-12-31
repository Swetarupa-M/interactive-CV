import { useMotionSafe } from "../../hooks/useMotionSafe";
import { useTimer } from "./useTimer";
import styles from "./FocusTimer.module.css";

interface FocusTimerProps {
  durationMinutes: number;
  taskLabel: string;
  onComplete?: () => void;
  onEnd?: () => void;
}

const RADIUS = 54;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export function FocusTimer({ durationMinutes, taskLabel, onEnd }: FocusTimerProps) {
  const prefersReducedMotion = !useMotionSafe();
  const { progress, minutesLeft, secondsLeft, isRunning, start, pause, resume, reset } =
    useTimer(durationMinutes);

  const dashOffset = CIRCUMFERENCE * (1 - progress);

  return (
    <div className={styles.wrapper}>
      <div className={styles.timerRing} role="timer" aria-label={`Focus timer: ${minutesLeft} minutes and ${secondsLeft} seconds remaining`}>
        <svg viewBox="0 0 120 120" width="160" height="160" aria-hidden="true">
          {/* Background ring */}
          <circle
            cx="60"
            cy="60"
            r={RADIUS}
            fill="none"
            stroke="var(--haven-border)"
            strokeWidth="6"
          />
          {/* Progress ring */}
          <circle
            cx="60"
            cy="60"
            r={RADIUS}
            fill="none"
            stroke="var(--haven-accent)"
            strokeWidth="6"
            strokeLinecap="round"
            strokeDasharray={CIRCUMFERENCE}
            strokeDashoffset={prefersReducedMotion ? dashOffset : dashOffset}
            style={{
              transform: "rotate(-90deg)",
              transformOrigin: "60px 60px",
              transition: prefersReducedMotion ? "none" : "stroke-dashoffset 1s linear",
            }}
          />
          {/* Centre time display (no countdown digits — just peaceful numbers) */}
          <text
            x="60"
            y="58"
            textAnchor="middle"
            dominantBaseline="middle"
            fill="var(--haven-text)"
            fontSize="18"
            fontWeight="500"
            fontFamily="system-ui, sans-serif"
          >
            {durationMinutes > 0
              ? `${minutesLeft}:${String(secondsLeft).padStart(2, "0")}`
              : "∞"}
          </text>
          <text
            x="60"
            y="76"
            textAnchor="middle"
            fill="var(--haven-text-subtle)"
            fontSize="9"
            fontFamily="system-ui, sans-serif"
          >
            {isRunning ? "flowing" : "paused"}
          </text>
        </svg>
      </div>

      <p className={styles.taskLabel}>{taskLabel}</p>

      <div className={styles.controls}>
        {!isRunning && progress === 0 && (
          <button className={styles.btnPrimary} onClick={start}>
            Settle in
          </button>
        )}
        {isRunning && (
          <button className={styles.btnSecondary} onClick={pause}>
            Need a moment
          </button>
        )}
        {!isRunning && progress > 0 && (
          <>
            <button className={styles.btnSecondary} onClick={resume}>
              Continue
            </button>
            <button className={styles.btnGhost} onClick={reset}>
              Start over
            </button>
          </>
        )}
        <button className={styles.btnEnd} onClick={onEnd}>
          I'm done for now
        </button>
      </div>
    </div>
  );
}
