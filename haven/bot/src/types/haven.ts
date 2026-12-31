export type NDPreset = "adhd" | "autism" | "anxiety" | "custom" | null;
export type SessionFeel = "good" | "okay" | "hard" | "unknown";
export type CatState = "resting" | "alert" | "stretching" | "happy" | "concerned";
export type ThemeMode = "cozy" | "minimal" | "warmDark";

export interface HavenUser {
  teams_user_id: string;
  display_name: string;
  check_in_time: string;
  nd_preset: NDPreset;
  default_session_minutes: number;
  timezone: string;
  conversation_reference: string | null;
  quotes_enabled: number;
  quest_mode: number;
  somatic_checkin: number;
  plain_words: number;
  settings_saved: number;
  aad_object_id: string | null;
  created_at: string;
}

export interface HavenSettings {
  preset: NDPreset;
  checkInTime: string;
  defaultSessionMinutes: number;
  timezone: string;
  questMode: boolean;
  somaticCheckin: boolean;
  quotesEnabled: boolean;
  plainWords: boolean;
  inspirations: string[];
}

export interface HavenSession {
  id: number;
  teams_user_id: string;
  task_label: string;
  started_at: string;
  ended_at: string | null;
  feel_response: SessionFeel | null;
  carry_forward: string | null;
  debrief_json: string | null;
  reward_planned: string | null;
  somatic_state: string | null;
}

export interface DoomPileItem {
  id: number;
  teams_user_id: string;
  label: string;
  first_action: string | null;
  skipped: number;
  done: number;
  created_at: string;
}

export interface UserFeedback {
  id: number;
  teams_user_id: string;
  message_context: string;
  feedback_text: string;
  thumbs_up: number | null;
  created_at: string;
}

export interface Affirmation {
  id: number;
  teams_user_id: string | null;
  category: AffirmationCategory;
  text: string;
  attribution: string | null;
  times_shown: number;
  rating: number | null;
}

export type AffirmationCategory =
  | "overwhelm"
  | "rest"
  | "small-wins"
  | "neurodivergent-affirming"
  | "gentle-start"
  | "personal";

export interface Inspiration {
  id: number;
  teams_user_id: string;
  type: "film" | "show" | "artist" | "song" | "book" | "game" | "other";
  value: string;
  created_at: string;
}
