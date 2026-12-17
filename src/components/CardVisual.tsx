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
  KTC_CREDIT: {
    bg1: "#E6ECEA",
    bg2: "#D5E0DC",
    accent: "#2E3A46",
    text: "#2E3A46",
    tag: "KTC",
  },
};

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

  const palette = CARD_PALETTES[cardCode] ?? {
    bg1: "#EEF3F1",
    bg2: "#DCE6E2",
    accent: "#146356",
    text: "#2E3A46",
    tag: cardCode,
  };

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
