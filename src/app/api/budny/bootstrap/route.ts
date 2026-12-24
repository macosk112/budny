import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser, UnauthorizedUserError } from "@/lib/auth";
import { query } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const user = await getCurrentUser(req);
    const userId = user.id;

    // Auto-sync any newly added active catalog cards & reward currencies for this user
    await Promise.all([
      query(
        `INSERT INTO budny.user_cards (user_id, card_id, is_owned, is_carried, ytd_spend_thb, ytd_tx_count, sort_order)
         SELECT $1, cc.id, FALSE, FALSE, 0, 0, 100 + cc.id
         FROM budny.credit_cards cc
         WHERE cc.is_active = TRUE
           AND NOT EXISTS (
             SELECT 1 FROM budny.user_cards uc
             WHERE uc.user_id = $1 AND uc.card_id = cc.id
           )
         ON CONFLICT (user_id, card_id) DO NOTHING`,
        [userId]
      ),
      query(
        `INSERT INTO budny.user_currency_valuations (user_id, currency_id, valuation_mode, thb_per_unit)
         SELECT $1, rc.id, 'NORMAL', rc.default_thb_value
         FROM budny.reward_currencies rc
         WHERE EXISTS (
           SELECT 1 FROM budny.credit_cards cc
           WHERE cc.is_active = TRUE AND cc.primary_currency_id = rc.id
         )
         AND NOT EXISTS (
           SELECT 1 FROM budny.user_currency_valuations ucv
           WHERE ucv.user_id = $1 AND ucv.currency_id = rc.id
         )
         ON CONFLICT (user_id, currency_id) DO NOTHING`,
        [userId]
      ),
    ]);

    const [
      strategies,
      valuations,
      currencies,
      wallet,
      categories,
      merchants,
      pinnedRows,
      paymentChannels,
      capGroups,
      capStatuses,
      rules,
      ruleScopes,
      registrations,
      serviceBindings,
      promoLifecycle,
    ] = await Promise.all([
      query(
        `SELECT id, user_id, name, is_active, strategy_mode,
                instant_discount_weight::float8, cashback_weight::float8,
                points_weight::float8, coupon_weight::float8, waiver_boost_pct::float8,
                only_carried_cards_in_store, ignore_unregistered_promos
         FROM budny.user_strategies
         WHERE user_id = $1 AND is_active = TRUE
         LIMIT 1`,
        [userId]
      ),
      query(
        `SELECT ucv.id, ucv.user_id, ucv.currency_id, rc.code AS currency_code,
                rc.name AS currency_name, rc.default_thb_value::float8,
                ucv.valuation_mode, ucv.thb_per_unit::float8
         FROM budny.user_currency_valuations ucv
         JOIN budny.reward_currencies rc ON rc.id = ucv.currency_id
         WHERE ucv.user_id = $1
         ORDER BY rc.id`,
        [userId]
      ),
      query(
        `SELECT id, code, name, default_thb_value::float8, points_expiry_years
         FROM budny.reward_currencies
         ORDER BY id`
      ),
      query(
        `SELECT v.user_card_id, v.user_id, v.card_id, v.card_code, v.issuer_bank,
                v.card_name, v.network, v.display_card_label, v.is_owned, v.is_carried,
                v.billing_cycle_day, v.card_anniversary_month, v.selected_category_id,
                v.selected_category_code, v.selected_category_name, v.prioritize_for_waiver,
                v.ytd_spend_thb::float8, v.waiver_spend_target::float8,
                v.remaining_waiver_spend_thb::float8, v.ytd_tx_count,
                v.waiver_tx_target, v.remaining_waiver_tx_count,
                v.effective_image_url, uc.custom_image_url, v.sort_order,
                v.username, v.supports_selectable_cat, v.annual_fee_thb::float8,
                v.fx_fee_pct::float8, v.dcc_fee_pct::float8
         FROM budny.v_user_wallet_overview v
         JOIN budny.user_cards uc ON uc.id = v.user_card_id
         WHERE v.user_id = $1
         ORDER BY v.sort_order ASC, v.card_id ASC`,
        [userId]
      ),
      query(
        `SELECT id, parent_id, code, name, emoji, sort_order, mcc_codes
         FROM budny.categories
         ORDER BY sort_order ASC, id ASC`
      ),
      query(
        `SELECT id, category_id, code, name, subtitle, parent_group,
                is_foreign_registered, default_currency, mcc_code, sort_order,
                is_featured, search_keywords
         FROM budny.merchants
         ORDER BY is_featured DESC, sort_order ASC, id ASC`
      ),
      query<{ merchant_id: number }>(
        `SELECT merchant_id
         FROM budny.user_pinned_merchants
         WHERE user_id = $1
         ORDER BY sort_order ASC, pinned_at DESC`,
        [userId]
      ),
      query(
        `SELECT id, code, name, is_ewallet
         FROM budny.payment_channels
         ORDER BY id ASC`
      ),
      query(
        `SELECT id, card_id, code, name, cap_basis, cap_value::float8,
                reset_period, effective_date::text, expiry_date::text
         FROM budny.card_cap_groups
         ORDER BY card_id, id`
      ),
      query(
        `SELECT cap_usage_id, user_id, user_card_id, card_name, cap_group_id,
                cap_group_code, cap_group_name, cap_basis, cap_value::float8,
                reset_period, period_key, used_value::float8, remaining_value::float8,
                is_cap_full, updated_at
         FROM budny.v_user_cap_status
         WHERE user_id = $1`,
        [userId]
      ),
      query(
        `SELECT rule_id, rule_code, card_id, card_code, issuer_bank, card_name,
                network, fx_fee_pct::float8, dcc_fee_pct::float8,
                cap_group_id, cap_group_code, cap_basis, cap_value::float8, reset_period,
                title, rule_type, rule_source, effective_date::text, expiry_date::text,
                days_until_expiry, reward_currency_code, default_thb_value::float8,
                rate_pct::float8, points_per_unit::float8, spend_unit_thb::float8,
                fixed_reward_thb::float8, installment_months, is_tiered,
                min_spend_per_slip::float8, max_spend_per_slip::float8,
                payment_mode, currency_scope, requires_birthday_month,
                requires_selected_cat, day_of_week_mask, requires_regular_price,
                requires_registration, registration_channel, registration_code,
                priority_override, notes, supports_selectable_cat
         FROM budny.v_active_card_rules
         ORDER BY priority_override DESC, rule_id ASC`
      ),
      query(
        `SELECT id, rule_id, scope_polarity, category_id, merchant_id,
                payment_channel_id, mcc_code
         FROM budny.card_rule_scopes
         ORDER BY rule_id, id`
      ),
      query(
        `SELECT upr.id, upr.user_card_id, upr.rule_id, upr.status, upr.registered_at
         FROM budny.user_promo_registrations upr
         JOIN budny.user_cards uc ON uc.id = upr.user_card_id
         WHERE uc.user_id = $1`,
        [userId]
      ),
      query(
        `SELECT binding_id, user_id, service_name, binding_type,
                est_monthly_spend::float8, last_verified_at::text, notes,
                merchant_id, merchant_code, merchant_name, is_foreign_registered,
                payment_channel_id, payment_channel_code, payment_channel_name, is_ewallet,
                bound_user_card_id, bound_card_name, backup_user_card_id, backup_card_name
         FROM budny.v_user_service_bindings
         WHERE user_id = $1
         ORDER BY binding_id ASC`,
        [userId]
      ),
      query(
        `SELECT rule_id, card_name, title, rule_type, rule_source,
                effective_date::text, expiry_date::text, lifecycle_status
         FROM budny.v_promo_lifecycle
         ORDER BY expiry_date ASC NULLS LAST, rule_id ASC`
      ),
    ]);

    return NextResponse.json(
      {
        user,
        strategy: strategies[0] ?? null,
        valuations,
        currencies,
        wallet,
        categories,
        merchants,
        pinnedMerchantIds: pinnedRows.map((r) => Number(r.merchant_id)),
        paymentChannels,
        capGroups,
        capStatuses,
        rules,
        ruleScopes,
        registrations,
        serviceBindings,
        promoLifecycle,
        syncedAt: new Date().toISOString(),
      },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (err) {
    if (err instanceof UnauthorizedUserError) {
      return NextResponse.json({ error: err.message }, { status: 401 });
    }
    const message = err instanceof Error ? err.message : "Database error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
