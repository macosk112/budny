import { query } from "./db";
import type { UiPreferences, UserProfile } from "./types";

export const INTERIM_USERNAME = "ผู้ใช้ทดสอบ";

const DEFAULT_UI_PREFS: UiPreferences = {
  use_web_images: true,
  category_order: [],
  merchant_order: {},
  simulate_birthday_month: false,
};

/**
 * Interim single-user resolver:
 * Always resolves the sole test account `ผู้ใช้ทดสอบ` without login/authorization.
 */
export async function getCurrentUser(): Promise<UserProfile> {
  const rows = await query<{
    id: number;
    username: string;
    display_name: string | null;
    birth_month: number | null;
    ui_preferences: Partial<UiPreferences> | null;
  }>(
    `SELECT id, username, display_name, birth_month, ui_preferences
     FROM budny.users
     WHERE username = $1
     LIMIT 1`,
    [INTERIM_USERNAME]
  );

  if (rows.length === 0) {
    throw new Error(`Interim user '${INTERIM_USERNAME}' not found in budny.users`);
  }

  const row = rows[0];
  return {
    id: row.id,
    username: row.username,
    display_name: row.display_name,
    birth_month: row.birth_month,
    ui_preferences: {
      ...DEFAULT_UI_PREFS,
      ...(row.ui_preferences ?? {}),
    },
  };
}
