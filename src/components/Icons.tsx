"use client";

import type { UiLang } from "@/lib/i18n";

export function IconSparkCard({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="2" y="5" width="20" height="14" rx="3" />
      <line x1="2" y1="10" x2="22" y2="10" />
      <line x1="6" y1="15" x2="10" y2="15" />
    </svg>
  );
}

export function IconWallet({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M19 7V5a2 2 0 0 0-2-2H5a2 2 0 0 0 0 4h14a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5" />
      <circle cx="17" cy="13" r="1" />
    </svg>
  );
}

export function IconSliders({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <line x1="4" y1="6" x2="20" y2="6" />
      <line x1="4" y1="12" x2="20" y2="12" />
      <line x1="4" y1="18" x2="20" y2="18" />
      <circle cx="9" cy="6" r="2" fill="var(--bg-card)" />
      <circle cx="15" cy="12" r="2" fill="var(--bg-card)" />
      <circle cx="10" cy="18" r="2" fill="var(--bg-card)" />
    </svg>
  );
}

export function IconBookNote({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
      <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
    </svg>
  );
}

export function IconReorder({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <line x1="3" y1="8" x2="21" y2="8" />
      <line x1="3" y1="16" x2="21" y2="16" />
      <polyline points="8 4 12 2 16 4" />
      <polyline points="8 20 12 22 16 20" />
    </svg>
  );
}

export function IconChevron({ rotated = false, size = 18 }: { rotated?: boolean; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      style={{
        transform: rotated ? "rotate(180deg)" : "rotate(0deg)",
        transition: "transform 0.18s ease",
      }}
      aria-hidden="true"
    >
      <polyline points="6 9 12 15 18 9" />
    </svg>
  );
}

export function IconCardStack({ size = 13 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.1"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="2" y="7" width="15" height="11" rx="2" />
      <path d="M7 7V5a2 2 0 0 1 2-2h11a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-3" />
    </svg>
  );
}

export function LangSwitchPill({
  lang,
  onChange,
}: {
  lang: UiLang;
  onChange: (next: UiLang) => void;
}) {
  const nextLang: UiLang = lang === "th" ? "en" : "th";
  return (
    <button
      type="button"
      className="lang-switch-btn"
      role="switch"
      aria-checked={lang === "en"}
      aria-label={lang === "th" ? "Switch UI to English" : "สลับภาษาเป็นภาษาไทย"}
      title={lang === "th" ? "Switch to English" : "สลับเป็นภาษาไทย"}
      data-action="toggle-lang"
      onClick={() => onChange(nextLang)}
    >
      <span className={`lang-seg ${lang === "th" ? "is-active" : ""}`}>TH</span>
      <span className={`lang-seg ${lang === "en" ? "is-active" : ""}`}>EN</span>
    </button>
  );
}
