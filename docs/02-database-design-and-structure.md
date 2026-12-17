# budny — Database Design & Structure

เอกสารฉบับนี้สรุปโครงสร้างฐานข้อมูล **Neon PostgreSQL (`budny_db`)** ภายใต้ Schema **`budny`** ตามสถานะปัจจุบัน

---

## 1. ข้อมูลสภาพแวดล้อมฐานข้อมูล

- **Neon Project:** `flat-sunset-16720018` (`aws-ap-southeast-1` / Singapore)
- **Branch:** `br-aged-surf-biscd6g9` (`production`)
- **Database / Schema:** `budny_db` / `budny` (`ALTER DATABASE budny_db SET search_path TO budny, public;`)
- **ไฟล์ควบคุมเวอร์ชัน SQL:**
  - Schema DDL: [001_init_budny_schema.sql](file:///Users/I078159/Library/CloudStorage/OneDrive-Personal/AI_Apps/budny/db/migrations/001_init_budny_schema.sql)
  - Base Seed: [001_seed_verified.sql](file:///Users/I078159/Library/CloudStorage/OneDrive-Personal/AI_Apps/budny/db/seeds/001_seed_verified.sql)
  - Card Face Image URLs: [002_card_image_urls.sql](file:///Users/I078159/Library/CloudStorage/OneDrive-Personal/AI_Apps/budny/db/seeds/002_card_image_urls.sql)
  - Review Rules & Extra Promos: [003_review_and_extra_promos.sql](file:///Users/I078159/Library/CloudStorage/OneDrive-Personal/AI_Apps/budny/db/seeds/003_review_and_extra_promos.sql)

---

## 2. โครงสร้าง 18 ตาราง (แบ่งตาม Layer)

| Layer | ตาราง (`budny.*`) | บทบาทหลักและคอลัมน์สำคัญ |
| :--- | :--- | :--- |
| **1. Master Catalog** | `reward_currencies`, `credit_cards`, `categories`, `merchants`, `payment_channels` | สกุลคะแนน (5 สกุล), บัตรเครดิต (7 ใบ + `image_url` + ค่าธรรมเนียม/FX/DCC), หมวดหมู่ (14 หมวด + `emoji`, `sort_order`), ร้านค้า (39 แห่ง + `is_foreign_registered`, `subtitle`), ช่องทางจ่าย (8 ช่องทาง) |
| **2. Auth & Identity** | `users`, `auth_otp_challenges`, `auth_sessions` | ผู้ใช้ปัจจุบัน 1 รายคือ **`ผู้ใช้ทดสอบ`** (`ui_preferences` JSONB เก็บ `use_web_images`, `category_order`, `merchant_order`, `simulate_birthday_month`); ตาราง OTP/Session เตรียมพร้อมสำหรับ Multi-user |
| **3. Rule Engine** | `card_cap_groups`, `card_rules`, `card_rule_tiers`, `card_rule_scopes` | เพดาน (11 กลุ่ม), กฎสิทธิประโยชน์/ข้อยกเว้น (76 กฎ พร้อม `rule_code` Unique สำหรับ idempotent upsert), และขอบเขตร้านค้า/หมวดหมู่/ช่องทาง (137 แถว `INCLUDE` / `EXCLUDE`) |
| **4. Strategy** | `user_strategies`, `user_currency_valuations` | โหมดกลยุทธ์ที่ใช้งานอยู่ 1 รายการ (มี Unique Partial Index `uq_budny_user_active_strategy`) และมูลค่าบาทต่อ 1 คะแนนของแต่ละสกุล |
| **5. User Wallet** | `user_cards`, `user_service_bindings` | บัตรที่ผู้ใช้ถือ/พก (`is_owned`, `is_carried`, `selected_category_id`, `ytd_spend_thb`, `ytd_tx_count`, `custom_image_url`, `sort_order`) และการผูกบัตรกับบริการรายเดือน |
| **6. Live State** | `user_cap_usage`, `user_promo_registrations` | สถานะ `is_cap_full` แยกตาม `period_key` และสถานะการกดลงทะเบียนโค้ด UCHOOSE/SMS |

---

## 3. Application Views (`WITH (security_invoker = true)`)

ฝั่งอ่านข้อมูล (`/api/budny/bootstrap`) ดึงผ่าน Views 5 ตัวที่ตั้ง `security_invoker = true` และกำหนดคอลัมน์ชัดเจน:
1. `budny.v_active_card_rules` — รวม `card_rules` + `credit_cards` + `card_cap_groups` + `reward_currencies` + `days_until_expiry`
2. `budny.v_user_wallet_overview` — รวม `user_cards` + `users` + `credit_cards` + `categories` พร้อมคำนวณ `remaining_waiver_spend_thb` และ `remaining_waiver_tx_count`
3. `budny.v_user_service_bindings` — รวมรายการผูกบัตรบริการรายเดือนกับ `merchants`, `payment_channels`, บัตรหลัก/สำรอง
4. `budny.v_user_cap_status` — รวม `user_cap_usage` + `card_cap_groups` พร้อมคำนวณ `remaining_value`
5. `budny.v_promo_lifecycle` — คำนวณ `lifecycle_status` (`ONGOING`, `EXPIRING_SOON`, `ACTIVE`, `EXPIRED_RECENT`, `ELIGIBLE_FOR_CLEANUP`)

---

## 4. สถิติข้อมูลล่าสุดใน `budny_db`

- `users`: **1** (`ผู้ใช้ทดสอบ`)
- `reward_currencies`: **5** (`THB_CASHBACK`, `POINTX`, `M_POINT`, `KTC_FOREVER`, `KRUNGSRI_POINT`)
- `credit_cards`: **7** (`UOB_ONE`, `CARDX_ULTRA`, `CARDX_UP2ME`, `KBANK_TITANIUM`, `BBL_M_LUXE`, `KRUNGSRI_HOMEPRO`, `KTC_CREDIT`)
- `categories`: **14** | `merchants`: **39** | `payment_channels`: **8**
- `card_cap_groups`: **11** | `card_rules`: **76** | `card_rule_scopes`: **137**
