import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getCurrentPeriodKey, query } from "@/lib/db";

export async function POST(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    const body = (await req.json()) as Record<string, unknown>;

    const userCardId = Number(body.user_card_id);
    const capGroupId = Number(body.cap_group_id);
    if (!Number.isInteger(userCardId) || !Number.isInteger(capGroupId)) {
      return NextResponse.json({ error: "Invalid user_card_id or cap_group_id" }, { status: 400 });
    }

    // Verify ownership & fetch reset_period
    const check = await query<{ reset_period: string }>(
      `SELECT cg.reset_period
       FROM budny.user_cards uc
       JOIN budny.card_cap_groups cg ON cg.card_id = uc.card_id
       WHERE uc.id = $1 AND uc.user_id = $2 AND cg.id = $3
       LIMIT 1`,
      [userCardId, user.id, capGroupId]
    );
    if (check.length === 0) {
      return NextResponse.json({ error: "Cap group not found for user card" }, { status: 404 });
    }

    const periodKey =
      typeof body.period_key === "string" && body.period_key.trim()
        ? body.period_key.trim().slice(0, 20)
        : getCurrentPeriodKey(check[0].reset_period);

    const isCapFull = Boolean(body.is_cap_full);
    const usedValue =
      body.used_value !== undefined ? Math.max(0, Number(body.used_value) || 0) : null;

    await query(
      `INSERT INTO budny.user_cap_usage (user_card_id, cap_group_id, period_key, used_value, is_cap_full, updated_at)
       VALUES ($1, $2, $3, COALESCE($4, 0), $5, NOW())
       ON CONFLICT (user_card_id, cap_group_id, period_key)
       DO UPDATE SET
         is_cap_full = EXCLUDED.is_cap_full,
         used_value = COALESCE($4, budny.user_cap_usage.used_value),
         updated_at = NOW()`,
      [userCardId, capGroupId, periodKey, usedValue, isCapFull]
    );

    return NextResponse.json({
      ok: true,
      user_card_id: userCardId,
      cap_group_id: capGroupId,
      period_key: periodKey,
      is_cap_full: isCapFull,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to update cap status";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
