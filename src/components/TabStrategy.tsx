"use client";

import { useState } from "react";
import { STRATEGY_MODES_I18N, type UiLang } from "@/lib/i18n";
import type { BootstrapPayload, ValuationMode } from "@/lib/types";
import { IconBirthday, IconChevron, LangSwitchPill, StrategyDuotoneIcon } from "./Icons";

interface TabStrategyProps {
  payload: BootstrapPayload;
  lang: UiLang;
  onChangeLang: (next: UiLang) => void;
  onUpdateStrategy: (patch: Record<string, unknown>) => Promise<void>;
}

const VALUATION_PRESETS: Record<
  string,
  Partial<Record<ValuationMode, number>>
> = {
  POINTX: { NORMAL: 0.09, PROMO_FLASH_DEAL: 0.14, MILEAGE: 0.13 },
  M_POINT: { NORMAL: 0.125, PROMO_FLASH_DEAL: 0.16, MILEAGE: 0.13 },
  KTC_FOREVER: { NORMAL: 0.095, PROMO_FLASH_DEAL: 0.13, MILEAGE: 0.135 },
  KRUNGSRI_POINT: { NORMAL: 0.1, PROMO_FLASH_DEAL: 0.135, MILEAGE: 0.17 },
};

const VALUATION_BASIS_NOTES: Record<string, { th: string; en: string }> = {
  POINTX: {
    th: "อ้างอิง: สแกนจ่าย ~12.5 แต้ม/บ. (0.08–0.10) · แลกไมล์ ROP 4:1",
    en: "Ref: Pay ~12.5 pts/฿ (0.08–0.10) · ROP transfer 4:1",
  },
  M_POINT: {
    th: "อ้างอิง: M Cash Coupon 800 แต้ม = 100 บ. · แลกไมล์ ROP 4:1",
    en: "Ref: M Cash Coupon 800 pts = ฿100 · ROP transfer 4:1",
  },
  KTC_FOREVER: {
    th: "อ้างอิง: เครดิตเงินคืนแอป 1,000 แต้ม = 90–100 บ. · ROP/Asia Miles 4:1",
    en: "Ref: Cashback 1,000 pts = ฿90–100 · ROP/Asia Miles 4:1",
  },
  KRUNGSRI_POINT: {
    th: "อ้างอิง: UCHOOSE 1,000 แต้ม = 100 บ. · แลกไมล์ ROP 3:1 (บัตรทั่วไป)",
    en: "Ref: UCHOOSE 1,000 pts = ฿100 · ROP transfer 3:1 (standard)",
  },
};

const MONTHS_I18N: Record<UiLang, string[]> = {
  th: ["ม.ค.", "ก.พ.", "มี.ค.", "เม.ย.", "พ.ค.", "มิ.ย.", "ก.ค.", "ส.ค.", "ก.ย.", "ต.ค.", "พ.ย.", "ธ.ค."],
  en: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
};

export function TabStrategy({
  payload,
  lang,
  onChangeLang,
  onUpdateStrategy,
}: TabStrategyProps) {
  const [weightsOpen, setWeightsOpen] = useState(false);
  const strat = payload.strategy;
  const pointCurrencies = payload.valuations.filter(
    (v) => v.currency_code !== "THB_CASHBACK"
  );

  return (
    <div>
      <header className="sticky-header">
        <div className="header-top-row">
          <div style={{ minWidth: 0 }}>
            <h1 className="app-header-title">
              {lang === "en" ? "Ranking Strategy" : "กลยุทธ์การจัดอันดับบัตร"}
            </h1>
            <div className="card-subtitle">
              {lang === "en"
                ? "Tune value calculation mode, point valuations, and real-time filters"
                : "ปรับโหมดคำนวณความคุ้มค่า มูลค่าพ้อยท์ และตัวกรองพฤติกรรมแบบเรียลไทม์"}
            </div>
          </div>
          <LangSwitchPill lang={lang} onChange={onChangeLang} />
        </div>
      </header>

      <main className="feed-container feed-grid-2col">
        {/* 1. Strategy Mode */}
        <section className="budny-card">
          <h2 className="card-title" style={{ marginBottom: 10 }}>
            {lang === "en" ? "Primary Strategy Mode" : "เลือกโหมดกลยุทธ์หลัก"}
          </h2>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {STRATEGY_MODES_I18N.map((item) => {
              const active = strat.strategy_mode === item.mode;
              const copy = item[lang];
              return (
                <button
                  key={item.mode}
                  type="button"
                  onClick={() => onUpdateStrategy({ strategy_mode: item.mode })}
                  style={{
                    textAlign: "left",
                    padding: "12px 14px",
                    borderRadius: "var(--radius-md)",
                    border: `1px solid ${active ? "var(--primary-border)" : "var(--border)"}`,
                    background: active ? "var(--primary-bg)" : "var(--bg-app)",
                    color: active ? "var(--primary-text)" : "var(--text-primary)",
                    cursor: "pointer",
                  }}
                >
                  <div style={{ fontWeight: 700, fontSize: 15.5, display: "flex", alignItems: "center", gap: 7 }}>
                    <StrategyDuotoneIcon mode={item.mode} size={17} />
                    <span>{copy.title}</span>
                  </div>
                  <div
                    style={{
                      fontSize: 13.5,
                      color: active ? "var(--primary-text)" : "var(--text-secondary)",
                      marginTop: 2,
                    }}
                  >
                    {copy.desc}
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* 2. Point Valuation */}
        <section className="budny-card">
          <h2 className="card-title" style={{ marginBottom: 10 }}>
            {lang === "en"
              ? "Point Valuation (THB / 1 point)"
              : "การตีมูลค่าพ้อยท์ (บาท / 1 คะแนน)"}
          </h2>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {pointCurrencies.map((val) => {
              const presets = VALUATION_PRESETS[val.currency_code];
              const basisNote = VALUATION_BASIS_NOTES[val.currency_code]?.[lang];
              return (
                <div
                  key={val.currency_id}
                  style={{
                    padding: 12,
                    borderRadius: "var(--radius-md)",
                    background: "var(--bg-app)",
                    border: "1px solid var(--border)",
                  }}
                >
                  <div className="counter-row" style={{ marginBottom: 8 }}>
                    <strong style={{ fontSize: 15 }}>{val.currency_name}</strong>
                    <span className="benefit-badge badge-purple">
                      {lang === "en"
                        ? `฿${val.thb_per_unit.toFixed(3)}/pt`
                        : `${val.thb_per_unit.toFixed(3)} บ./แต้ม`}
                    </span>
                  </div>

                  {presets && (
                    <div className="condition-pills" style={{ marginTop: 0, marginBottom: 8 }}>
                      {(["NORMAL", "PROMO_FLASH_DEAL", "MILEAGE"] as ValuationMode[]).map(
                        (mode) => {
                          const rate = presets[mode] ?? val.default_thb_value;
                          const label =
                            mode === "NORMAL"
                              ? lang === "en"
                                ? "Normal"
                                : "เรทปกติ"
                              : mode === "PROMO_FLASH_DEAL"
                              ? "Flash Deal"
                              : lang === "en"
                              ? "Mileage"
                              : "แลกไมล์";
                          return (
                            <button
                              key={mode}
                              type="button"
                              className={`cond-pill ${
                                val.valuation_mode === mode ? "is-active" : ""
                              }`}
                              onClick={() =>
                                onUpdateStrategy({
                                  valuation: {
                                    currency_id: val.currency_id,
                                    valuation_mode: mode,
                                    thb_per_unit: rate,
                                  },
                                })
                              }
                            >
                              {label} ({rate})
                            </button>
                          );
                        }
                      )}
                    </div>
                  )}

                  {basisNote && (
                    <div
                      style={{
                        fontSize: 12,
                        color: "var(--text-muted)",
                        marginBottom: 8,
                        lineHeight: 1.35,
                      }}
                    >
                      {basisNote}
                    </div>
                  )}

                  <div className="counter-row">
                    <span style={{ fontSize: 13.5, color: "var(--text-secondary)" }}>
                      {lang === "en" ? "Custom value:" : "ปรับค่าเอง:"}
                    </span>
                    <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                      <button
                        type="button"
                        className="counter-btn"
                        style={{ width: 38, height: 38 }}
                        onClick={() =>
                          onUpdateStrategy({
                            valuation: {
                              currency_id: val.currency_id,
                              valuation_mode: "CUSTOM",
                              thb_per_unit: Math.max(0.01, Number((val.thb_per_unit - 0.01).toFixed(3))),
                            },
                          })
                        }
                      >
                        −
                      </button>
                      <span className="mono-text" style={{ fontSize: 14, minWidth: 52, textAlign: "center" }}>
                        {val.thb_per_unit.toFixed(3)}
                      </span>
                      <button
                        type="button"
                        className="counter-btn"
                        style={{ width: 38, height: 38 }}
                        onClick={() =>
                          onUpdateStrategy({
                            valuation: {
                              currency_id: val.currency_id,
                              valuation_mode: "CUSTOM",
                              thb_per_unit: Number((val.thb_per_unit + 0.01).toFixed(3)),
                            },
                          })
                        }
                      >
                        +
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* 3. Advanced Weights Accordion */}
        <section className="accordion-card">
          <button
            type="button"
            className="accordion-trigger"
            onClick={() => setWeightsOpen((prev) => !prev)}
          >
            <span className="accordion-title">
              {lang === "en"
                ? "Fine-tune Weights (Advanced)"
                : "ปรับจูนน้ำหนักแบบละเอียด (Advanced)"}
            </span>
            <IconChevron rotated={weightsOpen} />
          </button>
          {weightsOpen && (
            <div className="accordion-body" style={{ paddingTop: 12, display: "flex", flexDirection: "column", gap: 10 }}>
              {[
                {
                  key: "instant_discount_weight",
                  label: lang === "en" ? "Instant discount weight" : "น้ำหนักส่วนลดทันที",
                  value: strat.instant_discount_weight,
                },
                {
                  key: "cashback_weight",
                  label: lang === "en" ? "Cashback weight" : "น้ำหนักเครดิตเงินคืน",
                  value: strat.cashback_weight,
                },
                {
                  key: "points_weight",
                  label: lang === "en" ? "Points weight" : "น้ำหนักคะแนนสะสม",
                  value: strat.points_weight,
                },
                {
                  key: "coupon_weight",
                  label: lang === "en" ? "Fixed coupon weight" : "น้ำหนักคูปองคงที่",
                  value: strat.coupon_weight,
                },
                {
                  key: "waiver_boost_pct",
                  label: lang === "en" ? "Fee waiver boost (%)" : "โบนัสดันยอดเวฟ (%)",
                  value: strat.waiver_boost_pct,
                },
              ].map((w) => (
                <div key={w.key} className="counter-row">
                  <span style={{ fontSize: 14.5, fontWeight: 600 }}>{w.label}</span>
                  <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                    <button
                      type="button"
                      className="counter-btn"
                      style={{ width: 38, height: 38 }}
                      onClick={() =>
                        onUpdateStrategy({
                          [w.key]: Math.max(0, Number((w.value - 0.05).toFixed(2))),
                        })
                      }
                    >
                      −
                    </button>
                    <span className="mono-text" style={{ minWidth: 44, textAlign: "center", fontWeight: 700 }}>
                      {w.value.toFixed(2)}
                    </span>
                    <button
                      type="button"
                      className="counter-btn"
                      style={{ width: 38, height: 38 }}
                      onClick={() =>
                        onUpdateStrategy({
                          [w.key]: Math.min(3, Number((w.value + 0.05).toFixed(2))),
                        })
                      }
                    >
                      +
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* 4. Behavioral Toggles & Birthday Month */}
        <section className="budny-card" style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <h2 className="card-title">
            {lang === "en" ? "Behavioral Filters" : "ตัวกรองพฤติกรรมการใช้งาน"}
          </h2>

          <div className="counter-row">
            <div style={{ flex: 1, paddingRight: 8 }}>
              <div style={{ fontWeight: 600, fontSize: 15 }}>
                {lang === "en"
                  ? "Carried cards only (in-store)"
                  : "เฉพาะบัตรที่พกติดตัวเมื่อจ่ายหน้าร้าน"}
              </div>
              <div style={{ fontSize: 13, color: "var(--text-muted)" }}>
                {lang === "en"
                  ? "Hide cards not carried in your wallet for physical stores"
                  : "ซ่อนบัตรที่ไม่ได้พกในกระเป๋าตังค์จริงสำหรับร้านค้าหน้าร้าน"}
              </div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={strat.only_carried_cards_in_store}
              className={`switch-btn ${strat.only_carried_cards_in_store ? "is-checked is-on-mint" : ""}`}
              onClick={() =>
                onUpdateStrategy({
                  only_carried_cards_in_store: !strat.only_carried_cards_in_store,
                })
              }
            >
              <span className="switch-knob" />
            </button>
          </div>

          <div className="counter-row">
            <div style={{ flex: 1, paddingRight: 8 }}>
              <div style={{ fontWeight: 600, fontSize: 15 }}>
                {lang === "en"
                  ? "Hide unregistered promotions"
                  : "ซ่อนโปรโมชันที่ยังไม่กดลงทะเบียน"}
              </div>
              <div style={{ fontSize: 13, color: "var(--text-muted)" }}>
                {lang === "en"
                  ? 'Skip UCHOOSE/SMS code promos until checked in "My Cards"'
                  : 'ข้ามกฎที่ต้องลงทะเบียนโค้ด UCHOOSE/SMS หากยังไม่ได้ติ๊กในแท็บ "บัตรของฉัน"'}
              </div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={strat.ignore_unregistered_promos}
              className={`switch-btn ${strat.ignore_unregistered_promos ? "is-checked is-on-mint" : ""}`}
              onClick={() =>
                onUpdateStrategy({
                  ignore_unregistered_promos: !strat.ignore_unregistered_promos,
                })
              }
            >
              <span className="switch-knob" />
            </button>
          </div>

          <div className="counter-row">
            <div style={{ flex: 1, paddingRight: 8 }}>
              <div style={{ fontWeight: 600, fontSize: 15, display: "flex", alignItems: "center", gap: 6 }}>
                <IconBirthday size={16} />
                <span>
                  {lang === "en"
                    ? "Simulate birthday month (UP2ME x5)"
                    : "ทดสอบโหมดเดือนเกิด (UP2ME x5)"}
                </span>
              </div>
              <div style={{ fontSize: 13, color: "var(--text-muted)" }}>
                {lang === "en"
                  ? "Preview how CardX UP2ME x5 ranks during your birthday month"
                  : "จำลองว่าเป็นเดือนเกิดเพื่อดูอันดับบัตร CardX UP2ME x5"}
              </div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={payload.user.ui_preferences.simulate_birthday_month}
              className={`switch-btn ${
                payload.user.ui_preferences.simulate_birthday_month ? "is-checked is-on-pink" : ""
              }`}
              onClick={() =>
                onUpdateStrategy({
                  ui_preferences: {
                    simulate_birthday_month:
                      !payload.user.ui_preferences.simulate_birthday_month,
                  },
                })
              }
            >
              <span className="switch-knob" />
            </button>
          </div>

          <div>
            <div style={{ fontWeight: 600, fontSize: 14.5, marginBottom: 8 }}>
              {lang === "en"
                ? "Your birthday month (auto-applies bonus)"
                : "เดือนเกิดของคุณ (สำหรับคำนวณสิทธิ์อัตโนมัติ)"}
            </div>
            <div className="condition-pills" style={{ marginTop: 0 }}>
              {MONTHS_I18N[lang].map((mLabel, idx) => {
                const monthNum = idx + 1;
                return (
                  <button
                    key={monthNum}
                    type="button"
                    className={`cond-pill ${payload.user.birth_month === monthNum ? "is-active" : ""}`}
                    style={{ minHeight: 38, padding: "4px 10px" }}
                    onClick={() => onUpdateStrategy({ birth_month: monthNum })}
                  >
                    {mLabel}
                  </button>
                );
              })}
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
