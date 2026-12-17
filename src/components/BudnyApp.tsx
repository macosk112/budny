"use client";

import { useCallback, useEffect, useState } from "react";
import type { BootstrapPayload, WalletCard } from "@/lib/types";
import { CardZoomModal } from "./CardZoomModal";
import { GreetingSplash } from "./GreetingSplash";
import {
  IconBookNote,
  IconSliders,
  IconSparkCard,
  IconWallet,
} from "./Icons";
import { TabGuide } from "./TabGuide";
import { TabMyCards } from "./TabMyCards";
import { TabPickCard } from "./TabPickCard";
import { TabStrategy } from "./TabStrategy";

const CACHE_KEY = "budny_neon_cache_v1";

type TabId = "pick" | "cards" | "strategy" | "guide";

export function BudnyApp() {
  const [payload, setPayload] = useState<BootstrapPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [offlineFallback, setOfflineFallback] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<TabId>("pick");
  const [zoomedCard, setZoomedCard] = useState<WalletCard | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = useCallback((message: string) => {
    setToast(message);
    window.setTimeout(() => {
      setToast((prev) => (prev === message ? null : prev));
    }, 2000);
  }, []);

  const fetchBootstrap = useCallback(async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/budny/bootstrap", { cache: "no-store" });
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }
      const data = (await res.json()) as BootstrapPayload;
      setPayload(data);
      setOfflineFallback(false);
      try {
        localStorage.setItem(CACHE_KEY, JSON.stringify(data));
      } catch {
        // Ignore storage quota errors
      }
    } catch (err) {
      let cached: BootstrapPayload | null = null;
      try {
        const raw = localStorage.getItem(CACHE_KEY);
        if (raw) cached = JSON.parse(raw) as BootstrapPayload;
      } catch {
        cached = null;
      }
      if (cached) {
        setPayload(cached);
        setOfflineFallback(true);
      } else {
        setErrorMsg(
          err instanceof Error ? err.message : "ไม่สามารถเชื่อมต่อ Neon Database ได้"
        );
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchBootstrap();
  }, [fetchBootstrap]);

  async function handleUpdateCard(
    userCardId: number,
    patch: Record<string, unknown>
  ) {
    const res = await fetch("/api/budny/cards", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ user_card_id: userCardId, ...patch }),
    });
    if (!res.ok) {
      showToast("บันทึกข้อมูลบัตรไม่สำเร็จ");
      return;
    }
    await fetchBootstrap();
    showToast("อัปเดตบัตรแล้ว");
  }

  async function handleToggleCapFull(
    userCardId: number,
    capGroupId: number,
    isCapFull: boolean
  ) {
    const res = await fetch("/api/budny/caps", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        user_card_id: userCardId,
        cap_group_id: capGroupId,
        is_cap_full: isCapFull,
      }),
    });
    if (!res.ok) {
      showToast("อัปเดตสถานะเพดานไม่สำเร็จ");
      return;
    }
    await fetchBootstrap();
    showToast(isCapFull ? "ตั้งเพดานเต็มแล้ว" : "เปิดใช้เพดานปกติแล้ว");
  }

  async function handleToggleRegistration(
    userCardId: number,
    ruleId: number,
    registered: boolean
  ) {
    const res = await fetch("/api/budny/registrations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        user_card_id: userCardId,
        rule_id: ruleId,
        status: registered ? "REGISTERED" : "PENDING",
      }),
    });
    if (!res.ok) {
      showToast("อัปเดตการลงทะเบียนไม่สำเร็จ");
      return;
    }
    await fetchBootstrap();
    showToast(registered ? "บันทึกการลงทะเบียนแล้ว" : "ยกเลิกสถานะลงทะเบียนแล้ว");
  }

  async function handleUpdateStrategy(patch: Record<string, unknown>) {
    const res = await fetch("/api/budny/strategy", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
    if (!res.ok) {
      showToast("บันทึกกลยุทธ์ไม่สำเร็จ");
      return;
    }
    await fetchBootstrap();
    showToast("บันทึกการตั้งค่าแล้ว");
  }

  async function handleMonthlyReset() {
    const res = await fetch("/api/budny/monthly-reset", { method: "POST" });
    if (!res.ok) {
      showToast("รีเซ็ตไม่สำเร็จ");
      return;
    }
    await fetchBootstrap();
    showToast("รีเซ็ตขึ้นเดือนใหม่เรียบร้อย");
  }

  async function handleSavePreferences(prefPatch: Record<string, unknown>) {
    await handleUpdateStrategy({ ui_preferences: prefPatch });
  }

  async function handleSaveZoomCardImage(
    userCardId: number,
    url: string | null
  ) {
    await handleUpdateCard(userCardId, { custom_image_url: url });
    setZoomedCard(null);
  }

  return (
    <div className="app-outer">
      <GreetingSplash />

      <div className="app-shell">
        {offlineFallback && (
          <div className="inline-warning" style={{ margin: "10px 16px 0" }}>
            📡 โหมดออฟไลน์: กำลังแสดงข้อมูลล่าสุดจากแคชในเครื่อง
          </div>
        )}

        {errorMsg && !payload ? (
          <div className="feed-container" style={{ marginTop: 40 }}>
            <div className="budny-card" style={{ textAlign: "center" }}>
              <h2 className="card-title">เชื่อมต่อฐานข้อมูลไม่สำเร็จ</h2>
              <div className="card-subtitle" style={{ marginTop: 6 }}>
                {errorMsg}
              </div>
              <button
                type="button"
                className="btn-primary-soft"
                style={{ marginTop: 14 }}
                onClick={fetchBootstrap}
              >
                ลองเชื่อมต่อใหม่
              </button>
            </div>
          </div>
        ) : loading && !payload ? (
          <div className="feed-container">
            <div className="budny-card">
              <div className="card-subtitle">กำลังโหลดข้อมูลบัตรและโปรโมชัน...</div>
            </div>
          </div>
        ) : payload ? (
          <>
            {activeTab === "pick" && (
              <TabPickCard
                payload={payload}
                onJumpTab={setActiveTab}
                onZoomCard={setZoomedCard}
                onSavePreferences={handleSavePreferences}
              />
            )}

            {activeTab === "cards" && (
              <TabMyCards
                payload={payload}
                onZoomCard={setZoomedCard}
                onUpdateCard={handleUpdateCard}
                onToggleCapFull={handleToggleCapFull}
                onToggleRegistration={handleToggleRegistration}
                onMonthlyReset={handleMonthlyReset}
                onToggleWebImages={(useWeb) =>
                  handleSavePreferences({ use_web_images: useWeb })
                }
              />
            )}

            {activeTab === "strategy" && (
              <TabStrategy
                payload={payload}
                onUpdateStrategy={handleUpdateStrategy}
              />
            )}

            {activeTab === "guide" && <TabGuide payload={payload} />}
          </>
        ) : null}

        {/* Bottom Navigation */}
        <nav className="bottom-nav" aria-label="เมนูหลัก">
          <button
            type="button"
            className={`nav-item ${activeTab === "pick" ? "is-active" : ""}`}
            data-action="nav-pick"
            onClick={() => setActiveTab("pick")}
          >
            <IconSparkCard />
            <span className="nav-label">ใช้บัตรนี้</span>
          </button>

          <button
            type="button"
            className={`nav-item ${activeTab === "cards" ? "is-active" : ""}`}
            data-action="nav-cards"
            onClick={() => setActiveTab("cards")}
          >
            <IconWallet />
            <span className="nav-label">บัตรของฉัน</span>
          </button>

          <button
            type="button"
            className={`nav-item ${activeTab === "strategy" ? "is-active" : ""}`}
            data-action="nav-strategy"
            onClick={() => setActiveTab("strategy")}
          >
            <IconSliders />
            <span className="nav-label">กลยุทธ์</span>
          </button>

          <button
            type="button"
            className={`nav-item ${activeTab === "guide" ? "is-active" : ""}`}
            data-action="nav-guide"
            onClick={() => setActiveTab("guide")}
          >
            <IconBookNote />
            <span className="nav-label">เกณฑ์ &amp; โน้ต</span>
          </button>
        </nav>

        {/* Card Zoom Modal */}
        {zoomedCard && payload && (
          <CardZoomModal
            card={zoomedCard}
            rules={payload.rules}
            capStatuses={payload.capStatuses}
            useWebImages={payload.user.ui_preferences.use_web_images}
            onClose={() => setZoomedCard(null)}
            onSaveImageUrl={handleSaveZoomCardImage}
          />
        )}

        {/* Toast Notification */}
        {toast && (
          <div className="toast-pill" role="status" aria-live="polite">
            <span className="toast-check">✓</span>
            <span>{toast}</span>
          </div>
        )}
      </div>
    </div>
  );
}
