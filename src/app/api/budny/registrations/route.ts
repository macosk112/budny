import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { query } from "@/lib/db";

export async function POST(req: NextRequest) {
  try {
    const user = await getCurrentUser();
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

    const own = await query(
      `SELECT id FROM budny.user_cards WHERE id = $1 AND user_id = $2 LIMIT 1`,
      [userCardId, user.id]
    );
    if (own.length === 0) {
      return NextResponse.json({ error: "Card not found for user" }, { status: 404 });
    }

    await query(
      `INSERT INTO budny.user_promo_registrations (user_card_id, rule_id, status, registered_at)
       VALUES ($1, $2, $3, NOW())
       ON CONFLICT (user_card_id, rule_id)
       DO UPDATE SET status = EXCLUDED.status, registered_at = NOW()`,
      [userCardId, ruleId, status]
    );

    return NextResponse.json({ ok: true, user_card_id: userCardId, rule_id: ruleId, status });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to update registration";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
