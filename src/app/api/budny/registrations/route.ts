import { NextRequest, NextResponse } from "next/server";
import { getUserSqlFilter } from "@/lib/auth";
import { query } from "@/lib/db";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as Record<string, unknown>;

    const userCardId = Number(body.user_card_id);
    const ruleId = Number(body.rule_id);
    const status =
      body.status === "REGISTERED" || body.status === "PENDING" || body.status === "EXPIRED"
        ? body.status
        : "REGISTERED";

    if (!Number.isInteger(userCardId) || !Number.isInteger(ruleId)) {
      return NextResponse.json({ error: "Invalid user_card_id or rule_id" }, { status: 400 });
    }

    const userFilter = getUserSqlFilter(req, 4, "u");
    const rows = await query<{ id: number }>(
      `WITH owned AS (
         SELECT uc.id AS user_card_id
         FROM budny.user_cards uc
         JOIN budny.users u ON u.id = uc.user_id
         WHERE uc.id = $1 AND ${userFilter.whereClause}
         LIMIT 1
       )
       INSERT INTO budny.user_promo_registrations (user_card_id, rule_id, status, registered_at)
       SELECT user_card_id, $2, $3, NOW()
       FROM owned
       ON CONFLICT (user_card_id, rule_id)
       DO UPDATE SET status = EXCLUDED.status, registered_at = NOW()
       RETURNING id`,
      [userCardId, ruleId, status, userFilter.paramValue]
    );

    if (rows.length === 0) {
      return NextResponse.json({ error: "Card not found for user" }, { status: 404 });
    }

    return NextResponse.json({ ok: true, user_card_id: userCardId, rule_id: ruleId, status });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to update registration";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
