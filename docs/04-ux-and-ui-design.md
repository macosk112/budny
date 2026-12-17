# budny — UX & UI Design System

เอกสารฉบับนี้สรุปมาตรฐานการออกแบบ UX/UI ของแอป **`budny`** ซึ่งถอดแบบตรงจาก [personal_mobile_web_app_ux_ui_design_system_standard.md](file:///Users/I078159/Library/CloudStorage/OneDrive-Personal/AI_Apps/budny/personal_mobile_web_app_ux_ui_design_system_standard.md) และ [src/app/globals.css](file:///Users/I078159/Library/CloudStorage/OneDrive-Personal/AI_Apps/budny/src/app/globals.css)

---

## 1. ปรัชญาการออกแบบ (Ultra-Minimal Soft Light)

1. **สว่าง โปร่ง สบายตา:** ใช้โทนพื้นหลังเทาเขียวอ่อน (`#F6F8F7`) และพื้นผิวขาว (`#FFFFFF`) **หลีกเลี่ยงสีเข้มทึบ** (ไม่ใช้พื้นหลังหรือปุ่มสีดำ/กรมท่า/สีสดจัด)
2. **Mobile-First Ergonomics:** ออกแบบสำหรับใช้งานมือเดียวบนมือถือเป็นหลัก (`max-width: 480px`) และจัดกึ่งกลางบนเดสก์ท็อปอย่างสมดุล ขยายพื้นที่แตะให้ใหญ่ (>= `44px`) และเผื่อระยะปลอดภัยด้านล่าง (`calc(92px + env(safe-area-inset-bottom, 0px))`)
3. **Zero Clutter & Progressive Disclosure:** ไม่มีช่อง Search Box; ใช้ปุ่มหมวดหมู่แนวนอน, Condition Pills, แสดงบัตรอันดับ 1 เพียงใบเดียวเสมอ แล้วซ่อนบัตรสำรองและเงื่อนไขยาวไว้ในปุ่ม `ดูเพิ่มเติม` / Bottom Sheet Modal

---

## 2. Color Tokens (`src/app/globals.css`)

- **Surfaces & Borders:** `--bg-outer: #EDF2F0` | `--bg-app: #F6F8F7` | `--bg-card: #FFFFFF` | `--bg-surface: #EEF3F1` | `--border: #E6ECEA` | `--border-strong: #D5E0DC`
- **Typography:** `--text-primary: #2E3A46` | `--text-secondary: #607080` | `--text-muted: #8594A2`
- **Semantic Pastel Badges (พื้นอ่อน + ตัวอักษรเข้มโทนเดียวกัน + ขอบบาง):**
  - Mint (Primary/Active): `#E2F2EE` / `#146356` / `#B9DFD5`
  - Green (Cashback/Success): `#E5F5EC` / `#176B45` / `#C1E6D2`
  - Purple (Points): `#EFEAFB` / `#553C9A` / `#D8CCF5`
  - Orange Cream (Discount/Promo): `#FFF1E2` / `#A85116` / `#F5D8B8`
  - Soft Blue (Info/Backup): `#E9F2FB` / `#1D5A8A` / `#C8DEF4`
  - Soft Red (Warning/Cap Full): `#FDECEC` / `#B4232C` / `#F5C6C9`
  - Soft Pink (Birthday Event): `#FCEBF4` / `#A32C68` / `#F3C4DC`

---

## 3. Typography & Layout Tokens

- **ฟอนต์:** `"Noto Sans Thai"` (โหลดแบบ optional `<link>` ใน [layout.tsx](file:///Users/I078159/Library/CloudStorage/OneDrive-Personal/AI_Apps/budny/src/app/layout.tsx) เพื่อไม่ให้พังตอน build ออฟไลน์) + Thai system fallback (`-apple-system, BlinkMacSystemFont, "Sukhumvit Set", "Thonburi", "Segoe UI", sans-serif`)
- **Type Scale:** Header `20px` (700) · Card Title `19px` (700) · Winner Name `18.5px` (700) · Accordion `17.5px` (700) · Body `16.5px` (400) · Labels `15px` (600) · Detail `14px` · Nav/Caption `13px` (600)
- **Radius & Elevation:** `--radius-sm: 8px`, `--radius-md: 12px`, `--radius-lg: 18px`, `--radius-xl: 26px`, `--radius-full: 9999px` พร้อมเงาอ่อน `--shadow-card`, `--shadow-soft`, `--shadow-lift`, `--shadow-nav`

---

## 4. Brand Assets, Greeting Screen & Card Graphics

- **โลโก้:** [public/logo-card-light.png](file:///Users/I078159/Library/CloudStorage/OneDrive-Personal/AI_Apps/budny/public/logo-card-light.png) (สำหรับหน้า Greeting) และ [public/logo-mark.png](file:///Users/I078159/Library/CloudStorage/OneDrive-Personal/AI_Apps/budny/public/logo-mark.png) (สำหรับ Header & App Icon)
- **Greeting Splash ([GreetingSplash.tsx](file:///Users/I078159/Library/CloudStorage/OneDrive-Personal/AI_Apps/budny/src/components/GreetingSplash.tsx)):** แสดงโลโก้ `budny` บน `#F6F8F7` พร้อมแสงส่องเฉียง (`budnyLightSweep` นาน `0.85s`) คงหน้าจออย่างน้อย `1050ms` เพื่อให้ preload ข้อมูลและรูปบัตรเสร็จก่อนเฟดเข้าหน้าหลัก
- **ระบบรูปหน้าบัตร 3 ชั้น ([CardVisual.tsx](file:///Users/I078159/Library/CloudStorage/OneDrive-Personal/AI_Apps/budny/src/components/CardVisual.tsx)):**
  1. `user_cards.custom_image_url` (อัปโหลด/ระบุเองใน Card Zoom Modal)
  2. `credit_cards.image_url` (รูปจริงจากเว็บธนาคาร ค่าเริ่มต้น `use_web_images = true`, `object-fit: contain` บนพื้นขาวเพื่อให้แสดงครบทั้งบัตรแนวตั้งและแนวนอน)
  3. Inline SVG สำรอง (ทำงานได้แม้ออฟไลน์ 100%)
- **Micro-Motion:** Tactile press (`scale(0.96–0.98)`), ปุ่ม Switch ขนาด `54 × 32px`, Bottom Sheet Modal ขอบบนมน `26px`, และ Toast Notification แคปซูลขอบ Mint หายอัตโนมัติใน ~1.8–2 วินาที
