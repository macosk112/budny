# budny — Application Logic & Architecture

เอกสารฉบับนี้สรุปตรรกะการทำงาน สถาปัตยกรรม Backend/Frontend และ API Data Contract ของเว็บแอป **`budny`** ตามสถานะโค้ดปัจจุบัน

---

## 1. ภาพรวมระบบและ Tech Stack

- **เป้าหมาย:** คู่มือเลือกบัตรเครดิตบนมือถือสำหรับใช้งานหน้าเคาน์เตอร์หรือออนไลน์ ให้ตัดสินใจเลือกบัตรที่คุ้มที่สุดภายใน 1–2 วินาที โดยขับเคลื่อนข้อมูลกฎโปรโมชันทั้งหมดจาก Neon PostgreSQL
- **Stack:**
  - **Framework:** Next.js 16 (App Router, React 19, TypeScript)
  - **Database Driver:** `pg` (`node-postgres`) + `@vercel/functions` (`attachDatabasePool`) เชื่อมต่อ Neon PostgreSQL (`budny_db`, schema `budny`)
  - **Hosting / Region:** Vercel (`sin1` — Singapore) เชื่อมต่อกับ Neon (`aws-ap-southeast-1`)
  - **Styling:** Pure CSS Tokens ([src/app/globals.css](file:///Users/I078159/Library/CloudStorage/OneDrive-Personal/AI_Apps/budny/src/app/globals.css))

---

## 2. Interim Single-User Auth (`ผู้ใช้ทดสอบ`) & แนวทางขยายสู่ Multi-User

- **สถานะปัจจุบัน (Initial Version):** ข้ามหน้า Login/OTP โดย [src/lib/auth.ts](file:///Users/I078159/Library/CloudStorage/OneDrive-Personal/AI_Apps/budny/src/lib/auth.ts) กำหนด `INTERIM_USERNAME = "ผู้ใช้ทดสอบ"` และ query `budny.users WHERE username = $1`
- **เส้นทางอัปเกรดในอนาคต:** ตาราง `budny.auth_otp_challenges` และ `budny.auth_sessions` ถูกเตรียมไว้แล้วใน Schema เมื่อเปิดระบบ Email/SMS OTP ให้เปลี่ยน `getCurrentUser()` ไปอ่าน Session Cookie / JWT แล้วคืน `user.id` ของผู้ใช้ที่ล็อกอินจริงโดยไม่ต้องแก้ตรรกะตารางอื่น

---

## 3. Dynamic Scoring Engine (`src/lib/scoring.ts`)

ฟังก์ชัน `scoreMerchantCards(merchant, payload, condition)` คำนวณและจัดอันดับบัตรแบบไดนามิก 5 ขั้นตอน:

1. **กรองบัตรที่ถือใช้งาน:**
   - กรองเฉพาะ `walletCard.is_owned === true`
   - หากเปิด `strategy.only_carried_cards_in_store` และ `condition.isInStore === true` จะกรองเฉพาะ `is_carried === true`
2. **กรองกฎที่ยังมีผล (`v_active_card_rules` + `card_rule_scopes`):**
   - ช่วงวันที่: `effective_date <= targetDate <= COALESCE(expiry_date, '9999-12-31')` (รองรับสลับดูเรทปี 2026 เทียบกับ 2027+)
   - เงื่อนไขธุรกรรม: `payment_mode` (`FULL_ONLY` / `INSTALLMENT_ONLY`), `currency_scope` (`THB_DOMESTIC` / `THB_FOREIGN_MERCHANT` / `NON_THB_FOREIGN`), `min_spend_per_slip` / `max_spend_per_slip`, `requires_regular_price`, `requires_birthday_month` (เทียบ `users.birth_month` หรือ `ui_preferences.simulate_birthday_month`), และ `requires_selected_cat` (สำหรับ `CARDX_UP2ME` จับคู่หมวดที่เลือกใน `UP2ME_CATEGORY_MERCHANTS`)
   - ขอบเขต (`card_rule_scopes`): ถ้ากฎมี `INCLUDE` scope จะต้องตรงกับ `merchant_id`, `category_id` หรือ `payment_channel_id`; ถ้าไม่มี `INCLUDE` scope (เช่นกฎพื้นฐาน) จะใช้ได้ทั่วไปตาม `currency_scope`
3. **ตรวจ `EXCLUSION` ก่อนเสมอ:**
   - หากกฎ `EXCLUSION` ตรงกับร้านค้า/ช่องทางจ่าย (เช่น UOB One ที่ Makro, ปั๊มน้ำมัน, น้ำ-ไฟ หรือ TrueMoney ตั้งแต่ 1 ม.ค. 2027) จะบังคับผลตอบแทนเป็น **0%** พร้อมแสดงคำเตือน
4. **ตรวจเพดาน (`v_user_cap_status`) และสถานะลงทะเบียน (`user_promo_registrations`):**
   - หาก `is_cap_full = true` หรือ `used_value >= cap_value` ระบบจะข้ามกฎโบนัสนั้นไปใช้กฎรอง หรือดันบัตรสำรองขึ้นอันดับ 1 พร้อมป้าย **`👉 ใช้ใบนี้แทน`**
   - หากกฎต้องลงทะเบียน (`requires_registration = true`): ถ้าเปิด `ignore_unregistered_promos` และยังไม่ได้ลงทะเบียนจะข้ามกฎนั้น; ถ้าไม่เปิด จะแสดงป้ายโค้ดลงทะเบียน (`registration_code` / `registration_channel`)
5. **คำนวณคะแนนถ่วงน้ำหนักตามโหมดกลยุทธ์ (`user_strategies`):**
   - **Cashback / Instant Discount:** ใช้ `rate_pct`
   - **Points:** `((points_per_unit / spend_unit_thb) * thb_per_unit) * 100` (อิงมูลค่าจาก `user_currency_valuations`)
   - **Fixed Coupon:** `(fixed_reward_thb / max(sampleSpendThb, min_spend_per_slip)) * 100`
   - **โหมดกลยุทธ์ทั้ง 5 แบบ:**
     - `BALANCED_EFFECTIVE_VALUE` — คูณตามน้ำหนักที่ผู้ใช้ตั้งไว้
     - `CASHBACK_FIRST` — เพิ่มน้ำหนัก Cashback/Discount ×1.35, ลด Points ×0.80
     - `POINTS_FIRST` — เพิ่มน้ำหนัก Points ×1.45, ลด Cashback/Discount ×0.85
     - `FEE_WAIVER_PUSH` — คูณ `waiver_boost_pct` ×3.0 ให้บัตรที่ยังไม่ครบยอดเวฟรายปีหรือเปิด `prioritize_for_waiver`
     - `INSURANCE_SAFETY_FIRST` — บวกคะแนนโบนัส +3.0 ให้บัตรที่มีความคุ้มครองประกันในหมวดนั้น

---

## 4. โครงสร้าง 4 แท็บหลัก & Offline Snapshot Fallback

- **Greeting Splash ([GreetingSplash.tsx](file:///Users/I078159/Library/CloudStorage/OneDrive-Personal/AI_Apps/budny/src/components/GreetingSplash.tsx)):** แสดงโลโก้ ~1.05 วินาทีพร้อมแอนิเมชันแสงส่องเฉียง 0.85s ระหว่างโหลด `/api/budny/bootstrap` และ preload รูปบัตร
- **Offline Cache:** เก็บ snapshot ล่าสุดใน `localStorage` (`budny_neon_cache_v1`) ครอบด้วย `try/catch` เพื่อเปิดใช้งานหน้าเคาน์เตอร์ได้แม้ไม่มีอินเทอร์เน็ต
- **4 แท็บ:**
  1. **ใช้บัตรนี้ ([TabPickCard.tsx](file:///Users/I078159/Library/CloudStorage/OneDrive-Personal/AI_Apps/budny/src/components/TabPickCard.tsx)):** แถบหมวดหมู่แนวนอน, ปุ่มสลับเงื่อนไข (เรท 2026/2027+, ราคาปกติ/ลดราคา, จ่ายเต็ม/ผ่อน 0%, เกณฑ์ยอด, TrueMoney), การ์ดอันดับ 1 + คำเตือน + กางดูทางเลือกสำรอง + โหมดจัดเรียงลำดับ
  2. **บัตรของฉัน ([TabMyCards.tsx](file:///Users/I078159/Library/CloudStorage/OneDrive-Personal/AI_Apps/budny/src/components/TabMyCards.tsx)):** สวิตช์ถือใช้งาน (`is_owned`), พกติดตัว (`is_carried`), สวิตช์เพดานเต็ม, เช็กลิสต์ลงทะเบียนโค้ด, เลือกหมวด UP2ME, ตัวนับยอดเวฟรายปี (`−`/`+`), Accordion สิทธิ์เสริม, และตั้งค่าด้านล่าง (โหมดรูปหน้าบัตร + รีเซ็ตขึ้นเดือนใหม่)
  3. **กลยุทธ์ ([TabStrategy.tsx](file:///Users/I078159/Library/CloudStorage/OneDrive-Personal/AI_Apps/budny/src/components/TabStrategy.tsx)):** 5 โหมดกลยุทธ์, ตีมูลค่าพ้อยท์ (`NORMAL` / `PROMO_FLASH_DEAL` / `MILEAGE` / `CUSTOM`), ปรับน้ำหนักละเอียด, ตัวกรองพฤติกรรม, เดือนเกิด และสวิตช์ทดสอบเดือนเกิด
  4. **เกณฑ์ & โน้ต ([TabGuide.tsx](file:///Users/I078159/Library/CloudStorage/OneDrive-Personal/AI_Apps/budny/src/components/TabGuide.tsx)):** 4 Accordions ดึงสดจาก DB (ลำดับกลยุทธ์ปัจจุบัน, โปรใกล้หมดอายุ `v_promo_lifecycle`, กับดัก 0%/FX/DCC, การผูกบัตรบริการออนไลน์ `v_user_service_bindings`)

---

## 5. Backend API Routes (`/api/budny/*`)

| Endpoint | Method | หน้าที่ | ตาราง / Views ที่ใช้ |
| :--- | :--- | :--- | :--- |
| `/api/budny/bootstrap` | `GET` | โหลดสถานะเริ่มต้นทั้งหมดของ `ผู้ใช้ทดสอบ` | 5 Views + ตาราง Master/User ทั้งหมด |
| `/api/budny/cards` | `PATCH` | อัปเดต `is_owned`, `is_carried`, `selected_category_id`, ยอดเวฟ, รูปกำหนดเอง, ลำดับ | `budny.user_cards` |
| `/api/budny/caps` | `POST` | สลับสถานะ `is_cap_full` / `used_value` ตามรอบ `period_key` | `budny.user_cap_usage` |
| `/api/budny/registrations` | `POST` | บันทึก/ยกเลิกสถานะลงทะเบียนโปร (`REGISTERED` / `PENDING`) | `budny.user_promo_registrations` |
| `/api/budny/strategy` | `PATCH` | อัปเดตโหมดกลยุทธ์, น้ำหนัก, มูลค่าพ้อยท์, `birth_month`, `ui_preferences` | `user_strategies`, `user_currency_valuations`, `users` |
| `/api/budny/monthly-reset` | `POST` | ล้างสถานะเพดานเต็มทั้งหมดและรีเซ็ตสิทธิ์รายเดือนขึ้นเดือนใหม่ | `user_cap_usage`, `user_promo_registrations` |
