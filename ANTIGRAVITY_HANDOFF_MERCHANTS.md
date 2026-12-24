# Budny Handoff: Smart Merchant Search, Featured/Collapsible Lists & Pinned Merchants

## 1. Completed Neon DB Changes (`budny_db`, schema `budny`)
Already executed and verified on **2026-12-23**:

1. **New columns on `budny.merchants`**:
   - `is_featured BOOLEAN NOT NULL DEFAULT false`
   - `search_keywords TEXT` (Thai/English aliases, abbreviations, synonyms)
   - Index: `idx_merchants_featured (category_id, is_featured, sort_order)`
2. **New table `budny.user_pinned_merchants`**:
   ```sql
   CREATE TABLE IF NOT EXISTS budny.user_pinned_merchants (
     user_id INTEGER NOT NULL REFERENCES budny.users(id) ON DELETE CASCADE,
     merchant_id INTEGER NOT NULL REFERENCES budny.merchants(id) ON DELETE CASCADE,
     sort_order INTEGER NOT NULL DEFAULT 0,
     pinned_at TIMESTAMPTZ NOT NULL DEFAULT now(),
     PRIMARY KEY (user_id, merchant_id)
   );
   CREATE INDEX IF NOT EXISTS idx_user_pinned_merchants_user
     ON budny.user_pinned_merchants(user_id, sort_order, pinned_at DESC);
   ```
3. **Curated merchant & scope totals**:
   - `budny.merchants`: **247 total** (`63` `is_featured = true`, `184` expandable `is_featured = false`)
   - `budny.card_rule_scopes`: **534 total**
   - Single-merchant scopes fixed (`SUSHIRO`, `MO_MO_PARADISE`, `HAPPITAT_DINING`, `AVIS`, `AIA_INSURANCE`, `AGODA`, `BOOKING_COM`, `TRIP_COM`, `SHOPEE`, `LAZADA`, `INDEX_LIVING_MALL`)
   - `CARDX_JCB_DELIVERY_STREAM`: removed `YOUTUBE_PREMIUM` and `ALL`; mapped exact 10 delivery + 8 streaming apps (`GRAB` + `GRABFOOD` = 19 scopes)
   - `CARDX_UP2ME_OTA_DEALS`: mapped to Mastercard-eligible `AGODA`, `TRIP_COM`, `HOTELS_COM`
   - `KRUNGSRI_PAYSAVE_DINING`: **96** merchant entries (covering 120+ official brands incl. grouped OISHI/Masa/Seki/Public Market/Public Lane + `SUSHIRO`)
   - `KRUNGSRI_MED1_HOSPITAL`: **24** hospital entries; `KTC_UP_DIA_HOSPITAL5`: **2** (`HOSP_BUMRUNGRAD`, `HOSP_JETANIN`)
   - `KRUNGSRI_HHQ4_HOME`: **15** entries; CardX `HOME_FULL`: **33**, `HOME_INST`: **30**
   - Expiring promos (incl. 31 Dec 2026) were **kept** as requested.

## 2. Minimal UI / API Updates Requested
Target only the merchant picker & API files (do not rescan the entire repo unnecessarily):

1. **Extend Merchant type & query**:
   - Select `is_featured` and `search_keywords` from `budny.merchants`.
   - Load current user's pinned merchant IDs from `budny.user_pinned_merchants` (order by `sort_order, pinned_at DESC`).
2. **Add Pin/Unpin API route** (e.g., `/api/merchants/pin` — `POST` / `DELETE` using existing session auth):
   - `POST`: insert into `budny.user_pinned_merchants (user_id, merchant_id)` with `ON CONFLICT DO NOTHING`.
   - `DELETE`: delete from `budny.user_pinned_merchants WHERE user_id = $1 AND merchant_id = $2`.
3. **Update Merchant Picker UI (`TabPickCard.tsx` or equivalent)**:
   - **Global Instant Search bar at top**: match case-insensitively against `name`, `subtitle`, `code`, AND `search_keywords` across all categories immediately when typing.
   - **Pinned & Recent row above categories**:
     - Show user's pinned merchants from `user_pinned_merchants` (with star/pin toggle icon on each merchant chip/card).
     - Optionally show 4–6 recent merchants from `localStorage`.
   - **Category view (prevent long scrolling)**:
     - Show `is_featured = true` merchants first.
     - Always keep catch-all general merchants accessible (e.g., `GENERAL_RESTAURANT`, `HOSPITAL_CLINIC`, `GENERAL_INSURANCE`).
     - Collapse `is_featured = false` merchants behind a toggle button: `ดูร้านที่ร่วมโปรเพิ่มเติม (+N ร้าน)`.
     - Optionally group by `parent_group` inside the expanded section.
4. **Verify**: Run `npx tsc --noEmit`.
