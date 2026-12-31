import { motion } from "framer-motion";
import { useMotionSafe } from "../../hooks/useMotionSafe";
import type { CatState } from "./catStates";
import { catStateConfigs } from "./catStates";
import styles from "./CatCompanion.module.css";

interface CatCompanionProps {
  state: CatState;
}

export function CatCompanion({ state }: CatCompanionProps) {
  const prefersReducedMotion = !useMotionSafe();
  const config = catStateConfigs[state];

  const transition = prefersReducedMotion
    ? { duration: 0 }
    : { type: "spring" as const, stiffness: 120, damping: 18 };

  return (
    <div className={styles.wrapper} aria-label={config.ariaLabel} role="img">
      <svg
        viewBox="0 0 80 90"
        width="80"
        height="90"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        overflow="visible"
      >
        {/* Body */}
        <motion.g
          animate={config.body}
          transition={transition}
          style={{ transformOrigin: "40px 65px" }}
        >
          <ellipse cx="40" cy="65" rx="26" ry="22" fill="var(--haven-text)" />

          {/* Head */}
          <ellipse cx="40" cy="36" rx="22" ry="20" fill="var(--haven-text)" />

          {/* Ears */}
          <motion.g animate={config.ears} transition={transition}>
            <polygon points="20,22 14,8 28,18" fill="var(--haven-text)" />
            <polygon points="60,22 66,8 52,18" fill="var(--haven-text)" />
          </motion.g>

          {/* Eye whites */}
          <ellipse cx="32" cy="36" rx="5" ry="5" fill="var(--haven-bg-elevated)" />
          <ellipse cx="48" cy="36" rx="5" ry="5" fill="var(--haven-bg-elevated)" />

          {/* Pupils */}
          <motion.g
            animate={config.pupils}
            transition={transition}
            style={{ transformOrigin: "40px 36px" }}
          >
            <ellipse cx="32" cy="36" rx="3" ry="4" fill="var(--haven-text)" />
            <ellipse cx="48" cy="36" rx="3" ry="4" fill="var(--haven-text)" />
          </motion.g>

          {/* Whiskers */}
          <line x1="18" y1="42" x2="34" y2="40" stroke="var(--haven-bg-elevated)" strokeWidth="1.2" />
          <line x1="18" y1="46" x2="34" y2="44" stroke="var(--haven-bg-elevated)" strokeWidth="1.2" />
          <line x1="46" y1="40" x2="62" y2="42" stroke="var(--haven-bg-elevated)" strokeWidth="1.2" />
          <line x1="46" y1="44" x2="62" y2="46" stroke="var(--haven-bg-elevated)" strokeWidth="1.2" />
        </motion.g>

        {/* Tail — separate from body group so it rotates from its base */}
        <motion.path
          d="M 66 78 Q 80 70 78 58"
          stroke="var(--haven-text)"
          strokeWidth="5"
          strokeLinecap="round"
          fill="none"
          animate={config.tail}
          style={{ transformOrigin: "66px 78px" }}
          transition={transition}
        />
      </svg>

      <span className={styles.srOnly}>{config.ariaLabel}</span>
    </div>
  );
}
