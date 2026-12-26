"use client";

import type { CSSProperties } from "react";
import type { UiLang } from "@/lib/i18n";
import {
  CategoryDuotoneIcon,
  IconArrowRight,
  IconBalance,
  IconBell,
  IconBirthday,
  IconBookNote,
  IconCardStack,
  IconCashMoney,
  IconCheck,
  IconChevronDown,
  IconClock,
  IconClose,
  IconRefresh,
  IconReorder,
  IconSearch,
  IconShield,
  IconSliders,
  IconSparkCard,
  IconSparkles,
  IconStar,
  IconTarget,
  IconUser,
  IconWallet,
  IconWarning,
  IconWifiOffline,
  StrategyDuotoneIcon,
} from "./icons/DuotoneIcons";

export {
  CategoryDuotoneIcon,
  IconArrowRight,
  IconBalance,
  IconBell,
  IconBirthday,
  IconBookNote,
  IconCardStack,
  IconCashMoney,
  IconCheck,
  IconClock,
  IconClose,
  IconRefresh,
  IconReorder,
  IconSearch,
  IconShield,
  IconSliders,
  IconSparkCard,
  IconSparkles,
  IconStar,
  IconTarget,
  IconUser,
  IconWallet,
  IconWarning,
  IconWifiOffline,
  StrategyDuotoneIcon,
};

export function IconChevron({
  rotated = false,
  size = 16,
  rotateDeg,
  style,
}: {
  rotated?: boolean;
  size?: number;
  rotateDeg?: number;
  style?: CSSProperties;
}) {
  const deg = rotateDeg !== undefined ? rotateDeg : rotated ? 180 : 0;
  return (
    <IconChevronDown
      size={size}
      style={{
        transform: `rotate(${deg}deg)`,
        transition: "transform 0.18s ease",
        ...style,
      }}
    />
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
