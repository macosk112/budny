"use client";

import { useMemo, useState } from "react";
import { getCategoryShortLabel, type UiLang } from "@/lib/i18n";
import type { BootstrapPayload, WalletCard } from "@/lib/types";
import { CardVisual } from "./CardVisual";
import {
  CategoryDuotoneIcon,
  IconCheck,
  IconChevron,
  IconRefresh,
  IconTarget,
  LangSwitchPill,
} from "./Icons";

interface TabMyCardsProps {
  payload: BootstrapPayload;
  lang: UiLang;
  onChangeLang: (next: UiLang) => void;
  onZoomCard: (card: WalletCard) => void;
  onUpdateCard: (
    userCardId: number,
    patch: Partial<{
      is_owned: boolean;
      is_carried: boolean;
      selected_category_id: number | null;
      prioritize_for_waiver: boolean;
      ytd_spend_thb: number;
      ytd_tx_count: number;
    }>
  ) => Promise<void>;
  onToggleCapFull: (
    userCardId: number,
    capGroupId: number,
    isCapFull: boolean
  ) => Promise<void>;
  onToggleRegistration: (
    userCardId: number,
    ruleId: number,
    registered: boolean
  ) => Promise<void>;
  onMonthlyReset: () => Promise<void>;
  onToggleWebImages: (useWebImages: boolean) => Promise<void>;
}

const UP2ME_SELECTABLE_CODES = [
  "UP2ME_TRAVEL",
  "UP2ME_HEALTH",
  "UP2ME_ENT_IT",
  "UP2ME_SHOPPING",
];

const NETWORK_ORDER = ["VISA", "MASTERCARD", "JCB", "UNIONPAY"];
const NETWORK_LABELS: Record<string, string> = {
  VISA: "Visa",
  MASTERCARD: "Mastercard",
  JCB: "JCB",
  UNIONPAY: "UnionPay",
};

export function TabMyCards({
  payload,
  lang,
  onChangeLang,
  onZoomCard,
  onUpdateCard,
  onToggleCapFull,
  onToggleRegistration,
  onMonthlyReset,
  onToggleWebImages,
}: TabMyCardsProps) {
  const [perksOpen, setPerksOpen] = useState<Record<number, boolean>>({});
  const [resetting, setResetting] = useState(false);
  const [selectedNetwork, setSelectedNetwork] = useState<string>("ALL");

  const up2meCats = payload.categories.filter((c) =>
    UP2ME_SELECTABLE_CODES.includes(c.code)
  );
  const useWebImages = payload.user.ui_preferences.use_web_images;

  const networkOptions = useMemo(() => {
    const counts = new Map<string, number>();
    for (const card of payload.wallet) {
      const key = (card.network || "").toUpperCase();
      if (!key) continue;
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }
    const keys = Array.from(counts.keys()).sort((a, b) => {
      const ai = NETWORK_ORDER.indexOf(a);
      const bi = NETWORK_ORDER.indexOf(b);
      if (ai !== -1 && bi !== -1) return ai - bi;
      if (ai !== -1) return -1;
      if (bi !== -1) return 1;
      return a.localeCompare(b);
    });
    return keys.map((key) => ({
      key,
      label: NETWORK_LABELS[key] ?? key,
      count: counts.get(key) ?? 0,
    }));
  }, [payload.wallet]);

  const filteredWallet = useMemo(
    () =>
      selectedNetwork === "ALL"
        ? payload.wallet
        : payload.wallet.filter(
            (c) => (c.network || "").toUpperCase() === selectedNetwork
          ),
    [payload.wallet, selectedNetwork]
  );

  async function handleMonthlyResetClick() {
    setResetting(true);
    try {
      await onMonthlyReset();
    } finally {
      setResetting(false);
    }
  }

  return (
    <div>
      <header className="sticky-header">
        <div className="header-top-row">
          <div style={{ minWidth: 0 }}>
            <h1 className="app-header-title">
              {lang === "en" ? "My Cards" : "บัตรของฉัน"}
            </h1>
            <div className="card-subtitle">
              {lang === "en"
                ? "Manage active cards, reward caps, and annual fee waiver progress"
                : "เลือกบัตรที่ถือใช้งาน ตั้งเพดานเต็ม และติดตามยอดเวฟค่าธรรมเนียม"}
            </div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 6, flexShrink: 0 }}>
            <LangSwitchPill lang={lang} onChange={onChangeLang} />
            <span className="chip-btn badge-mint">
              {lang === "en"
                ? `${payload.wallet.filter((c) => c.is_owned).length}/${payload.wallet.length} held`
                : `ถือ ${payload.wallet.filter((c) => c.is_owned).length}/${payload.wallet.length} ใบ`}
            </span>
          </div>
        </div>
      </header>

      {/* Network Filter Bar */}
      <div
        className="network-filter-bar"
        role="group"
        aria-label={lang === "en" ? "Filter by card network" : "กรองตามเครือข่ายบัตร"}
      >
        <button
          type="button"
          className={`network-pill ${selectedNetwork === "ALL" ? "is-active" : ""}`}
          onClick={() => setSelectedNetwork("ALL")}
        >
          <span>{lang === "en" ? "All" : "ทั้งหมด"}</span>
          <span className="network-pill-count">{payload.wallet.length}</span>
        </button>
        {networkOptions.map((net) => (
          <button
            key={net.key}
            type="button"
            className={`network-pill ${selectedNetwork === net.key ? "is-active" : ""}`}
            onClick={() => setSelectedNetwork(net.key)}
          >
            <span>{net.label}</span>
            <span className="network-pill-count">{net.count}</span>
          </button>
        ))}
      </div>

      <main className="feed-container feed-grid-2col">
        {filteredWallet.map((card) => {
          const cardCapGroups = payload.capGroups.filter(
            (cg) => cg.card_id === card.card_id
          );
          const regRules = payload.rules.filter(
            (r) => r.card_id === card.card_id && r.requires_registration
          );
          const perks = payload.rules.filter(
            (r) =>
              r.card_id === card.card_id &&
              (r.rule_type === "NON_SPEND_PERK" || r.rule_type === "INSURANCE")
          );

          const spendTarget = card.waiver_spend_target ?? 0;
          const spendPct =
            spendTarget > 0
              ? Math.min(100, Math.round((card.ytd_spend_thb / spendTarget) * 100))
              : 0;
          const txTarget = card.waiver_tx_target ?? 0;
          const txPct =
            txTarget > 0
              ? Math.min(100, Math.round((card.ytd_tx_count / txTarget) * 100))
              : 0;

          return (
            <section key={card.user_card_id} className="budny-card">
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <CardVisual
                  cardCode={card.card_code}
                  cardName={card.card_name}
                  issuerBank={card.issuer_bank}
                  network={card.network}
                  imageUrl={card.effective_image_url}
                  useWebImages={useWebImages}
                  size="md"
                  onClick={() => onZoomCard(card)}
                />

                <div style={{ flex: 1, minWidth: 0 }}>
                  <h2 className="card-title">{card.display_card_label}</h2>
                  <div className="card-subtitle">
                    {card.issuer_bank} · {card.network}
                  </div>
                </div>

                <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 4 }}>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={card.is_owned}
                    aria-label={
                      lang === "en"
                        ? `Use card ${card.card_name}`
                        : `ใช้งานบัตร ${card.card_name}`
                    }
                    className={`switch-btn ${card.is_owned ? "is-checked is-on-mint" : ""}`}
                    onClick={() =>
                      onUpdateCard(card.user_card_id, { is_owned: !card.is_owned })
                    }
                  >
                    <span className="switch-knob" />
                  </button>
                  <span style={{ fontSize: 12, color: "var(--text-muted)", fontWeight: 600 }}>
                    {card.is_owned
                      ? lang === "en"
                        ? "Active"
                        : "ถือใช้งาน"
                      : lang === "en"
                      ? "Hidden"
                      : "ซ่อนบัตร"}
                  </span>
                </div>
              </div>

              {/* Collapsed when unchecked */}
              {card.is_owned && (
                <div className="expanded-section">
                  {/* Carried in physical wallet switch */}
                  <div className="counter-row">
                    <div>
                      <div style={{ fontWeight: 600, fontSize: 15 }}>
                        {lang === "en" ? "Carried in physical wallet" : "พกติดตัวในกระเป๋า"}
                      </div>
                      <div style={{ fontSize: 13, color: "var(--text-muted)" }}>
                        {lang === "en"
                          ? 'Used when "Carried cards only (in-store)" is enabled'
                          : 'ใช้กรองเมื่อเปิดโหมด "เฉพาะบัตรที่พกหน้าร้าน"'}
                      </div>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={card.is_carried}
                      className={`switch-btn ${card.is_carried ? "is-checked is-on-green" : ""}`}
                      onClick={() =>
                        onUpdateCard(card.user_card_id, { is_carried: !card.is_carried })
                      }
                    >
                      <span className="switch-knob" />
                    </button>
                  </div>

                  {/* Cap Full Toggles */}
                  {cardCapGroups.length > 0 && (
                    <div
                      style={{
                        padding: 12,
                        borderRadius: "var(--radius-md)",
                        background: "var(--bg-app)",
                        border: "1px solid var(--border)",
                        display: "flex",
                        flexDirection: "column",
                        gap: 10,
                      }}
                    >
                      <div style={{ fontWeight: 700, fontSize: 14.5 }}>
                        {lang === "en"
                          ? "Cap status (toggle on when full to promote backup card)"
                          : "สถานะเพดาน (กดเปิดเมื่อเต็มเพื่อดันบัตรสำรอง)"}
                      </div>
                      {cardCapGroups.map((cg) => {
                        const status = payload.capStatuses.find(
                          (cs) =>
                            cs.user_card_id === card.user_card_id &&
                            cs.cap_group_id === cg.id
                        );
                        const isFull = Boolean(status?.is_cap_full);
                        return (
                          <div key={cg.id} className="counter-row">
                            <div style={{ flex: 1, minWidth: 0 }}>
                              <div style={{ fontSize: 14, fontWeight: 600 }}>{cg.name}</div>
                              <div style={{ fontSize: 12.5, color: "var(--text-muted)" }}>
                                {lang === "en"
                                  ? `Cap ${cg.cap_value.toLocaleString()} (${cg.reset_period})`
                                  : `เพดาน ${cg.cap_value.toLocaleString()} (${cg.reset_period})`}
                              </div>
                            </div>
                            <button
                              type="button"
                              role="switch"
                              aria-checked={isFull}
                              className={`switch-btn ${isFull ? "is-checked is-on-warn" : ""}`}
                              onClick={() =>
                                onToggleCapFull(card.user_card_id, cg.id, !isFull)
                              }
                            >
                              <span className="switch-knob" />
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {/* Selectable Category for UP2ME */}
                  {card.supports_selectable_cat && (
                    <div
                      style={{
                        padding: 12,
                        borderRadius: "var(--radius-md)",
                        background: "var(--event-bg)",
                        border: "1px solid var(--event-border)",
                      }}
                    >
                      <div style={{ fontWeight: 700, fontSize: 14.5, color: "var(--event-text)", marginBottom: 8 }}>
                        {lang === "en"
                          ? "UP2ME x3 category (x5 in birthday month)"
                          : "หมวดหมู่ x3 (เดือนเกิด x5) ของ UP2ME"}
                      </div>
                      <div className="condition-pills" style={{ marginTop: 0 }}>
                        {up2meCats.map((cat) => (
                          <button
                            key={cat.id}
                            type="button"
                            className={`cond-pill ${
                              card.selected_category_id === cat.id ? "is-active" : ""
                            }`}
                            onClick={() =>
                              onUpdateCard(card.user_card_id, {
                                selected_category_id: cat.id,
                              })
                            }
                          >
                            <CategoryDuotoneIcon code={cat.code} size={16} />
                            <span>{getCategoryShortLabel(cat.code, cat.name, lang)}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Promo Registrations Checklist */}
                  {regRules.length > 0 && (
                    <div
                      style={{
                        padding: 12,
                        borderRadius: "var(--radius-md)",
                        background: "var(--bg-app)",
                        border: "1px solid var(--border)",
                        display: "flex",
                        flexDirection: "column",
                        gap: 8,
                      }}
                    >
                      <div style={{ fontWeight: 700, fontSize: 14.5 }}>
                        {lang === "en"
                          ? "Promo & monthly perk registration checklist"
                          : "เช็กลิสต์ลงทะเบียนโปรโมชัน / สิทธิ์รายเดือน"}
                      </div>
                      {regRules.map((rule) => {
                        const reg = payload.registrations.find(
                          (pr) =>
                            pr.user_card_id === card.user_card_id &&
                            pr.rule_id === rule.rule_id
                        );
                        const isReg = reg?.status === "REGISTERED";
                        return (
                          <div key={rule.rule_id} className="counter-row">
                            <div style={{ flex: 1, minWidth: 0 }}>
                              <div style={{ fontSize: 14, fontWeight: 600 }}>
                                {rule.title}
                              </div>
                              <div style={{ fontSize: 12.5, color: "var(--text-muted)" }}>
                                {rule.registration_channel ?? "App/SMS"}{" "}
                                {rule.registration_code
                                  ? lang === "en"
                                    ? `· Code ${rule.registration_code}`
                                    : `· โค้ด ${rule.registration_code}`
                                  : ""}
                              </div>
                            </div>
                            <button
                              type="button"
                              className={`btn-soft btn-sm ${isReg ? "badge-mint" : ""}`}
                              onClick={() =>
                                onToggleRegistration(
                                  card.user_card_id,
                                  rule.rule_id,
                                  !isReg
                                )
                              }
                            >
                              {isReg
                                ? (
                                  <>
                                    <IconCheck size={13} />
                                    <span>{lang === "en" ? "Registered" : "ลงทะเบียนแล้ว"}</span>
                                  </>
                                )
                                : lang === "en"
                                ? "Mark registered"
                                : "ติ๊กลงทะเบียน"}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {/* Annual Fee Waiver Tracker */}
                  {(card.waiver_spend_target || card.waiver_tx_target) && (
                    <div
                      style={{
                        padding: 12,
                        borderRadius: "var(--radius-md)",
                        background: "var(--bg-app)",
                        border: "1px solid var(--border)",
                        display: "flex",
                        flexDirection: "column",
                        gap: 8,
                      }}
                    >
                      <div className="counter-row">
                        <div style={{ fontWeight: 700, fontSize: 14.5 }}>
                          {lang === "en" ? "Annual fee waiver tracker" : "ยอดสะสมเวฟรายปี"}
                        </div>
                        <button
                          type="button"
                          className={`chip-btn ${
                            card.prioritize_for_waiver ? "badge-promo" : "badge-neutral"
                          }`}
                          onClick={() =>
                            onUpdateCard(card.user_card_id, {
                              prioritize_for_waiver: !card.prioritize_for_waiver,
                            })
                          }
                        >
                          {card.prioritize_for_waiver
                            ? (
                              <>
                                <IconTarget size={14} />
                                <span>{lang === "en" ? "Boosting" : "ดันเวฟอยู่"}</span>
                              </>
                            )
                            : lang === "en"
                            ? "Boost"
                            : "ดันเวฟ"}
                        </button>
                      </div>

                      {card.waiver_spend_target && (
                        <>
                          <div className="counter-row">
                            <button
                              type="button"
                              className="counter-btn"
                              aria-label={
                                lang === "en"
                                  ? "Decrease waiver spend by 5,000 THB"
                                  : "ลดยอดเวฟ 5,000 บาท"
                              }
                              onClick={() =>
                                onUpdateCard(card.user_card_id, {
                                  ytd_spend_thb: Math.max(0, card.ytd_spend_thb - 5000),
                                })
                              }
                            >
                              −
                            </button>
                            <div style={{ textAlign: "center" }}>
                              <div style={{ fontWeight: 700, fontSize: 15 }}>
                                {card.ytd_spend_thb.toLocaleString()} /{" "}
                                {card.waiver_spend_target.toLocaleString()}{" "}
                                {lang === "en" ? "THB" : "บ."}
                              </div>
                              <div style={{ fontSize: 12.5, color: "var(--text-muted)" }}>
                                {lang === "en"
                                  ? `Remaining ${(card.remaining_waiver_spend_thb ?? 0).toLocaleString()} THB (${spendPct}%)`
                                  : `คงเหลือ ${(card.remaining_waiver_spend_thb ?? 0).toLocaleString()} บ. (${spendPct}%)`}
                              </div>
                            </div>
                            <button
                              type="button"
                              className="counter-btn"
                              aria-label={
                                lang === "en"
                                  ? "Increase waiver spend by 5,000 THB"
                                  : "เพิ่มยอดเวฟ 5,000 บาท"
                              }
                              onClick={() =>
                                onUpdateCard(card.user_card_id, {
                                  ytd_spend_thb: card.ytd_spend_thb + 5000,
                                })
                              }
                            >
                              +
                            </button>
                          </div>
                          <div className="progress-track">
                            <div className="progress-fill" style={{ width: `${spendPct}%` }} />
                          </div>
                        </>
                      )}

                      {card.waiver_tx_target && (
                        <>
                          <div className="counter-row">
                            <button
                              type="button"
                              className="counter-btn"
                              aria-label={
                                lang === "en"
                                  ? "Decrease waiver count"
                                  : "ลดจำนวนครั้งเวฟ"
                              }
                              onClick={() =>
                                onUpdateCard(card.user_card_id, {
                                  ytd_tx_count: Math.max(0, card.ytd_tx_count - 1),
                                })
                              }
                            >
                              −
                            </button>
                            <div style={{ textAlign: "center" }}>
                              <div style={{ fontWeight: 700, fontSize: 15 }}>
                                {card.ytd_tx_count} / {card.waiver_tx_target}{" "}
                                {lang === "en" ? "tx" : "ครั้ง"}
                              </div>
                              <div style={{ fontSize: 12.5, color: "var(--text-muted)" }}>
                                {lang === "en"
                                  ? `${card.remaining_waiver_tx_count ?? 0} left (${txPct}%)`
                                  : `เหลือ ${card.remaining_waiver_tx_count ?? 0} ครั้ง (${txPct}%)`}
                              </div>
                            </div>
                            <button
                              type="button"
                              className="counter-btn"
                              aria-label={
                                lang === "en"
                                  ? "Increase waiver count"
                                  : "เพิ่มจำนวนครั้งเวฟ"
                              }
                              onClick={() =>
                                onUpdateCard(card.user_card_id, {
                                  ytd_tx_count: card.ytd_tx_count + 1,
                                })
                              }
                            >
                              +
                            </button>
                          </div>
                          <div className="progress-track">
                            <div className="progress-fill" style={{ width: `${txPct}%` }} />
                          </div>
                        </>
                      )}
                    </div>
                  )}

                  {/* Perks Accordion */}
                  <div
                    style={{
                      borderRadius: "var(--radius-md)",
                      border: "1px solid var(--border)",
                      overflow: "hidden",
                    }}
                  >
                    <button
                      type="button"
                      className="accordion-trigger"
                      style={{ minHeight: 48, padding: "8px 12px" }}
                      onClick={() =>
                        setPerksOpen((prev) => ({
                          ...prev,
                          [card.user_card_id]: !prev[card.user_card_id],
                        }))
                      }
                    >
                      <span style={{ fontWeight: 700, fontSize: 14.5 }}>
                        {lang === "en" ? "Extra perks & fees" : "สรุปสิทธิ์เสริม & ค่าธรรมเนียม"}
                      </span>
                      <IconChevron rotated={Boolean(perksOpen[card.user_card_id])} size={16} />
                    </button>
                    {perksOpen[card.user_card_id] && (
                      <div className="accordion-body" style={{ padding: "10px 12px" }}>
                        <div>
                          • {lang === "en" ? "Annual fee:" : "ค่าธรรมเนียมรายปี:"}{" "}
                          {card.annual_fee_thb === 0
                            ? lang === "en"
                              ? "Free for life"
                              : "ฟรีตลอดชีพ"
                            : lang === "en"
                            ? `฿${card.annual_fee_thb.toLocaleString()}/yr`
                            : `${card.annual_fee_thb.toLocaleString()} บ./ปี`}
                        </div>
                        {perks.map((p) => (
                          <div key={p.rule_id} style={{ marginTop: 4 }}>
                            • <strong>{p.title}:</strong> {p.notes ?? "-"}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </section>
          );
        })}

        {/* Lower Settings Section (Always placed at bottom of My Cards tab) */}
        <section className="budny-card grid-span-full" style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <h2 className="card-title">
            {lang === "en" ? "Wallet & Card Image Settings" : "การตั้งค่ากระเป๋าบัตรและรูปภาพ"}
          </h2>

          <div className="counter-row">
            <div>
              <div style={{ fontWeight: 600, fontSize: 15 }}>
                {lang === "en" ? "Card face image mode" : "โหมดรูปหน้าบัตร"}
              </div>
              <div style={{ fontSize: 13, color: "var(--text-muted)" }}>
                {useWebImages
                  ? lang === "en"
                    ? "Official bank card images (default)"
                    : "รูปจริงจากเว็บธนาคาร (ค่าเริ่มต้น)"
                  : lang === "en"
                  ? "Offline SVG card fallback"
                  : "สำรองจากกราฟิกออฟไลน์ SVG"}
              </div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={useWebImages}
              aria-label={lang === "en" ? "Toggle card image mode" : "สลับโหมดรูปหน้าบัตร"}
              className={`switch-btn ${useWebImages ? "is-checked is-on-mint" : ""}`}
              onClick={() => onToggleWebImages(!useWebImages)}
            >
              <span className="switch-knob" />
            </button>
          </div>

          <button
            type="button"
            className="btn-primary-soft"
            disabled={resetting}
            onClick={handleMonthlyResetClick}
          >
            {resetting
              ? lang === "en"
                ? "Resetting..."
                : "กำลังรีเซ็ต..."
              : (
                <>
                  <IconRefresh size={15} />
                  <span>
                    {lang === "en"
                      ? "Monthly reset (clear full caps & monthly perks)"
                      : "รีเซ็ตขึ้นเดือนใหม่ (ล้างเพดานเต็ม & สิทธิ์รายเดือน)"}
                  </span>
                </>
              )}
          </button>
        </section>
      </main>
    </div>
  );
}
