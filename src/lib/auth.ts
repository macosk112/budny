import { createHash } from "crypto";
import { query } from "./db";
import type { UiPreferences, UserProfile } from "./types";

export const INTERIM_USERNAME = "ผู้ใช้ทดสอบ";

const DEFAULT_UI_PREFS: UiPreferences = {
  use_web_images: true,
  category_order: [],
  merchant_order: {},
  simulate_birthday_month: false,
};

export class UnauthorizedUserError extends Error {
  constructor(message = "Invalid or inactive access token") {
    super(message);
    this.name = "UnauthorizedUserError";
  }
}

export function hashAccessToken(token: string): string {
  return `link_sha256:${createHash("sha256").update(token).digest("hex")}`;
}

export function extractAccessToken(req?: Request): string | null {
  const raw = req?.headers.get("x-budny-token")?.trim();
  return raw ? raw : null;
}

export function getUserSqlFilter(
  req: Request | undefined,
  paramIndex: number,
  alias = "u"
): { whereClause: string; paramValue: string; isTokenAuth: boolean } {
  const prefix = alias ? `${alias}.` : "";
  const token = extractAccessToken(req);
  if (token) {
    return {
      whereClause: `${prefix}external_auth_id = $${paramIndex} AND ${prefix}account_status = 'ACTIVE'`,
      paramValue: hashAccessToken(token),
      isTokenAuth: true,
    };
  }
  return {
    whereClause: `${prefix}username = $${paramIndex}`,
    paramValue: INTERIM_USERNAME,
    isTokenAuth: false,
  };
}

function mapUserRow(row: {
  id: number;
  username: string;
  display_name: string | null;
  birth_month: number | null;
  ui_preferences: Partial<UiPreferences> | null;
}): UserProfile {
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

export async function getUserByAccessToken(token: string): Promise<UserProfile | null> {
  const clean = token.trim();
  if (!clean) return null;

  const rows = await query<{
    id: number;
    username: string;
    display_name: string | null;
    birth_month: number | null;
    ui_preferences: Partial<UiPreferences> | null;
  }>(
    `SELECT id, username, display_name, birth_month, ui_preferences
     FROM budny.users
     WHERE external_auth_id = $1
       AND account_status = 'ACTIVE'
     LIMIT 1`,
    [hashAccessToken(clean)]
  );

  return rows.length > 0 ? mapUserRow(rows[0]) : null;
}

/**
 * Resolves the active user from `x-budny-token` header when provided,
 * otherwise falls back to the interim default test user (`ผู้ใช้ทดสอบ`).
 */
export async function getCurrentUser(req?: Request): Promise<UserProfile> {
  const token = extractAccessToken(req);
  if (token) {
    const tokenUser = await getUserByAccessToken(token);
    if (!tokenUser) {
      throw new UnauthorizedUserError();
    }
    return tokenUser;
  }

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

  return mapUserRow(rows[0]);
}
