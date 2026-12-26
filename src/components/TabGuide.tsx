"use client";

import { useState } from "react";
import { getMerchantDisplay, type UiLang } from "@/lib/i18n";
import type { BootstrapPayload } from "@/lib/types";
import { IconChevron, LangSwitchPill } from "./Icons";

interface TabGuideProps {
  payload: BootstrapPayload;
  lang: UiLang;
  onChangeLang: (next: UiLang) => void;
}

export function TabGuide({ payload, lang, onChangeLang }: TabGuideProps) {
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
        <div className="header-top-row">
          <div style={{ minWidth: 0 }}>
            <h1 className="app-header-title">
              {lang === "en" ? "Guide & Notes" : "เกณฑ์ & โน้ต"}
            </h1>
            <div className="card-subtitle">
              {lang === "en"
                ? "Scoring rules, expiring promos, 0% traps & recurring bindings"
                : "สรุปสูตรคำนวณ โปรใกล้หมดเขต กับดัก 0% และการผูกบัตรรายเดือน"}
            </div>
          </div>
          <LangSwitchPill lang={lang} onChange={onChangeLang} />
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
              {lang === "en"
                ? "1. Current Strategy Weights"
                : "1. ลำดับความคุ้มค่าตามกลยุทธ์ปัจจุบัน"}
            </span>
            <IconChevron rotated={openKey === "ranking"} />
          </button>
          {openKey === "ranking" && (
            <div className="accordion-body" style={{ paddingTop: 12 }}>
              <div style={{ marginBottom: 8 }}>
                {lang === "en" ? "Active mode:" : "โหมดที่ใช้อยู่:"}{" "}
                <strong>{payload.strategy.strategy_mode}</strong>
              </div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 10 }}>
                <span className="benefit-badge badge-promo">
                  {lang === "en" ? "Instant Off" : "ส่วนลดทันที"} ×
                  {payload.strategy.instant_discount_weight.toFixed(2)}
                </span>
                <span className="benefit-badge badge-green">
                  {lang === "en" ? "Cashback" : "เงินคืน"} ×
                  {payload.strategy.cashback_weight.toFixed(2)}
                </span>
                <span className="benefit-badge badge-purple">
                  {lang === "en" ? "Points" : "พ้อยท์"} ×
                  {payload.strategy.points_weight.toFixed(2)}
                </span>
                <span className="benefit-badge badge-info">
                  {lang === "en" ? "Coupon" : "คูปอง"} ×
                  {payload.strategy.coupon_weight.toFixed(2)}
                </span>
              </div>
              <div>
                {lang === "en" ? (
                  <>
                    budny checks <strong>EXCLUSION (0%)</strong> and{" "}
                    <strong>full caps</strong> first, converts points to THB using your{" "}
                    <strong>Strategy</strong> valuations, and ranks your active cards (
                    {payload.wallet.filter((c) => c.is_owned).length}).
                  </>
                ) : (
                  <>
                    ระบบจะตรวจ <strong>EXCLUSION (0%)</strong> และ{" "}
                    <strong>สถานะเพดานเต็ม</strong> ก่อนเสมอ จากนั้นแปลงพ้อยท์เป็นบาทตามเรทในแท็บ{" "}
                    <strong>กลยุทธ์</strong> แล้วจัดอันดับบัตรที่คุณถือใช้งาน (
                    {payload.wallet.filter((c) => c.is_owned).length} ใบ)
                  </>
                )}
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
              {lang === "en"
                ? `2. Expiring Promotions (${expiringOrActive.length})`
                : `2. เตือนโปรใกล้หมดอายุ (${expiringOrActive.length} รายการ)`}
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
                        {lang === "en"
                          ? `Ends ${item.expiry_date}`
                          : `หมดเขต ${item.expiry_date}`}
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
              {lang === "en"
                ? "3. 0% Traps, Exclusions & FX Fees"
                : "3. สรุปกับดัก 0%, ข้อยกเว้น & ยอดต่างประเทศ"}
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
                <strong>
                  {lang === "en"
                    ? "Foreign-registered merchants (THB charges often earn 0%):"
                    : "ร้านค้าจดทะเบียนต่างประเทศ (สกุลบาทไทยที่มักได้ 0%):"}
                </strong>
                <div style={{ marginTop: 4 }}>
                  {foreignMerchants.map((m) => getMerchantDisplay(m, lang).name).join(" · ")}
                </div>
                <div style={{ marginTop: 6 }}>
                  {lang === "en"
                    ? "• Most credit cards charge ~2.5% FX conversion fee and 1.0% DCC fee when billed in THB abroad."
                    : "• บัตรเครดิตทั่วไปมีค่าความเสี่ยงแปลงสกุลเงิน (FX Fee) ~2.5% และค่า DCC 1.0% หากเลือกตัดเป็นสกุลบาทในต่างประเทศ"}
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
              {lang === "en"
                ? "4. Recurring Online Service Bindings"
                : "4. ตรวจสอบการผูกบัตรบริการออนไลน์"}
            </span>
            <IconChevron rotated={openKey === "bindings"} />
          </button>
          {openKey === "bindings" && (
            <div className="accordion-body" style={{ paddingTop: 12 }}>
              {payload.serviceBindings.length === 0 ? (
                <div className="notes-box">
                  {lang === "en" ? (
                    <>
                      No automatic card bindings saved in{" "}
                      <span className="mono-text">user_service_bindings</span> for{" "}
                      <strong>{payload.user.username}</strong> — recommended:
                      <div style={{ marginTop: 6 }}>
                        • YouTube / Netflix / AI &amp; Monthly Apps (App Store / Google Play) →{" "}
                        <strong>CardX ULTRA (x5)</strong>
                        <br />• Grab / GrabFood / myAIS / True iService →{" "}
                        <strong>UOB One</strong>
                        <br />• TrueMoney (from Jan 1, 2027) → Avoid UOB One (0%)
                      </div>
                    </>
                  ) : (
                    <>
                      ยังไม่มีรายการผูกบัตรบริการอัตโนมัติใน{" "}
                      <span className="mono-text">user_service_bindings</span> สำหรับ{" "}
                      <strong>{payload.user.username}</strong> — แนะนำผูก:
                      <div style={{ marginTop: 6 }}>
                        • YouTube / Netflix / AI &amp; แอปรายเดือน (App Store / Google Play) →{" "}
                        <strong>CardX ULTRA (x5)</strong>
                        <br />• Grab / GrabFood / myAIS / True iService →{" "}
                        <strong>UOB One</strong>
                        <br />• TrueMoney (ตั้งแต่ 1 ม.ค. 2027) → หลีกเลี่ยง UOB One (ได้ 0%)
                      </div>
                    </>
                  )}
                </div>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  {payload.serviceBindings.map((b) => (
                    <div key={b.binding_id} className="notes-box">
                      <strong>{b.service_name}</strong> →{" "}
                      {b.bound_card_name ?? (lang === "en" ? "Unassigned" : "ยังไม่ระบุ")}
                      {b.notes && <div style={{ marginTop: 4 }}>{b.notes}</div>}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </section>

        <footer style={{ textAlign: "center", fontSize: 11.5, color: "var(--text-muted)", paddingTop: 4 }}>
          Icons by{" "}
          <a
            href="https://streamlinehq.com"
            target="_blank"
            rel="noopener noreferrer"
            style={{ color: "var(--primary-text)", textDecoration: "none" }}
          >
            Streamline
          </a>{" "}
          (CC BY 4.0)
        </footer>
      </main>
    </div>
  );
}
