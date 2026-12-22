"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  findBetterUnregisteredPromo,
  isBirthdayMonthActive,
  scoreMerchantCards,
} from "@/lib/scoring";
import type {
  BootstrapPayload,
  Merchant,
  ScenarioCondition,
  WalletCard,
} from "@/lib/types";
import { CardVisual } from "./CardVisual";
import { IconChevron, IconReorder } from "./Icons";

interface TabPickCardProps {
  payload: BootstrapPayload;
  onJumpTab: (tab: "pick" | "cards" | "strategy" | "guide") => void;
  onZoomCard: (card: WalletCard) => void;
  onOpenGreeting: () => void;
  onSavePreferences: (patch: {
    category_order?: string[];
    merchant_order?: Record<string, string[]>;
  }) => Promise<void>;
}

const STRATEGY_CHIP_LABELS: Record<string, { label: string; badgeClass: string }> = {
  BALANCED_EFFECTIVE_VALUE: { label: "⚖️ สมดุลมูลค่าจริง", badgeClass: "badge-mint" },
  CASHBACK_FIRST: { label: "💰 เน้นเงินคืน", badgeClass: "badge-green" },
  POINTS_FIRST: { label: "✨ เน้นพ้อยท์", badgeClass: "badge-purple" },
  FEE_WAIVER_PUSH: { label: "🎯 ปั้นยอดเวฟ", badgeClass: "badge-promo" },
  INSURANCE_SAFETY_FIRST: { label: "🛡️ เน้นประกัน", badgeClass: "badge-info" },
};

const UP2ME_CATEGORY_CODES = new Set([
  "UP2ME_TRAVEL",
  "UP2ME_HEALTH",
  "UP2ME_ENT_IT",
  "UP2ME_SHOPPING",
]);

const ONLINE_PARENT_GROUPS = new Set([
  "STREAMING",
  "ECOMMERCE",
  "CLOUD_AI",
  "FOOD_DELIVERY",
  "OTA",
]);

function getTodayIsoDate(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function getInitialCondition(merchant: Merchant): ScenarioCondition {
  const isOnline =
    ONLINE_PARENT_GROUPS.has(merchant.parent_group ?? "") ||
    [
      "SHOPEE_LAZADA_TIKTOK",
      "YOUTUBE_PREMIUM",
      "STREAMING_APPS",
      "GOOGLE_AI_PRO",
      "GOOGLE_CLOUD",
      "GRABFOOD",
      "TRAVEL_OTA_THB",
      "SONO_HOTELS",
    ].includes(merchant.code);

  return {
    targetDate: getTodayIsoDate(),
    paymentMode: "FULL_ONLY",
    isRegularPrice: true,
    sampleSpendThb: merchant.code === "AIRLINES_PAYSAVE" || merchant.code === "TRAVEL_OTA_THB" ? 5000 : 1000,
    paymentChannelCode: null,
    isInStore: !isOnline,
  };
}

export function TabPickCard({
  payload,
  onJumpTab,
  onZoomCard,
  onOpenGreeting,
  onSavePreferences,
}: TabPickCardProps) {
  const [selectedCategoryCode, setSelectedCategoryCode] = useState<string>("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [isReordering, setIsReordering] = useState(false);
  const [expandedIds, setExpandedIds] = useState<Record<number, boolean>>({});
  const [regHintOpenIds, setRegHintOpenIds] = useState<Record<number, boolean>>({});
  const [localUsageOverrides, setLocalUsageOverrides] = useState<
    Record<string, { used_value: number; is_cap_full: boolean }>
  >({});
  const [savingUsageKeys, setSavingUsageKeys] = useState<Record<string, boolean>>({});
  const [conditionsByMerchant, setConditionsByMerchant] = useState<
    Record<string, ScenarioCondition>
  >({});
  const [dragMerchantCode, setDragMerchantCode] = useState<string | null>(null);
  const catBarRef = useRef<HTMLElement | null>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const updateCatScrollState = useCallback(() => {
    const el = catBarRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 4);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }, []);

  const mainCategories = useMemo(() => {
    const base = payload.categories.filter((c) => !UP2ME_CATEGORY_CODES.has(c.code));
    const customOrder = payload.user.ui_preferences.category_order;
    if (!customOrder || customOrder.length === 0) return base;
    const rank = new Map(customOrder.map((code, i) => [code, i]));
    return [...base].sort(
      (a, b) => (rank.get(a.code) ?? 999) - (rank.get(b.code) ?? 999)
    );
  }, [payload.categories, payload.user.ui_preferences.category_order]);

  const orderedMerchants = useMemo(() => {
    const list =
      selectedCategoryCode === "ALL"
        ? payload.merchants
        : payload.merchants.filter((m) => {
            const cat = payload.categories.find((c) => c.id === m.category_id);
            return cat?.code === selectedCategoryCode;
          });

    const customCodes =
      payload.user.ui_preferences.merchant_order?.[selectedCategoryCode] ?? [];
    if (customCodes.length === 0) return list;
    const rank = new Map(customCodes.map((code, i) => [code, i]));
    return [...list].sort(
      (a, b) => (rank.get(a.code) ?? 999) - (rank.get(b.code) ?? 999)
    );
  }, [
    payload.merchants,
    payload.categories,
    selectedCategoryCode,
    payload.user.ui_preferences.merchant_order,
  ]);

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const isSearchActive = normalizedQuery.length > 0;

  const visibleMerchants = useMemo(() => {
    if (!normalizedQuery) return orderedMerchants;
    return orderedMerchants.filter((m) => {
      const name = m.name.toLowerCase();
      const subtitle = (m.subtitle ?? "").toLowerCase();
      const code = m.code.toLowerCase();
      return (
        name.includes(normalizedQuery) ||
        subtitle.includes(normalizedQuery) ||
        code.includes(normalizedQuery)
      );
    });
  }, [orderedMerchants, normalizedQuery]);

  const anyCapFull = payload.capStatuses.some((c) => c.is_cap_full);
  const birthdayActive = isBirthdayMonthActive(payload);
  const stratChip =
    STRATEGY_CHIP_LABELS[payload.strategy.strategy_mode] ??
    STRATEGY_CHIP_LABELS.BALANCED_EFFECTIVE_VALUE;
  const useWebImages = payload.user.ui_preferences.use_web_images;

  useEffect(() => {
    const el = catBarRef.current;
    if (!el) return;
    updateCatScrollState();

    const onScroll = () => updateCatScrollState();
    const onResize = () => updateCatScrollState();
    const onWheel = (e: WheelEvent) => {
      if (el.scrollWidth <= el.clientWidth) return;
      if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
        e.preventDefault();
        el.scrollLeft += e.deltaY;
      }
    };

    el.addEventListener("scroll", onScroll, { passive: true });
    el.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("resize", onResize);

    const ro =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(() => updateCatScrollState())
        : null;
    ro?.observe(el);

    return () => {
      el.removeEventListener("scroll", onScroll);
      el.removeEventListener("wheel", onWheel);
      window.removeEventListener("resize", onResize);
      ro?.disconnect();
    };
  }, [mainCategories.length, isReordering, updateCatScrollState]);

  function scrollCategories(delta: number) {
    catBarRef.current?.scrollBy({ left: delta, behavior: "smooth" });
  }

  function getUsageState(userCardId: number, capGroupId: number, capValue: number) {
    const key = `${userCardId}:${capGroupId}`;
    const override = localUsageOverrides[key];
    if (override) {
      return {
        used: override.used_value,
        isFull: override.is_cap_full || override.used_value >= capValue,
      };
    }
    const status = payload.capStatuses.find(
      (cs) => cs.user_card_id === userCardId && cs.cap_group_id === capGroupId
    );
    const used = status?.used_value ?? 0;
    const isFull = Boolean(status?.is_cap_full) || used >= capValue;
    return { used, isFull };
  }

  async function saveUsageCount(
    userCardId: number,
    capGroupId: number,
    capValue: number,
    nextUsed: number
  ) {
    const clampedUsed = Math.max(0, Math.min(capValue, Math.floor(nextUsed)));
    const nextFull = clampedUsed >= capValue;
    const key = `${userCardId}:${capGroupId}`;
    const prevState = getUsageState(userCardId, capGroupId, capValue);

    setLocalUsageOverrides((prev) => ({
      ...prev,
      [key]: { used_value: clampedUsed, is_cap_full: nextFull },
    }));
    setSavingUsageKeys((prev) => ({ ...prev, [key]: true }));

    try {
      const headers: Record<string, string> = { "Content-Type": "application/json" };
      if (typeof window !== "undefined") {
        const match = window.location.pathname.match(/^\/u\/([^/]+)/);
        if (match?.[1]) {
          headers["x-budny-token"] = decodeURIComponent(match[1]);
        }
      }
      const res = await fetch("/api/budny/caps", {
        method: "POST",
        headers,
        body: JSON.stringify({
          user_card_id: userCardId,
          cap_group_id: capGroupId,
          used_value: clampedUsed,
          is_cap_full: nextFull,
        }),
      });
      if (!res.ok) throw new Error("Save usage failed");
    } catch {
      setLocalUsageOverrides((prev) => ({
        ...prev,
        [key]: { used_value: prevState.used, is_cap_full: prevState.isFull },
      }));
    } finally {
      setSavingUsageKeys((prev) => ({ ...prev, [key]: false }));
    }
  }

  function getCondition(m: Merchant): ScenarioCondition {
    return conditionsByMerchant[m.code] ?? getInitialCondition(m);
  }

  function updateCondition(m: Merchant, patch: Partial<ScenarioCondition>) {
    const current = getCondition(m);
    setConditionsByMerchant((prev) => ({
      ...prev,
      [m.code]: { ...current, ...patch },
    }));
  }

  async function moveCategory(index: number, delta: -1 | 1) {
    const nextIdx = index + delta;
    if (nextIdx < 0 || nextIdx >= mainCategories.length) return;
    const codes = mainCategories.map((c) => c.code);
    const [item] = codes.splice(index, 1);
    codes.splice(nextIdx, 0, item);
    await onSavePreferences({ category_order: codes });
  }

  async function moveMerchant(index: number, delta: -1 | 1) {
    const nextIdx = index + delta;
    if (nextIdx < 0 || nextIdx >= orderedMerchants.length) return;
    const codes = orderedMerchants.map((m) => m.code);
    const [item] = codes.splice(index, 1);
    codes.splice(nextIdx, 0, item);
    await onSavePreferences({
      merchant_order: {
        ...payload.user.ui_preferences.merchant_order,
        [selectedCategoryCode]: codes,
      },
    });
  }

  async function handleDropMerchant(targetCode: string) {
    if (!dragMerchantCode || dragMerchantCode === targetCode) {
      setDragMerchantCode(null);
      return;
    }
    const codes = orderedMerchants.map((m) => m.code);
    const fromIdx = codes.indexOf(dragMerchantCode);
    const toIdx = codes.indexOf(targetCode);
    if (fromIdx === -1 || toIdx === -1) {
      setDragMerchantCode(null);
      return;
    }
    const [moved] = codes.splice(fromIdx, 1);
    codes.splice(toIdx, 0, moved);
    setDragMerchantCode(null);
    if (typeof navigator !== "undefined" && navigator.vibrate) {
      navigator.vibrate(16);
    }
    await onSavePreferences({
      merchant_order: {
        ...payload.user.ui_preferences.merchant_order,
        [selectedCategoryCode]: codes,
      },
    });
  }

  async function handleResetOrder() {
    await onSavePreferences({
      category_order: [],
      merchant_order: {},
    });
    setIsReordering(false);
  }

  return (
    <div>
      {/* Sticky Header */}
      <header className="sticky-header">
        <div className="header-layout">
          <button
            type="button"
            className="brand-logo-btn"
            aria-label="แสดงหน้าจอต้อนรับ budny"
            data-action="open-greeting"
            onClick={onOpenGreeting}
          >
            <img src="/logo-mark.png" alt="budny" className="brand-logo-thumb" />
          </button>

          <div className="header-right-col">
            <div className="header-top-row">
              <div className="header-status-left">
                {birthdayActive && (
                  <button
                    type="button"
                    className="chip-btn badge-pink"
                    onClick={() => onJumpTab("strategy")}
                  >
                    🎂 เดือนเกิด
                  </button>
                )}
                {anyCapFull && (
                  <button
                    type="button"
                    className="chip-btn badge-warn"
                    onClick={() => onJumpTab("cards")}
                  >
                    ⚠️ มีบัตรเพดานเต็ม
                  </button>
                )}
              </div>

              <button
                type="button"
                className="chip-btn badge-neutral header-user-chip"
                onClick={() => onJumpTab("cards")}
              >
                👤 {payload.user.username}
              </button>
            </div>

            {/* Bottom Row (aligned to bottom beside logo): Strategy (left) & Reorder under Username (right) */}
            <div className="header-sub-row">
              <div className="brand-row">
                <button
                  type="button"
                  className={`chip-btn header-strategy-chip ${stratChip.badgeClass}`}
                  data-action="jump-strategy"
                  onClick={() => onJumpTab("strategy")}
                >
                  {stratChip.label}
                </button>
              </div>

              <div className="header-actions">
                {isReordering ? (
                  <>
                    <button
                      type="button"
                      className="btn-soft btn-sm"
                      data-action="reset-order"
                      onClick={handleResetOrder}
                    >
                      รีเซ็ตลำดับ
                    </button>
                    <button
                      type="button"
                      className="btn-primary-soft btn-sm"
                      data-action="finish-reorder"
                      onClick={() => setIsReordering(false)}
                    >
                      เสร็จสิ้น
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    className="btn-soft btn-sm"
                    data-action="toggle-reorder"
                    onClick={() => setIsReordering(true)}
                  >
                    <IconReorder size={14} />
                    จัดเรียง
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Horizontal Category Pill Bar with Desktop Scroll Controls */}
      <div className="category-bar-wrap">
        {canScrollLeft && (
          <button
            type="button"
            className="cat-scroll-btn is-left"
            aria-label="เลื่อนหมวดหมู่ไปทางซ้าย"
            onClick={() => scrollCategories(-260)}
          >
            ‹
          </button>
        )}
        <nav
          ref={catBarRef}
          className="category-bar"
          aria-label="หมวดหมู่ร้านค้า"
        >
        <button
          type="button"
          className={`cat-pill ${selectedCategoryCode === "ALL" ? "is-active" : ""}`}
          onClick={() => setSelectedCategoryCode("ALL")}
        >
          <span>✨</span>
          <span>ทั้งหมด</span>
        </button>

        {mainCategories.map((cat, idx) => (
          <div key={cat.id} style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
            {isReordering && (
              <button
                type="button"
                className="btn-soft btn-sm"
                aria-label={`เลื่อนหมวด ${cat.name} ไปซ้าย`}
                disabled={idx === 0}
                onClick={() => moveCategory(idx, -1)}
              >
                ‹
              </button>
            )}
            <button
              type="button"
              className={`cat-pill ${selectedCategoryCode === cat.code ? "is-active" : ""}`}
              onClick={() => setSelectedCategoryCode(cat.code)}
            >
              {cat.emoji && <span>{cat.emoji}</span>}
              <span>{cat.name}</span>
            </button>
            {isReordering && (
              <button
                type="button"
                className="btn-soft btn-sm"
                aria-label={`เลื่อนหมวด ${cat.name} ไปขวา`}
                disabled={idx === mainCategories.length - 1}
                onClick={() => moveCategory(idx, 1)}
              >
                ›
              </button>
            )}
          </div>
        ))}
        </nav>
        {canScrollRight && (
          <button
            type="button"
            className="cat-scroll-btn is-right"
            aria-label="เลื่อนหมวดหมู่ไปทางขวา"
            onClick={() => scrollCategories(260)}
          >
            ›
          </button>
        )}
      </div>

      {/* Compact Merchant Search Bar */}
      <div className="merchant-search-wrap">
        <div className="merchant-search-box">
          <svg
            className="merchant-search-icon"
            width="15"
            height="15"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <circle cx="11" cy="11" r="7" />
            <line x1="20" y1="20" x2="16.65" y2="16.65" />
          </svg>
          <input
            type="search"
            className="merchant-search-input"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="ค้นหาร้านค้า..."
            aria-label="ค้นหาร้านค้า"
            data-action="search-merchants"
          />
          {searchQuery.length > 0 && (
            <button
              type="button"
              className="merchant-search-clear"
              onClick={() => setSearchQuery("")}
              aria-label="ล้างคำค้นหา"
            >
              ×
            </button>
          )}
        </div>
      </div>

      {/* Main Feed */}
      <main className="feed-container feed-grid-merchants">
        {visibleMerchants.length === 0 ? (
          <div className="budny-card grid-span-full" style={{ textAlign: "center", padding: "18px 14px" }}>
            <div style={{ fontWeight: 700, fontSize: 15, color: "var(--text-primary)" }}>
              ไม่พบร้านค้าที่ตรงกับคำค้นหา
            </div>
            <div
              style={{
                display: "flex",
                justifyContent: "center",
                flexWrap: "wrap",
                gap: 8,
                marginTop: 10,
              }}
            >
              <button
                type="button"
                className="btn-soft btn-sm"
                onClick={() => setSearchQuery("")}
              >
                ล้างคำค้นหา
              </button>
              {selectedCategoryCode !== "ALL" && (
                <button
                  type="button"
                  className="btn-primary-soft btn-sm"
                  onClick={() => setSelectedCategoryCode("ALL")}
                >
                  ค้นหาในทุกหมวดหมู่
                </button>
              )}
            </div>
          </div>
        ) : (
          visibleMerchants.map((merchant, idx) => {
          const canReorderMerchant = isReordering && !isSearchActive;
          const cond = getCondition(merchant);
          const scored = scoreMerchantCards(merchant, payload, cond);
          if (scored.length === 0) return null;

          const winner = scored[0];
          const backups = scored.slice(1);
          const isLoungeMerchant =
            merchant.code === "AIRPORT_LOUNGE_ALL" ||
            payload.categories.find((c) => c.id === merchant.category_id)?.code ===
              "AIRPORT_LOUNGE";
          const isExpanded = Boolean(expandedIds[merchant.id]);
          const winnerUsageCap =
            isLoungeMerchant &&
            winner.primaryRule?.cap_group_id &&
            winner.primaryRule.cap_basis === "USAGE_COUNT" &&
            winner.primaryRule.cap_value !== null
              ? {
                  capGroupId: winner.primaryRule.cap_group_id,
                  capValue: Number(winner.primaryRule.cap_value),
                }
              : null;
          const winnerUsage = winnerUsageCap
            ? getUsageState(
                winner.walletCard.user_card_id,
                winnerUsageCap.capGroupId,
                winnerUsageCap.capValue
              )
            : null;
          const winnerSavingKey = winnerUsageCap
            ? `${winner.walletCard.user_card_id}:${winnerUsageCap.capGroupId}`
            : "";
          const regPromoHint = findBetterUnregisteredPromo(
            merchant,
            payload,
            cond,
            winner
          );
          const isRegHintOpen = Boolean(regHintOpenIds[merchant.id]);

          const scopedRuleIds = new Set(
            payload.ruleScopes
              .filter(
                (s) =>
                  s.scope_polarity === "INCLUDE" &&
                  (s.merchant_id === merchant.id || s.category_id === merchant.category_id)
              )
              .map((s) => s.rule_id)
          );
          const merchantRules = payload.rules.filter((r) => scopedRuleIds.has(r.rule_id));

          const show2027Toggle = ["MRT_EMV", "BTS", "CAFE_AMAZON", "SEVEN_ELEVEN", "GRAB", "GRABFOOD", "WATSONS", "TRUE_TELECOM"].includes(merchant.code);
          const showRegularPriceToggle =
            ["THE_MALL_DEPT", "GOURMET_MARKET", "POWER_MALL", "HOMEPRO"].includes(merchant.code) ||
            merchantRules.some((r) => r.requires_regular_price);
          const showInstallmentToggle =
            ["HOMEPRO", "IKEA", "THE_MALL_DEPT", "POWER_MALL", "OTHER_DEPT_STORE"].includes(merchant.code) ||
            merchantRules.some((r) => r.payment_mode === "INSTALLMENT_ONLY");
          const showSpendPills =
            ["SEVEN_ELEVEN", "PTT", "BANGCHAK", "GENERAL_RESTAURANT", "AIRLINES_PAYSAVE", "TRAVEL_OTA_THB"].includes(merchant.code) ||
            merchantRules.some((r) => r.min_spend_per_slip >= 500);
          const showTrueMoneyToggle = ["SEVEN_ELEVEN", "TRUE_TELECOM"].includes(merchant.code);

          return (
            <article
              key={merchant.id}
              className={`budny-card ${dragMerchantCode === merchant.code ? "is-dragging" : ""}`}
              draggable={canReorderMerchant}
              onDragStart={() => {
                if (canReorderMerchant) setDragMerchantCode(merchant.code);
              }}
              onDragOver={(e) => {
                if (canReorderMerchant) e.preventDefault();
              }}
              onDrop={() => {
                if (canReorderMerchant) void handleDropMerchant(merchant.code);
              }}
              onDragEnd={() => setDragMerchantCode(null)}
            >
              <div className="card-header-row">
                <div style={{ minWidth: 0 }}>
                  <div className="card-title-row">
                    <h2 className="card-title">{merchant.name}</h2>
                    {regPromoHint && (
                      <button
                        type="button"
                        className={`reg-promo-icon-btn ${isRegHintOpen ? "is-open" : ""}`}
                        aria-label={`มีโปรต้องลงทะเบียนที่คุ้มกว่า: ${regPromoHint.cardName}`}
                        title={`มีโปรฯ ต้องลงทะเบียน: ${regPromoHint.cardName} (${regPromoHint.benefitLabel})`}
                        data-action="toggle-reg-promo-hint"
                        onClick={() =>
                          setRegHintOpenIds((prev) => ({
                            ...prev,
                            [merchant.id]: !isRegHintOpen,
                          }))
                        }
                      >
                        <svg
                          width="13"
                          height="13"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2.2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          aria-hidden="true"
                        >
                          <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
                          <path d="M13.73 21a2 2 0 0 1-3.46 0" />
                        </svg>
                      </button>
                    )}
                  </div>
                  {merchant.subtitle && (
                    <div className="card-subtitle">{merchant.subtitle}</div>
                  )}
                </div>

                <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  {canReorderMerchant ? (
                    <>
                      <button
                        type="button"
                        className="btn-soft btn-sm"
                        disabled={idx === 0}
                        aria-label={`เลื่อน ${merchant.name} ขึ้น`}
                        onClick={() => moveMerchant(idx, -1)}
                      >
                        ↑
                      </button>
                      <button
                        type="button"
                        className="btn-soft btn-sm"
                        disabled={idx === visibleMerchants.length - 1}
                        aria-label={`เลื่อน ${merchant.name} ลง`}
                        onClick={() => moveMerchant(idx, 1)}
                      >
                        ↓
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      className="expand-hint-btn"
                      data-action="toggle-merchant-expand"
                      onClick={() =>
                        setExpandedIds((prev) => ({
                          ...prev,
                          [merchant.id]: !isExpanded,
                        }))
                      }
                    >
                      <span>{isExpanded ? "ซ่อน" : "ดูเพิ่มเติม"}</span>
                      <IconChevron rotated={isExpanded} size={15} />
                    </button>
                  )}
                </div>
              </div>

              {regPromoHint && isRegHintOpen && (
                <div className="reg-promo-callout" role="note">
                  <div className="reg-promo-callout-body">
                    <div className="reg-promo-callout-title">
                      โปรฯ ต้องลงทะเบียน: <strong>{regPromoHint.cardName}</strong> ·{" "}
                      <span>{regPromoHint.benefitLabel}</span>
                    </div>
                    <div className="reg-promo-callout-desc">
                      {regPromoHint.ruleTitle}
                      {(regPromoHint.registrationCode || regPromoHint.registrationChannel) && (
                        <>
                          {" "}
                          (
                          {regPromoHint.registrationCode
                            ? `โค้ด ${regPromoHint.registrationCode}`
                            : "ต้องลงทะเบียน"}
                          {regPromoHint.registrationChannel
                            ? ` · ${regPromoHint.registrationChannel}`
                            : ""}
                          )
                        </>
                      )}
                    </div>
                  </div>
                  <button
                    type="button"
                    className="btn-soft btn-sm reg-promo-jump-btn"
                    onClick={() => onJumpTab("cards")}
                  >
                    ไปลงทะเบียน
                  </button>
                </div>
              )}

              {/* Condition Pills */}
              {(show2027Toggle || showRegularPriceToggle || showInstallmentToggle || showSpendPills || showTrueMoneyToggle) && (
                <div className="condition-pills">
                  {show2027Toggle && (
                    <>
                      <button
                        type="button"
                        className={`cond-pill ${cond.targetDate.startsWith("2026") ? "is-active" : ""}`}
                        onClick={() => updateCondition(merchant, { targetDate: "2026-12-17" })}
                      >
                        เรท 2026
                      </button>
                      <button
                        type="button"
                        className={`cond-pill ${cond.targetDate.startsWith("2027") ? "is-active" : ""}`}
                        onClick={() => updateCondition(merchant, { targetDate: "2027-01-05" })}
                      >
                        เรท 2027+
                      </button>
                    </>
                  )}

                  {showRegularPriceToggle && (
                    <>
                      <button
                        type="button"
                        className={`cond-pill ${cond.isRegularPrice ? "is-active" : ""}`}
                        onClick={() => updateCondition(merchant, { isRegularPrice: true })}
                      >
                        ราคาปกติ
                      </button>
                      <button
                        type="button"
                        className={`cond-pill ${!cond.isRegularPrice ? "is-active" : ""}`}
                        onClick={() => updateCondition(merchant, { isRegularPrice: false })}
                      >
                        สินค้าลดราคา
                      </button>
                    </>
                  )}

                  {showInstallmentToggle && (
                    <>
                      <button
                        type="button"
                        className={`cond-pill ${cond.paymentMode === "FULL_ONLY" ? "is-active" : ""}`}
                        onClick={() => updateCondition(merchant, { paymentMode: "FULL_ONLY" })}
                      >
                        จ่ายเต็ม
                      </button>
                      <button
                        type="button"
                        className={`cond-pill ${cond.paymentMode === "INSTALLMENT_ONLY" ? "is-active" : ""}`}
                        onClick={() =>
                          updateCondition(merchant, {
                            paymentMode: "INSTALLMENT_ONLY",
                            sampleSpendThb: 10000,
                          })
                        }
                      >
                        ผ่อน 0%
                      </button>
                    </>
                  )}

                  {showSpendPills && (
                    <>
                      <button
                        type="button"
                        className={`cond-pill ${cond.sampleSpendThb < 1000 ? "is-active" : ""}`}
                        onClick={() => updateCondition(merchant, { sampleSpendThb: 500 })}
                      >
                        ยอด &lt; 1,000 บ.
                      </button>
                      <button
                        type="button"
                        className={`cond-pill ${cond.sampleSpendThb >= 1000 && cond.sampleSpendThb < 5000 ? "is-active" : ""}`}
                        onClick={() => updateCondition(merchant, { sampleSpendThb: 1000 })}
                      >
                        &gt;= 1,000 บ.
                      </button>
                      {(merchant.code === "AIRLINES_PAYSAVE" || merchant.code === "TRAVEL_OTA_THB") && (
                        <button
                          type="button"
                          className={`cond-pill ${cond.sampleSpendThb >= 5000 ? "is-active" : ""}`}
                          onClick={() => updateCondition(merchant, { sampleSpendThb: 5000 })}
                        >
                          &gt;= 5,000 บ.
                        </button>
                      )}
                    </>
                  )}

                  {showTrueMoneyToggle && (
                    <>
                      <button
                        type="button"
                        className={`cond-pill ${cond.paymentChannelCode === null ? "is-active" : ""}`}
                        onClick={() => updateCondition(merchant, { paymentChannelCode: null })}
                      >
                        แตะ/ตัดบัตรตรง
                      </button>
                      <button
                        type="button"
                        className={`cond-pill ${cond.paymentChannelCode === "TRUEMONEY_DIRECT" ? "is-active" : ""}`}
                        onClick={() =>
                          updateCondition(merchant, { paymentChannelCode: "TRUEMONEY_DIRECT" })
                        }
                      >
                        ผ่าน TrueMoney
                      </button>
                    </>
                  )}
                </div>
              )}

              {/* Always-Visible #1 Winner */}
              <div className="winner-row">
                <CardVisual
                  cardCode={winner.walletCard.card_code}
                  cardName={winner.walletCard.card_name}
                  issuerBank={winner.walletCard.issuer_bank}
                  network={winner.walletCard.network}
                  imageUrl={winner.walletCard.effective_image_url}
                  useWebImages={useWebImages}
                  size="md"
                  onClick={() => onZoomCard(winner.walletCard)}
                />

                <div className="winner-info">
                  <div className="winner-name">{winner.walletCard.display_card_label}</div>
                  <div className="winner-badges">
                    <span
                      className={`benefit-badge ${
                        winner.isExcluded
                          ? "badge-warn"
                          : isLoungeMerchant && winner.primaryRule === null
                          ? "badge-neutral"
                          : isLoungeMerchant && winner.primaryRule?.cap_basis === "USAGE_COUNT"
                          ? "badge-green"
                          : isLoungeMerchant && winner.primaryRule?.cap_basis !== "USAGE_COUNT"
                          ? "badge-promo"
                          : winner.primaryRule?.rule_type === "POINTS"
                          ? "badge-purple"
                          : winner.primaryRule?.rule_type === "INSTANT_DISCOUNT"
                          ? "badge-promo"
                          : "badge-green"
                      }`}
                    >
                      {winner.benefitLabel}
                    </span>

                    {winner.isPromotedDueToCap && (
                      <span className="benefit-badge badge-mint">👉 ใช้ใบนี้แทน</span>
                    )}

                    {winner.registrationRequired && (
                      <span
                        className={`benefit-badge ${
                          winner.isRegistered ? "badge-mint" : "badge-promo"
                        }`}
                      >
                        {winner.isRegistered
                          ? "✓ ลงทะเบียนแล้ว"
                          : `โค้ด ${winner.registrationCode ?? "ลงทะเบียน"}`}
                      </span>
                    )}
                  </div>
                  <div className="short-condition">{winner.shortCondition}</div>
                  {winnerUsageCap && winnerUsage && (
                    <div
                      className="counter-row"
                      style={{ marginTop: 8, gap: 6, flexWrap: "wrap" }}
                    >
                      <span
                        className={`benefit-badge ${
                          winnerUsage.isFull ? "badge-warn" : "badge-mint"
                        }`}
                        style={{ fontSize: 12.5 }}
                      >
                        ใช้ไป {winnerUsage.used}/{winnerUsageCap.capValue} ครั้ง
                        {winnerUsage.isFull
                          ? " (ครบสิทธิ์)"
                          : ` · เหลือ ${winnerUsageCap.capValue - winnerUsage.used}`}
                      </span>
                      <div style={{ display: "inline-flex", gap: 4, alignItems: "center" }}>
                        <button
                          type="button"
                          className="btn-soft btn-sm"
                          disabled={winnerUsage.used <= 0 || Boolean(savingUsageKeys[winnerSavingKey])}
                          aria-label={`ลดจำนวนครั้งที่ใช้ ${winner.walletCard.display_card_label}`}
                          onClick={() =>
                            void saveUsageCount(
                              winner.walletCard.user_card_id,
                              winnerUsageCap.capGroupId,
                              winnerUsageCap.capValue,
                              winnerUsage.used - 1
                            )
                          }
                        >
                          −
                        </button>
                        <button
                          type="button"
                          className="btn-primary-soft btn-sm"
                          disabled={winnerUsage.isFull || Boolean(savingUsageKeys[winnerSavingKey])}
                          onClick={() =>
                            void saveUsageCount(
                              winner.walletCard.user_card_id,
                              winnerUsageCap.capGroupId,
                              winnerUsageCap.capValue,
                              winnerUsage.used + 1
                            )
                          }
                        >
                          + ใช้สิทธิ์
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {isLoungeMerchant && winner.notes.length > 0 && (
                <div className="notes-box" style={{ marginTop: 10 }}>
                  <strong>เงื่อนไขหลัก:</strong> {winner.notes[0]}
                </div>
              )}

              {/* Inline Warning Banner */}
              {(winner.warnings.length > 0 || merchant.is_foreign_registered) && (
                <div className="inline-warning">
                  {merchant.is_foreign_registered && (
                    <div>
                      ⚠️ ร้านค้าจดทะเบียนต่างประเทศ: ยอดสกุลบาทอาจถูกบัตรบางใบคิดเป็น 0%
                    </div>
                  )}
                  {winner.warnings.map((w, i) => (
                    <div key={i}>• {w}</div>
                  ))}
                </div>
              )}

              {/* Expand on Click: Backups & Full Notes */}
              {isExpanded && (
                <div className="expanded-section">
                  {winner.notes.length > 0 && (
                    <div className="notes-box">
                      <strong>เงื่อนไขละเอียด:</strong>
                      {winner.notes.map((n, i) => (
                        <div key={i} style={{ marginTop: 4 }}>
                          • {n}
                        </div>
                      ))}
                    </div>
                  )}

                  {backups.length > 0 && (
                    <div>
                      <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 6, color: "var(--text-secondary)" }}>
                        {isLoungeMerchant
                          ? `ลำดับสิทธิ์บัตรที่ถืออยู่ทั้งหมด (${backups.length})`
                          : `บัตรทางเลือกสำรอง (${backups.length})`}
                      </div>
                      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                        {backups.map((b, bIdx) => {
                          const bCap =
                            isLoungeMerchant &&
                            b.primaryRule?.cap_group_id &&
                            b.primaryRule.cap_basis === "USAGE_COUNT" &&
                            b.primaryRule.cap_value !== null
                              ? {
                                  capGroupId: b.primaryRule.cap_group_id,
                                  capValue: Number(b.primaryRule.cap_value),
                                }
                              : null;
                          const bUsage = bCap
                            ? getUsageState(
                                b.walletCard.user_card_id,
                                bCap.capGroupId,
                                bCap.capValue
                              )
                            : null;
                          const bSavingKey = bCap
                            ? `${b.walletCard.user_card_id}:${bCap.capGroupId}`
                            : "";
                          const isZeroQuota =
                            isLoungeMerchant && b.primaryRule === null;

                          return (
                            <div key={b.walletCard.user_card_id} className="backup-row">
                              <div className="backup-rank">#{bIdx + 2}</div>
                              <CardVisual
                                cardCode={b.walletCard.card_code}
                                cardName={b.walletCard.card_name}
                                issuerBank={b.walletCard.issuer_bank}
                                network={b.walletCard.network}
                                imageUrl={b.walletCard.effective_image_url}
                                useWebImages={useWebImages}
                                size="sm"
                                onClick={() => onZoomCard(b.walletCard)}
                              />
                              <div style={{ flex: 1, minWidth: 0 }}>
                                <div style={{ fontWeight: 700, fontSize: 15 }}>
                                  {b.walletCard.display_card_label}
                                </div>
                                <div style={{ display: "flex", flexWrap: "wrap", gap: 4, marginTop: 3 }}>
                                  <span
                                    className={`benefit-badge ${
                                      b.isExcluded
                                        ? "badge-warn"
                                        : isZeroQuota
                                        ? "badge-neutral"
                                        : isLoungeMerchant && bUsage?.isFull
                                        ? "badge-warn"
                                        : "badge-info"
                                    }`}
                                    style={{ fontSize: 13 }}
                                  >
                                    {b.benefitLabel}
                                  </span>
                                </div>
                                <div style={{ fontSize: 13.5, color: "var(--text-secondary)", marginTop: 4 }}>
                                  {b.shortCondition}
                                </div>
                                {isLoungeMerchant && b.notes.length > 0 && (
                                  <div style={{ fontSize: 12.5, color: "var(--text-muted)", marginTop: 3 }}>
                                    {b.notes[0]}
                                  </div>
                                )}
                                {bCap && bUsage && (
                                  <div
                                    className="counter-row"
                                    style={{ marginTop: 6, gap: 6, flexWrap: "wrap" }}
                                  >
                                    <span
                                      className={`benefit-badge ${
                                        bUsage.isFull ? "badge-warn" : "badge-mint"
                                      }`}
                                      style={{ fontSize: 12 }}
                                    >
                                      ใช้ไป {bUsage.used}/{bCap.capValue} ครั้ง
                                      {bUsage.isFull
                                        ? " (ครบสิทธิ์)"
                                        : ` · เหลือ ${bCap.capValue - bUsage.used}`}
                                    </span>
                                    <div style={{ display: "inline-flex", gap: 4 }}>
                                      <button
                                        type="button"
                                        className="btn-soft btn-sm"
                                        disabled={bUsage.used <= 0 || Boolean(savingUsageKeys[bSavingKey])}
                                        aria-label={`ลดจำนวนครั้งที่ใช้ ${b.walletCard.display_card_label}`}
                                        onClick={() =>
                                          void saveUsageCount(
                                            b.walletCard.user_card_id,
                                            bCap.capGroupId,
                                            bCap.capValue,
                                            bUsage.used - 1
                                          )
                                        }
                                      >
                                        −
                                      </button>
                                      <button
                                        type="button"
                                        className="btn-primary-soft btn-sm"
                                        disabled={bUsage.isFull || Boolean(savingUsageKeys[bSavingKey])}
                                        onClick={() =>
                                          void saveUsageCount(
                                            b.walletCard.user_card_id,
                                            bCap.capGroupId,
                                            bCap.capValue,
                                            bUsage.used + 1
                                          )
                                        }
                                      >
                                        + ใช้สิทธิ์
                                      </button>
                                    </div>
                                  </div>
                                )}
                                {b.warnings.length > 0 && (
                                  <div style={{ fontSize: 13, color: "var(--warn-text)", marginTop: 3 }}>
                                    {b.warnings[0]}
                                  </div>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </article>
          );
        })
        )}
      </main>
    </div>
  );
}
