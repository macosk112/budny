# Antigravity Handoff: เพิ่มหมวด Airport Lounge & เรียงลำดับสิทธิ์ทุกบัตร

## 1. สิ่งที่อัปเดตลง Neon DB (`budny_db`) เรียบร้อยแล้ว
- เพิ่มบัตรใหม่ 2 ใบ: `KTC_DIGITAL_WORLD_MC`, `KTC_VISA_SIGNATURE` (รวมทั้งหมดใน DB = 11 บัตร)
- เพิ่ม Category ใหม่ใน `budny.categories`: `code = 'AIRPORT_LOUNGE'`, `name = 'ห้องรับรองสนามบิน (Airport Lounge)'`, `emoji = '🛋️'`, `sort_order = 7`
- เพิ่ม Merchant 1 ร้านค้าใน `budny.merchants`: `code = 'AIRPORT_LOUNGE_ALL'` (อยู่ใต้ `AIRPORT_LOUNGE`)
- อัปเดตกฎสิทธิ์ Lounge (`rule_type = 'NON_SPEND_PERK'`) + `card_cap_groups` (`cap_basis = 'USAGE_COUNT'`, `reset_period = 'YEARLY'`) + `extra_conditions` (`lounge_annual_quota`, `domestic_quota`, `international_quota`, `lounge_networks`) และผูก `card_rule_scopes` กับ `AIRPORT_LOUNGE_ALL` ครบทุกบัตรที่มีสิทธิ์ฟรี:
  1. `KTC_JCB_ULTIMATE` — 18 ครั้ง/ปี (Miracle BKK 2 + LoungeKey 8 + JCB JP/HI 8) | `priority_override = 180`
  2. `CARDX_JCB_PLATINUM` — 14 ครั้ง/ปี (LoungeKey 8 + JCB JP/HI 6) | `priority_override = 140`
  3. `BBL_M_LUXE` — 2 ครั้ง/ปี (Miracle BKK & DMK ไม่จำกัดสายการบิน; ปีถัดไปต้องมียอด 400,000 บ.) | `priority_override = 25`
  4. `KTC_UNIONPAY_DIAMOND` — 2 ครั้ง/ปี (Miracle BKK การบินไทย) + โปร DragonPass 1 ครั้ง (`priority_override = 20 / 10`)
  5. `KTC_DIGITAL_WORLD_MC` — 2 ครั้ง/ปี (Miracle BKK การบินไทย) | `priority_override = 20`
  6. `KTC_VISA_SIGNATURE` — 2 ครั้ง/ปี (Miracle BKK การบินไทย) | `priority_override = 20`
  - บัตรที่ไม่มีสิทธิ์ฟรี (0 ครั้ง/ปี): `CARDX_ULTRA`, `CARDX_UP2ME`, `KBANK_TITANIUM`, `KRUNGSRI_HOMEPRO`, `UOB_ONE`

## 2. งานที่ต้องแก้ในโค้ดแอป Budny (Target Files)
1. **`src/lib/scoring.ts`**
   - ใน `formatBenefitLabel()`: เพิ่มเงื่อนไขสำหรับ `rule.rule_type === "NON_SPEND_PERK"` เมื่อ `rule.cap_basis === "USAGE_COUNT"` หรือ `rule.title.includes("Airport Lounge")` ให้แสดงจำนวนสิทธิ์ต่อปีชัดเจน เช่น `ฟรี ${rule.cap_value} ครั้ง/ปี` แทนคำว่า `"สิทธิ์พิเศษติดบัตร"`
   - ใน `scoreMerchantCards()`: สำหรับ merchant `AIRPORT_LOUNGE_ALL` (หรือ category `AIRPORT_LOUNGE`) ให้เรียงลำดับตาม `cap_value` (จำนวนสิทธิ์ต่อปี) และ `priority_override` จากมากไปน้อย เพื่อให้บัตรที่ให้สิทธิ์มากที่สุดและเงื่อนไขยืดหยุ่นที่สุดอยู่บนสุดเสมอ (แม้เปลี่ยน Strategy Mode)
2. **`src/components/TabPickCard.tsx`**
   - ตรวจสอบการ render หมวดหมู่จาก `payload.categories` ว่า `AIRPORT_LOUNGE` แสดงผลครบตาม `sort_order` (ไม่ถูก filter ทิ้ง)
   - เมื่อเลือก merchant `AIRPORT_LOUNGE_ALL` ให้แสดง badge จำนวนสิทธิ์ต่อปี (เช่น `18 ครั้ง/ปี`) และเงื่อนไขหลักจาก `notes` (เช่น ในไทย vs ต่างประเทศ, เงื่อนไขการบินไทย/ยอดสะสม) รวมถึงแสดงปุ่มบันทึกการใช้สิทธิ์ (`cap_basis = 'USAGE_COUNT'`) ตาม pattern เดิมของแอป
3. **`src/components/CardVisual.tsx` (ถ้ามี map สไตล์หน้าบัตรตาม `card_code`)**
   - เพิ่ม fallback หรือสีหน้าบัตรให้รองรับ `KTC_DIGITAL_WORLD_MC`, `KTC_VISA_SIGNATURE`, `KTC_JCB_ULTIMATE`, `KTC_UNIONPAY_DIAMOND`, `CARDX_JCB_PLATINUM` ให้สวยงามเข้าชุดเดิม

## 3. Verification
- รัน `npm run build` หรือ `npx tsc --noEmit` เพื่อเช็ก TypeScript ผ่าน
- เปิดหน้า Pick Card → หมวด `🛋️ ห้องรับรองสนามบิน (Airport Lounge)` → เลือก `Airport Lounge` แล้วตรวจว่าเรียงลำดับสิทธิ์ครบทุกบัตรที่ผู้ใช้ถือ (`is_owned = true`)
