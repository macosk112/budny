"use client";

import { useState } from "react";
import type { ActiveCardRule, CapStatus, WalletCard } from "@/lib/types";
import { CardVisual } from "./CardVisual";

interface CardZoomModalProps {
  card: WalletCard;
  rules: ActiveCardRule[];
  capStatuses: CapStatus[];
  useWebImages: boolean;
  onClose: () => void;
  onSaveImageUrl: (userCardId: number, url: string | null) => Promise<void>;
}

export function CardZoomModal({
  card,
  rules,
  capStatuses,
  useWebImages,
  onClose,
  onSaveImageUrl,
}: CardZoomModalProps) {
  const [imageDraft, setImageDraft] = useState(card.custom_image_url ?? "");
  const [saving, setSaving] = useState(false);

  const cardRules = rules.filter((r) => r.card_id === card.card_id);
  const cardCaps = capStatuses.filter((c) => c.user_card_id === card.user_card_id);

  async function handleSave() {
    setSaving(true);
    try {
      await onSaveImageUrl(card.user_card_id, imageDraft.trim() || null);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={card.card_name}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bottom-sheet">
        <div className="sheet-grabber" />

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
          <div>
            <h2 className="card-title">{card.display_card_label}</h2>
            <div className="card-subtitle">
              {card.issuer_bank} · {card.network}
            </div>
          </div>
          <button type="button" className="btn-soft btn-sm" onClick={onClose}>
            ปิด
          </button>
        </div>

        <div style={{ display: "flex", justifyContent: "center", margin: "16px 0" }}>
          <CardVisual
            cardCode={card.card_code}
            cardName={card.card_name}
            issuerBank={card.issuer_bank}
            network={card.network}
            imageUrl={card.effective_image_url}
            useWebImages={useWebImages}
            size="lg"
          />
        </div>

        <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 14 }}>
          <span className="benefit-badge badge-neutral">
            ค่าธรรมเนียมรายปี {card.annual_fee_thb === 0 ? "ฟรีตลอดชีพ" : `${card.annual_fee_thb.toLocaleString()} บ.`}
          </span>
          {card.waiver_spend_target && (
            <span className="benefit-badge badge-info">
              เวฟยอด {card.waiver_spend_target.toLocaleString()} บ./ปี
            </span>
          )}
          {card.waiver_tx_target && (
            <span className="benefit-badge badge-info">
              เวฟ {card.waiver_tx_target} ครั้ง/ปี
            </span>
          )}
          <span className="benefit-badge badge-promo">
            FX {card.fx_fee_pct.toFixed(1)}% · DCC {card.dcc_fee_pct.toFixed(1)}%
          </span>
        </div>

        {cardCaps.length > 0 && (
          <div style={{ marginBottom: 14 }}>
            <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 6 }}>สถานะเพดาน</div>
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              {cardCaps.map((cap) => (
                <div
                  key={cap.cap_group_id}
                  style={{
                    padding: "8px 10px",
                    borderRadius: "var(--radius-md)",
                    background: cap.is_cap_full ? "var(--warn-bg)" : "var(--bg-surface)",
                    border: "1px solid var(--border)",
                    fontSize: 14,
                    display: "flex",
                    justifyContent: "space-between",
                  }}
                >
                  <span>{cap.cap_group_name}</span>
                  <strong>{cap.is_cap_full ? "เต็มเพดาน" : `${cap.cap_value.toLocaleString()}`}</strong>
                </div>
              ))}
            </div>
          </div>
        )}

        <div style={{ marginBottom: 14 }}>
          <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 6 }}>
            สิทธิประโยชน์และเงื่อนไขในระบบ ({cardRules.length})
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {cardRules.map((r) => (
              <div key={r.rule_id} className="notes-box">
                <div style={{ fontWeight: 700, color: "var(--text-primary)" }}>{r.title}</div>
                {r.notes && <div style={{ marginTop: 2 }}>{r.notes}</div>}
              </div>
            ))}
          </div>
        </div>

        <div
          style={{
            padding: 12,
            borderRadius: "var(--radius-md)",
            background: "var(--bg-app)",
            border: "1px solid var(--border)",
          }}
        >
          <label
            htmlFor="custom-card-img-url"
            style={{ display: "block", fontSize: 14, fontWeight: 700, marginBottom: 6 }}
          >
            URL รูปหน้าบัตรกำหนดเอง (สัดส่วน 1.586:1)
          </label>
          <div style={{ display: "flex", gap: 8 }}>
            <input
              id="custom-card-img-url"
              type="url"
              placeholder="https://... (เว้นว่างเพื่อใช้รูปมาตรฐาน)"
              value={imageDraft}
              onChange={(e) => setImageDraft(e.target.value)}
              style={{
                flex: 1,
                minHeight: 44,
                padding: "8px 10px",
                borderRadius: "var(--radius-md)",
                border: "1px solid var(--border-strong)",
                background: "var(--bg-card)",
                color: "var(--text-primary)",
                fontSize: 14,
              }}
            />
            <button
              type="button"
              className="btn-primary-soft"
              disabled={saving}
              onClick={handleSave}
            >
              {saving ? "บันทึก..." : "บันทึก"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
