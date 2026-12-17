-- ============================================================================
-- 001_seed_verified.sql
-- Idempotent seed script containing ONLY verified catalog, RealTest user,
-- and verified card rules/caps/scopes for budny_db (schema: budny).
-- Unverified / conflicting items are intentionally excluded for manual review.
-- ============================================================================

SET search_path TO budny, public;

-- 1. Reward Currencies
INSERT INTO budny.reward_currencies (code, name, default_thb_value, points_expiry_years)
VALUES
    ('THB_CASHBACK', 'เครดิตเงินคืน / ส่วนลดเงินบาท', 1.0000, NULL),
    ('POINTX', 'POINTX (CardX)', 0.1000, NULL),
    ('M_POINT', 'M Point (The Mall / BBL)', 0.1250, 3),
    ('KTC_FOREVER', 'KTC FOREVER', 0.1000, NULL),
    ('KRUNGSRI_POINT', 'Krungsri Point', 0.1000, NULL),
    ('BLUE_POINT', 'Blue+ Point', 0.2000, NULL)
ON CONFLICT (code) DO UPDATE SET
    name = EXCLUDED.name,
    default_thb_value = EXCLUDED.default_thb_value,
    points_expiry_years = EXCLUDED.points_expiry_years;

-- 2. Credit Cards (7 Cards)
INSERT INTO budny.credit_cards (
    code, issuer_bank, card_name, network, primary_currency_id,
    annual_fee_thb, waiver_spend_target, waiver_tx_target,
    fx_fee_pct, dcc_fee_pct, supports_selectable_cat, image_url, is_active
)
VALUES
    ('UOB_ONE', 'UOB', 'UOB One', 'VISA',
     (SELECT id FROM budny.reward_currencies WHERE code = 'THB_CASHBACK'),
     2000.00, 60000.00, NULL, 2.50, 1.00, FALSE,
     'https://www.uob.co.th/assets/web-resources/images/personal/cards/index/product-category/credit-cards/uob-one-card.jpg', TRUE),
    ('CARDX_ULTRA', 'CardX', 'CardX ULTRA', 'VISA',
     (SELECT id FROM budny.reward_currencies WHERE code = 'POINTX'),
     5000.00, 100000.00, NULL, 2.50, 1.00, FALSE,
     'https://cdx-prod-ssc-frontend.cardx.co.th/new_ultra_item_image_1863x1174px_3fb8ef693f.png', TRUE),
    ('CARDX_UP2ME', 'CardX', 'CardX UP2ME', 'MASTERCARD',
     (SELECT id FROM budny.reward_currencies WHERE code = 'POINTX'),
     0.00, NULL, NULL, 2.50, 1.00, TRUE,
     'https://www.checkraka.com/uploaded/logo/24/2424ccbac371be4b225eb449cbcc2a7a.webp', TRUE),
    ('KBANK_TITANIUM', 'KBank', 'KBank Titanium Mastercard', 'MASTERCARD',
     (SELECT id FROM budny.reward_currencies WHERE code = 'THB_CASHBACK'),
     1600.00, 20000.00, 12, 2.50, 1.00, FALSE,
     'https://www.checkraka.com/uploaded/logo/25/25dec72c172e1ec5c3edb861a172eb28.webp', TRUE),
    ('BBL_M_LUXE', 'Bangkok Bank', 'Bangkok Bank M Luxe Visa Signature', 'VISA',
     (SELECT id FROM budny.reward_currencies WHERE code = 'M_POINT'),
     4000.00, 400000.00, NULL, 2.50, 1.00, FALSE,
     'https://www.checkraka.com/uploaded/logo/a3/a336aca9fd7961384ec2722b054f8672.webp', TRUE),
    ('KRUNGSRI_HOMEPRO', 'Krungsri', 'Krungsri HomePro Visa Platinum', 'VISA',
     (SELECT id FROM budny.reward_currencies WHERE code = 'KRUNGSRI_POINT'),
     802.50, NULL, 1, 2.50, 1.00, FALSE,
     'https://www.krungsricard.com/getattachment/08a2deb5-1ea1-4b92-90bb-fc363f11af29/Homepro-Visa-Platinum-(2).png?lang=th-TH&ext=.png', TRUE),
    ('KTC_CREDIT', 'KTC', 'KTC (Visa / Mastercard / UnionPay)', 'MULTI',
     (SELECT id FROM budny.reward_currencies WHERE code = 'KTC_FOREVER'),
     0.00, NULL, NULL, 2.50, 1.00, FALSE,
     'https://www.ktc.co.th/upload/pub/media/sites/creditcard/img/new-cards/KTC-VISA-PLATINUM-newdesign.webp', TRUE)
ON CONFLICT (code) DO UPDATE SET
    issuer_bank = EXCLUDED.issuer_bank,
    card_name = EXCLUDED.card_name,
    network = EXCLUDED.network,
    primary_currency_id = EXCLUDED.primary_currency_id,
    annual_fee_thb = EXCLUDED.annual_fee_thb,
    waiver_spend_target = EXCLUDED.waiver_spend_target,
    waiver_tx_target = EXCLUDED.waiver_tx_target,
    fx_fee_pct = EXCLUDED.fx_fee_pct,
    dcc_fee_pct = EXCLUDED.dcc_fee_pct,
    supports_selectable_cat = EXCLUDED.supports_selectable_cat,
    image_url = EXCLUDED.image_url,
    is_active = EXCLUDED.is_active;

-- 3. Categories (Main & UP2ME Selectable Categories)
INSERT INTO budny.categories (code, name, emoji, sort_order, mcc_codes)
VALUES
    ('COMMUTE', 'เดินทาง & เติมน้ำมัน', '🚇', 1, ARRAY['4111', '4112', '4121', '4131', '4784', '5541', '5542', '7512']),
    ('SHOPPING', 'ช้อปปิ้ง & บ้าน', '🛍️', 2, ARRAY['5311', '5411', '5200', '5712', '5912', '5651', '5262']),
    ('DINING', 'ร้านอาหาร & คาเฟ่', '🍽️', 3, ARRAY['5812', '5814', '5462']),
    ('ENTERTAINMENT', 'บันเทิง & ไลฟ์สไตล์', '🎬', 4, ARRAY['7832', '7996', '7999', '4899', '5816']),
    ('IT_CLOUD', 'ไอที & ซอฟต์แวร์', '💻', 5, ARRAY['5732', '5734', '7372']),
    ('TRAVEL_HEALTH', 'ท่องเที่ยว & สุขภาพ', '✈️', 6, ARRAY['4511', '7011', '4722', '8062', '8011', '5912', '7298']),
    ('FOREIGN_FX', 'สกุลเงินต่างประเทศ', '🌍', 7, NULL),
    ('UTILITY_TELCO', 'บิล & โทรคมนาคม', '📱', 8, ARRAY['4814', '4900']),
    ('INSURANCE', 'ประกันชีวิต & สุขภาพ', '🛡️', 9, ARRAY['6300']),
    ('GENERAL', 'ใช้จ่ายทั่วไป', '💳', 10, NULL),
    ('UP2ME_TRAVEL', 'UP2ME: ท่องเที่ยว', '🧳', 11, ARRAY['4511', '7011', '4722', '7512']),
    ('UP2ME_HEALTH', 'UP2ME: สุขภาพและความงาม', '💊', 12, ARRAY['8062', '8011', '5912', '5977', '7298']),
    ('UP2ME_ENT_IT', 'UP2ME: บันเทิงและอิเล็กทรอนิกส์', '🎮', 13, ARRAY['5732', '5734', '7832', '7999']),
    ('UP2ME_SHOPPING', 'UP2ME: ช้อปปิ้ง', '🛒', 14, ARRAY['5411', '5651', '5311'])
ON CONFLICT (code) DO UPDATE SET
    name = EXCLUDED.name,
    emoji = EXCLUDED.emoji,
    sort_order = EXCLUDED.sort_order,
    mcc_codes = EXCLUDED.mcc_codes;

-- 4. Payment Channels
INSERT INTO budny.payment_channels (code, name, is_ewallet)
VALUES
    ('DIRECT_CARD', 'รูด/แตะบัตรโดยตรง (EMV/EDC)', FALSE),
    ('ONLINE_WEB_APP', 'ชำระผ่านเว็บ/แอปโดยตรง', FALSE),
    ('LINE_PAY', 'LINE Pay (ผูกบัตร)', TRUE),
    ('RABBIT_REWARDS', 'Rabbit Rewards App', TRUE),
    ('TRUEMONEY_DIRECT', 'TrueMoney (ตัดบัตรตรง)', TRUE),
    ('EWALLET_TOPUP', 'เติมเงินเข้า e-Wallet (MCC 6540)', TRUE),
    ('RECURRING_AUTO', 'หักบัญชีบัตรอัตโนมัติรายเดือน (Recurring)', FALSE),
    ('APP_SELF_INSTALLMENT', 'กดแบ่งจ่ายในแอปธนาคาร (Dee Jung)', FALSE)
ON CONFLICT (code) DO UPDATE SET
    name = EXCLUDED.name,
    is_ewallet = EXCLUDED.is_ewallet;

-- 5. Merchants
INSERT INTO budny.merchants (category_id, code, name, subtitle, parent_group, is_foreign_registered, default_currency, mcc_code, sort_order)
VALUES
    ((SELECT id FROM budny.categories WHERE code = 'COMMUTE'), 'PTT', 'PTT Station', 'สถานีบริการน้ำมัน ปตท.', 'GAS', FALSE, 'THB', '5541', 1),
    ((SELECT id FROM budny.categories WHERE code = 'COMMUTE'), 'BANGCHAK', 'Bangchak', 'สถานีบริการน้ำมันบางจาก', 'GAS', FALSE, 'THB', '5541', 2),
    ((SELECT id FROM budny.categories WHERE code = 'COMMUTE'), 'MRT_EMV', 'MRT (EMV)', 'สายสีน้ำเงิน / สายสีม่วง', 'TRANSIT', FALSE, 'THB', '4111', 3),
    ((SELECT id FROM budny.categories WHERE code = 'COMMUTE'), 'BTS', 'BTS Skytrain', 'LINE Pay / Rabbit Rewards', 'TRANSIT', FALSE, 'THB', '4111', 4),
    ((SELECT id FROM budny.categories WHERE code = 'COMMUTE'), 'GRAB', 'Grab', 'GrabCar / GrabBike / GrabMart', 'GRAB', FALSE, 'THB', '4121', 5),
    ((SELECT id FROM budny.categories WHERE code = 'COMMUTE'), 'TRUE_LEASING', 'True Leasing', 'บริการรถเช่าขับเอง/พร้อมคนขับ', 'CAR_RENTAL', FALSE, 'THB', '7512', 6),

    ((SELECT id FROM budny.categories WHERE code = 'SHOPPING'), 'SEVEN_ELEVEN', '7-Eleven', 'หน้าร้าน & ALL ONLINE', 'CVS', FALSE, 'THB', '5411', 10),
    ((SELECT id FROM budny.categories WHERE code = 'SHOPPING'), 'WATSONS', 'Watsons', 'หน้าร้าน & Watsons Online', 'HEALTH_RETAIL', FALSE, 'THB', '5912', 11),
    ((SELECT id FROM budny.categories WHERE code = 'SHOPPING'), 'HOMEPRO', 'HomePro', 'หน้าร้าน & HomePro Online', 'HOME_IMPROVEMENT', FALSE, 'THB', '5200', 12),
    ((SELECT id FROM budny.categories WHERE code = 'SHOPPING'), 'IKEA', 'IKEA', 'อิเกีย & ร้านแต่งบ้าน', 'FURNITURE', FALSE, 'THB', '5712', 13),
    ((SELECT id FROM budny.categories WHERE code = 'SHOPPING'), 'THE_MALL_DEPT', 'The Mall Department Store', 'เดอะมอลล์ / Emporium / EmQuartier / Emsphere / Paragon', 'THE_MALL', FALSE, 'THB', '5311', 14),
    ((SELECT id FROM budny.categories WHERE code = 'SHOPPING'), 'GOURMET_MARKET', 'Gourmet Market / Home Fresh Mart', 'ซูเปอร์มาร์เก็ตเครือเดอะมอลล์', 'THE_MALL', FALSE, 'THB', '5411', 15),
    ((SELECT id FROM budny.categories WHERE code = 'SHOPPING'), 'POWER_MALL', 'Power Mall', 'เครื่องใช้ไฟฟ้าเครือเดอะมอลล์', 'THE_MALL', FALSE, 'THB', '5732', 16),
    ((SELECT id FROM budny.categories WHERE code = 'SHOPPING'), 'SHOPEE_LAZADA_TIKTOK', 'Online Shopping', 'Shopee / Lazada / TikTok Shop', 'ECOMMERCE', FALSE, 'THB', '5262', 17),
    ((SELECT id FROM budny.categories WHERE code = 'SHOPPING'), 'OTHER_DEPT_STORE', 'Department Store (ทั่วไป)', 'ห้างสรรพสินค้านอกเครือเดอะมอลล์', 'DEPT_STORE', FALSE, 'THB', '5311', 18),
    ((SELECT id FROM budny.categories WHERE code = 'SHOPPING'), 'OTHER_SUPERMARKET', 'Supermarket (ทั่วไป)', 'Tops / Villa / Lotus''s / Big C', 'SUPERMARKET', FALSE, 'THB', '5411', 19),
    ((SELECT id FROM budny.categories WHERE code = 'SHOPPING'), 'MAKRO', 'Makro / Makro PRO', 'แม็คโครทุกสาขาและออนไลน์', 'WHOLESALE', FALSE, 'THB', '5199', 20),

    ((SELECT id FROM budny.categories WHERE code = 'DINING'), 'CAFE_AMAZON', 'Café Amazon', 'คาเฟ่อเมซอน', 'CAFE', FALSE, 'THB', '5814', 30),
    ((SELECT id FROM budny.categories WHERE code = 'DINING'), 'GRABFOOD', 'GrabFood', 'สั่งอาหารผ่านแอป Grab', 'FOOD_DELIVERY', FALSE, 'THB', '5812', 31),
    ((SELECT id FROM budny.categories WHERE code = 'DINING'), 'HOLIDAY_INN_BKK', 'Holiday Inn Bangkok', 'ห้องอาหาร Ginger / Connexion', 'HOTEL_DINING', FALSE, 'THB', '5812', 32),
    ((SELECT id FROM budny.categories WHERE code = 'DINING'), 'GENERAL_RESTAURANT', 'ร้านอาหารและคาเฟ่ทั่วไป', 'ร้านอาหาร / เบเกอรี / ฟาสต์ฟู้ด', 'DINING', FALSE, 'THB', '5812', 33),

    ((SELECT id FROM budny.categories WHERE code = 'ENTERTAINMENT'), 'YOUTUBE_PREMIUM', 'YouTube Premium', 'บริการสมาชิก YouTube', 'STREAMING', TRUE, 'THB', '4899', 40),
    ((SELECT id FROM budny.categories WHERE code = 'ENTERTAINMENT'), 'STREAMING_APPS', 'Streaming & Subscription', 'Netflix / Spotify / Disney+', 'STREAMING', TRUE, 'THB', '4899', 41),
    ((SELECT id FROM budny.categories WHERE code = 'ENTERTAINMENT'), 'FANTASIA_LAGOON', 'Fantasia Lagoon', 'สวนน้ำเดอะมอลล์ งามวงศ์วาน / โคราช', 'WATER_PARK', FALSE, 'THB', '7996', 42),
    ((SELECT id FROM budny.categories WHERE code = 'ENTERTAINMENT'), 'SF_CINEMA', 'SF Cinema', 'โรงภาพยนตร์เครือ SF (ยกเว้น Emprive'')', 'CINEMA', FALSE, 'THB', '7832', 43),
    ((SELECT id FROM budny.categories WHERE code = 'ENTERTAINMENT'), 'MAJOR_GAMING', 'Major Cineplex & Gaming', 'โรงภาพยนตร์อื่นๆ & เติมเกม', 'CINEMA', FALSE, 'THB', '7832', 44),

    ((SELECT id FROM budny.categories WHERE code = 'IT_CLOUD'), 'GOOGLE_AI_PRO', 'AI & แอปรายเดือน (App Store / Google Play)', 'Gemini / ChatGPT / iCloud+ / Google One (THB ตปท. • เว็บตรง/EEA อาจไม่ได้ x5)', 'CLOUD_AI', TRUE, 'THB', '7372', 50),
    ((SELECT id FROM budny.categories WHERE code = 'IT_CLOUD'), 'GOOGLE_CLOUD', 'Cloud / Hosting & ซอฟต์แวร์เว็บตรง', 'Google Cloud / AWS / Adobe / Microsoft 365 / Vercel (THB ตปท. • ถ้าตัด USD ดูหมวด Non-THB)', 'CLOUD_AI', TRUE, 'THB', '7372', 51),

    ((SELECT id FROM budny.categories WHERE code = 'TRAVEL_HEALTH'), 'SONO_HOTELS', 'SONO Hotels & Resorts Asia', 'จองตรง sonohotelsresortsasia.com', 'HOTEL', FALSE, 'THB', '7011', 60),
    ((SELECT id FROM budny.categories WHERE code = 'TRAVEL_HEALTH'), 'AIRLINES_PAYSAVE', 'สายการบินที่ร่วมเปย์เซฟ', 'AirAsia / Lion Air / Nok Air / Bangkok Airways / Thai Vietjet', 'AIRLINE', FALSE, 'THB', '4511', 61),
    ((SELECT id FROM budny.categories WHERE code = 'TRAVEL_HEALTH'), 'AIRLINES_GENERAL', 'สายการบินทั่วไป & ขนส่ง', 'สายการบินอื่นๆ / รถไฟ / รถบัส', 'AIRLINE', FALSE, 'THB', '4511', 62),
    ((SELECT id FROM budny.categories WHERE code = 'TRAVEL_HEALTH'), 'TRAVEL_OTA_THB', 'Trip.com / Traveloka / Gother', 'โรงแรมในไทย & แอปจองสกุลบาท', 'OTA', TRUE, 'THB', '4722', 63),

    ((SELECT id FROM budny.categories WHERE code = 'FOREIGN_FX'), 'FOREIGN_NON_THB', 'ยอดสกุลเงินต่างประเทศ (Non-THB)', 'รูดหน้าร้าน ตปท. / เว็บสกุลเงิน ตปท.', 'FX', TRUE, 'USD', NULL, 70),
    ((SELECT id FROM budny.categories WHERE code = 'UTILITY_TELCO'), 'AIS_TELECOM', 'AIS / AIS Fibre', 'myAIS App / หักบัตรรายเดือนอัตโนมัติ', 'TELCO', FALSE, 'THB', '4814', 80),
    ((SELECT id FROM budny.categories WHERE code = 'UTILITY_TELCO'), 'TRUE_TELECOM', 'TrueMove H / TrueOnline', 'True iService / หักบัตรรายเดือนอัตโนมัติ', 'TELCO', FALSE, 'THB', '4814', 81),
    ((SELECT id FROM budny.categories WHERE code = 'INSURANCE'), 'GENERAL_INSURANCE', 'เบี้ยประกันชีวิต/สุขภาพ/รถยนต์', 'ไม่รวม Unit Linked', 'INSURANCE', FALSE, 'THB', '6300', 90),
    ((SELECT id FROM budny.categories WHERE code = 'GENERAL'), 'GENERAL_DOMESTIC', 'ยอดใช้จ่ายทั่วไปในประเทศ', 'ร้านค้าสกุลเงินบาททั่วไป', 'GENERAL', FALSE, 'THB', NULL, 100)
ON CONFLICT (code) DO UPDATE SET
    category_id = EXCLUDED.category_id,
    name = EXCLUDED.name,
    subtitle = EXCLUDED.subtitle,
    parent_group = EXCLUDED.parent_group,
    is_foreign_registered = EXCLUDED.is_foreign_registered,
    default_currency = EXCLUDED.default_currency,
    mcc_code = EXCLUDED.mcc_code,
    sort_order = EXCLUDED.sort_order;

-- 6. Interim Single User: ผู้ใช้ทดสอบ ONLY
INSERT INTO budny.users (
    username, email, email_verified_at, display_name, account_status, auth_provider, ui_preferences
)
VALUES (
    'ผู้ใช้ทดสอบ',
    'realtest@budny.local',
    NOW(),
    'ผู้ใช้ทดสอบ',
    'ACTIVE',
    'INTERIM_BYPASS',
    '{"use_web_images": true, "category_order": [], "merchant_order": {}, "simulate_birthday_month": false}'::jsonb
)
ON CONFLICT (username) DO UPDATE SET
    display_name = EXCLUDED.display_name,
    account_status = EXCLUDED.account_status,
    auth_provider = EXCLUDED.auth_provider;

-- 7. Default Strategy for RealTest
INSERT INTO budny.user_strategies (
    user_id, name, is_active, strategy_mode,
    instant_discount_weight, cashback_weight, points_weight, coupon_weight, waiver_boost_pct,
    only_carried_cards_in_store, ignore_unregistered_promos
)
VALUES (
    (SELECT id FROM budny.users WHERE username = 'ผู้ใช้ทดสอบ'),
    'ค่าเริ่มต้น (สมดุลตามมูลค่าจริง)',
    TRUE,
    'BALANCED_EFFECTIVE_VALUE',
    1.15, 1.10, 1.00, 0.90, 0.25,
    FALSE, FALSE
)
ON CONFLICT (user_id, name) DO UPDATE SET
    is_active = EXCLUDED.is_active,
    strategy_mode = EXCLUDED.strategy_mode;

-- 8. Currency Valuations for RealTest
INSERT INTO budny.user_currency_valuations (user_id, currency_id, valuation_mode, thb_per_unit)
SELECT
    u.id,
    rc.id,
    'NORMAL',
    rc.default_thb_value
FROM budny.users u
CROSS JOIN budny.reward_currencies rc
WHERE u.username = 'ผู้ใช้ทดสอบ'
ON CONFLICT (user_id, currency_id) DO NOTHING;

-- 9. Link all 7 Cards to RealTest (owned & carried by default, UP2ME default Travel)
INSERT INTO budny.user_cards (
    user_id, card_id, is_owned, is_carried, selected_category_id, sort_order
)
SELECT
    (SELECT id FROM budny.users WHERE username = 'ผู้ใช้ทดสอบ'),
    cc.id,
    TRUE,
    TRUE,
    CASE WHEN cc.supports_selectable_cat
         THEN (SELECT id FROM budny.categories WHERE code = 'UP2ME_TRAVEL')
         ELSE NULL
    END,
    CASE cc.code
        WHEN 'UOB_ONE' THEN 1
        WHEN 'CARDX_ULTRA' THEN 2
        WHEN 'CARDX_UP2ME' THEN 3
        WHEN 'KBANK_TITANIUM' THEN 4
        WHEN 'BBL_M_LUXE' THEN 5
        WHEN 'KRUNGSRI_HOMEPRO' THEN 6
        WHEN 'KTC_CREDIT' THEN 7
        ELSE 99
    END
FROM budny.credit_cards cc
ON CONFLICT (user_id, card_id) DO NOTHING;

-- 10. Cap Groups (Verified)
INSERT INTO budny.card_cap_groups (card_id, code, name, cap_basis, cap_value, reset_period, effective_date, expiry_date)
VALUES
    ((SELECT id FROM budny.credit_cards WHERE code = 'UOB_ONE'), 'UOB_ONE_SPECIAL_500', 'UOB One หมวดพิเศษ (BTS/MRT/Amazon/7-11/Grab/Watsons)', 'REWARD_AMOUNT', 500.00, 'MONTHLY', '2026-01-01', NULL),
    ((SELECT id FROM budny.credit_cards WHERE code = 'UOB_ONE'), 'UOB_ONE_BASE_2000', 'UOB One ยอดใช้จ่ายทั่วไป 1%', 'REWARD_AMOUNT', 2000.00, 'BILLING_CYCLE', '2026-01-01', NULL),
    ((SELECT id FROM budny.credit_cards WHERE code = 'CARDX_ULTRA'), 'CARDX_ULTRA_X5_30K', 'CardX ULTRA คะแนนพิเศษ x5', 'SPEND_AMOUNT', 30000.00, 'BILLING_CYCLE', '2026-01-01', '2027-12-31'),
    ((SELECT id FROM budny.credit_cards WHERE code = 'CARDX_ULTRA'), 'CARDX_ULTRA_ECOUPON_1', 'CardX ULTRA แลก 100 POINTX = 100 บ.', 'USAGE_COUNT', 1.00, 'MONTHLY', '2026-12-01', '2027-05-31'),
    ((SELECT id FROM budny.credit_cards WHERE code = 'CARDX_UP2ME'), 'CARDX_UP2ME_BDAY_10K', 'CardX UP2ME โบนัสเดือนเกิด x5', 'SPEND_AMOUNT', 10000.00, 'YEARLY', '2026-01-01', NULL),
    ((SELECT id FROM budny.credit_cards WHERE code = 'KBANK_TITANIUM'), 'KBANK_TI_GAS_500', 'KBank Titanium กลุ่มปั๊มน้ำมัน 1%', 'REWARD_AMOUNT', 500.00, 'BILLING_CYCLE', '2026-01-01', NULL),
    ((SELECT id FROM budny.credit_cards WHERE code = 'KBANK_TITANIUM'), 'KBANK_TI_SUPER_500', 'KBank Titanium กลุ่มซูเปอร์มาร์เก็ต 1%', 'REWARD_AMOUNT', 500.00, 'BILLING_CYCLE', '2026-01-01', NULL),
    ((SELECT id FROM budny.credit_cards WHERE code = 'KBANK_TITANIUM'), 'KBANK_TI_DINING_500', 'KBank Titanium กลุ่มร้านอาหาร 1%', 'REWARD_AMOUNT', 500.00, 'BILLING_CYCLE', '2026-01-01', NULL),
    ((SELECT id FROM budny.credit_cards WHERE code = 'KBANK_TITANIUM'), 'KBANK_TI_GEN_500', 'KBank Titanium หมวดทั่วไป 0.25%', 'REWARD_AMOUNT', 500.00, 'BILLING_CYCLE', '2026-01-01', NULL),
    ((SELECT id FROM budny.credit_cards WHERE code = 'KRUNGSRI_HOMEPRO'), 'KRUNGSRI_PAYSAVE_PTT_100', 'กรุงศรีเปย์เซฟ ปตท. 5%', 'REWARD_AMOUNT', 100.00, 'MONTHLY', '2026-11-01', '2027-02-28'),
    ((SELECT id FROM budny.credit_cards WHERE code = 'KRUNGSRI_HOMEPRO'), 'KRUNGSRI_PAYSAVE_DINING_300', 'กรุงศรีเปย์เซฟ ร้านอาหาร 10%', 'REWARD_AMOUNT', 300.00, 'MONTHLY', '2026-11-01', '2027-02-28')
ON CONFLICT (card_id, code, effective_date) DO UPDATE SET
    name = EXCLUDED.name,
    cap_basis = EXCLUDED.cap_basis,
    cap_value = EXCLUDED.cap_value,
    reset_period = EXCLUDED.reset_period,
    expiry_date = EXCLUDED.expiry_date;

-- 11. Verified Card Rules
INSERT INTO budny.card_rules (
    rule_code, card_id, cap_group_id, title, rule_type, rule_source,
    effective_date, expiry_date, reward_currency_id,
    rate_pct, points_per_unit, spend_unit_thb, fixed_reward_thb, installment_months,
    min_spend_per_slip, payment_mode, currency_scope,
    requires_birthday_month, requires_selected_cat, requires_regular_price,
    requires_registration, registration_channel, registration_code,
    priority_override, notes
)
VALUES
    -- UOB ONE (Verified on uob.co.th)
    ('UOB_ONE_SPECIAL_2026_10',
     (SELECT id FROM budny.credit_cards WHERE code = 'UOB_ONE'),
     (SELECT id FROM budny.card_cap_groups WHERE code = 'UOB_ONE_SPECIAL_500'),
     'UOB One คืนเงิน 10% (MRT / BTS / Café Amazon ถึง 31 ธ.ค. 2026)',
     'CASHBACK', 'PERMANENT_BASE', '2026-01-01', '2026-12-31',
     (SELECT id FROM budny.reward_currencies WHERE code = 'THB_CASHBACK'),
     10.000, NULL, NULL, NULL, NULL,
     0, 'FULL_ONLY', 'THB_DOMESTIC',
     FALSE, FALSE, FALSE, FALSE, NULL, NULL, 20,
     'เพดานหมวดพิเศษรวม 500 บ./เดือน; MRT เฉพาะแตะบัตร EMV สายสีน้ำเงิน/ม่วง (ไม่รวม ARL); ปรับเป็น 3% เริ่ม 1 ม.ค. 2027'),

    ('UOB_ONE_SPECIAL_2027_3',
     (SELECT id FROM budny.credit_cards WHERE code = 'UOB_ONE'),
     (SELECT id FROM budny.card_cap_groups WHERE code = 'UOB_ONE_SPECIAL_500'),
     'UOB One คืนเงิน 3% (MRT / BTS / Café Amazon เริ่ม 1 ม.ค. 2027)',
     'CASHBACK', 'PERMANENT_BASE', '2027-01-01', NULL,
     (SELECT id FROM budny.reward_currencies WHERE code = 'THB_CASHBACK'),
     3.000, NULL, NULL, NULL, NULL,
     0, 'FULL_ONLY', 'THB_DOMESTIC',
     FALSE, FALSE, FALSE, FALSE, NULL, NULL, 20,
     'อัตราใหม่ตั้งแต่ 1 ม.ค. 2027 ตามประกาศ UOB; เพดานหมวดพิเศษรวม 500 บ./เดือน'),

    ('UOB_ONE_SPECIAL_2026_5',
     (SELECT id FROM budny.credit_cards WHERE code = 'UOB_ONE'),
     (SELECT id FROM budny.card_cap_groups WHERE code = 'UOB_ONE_SPECIAL_500'),
     'UOB One คืนเงิน 5% (7-Eleven / Grab / Watsons ถึง 31 ธ.ค. 2026)',
     'CASHBACK', 'PERMANENT_BASE', '2026-01-01', '2026-12-31',
     (SELECT id FROM budny.reward_currencies WHERE code = 'THB_CASHBACK'),
     5.000, NULL, NULL, NULL, NULL,
     0, 'FULL_ONLY', 'THB_DOMESTIC',
     FALSE, FALSE, FALSE, FALSE, NULL, NULL, 15,
     'จ่ายตรงผ่านบัตร/แอปโดยตรง (ไม่ผ่าน TrueMoney/GrabPay Wallet); ปรับเป็น 2% เริ่ม 1 ม.ค. 2027'),

    ('UOB_ONE_SPECIAL_2027_2',
     (SELECT id FROM budny.credit_cards WHERE code = 'UOB_ONE'),
     (SELECT id FROM budny.card_cap_groups WHERE code = 'UOB_ONE_SPECIAL_500'),
     'UOB One คืนเงิน 2% (7-Eleven / Grab / Watsons เริ่ม 1 ม.ค. 2027)',
     'CASHBACK', 'PERMANENT_BASE', '2027-01-01', NULL,
     (SELECT id FROM budny.reward_currencies WHERE code = 'THB_CASHBACK'),
     2.000, NULL, NULL, NULL, NULL,
     0, 'FULL_ONLY', 'THB_DOMESTIC',
     FALSE, FALSE, FALSE, FALSE, NULL, NULL, 15,
     'อัตราใหม่ตั้งแต่ 1 ม.ค. 2027; เพดานหมวดพิเศษรวม 500 บ./เดือน; ห้ามจ่ายผ่าน TrueMoney Wallet'),

    ('UOB_ONE_BASE_1PCT',
     (SELECT id FROM budny.credit_cards WHERE code = 'UOB_ONE'),
     (SELECT id FROM budny.card_cap_groups WHERE code = 'UOB_ONE_BASE_2000'),
     'UOB One คืนเงิน 1% ยอดใช้จ่ายทั่วไปในประเทศ',
     'CASHBACK', 'PERMANENT_BASE', '2026-01-01', NULL,
     (SELECT id FROM budny.reward_currencies WHERE code = 'THB_CASHBACK'),
     1.000, NULL, NULL, NULL, NULL,
     0, 'FULL_ONLY', 'THB_DOMESTIC',
     FALSE, FALSE, FALSE, FALSE, NULL, NULL, 0,
     'เพดาน 2,000 บ./รอบบัญชี; ยกเว้นปั๊มน้ำมัน, Makro (MCC 5199), น้ำ-ไฟ (MCC 4900), e-Wallet (MCC 6540)'),

    ('UOB_ONE_EXCL_BASE',
     (SELECT id FROM budny.credit_cards WHERE code = 'UOB_ONE'),
     NULL,
     'UOB One ยกเว้นเงินคืน 0% (Makro / เติม e-Wallet / ยอดผ่อน / ยอดบาท ตปท.)',
     'EXCLUSION', 'PERMANENT_BASE', '2026-01-01', NULL,
     (SELECT id FROM budny.reward_currencies WHERE code = 'THB_CASHBACK'),
     0.000, NULL, NULL, NULL, NULL,
     0, 'ANY', 'ANY',
     FALSE, FALSE, FALSE, FALSE, NULL, NULL, 100,
     'UOB ยกเว้นเงินคืน 0% สำหรับ Makro (MCC 5199), ปั๊มน้ำมัน, น้ำ-ไฟ (MCC 4900), เติม e-Wallet (MCC 6540) และยอดสกุลบาทที่ร้านค้าจดทะเบียน ตปท.'),

    ('UOB_ONE_EXCL_2027',
     (SELECT id FROM budny.credit_cards WHERE code = 'UOB_ONE'),
     NULL,
     'UOB One ยกเว้นเพิ่มเติมปี 2027 (TrueMoney / ราชการ / ขนส่ง-ทางด่วน)',
     'EXCLUSION', 'PERMANENT_BASE', '2027-01-01', NULL,
     (SELECT id FROM budny.reward_currencies WHERE code = 'THB_CASHBACK'),
     0.000, NULL, NULL, NULL, NULL,
     0, 'ANY', 'ANY',
     FALSE, FALSE, FALSE, FALSE, NULL, NULL, 100,
     'เริ่ม 1 ม.ค. 2027 (Posting Date) ยกเว้น 0%: TrueMoney Wallet, ราชการ (MCC 9222/9311/9399/9402/9405), ขนส่ง/ทางด่วน (MCC 4111 ยกเว้น BTS/MRT, 4112, 4131, 4784)'),

    ('UOB_ONE_SF_1FOR1',
     (SELECT id FROM budny.credit_cards WHERE code = 'UOB_ONE'),
     NULL,
     'UOB One ตั๋วหนัง SF Cinema 1 ฟรี 1 (2 สิทธิ์/เดือน)',
     'NON_SPEND_PERK', 'PERMANENT_PERK', '2026-01-01', NULL,
     NULL, NULL, NULL, NULL, NULL, NULL,
     0, 'FULL_ONLY', 'THB_DOMESTIC',
     FALSE, FALSE, TRUE, FALSE, NULL, NULL, 30,
     'ยกเว้นสาขา Emprive'' Cineclub; จำกัด 2 สิทธิ์/บัตร/เดือน และโควตารวม 1,000 สิทธิ์/เดือน'),

    ('UOB_ONE_TRAVEL_INS_10M',
     (SELECT id FROM budny.credit_cards WHERE code = 'UOB_ONE'),
     NULL,
     'UOB One ประกันอุบัติเหตุเดินทางสูงสุด 10 ล้านบาท',
     'INSURANCE', 'PERMANENT_PERK', '2026-01-01', NULL,
     NULL, NULL, NULL, NULL, NULL, NULL,
     0, 'FULL_ONLY', 'ANY',
     FALSE, FALSE, FALSE, FALSE, NULL, NULL, 10,
     'เมื่อชำระค่าโดยสารยานพาหนะสาธารณะเต็มจำนวนผ่านบัตร UOB One'),

    -- CARDX ULTRA (Verified on cardx.co.th)
    ('CARDX_ULTRA_X5',
     (SELECT id FROM budny.credit_cards WHERE code = 'CARDX_ULTRA'),
     (SELECT id FROM budny.card_cap_groups WHERE code = 'CARDX_ULTRA_X5_30K'),
     'CardX ULTRA คะแนน POINTX x5 หมวดไลฟ์สไตล์',
     'POINTS', 'CAMPAIGN_PROMO', '2026-01-01', '2027-12-31',
     (SELECT id FROM budny.reward_currencies WHERE code = 'POINTX'),
     NULL, 5.000, 25.00, NULL, NULL,
     0, 'FULL_ONLY', 'ANY',
     FALSE, FALSE, FALSE, FALSE, NULL, NULL, 15,
     'รับ POINTX x5 (5 คะแนน/25 บ.) ในหมวดร้านอาหาร, ออนไลน์, ห้างสรรพสินค้า, สตรีมมิง/ดิจิทัล, โรงหนัง/เกม; เพดาน 30,000 บ./รอบบัญชี'),

    ('CARDX_ULTRA_ECOUPON_100',
     (SELECT id FROM budny.credit_cards WHERE code = 'CARDX_ULTRA'),
     (SELECT id FROM budny.card_cap_groups WHERE code = 'CARDX_ULTRA_ECOUPON_1'),
     'CardX ULTRA แลก 100 POINTX = e-Coupon 100 บ. (1 ครั้ง/เดือน)',
     'FIXED_COUPON', 'CAMPAIGN_PROMO', '2026-12-01', '2027-05-31',
     (SELECT id FROM budny.reward_currencies WHERE code = 'THB_CASHBACK'),
     NULL, NULL, NULL, 100.00, NULL,
     500, 'FULL_ONLY', 'THB_DOMESTIC',
     FALSE, FALSE, FALSE, TRUE, 'POINTX App', NULL, 25,
     'ต้องมียอดใช้จ่าย >= 500 บ./สลิป ครบ 5 สลิป/เดือน จึงแลก 100 POINTX = e-Coupon 100 บ. (เช่น Bangchak/Shopee) ได้ 1 สิทธิ์/เดือน'),

    ('CARDX_ULTRA_BASE_X1',
     (SELECT id FROM budny.credit_cards WHERE code = 'CARDX_ULTRA'),
     NULL,
     'CardX ULTRA คะแนนปกติ POINTX x1 (ทุก 25 บ. = 1 คะแนน)',
     'POINTS', 'PERMANENT_BASE', '2026-01-01', NULL,
     (SELECT id FROM budny.reward_currencies WHERE code = 'POINTX'),
     NULL, 1.000, 25.00, NULL, NULL,
     0, 'FULL_ONLY', 'ANY',
     FALSE, FALSE, FALSE, FALSE, NULL, NULL, 0,
     'อัตราคะแนนพื้นฐานเมื่อไม่อยู่ในหมวด x5 หรือเกินเพดาน 30,000 บ./รอบบัญชี'),

    ('CARDX_ULTRA_HOLIDAY_INN',
     (SELECT id FROM budny.credit_cards WHERE code = 'CARDX_ULTRA'),
     NULL,
     'CardX ส่วนลดห้องอาหาร Holiday Inn Bangkok (15%–20%)',
     'INSTANT_DISCOUNT', 'CAMPAIGN_PROMO', '2026-01-01', '2026-12-20',
     (SELECT id FROM budny.reward_currencies WHERE code = 'THB_CASHBACK'),
     20.000, NULL, NULL, NULL, NULL,
     0, 'FULL_ONLY', 'THB_DOMESTIC',
     FALSE, FALSE, FALSE, FALSE, NULL, NULL, 20,
     'ห้องอาหาร Ginger ลด 20% / Connexion ลด 15% เฉพาะค่าอาหาร (สูงสุด 8 ท่าน/โต๊ะ) ถึง 20 ธ.ค. 2026'),

    ('CARDX_ULTRA_0PCT_4M',
     (SELECT id FROM budny.credit_cards WHERE code = 'CARDX_ULTRA'),
     NULL,
     'CardX ULTRA ดีจังแบ่งจ่าย 0% นาน 4 เดือน (ผ่าน CardX App)',
     'INSTALLMENT_0_PCT', 'PERMANENT_PERK', '2026-01-01', NULL,
     NULL, NULL, NULL, NULL, NULL, 4,
     2000, 'INSTALLMENT_ONLY', 'ANY',
     FALSE, FALSE, FALSE, FALSE, 'CardX App', NULL, 5,
     'ยอดตั้งแต่ 2,000 บ./สลิป เปลี่ยนเป็นผ่อน 0% 4 เดือนในแอป (งดรับ POINTX)'),

    -- CARDX UP2ME (Verified on cardx.co.th & trueleasing.co.th)
    ('CARDX_UP2ME_CAT_X3',
     (SELECT id FROM budny.credit_cards WHERE code = 'CARDX_UP2ME'),
     NULL,
     'CardX UP2ME คะแนน POINTX x3 ในหมวดที่เลือก',
     'POINTS', 'PERMANENT_BASE', '2026-01-01', NULL,
     (SELECT id FROM budny.reward_currencies WHERE code = 'POINTX'),
     NULL, 3.000, 25.00, NULL, NULL,
     0, 'FULL_ONLY', 'ANY',
     FALSE, TRUE, FALSE, FALSE, NULL, NULL, 10,
     'เลือก 1 หมวดไลฟ์สไตล์ใน CardX App (Travel/Health/Ent&IT/Shopping/Dining) รับ 3 POINTX / 25 บ.'),

    ('CARDX_UP2ME_BDAY_X5',
     (SELECT id FROM budny.credit_cards WHERE code = 'CARDX_UP2ME'),
     (SELECT id FROM budny.card_cap_groups WHERE code = 'CARDX_UP2ME_BDAY_10K'),
     'CardX UP2ME โบนัสเดือนเกิด POINTX x5 ในหมวดที่เลือก',
     'POINTS', 'PERMANENT_BASE', '2026-01-01', NULL,
     (SELECT id FROM budny.reward_currencies WHERE code = 'POINTX'),
     NULL, 5.000, 25.00, NULL, NULL,
     0, 'FULL_ONLY', 'ANY',
     TRUE, TRUE, FALSE, FALSE, NULL, NULL, 20,
     'เฉพาะเดือนเกิด ในหมวดที่เลือก; จำกัดยอดใช้จ่ายรับคะแนนพิเศษสูงสุด 10,000 บ./บัตร/ปี'),

    ('CARDX_UP2ME_BASE_X1',
     (SELECT id FROM budny.credit_cards WHERE code = 'CARDX_UP2ME'),
     NULL,
     'CardX UP2ME คะแนนปกติ POINTX x1 (ทุก 25 บ. = 1 คะแนน)',
     'POINTS', 'PERMANENT_BASE', '2026-01-01', NULL,
     (SELECT id FROM budny.reward_currencies WHERE code = 'POINTX'),
     NULL, 1.000, 25.00, NULL, NULL,
     0, 'FULL_ONLY', 'ANY',
     FALSE, FALSE, FALSE, FALSE, NULL, NULL, 0,
     'อัตราพื้นฐานเมื่ออยู่นอกหมวดที่เลือก หรือเกินเพดานเดือนเกิด'),

    ('CARDX_UP2ME_TRUE_LEASING',
     (SELECT id FROM budny.credit_cards WHERE code = 'CARDX_UP2ME'),
     NULL,
     'CardX ส่วนลดรถเช่า True Leasing 10%',
     'INSTANT_DISCOUNT', 'CAMPAIGN_PROMO', '2026-01-01', NULL,
     (SELECT id FROM budny.reward_currencies WHERE code = 'THB_CASHBACK'),
     10.000, NULL, NULL, NULL, NULL,
     0, 'FULL_ONLY', 'THB_DOMESTIC',
     FALSE, FALSE, FALSE, FALSE, NULL, NULL, 15,
     'ลด 10% รถเช่าขับเอง/บริการ True Leasing (ใช้ร่วมกับ UP2ME หมวด Travel เพื่อสะสม x3/x5)'),

    ('CARDX_UP2ME_SONO_30',
     (SELECT id FROM budny.credit_cards WHERE code = 'CARDX_UP2ME'),
     NULL,
     'CardX ส่วนลด 30% SONO Hotels & Resorts Asia',
     'INSTANT_DISCOUNT', 'CAMPAIGN_PROMO', '2026-10-21', '2027-12-31',
     (SELECT id FROM budny.reward_currencies WHERE code = 'THB_CASHBACK'),
     30.000, NULL, NULL, NULL, NULL,
     0, 'FULL_ONLY', 'ANY',
     FALSE, FALSE, TRUE, FALSE, 'sonohotelsresortsasia.com', 'SONOCARDX', 25,
     'ลดห้องพัก 30% + อาหารและเครื่องดื่ม 15% เมื่อกรอกโค้ด SONOCARDX และชำระเต็มจำนวน'),

    ('CARDX_UP2ME_0PCT_4M',
     (SELECT id FROM budny.credit_cards WHERE code = 'CARDX_UP2ME'),
     NULL,
     'CardX UP2ME ดีจังแบ่งจ่าย 0% นาน 4 เดือน (ผ่าน CardX App)',
     'INSTALLMENT_0_PCT', 'PERMANENT_PERK', '2026-01-01', NULL,
     NULL, NULL, NULL, NULL, NULL, 4,
     2000, 'INSTALLMENT_ONLY', 'ANY',
     FALSE, FALSE, FALSE, FALSE, 'CardX App', NULL, 5,
     'ยอด >= 2,000 บ./สลิป เปลี่ยนเป็นผ่อน 0% 4 เดือนผ่านแอป'),

    -- KBANK TITANIUM (Verified on kasikornbank.com)
    ('KBANK_TI_1PCT_GAS',
     (SELECT id FROM budny.credit_cards WHERE code = 'KBANK_TITANIUM'),
     (SELECT id FROM budny.card_cap_groups WHERE code = 'KBANK_TI_GAS_500'),
     'KBank Titanium คืนเงิน 1% ปั๊มน้ำมัน',
     'CASHBACK', 'PERMANENT_BASE', '2026-01-01', NULL,
     (SELECT id FROM budny.reward_currencies WHERE code = 'THB_CASHBACK'),
     1.000, NULL, NULL, NULL, NULL,
     0, 'FULL_ONLY', 'THB_DOMESTIC',
     FALSE, FALSE, FALSE, FALSE, NULL, NULL, 10,
     'ไม่มีขั้นต่ำ; เพดานกลุ่มปั๊มน้ำมัน 500 บ./รอบบัญชี (รวมทุกหมวดไม่เกิน 2,000 บ./รอบบัญชี)'),

    ('KBANK_TI_1PCT_SUPER',
     (SELECT id FROM budny.credit_cards WHERE code = 'KBANK_TITANIUM'),
     (SELECT id FROM budny.card_cap_groups WHERE code = 'KBANK_TI_SUPER_500'),
     'KBank Titanium คืนเงิน 1% ซูเปอร์มาร์เก็ต',
     'CASHBACK', 'PERMANENT_BASE', '2026-01-01', NULL,
     (SELECT id FROM budny.reward_currencies WHERE code = 'THB_CASHBACK'),
     1.000, NULL, NULL, NULL, NULL,
     0, 'FULL_ONLY', 'THB_DOMESTIC',
     FALSE, FALSE, FALSE, FALSE, NULL, NULL, 10,
     'ไม่มีขั้นต่ำ; เพดานกลุ่มซูเปอร์ฯ 500 บ./รอบบัญชี (ไม่รวม 7-Eleven และ Makro ตามประกาศธนาคาร)'),

    ('KBANK_TI_1PCT_DINING',
     (SELECT id FROM budny.credit_cards WHERE code = 'KBANK_TITANIUM'),
     (SELECT id FROM budny.card_cap_groups WHERE code = 'KBANK_TI_DINING_500'),
     'KBank Titanium คืนเงิน 1% ร้านอาหารและคาเฟ่',
     'CASHBACK', 'PERMANENT_BASE', '2026-01-01', NULL,
     (SELECT id FROM budny.reward_currencies WHERE code = 'THB_CASHBACK'),
     1.000, NULL, NULL, NULL, NULL,
     0, 'FULL_ONLY', 'THB_DOMESTIC',
     FALSE, FALSE, FALSE, FALSE, NULL, NULL, 10,
     'ไม่มีขั้นต่ำ; เพดานกลุ่มร้านอาหาร 500 บ./รอบบัญชี'),

    ('KBANK_TI_BASE_025',
     (SELECT id FROM budny.credit_cards WHERE code = 'KBANK_TITANIUM'),
     (SELECT id FROM budny.card_cap_groups WHERE code = 'KBANK_TI_GEN_500'),
     'KBank Titanium คืนเงิน 0.25% หมวดทั่วไป',
     'CASHBACK', 'PERMANENT_BASE', '2026-01-01', NULL,
     (SELECT id FROM budny.reward_currencies WHERE code = 'THB_CASHBACK'),
     0.250, NULL, NULL, NULL, NULL,
     0, 'FULL_ONLY', 'THB_DOMESTIC',
     FALSE, FALSE, FALSE, FALSE, NULL, NULL, 0,
     'เพดาน 500 บ./รอบบัญชี; เหมาะใช้เก็บยอดให้ครบ 12 ครั้ง/ปี เพื่อเวฟค่าธรรมเนียม'),

    ('KBANK_TI_EXCL_OFFICIAL',
     (SELECT id FROM budny.credit_cards WHERE code = 'KBANK_TITANIUM'),
     NULL,
     'KBank Titanium ยกเว้น 0% (บาท ตปท. / EEA / จีน / สาธารณูปโภค / TrueMoney / ทองคำ)',
     'EXCLUSION', 'PERMANENT_BASE', '2026-01-01', NULL,
     (SELECT id FROM budny.reward_currencies WHERE code = 'THB_CASHBACK'),
     0.000, NULL, NULL, NULL, NULL,
     0, 'ANY', 'ANY',
     FALSE, FALSE, FALSE, FALSE, NULL, NULL, 100,
     'ยกเว้น 0%: ยอดบาทที่ร้านค้า ตปท., ร้านค้าในกลุ่ม EEA และจีน, น้ำ-ไฟ-โทรพื้นฐาน, ภาษี, ทองคำ, TrueMoney Wallet, Unit Linked'),

    ('KBANK_TI_ONLINE_INS',
     (SELECT id FROM budny.credit_cards WHERE code = 'KBANK_TITANIUM'),
     NULL,
     'KBank Titanium ประกันซื้อสินค้าออนไลน์สูงสุด 6,000 บ. (~200 USD)/ปี',
     'INSURANCE', 'PERMANENT_PERK', '2026-01-01', NULL,
     NULL, NULL, NULL, NULL, NULL, NULL,
     0, 'FULL_ONLY', 'ANY',
     FALSE, FALSE, FALSE, FALSE, NULL, NULL, 10,
     'คุ้มครองกรณีไม่ได้รับสินค้าหรือเสียหายจากการจัดส่ง (Online Guarantee Mastercard)'),

    ('KBANK_TI_TRAVEL_INS',
     (SELECT id FROM budny.credit_cards WHERE code = 'KBANK_TITANIUM'),
     NULL,
     'KBank Titanium ประกันเดินทางต่างประเทศสูงสุด 200,000 USD',
     'INSURANCE', 'PERMANENT_PERK', '2026-01-01', NULL,
     NULL, NULL, NULL, NULL, NULL, NULL,
     0, 'FULL_ONLY', 'ANY',
     FALSE, FALSE, FALSE, FALSE, NULL, NULL, 10,
     'คุ้มครองอุบัติเหตุเดินทาง ตปท. เที่ยวบินล่าช้า และกระเป๋าเดินทางเมื่อชำระค่าโดยสารผ่านบัตร'),

    -- BANGKOK BANK M LUXE (Verified on bangkokbank.com)
    ('BBL_M_LUXE_DEPT_10',
     (SELECT id FROM budny.credit_cards WHERE code = 'BBL_M_LUXE'),
     NULL,
     'M Luxe ลดทันที 10% ห้างฯ เครือเดอะมอลล์ (สินค้าราคาปกติ)',
     'INSTANT_DISCOUNT', 'PERMANENT_BASE', '2026-01-01', NULL,
     (SELECT id FROM budny.reward_currencies WHERE code = 'THB_CASHBACK'),
     10.000, NULL, NULL, NULL, NULL,
     0, 'ANY', 'THB_DOMESTIC',
     FALSE, FALSE, TRUE, FALSE, NULL, NULL, 25,
     'ลดทันที 10% สินค้าราคาปกติที่ร่วมรายการ (ยกเว้นสุรา, บุหรี่, ยา, นมผงเด็ก, บัตรกำนัล)'),

    ('BBL_M_LUXE_GOURMET_5',
     (SELECT id FROM budny.credit_cards WHERE code = 'BBL_M_LUXE'),
     NULL,
     'M Luxe ลดทันที 5% Gourmet Market / Home Fresh Mart (สินค้าราคาปกติ)',
     'INSTANT_DISCOUNT', 'PERMANENT_BASE', '2026-01-01', NULL,
     (SELECT id FROM budny.reward_currencies WHERE code = 'THB_CASHBACK'),
     5.000, NULL, NULL, NULL, NULL,
     0, 'ANY', 'THB_DOMESTIC',
     FALSE, FALSE, TRUE, FALSE, NULL, NULL, 20,
     'ลดทันที 5% สินค้าราคาปกติที่ร่วมรายการใน Gourmet Market / Home Fresh Mart'),

    ('BBL_M_LUXE_POWERMALL_5',
     (SELECT id FROM budny.credit_cards WHERE code = 'BBL_M_LUXE'),
     NULL,
     'M Luxe ลดทันที 5% Power Mall (สินค้าราคาปกติ)',
     'INSTANT_DISCOUNT', 'PERMANENT_BASE', '2026-01-01', NULL,
     (SELECT id FROM budny.reward_currencies WHERE code = 'THB_CASHBACK'),
     5.000, NULL, NULL, NULL, NULL,
     0, 'ANY', 'THB_DOMESTIC',
     FALSE, FALSE, TRUE, FALSE, NULL, NULL, 20,
     'ลดทันที 5% สินค้าราคาปกติที่ร่วมรายการใน Power Mall'),

    ('BBL_M_LUXE_FX_2X',
     (SELECT id FROM budny.credit_cards WHERE code = 'BBL_M_LUXE'),
     NULL,
     'M Luxe รับ M Point x2 ยอดใช้จ่ายสกุลเงินต่างประเทศ (ยกเว้น EEA)',
     'POINTS', 'PERMANENT_BASE', '2026-01-01', NULL,
     (SELECT id FROM budny.reward_currencies WHERE code = 'M_POINT'),
     NULL, 2.000, 25.00, NULL, NULL,
     0, 'FULL_ONLY', 'NON_THB_FOREIGN',
     FALSE, FALSE, FALSE, FALSE, NULL, NULL, 10,
     'รับ 2 M Point / 25 บ. (หัก FX Fee 2.5% ในระบบคิดสุทธิ); ยกเว้นร้านค้าในเขตเศรษฐกิจยุโรป (EEA)'),

    ('BBL_M_LUXE_FANTASIA_25',
     (SELECT id FROM budny.credit_cards WHERE code = 'BBL_M_LUXE'),
     NULL,
     'M Luxe ลดทันที 25% สวนน้ำ Fantasia Lagoon',
     'INSTANT_DISCOUNT', 'PERMANENT_PERK', '2026-01-01', NULL,
     (SELECT id FROM budny.reward_currencies WHERE code = 'THB_CASHBACK'),
     25.000, NULL, NULL, NULL, NULL,
     0, 'FULL_ONLY', 'THB_DOMESTIC',
     FALSE, FALSE, TRUE, FALSE, NULL, NULL, 25,
     'บัตรผ่านประตูราคาปกติ สาขางามวงศ์วาน / นครราชสีมา'),

    ('BBL_M_LUXE_PERKS',
     (SELECT id FROM budny.credit_cards WHERE code = 'BBL_M_LUXE'),
     NULL,
     'M Luxe สิทธิ์ติดบัตร (จอดรถ 6 ชม. / Platinum M Club / Miracle Lounge 2x / Limousine 2x)',
     'NON_SPEND_PERK', 'PERMANENT_PERK', '2026-01-01', NULL,
     NULL, NULL, NULL, NULL, NULL, NULL,
     0, 'ANY', 'ANY',
     FALSE, FALSE, FALSE, FALSE, NULL, NULL, 10,
     'จอดฟรีรวม 6 ชม. (ยกเว้นพารากอน), Platinum M Club Lounge, Miracle Lounge 2 ครั้ง/ปี, Limousine 2 เที่ยว/ปี (ปีถัดไปต้องมียอดใช้จ่าย 400,000 บ./ปี)'),

    -- KRUNGSRI HOMEPRO VISA PLATINUM (Verified on krungsricard.com)
    ('KRUNGSRI_HP_3PCT',
     (SELECT id FROM budny.credit_cards WHERE code = 'KRUNGSRI_HOMEPRO'),
     NULL,
     'กรุงศรี โฮมโปร ลดทันที 3% ตั้งแต่บาทแรก (โฮมโปร & โฮมโปรออนไลน์)',
     'INSTANT_DISCOUNT', 'PERMANENT_BASE', '2026-01-01', NULL,
     (SELECT id FROM budny.reward_currencies WHERE code = 'THB_CASHBACK'),
     3.000, NULL, NULL, NULL, NULL,
     0, 'ANY', 'THB_DOMESTIC',
     FALSE, FALSE, TRUE, FALSE, NULL, NULL, 25,
     'ลดทันที 3% สินค้าราคาปกติที่ร่วมรายการ; แลกพอยต์เท่ายอดซื้อลดเพิ่ม 13% (1,000–50,000 พอยต์/วัน)'),

    ('KRUNGSRI_HP_0PCT_10M',
     (SELECT id FROM budny.credit_cards WHERE code = 'KRUNGSRI_HOMEPRO'),
     NULL,
     'กรุงศรี โฮมโปร ผ่อน 0% นานสูงสุด 10 เดือนที่ HomePro',
     'INSTALLMENT_0_PCT', 'PERMANENT_BASE', '2026-01-01', NULL,
     NULL, NULL, NULL, NULL, NULL, 10,
     10000, 'INSTALLMENT_ONLY', 'THB_DOMESTIC',
     FALSE, FALSE, FALSE, FALSE, NULL, NULL, 10,
     'สำหรับสินค้าที่ร่วมรายการ ยอดตั้งแต่ 10,000 บ./สลิป'),

    ('KRUNGSRI_HP_BANGCHAK',
     (SELECT id FROM budny.credit_cards WHERE code = 'KRUNGSRI_HOMEPRO'),
     NULL,
     'กรุงศรี โฮมโปร เติมน้ำมันบางจาก คืนเงินสูงสุด 3.5% (โค้ด BXP)',
     'CASHBACK', 'CAMPAIGN_PROMO', '2026-11-01', '2027-05-31',
     (SELECT id FROM budny.reward_currencies WHERE code = 'THB_CASHBACK'),
     3.500, NULL, NULL, NULL, NULL,
     700, 'FULL_ONLY', 'THB_DOMESTIC',
     FALSE, FALSE, FALSE, TRUE, 'UCHOOSE', 'BXP', 20,
     'ต่อ 1 ติดบัตร 1% + ต่อ 2 เพิ่ม 2.5% ลงทะเบียนโค้ด BXP ในแอป UCHOOSE (ทุก 700 บ./สลิป)'),

    ('KRUNGSRI_PAYSAVE_DINING',
     (SELECT id FROM budny.credit_cards WHERE code = 'KRUNGSRI_HOMEPRO'),
     (SELECT id FROM budny.card_cap_groups WHERE code = 'KRUNGSRI_PAYSAVE_DINING_300'),
     'กรุงศรีเปย์เซฟ (กินเซฟ) คืนเงิน 10% ร้านอาหารที่ร่วมรายการ',
     'CASHBACK', 'CAMPAIGN_PROMO', '2026-11-01', '2027-02-28',
     (SELECT id FROM budny.reward_currencies WHERE code = 'THB_CASHBACK'),
     10.000, NULL, NULL, NULL, NULL,
     1000, 'FULL_ONLY', 'THB_DOMESTIC',
     FALSE, FALSE, FALSE, TRUE, 'UCHOOSE', 'SAVE', 30,
     'ยอด >= 1,000 บ./สลิป คืนสูงสุด 100 บ./สลิป/วัน และ 300 บ./เดือน (ไม่รวมเดลิเวอรี; ลงทะเบียนใน UCHOOSE)'),

    ('KRUNGSRI_PAYSAVE_PTT',
     (SELECT id FROM budny.credit_cards WHERE code = 'KRUNGSRI_HOMEPRO'),
     (SELECT id FROM budny.card_cap_groups WHERE code = 'KRUNGSRI_PAYSAVE_PTT_100'),
     'กรุงศรีเปย์เซฟ (เติมเซฟ) คืนเงิน 5% ที่ PTT Station',
     'CASHBACK', 'CAMPAIGN_PROMO', '2026-11-01', '2027-02-28',
     (SELECT id FROM budny.reward_currencies WHERE code = 'THB_CASHBACK'),
     5.000, NULL, NULL, NULL, NULL,
     1000, 'FULL_ONLY', 'THB_DOMESTIC',
     FALSE, FALSE, FALSE, TRUE, 'UCHOOSE', 'SAVE', 30,
     'ยอด >= 1,000 บ./สลิป คืนสูงสุด 50 บ./สลิป/วัน และ 100 บ./เดือน (ลงทะเบียนใน UCHOOSE)'),

    ('KRUNGSRI_PAYSAVE_TRAVEL',
     (SELECT id FROM budny.credit_cards WHERE code = 'KRUNGSRI_HOMEPRO'),
     NULL,
     'กรุงศรีเปย์เซฟ (เที่ยวเซฟ) คืนเงิน 3% สายการบิน/โรงแรม/OTA ที่ร่วมรายการ',
     'CASHBACK', 'CAMPAIGN_PROMO', '2026-11-01', '2027-02-28',
     (SELECT id FROM budny.reward_currencies WHERE code = 'THB_CASHBACK'),
     3.000, NULL, NULL, NULL, NULL,
     5000, 'FULL_ONLY', 'THB_DOMESTIC',
     FALSE, FALSE, FALSE, TRUE, 'UCHOOSE', 'SAVE', 25,
     'ครบทุก 5,000 บ./สลิป ที่โรงแรมในไทย, สายการบินที่ร่วมรายการ, Trip.com, Traveloka, Gother (ลงทะเบียนใน UCHOOSE)'),

    ('KRUNGSRI_HP_TRAVEL_INS_6M',
     (SELECT id FROM budny.credit_cards WHERE code = 'KRUNGSRI_HOMEPRO'),
     NULL,
     'กรุงศรี โฮมโปร ประกันอุบัติเหตุเดินทางสูงสุด 6 ล้านบาท',
     'INSURANCE', 'PERMANENT_PERK', '2026-01-01', NULL,
     NULL, NULL, NULL, NULL, NULL, NULL,
     0, 'FULL_ONLY', 'ANY',
     FALSE, FALSE, FALSE, FALSE, NULL, NULL, 5,
     'เมื่อชำระค่าโดยสารเต็มจำนวนผ่านบัตร'),

    -- KTC CREDIT (Verified on ktc.co.th)
    ('KTC_BASE_FOREVER',
     (SELECT id FROM budny.credit_cards WHERE code = 'KTC_CREDIT'),
     NULL,
     'KTC คะแนนปกติ KTC FOREVER (ทุก 25 บ. = 1 คะแนน ไม่มีวันหมดอายุ)',
     'POINTS', 'PERMANENT_BASE', '2026-01-01', NULL,
     (SELECT id FROM budny.reward_currencies WHERE code = 'KTC_FOREVER'),
     NULL, 1.000, 25.00, NULL, NULL,
     0, 'FULL_ONLY', 'ANY',
     FALSE, FALSE, FALSE, FALSE, NULL, NULL, 0,
     'ฟรีค่าธรรมเนียมรายปีตลอดชีพ และคะแนน KTC FOREVER ไม่มีวันหมดอายุ'),

    ('KTC_PTT_3PCT',
     (SELECT id FROM budny.credit_cards WHERE code = 'KTC_CREDIT'),
     NULL,
     'KTC เติมน้ำมัน PTT Station คืนเงิน 3% (ยอด >= 1,000 บ./สลิป)',
     'CASHBACK', 'CAMPAIGN_PROMO', '2026-01-01', NULL,
     (SELECT id FROM budny.reward_currencies WHERE code = 'THB_CASHBACK'),
     3.000, NULL, NULL, NULL, NULL,
     1000, 'FULL_ONLY', 'THB_DOMESTIC',
     FALSE, FALSE, FALSE, TRUE, 'KTC Web / SMS', NULL, 20,
     'คืนสูงสุด 30 บ./สลิป สำหรับบัตร KTC Visa/Mastercard/UnionPay เมื่อลงทะเบียนรับสิทธิ์ (เช็กวันสิ้นสุดรอบแคมเปญในแอป KTC Mobile)')
ON CONFLICT (rule_code) DO UPDATE SET
    title = EXCLUDED.title,
    rate_pct = EXCLUDED.rate_pct,
    points_per_unit = EXCLUDED.points_per_unit,
    expiry_date = EXCLUDED.expiry_date,
    notes = EXCLUDED.notes,
    updated_at = NOW();

-- 12. Rule Scopes (Rebuild idempotently for seeded rule_codes)
DELETE FROM budny.card_rule_scopes
WHERE rule_id IN (SELECT id FROM budny.card_rules WHERE rule_code IS NOT NULL);

INSERT INTO budny.card_rule_scopes (rule_id, scope_polarity, category_id, merchant_id, payment_channel_id, mcc_code)
-- UOB_ONE_SPECIAL_2026_10 & 2027_3 (MRT_EMV, BTS, CAFE_AMAZON)
SELECT r.id, 'INCLUDE', NULL::INT, m.id, NULL::INT, NULL::VARCHAR(10)
FROM budny.card_rules r
CROSS JOIN budny.merchants m
WHERE r.rule_code IN ('UOB_ONE_SPECIAL_2026_10', 'UOB_ONE_SPECIAL_2027_3')
  AND m.code IN ('MRT_EMV', 'BTS', 'CAFE_AMAZON')
UNION ALL
-- UOB_ONE_SPECIAL_2026_5 & 2027_2 (SEVEN_ELEVEN, GRAB, GRABFOOD, WATSONS)
SELECT r.id, 'INCLUDE', NULL::INT, m.id, NULL::INT, NULL::VARCHAR(10)
FROM budny.card_rules r
CROSS JOIN budny.merchants m
WHERE r.rule_code IN ('UOB_ONE_SPECIAL_2026_5', 'UOB_ONE_SPECIAL_2027_2')
  AND m.code IN ('SEVEN_ELEVEN', 'GRAB', 'GRABFOOD', 'WATSONS')
UNION ALL
-- UOB_ONE_BASE_1PCT (Domestic general, excluding categories/merchants covered by UOB_ONE_EXCL_BASE)
SELECT r.id, 'INCLUDE', NULL::INT, NULL::INT, NULL::INT, NULL::VARCHAR(10)
FROM budny.card_rules r
WHERE r.rule_code = 'UOB_ONE_BASE_1PCT'
UNION ALL
-- UOB_ONE_EXCL_BASE (PTT, BANGCHAK, MAKRO, EWALLET_TOPUP, foreign THB merchants)
SELECT r.id, 'EXCLUDE', NULL::INT, m.id, NULL::INT, NULL::VARCHAR(10)
FROM budny.card_rules r
CROSS JOIN budny.merchants m
WHERE r.rule_code = 'UOB_ONE_EXCL_BASE'
  AND m.code IN ('PTT', 'BANGCHAK', 'MAKRO', 'YOUTUBE_PREMIUM', 'STREAMING_APPS', 'GOOGLE_AI_PRO', 'GOOGLE_CLOUD', 'TRAVEL_OTA_THB')
UNION ALL
SELECT r.id, 'EXCLUDE', NULL::INT, NULL::INT, pc.id, NULL::VARCHAR(10)
FROM budny.card_rules r
CROSS JOIN budny.payment_channels pc
WHERE r.rule_code = 'UOB_ONE_EXCL_BASE'
  AND pc.code = 'EWALLET_TOPUP'
UNION ALL
-- UOB_ONE_EXCL_2027 (TrueMoney direct)
SELECT r.id, 'EXCLUDE', NULL::INT, NULL::INT, pc.id, NULL::VARCHAR(10)
FROM budny.card_rules r
CROSS JOIN budny.payment_channels pc
WHERE r.rule_code = 'UOB_ONE_EXCL_2027'
  AND pc.code = 'TRUEMONEY_DIRECT'
UNION ALL
-- UOB_ONE_SF_1FOR1
SELECT r.id, 'INCLUDE', NULL::INT, m.id, NULL::INT, NULL::VARCHAR(10)
FROM budny.card_rules r
CROSS JOIN budny.merchants m
WHERE r.rule_code = 'UOB_ONE_SF_1FOR1'
  AND m.code = 'SF_CINEMA'
UNION ALL
-- UOB_ONE_TRAVEL_INS_10M
SELECT r.id, 'INCLUDE', NULL::INT, m.id, NULL::INT, NULL::VARCHAR(10)
FROM budny.card_rules r
CROSS JOIN budny.merchants m
WHERE r.rule_code = 'UOB_ONE_TRAVEL_INS_10M'
  AND m.code IN ('AIRLINES_PAYSAVE', 'AIRLINES_GENERAL')
UNION ALL
-- CARDX_ULTRA_X5 (Dining, Online Shopping, Dept Store, Streaming, Cinema/Gaming, AI/Cloud)
SELECT r.id, 'INCLUDE', NULL::INT, m.id, NULL::INT, NULL::VARCHAR(10)
FROM budny.card_rules r
CROSS JOIN budny.merchants m
WHERE r.rule_code = 'CARDX_ULTRA_X5'
  AND m.code IN (
    'CAFE_AMAZON', 'GRABFOOD', 'HOLIDAY_INN_BKK', 'GENERAL_RESTAURANT',
    'SHOPEE_LAZADA_TIKTOK', 'THE_MALL_DEPT', 'POWER_MALL', 'OTHER_DEPT_STORE',
    'YOUTUBE_PREMIUM', 'STREAMING_APPS', 'SF_CINEMA', 'MAJOR_GAMING', 'GOOGLE_AI_PRO'
  )
UNION ALL
-- CARDX_ULTRA_ECOUPON_100 (Bangchak, Shopee)
SELECT r.id, 'INCLUDE', NULL::INT, m.id, NULL::INT, NULL::VARCHAR(10)
FROM budny.card_rules r
CROSS JOIN budny.merchants m
WHERE r.rule_code = 'CARDX_ULTRA_ECOUPON_100'
  AND m.code IN ('BANGCHAK', 'SHOPEE_LAZADA_TIKTOK')
UNION ALL
-- CARDX_ULTRA_HOLIDAY_INN
SELECT r.id, 'INCLUDE', NULL::INT, m.id, NULL::INT, NULL::VARCHAR(10)
FROM budny.card_rules r
CROSS JOIN budny.merchants m
WHERE r.rule_code = 'CARDX_ULTRA_HOLIDAY_INN'
  AND m.code = 'HOLIDAY_INN_BKK'
UNION ALL
-- CARDX_UP2ME_CAT_X3 & BDAY_X5 (UP2ME_TRAVEL merchants when Travel selected)
SELECT r.id, 'INCLUDE', NULL::INT, m.id, NULL::INT, NULL::VARCHAR(10)
FROM budny.card_rules r
CROSS JOIN budny.merchants m
WHERE r.rule_code IN ('CARDX_UP2ME_CAT_X3', 'CARDX_UP2ME_BDAY_X5')
  AND m.code IN ('TRUE_LEASING', 'SONO_HOTELS', 'AIRLINES_PAYSAVE', 'AIRLINES_GENERAL', 'TRAVEL_OTA_THB')
UNION ALL
-- CARDX_UP2ME_TRUE_LEASING
SELECT r.id, 'INCLUDE', NULL::INT, m.id, NULL::INT, NULL::VARCHAR(10)
FROM budny.card_rules r
CROSS JOIN budny.merchants m
WHERE r.rule_code = 'CARDX_UP2ME_TRUE_LEASING'
  AND m.code = 'TRUE_LEASING'
UNION ALL
-- CARDX_UP2ME_SONO_30
SELECT r.id, 'INCLUDE', NULL::INT, m.id, NULL::INT, NULL::VARCHAR(10)
FROM budny.card_rules r
CROSS JOIN budny.merchants m
WHERE r.rule_code = 'CARDX_UP2ME_SONO_30'
  AND m.code = 'SONO_HOTELS'
UNION ALL
-- KBANK_TI_1PCT_GAS
SELECT r.id, 'INCLUDE', NULL::INT, m.id, NULL::INT, NULL::VARCHAR(10)
FROM budny.card_rules r
CROSS JOIN budny.merchants m
WHERE r.rule_code = 'KBANK_TI_1PCT_GAS'
  AND m.code IN ('PTT', 'BANGCHAK')
UNION ALL
-- KBANK_TI_1PCT_SUPER (excludes 7-Eleven & Makro per official KBank terms)
SELECT r.id, 'INCLUDE', NULL::INT, m.id, NULL::INT, NULL::VARCHAR(10)
FROM budny.card_rules r
CROSS JOIN budny.merchants m
WHERE r.rule_code = 'KBANK_TI_1PCT_SUPER'
  AND m.code IN ('GOURMET_MARKET', 'OTHER_SUPERMARKET')
UNION ALL
-- KBANK_TI_1PCT_DINING
SELECT r.id, 'INCLUDE', NULL::INT, m.id, NULL::INT, NULL::VARCHAR(10)
FROM budny.card_rules r
CROSS JOIN budny.merchants m
WHERE r.rule_code = 'KBANK_TI_1PCT_DINING'
  AND m.code IN ('CAFE_AMAZON', 'GRABFOOD', 'HOLIDAY_INN_BKK', 'GENERAL_RESTAURANT')
UNION ALL
-- KBANK_TI_EXCL_OFFICIAL
SELECT r.id, 'EXCLUDE', NULL::INT, m.id, NULL::INT, NULL::VARCHAR(10)
FROM budny.card_rules r
CROSS JOIN budny.merchants m
WHERE r.rule_code = 'KBANK_TI_EXCL_OFFICIAL'
  AND m.code IN ('SEVEN_ELEVEN', 'MAKRO', 'YOUTUBE_PREMIUM', 'STREAMING_APPS', 'GOOGLE_AI_PRO', 'GOOGLE_CLOUD', 'TRAVEL_OTA_THB')
UNION ALL
SELECT r.id, 'EXCLUDE', NULL::INT, NULL::INT, pc.id, NULL::VARCHAR(10)
FROM budny.card_rules r
CROSS JOIN budny.payment_channels pc
WHERE r.rule_code = 'KBANK_TI_EXCL_OFFICIAL'
  AND pc.code IN ('TRUEMONEY_DIRECT', 'EWALLET_TOPUP')
UNION ALL
-- KBANK_TI_ONLINE_INS
SELECT r.id, 'INCLUDE', NULL::INT, m.id, NULL::INT, NULL::VARCHAR(10)
FROM budny.card_rules r
CROSS JOIN budny.merchants m
WHERE r.rule_code = 'KBANK_TI_ONLINE_INS'
  AND m.code = 'SHOPEE_LAZADA_TIKTOK'
UNION ALL
-- KBANK_TI_TRAVEL_INS
SELECT r.id, 'INCLUDE', NULL::INT, m.id, NULL::INT, NULL::VARCHAR(10)
FROM budny.card_rules r
CROSS JOIN budny.merchants m
WHERE r.rule_code = 'KBANK_TI_TRAVEL_INS'
  AND m.code IN ('AIRLINES_PAYSAVE', 'AIRLINES_GENERAL')
UNION ALL
-- BBL_M_LUXE rules
SELECT r.id, 'INCLUDE', NULL::INT, m.id, NULL::INT, NULL::VARCHAR(10)
FROM budny.card_rules r
CROSS JOIN budny.merchants m
WHERE (r.rule_code = 'BBL_M_LUXE_DEPT_10' AND m.code = 'THE_MALL_DEPT')
   OR (r.rule_code = 'BBL_M_LUXE_GOURMET_5' AND m.code = 'GOURMET_MARKET')
   OR (r.rule_code = 'BBL_M_LUXE_POWERMALL_5' AND m.code = 'POWER_MALL')
   OR (r.rule_code = 'BBL_M_LUXE_FX_2X' AND m.code = 'FOREIGN_NON_THB')
   OR (r.rule_code = 'BBL_M_LUXE_FANTASIA_25' AND m.code = 'FANTASIA_LAGOON')
UNION ALL
-- KRUNGSRI_HOMEPRO rules
SELECT r.id, 'INCLUDE', NULL::INT, m.id, NULL::INT, NULL::VARCHAR(10)
FROM budny.card_rules r
CROSS JOIN budny.merchants m
WHERE (r.rule_code IN ('KRUNGSRI_HP_3PCT', 'KRUNGSRI_HP_0PCT_10M') AND m.code = 'HOMEPRO')
   OR (r.rule_code = 'KRUNGSRI_HP_BANGCHAK' AND m.code = 'BANGCHAK')
   OR (r.rule_code = 'KRUNGSRI_PAYSAVE_DINING' AND m.code = 'GENERAL_RESTAURANT')
   OR (r.rule_code = 'KRUNGSRI_PAYSAVE_PTT' AND m.code = 'PTT')
   OR (r.rule_code = 'KRUNGSRI_PAYSAVE_TRAVEL' AND m.code IN ('AIRLINES_PAYSAVE', 'TRAVEL_OTA_THB'))
   OR (r.rule_code = 'KRUNGSRI_HP_TRAVEL_INS_6M' AND m.code IN ('AIRLINES_PAYSAVE', 'AIRLINES_GENERAL'))
UNION ALL
-- KTC rules
SELECT r.id, 'INCLUDE', NULL::INT, m.id, NULL::INT, NULL::VARCHAR(10)
FROM budny.card_rules r
CROSS JOIN budny.merchants m
WHERE r.rule_code = 'KTC_PTT_3PCT'
  AND m.code = 'PTT';
