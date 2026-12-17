-- ============================================================================
-- 003_review_and_extra_promos.sql
-- 1) Rename interim user RealTest -> ผู้ใช้ทดสอบ
-- 2) Remove/clean excluded review items (#1 KBank 7-11/Makro, #13 Blue+ App)
-- 3) Insert/update approved review items (#2..#12)
-- 4) Deduplicate and insert/update extra promotions ([P1]..[P14])
-- ============================================================================

SET search_path TO budny, public;

-- 1. Rename test user to ผู้ใช้ทดสอบ
UPDATE budny.users
SET username = 'ผู้ใช้ทดสอบ',
    display_name = 'ผู้ใช้ทดสอบ',
    updated_at = NOW()
WHERE lower(username) = 'realtest' OR username = 'ผู้ใช้ทดสอบ';

-- 2. Clean up excluded item #1 (KBank Titanium 7-Eleven & Makro notes/scopes)
UPDATE budny.card_rules
SET notes = 'ไม่มีขั้นต่ำ; เพดานกลุ่มซูเปอร์ฯ 500 บ./รอบบัญชี',
    updated_at = NOW()
WHERE rule_code = 'KBANK_TI_1PCT_SUPER';

DELETE FROM budny.card_rule_scopes
WHERE rule_id = (SELECT id FROM budny.card_rules WHERE rule_code = 'KBANK_TI_EXCL_OFFICIAL')
  AND merchant_id IN (
    SELECT id FROM budny.merchants WHERE code IN ('SEVEN_ELEVEN', 'MAKRO')
  );

-- 3. Clean up excluded item #13 (Blue+ App / BLUE_POINT)
DELETE FROM budny.user_currency_valuations
WHERE currency_id IN (SELECT id FROM budny.reward_currencies WHERE code = 'BLUE_POINT');

DELETE FROM budny.reward_currencies
WHERE code = 'BLUE_POINT';

-- 4. Update / add merchants for #2..#12 and [P1]..[P14]
UPDATE budny.merchants
SET name = 'Holiday Inn / InterContinental BKK',
    subtitle = 'ห้องอาหารโรงแรม Holiday Inn / InterContinental กรุงเทพฯ'
WHERE code = 'HOLIDAY_INN_BKK';

INSERT INTO budny.merchants (category_id, code, name, subtitle, parent_group, is_foreign_registered, default_currency, mcc_code, sort_order)
VALUES
    ((SELECT id FROM budny.categories WHERE code = 'TRAVEL_HEALTH'), 'HOSPITAL_CLINIC', 'โรงพยาบาล & คลินิก', 'โรงพยาบาลชั้นนำ / คลินิก / สปา / ฟิตเนส', 'MEDICAL', FALSE, 'THB', '8062', 64),
    ((SELECT id FROM budny.categories WHERE code = 'SHOPPING'), 'INDEX_LIVING_MALL', 'Index Living Mall & แต่งบ้าน', 'Index / SB Design / ไทวัสดุ / บุญถาวร / BnB Home', 'FURNITURE', FALSE, 'THB', '5712', 13)
ON CONFLICT (code) DO UPDATE SET
    category_id = EXCLUDED.category_id,
    name = EXCLUDED.name,
    subtitle = EXCLUDED.subtitle,
    mcc_code = EXCLUDED.mcc_code,
    sort_order = EXCLUDED.sort_order;

-- 5. Update existing rules with approved review details (#7, #8, #10, #11, #12, [P3], [P4])
UPDATE budny.card_rules
SET expiry_date = '2027-01-31',
    notes = 'ลดทันที 3% หน้าร้าน HomePro & Mega Home Hybrid (ไม่รวม Mega Home สาขาทั่วไป, Super Shock, Clearance, ค่าช่าง); แลกพอยต์เท่ายอดซื้อลดเพิ่ม 13% (1,000–50,000 พอยต์/วัน)',
    updated_at = NOW()
WHERE rule_code = 'KRUNGSRI_HP_3PCT';

UPDATE budny.card_rules
SET notes = 'ประกันอุบัติเหตุเดินทางสูงสุด 10 ล้านบาท (ไฟลต์ดีเลย์/ยกเลิก 7,000 บ., กระเป๋าช้า 7,000 บ., กระเป๋าหาย 25,000 บ.) เมื่อชำระค่าโดยสารเต็มจำนวนผ่านบัตร',
    updated_at = NOW()
WHERE rule_code = 'UOB_ONE_TRAVEL_INS_10M';

UPDATE budny.card_rules
SET title = 'CardX ULTRA ส่วนลดห้องอาหาร Holiday Inn / InterContinental BKK',
    notes = 'ส่วนลดพิเศษห้องอาหาร Holiday Inn Bangkok (Ginger 20% / Connexion 15%) และ InterContinental BKK ถึง 20 ธ.ค. 2026 + รับ POINTX x5',
    updated_at = NOW()
WHERE rule_code = 'CARDX_ULTRA_HOLIDAY_INN';

UPDATE budny.card_rules
SET expiry_date = '2027-02-28',
    notes = 'เติมน้ำมัน PTT >= 1,000 บ./สลิป คืน 30 บ. (3%) สูงสุด 2,000 บ./เดือน สำหรับบัตร KTC Visa/Mastercard/UnionPay ถึง 28 ก.พ. 2027',
    updated_at = NOW()
WHERE rule_code = 'KTC_PTT_3PCT';

UPDATE budny.card_rules
SET notes = 'จอดรถพิเศษ (i-Reserved), จอดฟรีรวม 6 ชม. (ยกเว้นพารากอน), Platinum M Club Lounge, Miracle Lounge 2 ครั้ง/ปี, Limousine 2 เที่ยว/ปี, คูปอง Birthday Month Privilege และแผนพิทักษ์สินค้า 90 วัน (สูงสุด 100,000 บ./ชิ้น, 400,000 บ./ปี)',
    updated_at = NOW()
WHERE rule_code = 'BBL_M_LUXE_PERKS';

UPDATE budny.card_rules
SET extra_conditions = '{"monthly_slips_required": 5, "min_slip_thb": 500}'::jsonb,
    notes = 'ต้องมียอดใช้จ่าย >= 500 บ./สลิป ครบ 5 สลิป/เดือน เพื่อปลดล็อกแลก 100 POINTX = e-Coupon 100 บ. (Bangchak, Shopee, Burger King ฯลฯ) ได้ 1 สิทธิ์/เดือน',
    updated_at = NOW()
WHERE rule_code = 'CARDX_ULTRA_ECOUPON_100';

UPDATE budny.card_rules
SET title = 'CardX ส่วนลดห้องพัก 30% + อาหารและเครื่องดื่ม 15% SONO Hotels & Resorts Asia',
    notes = 'ลดห้องพัก 30% และส่วนลดอาหาร-เครื่องดื่ม 15% (ไม่รวมแอลกอฮอล์/รูมเซอร์วิส) เมื่อกรอกโค้ด SONOCARDX และชำระเต็มจำนวน ถึง 31 ธ.ค. 2027',
    updated_at = NOW()
WHERE rule_code = 'CARDX_UP2ME_SONO_30';

-- 6. Upsert approved review rules (#2..#12) & extra promos ([P1]..[P14])
INSERT INTO budny.card_rules (
    rule_code, card_id, cap_group_id, title, rule_type, rule_source,
    effective_date, expiry_date, reward_currency_id,
    rate_pct, points_per_unit, spend_unit_thb, fixed_reward_thb, installment_months,
    min_spend_per_slip, payment_mode, currency_scope,
    requires_birthday_month, requires_selected_cat, day_of_week_mask, requires_regular_price,
    requires_registration, registration_channel, registration_code,
    priority_override, notes, extra_conditions
)
VALUES
    -- #2 HDN Dining e-Coupon
    ('KRUNGSRI_HDN_DINING', (SELECT id FROM budny.credit_cards WHERE code = 'KRUNGSRI_HOMEPRO'), NULL,
     'กรุงศรี โฮมโปร ทานอาหาร >= 1,500 บ. รับ HomePro e-Coupon 200 บ.',
     'FIXED_COUPON', 'CAMPAIGN_PROMO', '2026-01-01', '2026-12-31',
     (SELECT id FROM budny.reward_currencies WHERE code = 'THB_CASHBACK'),
     NULL, NULL, NULL, 200.00, NULL,
     1500, 'FULL_ONLY', 'THB_DOMESTIC',
     FALSE, FALSE, NULL, FALSE, TRUE, 'UCHOOSE', 'HDN', 35,
     'ยอด >= 1,500 บ./สลิป ร้านอาหารตาม MCC ที่กำหนด รับ HomePro e-Coupon 200 บ. (~13.3%) ลงทะเบียนโค้ด HDN ใน UCHOOSE ถึง 31 ธ.ค. 2026', '{}'::jsonb),

    -- #3 MED1 Hospital
    ('KRUNGSRI_MED1_HOSPITAL', (SELECT id FROM budny.credit_cards WHERE code = 'KRUNGSRI_HOMEPRO'), NULL,
     'กรุงศรี โฮมโปร โรงพยาบาลชั้นนำ >= 15,000 บ. เงินคืนขั้นบันได (โค้ด MED1)',
     'CASHBACK', 'CAMPAIGN_PROMO', '2026-01-01', '2026-12-31',
     (SELECT id FROM budny.reward_currencies WHERE code = 'THB_CASHBACK'),
     1.380, NULL, NULL, NULL, NULL,
     15000, 'FULL_ONLY', 'THB_DOMESTIC',
     FALSE, FALSE, NULL, FALSE, TRUE, 'UCHOOSE', 'MED1', 25,
     'คืนเงินขั้นบันได ~1.13–1.38% (15,000 คืน 170 บ., สูงสุด 5,500 บ.) + พอยต์ปกติ ~0.4% (รวม ~1.5–1.8%) ลงทะเบียนโค้ด MED1 ใน UCHOOSE ถึง 31 ธ.ค. 2026', '{}'::jsonb),

    -- #4 HHQ4 Home & Index Online 8%
    ('KRUNGSRI_HHQ4_HOME', (SELECT id FROM budny.credit_cards WHERE code = 'KRUNGSRI_HOMEPRO'), NULL,
     'กรุงศรี โฮมโปร แต่งบ้าน/IKEA จ่ายเต็ม >= 10,000 บ. คืนสูงสุด 2.05% (โค้ด HHQ4)',
     'CASHBACK', 'CAMPAIGN_PROMO', '2026-01-01', '2026-12-31',
     (SELECT id FROM budny.reward_currencies WHERE code = 'THB_CASHBACK'),
     2.050, NULL, NULL, NULL, NULL,
     10000, 'FULL_ONLY', 'THB_DOMESTIC',
     FALSE, FALSE, NULL, FALSE, TRUE, 'UCHOOSE', 'HHQ4', 25,
     'เงินคืนขั้นบันไดสูงสุด 2.05% (200,000 คืน 4,100 บ.) + พอยต์ปกติ ~0.4% (รวม ~2.45%) ลงทะเบียน HHQ4 ใน UCHOOSE ถึง 31 ธ.ค. 2026', '{}'::jsonb),

    ('KRUNGSRI_INDEX_ONLINE_8PCT', (SELECT id FROM budny.credit_cards WHERE code = 'KRUNGSRI_HOMEPRO'), NULL,
     'กรุงศรี โฮมโปร Index Living Mall ออนไลน์ ลดเพิ่ม 8%',
     'INSTANT_DISCOUNT', 'CAMPAIGN_PROMO', '2026-01-01', '2026-12-31',
     (SELECT id FROM budny.reward_currencies WHERE code = 'THB_CASHBACK'),
     8.000, NULL, NULL, NULL, NULL,
     0, 'FULL_ONLY', 'THB_DOMESTIC',
     FALSE, FALSE, NULL, FALSE, FALSE, NULL, NULL, 30,
     'ส่วนลดเพิ่ม 8% ที่ Index Living Mall ออนไลน์ ถึง 31 ธ.ค. 2026', '{}'::jsonb),

    -- #5 HOME IKEA Installment
    ('KRUNGSRI_HOME_IKEA_2026', (SELECT id FROM budny.credit_cards WHERE code = 'KRUNGSRI_HOMEPRO'), NULL,
     'กรุงศรี โฮมโปร ผ่อน IKEA 0% 10 ด. + เงินคืน 1.2%–2.0% (โค้ด HOME)',
     'INSTALLMENT_0_PCT', 'CAMPAIGN_PROMO', '2026-01-01', '2026-12-31',
     (SELECT id FROM budny.reward_currencies WHERE code = 'THB_CASHBACK'),
     1.500, NULL, NULL, NULL, 10,
     15000, 'INSTALLMENT_ONLY', 'THB_DOMESTIC',
     FALSE, FALSE, NULL, FALSE, TRUE, 'UCHOOSE', 'HOME', 22,
     'ผ่อน 0% 10 ด. (>= 15,000) + เงินคืน 1.2%–2.0% (10k คืน 120 ถึง 300k คืน 6,000) ลงทะเบียน HOME ถึง 31 ธ.ค. 2026', '{}'::jsonb),

    ('KRUNGSRI_HOME_IKEA_2027', (SELECT id FROM budny.credit_cards WHERE code = 'KRUNGSRI_HOMEPRO'), NULL,
     'กรุงศรี โฮมโปร ผ่อน IKEA 0% 6 ด. + เงินคืน 1.2%–2.0% (โค้ด HOME)',
     'INSTALLMENT_0_PCT', 'CAMPAIGN_PROMO', '2027-01-01', '2027-02-28',
     (SELECT id FROM budny.reward_currencies WHERE code = 'THB_CASHBACK'),
     1.500, NULL, NULL, NULL, 6,
     5000, 'INSTALLMENT_ONLY', 'THB_DOMESTIC',
     FALSE, FALSE, NULL, FALSE, TRUE, 'UCHOOSE', 'HOME', 22,
     'ผ่อน 0% 6 ด. (>= 5,000) + เงินคืน 1.2%–2.0% ช่วง 1 ม.ค. – 28 ก.พ. 2027 ลงทะเบียน HOME', '{}'::jsonb),

    -- #6 INC2 Insurance
    ('KRUNGSRI_INC2_INSURANCE', (SELECT id FROM budny.credit_cards WHERE code = 'KRUNGSRI_HOMEPRO'), NULL,
     'กรุงศรี โฮมโปร เบี้ยประกันคืน 0.7%–0.9% (โค้ด INC2 / ไม่ร่วม AIA)',
     'CASHBACK', 'CAMPAIGN_PROMO', '2026-01-01', '2026-12-31',
     (SELECT id FROM budny.reward_currencies WHERE code = 'THB_CASHBACK'),
     0.800, NULL, NULL, NULL, NULL,
     0, 'FULL_ONLY', 'THB_DOMESTIC',
     FALSE, FALSE, NULL, FALSE, TRUE, 'UCHOOSE', 'INC2', 5,
     'งดให้พอยต์ปกติและไม่ร่วม AIA; ใช้เฉพาะกรณี UOB One เต็มเพดาน 200,000 บ. ถึง 31 ธ.ค. 2026', '{}'::jsonb),

    -- #7 HomePro Online 3%
    ('KRUNGSRI_HP_ONLINE_3PCT', (SELECT id FROM budny.credit_cards WHERE code = 'KRUNGSRI_HOMEPRO'), NULL,
     'กรุงศรี โฮมโปร HomePro Online ลดทันที 3% (1 สิทธิ์/วัน)',
     'INSTANT_DISCOUNT', 'CAMPAIGN_PROMO', '2026-01-01', '2026-12-31',
     (SELECT id FROM budny.reward_currencies WHERE code = 'THB_CASHBACK'),
     3.000, NULL, NULL, NULL, NULL,
     0, 'ANY', 'THB_DOMESTIC',
     FALSE, FALSE, NULL, TRUE, FALSE, NULL, NULL, 25,
     'ลดทันที 3% หน้าตะกร้า www.homepro.co.th / App จำกัด 1 สิทธิ์/วัน ถึง 31 ธ.ค. 2026 (รอเช็กต่ออายุปี 2027)', '{}'::jsonb),

    -- #8 UOB One AIA INSA
    ('UOB_ONE_AIA_INSA', (SELECT id FROM budny.credit_cards WHERE code = 'UOB_ONE'), NULL,
     'UOB One โบนัสเบี้ยประกัน AIA (โค้ด INSA: ทุก 30k คืน 150 / 300k+ คืน 2,000)',
     'CASHBACK', 'CAMPAIGN_PROMO', '2026-01-01', '2026-12-31',
     (SELECT id FROM budny.reward_currencies WHERE code = 'THB_CASHBACK'),
     0.670, NULL, NULL, NULL, NULL,
     30000, 'FULL_ONLY', 'THB_DOMESTIC',
     FALSE, FALSE, NULL, FALSE, TRUE, 'SMS 4545111 / Rewards+', 'INSA', 15,
     'รับเพิ่มบนฐาน 1%: ทุก 30,000 บ. คืนเพิ่ม 150 บ. (สูงสุด 450 บ.) หรือ 300,000+ บ. คืน 2,000 บ. ถึง 31 ธ.ค. 2026', '{}'::jsonb),

    -- #9 CardX ULTRA / UP2ME Home & AUS4 Insurance
    ('CARDX_ULTRA_HOME_FULL', (SELECT id FROM budny.credit_cards WHERE code = 'CARDX_ULTRA'), NULL,
     'CardX ULTRA โปรแต่งบ้าน/IKEA จ่ายเต็ม คืนสูงสุด ~1.9% + POINTX',
     'CASHBACK', 'CAMPAIGN_PROMO', '2026-01-01', '2026-12-31',
     (SELECT id FROM budny.reward_currencies WHERE code = 'THB_CASHBACK'),
     1.900, NULL, NULL, NULL, NULL,
     10000, 'FULL_ONLY', 'THB_DOMESTIC',
     FALSE, FALSE, NULL, FALSE, TRUE, 'SMS CardX', NULL, 20,
     'ยอด >= 10,000 บ./สลิป คืนเงินขั้นบันไดสูงสุด ~1.9% (200k คืน 3,800 บ.) + POINTX ~0.4% (รวม ~2.3%) ถึง 31 ธ.ค. 2026', '{}'::jsonb),

    ('CARDX_UP2ME_HOME_FULL', (SELECT id FROM budny.credit_cards WHERE code = 'CARDX_UP2ME'), NULL,
     'CardX UP2ME โปรแต่งบ้าน/IKEA จ่ายเต็ม คืนสูงสุด ~1.9% + POINTX',
     'CASHBACK', 'CAMPAIGN_PROMO', '2026-01-01', '2026-12-31',
     (SELECT id FROM budny.reward_currencies WHERE code = 'THB_CASHBACK'),
     1.900, NULL, NULL, NULL, NULL,
     10000, 'FULL_ONLY', 'THB_DOMESTIC',
     FALSE, FALSE, NULL, FALSE, TRUE, 'SMS CardX', NULL, 18,
     'ยอด >= 10,000 บ./สลิป คืนเงินขั้นบันไดสูงสุด ~1.9% + POINTX ~0.4% ถึง 31 ธ.ค. 2026', '{}'::jsonb),

    ('CARDX_ULTRA_HOME_INST', (SELECT id FROM budny.credit_cards WHERE code = 'CARDX_ULTRA'), NULL,
     'CardX ULTRA ผ่อน IKEA & แต่งบ้าน 0% 10 ด. + เงินคืน 1.5%–2.05%',
     'INSTALLMENT_0_PCT', 'CAMPAIGN_PROMO', '2026-01-01', '2026-12-31',
     (SELECT id FROM budny.reward_currencies WHERE code = 'THB_CASHBACK'),
     2.050, NULL, NULL, NULL, 10,
     30000, 'INSTALLMENT_ONLY', 'THB_DOMESTIC',
     FALSE, FALSE, NULL, FALSE, TRUE, 'SMS CardX', NULL, 26,
     'ยอด >= 30,000 บ.: 30k คืน 450, 50k คืน 950, 100k คืน 2,000, 200k คืน 4,100 บ. ถึง 31 ธ.ค. 2026', '{}'::jsonb),

    ('CARDX_UP2ME_HOME_INST', (SELECT id FROM budny.credit_cards WHERE code = 'CARDX_UP2ME'), NULL,
     'CardX UP2ME ผ่อน IKEA & แต่งบ้าน 0% 10 ด. + เงินคืน 1.5%–2.05%',
     'INSTALLMENT_0_PCT', 'CAMPAIGN_PROMO', '2026-01-01', '2026-12-31',
     (SELECT id FROM budny.reward_currencies WHERE code = 'THB_CASHBACK'),
     2.050, NULL, NULL, NULL, 10,
     30000, 'INSTALLMENT_ONLY', 'THB_DOMESTIC',
     FALSE, FALSE, NULL, FALSE, TRUE, 'SMS CardX', NULL, 24,
     'ยอด >= 30,000 บ.: เงินคืน 1.5%–2.05% + ผ่อน 0% สูงสุด 10 ด. ถึง 31 ธ.ค. 2026', '{}'::jsonb),

    ('CARDX_ULTRA_AUS4_INS', (SELECT id FROM budny.credit_cards WHERE code = 'CARDX_ULTRA'), NULL,
     'CardX ULTRA ประกันชีวิตก้อนใหญ่ 6 บริษัท (โค้ด AUS4: 400k+ คืน 3,000 หรือ 0% 6 ด.)',
     'CASHBACK', 'CAMPAIGN_PROMO', '2026-01-01', '2026-12-31',
     (SELECT id FROM budny.reward_currencies WHERE code = 'THB_CASHBACK'),
     0.750, NULL, NULL, NULL, NULL,
     400000, 'FULL_ONLY', 'THB_DOMESTIC',
     FALSE, FALSE, NULL, FALSE, TRUE, 'SMS 4545777', 'AUS4', 18,
     'เฉพาะ AIA/ไทยประกันชีวิต/เมืองไทยฯ/กรุงไทย-แอกซ่า/พรูเด็นเชียล/อลิอันซ์ฯ: จ่ายเต็ม 400k+ คืน 3,000 + POINTX (~1.15%); หรือเบี้ยปีแรก 0% 6 ด. คืน 400/900/4,000 บ.', '{}'::jsonb),

    ('CARDX_UP2ME_AUS4_INS', (SELECT id FROM budny.credit_cards WHERE code = 'CARDX_UP2ME'), NULL,
     'CardX UP2ME ประกันชีวิตก้อนใหญ่ 6 บริษัท (โค้ด AUS4: 400k+ คืน 3,000 หรือ 0% 6 ด.)',
     'CASHBACK', 'CAMPAIGN_PROMO', '2026-01-01', '2026-12-31',
     (SELECT id FROM budny.reward_currencies WHERE code = 'THB_CASHBACK'),
     0.750, NULL, NULL, NULL, NULL,
     400000, 'FULL_ONLY', 'THB_DOMESTIC',
     FALSE, FALSE, NULL, FALSE, TRUE, 'SMS 4545777', 'AUS4', 16,
     'ลงทะเบียน AUS4 ส่ง 4545777: ยอด 400k+ คืน 3,000 บ. + POINTX หรือผ่อนเบี้ยปีแรก 0% 6 ด.', '{}'::jsonb),

    -- #11 KTC IKEA FTR / FTF & FWD
    ('KTC_IKEA_FTR', (SELECT id FROM budny.credit_cards WHERE code = 'KTC_CREDIT'), NULL,
     'KTC IKEA จ่ายเต็ม >= 13,000 บ. คืนสูงสุด 4,000 บ./สลิป (โค้ด FTR)',
     'CASHBACK', 'CAMPAIGN_PROMO', '2026-01-01', '2027-05-31',
     (SELECT id FROM budny.reward_currencies WHERE code = 'THB_CASHBACK'),
     2.000, NULL, NULL, NULL, NULL,
     13000, 'FULL_ONLY', 'THB_DOMESTIC',
     FALSE, FALSE, NULL, FALSE, TRUE, 'SMS 061-384-5000', 'FTR', 22,
     'ลงทะเบียน FTR ภายในวันที่ซื้อ รับเงินคืนสูงสุด 4,000 บ./สลิป + KTC FOREVER ~0.4% ถึง 31 พ.ค. 2027', '{}'::jsonb),

    ('KTC_IKEA_FTF', (SELECT id FROM budny.credit_cards WHERE code = 'KTC_CREDIT'), NULL,
     'KTC IKEA ผ่อน 0% 6 ด. >= 5,000 บ. + คืนสูงสุด 6,000 บ. (โค้ด FTF)',
     'INSTALLMENT_0_PCT', 'CAMPAIGN_PROMO', '2026-01-01', '2027-05-31',
     (SELECT id FROM budny.reward_currencies WHERE code = 'THB_CASHBACK'),
     2.000, NULL, NULL, NULL, 6,
     5000, 'INSTALLMENT_ONLY', 'THB_DOMESTIC',
     FALSE, FALSE, NULL, FALSE, TRUE, 'SMS KTC', 'FTF', 24,
     'ผ่อน 0% 6 ด. (>= 5,000 บ.) + เงินคืนตั้งแต่ยอด 13,000 บ. สูงสุด 6,000 บ./สลิป ลงทะเบียน FTF ภายในวันที่ซื้อ ถึง 31 พ.ค. 2027', '{}'::jsonb),

    ('KTC_INS_FWD', (SELECT id FROM budny.credit_cards WHERE code = 'KTC_CREDIT'), NULL,
     'KTC โปรเบี้ยประกันที่ร่วมรายการ (เช่น FWD) คืนสูงสุด 1% + KTC FOREVER',
     'CASHBACK', 'CAMPAIGN_PROMO', '2026-01-01', '2026-12-31',
     (SELECT id FROM budny.reward_currencies WHERE code = 'THB_CASHBACK'),
     1.000, NULL, NULL, NULL, NULL,
     0, 'FULL_ONLY', 'THB_DOMESTIC',
     FALSE, FALSE, NULL, FALSE, TRUE, 'KTC Web / Mobile', NULL, 22,
     'รับ KTC FOREVER ปกติ (~0.4%) + คืนเงินสูงสุด 1% (รวม ~1.4% แซง UOB One ในบริษัทที่ร่วมเช่น FWD) ถึง 31 ธ.ค. 2026', '{}'::jsonb),

    -- #12 BBL M Luxe Magical Friday, Save & Safe, Travel Medical/Accident
    ('BBL_M_LUXE_MAGICAL_FRI', (SELECT id FROM budny.credit_cards WHERE code = 'BBL_M_LUXE'), NULL,
     'M Luxe Magical Friday (ทุกวันศุกร์ ครบ 5,000 บ. รับ M Cash Coupon 1,500 บ.)',
     'FIXED_COUPON', 'CAMPAIGN_PROMO', '2026-01-01', '2027-01-31',
     (SELECT id FROM budny.reward_currencies WHERE code = 'THB_CASHBACK'),
     NULL, NULL, NULL, 1500.00, NULL,
     5000, 'FULL_ONLY', 'THB_DOMESTIC',
     FALSE, FALSE, ARRAY[5]::smallint[], FALSE, FALSE, 'หน้าเคาน์เตอร์ห้างฯ', NULL, 35,
     'ทุกวันศุกร์ถึง 31 ม.ค. 2027 ยอดครบทุก 5,000 บ. รับ M Cash Coupon 1,500 บ. (โควตาจำกัด 1,000 สิทธิ์/เช็กโควตาหน้าเคาน์เตอร์ก่อนรูด)', '{}'::jsonb),

    ('BBL_M_LUXE_SAVE_SAFE', (SELECT id FROM budny.credit_cards WHERE code = 'BBL_M_LUXE'), NULL,
     'M Luxe ประกันชีวิต Save & Safe แลก M Point คืนเงินสูงสุด 18%',
     'CASHBACK', 'CAMPAIGN_PROMO', '2026-01-01', '2027-01-31',
     (SELECT id FROM budny.reward_currencies WHERE code = 'M_POINT'),
     1.000, NULL, NULL, NULL, NULL,
     600000, 'FULL_ONLY', 'THB_DOMESTIC',
     FALSE, FALSE, NULL, FALSE, FALSE, NULL, NULL, 12,
     'ได้ 1 M Point / 25 บ. (~0.5%) + แลกคะแนนคืนเงินสูงสุด 18% (ยอด 600,000+) ถึง 31 ม.ค. 2027 (ช่วยปั้นยอดเวฟ 400k/ปี)', '{}'::jsonb),

    ('BBL_M_LUXE_TRAVEL_INS', (SELECT id FROM budny.credit_cards WHERE code = 'BBL_M_LUXE'), NULL,
     'M Luxe ประกันรักษาพยาบาล ตปท. 2 ลบ. + อุบัติเหตุเดินทาง 1 ล้าน USD',
     'INSURANCE', 'PERMANENT_PERK', '2026-01-01', NULL,
     NULL, NULL, NULL, NULL, NULL, NULL,
     0, 'FULL_ONLY', 'ANY',
     FALSE, FALSE, NULL, FALSE, FALSE, NULL, NULL, 15,
     'คุ้มครองรักษาพยาบาล ตปท. สูงสุด 2 ล้านบาท + อุบัติเหตุเดินทาง 1 ล้าน USD (ครอบคลุมคู่สมรส/บุตร < 23 ปี)', '{}'::jsonb),

    -- [P1] UOB Happy Payday & 3,000+ dining
    ('UOB_ONE_HAPPY_PAYDAY_DINING', (SELECT id FROM budny.credit_cards WHERE code = 'UOB_ONE'), NULL,
     'UOB Happy Payday (CRG ทุกวันที่ 30) & ร้านอาหารพาร์ทเนอร์ 3,000+ ร้าน',
     'INSTANT_DISCOUNT', 'CAMPAIGN_PROMO', '2026-01-01', NULL,
     (SELECT id FROM budny.reward_currencies WHERE code = 'THB_CASHBACK'),
     5.000, NULL, NULL, NULL, NULL,
     0, 'FULL_ONLY', 'THB_DOMESTIC',
     FALSE, FALSE, NULL, FALSE, TRUE, 'UOB TMRW', NULL, 12,
     'ดีลส่วนลด/เงินคืนเพิ่มเติมที่เครือ CRG ทุกวันที่ 30 และร้านอาหารพาร์ทเนอร์กว่า 3,000 ร้าน (เช็กสิทธิ์ในแอป UOB TMRW)', '{}'::jsonb),

    -- [P2] UOB Airline Deals
    ('UOB_ONE_AIRLINE_DEALS', (SELECT id FROM budny.credit_cards WHERE code = 'UOB_ONE'), NULL,
     'UOB ดีลส่วนลดสายการบินและท่องเที่ยว (JAL / Qatar Airways)',
     'INSTANT_DISCOUNT', 'CAMPAIGN_PROMO', '2026-01-01', NULL,
     (SELECT id FROM budny.reward_currencies WHERE code = 'THB_CASHBACK'),
     3.000, NULL, NULL, NULL, NULL,
     0, 'FULL_ONLY', 'ANY',
     FALSE, FALSE, NULL, FALSE, TRUE, 'UOB Web / TMRW', NULL, 12,
     'ดีลส่วนลดตั๋วเครื่องบินตามแคมเปญรายไตรมาส (เช็กหน้าบัตร UOB One ร่วมรายการก่อนจอง)', '{}'::jsonb),

    -- [P5] CardX UP2ME Hotels.com / OTA deals
    ('CARDX_UP2ME_OTA_DEALS', (SELECT id FROM budny.credit_cards WHERE code = 'CARDX_UP2ME'), NULL,
     'CardX โค้ดส่วนลดจองโรงแรม OTA พาร์ทเนอร์ (Hotels.com ฯลฯ)',
     'INSTANT_DISCOUNT', 'CAMPAIGN_PROMO', '2026-01-01', NULL,
     (SELECT id FROM budny.reward_currencies WHERE code = 'THB_CASHBACK'),
     5.000, NULL, NULL, NULL, NULL,
     0, 'FULL_ONLY', 'ANY',
     FALSE, FALSE, NULL, FALSE, FALSE, 'CardX App', NULL, 18,
     'ใช้โค้ดส่วนลด CardX บน OTA พาร์ทเนอร์ร่วมกับ UP2ME หมวด Travel (x3 / เดือนเกิด x5)', '{}'::jsonb),

    -- [P6] KBank MOREMENT & Partner Deals
    ('KBANK_TI_MOREMENT_PARTNERS', (SELECT id FROM budny.credit_cards WHERE code = 'KBANK_TITANIUM'), NULL,
     'KBank แคมเปญ MOREMENT & ดีลร้านอาหารพันธมิตรสำหรับผู้ถือบัตรกสิกรไทย',
     'INSTANT_DISCOUNT', 'CAMPAIGN_PROMO', '2026-01-01', NULL,
     (SELECT id FROM budny.reward_currencies WHERE code = 'THB_CASHBACK'),
     2.000, NULL, NULL, NULL, NULL,
     0, 'FULL_ONLY', 'THB_DOMESTIC',
     FALSE, FALSE, NULL, FALSE, FALSE, 'K PLUS', NULL, 8,
     'สิทธิ์ส่วนลดร้านอาหาร/บริการพาร์ทเนอร์ที่ไม่ต้องใช้ K Point (ใช้ควบคู่เงินคืน 1% หมวดร้านอาหารได้)', '{}'::jsonb),

    -- [P7] BBL M Luxe Foreign Spend up to 80k cashback
    ('BBL_M_LUXE_FX_PROMO_80K', (SELECT id FROM budny.credit_cards WHERE code = 'BBL_M_LUXE'), NULL,
     'M Luxe เที่ยวคุ้มทุกมุมโลก ยอดสกุล ตปท. คืนเงินรวมสูงสุด 80,000 บ.',
     'CASHBACK', 'CAMPAIGN_PROMO', '2026-10-01', '2027-01-31',
     (SELECT id FROM budny.reward_currencies WHERE code = 'THB_CASHBACK'),
     2.500, NULL, NULL, NULL, NULL,
     0, 'FULL_ONLY', 'NON_THB_FOREIGN',
     FALSE, FALSE, NULL, FALSE, TRUE, 'Bangkok Bank SMS / App', NULL, 25,
     'แคมเปญ 1 ต.ค. 2026 – 31 ม.ค. 2027 รับเครดิตเงินคืนยอดสกุลเงินต่างประเทศ (รวมช้อปออนไลน์ ตปท.) เสริมบน M Point x2', '{}'::jsonb),

    -- [P8] BBL M Luxe The Mall Group 4x M Point
    ('BBL_M_LUXE_THE_MALL_4X', (SELECT id FROM budny.credit_cards WHERE code = 'BBL_M_LUXE'), NULL,
     'M Luxe รับ M Point x4 ที่เครือเดอะมอลล์ กรุ๊ป & MOnline.com',
     'POINTS', 'PERMANENT_BASE', '2026-01-01', NULL,
     (SELECT id FROM budny.reward_currencies WHERE code = 'M_POINT'),
     NULL, 4.000, 25.00, NULL, NULL,
     0, 'ANY', 'THB_DOMESTIC',
     FALSE, FALSE, NULL, FALSE, FALSE, NULL, NULL, 18,
     'รับ M Point x4 (4 คะแนน/25 บ. ≈ 2.0%) สำหรับยอดในห้างฯ เครือเดอะมอลล์ และ MOnline.com (ใช้เป็นฐานเมื่อไม่ได้ลด 10%/5%)', '{}'::jsonb),

    -- [P9] BBL M Luxe M Point Redemption 12.5% / 25%
    ('BBL_M_LUXE_MPOINT_REDEEM', (SELECT id FROM budny.credit_cards WHERE code = 'BBL_M_LUXE'), NULL,
     'M Luxe แลก 800 M Point = 100 บ. (ลดเพิ่ม 12.5% / แลก 2 เท่าลด 25%)',
     'NON_SPEND_PERK', 'PERMANENT_PERK', '2026-01-01', NULL,
     (SELECT id FROM budny.reward_currencies WHERE code = 'M_POINT'),
     NULL, NULL, NULL, NULL, NULL,
     0, 'ANY', 'THB_DOMESTIC',
     FALSE, FALSE, NULL, FALSE, FALSE, NULL, NULL, 10,
     'อัตราแลก M Point 800 แต้ม = M Cash Coupon 100 บ. หรือแลกเท่ายอดซื้อลดเพิ่ม 12.5% (แลก 2 เท่าลด 25%)', '{}'::jsonb),

    -- [P10] Krungsri Pay Save Tier 2 Bonus 2,000
    ('KRUNGSRI_PAYSAVE_BONUS_2000', (SELECT id FROM budny.credit_cards WHERE code = 'KRUNGSRI_HOMEPRO'), NULL,
     'กรุงศรีเปย์เซฟ ต่อที่ 2: สะสม >= 2 หมวดครบ 50,000 บ./เดือน รับเพิ่มสูงสุด 2,000 บ.',
     'CASHBACK', 'CAMPAIGN_PROMO', '2026-11-01', '2027-02-28',
     (SELECT id FROM budny.reward_currencies WHERE code = 'THB_CASHBACK'),
     4.000, NULL, NULL, NULL, NULL,
     0, 'FULL_ONLY', 'THB_DOMESTIC',
     FALSE, FALSE, NULL, FALSE, TRUE, 'UCHOOSE', 'SAVE', 15,
     'โบนัสเพิ่มเติมเมื่อรวมยอด >= 2 หมวด (กินเซฟ/เติมเซฟ/เที่ยวเซฟ) ครบ 50,000 บ./เดือนขึ้นไป ถึง 28 ก.พ. 2027', '{}'::jsonb),

    -- [P11] Krungsri Pay Save DN Point Redemption
    ('KRUNGSRI_PAYSAVE_DINING_DN', (SELECT id FROM budny.credit_cards WHERE code = 'KRUNGSRI_HOMEPRO'), NULL,
     'กรุงศรีเปย์เซฟ แลก 1,000 พอยต์ = เงินคืน 100 บ. (10%) หมวดร้านอาหาร (โค้ด DN)',
     'CASHBACK', 'CAMPAIGN_PROMO', '2026-11-01', '2027-02-28',
     (SELECT id FROM budny.reward_currencies WHERE code = 'THB_CASHBACK'),
     10.000, NULL, NULL, NULL, NULL,
     1000, 'FULL_ONLY', 'THB_DOMESTIC',
     FALSE, FALSE, NULL, FALSE, TRUE, 'UCHOOSE', 'DN', 18,
     'ใช้ทุก 1,000 กรุงศรี พอยต์ แลกเครดิตเงินคืน 100 บ. ในหมวดร้านอาหารเปย์เซฟ ถึง 28 ก.พ. 2027', '{}'::jsonb),

    -- [P12] Home Service & Index EIL 0% 6m
    ('KRUNGSRI_HP_HOME_SERVICE', (SELECT id FROM budny.credit_cards WHERE code = 'KRUNGSRI_HOMEPRO'), NULL,
     'กรุงศรี โฮมโปร ส่วนลดบริการดูแลบ้าน Home Service',
     'NON_SPEND_PERK', 'PERMANENT_PERK', '2026-01-01', NULL,
     NULL, NULL, NULL, NULL, NULL, NULL,
     0, 'ANY', 'THB_DOMESTIC',
     FALSE, FALSE, NULL, FALSE, FALSE, NULL, NULL, 8,
     'ส่วนลดและสิทธิพิเศษบริการล้างแอร์/ซ่อมบำรุง/ติดตั้ง Home Service ที่โฮมโปร', '{}'::jsonb),

    ('KRUNGSRI_INDEX_EIL_0PCT_6M', (SELECT id FROM budny.credit_cards WHERE code = 'KRUNGSRI_HOMEPRO'), NULL,
     'กรุงศรี โฮมโปร ผ่อน Index Living Mall 0% 6 ด. + เงินคืน (โค้ด EIL)',
     'INSTALLMENT_0_PCT', 'CAMPAIGN_PROMO', '2026-01-01', NULL,
     (SELECT id FROM budny.reward_currencies WHERE code = 'THB_CASHBACK'),
     1.500, NULL, NULL, NULL, 6,
     5000, 'INSTALLMENT_ONLY', 'THB_DOMESTIC',
     FALSE, FALSE, NULL, FALSE, TRUE, 'UCHOOSE', 'EIL', 18,
     'แบ่งจ่าย 0% สูงสุด 6 เดือนที่ Index Living Mall พร้อมรับเครดิตเงินคืนตามตารางเมื่อลงทะเบียน EIL ใน UCHOOSE', '{}'::jsonb),

    -- [P13] KTC FOREVER FIRE
    ('KTC_FOREVER_FIRE', (SELECT id FROM budny.credit_cards WHERE code = 'KTC_CREDIT'), NULL,
     'KTC FOREVER FIRE: แลกคะแนนอัตราพิเศษ 300+ แบรนด์ (Everyday / Friday Fire)',
     'NON_SPEND_PERK', 'CAMPAIGN_PROMO', '2026-01-01', NULL,
     (SELECT id FROM budny.reward_currencies WHERE code = 'KTC_FOREVER'),
     NULL, NULL, NULL, NULL, NULL,
     0, 'FULL_ONLY', 'THB_DOMESTIC',
     FALSE, FALSE, NULL, FALSE, FALSE, 'KTC Mobile', NULL, 8,
     'แลกคะแนน KTC FOREVER อัตราพิเศษ (เช่น 1 คะแนน = 1 บาท หรือแลกรับส่วนลด/เงินคืน) กับพาร์ทเนอร์กว่า 300 แบรนด์ 10,000 สาขา', '{}'::jsonb),

    -- [P14] KTC Travel & Delivery Deals
    ('KTC_TRAVEL_DELIVERY_DEALS', (SELECT id FROM budny.credit_cards WHERE code = 'KTC_CREDIT'), NULL,
     'KTC ดีลท่องเที่ยว & เดลิเวอรี (Agoda / Trip.com / Traveloka / การบินไทย / LINE MAN)',
     'INSTANT_DISCOUNT', 'CAMPAIGN_PROMO', '2026-01-01', NULL,
     (SELECT id FROM budny.reward_currencies WHERE code = 'THB_CASHBACK'),
     5.000, NULL, NULL, NULL, NULL,
     0, 'FULL_ONLY', 'ANY',
     FALSE, FALSE, NULL, FALSE, FALSE, 'KTC Web / Mobile', NULL, 15,
     'โค้ดส่วนลดและสิทธิพิเศษร่วมกับแพลตฟอร์มท่องเที่ยว สายการบิน และเดลิเวอรีตลอดปี', '{}'::jsonb)
ON CONFLICT (rule_code) DO UPDATE SET
    title = EXCLUDED.title,
    rule_type = EXCLUDED.rule_type,
    rule_source = EXCLUDED.rule_source,
    effective_date = EXCLUDED.effective_date,
    expiry_date = EXCLUDED.expiry_date,
    reward_currency_id = EXCLUDED.reward_currency_id,
    rate_pct = EXCLUDED.rate_pct,
    points_per_unit = EXCLUDED.points_per_unit,
    spend_unit_thb = EXCLUDED.spend_unit_thb,
    fixed_reward_thb = EXCLUDED.fixed_reward_thb,
    installment_months = EXCLUDED.installment_months,
    min_spend_per_slip = EXCLUDED.min_spend_per_slip,
    payment_mode = EXCLUDED.payment_mode,
    currency_scope = EXCLUDED.currency_scope,
    day_of_week_mask = EXCLUDED.day_of_week_mask,
    requires_regular_price = EXCLUDED.requires_regular_price,
    requires_registration = EXCLUDED.requires_registration,
    registration_channel = EXCLUDED.registration_channel,
    registration_code = EXCLUDED.registration_code,
    priority_override = EXCLUDED.priority_override,
    notes = EXCLUDED.notes,
    extra_conditions = EXCLUDED.extra_conditions,
    updated_at = NOW();

-- 7. Rebuild scopes idempotently for all rules added/updated in 003
DELETE FROM budny.card_rule_scopes
WHERE rule_id IN (
  SELECT id FROM budny.card_rules WHERE rule_code IN (
    'KRUNGSRI_HDN_DINING', 'KRUNGSRI_MED1_HOSPITAL', 'KRUNGSRI_HHQ4_HOME', 'KRUNGSRI_INDEX_ONLINE_8PCT',
    'KRUNGSRI_HOME_IKEA_2026', 'KRUNGSRI_HOME_IKEA_2027', 'KRUNGSRI_INC2_INSURANCE', 'KRUNGSRI_HP_ONLINE_3PCT',
    'UOB_ONE_AIA_INSA', 'CARDX_ULTRA_HOME_FULL', 'CARDX_UP2ME_HOME_FULL', 'CARDX_ULTRA_HOME_INST',
    'CARDX_UP2ME_HOME_INST', 'CARDX_ULTRA_AUS4_INS', 'CARDX_UP2ME_AUS4_INS', 'KTC_IKEA_FTR',
    'KTC_IKEA_FTF', 'KTC_INS_FWD', 'BBL_M_LUXE_MAGICAL_FRI', 'BBL_M_LUXE_SAVE_SAFE',
    'BBL_M_LUXE_TRAVEL_INS', 'UOB_ONE_HAPPY_PAYDAY_DINING', 'UOB_ONE_AIRLINE_DEALS',
    'CARDX_UP2ME_OTA_DEALS', 'KBANK_TI_MOREMENT_PARTNERS', 'BBL_M_LUXE_FX_PROMO_80K',
    'BBL_M_LUXE_THE_MALL_4X', 'BBL_M_LUXE_MPOINT_REDEEM', 'KRUNGSRI_PAYSAVE_BONUS_2000',
    'KRUNGSRI_PAYSAVE_DINING_DN', 'KRUNGSRI_HP_HOME_SERVICE', 'KRUNGSRI_INDEX_EIL_0PCT_6M',
    'KTC_FOREVER_FIRE', 'KTC_TRAVEL_DELIVERY_DEALS'
  )
);

INSERT INTO budny.card_rule_scopes (rule_id, scope_polarity, category_id, merchant_id, payment_channel_id, mcc_code)
SELECT r.id, 'INCLUDE', NULL::INT, m.id, NULL::INT, NULL::VARCHAR(10)
FROM budny.card_rules r
CROSS JOIN budny.merchants m
WHERE (r.rule_code IN ('KRUNGSRI_HDN_DINING', 'UOB_ONE_HAPPY_PAYDAY_DINING', 'KBANK_TI_MOREMENT_PARTNERS', 'KRUNGSRI_PAYSAVE_DINING_DN') AND m.code = 'GENERAL_RESTAURANT')
   OR (r.rule_code = 'KRUNGSRI_MED1_HOSPITAL' AND m.code = 'HOSPITAL_CLINIC')
   OR (r.rule_code IN ('KRUNGSRI_HHQ4_HOME', 'CARDX_ULTRA_HOME_FULL', 'CARDX_UP2ME_HOME_FULL', 'CARDX_ULTRA_HOME_INST', 'CARDX_UP2ME_HOME_INST') AND m.code IN ('IKEA', 'INDEX_LIVING_MALL'))
   OR (r.rule_code IN ('KRUNGSRI_INDEX_ONLINE_8PCT', 'KRUNGSRI_INDEX_EIL_0PCT_6M') AND m.code = 'INDEX_LIVING_MALL')
   OR (r.rule_code IN ('KRUNGSRI_HOME_IKEA_2026', 'KRUNGSRI_HOME_IKEA_2027', 'KTC_IKEA_FTR', 'KTC_IKEA_FTF') AND m.code = 'IKEA')
   OR (r.rule_code IN ('KRUNGSRI_INC2_INSURANCE', 'UOB_ONE_AIA_INSA', 'CARDX_ULTRA_AUS4_INS', 'CARDX_UP2ME_AUS4_INS', 'KTC_INS_FWD', 'BBL_M_LUXE_SAVE_SAFE') AND m.code = 'GENERAL_INSURANCE')
   OR (r.rule_code IN ('KRUNGSRI_HP_ONLINE_3PCT', 'KRUNGSRI_HP_HOME_SERVICE') AND m.code = 'HOMEPRO')
   OR (r.rule_code = 'BBL_M_LUXE_MAGICAL_FRI' AND m.code = 'THE_MALL_DEPT')
   OR (r.rule_code = 'BBL_M_LUXE_TRAVEL_INS' AND m.code IN ('AIRLINES_PAYSAVE', 'AIRLINES_GENERAL'))
   OR (r.rule_code = 'UOB_ONE_AIRLINE_DEALS' AND m.code = 'AIRLINES_GENERAL')
   OR (r.rule_code = 'CARDX_UP2ME_OTA_DEALS' AND m.code = 'TRAVEL_OTA_THB')
   OR (r.rule_code = 'BBL_M_LUXE_FX_PROMO_80K' AND m.code = 'FOREIGN_NON_THB')
   OR (r.rule_code IN ('BBL_M_LUXE_THE_MALL_4X', 'BBL_M_LUXE_MPOINT_REDEEM') AND m.code IN ('THE_MALL_DEPT', 'GOURMET_MARKET', 'POWER_MALL'))
   OR (r.rule_code = 'KRUNGSRI_PAYSAVE_BONUS_2000' AND m.code IN ('GENERAL_RESTAURANT', 'PTT', 'TRAVEL_OTA_THB'))
   OR (r.rule_code = 'KTC_FOREVER_FIRE' AND m.code = 'GENERAL_DOMESTIC')
   OR (r.rule_code = 'KTC_TRAVEL_DELIVERY_DEALS' AND m.code IN ('TRAVEL_OTA_THB', 'AIRLINES_GENERAL', 'GRABFOOD'));
