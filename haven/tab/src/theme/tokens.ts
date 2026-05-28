export interface HavenThemeTokens {
  bg: string;
  bgSurface: string;
  bgElevated: string;
  text: string;
  textSubtle: string;
  accent: string;
  accentSoft: string;
  border: string;
  success: string;
  catBg: string;
}

export const cozyTheme: HavenThemeTokens = {
  bg: "#f5f0e8",
  bgSurface: "#ede7d8",
  bgElevated: "#ffffff",
  text: "#2a2318",
  textSubtle: "#6b6050",
  accent: "#6b7b45",
  accentSoft: "#c8d9a0",
  border: "#d4c9b0",
  success: "#5a7a35",
  catBg: "#e8f0d0",
};

export const minimalTheme: HavenThemeTokens = {
  bg: "#f8f8f8",
  bgSurface: "#efefef",
  bgElevated: "#ffffff",
  text: "#1a1a1a",
  textSubtle: "#555555",
  accent: "#2c5282",
  accentSoft: "#bee3f8",
  border: "#cccccc",
  success: "#276749",
  catBg: "#e6f4f1",
};

export const warmDarkTheme: HavenThemeTokens = {
  bg: "#1e1510",
  bgSurface: "#2a1f1a",
  bgElevated: "#3a2d25",
  text: "#e8d8c4",
  textSubtle: "#a08878",
  accent: "#c8a882",
  accentSoft: "#5c3d2e",
  border: "#4a3828",
  success: "#7da87b",
  catBg: "#2e2018",
};

export function applyTheme(tokens: HavenThemeTokens): void {
  const root = document.documentElement;
  root.style.setProperty("--haven-bg", tokens.bg);
  root.style.setProperty("--haven-bg-surface", tokens.bgSurface);
  root.style.setProperty("--haven-bg-elevated", tokens.bgElevated);
  root.style.setProperty("--haven-text", tokens.text);
  root.style.setProperty("--haven-text-subtle", tokens.textSubtle);
  root.style.setProperty("--haven-accent", tokens.accent);
  root.style.setProperty("--haven-accent-soft", tokens.accentSoft);
  root.style.setProperty("--haven-border", tokens.border);
  root.style.setProperty("--haven-success", tokens.success);
  root.style.setProperty("--haven-cat-bg", tokens.catBg);
}
