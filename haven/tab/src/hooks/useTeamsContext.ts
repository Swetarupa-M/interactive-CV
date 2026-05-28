import { useEffect, useState } from "react";
import * as microsoftTeams from "@microsoft/teams-js";
import type { ThemeMode } from "./useNDProfile";

interface TeamsContextResult {
  isTeams: boolean;
  userId: string | null;
  displayName: string | null;
  teamsTheme: ThemeMode;
}

function mapTeamsTheme(theme?: string): ThemeMode {
  if (theme === "dark") return "warmDark";
  if (theme === "contrast") return "minimal";
  return "cozy";
}

export function useTeamsContext(): TeamsContextResult {
  const [result, setResult] = useState<TeamsContextResult>({
    isTeams: false,
    userId: null,
    displayName: null,
    teamsTheme: "cozy",
  });

  useEffect(() => {
    microsoftTeams.app
      .initialize()
      .then(async () => {
        const ctx = await microsoftTeams.app.getContext();
        setResult({
          isTeams: true,
          userId: ctx.user?.id ?? null,
          displayName: ctx.user?.displayName ?? null,
          teamsTheme: mapTeamsTheme(ctx.app.theme),
        });

        microsoftTeams.app.registerOnThemeChangeHandler((theme) => {
          setResult((prev) => ({ ...prev, teamsTheme: mapTeamsTheme(theme) }));
        });
      })
      .catch(() => {
        // Running outside Teams (e.g. browser dev)
      });
  }, []);

  return result;
}
