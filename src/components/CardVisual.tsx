"use client";

import { useEffect, useRef, useState } from "react";

interface CardVisualProps {
  cardCode: string;
  cardName: string;
  issuerBank: string;
  network: string;
  imageUrl?: string | null;
  useWebImages?: boolean;
  size?: "sm" | "md" | "lg";
  onClick?: () => void;
}

const CARD_PALETTES: Record<
  string,
  { bg1: string; bg2: string; accent: string; text: string; tag: string }
> = {
  UOB_ONE: {
    bg1: "#E4EFF8",
    bg2: "#CBE0F2",
    accent: "#285D94",
    text: "#1B3F66",
    tag: "UOB ONE",
  },
  CARDX_ULTRA: {
    bg1: "#EFEAFB",
    bg2: "#DFD4F8",
    accent: "#553C9A",
    text: "#3C2873",
    tag: "ULTRA",
  },
  CARDX_UP2ME: {
    bg1: "#FCEBF4",
    bg2: "#F7D5E8",
    accent: "#A32C68",
    text: "#701C47",
    tag: "UP2ME",
  },
  KBANK_TITANIUM: {
    bg1: "#E5F5EC",
    bg2: "#C8EAD7",
    accent: "#176B45",
    text: "#114D32",
    tag: "TITANIUM",
  },
  BBL_M_LUXE: {
    bg1: "#E9ECF7",
    bg2: "#D4DAF0",
    accent: "#2B408C",
    text: "#1E2D66",
    tag: "M LUXE",
  },
  KRUNGSRI_HOMEPRO: {
    bg1: "#FFF1E2",
    bg2: "#FDE0C2",
    accent: "#A85116",
    text: "#75370D",
    tag: "HOMEPRO",
  },
  KTC_JCB_ULTIMATE: {
    bg1: "#ECEFF6",
    bg2: "#D8DFEE",
    accent: "#2C3E6B",
    text: "#1F2D4F",
    tag: "JCB ULTIMATE",
  },
  KTC_UNIONPAY_DIAMOND: {
    bg1: "#F4EEF2",
    bg2: "#E6DCE3",
    accent: "#6B3A57",
    text: "#49243A",
    tag: "UP DIAMOND",
  },
  CARDX_JCB_PLATINUM: {
    bg1: "#EEF0FA",
    bg2: "#DCE1F4",
    accent: "#465196",
    text: "#2D356B",
    tag: "JCB PLATINUM",
  },
  KTC_DIGITAL_WORLD_MC: {
    bg1: "#EAF3F5",
    bg2: "#D4E6EB",
    accent: "#1E5B6B",
    text: "#133F4A",
    tag: "DIGITAL WORLD",
  },
  KTC_VISA_SIGNATURE: {
    bg1: "#F5F2EA",
    bg2: "#E8E2D2",
    accent: "#5D5236",
    text: "#3E3622",
    tag: "VISA SIGNATURE",
  },
};

const BANK_PALETTES: Array<{
  match: string;
  bg1: string;
  bg2: string;
  accent: string;
  text: string;
}> = [
  { match: "uob", bg1: "#E4EFF8", bg2: "#CBE0F2", accent: "#285D94", text: "#1B3F66" },
  { match: "cardx", bg1: "#EFEAFB", bg2: "#DFD4F8", accent: "#553C9A", text: "#3C2873" },
  { match: "scb", bg1: "#EFEAFB", bg2: "#DFD4F8", accent: "#553C9A", text: "#3C2873" },
  { match: "kbank", bg1: "#E5F5EC", bg2: "#C8EAD7", accent: "#176B45", text: "#114D32" },
  { match: "kasikorn", bg1: "#E5F5EC", bg2: "#C8EAD7", accent: "#176B45", text: "#114D32" },
  { match: "bangkok", bg1: "#E9ECF7", bg2: "#D4DAF0", accent: "#2B408C", text: "#1E2D66" },
  { match: "bbl", bg1: "#E9ECF7", bg2: "#D4DAF0", accent: "#2B408C", text: "#1E2D66" },
  { match: "krungsri", bg1: "#FFF1E2", bg2: "#FDE0C2", accent: "#A85116", text: "#75370D" },
  { match: "ktc", bg1: "#EDF2F0", bg2: "#DCE5E1", accent: "#2E3A46", text: "#2E3A46" },
  { match: "ttb", bg1: "#E9F2FB", bg2: "#D1E4F7", accent: "#1D5A8A", text: "#154166" },
  { match: "aeon", bg1: "#FCEBF4", bg2: "#F7D5E8", accent: "#A32C68", text: "#701C47" },
];

function deriveCardTag(cardName: string, issuerBank: string): string {
  const bankPrefix = issuerBank.split(/\s+/)[0] ?? "";
  let cleaned = cardName.trim();
  if (bankPrefix && cleaned.toLowerCase().startsWith(bankPrefix.toLowerCase())) {
    cleaned = cleaned.slice(bankPrefix.length).trim();
  }
  cleaned = cleaned
    .replace(/\b(Visa|Mastercard|UnionPay|JCB|Signature|Platinum|Credit Card)\b/gi, "")
    .replace(/\s+/g, " ")
    .trim();
  return (cleaned || cardName).toUpperCase().slice(0, 14);
}

function getFallbackPalette(cardCode: string, cardName: string, issuerBank: string) {
  const known = CARD_PALETTES[cardCode];
  if (known) return known;
  const hay = `${issuerBank} ${cardName} ${cardCode}`.toLowerCase();
  const bankMatch = BANK_PALETTES.find((b) => hay.includes(b.match));
  return {
    bg1: bankMatch?.bg1 ?? "#EEF3F1",
    bg2: bankMatch?.bg2 ?? "#DCE6E2",
    accent: bankMatch?.accent ?? "#146356",
    text: bankMatch?.text ?? "#2E3A46",
    tag: deriveCardTag(cardName, issuerBank),
  };
}

export function CardVisual({
  cardCode,
  cardName,
  issuerBank,
  network,
  imageUrl,
  useWebImages = true,
  size = "md",
  onClick,
}: CardVisualProps) {
  const [imgLoaded, setImgLoaded] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);
  const imgRef = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    setImgFailed(false);
    setImgLoaded(false);
    const el = imgRef.current;
    if (el && el.complete && el.naturalWidth > 0) {
      setImgLoaded(true);
    }
  }, [imageUrl, useWebImages]);

  const palette = getFallbackPalette(cardCode, cardName, issuerBank);

  const sizeClass =
    size === "sm"
      ? "card-visual-sm"
      : size === "lg"
      ? "card-visual-lg"
      : "card-visual-md";

  const showWebImage = Boolean(imageUrl) && useWebImages && !imgFailed;

  const content = (
    <div className={`card-visual ${sizeClass}`}>
      {/* Layer 3: Crisp Offline Inline SVG */}
      <svg
        viewBox="0 0 160 101"
        className="card-visual-svg"
        aria-hidden="true"
        preserveAspectRatio="xMidYMid slice"
      >
        <defs>
          <linearGradient id={`grad-${cardCode}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={palette.bg1} />
            <stop offset="100%" stopColor={palette.bg2} />
          </linearGradient>
        </defs>
        <rect width="160" height="101" rx="10" fill={`url(#grad-${cardCode})`} />
        <circle cx="136" cy="22" r="28" fill={palette.accent} fillOpacity="0.09" />
        <circle cx="116" cy="84" r="22" fill={palette.accent} fillOpacity="0.07" />
        <rect
          x="14"
          y="30"
          width="20"
          height="15"
          rx="3"
          fill="#FFFFFF"
          fillOpacity="0.72"
          stroke={palette.accent}
          strokeOpacity="0.35"
          strokeWidth="1"
        />
        <text
          x="14"
          y="20"
          fill={palette.accent}
          fontSize="8.5"
          fontWeight="700"
          fontFamily="sans-serif"
          letterSpacing="0.5"
        >
          {issuerBank.toUpperCase()}
        </text>
        <text
          x="14"
          y="78"
          fill={palette.text}
          fontSize="11.5"
          fontWeight="700"
          fontFamily="sans-serif"
        >
          {palette.tag}
        </text>
        <text
          x="146"
          y="88"
          textAnchor="end"
          fill={palette.accent}
          fontSize="8"
          fontWeight="700"
          fontFamily="sans-serif"
        >
          {network}
        </text>
      </svg>

      {/* Layer 1 & 2: User custom image or bank web image */}
      {showWebImage && (
        <img
          ref={imgRef}
          src={imageUrl ?? ""}
          alt={cardName}
          loading="lazy"
          referrerPolicy="no-referrer"
          className={`card-visual-img ${imgLoaded ? "is-loaded" : ""}`}
          onLoad={() => setImgLoaded(true)}
          onError={() => setImgFailed(true)}
        />
      )}
    </div>
  );

  if (onClick) {
    return (
      <button
        type="button"
        className="card-visual-btn"
        onClick={onClick}
        aria-label={`ดูรายละเอียดหน้าบัตร ${cardName}`}
      >
        {content}
      </button>
    );
  }

  return content;
}
