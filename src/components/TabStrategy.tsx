"use client";

import { useState } from "react";
import type {
  BootstrapPayload,
  StrategyMode,
  ValuationMode,
} from "@/lib/types";
import { IconChevron } from "./Icons";

interface TabStrategyProps {
  payload: BootstrapPayload;
  onUpdateStrategy: (patch: Record<string, unknown>) => Promise<void>;
}

const STRATEGY_MODES: Array<{
  mode: StrategyMode;
  emoji: string;
  title: string;
  desc: string;
}> = [
  {
    mode: "BALANCED_EFFECTIVE_VALUE",
    emoji: "⚖️",
    title: "สมดุลตามมูลค่าจริง",
    desc: "เทียบทุกสิทธิประโยชน์เป็น % เงินบาทตามน้ำหนักที่ตั้งไว้",
  },
  {
    mode: "CASHBACK_FIRST",
    emoji: "💰",
    title: "เน้นเงินคืน & ส่วนลดทันที",
    desc: "ให้น้ำหนักเงินคืนและส่วนลดหน้าบัตรสูงกว่าคะแนนสะสม",
  },
  {
    mode: "POINTS_FIRST",
    emoji: "✨",
    title: "เน้นเก็บพ้อยท์",
    desc: "ดันบัตรที่ได้คะแนนสะสมสูง (POINTX, M Point, กรุงศรี พอยต์) ขึ้นก่อน",
  },
  {
    mode: "FEE_WAIVER_PUSH",
    emoji: "🎯",
    title: "เน้นปั้นยอดเวฟค่าธรรมเนียม",
    desc: "บวกคะแนนโบนัสให้บัตรที่ยังรูดไม่ครบเกณฑ์เวฟรายปี",
  },
  {
    mode: "INSURANCE_SAFETY_FIRST",
    emoji: "🛡️",
    title: "เน้นประกันและความคุ้มครอง",
    desc: "ดันบัตรที่มีประกันเดินทางหรือประกันช้อปออนไลน์ขึ้นก่อน",
  },
];

const VALUATION_PRESETS: Record<
  string,
  Partial<Record<ValuationMode, number>>
> = {
  POINTX: { NORMAL: 0.1, PROMO_FLASH_DEAL: 0.16, MILEAGE: 0.14 },
  M_POINT: { NORMAL: 0.125, PROMO_FLASH_DEAL: 0.15, MILEAGE: 0.18 },
  KTC_FOREVER: { NORMAL: 0.1, PROMO_FLASH_DEAL: 0.13, MILEAGE: 0.15 },
  KRUNGSRI_POINT: { NORMAL: 0.1, PROMO_FLASH_DEAL: 0.13, MILEAGE: 0.12 },
};

const THAI_MONTHS = [
  "ม.ค.", "ก.พ.", "มี.ค.", "เม.ย.", "พ.ค.", "มิ.ย.",
  "ก.ค.", "ส.ค.", "ก.ย.", "ต.ค.", "พ.ย.", "ธ.ค.",
];

export function TabStrategy({ payload, onUpdateStrategy }: TabStrategyProps) {
  const [weightsOpen, setWeightsOpen] = useState(false);
  const strat = payload.strategy;
  const pointCurrencies = payload.valuations.filter(
    (v) => v.currency_code !== "THB_CASHBACK"
  );

  return (
    <div>
      <header className="sticky-header">
        <h1 className="app-header-title">กลยุทธ์การจัดอันดับบัตร</h1>
        <div className="card-subtitle">
          ปรับโหมดคำนวณความคุ้มค่า มูลค่าพ้อยท์ และตัวกรองพฤติกรรมแบบเรียลไทม์
        </div>
      </header>

      <main className="feed-container feed-grid-2col">
        {/* 1. Strategy Mode */}
        <section className="budny-card">
          <h2 className="card-title" style={{ marginBottom: 10 }}>
            เลือกโหมดกลยุทธ์หลัก
          </h2>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {STRATEGY_MODES.map((item) => {
              const active = strat.strategy_mode === item.mode;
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
                  <div style={{ fontWeight: 700, fontSize: 15.5 }}>
                    {item.emoji} {item.title}
                  </div>
                  <div
                    style={{
                      fontSize: 13.5,
                      color: active ? "var(--primary-text)" : "var(--text-secondary)",
                      marginTop: 2,
                    }}
                  >
                    {item.desc}
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* 2. Point Valuation */}
        <section className="budny-card">
          <h2 className="card-title" style={{ marginBottom: 10 }}>
            การตีมูลค่าพ้อยท์ (บาท / 1 คะแนน)
          </h2>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {pointCurrencies.map((val) => {
              const presets = VALUATION_PRESETS[val.currency_code];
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
                      {val.thb_per_unit.toFixed(3)} บ./แต้ม
                    </span>
                  </div>

                  {presets && (
                    <div className="condition-pills" style={{ marginTop: 0, marginBottom: 8 }}>
                      {(["NORMAL", "PROMO_FLASH_DEAL", "MILEAGE"] as ValuationMode[]).map(
                        (mode) => {
                          const rate = presets[mode] ?? val.default_thb_value;
                          const label =
                            mode === "NORMAL"
                              ? "เรทปกติ"
                              : mode === "PROMO_FLASH_DEAL"
                              ? "Flash Deal"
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

                  <div className="counter-row">
                    <span style={{ fontSize: 13.5, color: "var(--text-secondary)" }}>
                      ปรับค่าเอง:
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
            <span className="accordion-title">ปรับจูนน้ำหนักแบบละเอียด (Advanced)</span>
            <IconChevron rotated={weightsOpen} />
          </button>
          {weightsOpen && (
            <div className="accordion-body" style={{ paddingTop: 12, display: "flex", flexDirection: "column", gap: 10 }}>
              {[
                { key: "instant_discount_weight", label: "น้ำหนักส่วนลดทันที", value: strat.instant_discount_weight },
                { key: "cashback_weight", label: "น้ำหนักเครดิตเงินคืน", value: strat.cashback_weight },
                { key: "points_weight", label: "น้ำหนักคะแนนสะสม", value: strat.points_weight },
                { key: "coupon_weight", label: "น้ำหนักคูปองคงที่", value: strat.coupon_weight },
                { key: "waiver_boost_pct", label: "โบนัสดันยอดเวฟ (%)", value: strat.waiver_boost_pct },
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
          <h2 className="card-title">ตัวกรองพฤติกรรมการใช้งาน</h2>

          <div className="counter-row">
            <div style={{ flex: 1, paddingRight: 8 }}>
              <div style={{ fontWeight: 600, fontSize: 15 }}>เฉพาะบัตรที่พกติดตัวเมื่อจ่ายหน้าร้าน</div>
              <div style={{ fontSize: 13, color: "var(--text-muted)" }}>
                ซ่อนบัตรที่ไม่ได้พกในกระเป๋าตังค์จริงสำหรับร้านค้าหน้าร้าน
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
              <div style={{ fontWeight: 600, fontSize: 15 }}>ซ่อนโปรโมชันที่ยังไม่กดลงทะเบียน</div>
              <div style={{ fontSize: 13, color: "var(--text-muted)" }}>
                ข้ามกฎที่ต้องลงทะเบียนโค้ด UCHOOSE/SMS หากยังไม่ได้ติ๊กในแท็บ &ldquo;บัตรของฉัน&rdquo;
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
              <div style={{ fontWeight: 600, fontSize: 15 }}>🎂 ทดสอบโหมดเดือนเกิด (UP2ME x5)</div>
              <div style={{ fontSize: 13, color: "var(--text-muted)" }}>
                จำลองว่าเป็นเดือนเกิดเพื่อดูอันดับบัตร CardX UP2ME x5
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
              เดือนเกิดของคุณ (สำหรับคำนวณสิทธิ์อัตโนมัติ)
            </div>
            <div className="condition-pills" style={{ marginTop: 0 }}>
              {THAI_MONTHS.map((mLabel, idx) => {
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
