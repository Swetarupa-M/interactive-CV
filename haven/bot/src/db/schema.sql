CREATE TABLE IF NOT EXISTS users (
  teams_user_id TEXT PRIMARY KEY,
  display_name TEXT NOT NULL DEFAULT '',
  check_in_time TEXT NOT NULL DEFAULT '09:00',
  nd_preset TEXT,
  default_session_minutes INTEGER NOT NULL DEFAULT 25,
  timezone TEXT NOT NULL DEFAULT 'Europe/London',
  conversation_reference TEXT,
  quest_mode INTEGER NOT NULL DEFAULT 0,
  somatic_checkin INTEGER NOT NULL DEFAULT 0,
  quotes_enabled INTEGER NOT NULL DEFAULT 1,
  plain_words INTEGER NOT NULL DEFAULT 0,
  settings_saved INTEGER NOT NULL DEFAULT 0,
  aad_object_id TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS sessions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  teams_user_id TEXT NOT NULL,
  task_label TEXT NOT NULL,
  started_at TEXT NOT NULL,
  ended_at TEXT,
  feel_response TEXT,
  carry_forward TEXT,
  debrief_json TEXT,
  reward_planned TEXT,
  somatic_state TEXT,
  FOREIGN KEY (teams_user_id) REFERENCES users(teams_user_id)
);

CREATE TABLE IF NOT EXISTS doom_pile_items (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  teams_user_id TEXT NOT NULL,
  label TEXT NOT NULL,
  first_action TEXT,
  skipped INTEGER NOT NULL DEFAULT 0,
  done INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (teams_user_id) REFERENCES users(teams_user_id)
);

CREATE TABLE IF NOT EXISTS user_feedback (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  teams_user_id TEXT NOT NULL,
  message_context TEXT,
  feedback_text TEXT,
  thumbs_up INTEGER,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (teams_user_id) REFERENCES users(teams_user_id)
);

CREATE TABLE IF NOT EXISTS adaptations (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  teams_user_id TEXT NOT NULL,
  adaptation_type TEXT NOT NULL,
  suggested_value TEXT NOT NULL,
  accepted INTEGER,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (teams_user_id) REFERENCES users(teams_user_id)
);

CREATE TABLE IF NOT EXISTS affirmations (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  teams_user_id TEXT,
  category TEXT NOT NULL,
  text TEXT NOT NULL,
  attribution TEXT,
  times_shown INTEGER NOT NULL DEFAULT 0,
  rating INTEGER,
  FOREIGN KEY (teams_user_id) REFERENCES users(teams_user_id)
);

CREATE TABLE IF NOT EXISTS inspirations (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  teams_user_id TEXT NOT NULL,
  type TEXT NOT NULL,
  value TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (teams_user_id) REFERENCES users(teams_user_id)
);
