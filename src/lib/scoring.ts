import type {
  ActiveCardRule,
  BootstrapPayload,
  Merchant,
  ScenarioCondition,
  ScoredCardResult,
  UserStrategy,
  WalletCard,
} from "./types";

const UP2ME_CATEGORY_MERCHANTS: Record<string, Set<string>> = {
  UP2ME_TRAVEL: new Set([
    "TRUE_LEASING",
    "SONO_HOTELS",
    "AIRLINES_PAYSAVE",
    "AIRLINES_GENERAL",
    "TRAVEL_OTA_THB",
  ]),
  UP2ME_HEALTH: new Set(["WATSONS"]),
  UP2ME_ENT_IT: new Set([
    "GOOGLE_AI_PRO",
    "GOOGLE_CLOUD",
    "SF_CINEMA",
    "MAJOR_GAMING",
    "YOUTUBE_PREMIUM",
    "STREAMING_APPS",
  ]),
  UP2ME_SHOPPING: new Set([
    "GOURMET_MARKET",
    "OTHER_SUPERMARKET",
    "THE_MALL_DEPT",
    "OTHER_DEPT_STORE",
    "SHOPEE_LAZADA_TIKTOK",
  ]),
};

function getStrategyMultiplier(
  rule: ActiveCardRule,
  strategy: UserStrategy
): number {
  const mode = strategy.strategy_mode;
  const type = rule.rule_type;

  if (mode === "CASHBACK_FIRST") {
    if (type === "CASHBACK" || type === "INSTANT_DISCOUNT") return 1.35;
    if (type === "POINTS") return 0.8;
    if (type === "FIXED_COUPON") return 0.95;
  } else if (mode === "POINTS_FIRST") {
    if (type === "POINTS") return 1.45;
    if (type === "CASHBACK" || type === "INSTANT_DISCOUNT") return 0.85;
    if (type === "FIXED_COUPON") return 0.9;
  }

  switch (type) {
    case "INSTANT_DISCOUNT":
      return strategy.instant_discount_weight;
    case "CASHBACK":
      return strategy.cashback_weight;
    case "POINTS":
      return strategy.points_weight;
    case "FIXED_COUPON":
      return strategy.coupon_weight;
    default:
      return 1.0;
  }
}

function getEffectiveReturnPct(
  rule: ActiveCardRule,
  payload: BootstrapPayload,
  sampleSpendThb: number
): number {
  if (rule.rule_type === "EXCLUSION") return 0;
  if (rule.rule_type === "CASHBACK" || rule.rule_type === "INSTANT_DISCOUNT") {
    return rule.rate_pct ?? 0;
  }
  if (rule.rule_type === "POINTS") {
    const pts = rule.points_per_unit ?? 0;
    const unit = rule.spend_unit_thb || 25;
    const valuation = payload.valuations.find(
      (v) => v.currency_code === rule.reward_currency_code
    );
    const thbPerUnit = valuation?.thb_per_unit ?? rule.default_thb_value ?? 0.1;
    return ((pts / unit) * thbPerUnit) * 100;
  }
  if (rule.rule_type === "FIXED_COUPON") {
    const fixed = rule.fixed_reward_thb ?? 0;
    const denom = Math.max(sampleSpendThb, rule.min_spend_per_slip || 500);
    return (fixed / denom) * 100;
  }
  if (rule.rule_type === "INSTALLMENT_0_PCT") {
    return 2.0;
  }
  if (rule.rule_type === "NON_SPEND_PERK") {
    return 1.5;
  }
  if (rule.rule_type === "INSURANCE") {
    return 0.4;
  }
  return 0;
}

function getShortCurrencyLabel(
  currencyCode: string | null,
  payload: BootstrapPayload
): string {
  const lang = payload.user.ui_preferences.lang === "en" ? "en" : "th";
  if (!currencyCode) return lang === "en" ? "Points" : "คะแนน";
  const found = payload.currencies.find((c) => c.code === currencyCode);
  if (!found) return currencyCode;
  // Strip trailing parenthetical issuer notes e.g. "POINTX (CardX)" -> "POINTX"
  return found.name.replace(/\s*\([^)]*\)\s*$/, "").trim() || currencyCode;
}

function formatBenefitLabel(
  rule: ActiveCardRule,
  effectivePct: number,
  payload: BootstrapPayload
): string {
  const lang = payload.user.ui_preferences.lang === "en" ? "en" : "th";
  if (rule.rule_type === "EXCLUSION") {
    return lang === "en" ? "0% (Excluded)" : "0% (ยกเว้น)";
  }
  if (rule.rule_type === "CASHBACK") {
    const pct = Number(rule.rate_pct ?? 0).toFixed(
      rule.rate_pct && rule.rate_pct % 1 !== 0 ? 2 : 0
    );
    return lang === "en" ? `Cashback ${pct}%` : `คืนเงิน ${pct}%`;
  }
  if (rule.rule_type === "INSTANT_DISCOUNT") {
    const pct = Number(rule.rate_pct ?? 0).toFixed(0);
    return lang === "en" ? `${pct}% Instant Off` : `ลดทันที ${pct}%`;
  }
  if (rule.rule_type === "POINTS") {
    const pts = rule.points_per_unit ?? 1;
    const label = getShortCurrencyLabel(rule.reward_currency_code, payload);
    return `${label} x${pts} (~${effectivePct.toFixed(2)}%)`;
  }
  if (rule.rule_type === "FIXED_COUPON") {
    const amt = rule.fixed_reward_thb ?? 100;
    return lang === "en" ? `฿${amt} e-Coupon` : `e-Coupon ${amt} บ.`;
  }
  if (rule.rule_type === "INSTALLMENT_0_PCT") {
    const mos = rule.installment_months ?? 4;
    return lang === "en" ? `0% · ${mos} mos` : `ผ่อน 0% ${mos} เดือน`;
  }
  if (rule.rule_type === "NON_SPEND_PERK") {
    if (rule.cap_basis === "USAGE_COUNT" && rule.cap_value !== null) {
      const unit =
        lang === "en"
          ? rule.reset_period === "CAMPAIGN"
            ? "camp."
            : "yr"
          : rule.reset_period === "CAMPAIGN"
          ? "แคมเปญ"
          : "ปี";
      return lang === "en"
        ? `Free ${Number(rule.cap_value)}x/${unit}`
        : `ฟรี ${Number(rule.cap_value)} ครั้ง/${unit}`;
    }
    if (rule.title.includes("ราคาพิเศษ")) {
      return lang === "en" ? "Special Deal / Points" : "ราคาพิเศษ / แลกพอยท์";
    }
    if (rule.title.includes("Airport Lounge")) {
      const m = rule.title.match(/(\d+)\s*ครั้ง/);
      return m
        ? lang === "en"
          ? `Free ${m[1]}x`
          : `ฟรี ${m[1]} ครั้ง`
        : lang === "en"
        ? "Airport Lounge Perk"
        : "สิทธิ์ Airport Lounge";
    }
    return rule.title.includes("ตั๋วหนัง")
      ? lang === "en"
        ? "Movie 1-for-1"
        : "ตั๋วหนัง 1 ฟรี 1"
      : lang === "en"
      ? "Card Perk"
      : "สิทธิ์พิเศษติดบัตร";
  }
  if (rule.rule_type === "INSURANCE") {
    return lang === "en" ? "Insurance" : "คุ้มครองประกัน";
  }
  return `${effectivePct.toFixed(2)}%`;
}

export interface UnregisteredPromoHint {
  cardName: string;
  benefitLabel: string;
  ruleTitle: string;
  registrationCode: string | null;
  registrationChannel: string | null;
}

export function findBetterUnregisteredPromo(
  merchant: Merchant,
  payload: BootstrapPayload,
  condition: ScenarioCondition,
  currentWinner: ScoredCardResult
): UnregisteredPromoHint | null {
  const strategy = payload.strategy;
  const birthdayActive = isBirthdayMonthActive(payload);
  const selectedChannel = payload.paymentChannels.find(
    (pc) => pc.code === condition.paymentChannelCode
  );
  const isAirportLounge =
    merchant.code === "AIRPORT_LOUNGE_ALL" ||
    payload.categories.find((c) => c.id === merchant.category_id)?.code === "AIRPORT_LOUNGE";

  const eligibleWalletCards = payload.wallet.filter((wc) => {
    if (!wc.is_owned) return false;
    if (strategy.only_carried_cards_in_store && condition.isInStore && !wc.is_carried) {
      return false;
    }
    return true;
  });

  const scopeMap = new Map<number, typeof payload.ruleScopes>();
  for (const s of payload.ruleScopes) {
    const arr = scopeMap.get(s.rule_id) ?? [];
    arr.push(s);
    scopeMap.set(s.rule_id, arr);
  }

  let bestHint: (UnregisteredPromoHint & { weightedScore: number; effectiveReturnPct: number }) | null = null;

  for (const wc of eligibleWalletCards) {
    const cardRules = payload.rules.filter((r) => r.card_id === wc.card_id);
    const activeRules = cardRules.filter((r) => {
      if (condition.targetDate < r.effective_date) return false;
      if (r.expiry_date && condition.targetDate > r.expiry_date) return false;
      return true;
    });

    // Skip cards excluded for this merchant/category/channel
    const isExcluded = activeRules.some((r) => {
      if (r.rule_type !== "EXCLUSION") return false;
      const scopes = scopeMap.get(r.rule_id) ?? [];
      return scopes.some(
        (s) =>
          s.scope_polarity === "EXCLUDE" &&
          ((s.merchant_id !== null && s.merchant_id === merchant.id) ||
            (s.category_id !== null && s.category_id === merchant.category_id) ||
            (s.payment_channel_id !== null &&
              selectedChannel &&
              s.payment_channel_id === selectedChannel.id))
      );
    });
    if (isExcluded) continue;

    let insuranceBonus = 0;
    for (const r of activeRules) {
      if (r.rule_type === "INSURANCE") {
        insuranceBonus = Math.max(insuranceBonus, 3.0);
      }
    }

    const needsWaiver =
      wc.prioritize_for_waiver ||
      (wc.remaining_waiver_spend_thb !== null && wc.remaining_waiver_spend_thb > 0) ||
      (wc.remaining_waiver_tx_count !== null && wc.remaining_waiver_tx_count > 0);
    const waiverBonus = needsWaiver
      ? strategy.waiver_boost_pct * (strategy.strategy_mode === "FEE_WAIVER_PUSH" ? 3.0 : 1.0)
      : 0;

    for (const r of activeRules) {
      if (r.rule_type === "EXCLUSION" || !r.requires_registration) continue;

      const reg = payload.registrations.find(
        (pr) => pr.user_card_id === wc.user_card_id && pr.rule_id === r.rule_id
      );
      if (reg?.status === "REGISTERED") continue;

      // Payment mode check
      if (r.payment_mode !== "ANY" && r.payment_mode !== condition.paymentMode) {
        continue;
      }
      // Currency scope check
      if (merchant.default_currency !== "THB") {
        if (r.currency_scope === "THB_DOMESTIC") continue;
      } else if (merchant.is_foreign_registered) {
        if (r.currency_scope === "THB_DOMESTIC" || r.currency_scope === "NON_THB_FOREIGN") {
          continue;
        }
      } else {
        if (r.currency_scope === "NON_THB_FOREIGN") continue;
      }
      // Min/max spend check
      if (condition.sampleSpendThb < r.min_spend_per_slip) continue;
      if (r.max_spend_per_slip !== null && condition.sampleSpendThb > r.max_spend_per_slip) {
        continue;
      }
      if (r.requires_regular_price && !condition.isRegularPrice) continue;
      if (r.requires_birthday_month && !birthdayActive) continue;
      if (r.requires_selected_cat) {
        const selectedCode = wc.selected_category_code ?? "";
        const allowedMerchants = UP2ME_CATEGORY_MERCHANTS[selectedCode];
        if (!allowedMerchants || !allowedMerchants.has(merchant.code)) continue;
      }
      if (r.rule_type === "INSURANCE" && condition.paymentMode !== "FULL_ONLY") {
        continue;
      }

      // Scope check
      const scopes = scopeMap.get(r.rule_id) ?? [];
      const includes = scopes.filter((s) => s.scope_polarity === "INCLUDE");
      if (isAirportLounge && includes.length === 0) {
        continue;
      }
      if (r.rule_type === "NON_SPEND_PERK" && includes.length === 0) {
        continue;
      }
      if (includes.length > 0) {
        const hasExplicitMerchant = includes.some((s) => s.merchant_id !== null);
        const matched = includes.some(
          (s) =>
            (s.merchant_id !== null && s.merchant_id === merchant.id) ||
            (!hasExplicitMerchant &&
              s.category_id !== null &&
              s.category_id === merchant.category_id) ||
            (s.payment_channel_id !== null &&
              selectedChannel &&
              s.payment_channel_id === selectedChannel.id)
        );
        if (!matched) continue;
      }

      // Cap check
      if (r.cap_group_id !== null) {
        const capStatus = payload.capStatuses.find(
          (cs) => cs.user_card_id === wc.user_card_id && cs.cap_group_id === r.cap_group_id
        );
        if (capStatus && (capStatus.is_cap_full || capStatus.used_value >= capStatus.cap_value)) {
          continue;
        }
      }

      const eff = getEffectiveReturnPct(r, payload, condition.sampleSpendThb);
      const mult = getStrategyMultiplier(r, strategy);
      let weighted = eff * mult + (r.priority_override || 0) * 0.01 + waiverBonus;
      if (strategy.strategy_mode === "INSURANCE_SAFETY_FIRST") {
        weighted += insuranceBonus;
      }

      if (!bestHint || weighted > bestHint.weightedScore) {
        bestHint = {
          cardName: wc.display_card_label,
          benefitLabel: formatBenefitLabel(r, eff, payload),
          ruleTitle: r.title,
          registrationCode: r.registration_code,
          registrationChannel: r.registration_channel,
          weightedScore: weighted,
          effectiveReturnPct: eff,
        };
      }
    }
  }

  if (bestHint) {
    const isStrictlyBetter =
      bestHint.weightedScore > currentWinner.weightedScore + 0.001 ||
      bestHint.effectiveReturnPct > currentWinner.effectiveReturnPct + 0.05;
    if (isStrictlyBetter) {
      return {
        cardName: bestHint.cardName,
        benefitLabel: bestHint.benefitLabel,
        ruleTitle: bestHint.ruleTitle,
        registrationCode: bestHint.registrationCode,
        registrationChannel: bestHint.registrationChannel,
      };
    }
  }

  // Fallback: if the winning promo itself requires registration and isn't registered yet
  if (currentWinner.registrationRequired && !currentWinner.isRegistered && currentWinner.primaryRule) {
    return {
      cardName: currentWinner.walletCard.display_card_label,
      benefitLabel: currentWinner.benefitLabel,
      ruleTitle: currentWinner.primaryRule.title,
      registrationCode: currentWinner.registrationCode,
      registrationChannel: currentWinner.registrationChannel,
    };
  }

  return null;
}

export function isBirthdayMonthActive(payload: BootstrapPayload): boolean {
  if (payload.user.ui_preferences.simulate_birthday_month) return true;
  if (!payload.user.birth_month) return false;
  const currentMonth = new Date().getMonth() + 1;
  return payload.user.birth_month === currentMonth;
}

export function scoreMerchantCards(
  merchant: Merchant,
  payload: BootstrapPayload,
  condition: ScenarioCondition
): ScoredCardResult[] {
  const lang = payload.user.ui_preferences.lang === "en" ? "en" : "th";
  const strategy = payload.strategy;
  const birthdayActive = isBirthdayMonthActive(payload);
  const selectedChannel = payload.paymentChannels.find(
    (pc) => pc.code === condition.paymentChannelCode
  );
  const isAirportLounge =
    merchant.code === "AIRPORT_LOUNGE_ALL" ||
    payload.categories.find((c) => c.id === merchant.category_id)?.code === "AIRPORT_LOUNGE";

  // Step 1: Filter owned (and carried if store-only toggle active)
  const eligibleWalletCards = payload.wallet.filter((wc) => {
    if (!wc.is_owned) return false;
    if (strategy.only_carried_cards_in_store && condition.isInStore && !wc.is_carried) {
      return false;
    }
    return true;
  });

  const scopeMap = new Map<number, typeof payload.ruleScopes>();
  for (const s of payload.ruleScopes) {
    const arr = scopeMap.get(s.rule_id) ?? [];
    arr.push(s);
    scopeMap.set(s.rule_id, arr);
  }

  let anyCardHadCapFull = false;
  const rawResults: Array<ScoredCardResult & { _hadCappedBonus: boolean }> = [];

  for (const wc of eligibleWalletCards) {
    const cardRules = payload.rules.filter((r) => r.card_id === wc.card_id);
    const warnings: string[] = [];
    const notes: string[] = [];
    let isExcluded = false;
    let hadCappedBonus = false;

    const activeRules = cardRules.filter((r) => {
      if (condition.targetDate < r.effective_date) return false;
      if (r.expiry_date && condition.targetDate > r.expiry_date) return false;
      return true;
    });

    // Step 3: Check EXCLUSION rules first (skip on Airport Lounge so 0-quota cards display cleanly)
    if (!isAirportLounge) {
      for (const r of activeRules) {
        if (r.rule_type !== "EXCLUSION") continue;
        const scopes = scopeMap.get(r.rule_id) ?? [];
        const matchesExclude = scopes.some(
          (s) =>
            s.scope_polarity === "EXCLUDE" &&
            ((s.merchant_id !== null && s.merchant_id === merchant.id) ||
              (s.category_id !== null && s.category_id === merchant.category_id) ||
              (s.payment_channel_id !== null &&
                selectedChannel &&
                s.payment_channel_id === selectedChannel.id))
        );
        if (matchesExclude) {
          isExcluded = true;
          if (r.notes) warnings.push(r.notes);
        }
      }
    }

    // Check foreign FX rule for non-THB merchants dynamically from card's fx_fee_pct
    if (merchant.default_currency !== "THB" && wc.fx_fee_pct > 0) {
      warnings.push(
        lang === "en"
          ? `FX conversion fee ${wc.fx_fee_pct.toFixed(1)}%`
          : `ค่าความเสี่ยงแปลงสกุลเงิน (FX Fee) ${wc.fx_fee_pct.toFixed(1)}%`
      );
    }

    if (isExcluded) {
      rawResults.push({
        walletCard: wc,
        primaryRule: activeRules.find((r) => r.rule_type === "EXCLUSION") ?? null,
        effectiveReturnPct: 0,
        weightedScore: -1,
        benefitLabel: lang === "en" ? "0% (Excluded)" : "0% (ยกเว้น)",
        shortCondition: lang === "en" ? "Excluded / 0% reward" : "ไม่ร่วมรายการ / ได้ 0%",
        warnings,
        isExcluded: true,
        isPromotedDueToCap: false,
        registrationRequired: false,
        isRegistered: false,
        registrationCode: null,
        registrationChannel: null,
        notes: warnings,
        _hadCappedBonus: false,
      });
      continue;
    }

    // Match candidate non-exclusion rules
    const matchingRules: ActiveCardRule[] = [];
    let cappedLoungeRule: ActiveCardRule | null = null;
    let insuranceBonus = 0;

    for (const r of activeRules) {
      if (r.rule_type === "EXCLUSION") continue;

      // Payment mode check
      if (r.payment_mode !== "ANY" && r.payment_mode !== condition.paymentMode) {
        continue;
      }
      // Currency scope check
      if (merchant.default_currency !== "THB") {
        if (r.currency_scope === "THB_DOMESTIC") continue;
      } else if (merchant.is_foreign_registered) {
        if (r.currency_scope === "THB_DOMESTIC" || r.currency_scope === "NON_THB_FOREIGN") {
          continue;
        }
      } else {
        if (r.currency_scope === "NON_THB_FOREIGN") continue;
      }

      // Min spend check
      if (condition.sampleSpendThb < r.min_spend_per_slip) continue;
      if (r.max_spend_per_slip !== null && condition.sampleSpendThb > r.max_spend_per_slip) {
        continue;
      }
      // Regular price check
      if (r.requires_regular_price && !condition.isRegularPrice) continue;
      // Birthday month check
      if (r.requires_birthday_month && !birthdayActive) continue;
      // Selectable category check (UP2ME)
      if (r.requires_selected_cat) {
        const selectedCode = wc.selected_category_code ?? "";
        const allowedMerchants = UP2ME_CATEGORY_MERCHANTS[selectedCode];
        if (!allowedMerchants || !allowedMerchants.has(merchant.code)) continue;
      }

      // Scope check
      const scopes = scopeMap.get(r.rule_id) ?? [];
      const includes = scopes.filter((s) => s.scope_polarity === "INCLUDE");
      if (isAirportLounge && includes.length === 0) {
        continue;
      }
      if (r.rule_type === "NON_SPEND_PERK" && includes.length === 0) {
        continue;
      }
      if (includes.length > 0) {
        const hasExplicitMerchant = includes.some((s) => s.merchant_id !== null);
        const matched = includes.some(
          (s) =>
            (s.merchant_id !== null && s.merchant_id === merchant.id) ||
            (!hasExplicitMerchant &&
              s.category_id !== null &&
              s.category_id === merchant.category_id) ||
            (s.payment_channel_id !== null &&
              selectedChannel &&
              s.payment_channel_id === selectedChannel.id)
        );
        if (!matched) continue;
      }

      // Insurance tracking for INSURANCE_SAFETY_FIRST
      if (r.rule_type === "INSURANCE") {
        insuranceBonus = Math.max(insuranceBonus, 3.0);
        if (r.notes) notes.push(r.title + " — " + r.notes);
        if (condition.paymentMode !== "FULL_ONLY") continue;
      }

      // Cap check
      if (r.cap_group_id !== null) {
        const capStatus = payload.capStatuses.find(
          (cs) => cs.user_card_id === wc.user_card_id && cs.cap_group_id === r.cap_group_id
        );
        if (capStatus && (capStatus.is_cap_full || capStatus.used_value >= capStatus.cap_value)) {
          hadCappedBonus = true;
          anyCardHadCapFull = true;
          if (isAirportLounge && r.cap_basis === "USAGE_COUNT") {
            if (!cappedLoungeRule || (r.priority_override || 0) > (cappedLoungeRule.priority_override || 0)) {
              cappedLoungeRule = r;
            }
          }
          warnings.push(
            lang === "en"
              ? `Cap full (${capStatus.cap_group_name})`
              : `เต็มเพดานแล้ว (${capStatus.cap_group_name})`
          );
          continue;
        }
      }

      // Registration check
      if (r.requires_registration) {
        const reg = payload.registrations.find(
          (pr) => pr.user_card_id === wc.user_card_id && pr.rule_id === r.rule_id
        );
        const isReg = reg?.status === "REGISTERED";
        if (strategy.ignore_unregistered_promos && !isReg) {
          warnings.push(
            lang === "en"
              ? `Hidden unregistered promo (${r.registration_code ?? r.registration_channel ?? r.title})`
              : `ซ่อนโปรฯ ยังไม่ลงทะเบียน (${r.registration_code ?? r.registration_channel ?? r.title})`
          );
          continue;
        }
      }

      matchingRules.push(r);
    }

    if (matchingRules.length === 0) {
      if (isAirportLounge) {
        if (cappedLoungeRule) {
          rawResults.push({
            walletCard: wc,
            primaryRule: cappedLoungeRule,
            effectiveReturnPct: 0,
            weightedScore: 0,
            benefitLabel:
              lang === "en"
                ? "Quota used up (0 left)"
                : "ใช้สิทธิ์ครบแล้ว (0 ครั้งคงเหลือ)",
            shortCondition: cappedLoungeRule.title,
            warnings,
            isExcluded: false,
            isPromotedDueToCap: false,
            registrationRequired: cappedLoungeRule.requires_registration,
            isRegistered: false,
            registrationCode: cappedLoungeRule.registration_code,
            registrationChannel: cappedLoungeRule.registration_channel,
            notes: cappedLoungeRule.notes ? [cappedLoungeRule.notes] : [],
            _hadCappedBonus: true,
          });
        } else {
          rawResults.push({
            walletCard: wc,
            primaryRule: null,
            effectiveReturnPct: 0,
            weightedScore: -0.5,
            benefitLabel:
              lang === "en"
                ? "No free quota (0x/yr)"
                : "ไม่มีสิทธิ์ฟรี (0 ครั้ง/ปี)",
            shortCondition:
              lang === "en"
                ? "No complimentary lounge visits"
                : "ไม่มีสิทธิ์ห้องรับรองสนามบินฟรีติดบัตร",
            warnings: [],
            isExcluded: false,
            isPromotedDueToCap: false,
            registrationRequired: false,
            isRegistered: false,
            registrationCode: null,
            registrationChannel: null,
            notes: [],
            _hadCappedBonus: false,
          });
        }
      }
      continue;
    }

    // Pick best matching rule for this card
    let bestRule: ActiveCardRule | null = null;
    let bestWeighted = -1;
    let bestEffective = 0;

    for (const r of matchingRules) {
      const eff = getEffectiveReturnPct(r, payload, condition.sampleSpendThb);
      let weighted: number;
      if (isAirportLounge) {
        if (r.cap_basis === "USAGE_COUNT" && r.cap_value !== null) {
          // Free visits ranked deterministically by quota & priority_override regardless of Strategy Mode
          weighted = Number(r.cap_value) * 1000 + (r.priority_override || 0);
        } else {
          // Non-free discount / points-redemption deal (e.g. Coral Lounge): above 0-quota (-0.5), below any free visit (>= 1000)
          weighted = 50 + (r.priority_override || 0);
        }
      } else {
        const mult = getStrategyMultiplier(r, strategy);
        weighted = eff * mult + (r.priority_override || 0) * 0.01;
        if (strategy.strategy_mode === "INSURANCE_SAFETY_FIRST") {
          weighted += insuranceBonus;
        }
      }

      if (weighted > bestWeighted) {
        bestWeighted = weighted;
        bestRule = r;
        bestEffective = eff;
      }
      if (r.notes) notes.push(r.notes);
    }

    if (!bestRule) continue;

    // Fee waiver boost (skip on Airport Lounge so entitlement quota ordering stays exact)
    if (!isAirportLounge) {
      const needsWaiver =
        wc.prioritize_for_waiver ||
        (wc.remaining_waiver_spend_thb !== null && wc.remaining_waiver_spend_thb > 0) ||
        (wc.remaining_waiver_tx_count !== null && wc.remaining_waiver_tx_count > 0);
      if (needsWaiver) {
        const waiverMult = strategy.strategy_mode === "FEE_WAIVER_PUSH" ? 3.0 : 1.0;
        bestWeighted += strategy.waiver_boost_pct * waiverMult;
      }
    }

    const regRow = payload.registrations.find(
      (pr) => pr.user_card_id === wc.user_card_id && pr.rule_id === bestRule.rule_id
    );
    const isRegistered = regRow?.status === "REGISTERED";

    if (bestRule.requires_registration && !isRegistered) {
      const codeHint =
        lang === "en"
          ? bestRule.registration_code
            ? `Code ${bestRule.registration_code}`
            : "Registration required"
          : bestRule.registration_code
          ? `โค้ด ${bestRule.registration_code}`
          : "ต้องลงทะเบียน";
      warnings.push(
        `${codeHint} (${bestRule.registration_channel ?? (lang === "en" ? "App/SMS" : "แอป/SMS")})`
      );
    }

    rawResults.push({
      walletCard: wc,
      primaryRule: bestRule,
      effectiveReturnPct: bestEffective,
      weightedScore: bestWeighted,
      benefitLabel: formatBenefitLabel(bestRule, bestEffective, payload),
      shortCondition: bestRule.title,
      warnings,
      isExcluded: false,
      isPromotedDueToCap: false,
      registrationRequired: bestRule.requires_registration,
      isRegistered,
      registrationCode: bestRule.registration_code,
      registrationChannel: bestRule.registration_channel,
      notes: Array.from(new Set(notes)),
      _hadCappedBonus: hadCappedBonus,
    });
  }

  rawResults.sort((a, b) => b.weightedScore - a.weightedScore);

  // Flag #1 as promoted if a competitor had a full cap
  if (
    rawResults.length > 0 &&
    anyCardHadCapFull &&
    !rawResults[0].isExcluded &&
    !rawResults[0]._hadCappedBonus
  ) {
    rawResults[0].isPromotedDueToCap = true;
  }

  return rawResults.map(({ _hadCappedBonus: _, ...rest }) => rest);
}
