import { useEffect, useRef, useState } from "react";
import { authentication } from "@microsoft/teams-js";
import { useNDProfile, type NDProfile } from "./useNDProfile";

export type SyncStatus = "device-only" | "loading" | "saving" | "saved" | "say-hello" | "error";

const SETTINGS_URL = `${import.meta.env.VITE_BOT_URL ?? ""}/api/settings`;

function toSettings(p: NDProfile) {
  return {
    preset: p.preset,
    checkInTime: p.checkInTime,
    defaultSessionMinutes: p.defaultSessionMinutes,
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    questMode: p.questMode,
    somaticCheckin: p.somaticCheckin,
    quotesEnabled: p.quotesEnabled,
    plainWords: p.plainWords,
    inspirations: p.inspirations,
  };
}

async function request(init: RequestInit = {}): Promise<Response> {
  const token = await authentication.getAuthToken();
  return fetch(SETTINGS_URL, {
    ...init,
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
  });
}

export function useBotSettings(isTeams: boolean): SyncStatus {
  const { profile, updateProfile } = useNDProfile();
  const [status, setStatus] = useState<SyncStatus>("device-only");
  const [loaded, setLoaded] = useState(false);
  const lastSynced = useRef("");
  const current = JSON.stringify(toSettings(profile));
  const latest = useRef(current);
  latest.current = current;

  useEffect(() => {
    if (!isTeams) return;
    let cancelled = false;
    const before = latest.current;
    setStatus("loading");
    request()
      .then(async (res) => {
        if (cancelled) return;
        if (res.status === 404) return setStatus("say-hello");
        if (!res.ok) throw new Error(String(res.status));
        const body = await res.json();
        if (cancelled) return;
        // Changes made while loading are newer than the bot's copy, so they win.
        if (body.saved && latest.current === before) {
          const { timezone: _timezone, ...settings } = body.settings;
          lastSynced.current = JSON.stringify(toSettings({ ...useNDProfile.getState().profile, ...settings }));
          updateProfile(settings);
          setStatus("saved");
        }
        setLoaded(true);
      })
      .catch(() => !cancelled && setStatus("error"));
    return () => {
      cancelled = true;
    };
  }, [isTeams, updateProfile]);

  useEffect(() => {
    if (!loaded || current === lastSynced.current) return;
    let cancelled = false;
    setStatus("saving");
    const timer = setTimeout(() => {
      request({ method: "PUT", body: current })
        .then((res) => {
          if (!res.ok) throw new Error(String(res.status));
          lastSynced.current = current;
          if (!cancelled) setStatus("saved");
        })
        .catch(() => !cancelled && setStatus("error"));
    }, 300);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [current, loaded]);

  return status;
}
