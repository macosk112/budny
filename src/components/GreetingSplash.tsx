"use client";

import { useCallback, useEffect, useState } from "react";
import type { UiLang } from "@/lib/i18n";

interface GreetingSplashProps {
  isReady: boolean;
  manualOpen?: boolean;
  onDismissManual?: () => void;
  lang?: UiLang;
}

export function GreetingSplash({
  isReady,
  manualOpen = false,
  onDismissManual,
  lang = "th",
}: GreetingSplashProps) {
  const [minElapsed, setMinElapsed] = useState(false);
  const [maxElapsed, setMaxElapsed] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [manualFading, setManualFading] = useState(false);

  useEffect(() => {
    // ~1.05s minimum splash so the 0.85s light sweep completes cleanly while data & images preload
    const minTimer = window.setTimeout(() => setMinElapsed(true), 1050);
    // Safety cap at 1.8s so slow networks never stall the user
    const maxTimer = window.setTimeout(() => setMaxElapsed(true), 1800);

    return () => {
      window.clearTimeout(minTimer);
      window.clearTimeout(maxTimer);
    };
  }, []);

  const autoFading = minElapsed && (isReady || maxElapsed);

  useEffect(() => {
    if (!autoFading) return;
    const hideTimer = window.setTimeout(() => setHidden(true), 260);
    return () => window.clearTimeout(hideTimer);
  }, [autoFading]);

  useEffect(() => {
    if (manualOpen) {
      setManualFading(false);
    }
  }, [manualOpen]);

  const dismissManual = useCallback(() => {
    if (!manualOpen || manualFading) return;
    setManualFading(true);
    window.setTimeout(() => {
      setManualFading(false);
      onDismissManual?.();
    }, 200);
  }, [manualOpen, manualFading, onDismissManual]);

  useEffect(() => {
    if (!manualOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        dismissManual();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [manualOpen, dismissManual]);

  if (hidden && !manualOpen) return null;

  const isFading = manualOpen ? manualFading : autoFading;

  return (
    <div
      key={manualOpen ? "manual-greeting" : "auto-greeting"}
      className={`greeting-overlay ${manualOpen ? "is-manual" : ""} ${
        isFading ? "is-fading" : ""
      }`}
      role={manualOpen ? "dialog" : "status"}
      aria-modal={manualOpen ? true : undefined}
      aria-label={
        manualOpen
          ? lang === "en"
            ? "budny welcome screen, tap to return"
            : "หน้าจอต้อนรับ budny แตะเพื่อกลับเข้าแอป"
          : lang === "en"
          ? "Opening budny"
          : "กำลังเปิดแอป budny"
      }
      onClick={manualOpen ? dismissManual : undefined}
    >
      <div className="greeting-logo-frame">
        <img
          src="/logo-card-light.png"
          alt="budny"
          className="greeting-logo-img"
        />
        <div className="greeting-light-sweep" />
      </div>
      <div className="greeting-subtitle">
        {lang === "en"
          ? "budny · Your smartest card picker"
          : "budny · คู่หูเลือกบัตรที่คุ้มที่สุด"}
      </div>
      {manualOpen && (
        <div className="greeting-tap-hint">
          {lang === "en" ? "Tap anywhere to return" : "แตะที่ใดก็ได้เพื่อกลับเข้าแอป"}
        </div>
      )}
    </div>
  );
}
