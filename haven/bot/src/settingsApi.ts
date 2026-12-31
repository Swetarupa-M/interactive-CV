import { Router, json } from "express";
import { jwtVerify, type JWTVerifyGetKey } from "jose";
import { getUserByAadId, getInspirations, saveSettings } from "./db/userStore";
import type { HavenSettings } from "./types/haven";

interface SettingsApiConfig {
  appId: string;
  tenantId: string;
  tabOrigin: string;
  getKey: JWTVerifyGetKey;
}

const PRESETS = ["adhd", "autism", "anxiety", "custom", null];

function isTimezone(value: unknown): value is string {
  if (typeof value !== "string") return false;
  try {
    new Intl.DateTimeFormat("en-GB", { timeZone: value });
    return true;
  } catch {
    return false;
  }
}

export function parseSettings(body: unknown): HavenSettings | null {
  const b = (body ?? {}) as Record<string, unknown>;
  const flags = [b.questMode, b.somaticCheckin, b.quotesEnabled, b.plainWords];
  const valid =
    PRESETS.includes(b.preset as string | null) &&
    typeof b.checkInTime === "string" &&
    /^([01]\d|2[0-3]):[0-5]\d$/.test(b.checkInTime) &&
    Number.isInteger(b.defaultSessionMinutes) &&
    (b.defaultSessionMinutes as number) >= 5 &&
    (b.defaultSessionMinutes as number) <= 180 &&
    isTimezone(b.timezone) &&
    flags.every((f) => typeof f === "boolean") &&
    Array.isArray(b.inspirations) &&
    b.inspirations.length <= 20 &&
    b.inspirations.every((i) => typeof i === "string" && i.trim() !== "" && i.length <= 80);
  return valid ? (b as unknown as HavenSettings) : null;
}

export function createSettingsRouter(config: SettingsApiConfig): Router {
  const { appId, tenantId, tabOrigin, getKey } = config;
  const router = Router();

  router.use((req, res, next) => {
    res.set({
      "Access-Control-Allow-Origin": tabOrigin,
      "Access-Control-Allow-Headers": "Authorization, Content-Type",
      "Access-Control-Allow-Methods": "GET, PUT",
      Vary: "Origin",
    });
    if (req.method === "OPTIONS") res.sendStatus(204);
    else next();
  });

  router.use(async (req, res, next) => {
    try {
      const token = (req.headers.authorization ?? "").replace(/^Bearer /, "");
      const { payload } = await jwtVerify(token, getKey, {
        algorithms: ["RS256"],
        audience: [appId, `api://${new URL(tabOrigin).host}/${appId}`],
        issuer: [
          `https://login.microsoftonline.com/${tenantId}/v2.0`,
          `https://sts.windows.net/${tenantId}/`,
        ],
      });
      const scopes = String(payload.scp ?? "").split(" ");
      if (typeof payload.oid !== "string" || !scopes.includes("access_as_user")) throw new Error("wrong scope");
      res.locals.aadId = payload.oid;
    } catch {
      res.status(401).json({ error: "sign-in-needed" });
      return;
    }
    next();
  });

  router.use((_req, res, next) => {
    const user = getUserByAadId(res.locals.aadId);
    if (!user) {
      res.status(404).json({ error: "say-hello-first" });
      return;
    }
    res.locals.user = user;
    next();
  });

  router.get("/", (_req, res) => {
    const user = res.locals.user;
    if (!user.settings_saved) {
      res.json({ saved: false });
      return;
    }
    const settings: HavenSettings = {
      preset: user.nd_preset,
      checkInTime: user.check_in_time,
      defaultSessionMinutes: user.default_session_minutes,
      timezone: user.timezone,
      questMode: !!user.quest_mode,
      somaticCheckin: !!user.somatic_checkin,
      quotesEnabled: !!user.quotes_enabled,
      plainWords: !!user.plain_words,
      inspirations: getInspirations(user.teams_user_id),
    };
    res.json({ saved: true, settings });
  });

  router.put("/", json({ limit: "10kb" }), (req, res) => {
    const settings = parseSettings(req.body);
    if (!settings) {
      res.status(400).json({ error: "invalid-settings" });
      return;
    }
    saveSettings(res.locals.user.teams_user_id, settings);
    res.json({ saved: true });
  });

  return router;
}
