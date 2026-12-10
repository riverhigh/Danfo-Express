import * as THREE from 'three';

export type BillboardSlot =
  | 'HIGHWAY'
  | 'TOLL_GATE'
  | 'BRIDGE_WATER'
  | 'BRT'
  | 'BUS_STOP'
  | 'MALL_NETWORK';

export const AD_CAMPAIGN_DURATION_DAYS = 7;

export interface BillboardAd {
  id: string;
  slot?: BillboardSlot;
  brandName: string;
  tagline: string;
  bgColor: string;
  textColor: string;
  accentColor: string;
  imageUrl?: string;
  distanceMarkerMeters: number;
  showLights?: boolean;
  /** Every ad campaign runs for strictly 7 in-game days */
  durationDays?: number;
  startDay?: number;
  expiresDay?: number;
  isPlayerCampaign?: boolean;
  dailyPayoutNaira?: number;
  dailyCred?: number;
}

export const BILLBOARD_UPDATED_EVENT = 'lagos-express-billboards-updated';
export const BILLBOARD_CACHE_READY_EVENT = 'lagos-express-billboard-cache-ready';

export const DEFAULT_BILLBOARDS: BillboardAd[] = [
  {
    id: 'ad-opay',
    slot: 'HIGHWAY',
    brandName: 'OPAY BEYOND BANKING',
    tagline: 'Instant Transfers • Zero Failure Rate • Save with OWealth',
    bgColor: '#16a34a',
    textColor: '#ffffff',
    accentColor: '#4ade80',
    distanceMarkerMeters: 450,
  },
  {
    id: 'ad-chowdeck',
    slot: 'HIGHWAY',
    brandName: 'CHOWDECK EXPRESS',
    tagline: 'Hot Smokey Jollof Delivered in 20 Mins Flat!',
    bgColor: '#ea580c',
    textColor: '#ffffff',
    accentColor: '#facc15',
    distanceMarkerMeters: 1100,
  },
  {
    id: 'ad-flutterwave',
    slot: 'HIGHWAY',
    brandName: 'FLUTTERWAVE PAYMENTS',
    tagline: 'Endless Possibilities • Global Commerce from Lagos',
    bgColor: '#f97316',
    textColor: '#ffffff',
    accentColor: '#fed7aa',
    distanceMarkerMeters: 1900,
  },
  {
    id: 'ad-indomie',
    slot: 'HIGHWAY',
    brandName: 'INDOMIE NOODLES',
    tagline: "Delicious Taste of Mama's Love • Super Pack Onion",
    bgColor: '#dc2626',
    textColor: '#ffffff',
    accentColor: '#facc15',
    distanceMarkerMeters: 2500,
  },
];

export const DEFAULT_TOLL_GATE_ADS: BillboardAd[] = [
  {
    id: 'toll-ad-muilox',
    slot: 'TOLL_GATE',
    brandName: 'CLUB MUILOX • LEKKI',
    tagline: 'VIP Nightlife Right Past the Toll Gate • Open Tonight!',
    bgColor: '#4c1d95',
    textColor: '#ffffff',
    accentColor: '#f472b6',
    distanceMarkerMeters: 7350,
    showLights: true,
  },
  {
    id: 'toll-ad-bangote',
    slot: 'TOLL_GATE',
    brandName: 'BANGOTE REFINERY & CEMENT',
    tagline: 'Powering Epe, Lekki & Nigeria • 650,000 BPD Complex',
    bgColor: '#14532d',
    textColor: '#ffffff',
    accentColor: '#facc15',
    distanceMarkerMeters: 7350,
    showLights: true,
  },
  {
    id: 'toll-ad-shpell',
    slot: 'TOLL_GATE',
    brandName: 'SHPELL PETROLEUM • V-POWER',
    tagline: 'Clean Synergy PMS & Diesel Right Past Chevron 2nd Toll Gate!',
    bgColor: '#991b1b',
    textColor: '#fef08a',
    accentColor: '#facc15',
    distanceMarkerMeters: 9235,
    showLights: true,
  },
];

const BRIDGE_WATER_BRAND_PRESETS: Array<Omit<BillboardAd, 'id' | 'slot' | 'distanceMarkerMeters'>> = [
  { brandName: 'MTN 5G LAGOS', tagline: 'Everywhere You Go • Blazing Fast Lagoon Coverage', bgColor: '#ca8a04', textColor: '#111827', accentColor: '#fef08a', showLights: true },
  { brandName: 'AIRTEL SMARTTRYBE', tagline: 'More Data, Better Hustle • 4G+ Island to Mainland', bgColor: '#b91c1c', textColor: '#ffffff', accentColor: '#fca5a5', showLights: true },
  { brandName: 'ZENITH BANK PLC', tagline: 'In Your Best Interest • EazyBanking Across Eko', bgColor: '#991b1b', textColor: '#ffffff', accentColor: '#facc15', showLights: true },
  { brandName: 'GTCO • SQUAD', tagline: 'Banking & Payments Built for Nigerian Founders', bgColor: '#c2410c', textColor: '#ffffff', accentColor: '#fed7aa', showLights: true },
  { brandName: 'PEAK MILK', tagline: 'It’s In You • Start Every Lagos Morning Strong', bgColor: '#1d4ed8', textColor: '#ffffff', accentColor: '#93c5fd', showLights: true },
  { brandName: 'MALTINA SHARING HAPPINESS', tagline: 'Rich Vitamins, Ice-Cold Refreshment in Traffic', bgColor: '#1e1b4b', textColor: '#ffffff', accentColor: '#fbbf24', showLights: true },
  { brandName: 'COWBELL OUR MILK', tagline: 'Nourishing Every Mainland & Island Family', bgColor: '#0369a1', textColor: '#ffffff', accentColor: '#7dd3fc', showLights: true },
  { brandName: 'MONIEPOINT MFB', tagline: 'Powering Dreams • Reliable POS Everywhere in Eko', bgColor: '#0f172a', textColor: '#ffffff', accentColor: '#38bdf8', showLights: true },
  { brandName: 'BANGOTE SUGAR & SALT', tagline: 'Pure Quality Across Every Market in Nigeria', bgColor: '#166534', textColor: '#ffffff', accentColor: '#fde047', showLights: true },
  { brandName: 'GLO UNLIMITED', tagline: 'Grandmasters of Data • Zero Buffering on 3MB', bgColor: '#15803d', textColor: '#ffffff', accentColor: '#86efac', showLights: true },
  { brandName: 'ACCESS BANK MORE', tagline: 'More Than Banking • Speed Through Lekki Toll', bgColor: '#0f766e', textColor: '#ffffff', accentColor: '#f97316', showLights: true },
  { brandName: 'LAGOS FERRY • LAGFERRY', tagline: 'Beat the Hold-Up • Ride the Lagoon Blue Line', bgColor: '#0284c7', textColor: '#ffffff', accentColor: '#facc15', showLights: true },
  { brandName: 'CHEVRON & TEXACO', tagline: 'Clean Fuel & Synthetic Engine Protection', bgColor: '#1e3a8a', textColor: '#ffffff', accentColor: '#ef4444', showLights: true },
  { brandName: 'TOTALENERGIES QUARTZ', tagline: 'Keep Your Danfo & Whip Running Cooler Longer', bgColor: '#be123c', textColor: '#ffffff', accentColor: '#fde047', showLights: true },
  { brandName: 'PAYSTACK COMMERCE', tagline: 'Modern Online & In-Store Checkout for Africa', bgColor: '#0c4a6e', textColor: '#ffffff', accentColor: '#22d3ee', showLights: true },
  { brandName: 'DANGOTE PORT & LOGISTICS', tagline: 'Moving West Africa Forward Day & Night', bgColor: '#1e293b', textColor: '#ffffff', accentColor: '#f59e0b', showLights: true },
  { brandName: 'TROPHY LAGER', tagline: 'Honourable Taste • Chill Responsibly After Your Shift', bgColor: '#065f46', textColor: '#ffffff', accentColor: '#fbbf24', showLights: true },
  { brandName: 'JUMIA NIGERIA', tagline: 'Everything You Need Delivered Express to Ikeja & VI', bgColor: '#ea580c', textColor: '#ffffff', accentColor: '#ffffff', showLights: true },
  { brandName: 'PIGGYVEST SAVINGS', tagline: 'Save & Invest Automatically • Build Your Empire', bgColor: '#1d4ed8', textColor: '#ffffff', accentColor: '#60a5fa', showLights: true },
  { brandName: 'KUDA • BANK OF THE FREE', tagline: 'Zero Card Maintenance • Free Transfers Daily', bgColor: '#581c87', textColor: '#ffffff', accentColor: '#c084fc', showLights: true },
  { brandName: 'STERLING ONE BANK', tagline: 'Green Energy, Trade & Real Estate Financing', bgColor: '#7f1d1d', textColor: '#ffffff', accentColor: '#fca5a5', showLights: true },
  { brandName: 'EKO HOTEL & SUITES', tagline: 'Luxury Stay, Ocean Views & Fine Dining in VI', bgColor: '#312e81', textColor: '#ffffff', accentColor: '#fbbf24', showLights: true },
  { brandName: 'CLUB MUILOX VIP', tagline: 'Exclusive Island Sound & Bottle Service Past Toll Gate', bgColor: '#4c1d95', textColor: '#ffffff', accentColor: '#f472b6', showLights: true },
  { brandName: 'CHECKERS CUSTARD', tagline: 'Creamy, Smooth Energy Before Morning Rush', bgColor: '#9a3412', textColor: '#ffffff', accentColor: '#fde047', showLights: true },
  { brandName: 'GIG LOGISTICS', tagline: 'Door-to-Door Cargo Across Mainland & Island', bgColor: '#27272a', textColor: '#ffffff', accentColor: '#ef4444', showLights: true },
  { brandName: 'UBA AFRICASH', tagline: 'Africa’s Global Bank • Fast FX & Business Credit', bgColor: '#991b1b', textColor: '#ffffff', accentColor: '#ffffff', showLights: true },
  { brandName: 'INNOSON MOTORS NIGERIA', tagline: 'Pride of African Roads • Tough Pickups & Coaches', bgColor: '#0f172a', textColor: '#ffffff', accentColor: '#22c55e', showLights: true },
  { brandName: 'PALMPAY NIGERIA', tagline: 'Smart Cashback on Airtime, NEPA & Fuel Bills', bgColor: '#4338ca', textColor: '#ffffff', accentColor: '#a78bfa', showLights: true },
  { brandName: 'GOLDEN PENNY PASTA', tagline: 'Feeding Lagos Hustlers Since Day One', bgColor: '#b45309', textColor: '#fef08a', accentColor: '#fef08a', showLights: true },
  { brandName: 'LAGOS EXPRESS MEDIA', tagline: 'Put Your Brand on Third Mainland • Book in My Ads App!', bgColor: '#09090b', textColor: '#ffffff', accentColor: '#facc15', showLights: true },
  { brandName: 'FLUTTERWAVE AFRICA', tagline: 'Endless Possibilities • Global Payments for Nigerian Businesses', bgColor: '#0a0e27', textColor: '#ffffff', accentColor: '#f59e0b', showLights: true },
  { brandName: 'FIRSTBANK NIGERIA', tagline: 'You First Since 1894 • FirstMobile & FastMonie Across Lagos', bgColor: '#002b5c', textColor: '#ffffff', accentColor: '#eab308', showLights: true },
  { brandName: 'PEPSI NAIJA REFRESH', tagline: 'No Chill Like Naija Chill • Grab Ice-Cold Longthroat', bgColor: '#1d4ed8', textColor: '#ffffff', accentColor: '#ef4444', showLights: true },
  { brandName: 'GUINNESS FOREIGN EXTRA', tagline: 'Black Shines Brightest • Enjoy Responsibly Off the Wheel', bgColor: '#111827', textColor: '#ffffff', accentColor: '#facc15', showLights: true },
  { brandName: 'INDOMIE BELLEFULL', tagline: 'No One Does It Better • Fuel Up Before Third Mainland', bgColor: '#b91c1c', textColor: '#ffffff', accentColor: '#fde047', showLights: true },
  { brandName: 'AIR PEACE AIRLINES', tagline: 'Fly London, Johannesburg & Abuja Direct from MMIA Ikeja', bgColor: '#0f172a', textColor: '#ffffff', accentColor: '#38bdf8', showLights: true },
  { brandName: 'SPAR NIGERIA HYPERMARKET', tagline: 'Better Choices Every Day • VI, Lekki & Ilupeju Stores', bgColor: '#15803d', textColor: '#ffffff', accentColor: '#ef4444', showLights: true },
  { brandName: 'FIDELITY BANK PLC', tagline: 'We Are Fidelity • We Keep Our Word on Mainland & Island', bgColor: '#1e3a8a', textColor: '#ffffff', accentColor: '#22c55e', showLights: true },
  { brandName: 'LAGOS RIDE • LAG-RIDE', tagline: 'Clean AC Sedans • Regulated Fares Across Every LGA', bgColor: '#1d4ed8', textColor: '#ffffff', accentColor: '#fbbf24', showLights: true },
  { brandName: 'AMSTEL MALTA', tagline: 'Live Life Golden • Zero Alcohol Malt Refreshment', bgColor: '#991b1b', textColor: '#ffffff', accentColor: '#facc15', showLights: true },
  { brandName: 'BOLT LAGOS EXPRESS', tagline: 'Tap, Ride & Earn • Low Commission Drives for Hustlers', bgColor: '#065f46', textColor: '#ffffff', accentColor: '#34d399', showLights: true },
  { brandName: 'BOKUAA SUPERMARKETS', tagline: 'Fresh Agege Bread, Gala & Groceries at 8 Lagos Stops!', bgColor: '#1e293b', textColor: '#ffffff', accentColor: '#f59e0b', showLights: true },
  { brandName: 'YOKOYA BUKKA PALACE', tagline: 'Authentic Firewood Amala, Abula & Pounded Yam Hot Daily', bgColor: '#7c2d12', textColor: '#fef08a', accentColor: '#fbbf24', showLights: true },
  { brandName: 'ACCESS PENSION & WEALTH', tagline: 'Retire Strong • Grow Your Naira With Automated Yields', bgColor: '#0f766e', textColor: '#ffffff', accentColor: '#a7f3d0', showLights: true },
  { brandName: 'PURPLE MARYLAND MALL', tagline: 'Luxury Shopping, Genesis Cinema & Ikorodu Rd Dining Hub', bgColor: '#3b0764', textColor: '#ffffff', accentColor: '#c084fc', showLights: true },
  { brandName: 'DANO FULL CREAM MILK', tagline: 'Go For It • Wholesome Dairy Nutrition Every Morning', bgColor: '#0284c7', textColor: '#ffffff', accentColor: '#fde047', showLights: true },
  { brandName: 'CHI EXOTIC NECTAR', tagline: 'Pineapple & Coconut Goodness • Ice Cold All Day', bgColor: '#166534', textColor: '#ffffff', accentColor: '#facc15', showLights: true },
  { brandName: 'LUSAKA TO LEKKI MOTORS', tagline: 'Certified Tokunbo & Brand-New Rides With Warranty', bgColor: '#18181b', textColor: '#ffffff', accentColor: '#38bdf8', showLights: true },
];

// 15 spacious illuminated billboards mounted on deep water pillars along the left (+X) Lagoon side of 3rd Mainland Bridge (~215m apart)
const SPACED_BRIDGE_INDICES = [0, 2, 4, 7, 9, 11, 14, 17, 21, 24, 28, 31, 35, 39, 44];
export const DEFAULT_BRIDGE_WATER_ADS: BillboardAd[] = SPACED_BRIDGE_INDICES.map((presetIdx, idx) => ({
  id: `tmb-water-${idx + 1}`,
  slot: 'BRIDGE_WATER',
  ...(BRIDGE_WATER_BRAND_PRESETS[presetIdx] || BRIDGE_WATER_BRAND_PRESETS[idx % BRIDGE_WATER_BRAND_PRESETS.length]),
  distanceMarkerMeters: Math.round(2260 + idx * 215), // z = 2260m to z = 5270m
}));

export const DEFAULT_BRT_ADS: BillboardAd[] = [
  {
    id: 'brt-ad-blueline',
    slot: 'BRT',
    brandName: 'LAGOS BRT EXPRESS',
    tagline: 'Beat Hold-Up Every Day • Custom BRT Coach Ads in My Ads App!',
    bgColor: '#0369a1',
    textColor: '#ffffff',
    accentColor: '#facc15',
    distanceMarkerMeters: 0,
    showLights: true,
  },
  {
    id: 'brt-ad-bangote',
    slot: 'BRT',
    brandName: 'BANGOTE REFINERY FUEL',
    tagline: 'Pure AGO & PMS From Epe Mega Refinery • Powering Lagos Transit',
    bgColor: '#14532d',
    textColor: '#ffffff',
    accentColor: '#4ade80',
    distanceMarkerMeters: 0,
    showLights: true,
  },
  {
    id: 'brt-ad-opay',
    slot: 'BRT',
    brandName: 'OPAY COWRY TAP',
    tagline: 'Tap & Ride Instantly Across Ikeja, Oshodi, TBS & Lekki',
    bgColor: '#065f46',
    textColor: '#ffffff',
    accentColor: '#facc15',
    distanceMarkerMeters: 0,
    showLights: true,
  },
];

export const DEFAULT_BUS_STOP_ADS: BillboardAd[] = [
  {
    id: 'busstop-ad-indomie',
    slot: 'BUS_STOP',
    brandName: 'INDOMIE ON THE GO',
    tagline: 'Hot Noodles at Every Stop • Upload Custom Bus Stop Ads in My Ads!',
    bgColor: '#991b1b',
    textColor: '#ffffff',
    accentColor: '#facc15',
    distanceMarkerMeters: 0,
    showLights: true,
  },
  {
    id: 'busstop-ad-mtn',
    slot: 'BUS_STOP',
    brandName: 'MTN 5G HOTSPOT',
    tagline: 'Blazing Fast Waiting Zone Wi-Fi Across All Lagos Bus Shelters',
    bgColor: '#ca8a04',
    textColor: '#111827',
    accentColor: '#fef08a',
    distanceMarkerMeters: 0,
    showLights: true,
  },
  {
    id: 'busstop-ad-moniepoint',
    slot: 'BUS_STOP',
    brandName: 'MONIEPOINT POS',
    tagline: 'Instant Transfers & Cashout Right Beside Your Bus Stop',
    bgColor: '#0f172a',
    textColor: '#ffffff',
    accentColor: '#38bdf8',
    distanceMarkerMeters: 0,
    showLights: true,
  },
];

export const DEFAULT_MALL_NETWORK_ADS: BillboardAd[] = [
  {
    id: 'mall-ad-purple-maryland',
    slot: 'MALL_NETWORK',
    brandName: 'PURPLE MARYLAND • LAGOS LUXURY',
    tagline: 'Genesis Cinemas • Shoprite U-Save • Essenza • The Place • Ikorodu Rd',
    bgColor: '#111317',
    textColor: '#ffffff',
    accentColor: '#a855f7',
    distanceMarkerMeters: 2708,
    showLights: true,
    durationDays: AD_CAMPAIGN_DURATION_DAYS,
    startDay: 1,
    expiresDay: 8,
  },
  {
    id: 'mall-ad-bangote',
    slot: 'MALL_NETWORK',
    brandName: 'BANGOTE CEMENT & EPE REFINERY',
    tagline: 'Building Nigeria’s Mega Bridges, Skylines & Clean Fuel · Nationwide',
    bgColor: '#14532d',
    textColor: '#ffffff',
    accentColor: '#facc15',
    distanceMarkerMeters: 2708,
    showLights: true,
    durationDays: AD_CAMPAIGN_DURATION_DAYS,
    startDay: 1,
    expiresDay: 8,
  },
  {
    id: 'mall-ad-tundeheadbutt',
    slot: 'MALL_NETWORK',
    brandName: 'TUNDEHEADBUTT BREAKING GOSSIP',
    tagline: 'Hot Lagos Island Nightlife, Celeb Moves & Mainland Gist 24/7!',
    bgColor: '#4c1d95',
    textColor: '#ffffff',
    accentColor: '#f472b6',
    distanceMarkerMeters: 2708,
    showLights: true,
    durationDays: AD_CAMPAIGN_DURATION_DAYS,
    startDay: 1,
    expiresDay: 8,
  },
  {
    id: 'mall-ad-outdrive',
    slot: 'MALL_NETWORK',
    brandName: 'OUTDRIVE & DANFO HUSTLE',
    tagline: 'Zero Surge Rides from Purple Maryland to VI, Lekki & Sangotedo Malls',
    bgColor: '#0f172a',
    textColor: '#ffffff',
    accentColor: '#38bdf8',
    distanceMarkerMeters: 2708,
    showLights: true,
    durationDays: AD_CAMPAIGN_DURATION_DAYS,
    startDay: 1,
    expiresDay: 8,
  },
];

const BILLBOARD_STORAGE_KEY = 'danfo_custom_billboards';
const TOLL_BILLBOARD_STORAGE_KEY = 'danfo_toll_gate_billboards';
const BRIDGE_WATER_BILLBOARD_STORAGE_KEY = 'danfo_bridge_water_billboards';
const BRT_BILLBOARD_STORAGE_KEY = 'danfo_brt_billboards';
const BUS_STOP_BILLBOARD_STORAGE_KEY = 'danfo_bus_stop_billboards';
const MALL_NETWORK_STORAGE_KEY = 'danfo_mall_network_billboards';
const AD_DAY_PAID_KEY = 'danfo_ad_last_settled_day';

// Volatile session-only in-memory image cache: NEVER written to IndexedDB, localStorage, or SaveData DB
const adImageMemoryCache = new Map<string, string>();
let idbPurgeStarted = false;

function purgeLegacyAdsDb(): void {
  if (idbPurgeStarted || typeof indexedDB === 'undefined') return;
  idbPurgeStarted = true;
  try {
    indexedDB.deleteDatabase('lagos_express_ads_db');
  } catch {
    // ignore
  }
}

/**
 * Keeps uploaded image files strictly in volatile session memory (never persisted to DB or localStorage).
 */
export function storeSessionAdImage(key: string, imageUrlOrObjectUrl: string): string {
  const cleanKey =
    key.replace(/^(idb|session):/, '') || `ad-img-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  const prev = adImageMemoryCache.get(cleanKey);
  if (prev && prev.startsWith('blob:') && prev !== imageUrlOrObjectUrl) {
    try {
      URL.revokeObjectURL(prev);
    } catch {}
  }
  adImageMemoryCache.set(cleanKey, imageUrlOrObjectUrl);
  return `session:${cleanKey}`;
}

const latestSavedAdsByKey = new Map<string, BillboardAd[]>();

export function isNonPersistentImageRef(url?: string): boolean {
  if (!url) return false;
  return url.startsWith('data:') || url.startsWith('idb:') || url.startsWith('blob:') || url.startsWith('session:');
}

export function getAdRemainingDays(ad: BillboardAd, currentDay: number = 1): number {
  const start = typeof ad.startDay === 'number' && ad.startDay > 0 ? ad.startDay : 1;
  const duration = AD_CAMPAIGN_DURATION_DAYS;
  const expires = typeof ad.expiresDay === 'number' && ad.expiresDay > start ? ad.expiresDay : start + duration;
  return Math.max(0, expires - currentDay);
}

export function isAdExpired(ad: BillboardAd, currentDay: number = 1): boolean {
  if (typeof ad.expiresDay !== 'number') return false;
  return currentDay >= ad.expiresDay;
}

export function normalizeAdLifecycle(
  ad: BillboardAd,
  currentDay: number = 1,
  forceRefreshCycle: boolean = false
): BillboardAd {
  const safeDay = Math.max(1, Math.floor(currentDay || 1));
  const start = forceRefreshCycle
    ? safeDay
    : typeof ad.startDay === 'number' && ad.startDay > 0
      ? ad.startDay
      : safeDay;
  const expires = forceRefreshCycle
    ? safeDay + AD_CAMPAIGN_DURATION_DAYS
    : typeof ad.expiresDay === 'number' && ad.expiresDay > start
      ? Math.min(start + AD_CAMPAIGN_DURATION_DAYS, ad.expiresDay)
      : start + AD_CAMPAIGN_DURATION_DAYS;
  return {
    ...ad,
    durationDays: AD_CAMPAIGN_DURATION_DAYS,
    startDay: start,
    expiresDay: expires,
  };
}

export function normalizeAdUrl(raw?: string): string {
  if (!raw) return '';
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (
    trimmed.startsWith('data:') ||
    trimmed.startsWith('blob:') ||
    trimmed.startsWith('idb:') ||
    trimmed.startsWith('session:') ||
    trimmed.startsWith('/')
  ) {
    return trimmed;
  }
  let url = trimmed;
  if (!/^https?:\/\//i.test(url)) {
    if (/^[a-z0-9-]+(\.[a-z0-9-]+)+([/:?#].*)?$/i.test(url)) {
      url = `https://${url}`;
    }
  }
  // Google Drive share link -> direct image view link
  const gdriveMatch = url.match(/https?:\/\/drive\.google\.com\/file\/d\/([^/]+)\//i);
  if (gdriveMatch && gdriveMatch[1]) {
    return `https://drive.google.com/uc?export=view&id=${gdriveMatch[1]}`;
  }
  const gdriveOpenMatch = url.match(/https?:\/\/drive\.google\.com\/open\?id=([^&]+)/i);
  if (gdriveOpenMatch && gdriveOpenMatch[1]) {
    return `https://drive.google.com/uc?export=view&id=${gdriveOpenMatch[1]}`;
  }
  // Dropbox share link -> raw image
  if (/^https?:\/\/(www\.)?dropbox\.com\//i.test(url)) {
    url = url.replace(/[?&]dl=0\b/, (m) => `${m[0]}raw=1`);
    if (!/[?&]raw=1\b/i.test(url) && !/[?&]dl=1\b/i.test(url)) {
      url += (url.includes('?') ? '&' : '?') + 'raw=1';
    }
  }
  return url;
}

export function resolveBillboardImageSrc(imageUrl?: string): string | undefined {
  if (!imageUrl) return undefined;
  const trimmed = normalizeAdUrl(imageUrl);
  if (!trimmed) return undefined;
  if (trimmed.startsWith('session:')) {
    return adImageMemoryCache.get(trimmed.slice(8));
  }
  if (trimmed.startsWith('idb:')) {
    return adImageMemoryCache.get(trimmed.slice(4));
  }
  return trimmed;
}

export function getAdPreviewImageSrc(imageUrl?: string): string | undefined {
  const resolved = resolveBillboardImageSrc(imageUrl);
  if (!resolved) return undefined;
  if (/^https?:\/\//i.test(resolved)) {
    return resolved;
  }
  return resolved;
}

export function getAdProxiedImageSrc(imageUrl?: string): string | undefined {
  const resolved = resolveBillboardImageSrc(imageUrl);
  if (!resolved) return undefined;
  if (/^https?:\/\//i.test(resolved)) {
    return `/api/proxy-image?url=${encodeURIComponent(resolved)}`;
  }
  return resolved;
}

const IS_MOBILE_BILLBOARD =
  typeof navigator !== 'undefined' &&
  (/Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent) ||
    (/Macintosh/i.test(navigator.userAgent) && navigator.maxTouchPoints > 1));
const MAX_SLIDE_CANVAS_CACHE = IS_MOBILE_BILLBOARD ? 6 : 24;

const decodedImageCache = new Map<string, HTMLImageElement>();
const pendingImageLoads = new Map<string, Array<(img: HTMLImageElement) => void>>();
const renderedSlideCanvasCache = new Map<string, HTMLCanvasElement>();
const billboardTextureCache = new Map<string, THREE.CanvasTexture>();

function clearBillboardRenderCaches() {
  for (const canvas of renderedSlideCanvasCache.values()) {
    try {
      canvas.width = 0;
      canvas.height = 0;
    } catch {}
  }
  renderedSlideCanvasCache.clear();
  for (const tex of billboardTextureCache.values()) {
    try {
      (tex as any).__isSharedCachedTex = false;
      tex.dispose();
    } catch {}
  }
  billboardTextureCache.clear();
}

function getBillboardSlideCacheKey(
  ad: BillboardAd,
  w: number,
  h: number,
  badgeText: string
): string {
  return `${ad.id}|${ad.imageUrl || ''}|${ad.brandName || ''}|${ad.tagline || ''}|${ad.bgColor || ''}|${ad.accentColor || ''}|${ad.textColor || ''}|${badgeText}|${w}x${h}`;
}

function cacheDecodedImage(src: string, img: HTMLImageElement) {
  if (decodedImageCache.size >= 64) {
    const oldestKey = decodedImageCache.keys().next().value;
    if (oldestKey) decodedImageCache.delete(oldestKey);
  }
  decodedImageCache.set(src, img);
}

function dispatchCacheReadyEvent() {
  clearBillboardRenderCaches();
  if (typeof window !== 'undefined' && typeof window.dispatchEvent === 'function' && typeof CustomEvent === 'function') {
    window.dispatchEvent(new CustomEvent(BILLBOARD_CACHE_READY_EVENT));
    window.dispatchEvent(new CustomEvent(BILLBOARD_UPDATED_EVENT));
  }
}

export function hydrateBillboardImageCache(): Promise<void> {
  purgeLegacyAdsDb();
  // Strip any legacy inline data:/idb: image payloads out of localStorage so DB/storage never stores images
  const stripLegacyImages = (storageKey: string) => {
    try {
      const raw = localStorage.getItem(storageKey);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return;
      let changed = false;
      const cleaned = parsed.map((item) => {
        if (item && typeof item.imageUrl === 'string' && isNonPersistentImageRef(item.imageUrl)) {
          changed = true;
          const copy = { ...item };
          delete copy.imageUrl;
          return copy;
        }
        return item;
      });
      if (changed) {
        localStorage.setItem(storageKey, JSON.stringify(cleaned));
      }
    } catch {
      // ignore
    }
  };
  stripLegacyImages(BILLBOARD_STORAGE_KEY);
  stripLegacyImages(TOLL_BILLBOARD_STORAGE_KEY);
  stripLegacyImages(BRIDGE_WATER_BILLBOARD_STORAGE_KEY);
  stripLegacyImages(BRT_BILLBOARD_STORAGE_KEY);
  stripLegacyImages(BUS_STOP_BILLBOARD_STORAGE_KEY);
  stripLegacyImages(MALL_NETWORK_STORAGE_KEY);
  return Promise.resolve();
}

export function subscribeBillboardCacheReady(listener: () => void): () => void {
  if (typeof window === 'undefined') return () => {};
  void hydrateBillboardImageCache();
  queueMicrotask(listener);
  const handler = () => listener();
  window.addEventListener(BILLBOARD_CACHE_READY_EVENT, handler);
  return () => window.removeEventListener(BILLBOARD_CACHE_READY_EVENT, handler);
}

function readAdsList(storageKey: string, defaults: BillboardAd[], currentDay: number = 1): BillboardAd[] {
  purgeLegacyAdsDb();
  const mergeMissingBridgeDefaults = (list: BillboardAd[]): BillboardAd[] => {
    if (storageKey !== BRIDGE_WATER_BILLBOARD_STORAGE_KEY) return list;
    // Detect old 48-board clustered layout and reset non-player defaults to spaced 215m presets
    const playerAds = list.filter((a) => a.isPlayerCampaign);
    const nonPlayerAds = list.filter((a) => !a.isPlayerCampaign);
    const hasClusteredDefaults = nonPlayerAds.length > defaults.length + 2;
    const baseList = hasClusteredDefaults ? [...playerAds] : list;
    const defaultById = new Map(defaults.map((d) => [d.id, d]));
    const updated = baseList
      .filter((ad) => ad.isPlayerCampaign || defaultById.has(ad.id))
      .map((ad) => {
        const def = defaultById.get(ad.id);
        return def ? { ...ad, distanceMarkerMeters: def.distanceMarkerMeters } : ad;
      });
    const existingIds = new Set(updated.map((a) => a.id));
    for (const def of defaults) {
      if (!existingIds.has(def.id)) {
        updated.push(def);
      }
    }
    return updated;
  };
  const cached = latestSavedAdsByKey.get(storageKey);
  if (cached && cached.length > 0) {
    return mergeMissingBridgeDefaults(cached).map((ad) => normalizeAdLifecycle(ad, currentDay));
  }
  try {
    const raw = localStorage.getItem(storageKey);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        const cleanedList = parsed.map((ad: BillboardAd) =>
          ad && typeof ad.imageUrl === 'string' && isNonPersistentImageRef(ad.imageUrl)
            ? { ...ad, imageUrl: undefined }
            : ad
        );
        const normalized = mergeMissingBridgeDefaults(cleanedList).map((ad) =>
          normalizeAdLifecycle(ad, currentDay)
        );
        latestSavedAdsByKey.set(storageKey, normalized);
        return normalized;
      }
    }
  } catch {
    // fallback
  }
  const fallbackList = defaults.map((ad) => normalizeAdLifecycle(ad, currentDay));
  latestSavedAdsByKey.set(storageKey, fallbackList);
  return fallbackList;
}

export function getCustomBillboards(currentDay: number = 1): BillboardAd[] {
  return readAdsList(BILLBOARD_STORAGE_KEY, DEFAULT_BILLBOARDS, currentDay);
}

function saveAdsList(storageKey: string, ads: BillboardAd[], currentDay: number = 1): void {
  const normalizedAds = ads.map((ad) => {
    const withUrl = ad.imageUrl ? { ...ad, imageUrl: normalizeAdUrl(ad.imageUrl) } : ad;
    return normalizeAdLifecycle(withUrl, currentDay);
  });
  // Keep volatile session image refs in memory for live 3D rendering during this session
  latestSavedAdsByKey.set(storageKey, normalizedAds);
  clearBillboardRenderCaches();

  // NEVER persist image blobs, data: URLs, or session:/idb: image payloads to DB or localStorage
  const persistSafeAds = normalizedAds.map((ad) => {
    if (ad.imageUrl && isNonPersistentImageRef(ad.imageUrl)) {
      const copy = { ...ad };
      delete copy.imageUrl;
      return copy;
    }
    return ad;
  });

  try {
    localStorage.setItem(storageKey, JSON.stringify(persistSafeAds));
  } catch {
    // ignore storage quota errors; in-memory latestSavedAdsByKey still holds them
  }
  if (typeof window !== 'undefined' && typeof window.dispatchEvent === 'function' && typeof CustomEvent === 'function') {
    window.dispatchEvent(new CustomEvent(BILLBOARD_UPDATED_EVENT));
  }
}

export function saveCustomBillboards(ads: BillboardAd[], currentDay: number = 1): void {
  saveAdsList(BILLBOARD_STORAGE_KEY, ads, currentDay);
}

export function getTollGateBillboards(currentDay: number = 1): BillboardAd[] {
  return readAdsList(TOLL_BILLBOARD_STORAGE_KEY, DEFAULT_TOLL_GATE_ADS, currentDay);
}

export function saveTollGateBillboards(ads: BillboardAd[], currentDay: number = 1): void {
  saveAdsList(TOLL_BILLBOARD_STORAGE_KEY, ads, currentDay);
}

export function getBridgeWaterBillboards(currentDay: number = 1): BillboardAd[] {
  return readAdsList(BRIDGE_WATER_BILLBOARD_STORAGE_KEY, DEFAULT_BRIDGE_WATER_ADS, currentDay);
}

export function saveBridgeWaterBillboards(ads: BillboardAd[], currentDay: number = 1): void {
  saveAdsList(BRIDGE_WATER_BILLBOARD_STORAGE_KEY, ads, currentDay);
}

export function getBrtBillboards(currentDay: number = 1): BillboardAd[] {
  return readAdsList(BRT_BILLBOARD_STORAGE_KEY, DEFAULT_BRT_ADS, currentDay);
}

export function saveBrtBillboards(ads: BillboardAd[], currentDay: number = 1): void {
  saveAdsList(BRT_BILLBOARD_STORAGE_KEY, ads, currentDay);
}

export function getBusStopBillboards(currentDay: number = 1): BillboardAd[] {
  return readAdsList(BUS_STOP_BILLBOARD_STORAGE_KEY, DEFAULT_BUS_STOP_ADS, currentDay);
}

export function saveBusStopBillboards(ads: BillboardAd[], currentDay: number = 1): void {
  saveAdsList(BUS_STOP_BILLBOARD_STORAGE_KEY, ads, currentDay);
}

export function getMallNetworkBillboards(currentDay: number = 1): BillboardAd[] {
  return readAdsList(MALL_NETWORK_STORAGE_KEY, DEFAULT_MALL_NETWORK_ADS, currentDay);
}

export function saveMallNetworkBillboards(ads: BillboardAd[], currentDay: number = 1): void {
  saveAdsList(MALL_NETWORK_STORAGE_KEY, ads, currentDay);
}

/**
 * Called on in-game day rollover: expires any 7-day player campaigns that reached expiresDay,
 * auto-renews baseline city rotations on their 7-day schedule, and calculates daily brand payout + cred.
 */
export function evaluateBillboardCampaignsForDay(currentDay: number): {
  settled: boolean;
  dailyPayoutNaira: number;
  dailyCred: number;
  activeCustomCount: number;
  expiredBrands: string[];
} {
  const safeDay = Math.max(1, Math.floor(currentDay || 1));
  let lastSettledDay = 0;
  try {
    lastSettledDay = Number(localStorage.getItem(AD_DAY_PAID_KEY) || '0') || 0;
  } catch {
    lastSettledDay = 0;
  }
  if (lastSettledDay >= safeDay) {
    return { settled: false, dailyPayoutNaira: 0, dailyCred: 0, activeCustomCount: 0, expiredBrands: [] };
  }
  try {
    localStorage.setItem(AD_DAY_PAID_KEY, String(safeDay));
  } catch {}

  const slots: Array<{
    key: string;
    defaults: BillboardAd[];
    payoutPerAd: number;
    credPerAd: number;
  }> = [
    { key: MALL_NETWORK_STORAGE_KEY, defaults: DEFAULT_MALL_NETWORK_ADS, payoutPerAd: 12000, credPerAd: 6 },
    { key: TOLL_BILLBOARD_STORAGE_KEY, defaults: DEFAULT_TOLL_GATE_ADS, payoutPerAd: 9500, credPerAd: 5 },
    { key: BILLBOARD_STORAGE_KEY, defaults: DEFAULT_BILLBOARDS, payoutPerAd: 6500, credPerAd: 3 },
    { key: BRIDGE_WATER_BILLBOARD_STORAGE_KEY, defaults: DEFAULT_BRIDGE_WATER_ADS, payoutPerAd: 5000, credPerAd: 3 },
    { key: BRT_BILLBOARD_STORAGE_KEY, defaults: DEFAULT_BRT_ADS, payoutPerAd: 4500, credPerAd: 2 },
    { key: BUS_STOP_BILLBOARD_STORAGE_KEY, defaults: DEFAULT_BUS_STOP_ADS, payoutPerAd: 3500, credPerAd: 2 },
  ];

  const expiredBrands: string[] = [];
  let dailyPayoutNaira = 0;
  let dailyCred = 0;
  let activeCustomCount = 0;
  let anyChanged = false;

  slots.forEach((slotInfo) => {
    const list = readAdsList(slotInfo.key, slotInfo.defaults, safeDay);
    const defaultIds = new Set(slotInfo.defaults.map((d) => d.id));
    const kept: BillboardAd[] = [];

    for (const ad of list) {
      const expired = isAdExpired(ad, safeDay);
      const isPlayer = Boolean(ad.isPlayerCampaign || !defaultIds.has(ad.id));
      if (expired && isPlayer) {
        expiredBrands.push(ad.brandName || 'Custom Campaign');
        anyChanged = true;
        continue;
      }
      const nextAd = expired ? normalizeAdLifecycle(ad, safeDay, true) : ad;
      if (expired) anyChanged = true;
      if (isPlayer) {
        activeCustomCount++;
        dailyPayoutNaira += ad.dailyPayoutNaira ?? slotInfo.payoutPerAd;
        dailyCred += ad.dailyCred ?? slotInfo.credPerAd;
      }
      kept.push(nextAd);
    }

    if (anyChanged) {
      const finalAds = kept.length > 0 ? kept : slotInfo.defaults.map((d) => normalizeAdLifecycle(d, safeDay, true));
      saveAdsList(slotInfo.key, finalAds, safeDay);
    }
  });

  return {
    settled: true,
    dailyPayoutNaira,
    dailyCred,
    activeCustomCount,
    expiredBrands,
  };
}

export function resetAllBillboardsToDefault(currentDay: number = 1): void {
  try {
    latestSavedAdsByKey.clear();
    localStorage.removeItem(BILLBOARD_STORAGE_KEY);
    localStorage.removeItem(TOLL_BILLBOARD_STORAGE_KEY);
    localStorage.removeItem(BRIDGE_WATER_BILLBOARD_STORAGE_KEY);
    localStorage.removeItem(BRT_BILLBOARD_STORAGE_KEY);
    localStorage.removeItem(BUS_STOP_BILLBOARD_STORAGE_KEY);
    localStorage.removeItem(MALL_NETWORK_STORAGE_KEY);
    for (const v of adImageMemoryCache.values()) {
      if (v.startsWith('blob:')) {
        try {
          URL.revokeObjectURL(v);
        } catch {}
      }
    }
    adImageMemoryCache.clear();
    decodedImageCache.clear();
    pendingImageLoads.clear();
    clearBillboardRenderCaches();
    purgeLegacyAdsDb();
    void currentDay;
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent(BILLBOARD_UPDATED_EVENT));
    }
  } catch {
    // ignore
  }
}

/**
 * Returns a combined ordered list of all ad slides across Malls, Toll Gate, Highway, 3rd Mainland Lagoon,
 * BRT, and Bus Stops for general roadside LED displays, prioritizing slides with custom images/links.
 */
export function getAllAdCarouselSlides(currentDay: number = 1): BillboardAd[] {
  const combined = [
    ...getMallNetworkBillboards(currentDay),
    ...getTollGateBillboards(currentDay),
    ...getCustomBillboards(currentDay),
    ...getBridgeWaterBillboards(currentDay),
    ...getBrtBillboards(currentDay),
    ...getBusStopBillboards(currentDay),
  ];
  const seen = new Set<string>();
  const withImages: BillboardAd[] = [];
  const textSlides: BillboardAd[] = [];
  for (const ad of combined) {
    if (!ad || seen.has(ad.id)) continue;
    seen.add(ad.id);
    if (ad.imageUrl && ad.imageUrl.trim().length > 0) {
      withImages.push(ad);
    } else {
      textSlides.push(ad);
    }
  }
  const merged = [...withImages, ...textSlides];
  return merged.length > 0 ? merged : DEFAULT_BILLBOARDS;
}

function drawFallbackBillboard(
  ctx: CanvasRenderingContext2D,
  ad: BillboardAd,
  w: number,
  h: number,
  badgeText: string
) {
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  const isPanoramic = w / Math.max(1, h) >= 2.8;

  const grad = ctx.createLinearGradient(0, 0, w, h);
  grad.addColorStop(0, ad.bgColor || '#1e1b4b');
  grad.addColorStop(0.55, '#111317');
  grad.addColorStop(1, '#09090b');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Crisp subtle diagonal speed stripes
  ctx.fillStyle = 'rgba(255, 255, 255, 0.05)';
  const stripeGap = Math.max(72, Math.round(w * 0.06));
  for (let i = -h; i < w + h; i += stripeGap) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i + Math.round(stripeGap * 0.45), 0);
    ctx.lineTo(i - Math.round(h * 0.6), h);
    ctx.lineTo(i - Math.round(h * 0.6) - Math.round(stripeGap * 0.45), h);
    ctx.closePath();
    ctx.fill();
  }

  const borderW = Math.max(6, Math.round(Math.min(w, h) * 0.022));
  ctx.strokeStyle = ad.accentColor || '#facc15';
  ctx.lineWidth = borderW;
  ctx.strokeRect(borderW * 0.5, borderW * 0.5, w - borderW, h - borderW);

  const padX = Math.max(36, Math.round(w * 0.032));
  const badgeH = isPanoramic ? Math.max(44, Math.round(h * 0.13)) : Math.max(46, Math.round(h * 0.075));
  const badgeY = isPanoramic ? Math.round(h * 0.07) : Math.round(h * 0.045);
  const badgeW = Math.min(w - padX * 2, isPanoramic ? Math.round(w * 0.36) : Math.round(w * 0.56));

  ctx.fillStyle = ad.accentColor || '#facc15';
  ctx.fillRect(padX, badgeY, badgeW, badgeH);
  ctx.fillStyle = '#09090b';
  ctx.font = `900 ${Math.max(18, Math.round(badgeH * 0.56))}px "Bungee", sans-serif`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(badgeText, padX + 16, badgeY + badgeH * 0.52, badgeW - 32);

  // Right-corner 7-Day campaign badge
  const daysPillW = Math.round(Math.min(280, w * 0.18));
  ctx.fillStyle = 'rgba(255,255,255,0.12)';
  ctx.fillRect(w - padX - daysPillW, badgeY, daysPillW, badgeH);
  ctx.fillStyle = '#f8fafc';
  ctx.font = `800 ${Math.max(16, Math.round(badgeH * 0.48))}px monospace`;
  ctx.textAlign = 'center';
  ctx.fillText('7-DAY LED RUN', w - padX - daysPillW * 0.5, badgeY + badgeH * 0.52, daysPillW - 16);

  // Headline
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = ad.textColor || '#ffffff';
  const titleSize = isPanoramic ? Math.max(54, Math.round(h * 0.23)) : Math.max(46, Math.round(h * 0.13));
  ctx.font = `900 ${titleSize}px "Bungee", Impact, sans-serif`;
  ctx.shadowColor = 'rgba(0,0,0,0.9)';
  ctx.shadowBlur = 14;
  ctx.shadowOffsetX = 4;
  ctx.shadowOffsetY = 4;
  ctx.fillText(
    ad.brandName || 'ADVERTISE HERE',
    padX,
    Math.round(h * (isPanoramic ? 0.56 : 0.49)),
    w - padX * 2
  );

  ctx.shadowBlur = 0;
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = 0;
  ctx.fillStyle = ad.accentColor || '#facc15';
  const subSize = isPanoramic ? Math.max(26, Math.round(h * 0.115)) : Math.max(24, Math.round(h * 0.064));
  ctx.font = `700 ${subSize}px "Plus Jakarta Sans", sans-serif`;
  ctx.fillText(
    ad.tagline || 'Set custom 7-day campaigns in Phone My Ads',
    padX,
    Math.round(h * (isPanoramic ? 0.77 : 0.67)),
    w - padX * 2
  );

  ctx.fillStyle = 'rgba(248, 250, 252, 0.85)';
  ctx.font = `700 ${Math.max(16, Math.round(h * (isPanoramic ? 0.065 : 0.036)))}px monospace`;
  ctx.fillText('⚡ MANAGE LIVE 7-DAY CAMPAIGNS IN PHONE ➔ MY ADS', padX, h - Math.max(22, Math.round(h * 0.055)), w - padX * 2);
}

export function drawAdSlideOntoCanvas(
  ctx: CanvasRenderingContext2D,
  ad: BillboardAd,
  w: number,
  h: number,
  badgeText: string,
  onImageDrawn?: () => void
): void {
  const cacheKey = getBillboardSlideCacheKey(ad, w, h, badgeText);
  const cachedSlideCanvas = renderedSlideCanvasCache.get(cacheKey);
  if (cachedSlideCanvas) {
    ctx.clearRect(0, 0, w, h);
    ctx.drawImage(cachedSlideCanvas, 0, 0, w, h);
    return;
  }

  const saveSlideSnapshot = () => {
    try {
      if (typeof document === 'undefined') return;
      if (renderedSlideCanvasCache.size >= MAX_SLIDE_CANVAS_CACHE) {
        const oldestKey = renderedSlideCanvasCache.keys().next().value;
        if (oldestKey) {
          const oldestCanvas = renderedSlideCanvasCache.get(oldestKey);
          if (oldestCanvas) {
            try {
              oldestCanvas.width = 0;
              oldestCanvas.height = 0;
            } catch {}
          }
          renderedSlideCanvasCache.delete(oldestKey);
        }
      }
      const snap = document.createElement('canvas');
      snap.width = w;
      snap.height = h;
      const snapCtx = snap.getContext('2d');
      if (snapCtx) {
        snapCtx.drawImage(ctx.canvas, 0, 0, w, h);
        renderedSlideCanvasCache.set(cacheKey, snap);
      }
    } catch {
      // ignore snapshot failure on tainted canvas
    }
  };

  const rawUrl = ad.imageUrl?.trim();
  const resolvedSrc = rawUrl && typeof Image !== 'undefined' ? resolveBillboardImageSrc(rawUrl) : '';

  const paintImg = (img: HTMLImageElement): boolean => {
    try {
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      const grad = ctx.createLinearGradient(0, 0, w, h);
      grad.addColorStop(0, ad.bgColor || '#1e1b4b');
      grad.addColorStop(1, '#09090b');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      const pad = Math.max(10, Math.round(Math.min(w, h) * 0.02));
      const innerW = w - pad * 2;
      const innerH = h - pad * 2;
      const hasBrand = Boolean(ad.brandName?.trim());
      const stripH = hasBrand ? Math.max(44, Math.round(h * 0.12)) : 0;
      const imgAreaH = Math.max(64, innerH - (hasBrand ? stripH + 6 : 0));

      // Contain-fit so custom billboard images are NEVER cropped on tall/wide screens
      const scale = Math.min(innerW / Math.max(1, img.width), imgAreaH / Math.max(1, img.height));
      const dw = img.width * scale;
      const dh = img.height * scale;
      const dx = pad + (innerW - dw) * 0.5;
      const dy = pad + (imgAreaH - dh) * 0.5;

      ctx.save();
      ctx.beginPath();
      ctx.rect(pad, pad, innerW, imgAreaH);
      ctx.clip();
      ctx.drawImage(img, dx, dy, dw, dh);
      ctx.restore();

      if (hasBrand) {
        ctx.fillStyle = 'rgba(9, 9, 11, 0.9)';
        ctx.fillRect(pad, h - pad - stripH, innerW, stripH);
        ctx.fillStyle = ad.accentColor || '#facc15';
        ctx.font = `900 ${Math.max(20, Math.round(stripH * 0.56))}px "Bungee", sans-serif`;
        ctx.textAlign = 'left';
        ctx.textBaseline = 'alphabetic';
        ctx.fillText(ad.brandName, pad + 18, h - pad - Math.round(stripH * 0.28), innerW - 36);
      }

      ctx.strokeStyle = ad.accentColor || '#facc15';
      ctx.lineWidth = Math.max(8, Math.round(Math.min(w, h) * 0.022));
      ctx.strokeRect(4, 4, w - 8, h - 8);

      saveSlideSnapshot();
      onImageDrawn?.();
      return true;
    } catch {
      return false;
    }
  };

  if (resolvedSrc) {
    const cachedImg = decodedImageCache.get(resolvedSrc);
    if (cachedImg && cachedImg.complete && cachedImg.naturalWidth > 0) {
      if (paintImg(cachedImg)) {
        return;
      }
    }
  }

  drawFallbackBillboard(ctx, ad, w, h, badgeText);

  if (!rawUrl || typeof Image === 'undefined') {
    saveSlideSnapshot();
    return;
  }

  if (!resolvedSrc) {
    // IndexedDB may still be hydrating; caller also listens to subscribeBillboardCacheReady
    return;
  }

  const existingWaiters = pendingImageLoads.get(resolvedSrc);
  if (existingWaiters) {
    existingWaiters.push((img) => {
      paintImg(img);
    });
    return;
  }

  const waiters: Array<(img: HTMLImageElement) => void> = [
    (img) => {
      if (!paintImg(img) && /^https?:\/\//i.test(resolvedSrc)) {
        loadViaProxy();
      }
    },
  ];
  pendingImageLoads.set(resolvedSrc, waiters);

  let triedProxy = false;
  const finishLoad = (img: HTMLImageElement) => {
    cacheDecodedImage(resolvedSrc, img);
    const list = pendingImageLoads.get(resolvedSrc);
    pendingImageLoads.delete(resolvedSrc);
    if (list) {
      for (let i = 0; i < list.length; i++) {
        list[i](img);
      }
    }
  };

  const loadViaProxy = () => {
    if (triedProxy || !/^https?:\/\//i.test(resolvedSrc)) {
      pendingImageLoads.delete(resolvedSrc);
      return;
    }
    triedProxy = true;
    const proxyImg = new Image();
    proxyImg.crossOrigin = 'anonymous';
    proxyImg.onload = () => finishLoad(proxyImg);
    proxyImg.onerror = () => {
      pendingImageLoads.delete(resolvedSrc);
    };
    proxyImg.src = `/api/proxy-image?url=${encodeURIComponent(resolvedSrc)}`;
  };

  const isLocal =
    resolvedSrc.startsWith('data:') ||
    resolvedSrc.startsWith('blob:') ||
    resolvedSrc.startsWith('/');
  if (!isLocal && /^https?:\/\//i.test(resolvedSrc)) {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => finishLoad(img);
    img.onerror = () => loadViaProxy();
    img.src = resolvedSrc;
  } else {
    const img = new Image();
    img.onload = () => finishLoad(img);
    img.onerror = () => {
      pendingImageLoads.delete(resolvedSrc);
    };
    img.src = resolvedSrc;
  }
}

export function createBillboardTexture(
  ad: BillboardAd,
  options?: { width?: number; height?: number; badgeText?: string }
): THREE.CanvasTexture {
  const w = options?.width ?? (IS_MOBILE_BILLBOARD ? 256 : 512);
  const h = options?.height ?? (IS_MOBILE_BILLBOARD ? 180 : 360);
  const badgeText =
    options?.badgeText ??
    (ad.slot === 'MALL_NETWORK'
      ? 'PURPLE MARYLAND • MALL LED NETWORK'
      : ad.slot === 'TOLL_GATE'
        ? 'LEKKI TOLL PLAZA SKYBOARD'
        : ad.slot === 'BRIDGE_WATER'
          ? '3RD MAINLAND WATERWAY LED'
          : 'LAGOS EXPRESSWAY LED');

  const cacheKey = getBillboardSlideCacheKey(ad, w, h, badgeText);
  const cachedTex = billboardTextureCache.get(cacheKey);
  if (cachedTex) {
    (cachedTex as any).__isSharedCachedTex = true;
    return cachedTex;
  }

  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.generateMipmaps = true;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.anisotropy = 2;
  (texture as any).__isSharedCachedTex = true;

  if (billboardTextureCache.size >= 24) {
    const oldestKey = billboardTextureCache.keys().next().value;
    if (oldestKey) {
      const oldestTex = billboardTextureCache.get(oldestKey);
      if (oldestTex) {
        try {
          (oldestTex as any).__isSharedCachedTex = false;
          oldestTex.dispose();
        } catch {}
      }
      billboardTextureCache.delete(oldestKey);
    }
  }
  billboardTextureCache.set(cacheKey, texture);

  drawAdSlideOntoCanvas(ctx, ad, w, h, badgeText, () => {
    texture.needsUpdate = true;
  });

  return texture;
}
