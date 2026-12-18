import { NextRequest, NextResponse } from "next/server";
import { getUserSqlFilter } from "@/lib/auth";
import { query } from "@/lib/db";

const VALID_MODES = new Set([
  "BALANCED_EFFECTIVE_VALUE",
  "CASHBACK_FIRST",
  "POINTS_FIRST",
  "FEE_WAIVER_PUSH",
  "INSURANCE_SAFETY_FIRST",
]);

const VALID_VAL_MODES = new Set(["NORMAL", "PROMO_FLASH_DEAL", "MILEAGE", "CUSTOM"]);

export async function PATCH(req: NextRequest) {
  try {
    const body = (await req.json()) as Record<string, unknown>;
    const tasks: Array<Promise<unknown>> = [];

    // 1. Update user_strategies in a single query
    const stratUpdates: string[] = [];
    const stratValues: unknown[] = [];
    let sIdx = 1;

    if (typeof body.strategy_mode === "string" && VALID_MODES.has(body.strategy_mode)) {
      stratUpdates.push(`strategy_mode = $${sIdx++}`);
      stratValues.push(body.strategy_mode);
    }
    for (const key of [
      "instant_discount_weight",
      "cashback_weight",
      "points_weight",
      "coupon_weight",
      "waiver_boost_pct",
    ] as const) {
      if (body[key] !== undefined) {
        const val = Math.max(0, Math.min(5, Number(body[key]) || 0));
        stratUpdates.push(`${key} = $${sIdx++}`);
        stratValues.push(val);
      }
    }
    if (typeof body.only_carried_cards_in_store === "boolean") {
      stratUpdates.push(`only_carried_cards_in_store = $${sIdx++}`);
      stratValues.push(body.only_carried_cards_in_store);
    }
    if (typeof body.ignore_unregistered_promos === "boolean") {
      stratUpdates.push(`ignore_unregistered_promos = $${sIdx++}`);
      stratValues.push(body.ignore_unregistered_promos);
    }

    if (stratUpdates.length > 0) {
      const stratFilter = getUserSqlFilter(req, sIdx, "u");
      stratUpdates.push(`updated_at = NOW()`);
      stratValues.push(stratFilter.paramValue);
      tasks.push(
        query(
          `UPDATE budny.user_strategies s
           SET ${stratUpdates.join(", ")}
           FROM budny.users u
           WHERE s.user_id = u.id
             AND ${stratFilter.whereClause}
             AND s.is_active = TRUE`,
          stratValues
        )
      );
    }

    // 2. Update currency valuation in a single query
    if (body.valuation && typeof body.valuation === "object") {
      const v = body.valuation as Record<string, unknown>;
      const currencyId = Number(v.currency_id);
      const valMode =
        typeof v.valuation_mode === "string" && VALID_VAL_MODES.has(v.valuation_mode)
          ? v.valuation_mode
          : "CUSTOM";
      const thbPerUnit = Math.max(0, Number(v.thb_per_unit) || 0);
      if (Number.isInteger(currencyId) && currencyId > 0) {
        const valFilter = getUserSqlFilter(req, 4, "u");
        tasks.push(
          query(
            `INSERT INTO budny.user_currency_valuations (user_id, currency_id, valuation_mode, thb_per_unit)
             SELECT u.id, $1, $2, $3
             FROM budny.users u
             WHERE ${valFilter.whereClause}
             LIMIT 1
             ON CONFLICT (user_id, currency_id)
             DO UPDATE SET valuation_mode = EXCLUDED.valuation_mode, thb_per_unit = EXCLUDED.thb_per_unit`,
            [currencyId, valMode, thbPerUnit, valFilter.paramValue]
          )
        );
      }
    }

    // 3. Update users.birth_month or users.ui_preferences via JSONB merge in a single query
    const userUpdates: string[] = [];
    const userValues: unknown[] = [];
    let uIdx = 1;

    if (body.birth_month !== undefined) {
      const bm =
        body.birth_month === null
          ? null
          : Math.min(12, Math.max(1, Math.floor(Number(body.birth_month))));
      userUpdates.push(`birth_month = $${uIdx++}`);
      userValues.push(bm);
    }

    if (body.ui_preferences && typeof body.ui_preferences === "object") {
      userUpdates.push(
        `ui_preferences = COALESCE(ui_preferences, '{}'::jsonb) || $${uIdx++}::jsonb`
      );
      userValues.push(JSON.stringify(body.ui_preferences));
    }

    if (userUpdates.length > 0) {
      const uFilter = getUserSqlFilter(req, uIdx, "u");
      userUpdates.push(`updated_at = NOW()`);
      userValues.push(uFilter.paramValue);
      tasks.push(
        query(
          `UPDATE budny.users u
           SET ${userUpdates.join(", ")}
           WHERE ${uFilter.whereClause}`,
          userValues
        )
      );
    }

    await Promise.all(tasks);
    return NextResponse.json({ ok: true });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to update strategy";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
