"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  getCategoryShortLabel,
  getMerchantDisplay,
  MERCHANT_EN_LABELS,
  PARENT_GROUP_LABELS_I18N,
  STRATEGY_CHIP_LABELS_I18N,
  type UiLang,
} from "@/lib/i18n";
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
import {
  CategoryDuotoneIcon,
  IconArrowRight,
  IconBell,
  IconBirthday,
  IconCardStack,
  IconCheck,
  IconChevron,
  IconClock,
  IconClose,
  IconReorder,
  IconSearch,
  IconStar,
  IconUser,
  IconWarning,
  LangSwitchPill,
  StrategyDuotoneIcon,
} from "./Icons";

interface TabPickCardProps {
  payload: BootstrapPayload;
  lang: UiLang;
  onChangeLang: (next: UiLang) => void;
  onJumpTab: (tab: "pick" | "cards" | "strategy" | "guide") => void;
  onZoomCard: (card: WalletCard) => void;
  onOpenGreeting: () => void;
  onSavePreferences: (patch: {
    category_order?: string[];
    merchant_order?: Record<string, string[]>;
  }) => Promise<void>;
  onTogglePinMerchant: (merchantId: number, shouldPin: boolean) => Promise<void>;
}

const CATCH_ALL_MERCHANT_CODES = new Set([
  "GENERAL_RESTAURANT",
  "HOSPITAL_CLINIC",
  "GENERAL_INSURANCE",
  "GENERAL_DOMESTIC",
  "OTHER_DEPT_STORE",
  "OTHER_SUPERMARKET",
  "AIRLINES_GENERAL",
]);

const RECENT_MERCHANTS_STORAGE_KEY = "budny_recent_merchants_v1";
const MAX_RECENT_MERCHANTS = 5;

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
  lang,
  onChangeLang,
  onJumpTab,
  onZoomCard,
  onOpenGreeting,
  onSavePreferences,
  onTogglePinMerchant,
}: TabPickCardProps) {
  const [selectedCategoryCode, setSelectedCategoryCode] = useState<string>("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [focusedMerchantId, setFocusedMerchantId] = useState<number | null>(null);
  const [showMoreByCategory, setShowMoreByCategory] = useState<Record<string, boolean>>({});
  const [recentMerchantIds, setRecentMerchantIds] = useState<number[]>([]);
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

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(RECENT_MERCHANTS_STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as unknown;
      if (Array.isArray(parsed)) {
        setRecentMerchantIds(
          parsed
            .map((v) => Number(v))
            .filter((n) => Number.isInteger(n) && n > 0)
            .slice(0, MAX_RECENT_MERCHANTS)
        );
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  const recordRecentMerchant = useCallback((merchantId: number) => {
    setRecentMerchantIds((prev) => {
      const next = [merchantId, ...prev.filter((id) => id !== merchantId)].slice(
        0,
        MAX_RECENT_MERCHANTS
      );
      try {
        window.localStorage.setItem(RECENT_MERCHANTS_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  }, []);

  const pinnedIdSet = useMemo(
    () => new Set(payload.pinnedMerchantIds ?? []),
    [payload.pinnedMerchantIds]
  );

  const merchantById = useMemo(
    () => new Map(payload.merchants.map((m) => [m.id, m])),
    [payload.merchants]
  );

  const pinnedMerchants = useMemo(
    () =>
      (payload.pinnedMerchantIds ?? [])
        .map((id) => merchantById.get(id))
        .filter((m): m is Merchant => Boolean(m)),
    [payload.pinnedMerchantIds, merchantById]
  );

  const recentMerchants = useMemo(
    () =>
      recentMerchantIds
        .filter((id) => !pinnedIdSet.has(id))
        .map((id) => merchantById.get(id))
        .filter((m): m is Merchant => Boolean(m)),
    [recentMerchantIds, pinnedIdSet, merchantById]
  );

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const isSearchActive = normalizedQuery.length > 0;
  const searchTokens = useMemo(
    () => (normalizedQuery ? normalizedQuery.split(/\s+/).filter(Boolean) : []),
    [normalizedQuery]
  );

  // Global Instant Search across ALL categories & aliases (search_keywords + English overrides)
  const searchResults = useMemo(() => {
    if (searchTokens.length === 0) return [];
    return payload.merchants.filter((m) => {
      const en = MERCHANT_EN_LABELS[m.code];
      const hay = `${m.name} ${m.subtitle ?? ""} ${en?.name ?? ""} ${en?.subtitle ?? ""} ${m.code} ${m.search_keywords ?? ""}`.toLowerCase();
      return searchTokens.every((token) => hay.includes(token));
    });
  }, [payload.merchants, searchTokens]);

  const focusedMerchant =
    focusedMerchantId !== null ? merchantById.get(focusedMerchantId) ?? null : null;

  const isFeaturedOrCatchAll = useCallback(
    (m: Merchant) =>
      Boolean(m.is_featured) ||
      CATCH_ALL_MERCHANT_CODES.has(m.code) ||
      pinnedIdSet.has(m.id),
    [pinnedIdSet]
  );

  const hasCustomOrder =
    (payload.user.ui_preferences.merchant_order?.[selectedCategoryCode]?.length ?? 0) > 0;

  const primaryMerchants = useMemo(() => {
    const base = orderedMerchants.filter((m) => isFeaturedOrCatchAll(m));
    if (hasCustomOrder) return base;
    // Float pinned merchants to the top when no custom order overrides this category
    return [...base].sort((a, b) => {
      const ap = pinnedIdSet.has(a.id) ? 0 : 1;
      const bp = pinnedIdSet.has(b.id) ? 0 : 1;
      return ap - bp;
    });
  }, [orderedMerchants, isFeaturedOrCatchAll, hasCustomOrder, pinnedIdSet]);

  const expandableMerchants = useMemo(
    () => orderedMerchants.filter((m) => !isFeaturedOrCatchAll(m)),
    [orderedMerchants, isFeaturedOrCatchAll]
  );

  const groupedExpandable = useMemo(() => {
    const groups = new Map<string, Merchant[]>();
    for (const m of expandableMerchants) {
      const key = m.parent_group ?? "OTHER";
      const arr = groups.get(key) ?? [];
      arr.push(m);
      groups.set(key, arr);
    }
    return Array.from(groups.entries()).sort(([a], [b]) =>
      (PARENT_GROUP_LABELS_I18N[a]?.[lang] ?? a).localeCompare(
        PARENT_GROUP_LABELS_I18N[b]?.[lang] ?? b,
        lang === "en" ? "en" : "th"
      )
    );
  }, [expandableMerchants, lang]);

  const isMoreOpen = Boolean(showMoreByCategory[selectedCategoryCode]);
  const visibleMerchants = isSearchActive ? searchResults : primaryMerchants;

  const anyCapFull = payload.capStatuses.some((c) => c.is_cap_full);
  const birthdayActive = isBirthdayMonthActive(payload);
  const stratChip =
    STRATEGY_CHIP_LABELS_I18N[payload.strategy.strategy_mode] ??
    STRATEGY_CHIP_LABELS_I18N.BALANCED_EFFECTIVE_VALUE;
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
            aria-label={lang === "en" ? "Open budny welcome screen" : "แสดงหน้าจอต้อนรับ budny"}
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
                    <IconBirthday size={15} />
                    <span>{lang === "en" ? "Birthday" : "เดือนเกิด"}</span>
                  </button>
                )}
                {anyCapFull && (
                  <button
                    type="button"
                    className="chip-btn badge-warn"
                    onClick={() => onJumpTab("cards")}
                  >
                    <IconWarning size={15} />
                    <span>{lang === "en" ? "Cap full" : "มีบัตรเพดานเต็ม"}</span>
                  </button>
                )}
              </div>

              <button
                type="button"
                className="chip-btn badge-neutral header-user-chip"
                onClick={() => onJumpTab("cards")}
              >
                <IconUser size={15} />
                <span>{payload.user.username}</span>
              </button>
            </div>

            {/* Bottom Row (aligned to bottom beside logo): Strategy (left) & Language + Reorder (right) */}
            <div className="header-sub-row">
              <div className="brand-row">
                <button
                  type="button"
                  className={`chip-btn header-strategy-chip ${stratChip.badgeClass}`}
                  data-action="jump-strategy"
                  onClick={() => onJumpTab("strategy")}
                >
                  <StrategyDuotoneIcon mode={payload.strategy.strategy_mode} size={15} />
                  <span>{stratChip[lang]}</span>
                </button>
              </div>

              <div className="header-actions">
                <LangSwitchPill lang={lang} onChange={onChangeLang} />
                {isReordering ? (
                  <>
                    <button
                      type="button"
                      className="btn-soft btn-sm"
                      data-action="reset-order"
                      onClick={handleResetOrder}
                    >
                      {lang === "en" ? "Reset" : "รีเซ็ตลำดับ"}
                    </button>
                    <button
                      type="button"
                      className="btn-primary-soft btn-sm"
                      data-action="finish-reorder"
                      onClick={() => setIsReordering(false)}
                    >
                      {lang === "en" ? "Done" : "เสร็จสิ้น"}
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
                    {lang === "en" ? "Reorder" : "จัดเรียง"}
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Global Instant Search Bar (searches all categories & aliases) */}
      <div className="merchant-search-wrap">
        <div className="merchant-search-box">
          <IconSearch size={15} className="merchant-search-icon" />
          <input
            type="search"
            className="merchant-search-input"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              if (e.target.value.trim()) setFocusedMerchantId(null);
            }}
            placeholder={
              lang === "en"
                ? "Search all merchants (TH / EN / alias)..."
                : "ค้นหาร้านค้าทุกหมวด (ไทย/Eng/ชื่อย่อ)..."
            }
            aria-label={lang === "en" ? "Search merchants" : "ค้นหาร้านค้า"}
            data-action="search-merchants"
          />
          {isSearchActive && (
            <span className="search-count-badge">
              {lang === "en" ? `${searchResults.length} found` : `พบ ${searchResults.length}`}
            </span>
          )}
          {searchQuery.length > 0 && (
            <button
              type="button"
              className="merchant-search-clear"
              onClick={() => setSearchQuery("")}
              aria-label={lang === "en" ? "Clear search" : "ล้างคำค้นหา"}
            >
              <IconClose size={11} />
            </button>
          )}
        </div>
      </div>

      {/* Pinned & Recent Merchants Row above Category Bar */}
      {(pinnedMerchants.length > 0 || recentMerchants.length > 0) && !isSearchActive && (
        <div
          className="quick-merchants-bar"
          aria-label={lang === "en" ? "Pinned and recent merchants" : "ร้านค้าที่ปักหมุดและใช้งานล่าสุด"}
        >
          {pinnedMerchants.map((m) => {
            const disp = getMerchantDisplay(m, lang);
            return (
              <div
                key={`pin-${m.id}`}
                className={`quick-chip is-pinned ${focusedMerchantId === m.id ? "is-active" : ""}`}
              >
                <button
                  type="button"
                  className="quick-chip-main"
                  onClick={() => {
                    const next = focusedMerchantId === m.id ? null : m.id;
                    setFocusedMerchantId(next);
                    if (next !== null) recordRecentMerchant(m.id);
                  }}
                >
                  <IconStar size={13} />
                  <span>{disp.name}</span>
                </button>
                <button
                  type="button"
                  className="quick-chip-unpin"
                  aria-label={lang === "en" ? `Unpin ${disp.name}` : `เลิกปักหมุด ${disp.name}`}
                  onClick={() => void onTogglePinMerchant(m.id, false)}
                >
                  <IconClose size={11} />
                </button>
              </div>
            );
          })}
          {recentMerchants.map((m) => {
            const disp = getMerchantDisplay(m, lang);
            return (
              <button
                key={`recent-${m.id}`}
                type="button"
                className={`quick-chip is-recent ${focusedMerchantId === m.id ? "is-active" : ""}`}
                onClick={() => {
                  const next = focusedMerchantId === m.id ? null : m.id;
                  setFocusedMerchantId(next);
                  if (next !== null) recordRecentMerchant(m.id);
                }}
              >
                <IconClock size={13} />
                <span>{disp.name}</span>
              </button>
            );
          })}
        </div>
      )}

      {/* Horizontal Category Pill Bar with Desktop Scroll Controls */}
      <div className="category-bar-wrap">
        {canScrollLeft && (
          <button
            type="button"
            className="cat-scroll-btn is-left"
            aria-label={lang === "en" ? "Scroll categories left" : "เลื่อนหมวดหมู่ไปทางซ้าย"}
            onClick={() => scrollCategories(-260)}
          >
            <IconChevron size={15} rotateDeg={90} />
          </button>
        )}
        <nav
          ref={catBarRef}
          className="category-bar"
          aria-label={lang === "en" ? "Merchant categories" : "หมวดหมู่ร้านค้า"}
        >
        <button
          type="button"
          className={`cat-pill ${selectedCategoryCode === "ALL" && !focusedMerchant ? "is-active" : ""}`}
          onClick={() => {
            setSelectedCategoryCode("ALL");
            setFocusedMerchantId(null);
          }}
        >
          <CategoryDuotoneIcon code="ALL" size={16} />
          <span>{getCategoryShortLabel("ALL", "ทั้งหมด", lang)}</span>
        </button>

        {mainCategories.map((cat, idx) => {
          const shortName = getCategoryShortLabel(cat.code, cat.name, lang);
          return (
            <div key={cat.id} style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
              {isReordering && (
                <button
                  type="button"
                  className="btn-soft btn-sm"
                  aria-label={
                    lang === "en"
                      ? `Move ${shortName} left`
                      : `เลื่อนหมวด ${shortName} ไปซ้าย`
                  }
                  disabled={idx === 0}
                  onClick={() => moveCategory(idx, -1)}
                >
                  <IconChevron size={15} rotateDeg={90} />
                </button>
              )}
              <button
                type="button"
                className={`cat-pill ${selectedCategoryCode === cat.code && !focusedMerchant ? "is-active" : ""}`}
                onClick={() => {
                  setSelectedCategoryCode(cat.code);
                  setFocusedMerchantId(null);
                }}
              >
                <CategoryDuotoneIcon code={cat.code} size={16} />
                <span>{shortName}</span>
              </button>
              {isReordering && (
                <button
                  type="button"
                  className="btn-soft btn-sm"
                  aria-label={
                    lang === "en"
                      ? `Move ${shortName} right`
                      : `เลื่อนหมวด ${shortName} ไปขวา`
                  }
                  disabled={idx === mainCategories.length - 1}
                  onClick={() => moveCategory(idx, 1)}
                >
                  <IconChevron size={15} rotateDeg={-90} />
                </button>
              )}
            </div>
          );
        })}
        </nav>
        {canScrollRight && (
          <button
            type="button"
            className="cat-scroll-btn is-right"
            aria-label={lang === "en" ? "Scroll categories right" : "เลื่อนหมวดหมู่ไปทางขวา"}
            onClick={() => scrollCategories(260)}
          >
            <IconChevron size={15} rotateDeg={-90} />
          </button>
        )}
      </div>

      {/* Main Feed */}
      <main className="feed-container feed-grid-merchants">
        {focusedMerchant && !isSearchActive && (
          <div className="grid-span-full" style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
            <span style={{ fontSize: 13.5, color: "var(--text-secondary)", fontWeight: 600 }}>
              {lang === "en" ? "Showing selected merchant: " : "กำลังแสดงร้านที่เลือก: "}
              <strong>{getMerchantDisplay(focusedMerchant, lang).name}</strong>
            </span>
            <button
              type="button"
              className="btn-soft btn-sm"
              onClick={() => setFocusedMerchantId(null)}
            >
              {lang === "en" ? "Show all" : "แสดงทั้งหมด"}
            </button>
          </div>
        )}

        {(focusedMerchant && !isSearchActive ? [focusedMerchant] : visibleMerchants).length === 0 ? (
          <div className="budny-card grid-span-full" style={{ textAlign: "center", padding: "18px 14px" }}>
            <div style={{ fontWeight: 700, fontSize: 15, color: "var(--text-primary)" }}>
              {lang === "en"
                ? "No merchants match your search"
                : "ไม่พบร้านค้าที่ตรงกับคำค้นหา"}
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
                {lang === "en" ? "Clear search" : "ล้างคำค้นหา"}
              </button>
            </div>
          </div>
        ) : (
          (focusedMerchant && !isSearchActive ? [focusedMerchant] : visibleMerchants).map((merchant, idx, list) => {
          const canReorderMerchant =
            isReordering && !isSearchActive && !focusedMerchant && isFeaturedOrCatchAll(merchant);
          const isPinned = pinnedIdSet.has(merchant.id);
          const cond = getCondition(merchant);
          const scored = scoreMerchantCards(merchant, payload, cond);
          if (scored.length === 0) return null;

          const winner = scored[0];
          const backups = scored.slice(1);
          const hasExpandableContent = backups.length > 0 || winner.notes.length > 0;
          const merchantDisplay = getMerchantDisplay(merchant, lang);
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
                    <h2 className="card-title">{merchantDisplay.name}</h2>
                    <button
                      type="button"
                      className={`pin-merchant-btn ${isPinned ? "is-pinned" : ""}`}
                      aria-label={
                        isPinned
                          ? lang === "en"
                            ? `Unpin ${merchantDisplay.name}`
                            : `เลิกปักหมุด ${merchantDisplay.name}`
                          : lang === "en"
                          ? `Pin ${merchantDisplay.name}`
                          : `ปักหมุด ${merchantDisplay.name}`
                      }
                      title={
                        isPinned
                          ? lang === "en"
                            ? "Unpin merchant"
                            : "เลิกปักหมุดร้านค้า"
                          : lang === "en"
                          ? "Pin merchant to top"
                          : "ปักหมุดร้านค้าไว้ด้านบน"
                      }
                      data-action="toggle-pin-merchant"
                      onClick={() => {
                        recordRecentMerchant(merchant.id);
                        void onTogglePinMerchant(merchant.id, !isPinned);
                      }}
                    >
                      <IconStar size={14} style={{ opacity: isPinned ? 1 : 0.38 }} />
                    </button>
                    {regPromoHint && (
                      <button
                        type="button"
                        className={`reg-promo-icon-btn ${isRegHintOpen ? "is-open" : ""}`}
                        aria-label={
                          lang === "en"
                            ? `Better promo requires registration: ${regPromoHint.cardName}`
                            : `มีโปรต้องลงทะเบียนที่คุ้มกว่า: ${regPromoHint.cardName}`
                        }
                        title={
                          lang === "en"
                            ? `Registration required: ${regPromoHint.cardName} (${regPromoHint.benefitLabel})`
                            : `มีโปรฯ ต้องลงทะเบียน: ${regPromoHint.cardName} (${regPromoHint.benefitLabel})`
                        }
                        data-action="toggle-reg-promo-hint"
                        onClick={() =>
                          setRegHintOpenIds((prev) => ({
                            ...prev,
                            [merchant.id]: !isRegHintOpen,
                          }))
                        }
                      >
                        <IconBell size={14} />
                      </button>
                    )}
                  </div>
                  {merchantDisplay.subtitle && (
                    <div className="card-subtitle">{merchantDisplay.subtitle}</div>
                  )}
                </div>

                <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  {canReorderMerchant ? (
                    <>
                      <button
                        type="button"
                        className="btn-soft btn-sm"
                        disabled={idx === 0}
                        aria-label={
                          lang === "en"
                            ? `Move ${merchantDisplay.name} up`
                            : `เลื่อน ${merchantDisplay.name} ขึ้น`
                        }
                        onClick={() => moveMerchant(idx, -1)}
                      >
                        ↑
                      </button>
                      <button
                        type="button"
                        className="btn-soft btn-sm"
                        disabled={idx === list.length - 1}
                        aria-label={
                          lang === "en"
                            ? `Move ${merchantDisplay.name} down`
                            : `เลื่อน ${merchantDisplay.name} ลง`
                        }
                        onClick={() => moveMerchant(idx, 1)}
                      >
                        ↓
                      </button>
                    </>
                  ) : hasExpandableContent ? (
                    <button
                      type="button"
                      className={`expand-hint-btn ${isExpanded ? "is-open" : ""}`}
                      data-action="toggle-merchant-expand"
                      aria-expanded={isExpanded}
                      onClick={() => {
                        recordRecentMerchant(merchant.id);
                        setExpandedIds((prev) => ({
                          ...prev,
                          [merchant.id]: !isExpanded,
                        }));
                      }}
                    >
                      {isExpanded ? (
                        <span>{lang === "en" ? "Less" : "ย่อ"}</span>
                      ) : backups.length > 0 ? (
                        <>
                          <IconCardStack size={13} />
                          <span>
                            {lang === "en"
                              ? `+${backups.length} alt`
                              : `+${backups.length} ใบ`}
                          </span>
                        </>
                      ) : (
                        <span>{lang === "en" ? "Details" : "เงื่อนไข"}</span>
                      )}
                      <IconChevron rotated={isExpanded} size={14} />
                    </button>
                  ) : null}
                </div>
              </div>

              {regPromoHint && isRegHintOpen && (
                <div className="reg-promo-callout" role="note">
                  <div className="reg-promo-callout-body">
                    <div className="reg-promo-callout-title">
                      {lang === "en" ? "Promo requires registration: " : "โปรฯ ต้องลงทะเบียน: "}
                      <strong>{regPromoHint.cardName}</strong> ·{" "}
                      <span>{regPromoHint.benefitLabel}</span>
                    </div>
                    <div className="reg-promo-callout-desc">
                      {regPromoHint.ruleTitle}
                      {(regPromoHint.registrationCode || regPromoHint.registrationChannel) && (
                        <>
                          {" "}
                          (
                          {regPromoHint.registrationCode
                            ? lang === "en"
                              ? `Code ${regPromoHint.registrationCode}`
                              : `โค้ด ${regPromoHint.registrationCode}`
                            : lang === "en"
                            ? "Register"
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
                    {lang === "en" ? "Register" : "ไปลงทะเบียน"}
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
                        {lang === "en" ? "2026 Rate" : "เรท 2026"}
                      </button>
                      <button
                        type="button"
                        className={`cond-pill ${cond.targetDate.startsWith("2027") ? "is-active" : ""}`}
                        onClick={() => updateCondition(merchant, { targetDate: "2027-01-05" })}
                      >
                        {lang === "en" ? "2027+ Rate" : "เรท 2027+"}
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
                        {lang === "en" ? "Regular price" : "ราคาปกติ"}
                      </button>
                      <button
                        type="button"
                        className={`cond-pill ${!cond.isRegularPrice ? "is-active" : ""}`}
                        onClick={() => updateCondition(merchant, { isRegularPrice: false })}
                      >
                        {lang === "en" ? "Discounted" : "สินค้าลดราคา"}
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
                        {lang === "en" ? "Pay in full" : "จ่ายเต็ม"}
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
                        {lang === "en" ? "0% Install." : "ผ่อน 0%"}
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
                        {lang === "en" ? "< ฿1,000" : "ยอด < 1,000 บ."}
                      </button>
                      <button
                        type="button"
                        className={`cond-pill ${cond.sampleSpendThb >= 1000 && cond.sampleSpendThb < 5000 ? "is-active" : ""}`}
                        onClick={() => updateCondition(merchant, { sampleSpendThb: 1000 })}
                      >
                        {lang === "en" ? ">= ฿1,000" : ">= 1,000 บ."}
                      </button>
                      {(merchant.code === "AIRLINES_PAYSAVE" || merchant.code === "TRAVEL_OTA_THB") && (
                        <button
                          type="button"
                          className={`cond-pill ${cond.sampleSpendThb >= 5000 ? "is-active" : ""}`}
                          onClick={() => updateCondition(merchant, { sampleSpendThb: 5000 })}
                        >
                          {lang === "en" ? ">= ฿5,000" : ">= 5,000 บ."}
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
                        {lang === "en" ? "Direct card" : "แตะ/ตัดบัตรตรง"}
                      </button>
                      <button
                        type="button"
                        className={`cond-pill ${cond.paymentChannelCode === "TRUEMONEY_DIRECT" ? "is-active" : ""}`}
                        onClick={() =>
                          updateCondition(merchant, { paymentChannelCode: "TRUEMONEY_DIRECT" })
                        }
                      >
                        {lang === "en" ? "Via TrueMoney" : "ผ่าน TrueMoney"}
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
                      <span className="benefit-badge badge-mint">
                        <IconArrowRight size={13} />
                        <span>{lang === "en" ? "Use instead" : "ใช้ใบนี้แทน"}</span>
                      </span>
                    )}

                    {winner.registrationRequired && (
                      <span
                        className={`benefit-badge ${
                          winner.isRegistered ? "badge-mint" : "badge-promo"
                        }`}
                      >
                        {winner.isRegistered
                          ? (
                            <>
                              <IconCheck size={13} />
                              <span>{lang === "en" ? "Registered" : "ลงทะเบียนแล้ว"}</span>
                            </>
                          )
                          : lang === "en"
                          ? `Code ${winner.registrationCode ?? "Req."}`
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
                        {lang === "en" ? (
                          <>
                            Used {winnerUsage.used}/{winnerUsageCap.capValue}
                            {winnerUsage.isFull
                              ? " (Full)"
                              : ` · ${winnerUsageCap.capValue - winnerUsage.used} left`}
                          </>
                        ) : (
                          <>
                            ใช้ไป {winnerUsage.used}/{winnerUsageCap.capValue} ครั้ง
                            {winnerUsage.isFull
                              ? " (ครบสิทธิ์)"
                              : ` · เหลือ ${winnerUsageCap.capValue - winnerUsage.used}`}
                          </>
                        )}
                      </span>
                      <div style={{ display: "inline-flex", gap: 4, alignItems: "center" }}>
                        <button
                          type="button"
                          className="btn-soft btn-sm"
                          disabled={winnerUsage.used <= 0 || Boolean(savingUsageKeys[winnerSavingKey])}
                          aria-label={
                            lang === "en"
                              ? `Decrease usage for ${winner.walletCard.display_card_label}`
                              : `ลดจำนวนครั้งที่ใช้ ${winner.walletCard.display_card_label}`
                          }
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
                          {lang === "en" ? "+ Use 1x" : "+ ใช้สิทธิ์"}
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {isLoungeMerchant && winner.notes.length > 0 && (
                <div className="notes-box" style={{ marginTop: 10 }}>
                  <strong>{lang === "en" ? "Key terms:" : "เงื่อนไขหลัก:"}</strong> {winner.notes[0]}
                </div>
              )}

              {/* Inline Warning Banner */}
              {(winner.warnings.length > 0 || merchant.is_foreign_registered) && (
                <div className="inline-warning">
                  {merchant.is_foreign_registered && (
                    <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                      <IconWarning size={14} />
                      <span>
                        {lang === "en"
                          ? "Foreign-registered merchant: THB charges may earn 0% on some cards"
                          : "ร้านค้าจดทะเบียนต่างประเทศ: ยอดสกุลบาทอาจถูกบัตรบางใบคิดเป็น 0%"}
                      </span>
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
                      <strong>{lang === "en" ? "Full terms:" : "เงื่อนไขละเอียด:"}</strong>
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
                          ? lang === "en"
                            ? `Other held cards (${backups.length})`
                            : `ลำดับสิทธิ์บัตรที่ถืออยู่ทั้งหมด (${backups.length})`
                          : lang === "en"
                          ? `Backup cards (${backups.length})`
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
                                      {lang === "en" ? (
                                        <>
                                          Used {bUsage.used}/{bCap.capValue}
                                          {bUsage.isFull
                                            ? " (Full)"
                                            : ` · ${bCap.capValue - bUsage.used} left`}
                                        </>
                                      ) : (
                                        <>
                                          ใช้ไป {bUsage.used}/{bCap.capValue} ครั้ง
                                          {bUsage.isFull
                                            ? " (ครบสิทธิ์)"
                                            : ` · เหลือ ${bCap.capValue - bUsage.used}`}
                                        </>
                                      )}
                                    </span>
                                    <div style={{ display: "inline-flex", gap: 4 }}>
                                      <button
                                        type="button"
                                        className="btn-soft btn-sm"
                                        disabled={bUsage.used <= 0 || Boolean(savingUsageKeys[bSavingKey])}
                                        aria-label={
                                          lang === "en"
                                            ? `Decrease usage for ${b.walletCard.display_card_label}`
                                            : `ลดจำนวนครั้งที่ใช้ ${b.walletCard.display_card_label}`
                                        }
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
                                        {lang === "en" ? "+ Use 1x" : "+ ใช้สิทธิ์"}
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

        {/* Collapsible Non-Featured Participating Merchants grouped by parent_group */}
        {!isSearchActive && !focusedMerchant && expandableMerchants.length > 0 && (
          <>
            <div className="grid-span-full" style={{ marginTop: 2 }}>
              <button
                type="button"
                className="btn-soft expand-more-merchants-btn"
                data-action="toggle-more-merchants"
                onClick={() =>
                  setShowMoreByCategory((prev) => ({
                    ...prev,
                    [selectedCategoryCode]: !isMoreOpen,
                  }))
                }
              >
                <span>
                  {isMoreOpen
                    ? lang === "en"
                      ? `Hide promo merchants (${expandableMerchants.length})`
                      : `ย่อร้านร่วมโปร (${expandableMerchants.length} ร้าน)`
                    : lang === "en"
                    ? `Other promo merchants (+${expandableMerchants.length})`
                    : `ร้านร่วมโปรอื่น (+${expandableMerchants.length} ร้าน)`}
                </span>
                <IconChevron rotated={isMoreOpen} size={15} />
              </button>
            </div>

            {isMoreOpen &&
              groupedExpandable.map(([groupKey, items]) => (
                <div key={groupKey} className="budny-card grid-span-full merchant-group-card">
                  <div className="merchant-group-heading">
                    <span>{PARENT_GROUP_LABELS_I18N[groupKey]?.[lang] ?? groupKey}</span>
                    <span className="chip-btn badge-neutral" style={{ minHeight: 24, padding: "2px 8px", fontSize: 12 }}>
                      {lang === "en" ? `${items.length} places` : `${items.length} ร้าน`}
                    </span>
                  </div>
                  <div className="merchant-group-grid">
                    {items.map((m) => {
                      const cond = getCondition(m);
                      const scored = scoreMerchantCards(m, payload, cond);
                      const top = scored[0];
                      const isPinned = pinnedIdSet.has(m.id);
                      const mDisp = getMerchantDisplay(m, lang);
                      return (
                        <div key={m.id} className="merchant-mini-item">
                          <div className="merchant-mini-top">
                            <button
                              type="button"
                              className="merchant-mini-title-btn"
                              onClick={() => {
                                recordRecentMerchant(m.id);
                                setFocusedMerchantId(m.id);
                                window.scrollTo({ top: 0, behavior: "smooth" });
                              }}
                            >
                              <div className="merchant-mini-name">{mDisp.name}</div>
                              {mDisp.subtitle && (
                                <div className="merchant-mini-sub">{mDisp.subtitle}</div>
                              )}
                            </button>
                            <button
                              type="button"
                              className={`pin-merchant-btn ${isPinned ? "is-pinned" : ""}`}
                              aria-label={
                                isPinned
                                  ? lang === "en"
                                    ? `Unpin ${mDisp.name}`
                                    : `เลิกปักหมุด ${mDisp.name}`
                                  : lang === "en"
                                  ? `Pin ${mDisp.name}`
                                  : `ปักหมุด ${mDisp.name}`
                              }
                              onClick={() => {
                                recordRecentMerchant(m.id);
                                void onTogglePinMerchant(m.id, !isPinned);
                              }}
                            >
                              <IconStar size={14} style={{ opacity: isPinned ? 1 : 0.38 }} />
                            </button>
                          </div>
                          {top && (
                            <div className="merchant-mini-best">
                              <span className="merchant-mini-card">{top.walletCard.display_card_label}</span>
                              <span
                                className={`benefit-badge ${
                                  top.isExcluded ? "badge-warn" : "badge-mint"
                                }`}
                                style={{ fontSize: 11.5, padding: "2px 7px" }}
                              >
                                {top.benefitLabel}
                              </span>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
          </>
        )}
      </main>
    </div>
  );
}
