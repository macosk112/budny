import type { BootstrapPayload, Merchant, StrategyMode } from "./types";

export type UiLang = "th" | "en";

export function getUiLang(payload?: BootstrapPayload | null): UiLang {
  return payload?.user.ui_preferences.lang === "en" ? "en" : "th";
}

export const CATEGORY_SHORT_LABELS: Record<string, { th: string; en: string }> = {
  ALL: { th: "ทั้งหมด", en: "All" },
  COMMUTE: { th: "เดินทาง", en: "Commute" },
  SHOPPING: { th: "ช้อปปิ้ง", en: "Shopping" },
  DINING: { th: "อาหาร", en: "Dining" },
  ENTERTAINMENT: { th: "บันเทิง", en: "Entertainment" },
  IT_CLOUD: { th: "ไอที & แอป", en: "IT & Apps" },
  TRAVEL_HEALTH: { th: "เที่ยว & สุขภาพ", en: "Travel & Health" },
  FOREIGN_FX: { th: "ต่างประเทศ", en: "Overseas FX" },
  AIRPORT_LOUNGE: { th: "เลานจ์", en: "Lounge" },
  UTILITY_TELCO: { th: "บิล & มือถือ", en: "Bills" },
  INSURANCE: { th: "ประกัน", en: "Insurance" },
  GENERAL: { th: "ทั่วไป", en: "General" },
  UP2ME_TRAVEL: { th: "ท่องเที่ยว", en: "Travel" },
  UP2ME_HEALTH: { th: "สุขภาพ", en: "Health" },
  UP2ME_ENT_IT: { th: "บันเทิง & ไอที", en: "Ent. & IT" },
  UP2ME_SHOPPING: { th: "ช้อปปิ้ง", en: "Shopping" },
};

export function getCategoryShortLabel(
  code: string,
  fallbackName: string,
  lang: UiLang
): string {
  const mapped = CATEGORY_SHORT_LABELS[code];
  if (mapped) return mapped[lang];
  return fallbackName
    .replace(/^UP2ME:\s*/i, "")
    .replace(/\s*\([^)]*\)\s*$/, "")
    .trim();
}

export const PARENT_GROUP_LABELS_I18N: Record<string, { th: string; en: string }> = {
  AIRLINE: { th: "สายการบิน & ขนส่ง", en: "Airlines & Transit" },
  CAFE_DESSERT: { th: "คาเฟ่ & ของหวาน", en: "Cafes & Desserts" },
  CAR_RENTAL: { th: "รถเช่า & รับส่งสนามบิน", en: "Car Rental & Transfers" },
  DINING_CHIDLOM: { th: "ร้านอาหารย่านชิดลม / เซ็นทรัล", en: "Chidlom / Central Dining" },
  DINING_JP: { th: "ร้านอาหารญี่ปุ่น", en: "Japanese Dining" },
  DINING_TH_CN: { th: "ร้านอาหารไทย & จีน", en: "Thai & Chinese Dining" },
  DINING_VENUE: { th: "ศูนย์อาหาร & แหล่งรวมร้าน", en: "Food Courts & Dining Venues" },
  DINING_WEST: { th: "ร้านอาหารตะวันตก & นานาชาติ", en: "Western & International" },
  FASTFOOD: { th: "ฟาสต์ฟู้ด", en: "Fast Food" },
  FOOD_DELIVERY: { th: "เดลิเวอรีอาหาร", en: "Food Delivery" },
  FURNITURE: { th: "เฟอร์นิเจอร์ & ของแต่งบ้าน", en: "Furniture & Decor" },
  HOME_IMPROVEMENT: { th: "วัสดุ & ซ่อมแซมบ้าน", en: "Home Improvement" },
  HOSPITAL: { th: "โรงพยาบาล & ศูนย์การแพทย์", en: "Hospitals & Medical" },
  HOTEL: { th: "โรงแรม & รีสอร์ต", en: "Hotels & Resorts" },
  HOTEL_DINING: { th: "ห้องอาหารโรงแรม", en: "Hotel Dining" },
  INSURANCE: { th: "บริษัทประกัน", en: "Insurance Providers" },
  OTA: { th: "แอปจองเที่ยว & โรงแรม", en: "Travel & Hotel OTAs" },
  OVERSEAS_HK_MO: { th: "สิทธิพิเศษฮ่องกง & มาเก๊า", en: "Hong Kong & Macau Perks" },
  OVERSEAS_JP: { th: "สิทธิพิเศษญี่ปุ่น", en: "Japan Perks" },
  STREAMING: { th: "สตรีมมิ่ง & แอปบันเทิง", en: "Streaming & Apps" },
  TELCO: { th: "เครือข่ายมือถือ & อินเทอร์เน็ต", en: "Mobile & Internet" },
  WATER_PARK: { th: "สวนน้ำ & สถานบันเทิง", en: "Water Parks & Attractions" },
  OTHER: { th: "ร้านค้าอื่นๆ ที่ร่วมโปร", en: "Other Promo Merchants" },
};

export const MERCHANT_EN_LABELS: Record<string, { name: string; subtitle?: string }> = {
  PTT: { name: "PTT Station", subtitle: "PTT gas stations" },
  BANGCHAK: { name: "Bangchak", subtitle: "Bangchak gas stations" },
  MRT_EMV: { name: "MRT (EMV)", subtitle: "Blue / Purple Line contactless" },
  BTS: { name: "BTS Skytrain", subtitle: "LINE Pay / Rabbit Rewards" },
  GRAB: { name: "Grab", subtitle: "GrabCar / GrabBike / GrabMart" },
  SEVEN_ELEVEN: { name: "7-Eleven", subtitle: "In-store & ALL ONLINE" },
  WATSONS: { name: "Watsons", subtitle: "In-store & Watsons Online" },
  HOMEPRO: { name: "HomePro", subtitle: "In-store & HomePro Online" },
  IKEA: { name: "IKEA", subtitle: "IKEA & home furnishing" },
  THE_MALL_DEPT: {
    name: "The Mall Department Store",
    subtitle: "The Mall / Emporium / EmQuartier / Emsphere / Paragon",
  },
  GOURMET_MARKET: {
    name: "Gourmet Market / Home Fresh Mart",
    subtitle: "The Mall Group supermarkets",
  },
  POWER_MALL: {
    name: "Power Mall",
    subtitle: "The Mall Group electronics",
  },
  SHOPEE_LAZADA_TIKTOK: {
    name: "Online Shopping",
    subtitle: "Shopee / Lazada / TikTok Shop",
  },
  OTHER_DEPT_STORE: {
    name: "Department Store (General)",
    subtitle: "Non-The Mall department stores",
  },
  OTHER_SUPERMARKET: {
    name: "Supermarket (General)",
    subtitle: "Tops / Villa / Lotus's / Big C",
  },
  MAKRO: { name: "Makro / Makro PRO", subtitle: "In-store & online" },
  CAFE_AMAZON: { name: "Café Amazon", subtitle: "Coffee & beverages" },
  GRABFOOD: { name: "GrabFood", subtitle: "Food delivery on Grab app" },
  GENERAL_RESTAURANT: {
    name: "Restaurants & Cafes (General)",
    subtitle: "Dining / Bakery / Fast food",
  },
  YOUTUBE_PREMIUM: {
    name: "YouTube Premium",
    subtitle: "YouTube subscription",
  },
  STREAMING_APPS: {
    name: "Streaming & Subscriptions",
    subtitle: "Netflix / Spotify / Disney+",
  },
  SF_CINEMA: {
    name: "SF Cinema",
    subtitle: "SF theaters (excl. Emprive')",
  },
  MAJOR_GAMING: {
    name: "Major Cineplex & Gaming",
    subtitle: "Other cinemas & game top-ups",
  },
  GOOGLE_AI_PRO: {
    name: "AI & Monthly Apps (App Store / Google Play)",
    subtitle: "Gemini / ChatGPT / iCloud+ / Google One (THB foreign • Direct/EEA may not earn x5)",
  },
  GOOGLE_CLOUD: {
    name: "Cloud / Hosting & Direct Web Software",
    subtitle: "Google Cloud / AWS / Adobe / Microsoft 365 / Vercel (THB foreign • Check Non-THB for USD)",
  },
  AIRLINES_GENERAL: {
    name: "Airlines & Transit (General)",
    subtitle: "Other airlines / rail / bus",
  },
  FOREIGN_NON_THB: {
    name: "Foreign Currency (Non-THB)",
    subtitle: "Overseas POS / foreign currency sites",
  },
  GENERAL_INSURANCE: {
    name: "Insurance Premiums (Life / Health / Auto)",
    subtitle: "Excludes Unit Linked",
  },
  GENERAL_DOMESTIC: {
    name: "General Domestic Spend",
    subtitle: "Standard THB merchants",
  },
  HOSPITAL_CLINIC: {
    name: "Hospitals & Clinics",
    subtitle: "Hospitals / Clinics / Spa / Fitness",
  },
  MIRACLE_LOUNGE_BKK: {
    name: "Miracle Lounge Suvarnabhumi (BKK)",
    subtitle: "International departure, BKK Airport",
  },
  MIRACLE_LOUNGE_DMK: {
    name: "Miracle Lounge Don Mueang (DMK)",
    subtitle: "Don Mueang Airport (eligible cards only)",
  },
  CORAL_LOUNGE_TH: {
    name: "The Coral Executive Lounge (Thailand)",
    subtitle: "BKK / DMK / CNX / HKT / regional",
  },
  LOUNGEKEY_GLOBAL: {
    name: "LoungeKey (Global)",
    subtitle: "Participating overseas airports (excl. TH & JP/HI)",
  },
  JCB_LOUNGE_JP_HI: {
    name: "JCB Airport Lounge (Japan & Hawaii)",
    subtitle: "Major JP & Honolulu airports (show physical card)",
  },
  DRAGONPASS_GLOBAL: {
    name: "DragonPass (Global)",
    subtitle: "Overseas spend campaign privilege",
  },
  THAI_WATSADU: {
    name: "Thai Watsadu",
    subtitle: "Construction & home supplies",
  },
  HOSP_BUMRUNGRAD: {
    name: "Bumrungrad Hospital",
    subtitle: "Bumrungrad International Hospital",
  },
  HOSP_SIPH: {
    name: "Siriraj Piyamaharajkarun (SiPH)",
    subtitle: "SiPH Medical Center",
  },
  HOSP_SAMITIVEJ: {
    name: "Samitivej Hospital Group",
    subtitle: "Srinakarin / Sukhumvit / Thonburi / Chinatown / Sriracha / Chonburi",
  },
  SHOPEE: { name: "Shopee", subtitle: "Shopee app / Shopee Mall" },
  LAZADA: { name: "Lazada", subtitle: "Lazada app & website" },
  SUSHIRO: { name: "SUSHIRO", subtitle: "Participating branches" },
  MO_MO_PARADISE: { name: "Mo-Mo-Paradise", subtitle: "Shabu / Sukiyaki" },
  AIA_INSURANCE: { name: "AIA", subtitle: "AIA insurance premiums" },
  AGODA: { name: "Agoda", subtitle: "Hotels & flights booking" },
  BOOKING_COM: { name: "Booking.com", subtitle: "Accommodation booking" },
  TRIP_COM: { name: "Trip.com", subtitle: "Hotels & flights (THB)" },
  LINE_MAN: { name: "LINE MAN", subtitle: "Food delivery & services" },
  NETFLIX: { name: "Netflix", subtitle: "Netflix streaming" },
  PS_OISHI_GROUP: {
    name: "OISHI Group (Grand / Eaterium / Buffet / Ramen / Biztoro / Shabushi)",
    subtitle: "Oishi Grand, Eaterium, Eatzakaya, Buffet, Ramen, Biztoro, Shabushi",
  },
  PS_MK: { name: "MK Restaurant", subtitle: "MK Suki" },
  PS_AFTER_YOU: { name: "After You", subtitle: "Dessert café" },
};

export function getMerchantDisplay(
  merchant: Merchant,
  lang: UiLang
): { name: string; subtitle: string | null } {
  if (lang === "en") {
    const ov = MERCHANT_EN_LABELS[merchant.code];
    if (ov) {
      return {
        name: ov.name,
        subtitle: ov.subtitle ?? merchant.subtitle,
      };
    }
  }
  return { name: merchant.name, subtitle: merchant.subtitle };
}

export const STRATEGY_CHIP_LABELS_I18N: Record<
  StrategyMode,
  { th: string; en: string; badgeClass: string }
> = {
  BALANCED_EFFECTIVE_VALUE: {
    th: "⚖️ สมดุลมูลค่าจริง",
    en: "⚖️ Balanced Value",
    badgeClass: "badge-mint",
  },
  CASHBACK_FIRST: {
    th: "💰 เน้นเงินคืน",
    en: "💰 Cashback First",
    badgeClass: "badge-green",
  },
  POINTS_FIRST: {
    th: "✨ เน้นพ้อยท์",
    en: "✨ Points First",
    badgeClass: "badge-purple",
  },
  FEE_WAIVER_PUSH: {
    th: "🎯 ปั้นยอดเวฟ",
    en: "🎯 Fee Waiver Push",
    badgeClass: "badge-promo",
  },
  INSURANCE_SAFETY_FIRST: {
    th: "🛡️ เน้นประกัน",
    en: "🛡️ Insurance First",
    badgeClass: "badge-info",
  },
};

export const STRATEGY_MODES_I18N: Array<{
  mode: StrategyMode;
  emoji: string;
  th: { title: string; desc: string };
  en: { title: string; desc: string };
}> = [
  {
    mode: "BALANCED_EFFECTIVE_VALUE",
    emoji: "⚖️",
    th: {
      title: "สมดุลตามมูลค่าจริง",
      desc: "เทียบทุกสิทธิประโยชน์เป็น % เงินบาทตามน้ำหนักที่ตั้งไว้",
    },
    en: {
      title: "Balanced Effective Value",
      desc: "Compares all rewards as % THB value using your configured weights",
    },
  },
  {
    mode: "CASHBACK_FIRST",
    emoji: "💰",
    th: {
      title: "เน้นเงินคืน & ส่วนลดทันที",
      desc: "ให้น้ำหนักเงินคืนและส่วนลดหน้าบัตรสูงกว่าคะแนนสะสม",
    },
    en: {
      title: "Cashback & Instant Discount",
      desc: "Prioritizes cashback and instant discounts over reward points",
    },
  },
  {
    mode: "POINTS_FIRST",
    emoji: "✨",
    th: {
      title: "เน้นเก็บพ้อยท์",
      desc: "ดันบัตรที่ได้คะแนนสะสมสูง (POINTX, M Point, กรุงศรี พอยต์) ขึ้นก่อน",
    },
    en: {
      title: "Points Maximizer",
      desc: "Boosts high-earning points cards (POINTX, M Point, Krungsri Point)",
    },
  },
  {
    mode: "FEE_WAIVER_PUSH",
    emoji: "🎯",
    th: {
      title: "เน้นปั้นยอดเวฟค่าธรรมเนียม",
      desc: "บวกคะแนนโบนัสให้บัตรที่ยังรูดไม่ครบเกณฑ์เวฟรายปี",
    },
    en: {
      title: "Fee Waiver Push",
      desc: "Adds bonus priority to cards that still need spend to waive annual fees",
    },
  },
  {
    mode: "INSURANCE_SAFETY_FIRST",
    emoji: "🛡️",
    th: {
      title: "เน้นประกันและความคุ้มครอง",
      desc: "ดันบัตรที่มีประกันเดินทางหรือประกันช้อปออนไลน์ขึ้นก่อน",
    },
    en: {
      title: "Insurance & Safety First",
      desc: "Prioritizes cards with travel or online purchase protection",
    },
  },
];
