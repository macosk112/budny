"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { getUiLang, type UiLang } from "@/lib/i18n";
import type { BootstrapPayload, CapStatus, CurrencyValuation, UserStrategy, WalletCard } from "@/lib/types";
import { CardZoomModal } from "./CardZoomModal";
import { GreetingSplash } from "./GreetingSplash";
import {
  IconBookNote,
  IconCheck,
  IconSliders,
  IconSparkCard,
  IconWallet,
  IconWifiOffline,
} from "./Icons";
import { TabGuide } from "./TabGuide";
import { TabMyCards } from "./TabMyCards";
import { TabPickCard } from "./TabPickCard";
import { TabStrategy } from "./TabStrategy";

const DEFAULT_CACHE_KEY = "budny_neon_cache_v1";

type TabId = "pick" | "cards" | "strategy" | "guide";

function getCacheKey(accessToken?: string): string {
  return accessToken ? `budny_neon_cache_v1_u_${accessToken.slice(0, 10)}` : DEFAULT_CACHE_KEY;
}

function saveCache(data: BootstrapPayload, cacheKey: string) {
  try {
    localStorage.setItem(cacheKey, JSON.stringify(data));
  } catch {
    // Ignore storage quota errors
  }
}

function readCache(cacheKey: string): BootstrapPayload | null {
  try {
    const raw = localStorage.getItem(cacheKey);
    return raw ? (JSON.parse(raw) as BootstrapPayload) : null;
  } catch {
    return null;
  }
}

function getPeriodKey(resetPeriod: string): string {
  const now = new Date();
  const y = now.getUTCFullYear();
  const m = String(now.getUTCMonth() + 1).padStart(2, "0");
  const d = String(now.getUTCDate()).padStart(2, "0");
  if (resetPeriod === "DAILY") return `${y}-${m}-${d}`;
  if (resetPeriod === "YEARLY") return `${y}`;
  if (resetPeriod === "CAMPAIGN") return "CAMPAIGN";
  return `${y}-${m}`;
}

interface BudnyAppProps {
  accessToken?: string;
}

export function BudnyApp({ accessToken }: BudnyAppProps = {}) {
  const cacheKey = getCacheKey(accessToken);

  const apiHeaders = useCallback(
    (extra?: Record<string, string>): Record<string, string> => {
      const headers: Record<string, string> = { ...(extra ?? {}) };
      if (accessToken) {
        headers["x-budny-token"] = accessToken;
      }
      return headers;
    },
    [accessToken]
  );

  const [payload, setPayload] = useState<BootstrapPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [offlineFallback, setOfflineFallback] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<TabId>("pick");
  const [visitedTabs, setVisitedTabs] = useState<Record<TabId, boolean>>({
    pick: true,
    cards: false,
    strategy: false,
    guide: false,
  });
  const [manualGreeting, setManualGreeting] = useState(false);
  const [zoomedCard, setZoomedCard] = useState<WalletCard | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const payloadRef = useRef<BootstrapPayload | null>(null);
  payloadRef.current = payload;
  const lang: UiLang = getUiLang(payload);
  const langRef = useRef<UiLang>("th");
  langRef.current = lang;

  const activeTabRef = useRef<TabId>("pick");
  const visitedTabsRef = useRef<Set<TabId>>(new Set(["pick"]));
  const tabScrollYRef = useRef<Record<TabId, number>>({
    pick: 0,
    cards: 0,
    strategy: 0,
    guide: 0,
  });
  const isSwitchingTabRef = useRef(false);

  const toastTimerRef = useRef<number | null>(null);
  const cardDebounceRef = useRef<Record<number, number>>({});
  const cardPendingPatchRef = useRef<Record<number, Record<string, unknown>>>({});
  const strategyDebounceRef = useRef<number | null>(null);
  const strategyPendingPatchRef = useRef<Record<string, unknown>>({});

  useEffect(() => {
    const onScroll = () => {
      if (!isSwitchingTabRef.current) {
        tabScrollYRef.current[activeTabRef.current] = window.scrollY;
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handleSelectTab = useCallback((nextTab: TabId) => {
    if (nextTab === activeTabRef.current) return;
    tabScrollYRef.current[activeTabRef.current] = window.scrollY;
    isSwitchingTabRef.current = true;
    if (!visitedTabsRef.current.has(nextTab)) {
      tabScrollYRef.current[nextTab] = 0;
      visitedTabsRef.current.add(nextTab);
      setVisitedTabs((prev) => ({ ...prev, [nextTab]: true }));
    }
    activeTabRef.current = nextTab;
    setActiveTab(nextTab);
  }, []);

  useLayoutEffect(() => {
    const targetY = tabScrollYRef.current[activeTab] ?? 0;
    window.scrollTo(0, targetY);
    const raf = window.requestAnimationFrame(() => {
      window.scrollTo(0, targetY);
      isSwitchingTabRef.current = false;
    });
    return () => window.cancelAnimationFrame(raf);
  }, [activeTab]);

  const showToast = useCallback((message: string) => {
    setToast(message);
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToast((prev) => (prev === message ? null : prev));
    }, 1800);
  }, []);

  const fetchBootstrap = useCallback(async () => {
    setErrorMsg(null);
    const cached = readCache(cacheKey);
    if (cached && !payloadRef.current) {
      setPayload(cached);
    }

    try {
      const res = await fetch("/api/budny/bootstrap", {
        cache: "no-store",
        headers: apiHeaders(),
      });
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }
      const data = (await res.json()) as BootstrapPayload;
      setPayload(data);
      setOfflineFallback(false);
      saveCache(data, cacheKey);
    } catch (err) {
      if (cached || payloadRef.current) {
        setOfflineFallback(true);
      } else {
        setErrorMsg(
          err instanceof Error
            ? err.message
            : langRef.current === "en"
            ? "Could not connect to Neon Database"
            : "ไม่สามารถเชื่อมต่อ Neon Database ได้"
        );
      }
    } finally {
      setLoading(false);
    }
  }, [cacheKey, apiHeaders]);

  useEffect(() => {
    fetchBootstrap();
  }, [fetchBootstrap]);

  // Preload card face images during the ~1s greeting screen into browser cache
  useEffect(() => {
    if (!payload || !payload.user.ui_preferences.use_web_images) return;
    for (const card of payload.wallet) {
      if (card.effective_image_url) {
        const img = new window.Image();
        img.referrerPolicy = "no-referrer";
        img.src = card.effective_image_url;
      }
    }
  }, [payload?.wallet, payload?.user.ui_preferences.use_web_images]);

  const applyOptimistic = useCallback(
    (updater: (prev: BootstrapPayload) => BootstrapPayload): BootstrapPayload | null => {
      const previous = payloadRef.current;
      if (!previous) return null;
      const next = updater(previous);
      payloadRef.current = next;
      setPayload(next);
      saveCache(next, cacheKey);
      return previous;
    },
    [cacheKey]
  );

  async function persistCardPatch(
    userCardId: number,
    patch: Record<string, unknown>,
    previous: BootstrapPayload | null
  ) {
    try {
      const res = await fetch("/api/budny/cards", {
        method: "PATCH",
        headers: apiHeaders({ "Content-Type": "application/json" }),
        body: JSON.stringify({ user_card_id: userCardId, ...patch }),
      });
      if (!res.ok) throw new Error("Save failed");
    } catch {
      if (previous) {
        setPayload(previous);
        saveCache(previous, cacheKey);
      }
      showToast(langRef.current === "en" ? "Failed to save card" : "บันทึกข้อมูลบัตรไม่สำเร็จ");
    }
  }

  async function handleUpdateCard(
    userCardId: number,
    patch: Record<string, unknown>
  ) {
    const previous = applyOptimistic((prev) => ({
      ...prev,
      wallet: prev.wallet.map((card) => {
        if (card.user_card_id !== userCardId) return card;
        const updated: WalletCard = { ...card, ...patch } as WalletCard;
        if (patch.ytd_spend_thb !== undefined && card.waiver_spend_target) {
          updated.remaining_waiver_spend_thb = Math.max(
            0,
            card.waiver_spend_target - Number(patch.ytd_spend_thb)
          );
        }
        if (patch.ytd_tx_count !== undefined && card.waiver_tx_target) {
          updated.remaining_waiver_tx_count = Math.max(
            0,
            card.waiver_tx_target - Number(patch.ytd_tx_count)
          );
        }
        if (patch.selected_category_id !== undefined) {
          const cat = prev.categories.find((c) => c.id === patch.selected_category_id);
          updated.selected_category_code = cat?.code ?? null;
          updated.selected_category_name = cat?.name ?? null;
        }
        if (patch.custom_image_url !== undefined) {
          updated.effective_image_url =
            (patch.custom_image_url as string | null) ?? card.effective_image_url;
        }
        return updated;
      }),
    }));

    const isCounterOnly =
      Object.keys(patch).every((k) => k === "ytd_spend_thb" || k === "ytd_tx_count");

    if (isCounterOnly) {
      cardPendingPatchRef.current[userCardId] = {
        ...(cardPendingPatchRef.current[userCardId] ?? {}),
        ...patch,
      };
      if (cardDebounceRef.current[userCardId]) {
        window.clearTimeout(cardDebounceRef.current[userCardId]);
      }
      cardDebounceRef.current[userCardId] = window.setTimeout(() => {
        const merged = cardPendingPatchRef.current[userCardId];
        delete cardPendingPatchRef.current[userCardId];
        void persistCardPatch(userCardId, merged, previous);
      }, 350);
      return;
    }

    showToast(langRef.current === "en" ? "Card updated" : "อัปเดตบัตรแล้ว");
    void persistCardPatch(userCardId, patch, previous);
  }

  async function handleToggleCapFull(
    userCardId: number,
    capGroupId: number,
    isCapFull: boolean
  ) {
    const previous = applyOptimistic((prev) => {
      const existing = prev.capStatuses.find(
        (cs) => cs.user_card_id === userCardId && cs.cap_group_id === capGroupId
      );
      if (existing) {
        return {
          ...prev,
          capStatuses: prev.capStatuses.map((cs) =>
            cs.user_card_id === userCardId && cs.cap_group_id === capGroupId
              ? { ...cs, is_cap_full: isCapFull, updated_at: new Date().toISOString() }
              : cs
          ),
        };
      }
      const cg = prev.capGroups.find((g) => g.id === capGroupId);
      const wc = prev.wallet.find((w) => w.user_card_id === userCardId);
      if (!cg || !wc) return prev;
      const inserted: CapStatus = {
        cap_usage_id: Date.now(),
        user_id: prev.user.id,
        user_card_id: userCardId,
        card_name: wc.card_name,
        cap_group_id: capGroupId,
        cap_group_code: cg.code,
        cap_group_name: cg.name,
        cap_basis: cg.cap_basis,
        cap_value: cg.cap_value,
        reset_period: cg.reset_period,
        period_key: getPeriodKey(cg.reset_period),
        used_value: 0,
        remaining_value: cg.cap_value,
        is_cap_full: isCapFull,
        updated_at: new Date().toISOString(),
      };
      return {
        ...prev,
        capStatuses: [...prev.capStatuses, inserted],
      };
    });

    showToast(
      isCapFull
        ? langRef.current === "en"
          ? "Marked as cap full"
          : "ตั้งเพดานเต็มแล้ว"
        : langRef.current === "en"
        ? "Cap reset to active"
        : "เปิดใช้เพดานปกติแล้ว"
    );

    try {
      const res = await fetch("/api/budny/caps", {
        method: "POST",
        headers: apiHeaders({ "Content-Type": "application/json" }),
        body: JSON.stringify({
          user_card_id: userCardId,
          cap_group_id: capGroupId,
          is_cap_full: isCapFull,
        }),
      });
      if (!res.ok) throw new Error("Save failed");
    } catch {
      if (previous) {
        setPayload(previous);
        saveCache(previous, cacheKey);
      }
      showToast(
        langRef.current === "en" ? "Failed to update cap status" : "อัปเดตสถานะเพดานไม่สำเร็จ"
      );
    }
  }

  async function handleToggleRegistration(
    userCardId: number,
    ruleId: number,
    registered: boolean
  ) {
    const status = registered ? "REGISTERED" : "PENDING";
    const previous = applyOptimistic((prev) => {
      const exists = prev.registrations.some(
        (r) => r.user_card_id === userCardId && r.rule_id === ruleId
      );
      if (exists) {
        return {
          ...prev,
          registrations: prev.registrations.map((r) =>
            r.user_card_id === userCardId && r.rule_id === ruleId
              ? { ...r, status, registered_at: new Date().toISOString() }
              : r
          ),
        };
      }
      return {
        ...prev,
        registrations: [
          ...prev.registrations,
          {
            id: Date.now(),
            user_card_id: userCardId,
            rule_id: ruleId,
            status,
            registered_at: new Date().toISOString(),
          },
        ],
      };
    });

    showToast(
      registered
        ? langRef.current === "en"
          ? "Marked as registered"
          : "บันทึกการลงทะเบียนแล้ว"
        : langRef.current === "en"
        ? "Registration cleared"
        : "ยกเลิกสถานะลงทะเบียนแล้ว"
    );

    try {
      const res = await fetch("/api/budny/registrations", {
        method: "POST",
        headers: apiHeaders({ "Content-Type": "application/json" }),
        body: JSON.stringify({
          user_card_id: userCardId,
          rule_id: ruleId,
          status,
        }),
      });
      if (!res.ok) throw new Error("Save failed");
    } catch {
      if (previous) {
        setPayload(previous);
        saveCache(previous, cacheKey);
      }
      showToast(
        langRef.current === "en"
          ? "Failed to update registration"
          : "อัปเดตการลงทะเบียนไม่สำเร็จ"
      );
    }
  }

  async function persistStrategyPatch(
    patch: Record<string, unknown>,
    previous: BootstrapPayload | null
  ) {
    try {
      const res = await fetch("/api/budny/strategy", {
        method: "PATCH",
        headers: apiHeaders({ "Content-Type": "application/json" }),
        body: JSON.stringify(patch),
      });
      if (!res.ok) throw new Error("Save failed");
    } catch {
      if (previous) {
        setPayload(previous);
        saveCache(previous, cacheKey);
      }
      showToast(langRef.current === "en" ? "Failed to save strategy" : "บันทึกกลยุทธ์ไม่สำเร็จ");
    }
  }

  async function handleUpdateStrategy(patch: Record<string, unknown>) {
    const previous = applyOptimistic((prev) => {
      let nextStrategy: UserStrategy = prev.strategy;
      let nextValuations: CurrencyValuation[] = prev.valuations;
      let nextUser = prev.user;

      const stratPatch: Partial<UserStrategy> = {};
      if (patch.strategy_mode !== undefined) {
        stratPatch.strategy_mode = patch.strategy_mode as UserStrategy["strategy_mode"];
      }
      for (const k of [
        "instant_discount_weight",
        "cashback_weight",
        "points_weight",
        "coupon_weight",
        "waiver_boost_pct",
        "only_carried_cards_in_store",
        "ignore_unregistered_promos",
      ] as const) {
        if (patch[k] !== undefined) {
          (stratPatch as Record<string, unknown>)[k] = patch[k];
        }
      }
      if (Object.keys(stratPatch).length > 0) {
        nextStrategy = { ...prev.strategy, ...stratPatch };
      }

      if (patch.valuation && typeof patch.valuation === "object") {
        const v = patch.valuation as {
          currency_id: number;
          valuation_mode: CurrencyValuation["valuation_mode"];
          thb_per_unit: number;
        };
        nextValuations = prev.valuations.map((item) =>
          item.currency_id === v.currency_id
            ? { ...item, valuation_mode: v.valuation_mode, thb_per_unit: v.thb_per_unit }
            : item
        );
      }

      if (patch.birth_month !== undefined) {
        nextUser = { ...nextUser, birth_month: patch.birth_month as number | null };
      }
      if (patch.ui_preferences && typeof patch.ui_preferences === "object") {
        nextUser = {
          ...nextUser,
          ui_preferences: {
            ...nextUser.ui_preferences,
            ...(patch.ui_preferences as Partial<typeof nextUser.ui_preferences>),
          },
        };
      }

      return {
        ...prev,
        strategy: nextStrategy,
        valuations: nextValuations,
        user: nextUser,
      };
    });

    const isStepper =
      patch.valuation !== undefined ||
      Object.keys(patch).some(
        (k) => k.endsWith("_weight") || k === "waiver_boost_pct"
      );

    if (isStepper) {
      strategyPendingPatchRef.current = {
        ...strategyPendingPatchRef.current,
        ...patch,
      };
      if (strategyDebounceRef.current) {
        window.clearTimeout(strategyDebounceRef.current);
      }
      strategyDebounceRef.current = window.setTimeout(() => {
        const merged = strategyPendingPatchRef.current;
        strategyPendingPatchRef.current = {};
        void persistStrategyPatch(merged, previous);
      }, 350);
      return;
    }

    showToast(langRef.current === "en" ? "Settings saved" : "บันทึกการตั้งค่าแล้ว");
    void persistStrategyPatch(patch, previous);
  }

  async function handleMonthlyReset() {
    const previous = applyOptimistic((prev) => ({
      ...prev,
      capStatuses: prev.capStatuses.map((cs) => ({
        ...cs,
        used_value: 0,
        remaining_value: cs.cap_value,
        is_cap_full: false,
        updated_at: new Date().toISOString(),
      })),
      registrations: prev.registrations.map((reg) => {
        const rule = prev.rules.find((r) => r.rule_id === reg.rule_id);
        if (rule?.rule_code === "CARDX_ULTRA_ECOUPON_100") {
          return { ...reg, status: "PENDING" };
        }
        return reg;
      }),
    }));

    showToast(langRef.current === "en" ? "Monthly reset complete" : "รีเซ็ตขึ้นเดือนใหม่เรียบร้อย");

    try {
      const res = await fetch("/api/budny/monthly-reset", {
        method: "POST",
        headers: apiHeaders(),
      });
      if (!res.ok) throw new Error("Reset failed");
    } catch {
      if (previous) {
        setPayload(previous);
        saveCache(previous, cacheKey);
      }
      showToast(langRef.current === "en" ? "Monthly reset failed" : "รีเซ็ตไม่สำเร็จ");
    }
  }

  async function handleTogglePinMerchant(merchantId: number, shouldPin: boolean) {
    const previous = applyOptimistic((prev) => {
      const current = prev.pinnedMerchantIds ?? [];
      const next = shouldPin
        ? [merchantId, ...current.filter((id) => id !== merchantId)]
        : current.filter((id) => id !== merchantId);
      return {
        ...prev,
        pinnedMerchantIds: next,
      };
    });

    showToast(
      shouldPin
        ? langRef.current === "en"
          ? "Merchant pinned"
          : "ปักหมุดร้านค้าแล้ว"
        : langRef.current === "en"
        ? "Merchant unpinned"
        : "เลิกปักหมุดร้านค้าแล้ว"
    );

    try {
      const res = await fetch("/api/merchants/pin", {
        method: shouldPin ? "POST" : "DELETE",
        headers: apiHeaders({ "Content-Type": "application/json" }),
        body: JSON.stringify({ merchant_id: merchantId }),
      });
      if (!res.ok) throw new Error("Pin toggle failed");
    } catch {
      if (previous) {
        setPayload(previous);
        saveCache(previous, cacheKey);
      }
      showToast(
        langRef.current === "en" ? "Failed to update pin" : "อัปเดตการปักหมุดไม่สำเร็จ"
      );
    }
  }

  async function handleSavePreferences(prefPatch: Record<string, unknown>) {
    await handleUpdateStrategy({ ui_preferences: prefPatch });
  }

  async function handleChangeLang(nextLang: UiLang) {
    langRef.current = nextLang;
    await handleSavePreferences({ lang: nextLang });
  }

  async function handleSaveZoomCardImage(
    userCardId: number,
    url: string | null
  ) {
    setZoomedCard(null);
    await handleUpdateCard(userCardId, { custom_image_url: url });
  }

  return (
    <div className="app-outer">
      <GreetingSplash
        isReady={!loading || Boolean(payload)}
        manualOpen={manualGreeting}
        onDismissManual={() => setManualGreeting(false)}
        lang={lang}
      />

      <div className="app-shell">
        {offlineFallback && (
          <div className="inline-warning" style={{ margin: "10px 16px 0", display: "flex", alignItems: "center", gap: 6 }}>
            <IconWifiOffline size={16} />
            <span>
              {lang === "en"
                ? "Offline mode: showing latest cached data"
                : "โหมดออฟไลน์: กำลังแสดงข้อมูลล่าสุดจากแคชในเครื่อง"}
            </span>
          </div>
        )}

        {errorMsg && !payload ? (
          <div className="feed-container" style={{ marginTop: 40 }}>
            <div className="budny-card" style={{ textAlign: "center" }}>
              <h2 className="card-title">
                {lang === "en"
                  ? "Database connection failed"
                  : "เชื่อมต่อฐานข้อมูลไม่สำเร็จ"}
              </h2>
              <div className="card-subtitle" style={{ marginTop: 6 }}>
                {errorMsg}
              </div>
              <button
                type="button"
                className="btn-primary-soft"
                style={{ marginTop: 14 }}
                onClick={fetchBootstrap}
              >
                {lang === "en" ? "Retry" : "ลองเชื่อมต่อใหม่"}
              </button>
            </div>
          </div>
        ) : loading && !payload ? (
          <div className="feed-container">
            <div className="budny-card">
              <div className="card-subtitle">
                {lang === "en"
                  ? "Loading cards and promotions..."
                  : "กำลังโหลดข้อมูลบัตรและโปรโมชัน..."}
              </div>
            </div>
          </div>
        ) : payload ? (
          <>
            <div style={{ display: activeTab === "pick" ? "block" : "none" }}>
              <TabPickCard
                payload={payload}
                lang={lang}
                onChangeLang={handleChangeLang}
                onJumpTab={handleSelectTab}
                onZoomCard={setZoomedCard}
                onOpenGreeting={() => setManualGreeting(true)}
                onSavePreferences={handleSavePreferences}
                onTogglePinMerchant={handleTogglePinMerchant}
              />
            </div>

            {visitedTabs.cards && (
              <div style={{ display: activeTab === "cards" ? "block" : "none" }}>
                <TabMyCards
                  payload={payload}
                  lang={lang}
                  onChangeLang={handleChangeLang}
                  onZoomCard={setZoomedCard}
                  onUpdateCard={handleUpdateCard}
                  onToggleCapFull={handleToggleCapFull}
                  onToggleRegistration={handleToggleRegistration}
                  onMonthlyReset={handleMonthlyReset}
                  onToggleWebImages={(useWeb) =>
                    handleSavePreferences({ use_web_images: useWeb })
                  }
                />
              </div>
            )}

            {visitedTabs.strategy && (
              <div style={{ display: activeTab === "strategy" ? "block" : "none" }}>
                <TabStrategy
                  payload={payload}
                  lang={lang}
                  onChangeLang={handleChangeLang}
                  onUpdateStrategy={handleUpdateStrategy}
                />
              </div>
            )}

            {visitedTabs.guide && (
              <div style={{ display: activeTab === "guide" ? "block" : "none" }}>
                <TabGuide
                  payload={payload}
                  lang={lang}
                  onChangeLang={handleChangeLang}
                />
              </div>
            )}
          </>
        ) : null}

        {/* Bottom Navigation */}
        <nav
          className="bottom-nav"
          aria-label={lang === "en" ? "Main navigation" : "เมนูหลัก"}
        >
          <button
            type="button"
            className={`nav-item ${activeTab === "pick" ? "is-active" : ""}`}
            data-action="nav-pick"
            onClick={() => handleSelectTab("pick")}
          >
            <IconSparkCard />
            <span className="nav-label">{lang === "en" ? "Pick Card" : "บัตรนี้"}</span>
          </button>

          <button
            type="button"
            className={`nav-item ${activeTab === "cards" ? "is-active" : ""}`}
            data-action="nav-cards"
            onClick={() => handleSelectTab("cards")}
          >
            <IconWallet />
            <span className="nav-label">{lang === "en" ? "My Cards" : "บัตรของฉัน"}</span>
          </button>

          <button
            type="button"
            className={`nav-item ${activeTab === "strategy" ? "is-active" : ""}`}
            data-action="nav-strategy"
            onClick={() => handleSelectTab("strategy")}
          >
            <IconSliders />
            <span className="nav-label">{lang === "en" ? "Strategy" : "กลยุทธ์"}</span>
          </button>

          <button
            type="button"
            className={`nav-item ${activeTab === "guide" ? "is-active" : ""}`}
            data-action="nav-guide"
            onClick={() => handleSelectTab("guide")}
          >
            <IconBookNote />
            <span className="nav-label">{lang === "en" ? "Guide" : "เกณฑ์ & โน้ต"}</span>
          </button>
        </nav>

        {/* Card Zoom Modal */}
        {zoomedCard && payload && (
          <CardZoomModal
            card={zoomedCard}
            rules={payload.rules}
            capStatuses={payload.capStatuses}
            useWebImages={payload.user.ui_preferences.use_web_images}
            lang={lang}
            onClose={() => setZoomedCard(null)}
            onSaveImageUrl={handleSaveZoomCardImage}
          />
        )}

        {/* Toast Notification */}
        {toast && (
          <div className="toast-pill" role="status" aria-live="polite">
            <span className="toast-check"><IconCheck size={14} /></span>
            <span>{toast}</span>
          </div>
        )}
      </div>
    </div>
  );
}
