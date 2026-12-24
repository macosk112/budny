export type StrategyMode =
  | "BALANCED_EFFECTIVE_VALUE"
  | "CASHBACK_FIRST"
  | "POINTS_FIRST"
  | "FEE_WAIVER_PUSH"
  | "INSURANCE_SAFETY_FIRST";

export type ValuationMode = "NORMAL" | "PROMO_FLASH_DEAL" | "MILEAGE" | "CUSTOM";

export type RuleType =
  | "CASHBACK"
  | "POINTS"
  | "INSTANT_DISCOUNT"
  | "FIXED_COUPON"
  | "INSTALLMENT_0_PCT"
  | "NON_SPEND_PERK"
  | "INSURANCE"
  | "EXCLUSION";

export type RuleSource = "PERMANENT_BASE" | "PERMANENT_PERK" | "CAMPAIGN_PROMO";
export type PaymentMode = "ANY" | "FULL_ONLY" | "INSTALLMENT_ONLY";
export type CurrencyScope = "ANY" | "THB_DOMESTIC" | "THB_FOREIGN_MERCHANT" | "NON_THB_FOREIGN";

export interface UiPreferences {
  use_web_images: boolean;
  category_order: string[];
  merchant_order: Record<string, string[]>;
  simulate_birthday_month: boolean;
  lang?: "th" | "en";
}

export interface UserProfile {
  id: number;
  username: string;
  display_name: string | null;
  birth_month: number | null;
  ui_preferences: UiPreferences;
}

export interface RewardCurrency {
  id: number;
  code: string;
  name: string;
  default_thb_value: number;
  points_expiry_years: number | null;
}

export interface UserStrategy {
  id: number;
  user_id: number;
  name: string;
  is_active: boolean;
  strategy_mode: StrategyMode;
  instant_discount_weight: number;
  cashback_weight: number;
  points_weight: number;
  coupon_weight: number;
  waiver_boost_pct: number;
  only_carried_cards_in_store: boolean;
  ignore_unregistered_promos: boolean;
}

export interface CurrencyValuation {
  id: number;
  user_id: number;
  currency_id: number;
  currency_code: string;
  currency_name: string;
  default_thb_value: number;
  valuation_mode: ValuationMode;
  thb_per_unit: number;
}

export interface WalletCard {
  user_card_id: number;
  user_id: number;
  card_id: number;
  card_code: string;
  issuer_bank: string;
  card_name: string;
  network: string;
  display_card_label: string;
  is_owned: boolean;
  is_carried: boolean;
  billing_cycle_day: number | null;
  card_anniversary_month: number | null;
  selected_category_id: number | null;
  selected_category_code: string | null;
  selected_category_name: string | null;
  prioritize_for_waiver: boolean;
  ytd_spend_thb: number;
  waiver_spend_target: number | null;
  remaining_waiver_spend_thb: number | null;
  ytd_tx_count: number;
  waiver_tx_target: number | null;
  remaining_waiver_tx_count: number | null;
  effective_image_url: string | null;
  custom_image_url: string | null;
  sort_order: number;
  username: string;
  supports_selectable_cat: boolean;
  annual_fee_thb: number;
  fx_fee_pct: number;
  dcc_fee_pct: number;
}

export interface Category {
  id: number;
  parent_id: number | null;
  code: string;
  name: string;
  emoji: string | null;
  sort_order: number;
  mcc_codes: string[] | null;
}

export interface Merchant {
  id: number;
  category_id: number | null;
  code: string;
  name: string;
  subtitle: string | null;
  parent_group: string | null;
  is_foreign_registered: boolean;
  default_currency: string;
  mcc_code: string | null;
  sort_order: number;
  is_featured?: boolean;
  search_keywords?: string | null;
}

export interface PaymentChannel {
  id: number;
  code: string;
  name: string;
  is_ewallet: boolean;
}

export interface CapGroup {
  id: number;
  card_id: number;
  code: string;
  name: string;
  cap_basis: "REWARD_AMOUNT" | "SPEND_AMOUNT" | "USAGE_COUNT";
  cap_value: number;
  reset_period: "DAILY" | "MONTHLY" | "BILLING_CYCLE" | "YEARLY" | "CAMPAIGN";
  effective_date: string;
  expiry_date: string | null;
}

export interface CapStatus {
  cap_usage_id: number;
  user_id: number;
  user_card_id: number;
  card_name: string;
  cap_group_id: number;
  cap_group_code: string;
  cap_group_name: string;
  cap_basis: string;
  cap_value: number;
  reset_period: string;
  period_key: string;
  used_value: number;
  remaining_value: number;
  is_cap_full: boolean;
  updated_at: string;
}

export interface ActiveCardRule {
  rule_id: number;
  rule_code: string | null;
  card_id: number;
  card_code: string;
  issuer_bank: string;
  card_name: string;
  network: string;
  fx_fee_pct: number;
  dcc_fee_pct: number;
  cap_group_id: number | null;
  cap_group_code: string | null;
  cap_basis: string | null;
  cap_value: number | null;
  reset_period: string | null;
  title: string;
  rule_type: RuleType;
  rule_source: RuleSource;
  effective_date: string;
  expiry_date: string | null;
  days_until_expiry: number | null;
  reward_currency_code: string | null;
  default_thb_value: number | null;
  rate_pct: number | null;
  points_per_unit: number | null;
  spend_unit_thb: number | null;
  fixed_reward_thb: number | null;
  installment_months: number | null;
  is_tiered: boolean;
  min_spend_per_slip: number;
  max_spend_per_slip: number | null;
  payment_mode: PaymentMode;
  currency_scope: CurrencyScope;
  requires_birthday_month: boolean;
  requires_selected_cat: boolean;
  day_of_week_mask: number[] | null;
  requires_regular_price: boolean;
  requires_registration: boolean;
  registration_channel: string | null;
  registration_code: string | null;
  priority_override: number;
  notes: string | null;
  supports_selectable_cat: boolean;
}

export interface RuleScope {
  id: number;
  rule_id: number;
  scope_polarity: "INCLUDE" | "EXCLUDE";
  category_id: number | null;
  merchant_id: number | null;
  payment_channel_id: number | null;
  mcc_code: string | null;
}

export interface PromoRegistration {
  id: number;
  user_card_id: number;
  rule_id: number;
  status: "PENDING" | "REGISTERED" | "EXPIRED";
  registered_at: string;
}

export interface ServiceBinding {
  binding_id: number;
  user_id: number;
  service_name: string;
  binding_type: string | null;
  est_monthly_spend: number | null;
  last_verified_at: string | null;
  notes: string | null;
  merchant_id: number | null;
  merchant_code: string | null;
  merchant_name: string | null;
  is_foreign_registered: boolean | null;
  payment_channel_id: number | null;
  payment_channel_code: string | null;
  payment_channel_name: string | null;
  is_ewallet: boolean | null;
  bound_user_card_id: number | null;
  bound_card_name: string | null;
  backup_user_card_id: number | null;
  backup_card_name: string | null;
}

export interface PromoLifecycle {
  rule_id: number;
  card_name: string;
  title: string;
  rule_type: RuleType;
  rule_source: RuleSource;
  effective_date: string;
  expiry_date: string | null;
  lifecycle_status: "ONGOING" | "EXPIRING_SOON" | "ACTIVE" | "ELIGIBLE_FOR_CLEANUP" | "EXPIRED_RECENT";
}

export interface BootstrapPayload {
  user: UserProfile;
  strategy: UserStrategy;
  valuations: CurrencyValuation[];
  currencies: RewardCurrency[];
  wallet: WalletCard[];
  categories: Category[];
  merchants: Merchant[];
  pinnedMerchantIds?: number[];
  paymentChannels: PaymentChannel[];
  capGroups: CapGroup[];
  capStatuses: CapStatus[];
  rules: ActiveCardRule[];
  ruleScopes: RuleScope[];
  registrations: PromoRegistration[];
  serviceBindings: ServiceBinding[];
  promoLifecycle: PromoLifecycle[];
  syncedAt: string;
}

export interface ScenarioCondition {
  targetDate: string; // e.g. '2026-12-17' or '2027-01-05'
  paymentMode: "FULL_ONLY" | "INSTALLMENT_ONLY";
  isRegularPrice: boolean;
  sampleSpendThb: number;
  paymentChannelCode: string | null;
  isInStore: boolean;
}

export interface ScoredCardResult {
  walletCard: WalletCard;
  primaryRule: ActiveCardRule | null;
  effectiveReturnPct: number;
  weightedScore: number;
  benefitLabel: string;
  shortCondition: string;
  warnings: string[];
  isExcluded: boolean;
  isPromotedDueToCap: boolean;
  registrationRequired: boolean;
  isRegistered: boolean;
  registrationCode: string | null;
  registrationChannel: string | null;
  notes: string[];
}
