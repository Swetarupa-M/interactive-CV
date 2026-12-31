import { useEffect } from "react";
import { CatCompanion } from "./components/CatCompanion/CatCompanion";
import { FocusTimer } from "./components/FocusTimer/FocusTimer";
import { CustomisationPanel } from "./components/CustomisationPanel/CustomisationPanel";
import { useTeamsContext } from "./hooks/useTeamsContext";
import { useNDProfile } from "./hooks/useNDProfile";
import { useBotSettings } from "./hooks/useBotSettings";
import { useSessionStore } from "./store/sessionStore";
import { applyTheme, cozyTheme, minimalTheme, warmDarkTheme } from "./theme/tokens";
import type { CatState } from "./components/CatCompanion/catStates";
import styles from "./App.module.css";

const THEME_MAP = {
  cozy: cozyTheme,
  minimal: minimalTheme,
  warmDark: warmDarkTheme,
};

function resolveCatState(isActive: boolean, isStuck: boolean): CatState {
  if (isStuck) return "concerned";
  if (isActive) return "alert";
  return "resting";
}

export default function App() {
  const { isTeams, teamsTheme } = useTeamsContext();
  const { profile } = useNDProfile();
  const { isActive, taskLabel, durationMinutes, endSession } = useSessionStore();

  const syncStatus = useBotSettings(isTeams);

  const effectiveTheme = profile.themeChosen ? profile.theme : teamsTheme;
  useEffect(() => {
    applyTheme(THEME_MAP[effectiveTheme]);
  }, [effectiveTheme]);

  const catState = resolveCatState(isActive, false);

  return (
    <div className={styles.layout}>
      <header className={styles.header}>
        <span className={styles.logo}>Haven</span>
        <CatCompanion state={catState} />
      </header>

      <main className={styles.main}>
        {isActive ? (
          <div className={styles.sessionView}>
            <FocusTimer
              durationMinutes={durationMinutes}
              taskLabel={taskLabel}
              onEnd={endSession}
            />
            <p className={styles.hint}>
              I'm quietly here. Type <code>/done</code> in chat when you're ready to close.
            </p>
          </div>
        ) : (
          <div className={styles.idleView}>
            <h1 className={styles.welcomeText}>
              Ready when you are.
            </h1>
            <p className={styles.subtitle}>
              Type <code>/start</code> in the Haven chat to begin a gentle session.
            </p>
          </div>
        )}
      </main>

      <footer className={styles.footer}>
        <CustomisationPanel syncStatus={syncStatus} activeTheme={effectiveTheme} />
      </footer>
    </div>
  );
}
