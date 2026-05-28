import { useState } from "react";
import { useNDProfile, type NDPreset, type ThemeMode } from "../../hooks/useNDProfile";
import styles from "./CustomisationPanel.module.css";

const PRESETS: Array<{ id: NDPreset; label: string; emoji: string; description: string }> = [
  { id: "adhd", label: "ADHD", emoji: "⚡", description: "Flexible timers, quest mode, energetic tone" },
  { id: "autism", label: "Autism", emoji: "🌿", description: "Predictable patterns, reduced motion, neutral tone" },
  { id: "anxiety", label: "Anxiety / RSD", emoji: "💙", description: "Short sessions, gentle language, somatic check-ins" },
  { id: "custom", label: "Custom", emoji: "🎛️", description: "You decide everything" },
];

const THEMES: Array<{ id: ThemeMode; label: string; description: string }> = [
  { id: "cozy", label: "Cozy", description: "Olive greens, warm cream" },
  { id: "minimal", label: "Minimal", description: "Clean, high contrast" },
  { id: "warmDark", label: "Warm Dark", description: "Dark academia tones" },
];

export function CustomisationPanel() {
  const { profile, setPreset, updateProfile } = useNDProfile();
  const [open, setOpen] = useState(false);
  const [inspInput, setInspInput] = useState("");

  const addInspiration = () => {
    const trimmed = inspInput.trim();
    if (!trimmed) return;
    updateProfile({ inspirations: [...(profile.inspirations ?? []), trimmed] });
    setInspInput("");
  };

  const removeInspiration = (idx: number) => {
    const updated = [...(profile.inspirations ?? [])];
    updated.splice(idx, 1);
    updateProfile({ inspirations: updated });
  };

  return (
    <div className={styles.container}>
      <button
        className={styles.toggleBtn}
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-controls="customisation-panel"
      >
        {open ? "▲ Close settings" : "⚙ Customise Haven"}
      </button>

      {open && (
        <div id="customisation-panel" className={styles.panel} role="region" aria-label="Haven customisation settings">
          {/* ND Presets */}
          <section className={styles.section}>
            <h3 className={styles.sectionTitle}>Your profile</h3>
            <div className={styles.chipGrid}>
              {PRESETS.map((p) => (
                <button
                  key={p.id}
                  className={`${styles.chip} ${profile.preset === p.id ? styles.chipActive : ""}`}
                  onClick={() => setPreset(p.id)}
                  title={p.description}
                  aria-pressed={profile.preset === p.id}
                >
                  {p.emoji} {p.label}
                </button>
              ))}
            </div>
          </section>

          {/* Theme */}
          <section className={styles.section}>
            <h3 className={styles.sectionTitle}>Visual theme</h3>
            <div className={styles.chipGrid}>
              {THEMES.map((t) => (
                <button
                  key={t.id}
                  className={`${styles.chip} ${profile.theme === t.id ? styles.chipActive : ""}`}
                  onClick={() => updateProfile({ theme: t.id })}
                  title={t.description}
                  aria-pressed={profile.theme === t.id}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </section>

          {/* Toggles */}
          <section className={styles.section}>
            <h3 className={styles.sectionTitle}>Preferences</h3>
            <div className={styles.toggleList}>
              <label className={styles.toggleRow}>
                <span>Reduce motion</span>
                <input
                  type="checkbox"
                  checked={profile.reduceMotion}
                  onChange={(e) => updateProfile({ reduceMotion: e.target.checked, motionOverride: true })}
                />
              </label>
              <label className={styles.toggleRow}>
                <span>Quest mode 🗺️</span>
                <input
                  type="checkbox"
                  checked={profile.questMode}
                  onChange={(e) => updateProfile({ questMode: e.target.checked })}
                />
              </label>
              <label className={styles.toggleRow}>
                <span>Somatic check-ins</span>
                <input
                  type="checkbox"
                  checked={profile.somaticCheckin}
                  onChange={(e) => updateProfile({ somaticCheckin: e.target.checked })}
                />
              </label>
              <label className={styles.toggleRow}>
                <span>Quotes & affirmations</span>
                <input
                  type="checkbox"
                  checked={profile.quotesEnabled}
                  onChange={(e) => updateProfile({ quotesEnabled: e.target.checked })}
                />
              </label>
            </div>
          </section>

          {/* Session length */}
          <section className={styles.section}>
            <h3 className={styles.sectionTitle}>Default session</h3>
            <div className={styles.chipGrid}>
              {[15, 25, 45].map((mins) => (
                <button
                  key={mins}
                  className={`${styles.chip} ${profile.defaultSessionMinutes === mins ? styles.chipActive : ""}`}
                  onClick={() => updateProfile({ defaultSessionMinutes: mins })}
                  aria-pressed={profile.defaultSessionMinutes === mins}
                >
                  {mins} min
                </button>
              ))}
            </div>
          </section>

          {/* Inspiration Universe */}
          <section className={styles.section}>
            <h3 className={styles.sectionTitle}>Your universe ✨</h3>
            <p className={styles.hint}>
              Films, shows, artists, games — Haven will use these to personalise your quotes and prompts.
            </p>
            <div className={styles.inspirationInput}>
              <input
                type="text"
                value={inspInput}
                onChange={(e) => setInspInput(e.target.value)}
                placeholder="e.g. Studio Ghibli, Mitski, Stardew Valley..."
                onKeyDown={(e) => e.key === "Enter" && addInspiration()}
                className={styles.textInput}
                aria-label="Add inspiration"
              />
              <button className={styles.addBtn} onClick={addInspiration}>
                Add
              </button>
            </div>
            <div className={styles.inspirationTags}>
              {(profile.inspirations ?? []).map((insp, idx) => (
                <span key={idx} className={styles.tag}>
                  {insp}
                  <button
                    className={styles.tagRemove}
                    onClick={() => removeInspiration(idx)}
                    aria-label={`Remove ${insp}`}
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
