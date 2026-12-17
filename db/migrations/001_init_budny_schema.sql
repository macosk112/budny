-- ============================================================================
-- 001_init_budny_schema.sql
-- Target Neon DB: budny_db (Schema: budny)
-- ============================================================================

CREATE SCHEMA IF NOT EXISTS budny;
SET search_path TO budny, public;

-- ============================================================================
-- 1. MASTER CATALOG TABLES
-- ============================================================================
CREATE TABLE IF NOT EXISTS budny.reward_currencies (
    id                  SERIAL PRIMARY KEY,
    code                VARCHAR(30) UNIQUE NOT NULL,       -- 'THB_CASHBACK', 'POINTX', 'M_POINT', 'KTC_FOREVER', 'KRUNGSRI_POINT', 'BLUE_POINT'
    name                VARCHAR(100) NOT NULL,
    default_thb_value   NUMERIC(10, 4) NOT NULL,
    points_expiry_years INT
);

CREATE TABLE IF NOT EXISTS budny.credit_cards (
    id                      SERIAL PRIMARY KEY,
    code                    VARCHAR(50) UNIQUE NOT NULL, -- 'UOB_ONE', 'CARDX_ULTRA', 'CARDX_UP2ME', 'KBANK_TITANIUM', 'BBL_M_LUXE', 'KRUNGSRI_HOMEPRO', 'KTC_CREDIT'
    issuer_bank             VARCHAR(50) NOT NULL,
    card_name               VARCHAR(120) NOT NULL,
    network                 VARCHAR(20) NOT NULL,        -- 'VISA', 'MASTERCARD', 'JCB', 'UNIONPAY', 'MULTI'
    primary_currency_id     INT REFERENCES budny.reward_currencies(id),
    annual_fee_thb          NUMERIC(10, 2) DEFAULT 0,
    waiver_spend_target     NUMERIC(12, 2),
    waiver_tx_target        INT,
    fx_fee_pct              NUMERIC(5, 2) DEFAULT 2.50,
    dcc_fee_pct             NUMERIC(5, 2) DEFAULT 1.00,
    supports_selectable_cat BOOLEAN DEFAULT FALSE,
    image_url               TEXT,
    is_active               BOOLEAN DEFAULT TRUE
);

CREATE TABLE IF NOT EXISTS budny.categories (
    id          SERIAL PRIMARY KEY,
    parent_id   INT REFERENCES budny.categories(id) ON DELETE SET NULL,
    code        VARCHAR(50) UNIQUE NOT NULL,
    name        VARCHAR(100) NOT NULL,
    emoji       VARCHAR(16),
    sort_order  INT NOT NULL DEFAULT 0,
    mcc_codes   TEXT[]
);

CREATE TABLE IF NOT EXISTS budny.merchants (
    id                      SERIAL PRIMARY KEY,
    category_id             INT REFERENCES budny.categories(id) ON DELETE SET NULL,
    code                    VARCHAR(60) UNIQUE NOT NULL,
    name                    VARCHAR(120) NOT NULL,
    subtitle                VARCHAR(160),
    parent_group            VARCHAR(60),
    is_foreign_registered   BOOLEAN DEFAULT FALSE,
    default_currency        VARCHAR(3) DEFAULT 'THB',
    mcc_code                VARCHAR(10),
    sort_order              INT NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS budny.payment_channels (
    id          SERIAL PRIMARY KEY,
    code        VARCHAR(40) UNIQUE NOT NULL,
    name        VARCHAR(100) NOT NULL,
    is_ewallet  BOOLEAN DEFAULT FALSE
);


-- ============================================================================
-- 2. AUTH & USER IDENTITY TABLES (Interim RealTest + Email OTP / Phone ready)
-- ============================================================================
CREATE TABLE IF NOT EXISTS budny.users (
    id                  SERIAL PRIMARY KEY,
    username            VARCHAR(50) UNIQUE NOT NULL,
    email               VARCHAR(255) UNIQUE NOT NULL,
    email_verified_at   TIMESTAMPTZ,
    phone_e164          VARCHAR(20) UNIQUE,
    phone_verified_at   TIMESTAMPTZ,
    display_name        VARCHAR(100),
    birth_month         SMALLINT CHECK (birth_month BETWEEN 1 AND 12),
    account_status      VARCHAR(20) NOT NULL DEFAULT 'PENDING_VERIFICATION'
                        CHECK (account_status IN ('PENDING_VERIFICATION', 'ACTIVE', 'SUSPENDED')),
    auth_provider       VARCHAR(30) NOT NULL DEFAULT 'EMAIL_OTP',
    external_auth_id    VARCHAR(128) UNIQUE,
    ui_preferences      JSONB NOT NULL DEFAULT '{"use_web_images": true, "category_order": [], "merchant_order": {}, "simulate_birthday_month": false}'::jsonb,
    last_login_at       TIMESTAMPTZ,
    created_at          TIMESTAMPTZ DEFAULT NOW(),
    updated_at          TIMESTAMPTZ DEFAULT NOW()
);

CREATE UNIQUE INDEX IF NOT EXISTS uq_budny_users_username_lower
    ON budny.users (lower(username));

CREATE UNIQUE INDEX IF NOT EXISTS uq_budny_users_email_lower
    ON budny.users (lower(email));

CREATE TABLE IF NOT EXISTS budny.auth_otp_challenges (
    id              SERIAL PRIMARY KEY,
    user_id         INT REFERENCES budny.users(id) ON DELETE CASCADE,
    channel         VARCHAR(10) NOT NULL DEFAULT 'EMAIL'
                    CHECK (channel IN ('EMAIL', 'SMS')),
    recipient       VARCHAR(255) NOT NULL,
    purpose         VARCHAR(20) NOT NULL
                    CHECK (purpose IN ('REGISTER', 'LOGIN', 'EMAIL_CHANGE', 'PHONE_VERIFY')),
    otp_hash        VARCHAR(255) NOT NULL,
    expires_at      TIMESTAMPTZ NOT NULL,
    consumed_at     TIMESTAMPTZ,
    invalidated_at  TIMESTAMPTZ,
    attempt_count   INT NOT NULL DEFAULT 0,
    max_attempts    INT NOT NULL DEFAULT 5,
    request_ip      INET,
    user_agent      TEXT,
    created_at      TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS budny.auth_sessions (
    id                  SERIAL PRIMARY KEY,
    user_id             INT NOT NULL REFERENCES budny.users(id) ON DELETE CASCADE,
    auth_method         VARCHAR(20) NOT NULL DEFAULT 'EMAIL_OTP',
    refresh_token_hash  VARCHAR(255) UNIQUE NOT NULL,
    expires_at          TIMESTAMPTZ NOT NULL,
    revoked_at          TIMESTAMPTZ,
    last_used_at        TIMESTAMPTZ DEFAULT NOW(),
    created_at          TIMESTAMPTZ DEFAULT NOW()
);


-- ============================================================================
-- 3. PROMOTIONS, RULES, CAPS & SCOPES
-- ============================================================================
CREATE TABLE IF NOT EXISTS budny.card_cap_groups (
    id                  SERIAL PRIMARY KEY,
    card_id             INT NOT NULL REFERENCES budny.credit_cards(id) ON DELETE CASCADE,
    code                VARCHAR(60) NOT NULL,
    name                VARCHAR(120) NOT NULL,
    cap_basis           VARCHAR(20) NOT NULL CHECK (cap_basis IN ('REWARD_AMOUNT', 'SPEND_AMOUNT', 'USAGE_COUNT')),
    cap_value           NUMERIC(12, 2) NOT NULL,
    reset_period        VARCHAR(20) NOT NULL CHECK (reset_period IN ('DAILY', 'MONTHLY', 'BILLING_CYCLE', 'YEARLY', 'CAMPAIGN')),
    effective_date      DATE NOT NULL,
    expiry_date         DATE,
    UNIQUE (card_id, code, effective_date)
);

CREATE TABLE IF NOT EXISTS budny.card_rules (
    id                      SERIAL PRIMARY KEY,
    rule_code               VARCHAR(80) UNIQUE,
    card_id                 INT NOT NULL REFERENCES budny.credit_cards(id) ON DELETE CASCADE,
    cap_group_id            INT REFERENCES budny.card_cap_groups(id) ON DELETE SET NULL,
    title                   VARCHAR(160) NOT NULL,
    rule_type               VARCHAR(25) NOT NULL CHECK (rule_type IN (
                                'CASHBACK', 'POINTS', 'INSTANT_DISCOUNT', 'FIXED_COUPON',
                                'INSTALLMENT_0_PCT', 'NON_SPEND_PERK', 'INSURANCE', 'EXCLUSION'
                            )),
    rule_source             VARCHAR(20) NOT NULL CHECK (rule_source IN ('PERMANENT_BASE', 'PERMANENT_PERK', 'CAMPAIGN_PROMO')),
    effective_date          DATE NOT NULL,
    expiry_date             DATE,
    reward_currency_id      INT REFERENCES budny.reward_currencies(id),
    rate_pct                NUMERIC(6, 3),
    points_per_unit         NUMERIC(8, 3),
    spend_unit_thb          NUMERIC(10, 2) DEFAULT 25.00,
    fixed_reward_thb        NUMERIC(10, 2),
    installment_months      INT,
    is_tiered               BOOLEAN DEFAULT FALSE,
    min_spend_per_slip      NUMERIC(12, 2) DEFAULT 0,
    max_spend_per_slip      NUMERIC(12, 2),
    payment_mode            VARCHAR(20) DEFAULT 'ANY' CHECK (payment_mode IN ('ANY', 'FULL_ONLY', 'INSTALLMENT_ONLY')),
    currency_scope          VARCHAR(20) DEFAULT 'THB_DOMESTIC' CHECK (currency_scope IN (
                                'ANY', 'THB_DOMESTIC', 'THB_FOREIGN_MERCHANT', 'NON_THB_FOREIGN'
                            )),
    requires_birthday_month BOOLEAN DEFAULT FALSE,
    requires_selected_cat   BOOLEAN DEFAULT FALSE,
    day_of_week_mask        SMALLINT[],
    requires_regular_price  BOOLEAN DEFAULT FALSE,
    requires_registration   BOOLEAN DEFAULT FALSE,
    registration_channel    VARCHAR(60),
    registration_code       VARCHAR(30),
    priority_override       INT DEFAULT 0,
    notes                   TEXT,
    extra_conditions        JSONB DEFAULT '{}'::jsonb,
    updated_at              TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS budny.card_rule_tiers (
    id                  SERIAL PRIMARY KEY,
    rule_id             INT NOT NULL REFERENCES budny.card_rules(id) ON DELETE CASCADE,
    min_spend           NUMERIC(12, 2) NOT NULL,
    max_spend           NUMERIC(12, 2),
    reward_fixed_thb    NUMERIC(10, 2),
    reward_rate_pct     NUMERIC(6, 3)
);

CREATE TABLE IF NOT EXISTS budny.card_rule_scopes (
    id                  SERIAL PRIMARY KEY,
    rule_id             INT NOT NULL REFERENCES budny.card_rules(id) ON DELETE CASCADE,
    scope_polarity      VARCHAR(10) NOT NULL DEFAULT 'INCLUDE' CHECK (scope_polarity IN ('INCLUDE', 'EXCLUDE')),
    category_id         INT REFERENCES budny.categories(id) ON DELETE CASCADE,
    merchant_id         INT REFERENCES budny.merchants(id) ON DELETE CASCADE,
    payment_channel_id  INT REFERENCES budny.payment_channels(id) ON DELETE CASCADE,
    mcc_code            VARCHAR(10)
);


-- ============================================================================
-- 4. USER STRATEGIES, WALLET, BINDINGS & TRACKERS
-- ============================================================================
CREATE TABLE IF NOT EXISTS budny.user_strategies (
    id                          SERIAL PRIMARY KEY,
    user_id                     INT NOT NULL REFERENCES budny.users(id) ON DELETE CASCADE,
    name                        VARCHAR(80) NOT NULL,
    is_active                   BOOLEAN DEFAULT FALSE,
    strategy_mode               VARCHAR(30) NOT NULL CHECK (strategy_mode IN (
                                    'BALANCED_EFFECTIVE_VALUE',
                                    'CASHBACK_FIRST',
                                    'POINTS_FIRST',
                                    'FEE_WAIVER_PUSH',
                                    'INSURANCE_SAFETY_FIRST'
                                )),
    instant_discount_weight     NUMERIC(4, 2) DEFAULT 1.15,
    cashback_weight             NUMERIC(4, 2) DEFAULT 1.10,
    points_weight               NUMERIC(4, 2) DEFAULT 1.00,
    coupon_weight               NUMERIC(4, 2) DEFAULT 0.90,
    waiver_boost_pct            NUMERIC(5, 2) DEFAULT 0.25,
    only_carried_cards_in_store BOOLEAN DEFAULT FALSE,
    ignore_unregistered_promos  BOOLEAN DEFAULT FALSE,
    updated_at                  TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE (user_id, name)
);

CREATE TABLE IF NOT EXISTS budny.user_currency_valuations (
    id              SERIAL PRIMARY KEY,
    user_id         INT NOT NULL REFERENCES budny.users(id) ON DELETE CASCADE,
    currency_id     INT NOT NULL REFERENCES budny.reward_currencies(id) ON DELETE CASCADE,
    valuation_mode  VARCHAR(20) DEFAULT 'NORMAL' CHECK (valuation_mode IN ('NORMAL', 'PROMO_FLASH_DEAL', 'MILEAGE', 'CUSTOM')),
    thb_per_unit    NUMERIC(10, 4) NOT NULL,
    UNIQUE (user_id, currency_id)
);

CREATE TABLE IF NOT EXISTS budny.user_cards (
    id                      SERIAL PRIMARY KEY,
    user_id                 INT NOT NULL REFERENCES budny.users(id) ON DELETE CASCADE,
    card_id                 INT NOT NULL REFERENCES budny.credit_cards(id) ON DELETE CASCADE,
    nickname                VARCHAR(80),
    is_owned                BOOLEAN DEFAULT TRUE,
    is_carried              BOOLEAN DEFAULT TRUE,
    billing_cycle_day       SMALLINT CHECK (billing_cycle_day BETWEEN 1 AND 31),
    card_anniversary_month  SMALLINT CHECK (card_anniversary_month BETWEEN 1 AND 12),
    selected_category_id    INT REFERENCES budny.categories(id) ON DELETE SET NULL,
    prioritize_for_waiver   BOOLEAN DEFAULT FALSE,
    ytd_spend_thb           NUMERIC(12, 2) DEFAULT 0,
    ytd_tx_count            INT DEFAULT 0,
    custom_image_url        TEXT,
    sort_order              INT DEFAULT 0,
    UNIQUE (user_id, card_id)
);

CREATE TABLE IF NOT EXISTS budny.user_service_bindings (
    id                  SERIAL PRIMARY KEY,
    user_id             INT NOT NULL REFERENCES budny.users(id) ON DELETE CASCADE,
    service_name        VARCHAR(100) NOT NULL,
    merchant_id         INT REFERENCES budny.merchants(id) ON DELETE SET NULL,
    payment_channel_id  INT REFERENCES budny.payment_channels(id) ON DELETE SET NULL,
    bound_user_card_id  INT REFERENCES budny.user_cards(id) ON DELETE SET NULL,
    backup_user_card_id INT REFERENCES budny.user_cards(id) ON DELETE SET NULL,
    binding_type        VARCHAR(25) CHECK (binding_type IN ('AUTO_RECURRING', 'SAVED_CHECKOUT', 'WALLET_LINK')),
    est_monthly_spend   NUMERIC(10, 2),
    last_verified_at    DATE,
    notes               TEXT,
    UNIQUE (user_id, service_name)
);

CREATE TABLE IF NOT EXISTS budny.user_promo_registrations (
    id              SERIAL PRIMARY KEY,
    user_card_id    INT NOT NULL REFERENCES budny.user_cards(id) ON DELETE CASCADE,
    rule_id         INT NOT NULL REFERENCES budny.card_rules(id) ON DELETE CASCADE,
    registered_at   TIMESTAMPTZ DEFAULT NOW(),
    status          VARCHAR(20) DEFAULT 'REGISTERED' CHECK (status IN ('PENDING', 'REGISTERED', 'EXPIRED')),
    UNIQUE (user_card_id, rule_id)
);

CREATE TABLE IF NOT EXISTS budny.user_cap_usage (
    id              SERIAL PRIMARY KEY,
    user_card_id    INT NOT NULL REFERENCES budny.user_cards(id) ON DELETE CASCADE,
    cap_group_id    INT NOT NULL REFERENCES budny.card_cap_groups(id) ON DELETE CASCADE,
    period_key      VARCHAR(20) NOT NULL,
    used_value      NUMERIC(12, 2) DEFAULT 0,
    is_cap_full     BOOLEAN DEFAULT FALSE,
    updated_at      TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE (user_card_id, cap_group_id, period_key)
);


-- ============================================================================
-- 5. INDEXES
-- ============================================================================
CREATE UNIQUE INDEX IF NOT EXISTS uq_budny_user_active_strategy
    ON budny.user_strategies (user_id)
    WHERE is_active = TRUE;

CREATE INDEX IF NOT EXISTS idx_budny_otp_recipient_active
    ON budny.auth_otp_challenges (lower(recipient), purpose, created_at DESC)
    WHERE consumed_at IS NULL AND invalidated_at IS NULL;

CREATE INDEX IF NOT EXISTS idx_budny_otp_expires_at
    ON budny.auth_otp_challenges (expires_at);

CREATE INDEX IF NOT EXISTS idx_budny_sessions_user
    ON budny.auth_sessions (user_id, expires_at);

CREATE INDEX IF NOT EXISTS idx_budny_card_rules_card_dates
    ON budny.card_rules (card_id, effective_date, expiry_date);

CREATE INDEX IF NOT EXISTS idx_budny_card_rules_expiry
    ON budny.card_rules (expiry_date)
    WHERE expiry_date IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_budny_rule_scopes_rule_id
    ON budny.card_rule_scopes (rule_id);

CREATE INDEX IF NOT EXISTS idx_budny_rule_scopes_lookup
    ON budny.card_rule_scopes (merchant_id, category_id, payment_channel_id);

CREATE INDEX IF NOT EXISTS idx_budny_user_cards_user_id
    ON budny.user_cards (user_id);

CREATE INDEX IF NOT EXISTS idx_budny_service_bindings_user
    ON budny.user_service_bindings (user_id, bound_user_card_id);


-- ============================================================================
-- 6. APPLICATION VIEWS (security_invoker = true, explicit columns)
-- ============================================================================
CREATE OR REPLACE VIEW budny.v_active_card_rules
WITH (security_invoker = true) AS
SELECT
    r.id                    AS rule_id,
    r.card_id,
    cc.code                 AS card_code,
    cc.issuer_bank,
    cc.card_name,
    cc.network,
    cc.fx_fee_pct,
    cc.dcc_fee_pct,
    r.cap_group_id,
    cg.code                 AS cap_group_code,
    cg.cap_basis,
    cg.cap_value,
    cg.reset_period,
    r.title,
    r.rule_type,
    r.rule_source,
    r.effective_date,
    r.expiry_date,
    CASE
        WHEN r.expiry_date IS NOT NULL
        THEN (r.expiry_date - CURRENT_DATE)
    END                     AS days_until_expiry,
    rc.code                 AS reward_currency_code,
    rc.default_thb_value,
    r.rate_pct,
    r.points_per_unit,
    r.spend_unit_thb,
    r.fixed_reward_thb,
    r.installment_months,
    r.is_tiered,
    r.min_spend_per_slip,
    r.max_spend_per_slip,
    r.payment_mode,
    r.currency_scope,
    r.requires_birthday_month,
    r.requires_selected_cat,
    r.day_of_week_mask,
    r.requires_regular_price,
    r.requires_registration,
    r.registration_channel,
    r.registration_code,
    r.priority_override,
    r.notes,
    r.extra_conditions,
    r.rule_code,
    cc.supports_selectable_cat
FROM budny.card_rules r
JOIN budny.credit_cards cc ON cc.id = r.card_id
LEFT JOIN budny.card_cap_groups cg ON cg.id = r.cap_group_id
LEFT JOIN budny.reward_currencies rc ON rc.id = r.reward_currency_id
WHERE cc.is_active = TRUE;

CREATE OR REPLACE VIEW budny.v_user_wallet_overview
WITH (security_invoker = true) AS
SELECT
    uc.id                   AS user_card_id,
    uc.user_id,
    uc.card_id,
    cc.code                 AS card_code,
    cc.issuer_bank,
    cc.card_name,
    cc.network,
    COALESCE(uc.nickname, cc.card_name) AS display_card_label,
    uc.is_owned,
    uc.is_carried,
    uc.billing_cycle_day,
    uc.card_anniversary_month,
    uc.selected_category_id,
    cat.code                AS selected_category_code,
    cat.name                AS selected_category_name,
    uc.prioritize_for_waiver,
    uc.ytd_spend_thb,
    cc.waiver_spend_target,
    CASE
        WHEN cc.waiver_spend_target IS NOT NULL AND cc.waiver_spend_target > 0
        THEN GREATEST(cc.waiver_spend_target - uc.ytd_spend_thb, 0)
    END                     AS remaining_waiver_spend_thb,
    uc.ytd_tx_count,
    cc.waiver_tx_target,
    CASE
        WHEN cc.waiver_tx_target IS NOT NULL
        THEN GREATEST(cc.waiver_tx_target - uc.ytd_tx_count, 0)
    END                     AS remaining_waiver_tx_count,
    COALESCE(uc.custom_image_url, cc.image_url) AS effective_image_url,
    uc.sort_order,
    u.username,
    cc.supports_selectable_cat,
    cc.annual_fee_thb,
    cc.fx_fee_pct,
    cc.dcc_fee_pct
FROM budny.user_cards uc
JOIN budny.users u ON u.id = uc.user_id
JOIN budny.credit_cards cc ON cc.id = uc.card_id
LEFT JOIN budny.categories cat ON cat.id = uc.selected_category_id
WHERE cc.is_active = TRUE;

CREATE OR REPLACE VIEW budny.v_user_service_bindings
WITH (security_invoker = true) AS
SELECT
    usb.id                  AS binding_id,
    usb.user_id,
    usb.service_name,
    usb.binding_type,
    usb.est_monthly_spend,
    usb.last_verified_at,
    usb.notes,
    m.id                    AS merchant_id,
    m.code                  AS merchant_code,
    m.name                  AS merchant_name,
    m.is_foreign_registered,
    pc.id                   AS payment_channel_id,
    pc.code                 AS payment_channel_code,
    pc.name                 AS payment_channel_name,
    pc.is_ewallet,
    usb.bound_user_card_id,
    bcc.card_name           AS bound_card_name,
    usb.backup_user_card_id,
    fcc.card_name           AS backup_card_name
FROM budny.user_service_bindings usb
LEFT JOIN budny.merchants m ON m.id = usb.merchant_id
LEFT JOIN budny.payment_channels pc ON pc.id = usb.payment_channel_id
LEFT JOIN budny.user_cards buc ON buc.id = usb.bound_user_card_id
LEFT JOIN budny.credit_cards bcc ON bcc.id = buc.card_id
LEFT JOIN budny.user_cards fuc ON fuc.id = usb.backup_user_card_id
LEFT JOIN budny.credit_cards fcc ON fcc.id = fuc.card_id;

CREATE OR REPLACE VIEW budny.v_user_cap_status
WITH (security_invoker = true) AS
SELECT
    ucu.id                  AS cap_usage_id,
    uc.user_id,
    ucu.user_card_id,
    cc.card_name,
    ucu.cap_group_id,
    cg.code                 AS cap_group_code,
    cg.name                 AS cap_group_name,
    cg.cap_basis,
    cg.cap_value,
    cg.reset_period,
    ucu.period_key,
    ucu.used_value,
    GREATEST(cg.cap_value - ucu.used_value, 0) AS remaining_value,
    ucu.is_cap_full,
    ucu.updated_at
FROM budny.user_cap_usage ucu
JOIN budny.user_cards uc ON uc.id = ucu.user_card_id
JOIN budny.credit_cards cc ON cc.id = uc.card_id
JOIN budny.card_cap_groups cg ON cg.id = ucu.cap_group_id;

CREATE OR REPLACE VIEW budny.v_promo_lifecycle
WITH (security_invoker = true) AS
SELECT
    r.id                    AS rule_id,
    cc.card_name,
    r.title,
    r.rule_type,
    r.rule_source,
    r.effective_date,
    r.expiry_date,
    CASE
        WHEN r.expiry_date IS NULL THEN 'ONGOING'
        WHEN r.expiry_date >= CURRENT_DATE AND r.expiry_date <= CURRENT_DATE + INTERVAL '14 days' THEN 'EXPIRING_SOON'
        WHEN r.expiry_date >= CURRENT_DATE THEN 'ACTIVE'
        WHEN r.expiry_date < CURRENT_DATE - INTERVAL '3 months' THEN 'ELIGIBLE_FOR_CLEANUP'
        ELSE 'EXPIRED_RECENT'
    END                     AS lifecycle_status
FROM budny.card_rules r
JOIN budny.credit_cards cc ON cc.id = r.card_id;
