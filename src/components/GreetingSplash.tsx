"use client";

import { useEffect, useState } from "react";

interface GreetingSplashProps {
  isReady: boolean;
}

export function GreetingSplash({ isReady }: GreetingSplashProps) {
  const [minElapsed, setMinElapsed] = useState(false);
  const [maxElapsed, setMaxElapsed] = useState(false);
  const [hidden, setHidden] = useState(false);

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

  const shouldFade = minElapsed && (isReady || maxElapsed);

  useEffect(() => {
    if (!shouldFade) return;
    const hideTimer = window.setTimeout(() => setHidden(true), 260);
    return () => window.clearTimeout(hideTimer);
  }, [shouldFade]);

  if (hidden) return null;

  return (
    <div
      className={`greeting-overlay ${shouldFade ? "is-fading" : ""}`}
      role="status"
      aria-label="กำลังเปิดแอป budny"
    >
      <div className="greeting-logo-frame">
        <img
          src="/logo-card-light.png"
          alt="budny"
          className="greeting-logo-img"
        />
        <div className="greeting-light-sweep" />
      </div>
      <div className="greeting-subtitle">budny · คู่หูเลือกบัตรที่คุ้มที่สุด</div>
    </div>
  );
}
