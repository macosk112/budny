# CardPicker — App Logic, Architecture & Neon DB Data Contract

เอกสารฉบับนี้รวบรวม **ตรรกะการทำงาน (Business Logic), โครงสร้างหน้าจอ, สถาปัตยกรรมเชื่อมต่อฐานข้อมูล Neon PostgreSQL, ระบบแสดงรูปหน้าบัตร และสัญญาข้อมูล (Data Contract)** ที่เจาะจงสำหรับแอป **CardPicker** โดยเฉพาะ

> **โครงสร้างการประกอบแอป (3-Part Composition):**
> 1. **`cardpicker-app-logic.md` (ไฟล์นี้):** กำหนดตรรกะ, โครงสร้าง 4 แท็บ, การจัดอันดับบัตร, Neon DB Config และ Data Contract
> 2. **`personal-ui-design-system.md`:** กำหนดธีม, สี, ฟอนต์, ระยะห่าง และมาตรฐาน UI ส่วนตัว
> 3. **Neon PostgreSQL Database (`card_optimizer`):** แหล่งข้อมูลหลัก (Single Source of Truth) สำหรับข้อมูลบัตร, โปรโมชัน, กฎเงื่อนไข, กลยุทธ์ และสถานะกระเป๋าบัตรของผู้ใช้

---

## 1. เป้าหมายและแนวคิดหลักของแอป (Product Concept)

- **วัตถุประสงค์:** คู่มือเลือกบัตรเครดิตบนมือถือสำหรับเปิดใช้งานจริงหน้าเคาน์เตอร์หรือก่อนกดจ่ายออนไลน์ ให้ตัดสินใจหยิบบัตรที่คุ้มที่สุดได้ภายใน **1–2 วินาที**
- **หลักการแยกข้อมูลออกจากระบบ (Database-Driven Architecture):**
  - แอปทำหน้าที่เป็น **Client / Scoring UI** ที่ดึงข้อมูลบัตร, กฎโปรโมชัน, เพดาน และกลยุทธ์จาก **Neon PostgreSQL** แบบไดนามิก
  - รองรับการอัปเดตโปรโมชัน, วันหมดอายุ (`effective_date` / `expiry_date`) และการปรับเปลี่ยนกลยุทธ์ของผู้ใช้แบบเรียลไทม์โดยไม่ต้องแก้โค้ดฝั่ง Frontend

---

## 2. สถาปัตยกรรมทางเทคนิคและการเชื่อมต่อ Neon PostgreSQL (Technical & Config)

### 2.1 Neon PostgreSQL Connection & Configuration (พร้อมปรับต่อใน Antigravity)
เตรียมส่วน Configuration แยกไว้ชัดเจนเพื่อให้ **Antigravity** สามารถเชื่อมต่อกับ Neon Serverless Postgres ได้ทันที (ผ่าน Backend API / Edge Functions หรือ Neon Serverless Driver):

```javascript
// ============================================================================
// APP & DATABASE CONFIGURATION (Placeholder for Antigravity Wiring)
// ============================================================================
const APP_CONFIG = {
  dataSourceMode: "NEON_POSTGRES", // "NEON_POSTGRES" | "LOCAL_CACHE_FALLBACK"
  neon: {
    // หมายเหตุความปลอดภัย: ห้ามฝัง Connection String ที่มีรหัสผ่านลงในฝั่ง Browser โดยตรง
    // ให้เชื่อมต่อผ่าน Backend API / Serverless Endpoint ที่ถือ process.env.DATABASE_URL
    apiBaseUrl: "/api/cardpicker",          // Endpoint กลางที่คุยกับ Neon
    connectionEnvKey: "DATABASE_URL",       // Environment Variable สำหรับ Neon Postgres URL
    useViewsForReads: true,                 // อ่านข้อมูลผ่าน Neon Views (security_invoker = true)
    writeTarget: "BASE_TABLES_OR_RPC",      // เขียน/อัปเดตข้อมูลลง Base Tables หรือ SQL Functions
  },
  auth: {
    provider: "EMAIL_OTP",                  // สอดคล้องกับ auth_otp_challenges / auth_sessions
    defaultUserId: 1,                       // ใช้สำหรับช่วง Dev/Single-user ก่อนเปิด Auth เต็มรูปแบบ
  },
  cache: {
    enableOfflineSnapshot: true,            // เก็บ Snapshot ล่าสุดใน localStorage เผื่อเปิดตอนไม่มีเน็ต
    storageKey: "cardpicker_neon_cache_v1",
  },
};
```

### 2.2 รูปแบบการอ่านและเขียนข้อมูลกับ Neon (Read Views vs. Write Tables)
อ้างอิงจาก Schema ในโปรเจกต์นี้ ให้แยกเส้นทางข้อมูลชัดเจนดังนี้:
- **ฝั่งอ่าน (Read Operations):** เรียกผ่าน **Neon Views** ที่ตั้งค่า `WITH (security_invoker = true)` และส่ง `WHERE user_id = $1` เสมอ:
  1. `v_active_card_rules` — ดึงกฎ, อัตราเงินคืน/พ้อยท์, เงื่อนไข, ข้อยกเว้น (`EXCLUSION`) และวันหมดอายุ
  2. `v_user_wallet_overview` — ดึงรายการบัตรที่ผู้ใช้ถือ (`is_owned`), พกติดตัว (`is_carried`), หมวดที่เลือก (`selected_category_id`) และความคืบหน้ายอดเวฟรายปี
  3. `v_user_cap_status` — ดึงสถานะเพดานคงเหลือและสวิตช์ `is_cap_full`
  4. `v_user_service_bindings` — ดึงรายการผูกบัตรกับบริการออนไลน์/บิลรายเดือน
  5. `v_promo_lifecycle` — ดึงรายการโปรใกล้หมดอายุ (`EXPIRING_SOON`) เพื่อแสดงการนับถอยหลัง
- **ฝั่งเขียน (Write / Mutation Operations):** ยิงคำสั่ง `INSERT / UPDATE` ตรงไปยัง Base Tables (หรือผ่าน SQL Function):
  - เลือก/ยกเลิกบัตรที่ถือ, สลับหมวด, นับยอดเวฟ → `user_cards`
  - ปรับกลยุทธ์และน้ำหนักคะแนน → `user_strategies`, `user_currency_valuations`
  - กดสวิตช์เพดานเต็ม / บันทึกยอดใช้เพดาน → `user_cap_usage`
  - ติ๊กลงทะเบียนโปรโมชัน (UCHOOSE / SMS) → `user_promo_registrations`

### 2.3 รองรับทุกแพลตฟอร์ม & ความเสถียร
- **Mobile Web & Add to Home Screen (iOS / Android):** รองรับ Meta Tags (`viewport-fit=cover`, `apple-mobile-web-app-capable`, `apple-mobile-web-app-title`) และ `env(safe-area-inset-bottom)`
- **Offline Snapshot Fallback:** ครอบการอ่าน/เขียน `localStorage` ด้วย `try / catch` เพื่อเก็บแคชข้อมูลล่าสุดจาก Neon ไว้ใช้งานได้แม้เปิดหน้าเคาน์เตอร์ในจุดที่สัญญาณอินเทอร์เน็ตอ่อน
- **Event Delegation & Error Recovery:** ใช้ `data-action` แทน Inline `onclick` และมีหน้าจอ Error Recovery หากเชื่อมต่อ API ไม่สำเร็จหรือ State ผิดพลาด

---

## 3. โครงสร้างหน้าจอและการนำทาง (4 Bottom Navigation Tabs)

แถบนำทางด้านล่าง (Bottom Navigation) ปรับเป็น **4 แท็บหลัก** ดังนี้:

### แท็บที่ 1: ใช้บัตรนี้ *(เดิมชื่อ "เลือกบัตร")*
- **ส่วนหัว (Sticky Header):**
  - ชื่อแอป `CardPicker`
  - **ป้ายสถานะจิ๋ว (Status Chips):** แสดงกลยุทธ์ที่ใช้งานอยู่ (เช่น `💰 เน้นเงินคืน`, `✨ เน้นพ้อยท์`) และสถานะพิเศษ (เช่น `🎂 เดือนเกิด`, `⚠️ เพดานเต็ม`) แตะเพื่อกระโดดไปปรับในแท็บ **กลยุทธ์** หรือ **บัตรของฉัน**
  - ปุ่ม **`จัดเรียง`** มุมขวาบน (สลับเข้า/ออกโหมดจัดเรียง พร้อมปุ่ม `รีเซ็ตลำดับ` และ `เสร็จสิ้น`)
  - **แถบปุ่มหมวดหมู่ (Category Bar):** วางไว้บนสุดทันที (ไม่มีช่อง Search Box) เริ่มด้วย `ทั้งหมด` ตามด้วยหมวดหมู่หลักจากตาราง `categories`
- **พื้นที่แสดงผลหลัก (Main Feed):**
  - แสดงการ์ดร้านค้า/สถานการณ์ โดย **กรองแสดงเฉพาะบัตรที่ผู้ใช้เลือก (Check) ไว้ในแท็บ "บัตรของฉัน" (`user_cards.is_owned = TRUE`) เท่านั้น**
  - หากเปิด `only_carried_cards_in_store = TRUE` ในแท็บกลยุทธ์ ให้กรองเพิ่มเติมเฉพาะบัตรที่ `is_carried = TRUE` สำหรับการจ่ายหน้าร้าน
  - หากสถานการณ์ใดไม่มีบัตรที่ผู้ใช้ถืออยู่รองรับ ให้ซ่อนการ์ดนั้น (หรือแสดงข้อความระบุว่ายังไม่ได้เลือกบัตรที่รองรับ)

### แท็บที่ 2: บัตรของฉัน (My Cards / Wallet & Card Settings)
- **การเลือกบัตรที่ถือใช้งาน (Card Ownership Check/Uncheck):**
  - แสดงรายการบัตรทั้งหมดที่มีในระบบ (`credit_cards` ที่ `is_active = TRUE`)
  - แต่ละใบมี **Checkbox / Switch สำหรับ Check หรือ Uncheck** (`user_cards.is_owned`) เพื่อระบุว่าผู้ใช้มีและต้องการใช้งานบัตรใบนี้
  - เมื่อ **Uncheck** บัตรใบใด บัตรนั้นจะถูกซ่อนจากการแนะนำในแท็บ **"ใช้บัตรนี้"** ทันที (และพับแผงตั้งค่าของบัตรนั้นลงเพื่อไม่ให้รก)
  - รองรับปุ่มสลับพกติดตัว (`is_carried`) สำหรับแยกบัตรที่พกในกระเป๋าตังค์จริง
- **แผงตั้งค่าประจำบัตร (แสดงเฉพาะบัตรที่ Check เลือกไว้):**
  1. **สวิตช์แจ้งเตือนเพดานเต็ม (`user_cap_usage.is_cap_full`):** สำหรับบัตรที่มี `card_cap_groups`
  2. **เช็กลิสต์สิทธิ์รายเดือน / ลงทะเบียนโปร (`user_promo_registrations`):** เช่น กดแลก e-Coupon หรือโค้ด UCHOOSE/SMS
  3. **หมวดหมู่ที่เลือกได้ & โหมดเดือนเกิด (`selected_category_id`):** สำหรับบัตรที่ `supports_selectable_cat = TRUE` (เช่น CardX UP2ME)
  4. **ตัวนับความคืบหน้าเวฟรายปี (`ytd_spend_thb` / `ytd_tx_count`):** พร้อมปุ่ม `−` / `+`, แถบความคืบหน้า และปุ่มสวิตช์ `prioritize_for_waiver`
  5. **สรุปสิทธิ์เสริม (Perks Accordion):** สิทธิ์ไม่ต้องรูดซื้อและเงื่อนไขค่าธรรมเนียม
- **การตั้งค่าเสริมด้านล่างสุด (Lower Settings Section):**
  - ปุ่ม `รีเซ็ตขึ้นเดือนใหม่` (ล้างสถานะ `is_cap_full` และเช็กลิสต์รายเดือน)
  - **สวิตช์โหมดรูปหน้าบัตร (`รูปจริงจากเว็บธนาคาร` / `สำรองจากกราฟิกออฟไลน์ SVG`):** *วางไว้ในส่วนตั้งค่าด้านล่างสุดของแท็บนี้ ไม่ต้องวางไว้บนสุด*

### แท็บที่ 3: กลยุทธ์ (Strategy) *(แท็บใหม่)*
ให้ผู้ใช้ปรับ **Overall Strategy** ในการจัดอันดับบัตรได้ตลอดเวลา โดยตัวเลือกทั้งหมดผูกตรงกับตาราง `user_strategies` และ `user_currency_valuations` ใน Neon Database:
1. **เลือกโหมดกลยุทธ์หลัก (`user_strategies.strategy_mode`):**
   - `BALANCED_EFFECTIVE_VALUE` — **สมดุลตามมูลค่าจริง:** เทียบทุกสิทธิประโยชน์เป็น % เงินบาทตามน้ำหนักที่ตั้งไว้
   - `CASHBACK_FIRST` — **เน้นเงินคืน & ส่วนลดทันที:** ให้น้ำหนักเงินคืนและส่วนลดหน้าบัตรสูงกว่าพ้อยท์
   - `POINTS_FIRST` — **เน้นเก็บพ้อยท์:** ให้น้ำหนักการสะสมคะแนน (เช่น POINTX, M Point, KTC FOREVER) สูงกว่าเงินคืน
   - `FEE_WAIVER_PUSH` — **เน้นปั้นยอดเวฟค่าธรรมเนียม:** บวกคะแนนโบนัสให้บัตรที่ยังรูดไม่ครบเกณฑ์เวฟรายปี
   - `INSURANCE_SAFETY_FIRST` — **เน้นประกันและความคุ้มครอง:** ดันบัตรที่มีประกันเดินทางหรือประกันช้อปออนไลน์ขึ้นก่อนในหมวดที่เกี่ยวข้อง
2. **การตั้งค่ามูลค่าพ้อยท์ (`user_currency_valuations`):**
   - เลือกโหมดตีมูลค่าพ้อยท์ต่อสกุลคะแนน: `NORMAL` (เรทปกติ), `PROMO_FLASH_DEAL` (เรทโปรฯ Flash Deal), `MILEAGE` (แลกไมล์), หรือ `CUSTOM` (กำหนดบาทต่อพ้อยท์เอง)
3. **ปรับจูนน้ำหนักแบบละเอียด (Advanced Weights — ซ่อนใน Accordion พับได้):**
   - `instant_discount_weight`, `cashback_weight`, `points_weight`, `coupon_weight`, `waiver_boost_pct`
4. **ตัวกรองพฤติกรรมการใช้งาน (Behavioral Toggles):**
   - `only_carried_cards_in_store` — แนะนำเฉพาะบัตรที่พกติดตัวเมื่อจ่ายหน้าร้าน
   - `ignore_unregistered_promos` — ซ่อนหรือแจ้งเตือนโปรโมชันที่ยังไม่ได้กดลงทะเบียนใน `user_promo_registrations`
   - ตั้งค่า **เดือนเกิด (`users.birth_month`)** หรือสวิตช์ทดสอบโหมดเดือนเกิด

### แท็บที่ 4: เกณฑ์ & โน้ต (Guide & Note)
จัดเป็น **Accordion พับเก็บทั้งหมด** (เปิดหัวข้อแรกเป็นค่าเริ่มต้น) โดยดึงข้อมูลแบบไดนามิกจาก Database:
1. **ลำดับความคุ้มค่าตามกลยุทธ์ปัจจุบัน:** สรุปวิธีคำนวณและน้ำหนักที่กำลังใช้งานอยู่
2. **เตือนโปรใกล้หมดอายุ (Expiring Promos Countdown):** ดึงจาก `v_promo_lifecycle` แสดงจำนวนวันที่เหลือจริง
3. **สรุปกับดัก 0%, ข้อยกเว้น & ยอดต่างประเทศ:** ดึงจากกฎประเภท `EXCLUSION` และค่า `fx_fee_pct` / `dcc_fee_pct`
4. **ตรวจสอบการผูกบัตรบริการออนไลน์ (`v_user_service_bindings`):** แจ้งเตือนหากบัตรที่ผูกไว้กับแอป/บิลรายเดือนกำลังหมดโปรหรือมีบัตรอื่นคุ้มกว่า

---

## 4. แนวทางการแสดงข้อมูลและลำดับชั้นของการ์ดร้านค้า (Information Hierarchy)

ยึดหลัก **Progressive Disclosure** บนแท็บ **"ใช้บัตรนี้"**:
- **แสดงตลอดเวลา (Always Visible):**
  1. ชื่อร้านค้า / สถานการณ์ (+ ชื่อรองสั้นๆ)
  2. **ปุ่มสลับเงื่อนไข / เกณฑ์ยอดซื้อ (Condition Pills):** เช่น `>= 200 บ.` vs `< 200 บ.`, `ราคาปกติ` vs `ลดราคา`, `จ่ายเต็ม` vs `ผ่อน 0%`
  3. **บัตรอันดับ 1 เพียงใบเดียว (จากบัตรที่ผู้ใช้ Check เลือกไว้):** รูปหน้าบัตร + ชื่อบัตร + ป้ายผลประโยชน์ + เงื่อนไขสั้น 1 บรรทัด
  4. **แถบคำเตือนสำคัญ (ถ้ามี):** เตือนเพดานเต็ม, เตือนห้ามเติม e-Wallet, เตือน `is_foreign_registered` (0% เงินบาท ตปท.), หรือโค้ดลงทะเบียน (`registration_code`)
- **ซ่อนไว้และแสดงเมื่อคลิก (Expand on Click):**
  - รายละเอียด/ข้อยกเว้นฉบับเต็ม (`notes`) และรายการ **บัตรทางเลือกสำรองอันดับ 2, 3, 4...** (เฉพาะบัตรที่ผู้ใช้เลือกไว้)

---

## 5. ระบบประมวลผลและตรรกะหลัก (Core Logic Engines)

### 5.1 ระบบคำนวณและจัดอันดับบัตรแบบไดนามิก (Dynamic Scoring Engine)
ทำงานสอดคล้องกับ Pipeline ของ Neon Schema:
1. **กรองบัตรที่ผู้ใช้เลือก:** เฉพาะ `user_cards.is_owned = TRUE` (และ `is_carried = TRUE` ถ้าระบุ)
2. **กรองกฎที่ยังมีผล (Active Rules):** `target_date BETWEEN effective_date AND COALESCE(expiry_date, '9999-12-31')` พร้อมเช็ก `min_spend_per_slip`, `payment_mode`, `currency_scope`, `requires_regular_price`, `day_of_week_mask`, `requires_birthday_month`, `requires_selected_cat`
3. **เช็ก `EXCLUSION` ก่อนเสมอ:** หากเข้าเงื่อนไขยกเว้น บังคับผลตอบแทนเป็น `0%`
4. **เช็กเพดาน (`v_user_cap_status`):** หาก `is_cap_full = TRUE` หรือ `used_value >= cap_value` ให้ข้ามกฎโบนัสนั้นไปใช้กฎรอง หรือดันบัตรสำรองอันดับถัดไปขึ้นอันดับ 1 พร้อมป้าย **`👉 ใช้ใบนี้แทน`**
5. **คำนวณคะแนนถ่วงน้ำหนักตามแท็บ "กลยุทธ์":**
   - คำนวณ `Effective Return (%)` จาก Cashback / Discount / Points (คูณด้วย `user_currency_valuations.thb_per_unit`) / Fixed Coupon / Tiers แล้วหัก `fx_fee_pct` หรือ `dcc_fee_pct` (ถ้ามี)
   - คำนวณ `Score = (Effective Return % × Strategy Type Weight) + Waiver Boost` แล้วเรียงจากมากไปน้อย

### 5.2 ระบบเรียงลำดับการแสดงผลเองได้ (Custom Reordering Engine)
- รองรับการเรียงลำดับทั้ง **ปุ่มหมวดหมู่ด้านบน** และ **การ์ดร้านค้าภายในแต่ละหมวด**
- ใช้งานได้ 2 วิธี: **แตะค้างแล้วลาก (Long-Press & Drag)** หรือกดปุ่ม **`จัดเรียง`** เพื่อใช้ปุ่มลูกศร `‹ ›` / `↑ ↓` และบันทึกถาวร (ซิงก์ลง `localStorage` และ `user_cards.sort_order` ใน Neon)

---

## 6. ระบบรูปหน้าบัตรเครดิต (Card Graphics & Imagery System)

ทุกจุดที่แสดงชื่อบัตรต้องแสดง **รูปหน้าบัตรประกอบเสมอ** โดยใช้ระบบโหลดภาพ 3 ชั้น:
1. **ชั้นที่ 1 — รูปที่ผู้ใช้อัปโหลดเอง (`user_cards.custom_image_url`):** ครอปสัดส่วน `1.586:1`
2. **ชั้นที่ 2 — รูปจริงจากเว็บธนาคาร (`credit_cards.image_url` — ค่าเริ่มต้น Default เสมอ):**
   - แอปต้องตั้งค่าเริ่มต้นให้แสดง **รูปจริงจากเว็บธนาคารเสมอ (`useWebImages = true`)**
   - ซ้อนทับบน SVG (`loading="lazy"`, `referrerpolicy="no-referrer"`) ค่อยๆ แสดงเมื่อโหลดสำเร็จ และซ่อนอัตโนมัติเมื่อโหลดไม่ได้ (ไม่มีไอคอนรูปแตก)
   - อนุญาตให้ผู้ใช้สลับไปใช้โหมด **สำรองจากรูปออฟไลน์ (SVG)** ได้ โดยวางตัวเลือกนี้ไว้ **ด้านล่างๆ ของแท็บ "บัตรของฉัน"** (ไม่วางไว้บนสุด)
3. **ชั้นที่ 3 — กราฟิก Inline SVG สำรอง (Offline Fallback):** วาดเลียนแบบหน้าบัตรจริงและแอปเสริมไว้ครบทุกใบสำหรับแสดงเมื่อออฟไลน์หรือเมื่อผู้ใช้เลือกโหมดออฟไลน์
4. **Card Zoom Modal:** แตะรูปหน้าบัตรใดก็ได้เพื่อขยายดูขนาดใหญ่ พร้อมสิทธิประโยชน์, เพดาน, ค่าธรรมเนียม และปุ่มเปลี่ยนรูป

---

## 7. สรุปตารางฐานข้อมูล Neon ที่แอปใช้งาน (Neon Schema Reference)

| Layer | ตารางหลัก (Tables) | Views ที่แอปใช้ดึงข้อมูล (Reads) | บทบาทในแอป |
| :--- | :--- | :--- | :--- |
| **1. Master Catalog** | `reward_currencies`, `credit_cards`, `categories`, `merchants`, `payment_channels` | `v_active_card_rules` | รายชื่อบัตรทั้งหมด, รูปหน้าบัตร, หมวดหมู่, ร้านค้า, ช่องทางจ่าย |
| **2. Rule Engine** | `card_cap_groups`, `card_rules`, `card_rule_tiers`, `card_rule_scopes` | `v_active_card_rules`, `v_promo_lifecycle` | อัตราคืนเงิน/พ้อยท์, เงื่อนไขยอดซื้อ, ข้อยกเว้น 0%, วันหมดอายุ |
| **3. Strategy** | `users`, `user_strategies`, `user_currency_valuations` | *(Query ตรงตาม `user_id`)* | ขับเคลื่อนแท็บ **"กลยุทธ์"** และสูตรคำนวณคะแนน |
| **4. User Wallet** | `user_cards`, `user_service_bindings` | `v_user_wallet_overview`, `v_user_service_bindings` | ขับเคลื่อนแท็บ **"บัตรของฉัน"** (Check/Uncheck บัตรที่ถือ, พกติดตัว, เวฟรายปี) |
| **5. Live State** | `user_cap_usage`, `user_promo_registrations` | `v_user_cap_status` | สถานะเพดานเต็ม (ดันบัตรสำรอง) และสถานะลงทะเบียนโปร |
| **6. Auth (Future)** | `auth_otp_challenges`, `auth_sessions` | *(Backend Only — ห้ามเปิดใน View)* | ระบบล็อกอิน Email OTP / Multi-user |