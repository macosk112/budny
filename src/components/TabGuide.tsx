"use client";

import { useState } from "react";
import type { BootstrapPayload } from "@/lib/types";
import { IconChevron } from "./Icons";

interface TabGuideProps {
  payload: BootstrapPayload;
}

export function TabGuide({ payload }: TabGuideProps) {
  const [openKey, setOpenKey] = useState<string>("ranking");

  function toggle(key: string) {
    setOpenKey((prev) => (prev === key ? "" : key));
  }

  const expiringOrActive = payload.promoLifecycle.filter(
    (p) => p.expiry_date !== null
  );
  const exclusions = payload.rules.filter((r) => r.rule_type === "EXCLUSION");
  const foreignMerchants = payload.merchants.filter(
    (m) => m.is_foreign_registered
  );

  return (
    <div>
      <header className="sticky-header">
        <h1 className="app-header-title">เกณฑ์ &amp; โน้ต</h1>
        <div className="card-subtitle">
          สรุปสูตรคำนวณ โปรใกล้หมดเขต กับดัก 0% และการผูกบัตรรายเดือน
        </div>
      </header>

      <main className="feed-container feed-grid-2col">
        {/* 1. Strategy Ranking Summary (Open by default) */}
        <section className="accordion-card">
          <button
            type="button"
            className="accordion-trigger"
            onClick={() => toggle("ranking")}
          >
            <span className="accordion-title">
              1. ลำดับความคุ้มค่าตามกลยุทธ์ปัจจุบัน
            </span>
            <IconChevron rotated={openKey === "ranking"} />
          </button>
          {openKey === "ranking" && (
            <div className="accordion-body" style={{ paddingTop: 12 }}>
              <div style={{ marginBottom: 8 }}>
                โหมดที่ใช้อยู่: <strong>{payload.strategy.strategy_mode}</strong>
              </div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 10 }}>
                <span className="benefit-badge badge-promo">
                  ส่วนลดทันที ×{payload.strategy.instant_discount_weight.toFixed(2)}
                </span>
                <span className="benefit-badge badge-green">
                  เงินคืน ×{payload.strategy.cashback_weight.toFixed(2)}
                </span>
                <span className="benefit-badge badge-purple">
                  พ้อยท์ ×{payload.strategy.points_weight.toFixed(2)}
                </span>
                <span className="benefit-badge badge-info">
                  คูปอง ×{payload.strategy.coupon_weight.toFixed(2)}
                </span>
              </div>
              <div>
                ระบบจะตรวจ <strong>EXCLUSION (0%)</strong> และ{" "}
                <strong>สถานะเพดานเต็ม</strong> ก่อนเสมอ จากนั้นแปลงพ้อยท์เป็นบาทตามเรทในแท็บ{" "}
                <strong>กลยุทธ์</strong> แล้วจัดอันดับบัตรที่คุณถือใช้งาน (
                {payload.wallet.filter((c) => c.is_owned).length} ใบ)
              </div>
            </div>
          )}
        </section>

        {/* 2. Expiring Promos Countdown */}
        <section className="accordion-card">
          <button
            type="button"
            className="accordion-trigger"
            onClick={() => toggle("expiring")}
          >
            <span className="accordion-title">
              2. เตือนโปรใกล้หมดอายุ ({expiringOrActive.length} รายการ)
            </span>
            <IconChevron rotated={openKey === "expiring"} />
          </button>
          {openKey === "expiring" && (
            <div
              className="accordion-body"
              style={{ paddingTop: 12, display: "flex", flexDirection: "column", gap: 8 }}
            >
              {expiringOrActive.map((item) => {
                const isSoon = item.lifecycle_status === "EXPIRING_SOON";
                const isExpired =
                  item.lifecycle_status === "EXPIRED_RECENT" ||
                  item.lifecycle_status === "ELIGIBLE_FOR_CLEANUP";
                return (
                  <div
                    key={item.rule_id}
                    className="notes-box"
                    style={{
                      background: isSoon
                        ? "var(--warn-bg)"
                        : isExpired
                        ? "var(--bg-surface)"
                        : "var(--bg-app)",
                    }}
                  >
                    <div style={{ display: "flex", justifyContent: "space-between", gap: 8 }}>
                      <strong style={{ color: "var(--text-primary)" }}>{item.card_name}</strong>
                      <span
                        className={`benefit-badge ${
                          isSoon
                            ? "badge-warn"
                            : isExpired
                            ? "badge-neutral"
                            : "badge-promo"
                        }`}
                        style={{ fontSize: 12.5 }}
                      >
                        หมดเขต {item.expiry_date}
                      </span>
                    </div>
                    <div style={{ marginTop: 4 }}>{item.title}</div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* 3. 0% Traps, Exclusions & FX Fees */}
        <section className="accordion-card">
          <button
            type="button"
            className="accordion-trigger"
            onClick={() => toggle("traps")}
          >
            <span className="accordion-title">
              3. สรุปกับดัก 0%, ข้อยกเว้น &amp; ยอดต่างประเทศ
            </span>
            <IconChevron rotated={openKey === "traps"} />
          </button>
          {openKey === "traps" && (
            <div
              className="accordion-body"
              style={{ paddingTop: 12, display: "flex", flexDirection: "column", gap: 8 }}
            >
              {exclusions.map((ex) => (
                <div key={ex.rule_id} className="inline-warning" style={{ marginTop: 0 }}>
                  <strong>{ex.card_name}:</strong> {ex.notes ?? ex.title}
                </div>
              ))}
              <div className="notes-box">
                <strong>ร้านค้าจดทะเบียนต่างประเทศ (สกุลบาทไทยที่มักได้ 0%):</strong>
                <div style={{ marginTop: 4 }}>
                  {foreignMerchants.map((m) => m.name).join(" · ")}
                </div>
                <div style={{ marginTop: 6 }}>
                  • บัตรเครดิตทั่วไปมีค่าความเสี่ยงแปลงสกุลเงิน (FX Fee) ~2.5% และค่า DCC 1.0% หากเลือกตัดเป็นสกุลบาทในต่างประเทศ
                </div>
              </div>
            </div>
          )}
        </section>

        {/* 4. Online Service Bindings */}
        <section className="accordion-card">
          <button
            type="button"
            className="accordion-trigger"
            onClick={() => toggle("bindings")}
          >
            <span className="accordion-title">
              4. ตรวจสอบการผูกบัตรบริการออนไลน์
            </span>
            <IconChevron rotated={openKey === "bindings"} />
          </button>
          {openKey === "bindings" && (
            <div className="accordion-body" style={{ paddingTop: 12 }}>
              {payload.serviceBindings.length === 0 ? (
                <div className="notes-box">
                  ยังไม่มีรายการผูกบัตรบริการอัตโนมัติใน{" "}
                  <span className="mono-text">user_service_bindings</span> สำหรับ{" "}
                  <strong>{payload.user.username}</strong> — แนะนำผูก:
                  <div style={{ marginTop: 6 }}>
                    • YouTube / Netflix / AI &amp; แอปรายเดือน (App Store / Google Play) → <strong>CardX ULTRA (x5)</strong>
                    <br />• Grab / GrabFood / myAIS / True iService → <strong>UOB One</strong>
                    <br />• TrueMoney (ตั้งแต่ 1 ม.ค. 2027) → หลีกเลี่ยง UOB One (ได้ 0%)
                  </div>
                </div>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  {payload.serviceBindings.map((b) => (
                    <div key={b.binding_id} className="notes-box">
                      <strong>{b.service_name}</strong> → {b.bound_card_name ?? "ยังไม่ระบุ"}
                      {b.notes && <div style={{ marginTop: 4 }}>{b.notes}</div>}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
