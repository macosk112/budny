-- ============================================================================
-- 002_card_image_urls.sql
-- Populates verified real card-face image URLs for all 11 credit cards.
-- ============================================================================

SET search_path TO budny, public;

UPDATE budny.credit_cards SET image_url = 'https://www.uob.co.th/assets/web-resources/images/personal/cards/index/product-category/credit-cards/uob-one-card.jpg' WHERE code = 'UOB_ONE';
UPDATE budny.credit_cards SET image_url = 'https://cdx-prod-ssc-frontend.cardx.co.th/new_ultra_item_image_1863x1174px_3fb8ef693f.png' WHERE code = 'CARDX_ULTRA';
UPDATE budny.credit_cards SET image_url = 'https://www.checkraka.com/uploaded/logo/24/2424ccbac371be4b225eb449cbcc2a7a.webp' WHERE code = 'CARDX_UP2ME';
UPDATE budny.credit_cards SET image_url = 'https://www.checkraka.com/uploaded/logo/25/25dec72c172e1ec5c3edb861a172eb28.webp' WHERE code = 'KBANK_TITANIUM';
UPDATE budny.credit_cards SET image_url = 'https://www.checkraka.com/uploaded/logo/a3/a336aca9fd7961384ec2722b054f8672.webp' WHERE code = 'BBL_M_LUXE';
UPDATE budny.credit_cards SET image_url = 'https://www.krungsricard.com/getattachment/08a2deb5-1ea1-4b92-90bb-fc363f11af29/Homepro-Visa-Platinum-(2).png?lang=th-TH&ext=.png' WHERE code = 'KRUNGSRI_HOMEPRO';
UPDATE budny.credit_cards SET image_url = 'https://www.ktc.co.th/upload/pub/media/sites/creditcard/img/new-cards/KTC-JCB-ULTIMATE-newdesign.webp' WHERE code = 'KTC_JCB_ULTIMATE';
UPDATE budny.credit_cards SET image_url = 'https://www.ktc.co.th/upload/pub/media/sites/creditcard/img/new-cards/UPI_DIAMOND_512x324-512x324.webp' WHERE code = 'KTC_UNIONPAY_DIAMOND';
UPDATE budny.credit_cards SET image_url = 'https://cdx-prod-ssc-frontend.cardx.co.th/Card_X_JCB_PLATINUM_Horizontal_1056x666_362cd573d4.png' WHERE code = 'CARDX_JCB_PLATINUM';
UPDATE budny.credit_cards SET image_url = 'https://www.checkraka.com/uploaded/logo/fa/fab9a4a08886e75de8d53ab09a2c64a6.webp' WHERE code = 'KTC_DIGITAL_WORLD_MC';
UPDATE budny.credit_cards SET image_url = 'https://www.ktc.co.th/upload/pub/media/sites/creditcard/img/new-cards/KTC-VISA-SIGNATURE-newdesign.webp' WHERE code = 'KTC_VISA_SIGNATURE';
