"use client";

import { useEffect, useState } from "react";

export function GreetingSplash() {
  const [fading, setFading] = useState(false);
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    // 0.55s light sweep across the budny logo before fading smoothly into main screen
    const fadeTimer = window.setTimeout(() => {
      setFading(true);
    }, 580);

    const hideTimer = window.setTimeout(() => {
      setHidden(true);
    }, 820);

    return () => {
      window.clearTimeout(fadeTimer);
      window.clearTimeout(hideTimer);
    };
  }, []);

  if (hidden) return null;

  return (
    <div
      className={`greeting-overlay ${fading ? "is-fading" : ""}`}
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
