# budny — Performance Tuning Guideline

เอกสารฉบับนี้สรุปแนวทางและการปรับจูนประสิทธิภาพที่นำมาใช้จริงใน `budny` เพื่อให้ตอบสนองเร็วระดับ 0ms บนมือถือและลด latency กับ Neon PostgreSQL

---

## 1. Optimistic UI & ตัดการ Refetch ซ้ำ ([BudnyApp.tsx](file:///Users/I078159/Library/CloudStorage/OneDrive-Personal/AI_Apps/budny/src/components/BudnyApp.tsx))

- **หลักการ:** เมื่อผู้ใช้กด toggle (`is_owned`, `is_carried`, `is_cap_full`, `user_promo_registrations`, `strategy_mode`, `use_web_images`) ให้เรียก `applyOptimistic()` อัปเดต React state และ `localStorage` (`budny_neon_cache_v1`) **ทันทีใน 0ms**
- **ไม่เรียก `/api/budny/bootstrap` ซ้ำหลัง mutation:** ลด traffic จากเดิมที่ต้องรอ 2 round-trips (write + full 14-query reload) เหลือเพียง **1 background request**
- **Error Rollback:** เก็บ `previous` state ไว้ก่อนอัปเดต หาก `PATCH`/`POST` ล้มเหลวจะ rollback กลับและแจ้ง Toast ทันที

---

## 2. Debounce สำหรับปุ่มกดต่อเนื่อง (`350ms`)

- ปุ่ม `−` / `+` ที่ผู้ใช้มักกดรัว (ยอดเวฟรายปี `ytd_spend_thb` / `ytd_tx_count`, ปรับมูลค่าพ้อยท์, ปรับน้ำหนักกลยุทธ์) จะอัปเดตหน้าจอทันทีทุกคลิก แต่รวม patch และหน่วงเวลา **350ms** ก่อนยิง API จริงเพียงครั้งเดียว

---

## 3. Collocation: Vercel Region `sin1` ↔ Neon `aws-ap-southeast-1`

- ไฟล์ [vercel.json](file:///Users/I078159/Library/CloudStorage/OneDrive-Personal/AI_Apps/budny/vercel.json) กำหนด `"regions": ["sin1"]` (Singapore) เพื่อให้อยู่ในภูมิภาคเดียวกับ Neon (`aws-ap-southeast-1`) และใกล้ผู้ใช้งานในประเทศไทย ลด network RTT ลงหลายเท่าเมื่อเทียบกับค่าเริ่มต้นฝั่ง US (`iad1`)

---

## 4. Single-Query SQL & Connection Pooling

- **Single-Query Mutations:** API endpoints (`/api/budny/cards`, `caps`, `registrations`, `strategy`) ใช้ CTE หรือ `FROM budny.users u WHERE u.username = $n` รวมขั้นตอนเช็กผู้ใช้กับคำสั่ง `INSERT/UPDATE` ให้จบใน **1 SQL round-trip** (และใช้ JSONB merge `ui_preferences || $1::jsonb` โดยไม่ต้อง `SELECT` ก่อน)
- **Serverless Pool:** [src/lib/db.ts](file:///Users/I078159/Library/CloudStorage/OneDrive-Personal/AI_Apps/budny/src/lib/db.ts) ใช้ `pg.Pool` (`max: 5`) คู่กับ `attachDatabasePool(pool)` จาก `@vercel/functions` เพื่อจัดการ idle connection บน Vercel Fluid Compute อย่างปลอดภัย
- **Parallel Bootstrap:** `/api/budny/bootstrap` ยิง query ทั้งหมดพร้อมกันด้วย `Promise.all(...)`

---

## 5. Smart Preload ระหว่าง Greeting Splash (~1 วินาที)

- **Stale-While-Revalidate:** ทันทีที่เปิดแอปจะอ่าน `localStorage` ก่อนพร้อมกับยิง `GET /api/budny/bootstrap` ในเบื้องหลังระหว่างแสดงหน้า Greeting (~1.05 วินาที)
- **Image Preloading:** เมื่อได้รายการ `wallet` จะ preload URL รูปหน้าบัตรทั้ง 7 ใบผ่าน `new window.Image()` ตั้งแต่ช่วง Greeting ทำให้เข้าหน้าหลักแล้วรูปบัตรแสดงทันทีไม่กระพริบ
- **CardVisual Cache Resilience:** [CardVisual.tsx](file:///Users/I078159/Library/CloudStorage/OneDrive-Personal/AI_Apps/budny/src/components/CardVisual.tsx) เช็ก `img.complete && img.naturalWidth > 0` เพื่อแสดงรูปจาก browser cache ทันทีเมื่อสลับโหมดกลับมาจาก SVG

---

## 6. แนวทาง Tuning เพิ่มเติมเมื่อขยายระบบในอนาคต

1. หากมีผู้ใช้จำนวนมาก ให้นำข้อมูล Master Catalog (`credit_cards`, `categories`, `merchants`, `card_rules`, `card_rule_scopes`) ไปแคชไว้ใน **Upstash Redis** หรือ Vercel Runtime Cache (TTL 5–15 นาที) เพื่อให้ Neon compute สามารถ scale-to-zero ได้นานขึ้นและลด Egress
2. ใช้ `neon inspect db` (`outliers`, `calls`, `lfc-hit-rate`, `unused-indexes`) ตรวจประสิทธิภาพ query เป็นระยะเมื่อข้อมูล `card_rules` เพิ่มขึ้น
3. สำหรับ Vercel CI/CD ให้เชื่อมกับ Pooled connection (`DATABASE_URL` ที่มี `-pooler`) สำหรับรันแอป และใช้ Direct connection (`DATABASE_URL_UNPOOLED`) เฉพาะตอนรัน migration หรือ `pg_dump`
