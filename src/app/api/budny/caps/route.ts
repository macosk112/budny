import { NextRequest, NextResponse } from "next/server";
import { getUserSqlFilter } from "@/lib/auth";
import { query } from "@/lib/db";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as Record<string, unknown>;

    const userCardId = Number(body.user_card_id);
    const capGroupId = Number(body.cap_group_id);
    if (!Number.isInteger(userCardId) || !Number.isInteger(capGroupId)) {
      return NextResponse.json({ error: "Invalid user_card_id or cap_group_id" }, { status: 400 });
    }

    const customPeriodKey =
      typeof body.period_key === "string" && body.period_key.trim()
        ? body.period_key.trim().slice(0, 20)
        : null;

    const isCapFull = Boolean(body.is_cap_full);
    const usedValue =
      body.used_value !== undefined ? Math.max(0, Number(body.used_value) || 0) : null;

    const userFilter = getUserSqlFilter(req, 6, "u");
    const rows = await query<{ period_key: string }>(
      `WITH target AS (
         SELECT uc.id AS user_card_id,
                cg.id AS cap_group_id,
                COALESCE(
                  $3::varchar,
                  CASE cg.reset_period
                    WHEN 'DAILY' THEN to_char(CURRENT_DATE, 'YYYY-MM-DD')
                    WHEN 'YEARLY' THEN to_char(CURRENT_DATE, 'YYYY')
                    WHEN 'CAMPAIGN' THEN 'CAMPAIGN'
                    ELSE to_char(CURRENT_DATE, 'YYYY-MM')
                  END
                ) AS period_key
         FROM budny.user_cards uc
         JOIN budny.users u ON u.id = uc.user_id
         JOIN budny.card_cap_groups cg ON cg.card_id = uc.card_id
         WHERE uc.id = $1
           AND ${userFilter.whereClause}
           AND cg.id = $2
         LIMIT 1
       )
       INSERT INTO budny.user_cap_usage (user_card_id, cap_group_id, period_key, used_value, is_cap_full, updated_at)
       SELECT user_card_id, cap_group_id, period_key, COALESCE($4, 0), $5, NOW()
       FROM target
       ON CONFLICT (user_card_id, cap_group_id, period_key)
       DO UPDATE SET
         is_cap_full = EXCLUDED.is_cap_full,
         used_value = COALESCE($4, budny.user_cap_usage.used_value),
         updated_at = NOW()
       RETURNING period_key`,
      [userCardId, capGroupId, customPeriodKey, usedValue, isCapFull, userFilter.paramValue]
    );

    if (rows.length === 0) {
      return NextResponse.json({ error: "Cap group not found for user card" }, { status: 404 });
    }

    return NextResponse.json({
      ok: true,
      user_card_id: userCardId,
      cap_group_id: capGroupId,
      period_key: rows[0].period_key,
      is_cap_full: isCapFull,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to update cap status";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
