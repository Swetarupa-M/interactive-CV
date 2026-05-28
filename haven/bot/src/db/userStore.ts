import { ConversationReference } from "botbuilder";
import { getDb } from "./database";
import type { HavenUser, HavenSession, DoomPileItem, Affirmation, AffirmationCategory } from "../types/haven";

export function upsertUser(userId: string, displayName: string): HavenUser {
  const db = getDb();
  db.prepare(`
    INSERT INTO users (teams_user_id, display_name)
    VALUES (?, ?)
    ON CONFLICT(teams_user_id) DO UPDATE SET display_name = excluded.display_name
  `).run(userId, displayName);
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
}> {
  const rows = getDb()
    .prepare(
      "SELECT teams_user_id, conversation_reference, check_in_time, timezone FROM users WHERE conversation_reference IS NOT NULL"
    )
    .all() as Array<{
    teams_user_id: string;
    conversation_reference: string;
    check_in_time: string;
    timezone: string;
  }>;

  return rows.map((r) => ({
    userId: r.teams_user_id,
    ref: JSON.parse(r.conversation_reference),
    checkInTime: r.check_in_time,
    timezone: r.timezone,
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
  const row = db
    .prepare(`
      SELECT * FROM affirmations
      WHERE (teams_user_id = ? OR teams_user_id IS NULL)
      AND category = ?
      ORDER BY times_shown ASC, RANDOM()
      LIMIT 1
    `)
    .get(userId, category) as Affirmation | null;

  if (row) {
    db.prepare("UPDATE affirmations SET times_shown = times_shown + 1 WHERE id = ?").run(row.id);
  }
  return row;
}

export function updateUserSetting(
  userId: string,
  field: keyof Pick<
    HavenUser,
    "check_in_time" | "nd_preset" | "default_session_minutes" | "timezone"
  >,
  value: string | number
): void {
  getDb()
    .prepare(`UPDATE users SET ${field} = ? WHERE teams_user_id = ?`)
    .run(value, userId);
}
