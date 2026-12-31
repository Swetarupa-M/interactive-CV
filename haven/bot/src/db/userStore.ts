import { ConversationReference } from "botbuilder";
import { getDb } from "./database";
import type { HavenUser, HavenSettings, HavenSession, DoomPileItem, Affirmation, AffirmationCategory } from "../types/haven";

export function upsertUser(userId: string, displayName: string, aadId?: string): HavenUser {
  const db = getDb();
  db.prepare(`
    INSERT INTO users (teams_user_id, display_name, aad_object_id)
    VALUES (?, ?, ?)
    ON CONFLICT(teams_user_id) DO UPDATE SET display_name = excluded.display_name,
      aad_object_id = COALESCE(excluded.aad_object_id, aad_object_id)
  `).run(userId, displayName, aadId ?? null);
  return getUser(userId)!;
}

export function getUser(userId: string): HavenUser | null {
  return getDb()
    .prepare("SELECT * FROM users WHERE teams_user_id = ?")
    .get(userId) as HavenUser | null;
}

export function saveConversationReference(
  userId: string,
  ref: Partial<ConversationReference>
): void {
  getDb()
    .prepare("UPDATE users SET conversation_reference = ? WHERE teams_user_id = ?")
    .run(JSON.stringify(ref), userId);
}

export function getAllConversationReferences(): Array<{
  userId: string;
  ref: Partial<ConversationReference>;
  checkInTime: string;
  timezone: string;
  plainWords: boolean;
}> {
  const rows = getDb()
    .prepare(
      "SELECT teams_user_id, conversation_reference, check_in_time, timezone, plain_words FROM users WHERE conversation_reference IS NOT NULL"
    )
    .all() as Array<{
    teams_user_id: string;
    conversation_reference: string;
    check_in_time: string;
    timezone: string;
    plain_words: number;
  }>;

  return rows.map((r) => ({
    userId: r.teams_user_id,
    ref: JSON.parse(r.conversation_reference),
    checkInTime: r.check_in_time,
    timezone: r.timezone,
    plainWords: !!r.plain_words,
  }));
}

export function startSession(userId: string, taskLabel: string, rewardPlanned?: string): number {
  const result = getDb()
    .prepare(
      "INSERT INTO sessions (teams_user_id, task_label, started_at, reward_planned) VALUES (?, ?, datetime('now'), ?)"
    )
    .run(userId, taskLabel, rewardPlanned ?? null);
  return result.lastInsertRowid as number;
}

export function closeSession(
  sessionId: number,
  feelResponse: string,
  carryForward?: string
): void {
  getDb()
    .prepare(
      "UPDATE sessions SET ended_at = datetime('now'), feel_response = ?, carry_forward = ? WHERE id = ?"
    )
    .run(feelResponse, carryForward ?? null, sessionId);
}

export function getOpenSession(userId: string): HavenSession | null {
  return getDb()
    .prepare(
      "SELECT * FROM sessions WHERE teams_user_id = ? AND ended_at IS NULL ORDER BY started_at DESC LIMIT 1"
    )
    .get(userId) as HavenSession | null;
}

export function getRecentSessions(userId: string, limit = 10): HavenSession[] {
  return getDb()
    .prepare(
      "SELECT * FROM sessions WHERE teams_user_id = ? ORDER BY started_at DESC LIMIT ?"
    )
    .all(userId, limit) as HavenSession[];
}

export function saveDoomPileItems(userId: string, labels: string[]): void {
  const insert = getDb().prepare(
    "INSERT INTO doom_pile_items (teams_user_id, label) VALUES (?, ?)"
  );
  const insertMany = getDb().transaction((items: string[]) => {
    for (const label of items) insert.run(userId, label.trim());
  });
  insertMany(labels);
}

export function getNextPileItem(userId: string): DoomPileItem | null {
  return getDb()
    .prepare(
      "SELECT * FROM doom_pile_items WHERE teams_user_id = ? AND done = 0 AND skipped = 0 ORDER BY id ASC LIMIT 1"
    )
    .get(userId) as DoomPileItem | null;
}

export function skipPileItem(itemId: number): void {
  getDb().prepare("UPDATE doom_pile_items SET skipped = 1 WHERE id = ?").run(itemId);
}

export function completePileItem(itemId: number): void {
  getDb().prepare("UPDATE doom_pile_items SET done = 1 WHERE id = ?").run(itemId);
}

export function getAffirmation(
  userId: string,
  category: AffirmationCategory
): Affirmation | null {
  const db = getDb();
  // About half the time, favour someone the user has named as an inspiration.
  const favourites = Math.random() < 0.5 ? getInspirations(userId).filter((f) => f.length >= 3) : [];
  const isFavourite = favourites.map(() => "instr(lower(attribution), lower(?)) > 0").join(" OR ") || "0";
  const row = db
    .prepare(`
      SELECT * FROM affirmations
      WHERE (teams_user_id = ? OR teams_user_id IS NULL)
      AND category = ?
      ORDER BY COALESCE(${isFavourite}, 0) DESC, times_shown ASC, RANDOM()
      LIMIT 1
    `)
    .get(userId, category, ...favourites) as Affirmation | null;

  if (row) {
    db.prepare("UPDATE affirmations SET times_shown = times_shown + 1 WHERE id = ?").run(row.id);
  }
  return row;
}

export function getUserByAadId(aadId: string): HavenUser | undefined {
  return getDb().prepare("SELECT * FROM users WHERE aad_object_id = ?").get(aadId) as HavenUser | undefined;
}

export function getInspirations(userId: string): string[] {
  const rows = getDb()
    .prepare("SELECT value FROM inspirations WHERE teams_user_id = ? ORDER BY id")
    .all(userId) as Array<{ value: string }>;
  return rows.map((r) => r.value);
}

export function saveSettings(userId: string, s: HavenSettings): void {
  const db = getDb();
  db.transaction(() => {
    db.prepare(`
      UPDATE users SET nd_preset = ?, check_in_time = ?, default_session_minutes = ?, timezone = ?,
        quest_mode = ?, somatic_checkin = ?, quotes_enabled = ?, plain_words = ?, settings_saved = 1
      WHERE teams_user_id = ?
    `).run(
      s.preset, s.checkInTime, s.defaultSessionMinutes, s.timezone,
      +s.questMode, +s.somaticCheckin, +s.quotesEnabled, +s.plainWords, userId
    );
    db.prepare("DELETE FROM inspirations WHERE teams_user_id = ?").run(userId);
    const insert = db.prepare("INSERT INTO inspirations (teams_user_id, type, value) VALUES (?, 'other', ?)");
    for (const value of s.inspirations) insert.run(userId, value.trim());
  })();
}
