import { NextRequest, NextResponse } from "next/server";
import { getUserSqlFilter } from "@/lib/auth";
import { query } from "@/lib/db";

export async function PATCH(req: NextRequest) {
  try {
    const body = (await req.json()) as Record<string, unknown>;

    const userCardId = Number(body.user_card_id);
    if (!Number.isInteger(userCardId) || userCardId <= 0) {
      return NextResponse.json({ error: "Invalid user_card_id" }, { status: 400 });
    }

    const updates: string[] = [];
    const values: unknown[] = [];
    let idx = 1;

    if (typeof body.is_owned === "boolean") {
      updates.push(`is_owned = $${idx++}`);
      values.push(body.is_owned);
    }
    if (typeof body.is_carried === "boolean") {
      updates.push(`is_carried = $${idx++}`);
      values.push(body.is_carried);
    }
    if (body.selected_category_id === null || Number.isInteger(Number(body.selected_category_id))) {
      if (body.selected_category_id !== undefined) {
        updates.push(`selected_category_id = $${idx++}`);
        values.push(
          body.selected_category_id === null ? null : Number(body.selected_category_id)
        );
      }
    }
    if (typeof body.prioritize_for_waiver === "boolean") {
      updates.push(`prioritize_for_waiver = $${idx++}`);
      values.push(body.prioritize_for_waiver);
    }
    if (body.ytd_spend_thb !== undefined) {
      const spend = Math.max(0, Number(body.ytd_spend_thb) || 0);
      updates.push(`ytd_spend_thb = $${idx++}`);
      values.push(spend);
    }
    if (body.ytd_tx_count !== undefined) {
      const txCount = Math.max(0, Math.floor(Number(body.ytd_tx_count) || 0));
      updates.push(`ytd_tx_count = $${idx++}`);
      values.push(txCount);
    }
    if (body.custom_image_url !== undefined) {
      const imgUrl =
        body.custom_image_url === null || body.custom_image_url === ""
          ? null
          : String(body.custom_image_url).slice(0, 2000);
      updates.push(`custom_image_url = $${idx++}`);
      values.push(imgUrl);
    }
    if (body.sort_order !== undefined) {
      updates.push(`sort_order = $${idx++}`);
      values.push(Math.floor(Number(body.sort_order) || 0));
    }

    if (updates.length === 0) {
      return NextResponse.json({ error: "No valid fields provided" }, { status: 400 });
    }

    const userIdIdx = idx++;
    const userFilterIdx = idx;
    const userFilter = getUserSqlFilter(req, userFilterIdx, "u");
    values.push(userCardId, userFilter.paramValue);
    const updated = await query<{ id: number }>(
      `UPDATE budny.user_cards uc
       SET ${updates.join(", ")}
       FROM budny.users u
       WHERE uc.id = $${userIdIdx}
         AND uc.user_id = u.id
         AND ${userFilter.whereClause}
       RETURNING uc.id`,
      values
    );

    if (updated.length === 0) {
      return NextResponse.json({ error: "Card not found for user" }, { status: 404 });
    }

    return NextResponse.json({ ok: true, user_card_id: userCardId });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to update card";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
