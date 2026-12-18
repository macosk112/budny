import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser, UnauthorizedUserError } from "@/lib/auth";
import { query } from "@/lib/db";

export async function POST(req: NextRequest) {
  try {
    const user = await getCurrentUser(req);

    await query(
      `UPDATE budny.user_cap_usage ucu
       SET used_value = 0, is_cap_full = FALSE, updated_at = NOW()
       FROM budny.user_cards uc
       WHERE ucu.user_card_id = uc.id AND uc.user_id = $1`,
      [user.id]
    );

    await query(
      `UPDATE budny.user_promo_registrations upr
       SET status = 'PENDING'
       FROM budny.user_cards uc
       JOIN budny.card_rules r ON TRUE
       WHERE upr.user_card_id = uc.id
         AND upr.rule_id = r.id
         AND uc.user_id = $1
         AND r.rule_code = 'CARDX_ULTRA_ECOUPON_100'`,
      [user.id]
    );

    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof UnauthorizedUserError) {
      return NextResponse.json({ error: err.message }, { status: 401 });
    }
    const message = err instanceof Error ? err.message : "Failed to reset monthly state";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
