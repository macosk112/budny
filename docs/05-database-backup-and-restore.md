# budny — Database Backup & Restore Guide

เอกสารฉบับนี้แนะนำแนวทางการสำรองข้อมูล (Backup) และการกู้คืน (Restore) สำหรับฐานข้อมูล **Neon PostgreSQL (`budny_db`)** ให้ปลอดภัย รวดเร็ว และนำกลับมาใช้ได้ง่ายที่สุด

---

## 1. ยุทธศาสตร์ Backup 3 ชั้น (แนะนำให้ใช้ร่วมกัน)

| ชั้น | วิธี / เครื่องมือ | ใช้กู้คืนเมื่อไร | ความเร็วในการ Restore |
| :--- | :--- | :--- | :--- |
| **ชั้นที่ 1 (เร็วที่สุด)** | **Neon Instant Restore (PITR) & Snapshots** | เผลอรัน `DELETE`/`UPDATE` พลาด หรือก่อนปล่อย migration ใหญ่ | **ไม่กี่วินาที** (สร้าง branch ย้อนเวลา/จาก snapshot ได้ทันที) |
| **ชั้นที่ 2 (พกพาได้ / Off-Cloud)** | **`pg_dump --format=custom`** ผ่าน [scripts/backup-db.sh](file:///Users/I078159/Library/CloudStorage/OneDrive-Personal/AI_Apps/budny/scripts/backup-db.sh) | ต้องการไฟล์เก็บไว้เอง (OneDrive/Google Drive/S3) หรือย้ายข้าม provider | **ไม่กี่วินาที – 1 นาที** ด้วย `pg_restore` |
| **ชั้นที่ 3 (Schema & Rules as Code)** | **SQL Migrations & Seeds ใน Git** (`db/migrations/`, `db/seeds/`) | ตั้ง DB ใหม่ตั้งแต่ศูนย์ หรือตรวจ diff กฎบัตรย้อนหลัง | **อัตโนมัติ / Idempotent** |

---

## 2. สิ่งที่ทำไว้ให้แล้วในโปรเจกต์

1. **Neon Baseline Snapshot (สร้างไว้บน Neon แล้ว):**
   - **Project:** `flat-sunset-16720018` | **Branch:** `br-aged-surf-biscd6g9` (`production`)
   - **Snapshot Name:** `budny-prod-baseline-20261217` (`id: snap-floral-block-biimlcqk`)
   - *หมายเหตุแผน Neon ปัจจุบัน:* ระบบตรวจพบว่า `backup schedule creation is not enabled for this project` บนแพ็กเกจปัจจุบัน จึงแนะนำให้ใช้ **Manual Snapshot ก่อนทำ migration** + รันสคริปต์ **`scripts/backup-db.sh`** (หรือตั้ง GitHub Actions cron รายสัปดาห์) ควบคู่กัน
2. **สคริปต์ Backup & Restore พร้อมใช้งาน (ใช้ Direct URL อัตโนมัติ):**
   - Backup: [scripts/backup-db.sh](file:///Users/I078159/Library/CloudStorage/OneDrive-Personal/AI_Apps/budny/scripts/backup-db.sh)
     - ตัด `-pooler` ออกอัตโนมัติเพื่อใช้ Direct Connection ตามมาตรฐาน Neon
     - ใช้ `pg_dump --format=custom --compress=9 --schema=budny --no-owner --no-acl` ทำให้ไฟล์เล็กและรองรับ selective restore รายตารางได้
   - Restore: [scripts/restore-db.sh](file:///Users/I078159/Library/CloudStorage/OneDrive-Personal/AI_Apps/budny/scripts/restore-db.sh)
     - ใช้ `pg_restore --clean --if-exists --no-owner --no-acl`
3. **ความปลอดภัย (.gitignore):**
   - เพิ่ม `/backups/`, `*.dump`, `*.dump.enc`, `*.sql.gz` ลงใน [.gitignore](file:///Users/I078159/Library/CloudStorage/OneDrive-Personal/AI_Apps/budny/.gitignore) แล้ว เพื่อ**ป้องกันไม่ให้เผลอ commit ข้อมูลผู้ใช้ขึ้น GitHub**

---

## 3. วิธีใช้งานจริง (Backup & Safe Restore Workflow)

### A. วิธีสำรองข้อมูลลงไฟล์ `.dump`
```bash
./scripts/backup-db.sh
# ได้ไฟล์ backups/budny_YYYYMMDD_HHMMSS.dump

# (แนะนำ) เข้ารหัสก่อนอัปโหลดขึ้น Cloud Storage:
openssl enc -aes-256-cbc -pbkdf2 -salt \
  -in backups/budny_YYYYMMDD_HHMMSS.dump \
  -out backups/budny_YYYYMMDD_HHMMSS.dump.enc
```

> **ที่เก็บที่ปลอดภัย:** เก็บไฟล์ `.dump.enc` บน Google Drive / OneDrive ส่วนตัว หรือ Private S3 Bucket (ห้ามเก็บใน GitHub repo ที่เปิด public)

### B. วิธี Restore อย่างปลอดภัย (ห้ามยิงทับ production ทันที)
1. **กู้จาก Neon Snapshot / Point-in-Time (กรณีเพิ่งพลาดไม่นาน):**
   - ใน Neon Console (หรือ Neon CLI/MCP) สร้าง branch ชั่วคราวจาก snapshot (`budny-prod-baseline-20261217`) หรือ timestamp ก่อนเกิดเหตุ
   - ตรวจสอบข้อมูลบน branch ชั่วคราวว่าครบถ้วนก่อน แล้วค่อยใช้ **Branch Restore (`restore_snapshot`)** กลับมาที่ `production`
2. **กู้จากไฟล์ `.dump`:**
   - สร้าง branch ทดสอบบน Neon ก่อน แล้วนำ Direct Connection String ของ branch ทดสอบมารัน:
   ```bash
   # หากเข้ารหัสไว้ ให้ถอดรหัสก่อน:
   # openssl enc -d -aes-256-cbc -pbkdf2 -in budny_20261217.dump.enc -out budny_20261217.dump

   ./scripts/restore-db.sh backups/budny_YYYYMMDD_HHMMSS.dump "postgresql://USER:PASS@DIRECT_HOST/budny_db?sslmode=require"
   ```
   - ตรวจผลลัพธ์บน branch ทดสอบ (`SELECT COUNT(*) FROM budny.card_rules;` และทดสอบเปิดแอปชี้ไปที่ branch นั้น) เมื่อมั่นใจจึงสลับ/กู้เข้า `production`
