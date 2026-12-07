import * as THREE from 'three';

export interface BillboardAd {
  id: string;
  slot?: 'HIGHWAY' | 'TOLL_GATE' | 'BRIDGE_WATER' | 'BRT' | 'BUS_STOP';
  brandName: string;
  tagline: string;
  bgColor: string;
  textColor: string;
  accentColor: string;
  imageUrl?: string;
  distanceMarkerMeters: number;
  showLights?: boolean;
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
  { brandName: 'GOLDEN PENNY PASTA', tagline: 'Feeding Lagos Hustlers Since Day One', bgColor: '#b45309', textColor: '#ffffff', accentColor: '#fef08a', showLights: true },
  { brandName: 'LAGOS EXPRESS MEDIA', tagline: 'Put Your Brand on Third Mainland • Book in My Ads App!', bgColor: '#09090b', textColor: '#ffffff', accentColor: '#facc15', showLights: true },
];

// 30 tall illuminated billboards mounted on deep water pillars along the left (+X) Lagoon side of 3rd Mainland Bridge
export const DEFAULT_BRIDGE_WATER_ADS: BillboardAd[] = BRIDGE_WATER_BRAND_PRESETS.map((preset, idx) => ({
  id: `tmb-water-${idx + 1}`,
  slot: 'BRIDGE_WATER',
  ...preset,
  distanceMarkerMeters: Math.round(2235 + idx * 109.5), // z = 2235m to z = 5410m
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

const BILLBOARD_STORAGE_KEY = 'danfo_custom_billboards';
const TOLL_BILLBOARD_STORAGE_KEY = 'danfo_toll_gate_billboards';
const BRIDGE_WATER_BILLBOARD_STORAGE_KEY = 'danfo_bridge_water_billboards';
const BRT_BILLBOARD_STORAGE_KEY = 'danfo_brt_billboards';
const BUS_STOP_BILLBOARD_STORAGE_KEY = 'danfo_bus_stop_billboards';

// IndexedDB stores uploaded billboard images outside the 5MB localStorage limit so quota errors never discard My Ads images
const ADS_IDB_NAME = 'lagos_express_ads_db';
const ADS_IDB_STORE = 'images';
const adImageMemoryCache = new Map<string, string>();
let idbHydrationPromise: Promise<void> | null = null;
let idbHydrated = false;

function openAdsDb(): Promise<IDBDatabase | null> {
  if (typeof indexedDB === 'undefined') return Promise.resolve(null);
  return new Promise((resolve) => {
    try {
      const req = indexedDB.open(ADS_IDB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(ADS_IDB_STORE)) {
          db.createObjectStore(ADS_IDB_STORE);
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

export async function saveAdImageToIdb(key: string, dataUrl: string): Promise<string> {
  const cleanKey = key.replace(/^idb:/, '') || `ad-img-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  adImageMemoryCache.set(cleanKey, dataUrl);
  const db = await openAdsDb();
  if (!db) {
    return dataUrl;
  }
  try {
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(ADS_IDB_STORE, 'readwrite');
      tx.objectStore(ADS_IDB_STORE).put(dataUrl, cleanKey);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    return `idb:${cleanKey}`;
  } catch {
    return dataUrl;
  }
}

const latestSavedAdsByKey = new Map<string, BillboardAd[]>();

export function normalizeAdUrl(raw?: string): string {
  if (!raw) return '';
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (
    trimmed.startsWith('data:') ||
    trimmed.startsWith('blob:') ||
    trimmed.startsWith('idb:') ||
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
  if (idbHydrationPromise) return idbHydrationPromise;
  idbHydrationPromise = (async () => {
    const db = await openAdsDb();
    if (db) {
      await new Promise<void>((resolve) => {
        try {
          const tx = db.transaction(ADS_IDB_STORE, 'readonly');
          const store = tx.objectStore(ADS_IDB_STORE);
          const cursorReq = store.openCursor();
          cursorReq.onsuccess = () => {
            const cursor = cursorReq.result;
            if (cursor) {
              if (typeof cursor.key === 'string' && typeof cursor.value === 'string') {
                adImageMemoryCache.set(cursor.key, cursor.value);
              }
              cursor.continue();
            } else {
              resolve();
            }
          };
          cursorReq.onerror = () => resolve();
        } catch {
          resolve();
        }
      });
    }

    // Automatically migrate any inline data URLs inside localStorage billboards into IndexedDB
    const migrateStorageKey = async (storageKey: string) => {
      try {
        const raw = localStorage.getItem(storageKey);
        if (!raw) return;
        const parsed = JSON.parse(raw);
        if (!Array.isArray(parsed)) return;
        let changed = false;
        for (const item of parsed) {
          if (item && typeof item.imageUrl === 'string' && item.imageUrl.startsWith('data:')) {
            const idbRef = await saveAdImageToIdb(
              `migrated-${item.id || Math.random().toString(36).slice(2, 8)}`,
              item.imageUrl
            );
            if (idbRef.startsWith('idb:')) {
              item.imageUrl = idbRef;
              changed = true;
            }
          }
        }
        if (changed) {
          localStorage.setItem(storageKey, JSON.stringify(parsed));
        }
      } catch {
        // ignore migration failure
      }
    };
    await migrateStorageKey(BILLBOARD_STORAGE_KEY);
    await migrateStorageKey(TOLL_BILLBOARD_STORAGE_KEY);
    await migrateStorageKey(BRIDGE_WATER_BILLBOARD_STORAGE_KEY);
    await migrateStorageKey(BRT_BILLBOARD_STORAGE_KEY);
    await migrateStorageKey(BUS_STOP_BILLBOARD_STORAGE_KEY);

    idbHydrated = true;
    dispatchCacheReadyEvent();
  })();
  return idbHydrationPromise;
}

export function subscribeBillboardCacheReady(listener: () => void): () => void {
  if (typeof window === 'undefined') return () => {};
  void hydrateBillboardImageCache();
  if (idbHydrated) {
    queueMicrotask(listener);
  }
  const handler = () => listener();
  window.addEventListener(BILLBOARD_CACHE_READY_EVENT, handler);
  return () => window.removeEventListener(BILLBOARD_CACHE_READY_EVENT, handler);
}

function readAdsList(storageKey: string, defaults: BillboardAd[]): BillboardAd[] {
  if (typeof window !== 'undefined' && !idbHydrationPromise) {
    void hydrateBillboardImageCache();
  }
  const cached = latestSavedAdsByKey.get(storageKey);
  if (cached && cached.length > 0) return cached;
  try {
    const raw = localStorage.getItem(storageKey);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    // fallback
  }
  return defaults;
}

export function getCustomBillboards(): BillboardAd[] {
  return readAdsList(BILLBOARD_STORAGE_KEY, DEFAULT_BILLBOARDS);
}

async function compactAdsForLocalStorage(ads: BillboardAd[]): Promise<BillboardAd[]> {
  return Promise.all(
    ads.map(async (ad, idx) => {
      if (ad.imageUrl && ad.imageUrl.startsWith('data:')) {
        const ref = await saveAdImageToIdb(`${ad.id || idx}-${Date.now()}`, ad.imageUrl);
        return { ...ad, imageUrl: ref };
      }
      return ad.imageUrl ? { ...ad, imageUrl: normalizeAdUrl(ad.imageUrl) } : ad;
    })
  );
}

function saveAdsList(storageKey: string, ads: BillboardAd[]): void {
  const normalizedAds = ads.map((ad) =>
    ad.imageUrl ? { ...ad, imageUrl: normalizeAdUrl(ad.imageUrl) } : ad
  );
  latestSavedAdsByKey.set(storageKey, normalizedAds);
  clearBillboardRenderCaches();

  const hasInlineDataUrl = normalizedAds.some(
    (a) => typeof a.imageUrl === 'string' && a.imageUrl.startsWith('data:')
  );
  if (!hasInlineDataUrl) {
    try {
      localStorage.setItem(storageKey, JSON.stringify(normalizedAds));
    } catch {
      // ignore storage quota errors; in-memory latestSavedAdsByKey still holds them
    }
    if (typeof window !== 'undefined' && typeof window.dispatchEvent === 'function' && typeof CustomEvent === 'function') {
      window.dispatchEvent(new CustomEvent(BILLBOARD_UPDATED_EVENT));
    }
    return;
  }
  if (typeof window !== 'undefined' && typeof window.dispatchEvent === 'function' && typeof CustomEvent === 'function') {
    window.dispatchEvent(new CustomEvent(BILLBOARD_UPDATED_EVENT));
  }
  void (async () => {
    try {
      const compact = await compactAdsForLocalStorage(normalizedAds);
      latestSavedAdsByKey.set(storageKey, compact);
      localStorage.setItem(storageKey, JSON.stringify(compact));
      if (typeof window !== 'undefined' && typeof window.dispatchEvent === 'function' && typeof CustomEvent === 'function') {
        window.dispatchEvent(new CustomEvent(BILLBOARD_UPDATED_EVENT));
      }
    } catch {
      // ignore storage quota errors
    }
  })();
}

export function saveCustomBillboards(ads: BillboardAd[]): void {
  saveAdsList(BILLBOARD_STORAGE_KEY, ads);
}

export function getTollGateBillboards(): BillboardAd[] {
  return readAdsList(TOLL_BILLBOARD_STORAGE_KEY, DEFAULT_TOLL_GATE_ADS);
}

export function saveTollGateBillboards(ads: BillboardAd[]): void {
  saveAdsList(TOLL_BILLBOARD_STORAGE_KEY, ads);
}

export function getBridgeWaterBillboards(): BillboardAd[] {
  return readAdsList(BRIDGE_WATER_BILLBOARD_STORAGE_KEY, DEFAULT_BRIDGE_WATER_ADS);
}

export function saveBridgeWaterBillboards(ads: BillboardAd[]): void {
  saveAdsList(BRIDGE_WATER_BILLBOARD_STORAGE_KEY, ads);
}

export function getBrtBillboards(): BillboardAd[] {
  return readAdsList(BRT_BILLBOARD_STORAGE_KEY, DEFAULT_BRT_ADS);
}

export function saveBrtBillboards(ads: BillboardAd[]): void {
  saveAdsList(BRT_BILLBOARD_STORAGE_KEY, ads);
}

export function getBusStopBillboards(): BillboardAd[] {
  return readAdsList(BUS_STOP_BILLBOARD_STORAGE_KEY, DEFAULT_BUS_STOP_ADS);
}

export function saveBusStopBillboards(ads: BillboardAd[]): void {
  saveAdsList(BUS_STOP_BILLBOARD_STORAGE_KEY, ads);
}

export function resetAllBillboardsToDefault(): void {
  try {
    latestSavedAdsByKey.clear();
    localStorage.removeItem(BILLBOARD_STORAGE_KEY);
    localStorage.removeItem(TOLL_BILLBOARD_STORAGE_KEY);
    localStorage.removeItem(BRIDGE_WATER_BILLBOARD_STORAGE_KEY);
    localStorage.removeItem(BRT_BILLBOARD_STORAGE_KEY);
    localStorage.removeItem(BUS_STOP_BILLBOARD_STORAGE_KEY);
    adImageMemoryCache.clear();
    decodedImageCache.clear();
    pendingImageLoads.clear();
    clearBillboardRenderCaches();
    void openAdsDb().then((db) => {
      if (!db) return;
      try {
        const tx = db.transaction(ADS_IDB_STORE, 'readwrite');
        tx.objectStore(ADS_IDB_STORE).clear();
      } catch {
        // ignore
      }
    });
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent(BILLBOARD_UPDATED_EVENT));
    }
  } catch {
    // ignore
  }
}

/**
 * Returns a combined ordered list of all ad slides across Toll Gate, Highway, 3rd Mainland Lagoon,
 * BRT, and Bus Stops for general roadside LED displays, prioritizing slides with custom images/links.
 */
export function getAllAdCarouselSlides(): BillboardAd[] {
  const combined = [
    ...getTollGateBillboards(),
    ...getCustomBillboards(),
    ...getBridgeWaterBillboards(),
    ...getBrtBillboards(),
    ...getBusStopBillboards(),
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
  const grad = ctx.createLinearGradient(0, 0, w, h);
  grad.addColorStop(0, ad.bgColor || '#1e1b4b');
  grad.addColorStop(1, '#09090b');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = ad.accentColor || '#facc15';
  ctx.lineWidth = Math.max(8, Math.round(w * 0.015));
  ctx.strokeRect(8, 8, w - 16, h - 16);

  ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
  for (let i = 0; i < w; i += 64) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i + 40, 0);
    ctx.lineTo(i - 80, h);
    ctx.lineTo(i - 120, h);
    ctx.closePath();
    ctx.fill();
  }

  ctx.fillStyle = ad.accentColor || '#facc15';
  ctx.fillRect(30, 26, Math.min(w - 60, Math.round(w * 0.44)), 34);
  ctx.fillStyle = '#09090b';
  ctx.font = `900 ${Math.max(14, Math.round(h * 0.042))}px "Bungee", sans-serif`;
  ctx.fillText(badgeText, 42, 49, Math.min(w - 84, Math.round(w * 0.41)));

  ctx.fillStyle = ad.textColor || '#ffffff';
  ctx.font = `900 ${Math.max(28, Math.round(h * 0.125))}px "Bungee", Impact, sans-serif`;
  ctx.shadowColor = 'rgba(0,0,0,0.85)';
  ctx.shadowBlur = 10;
  ctx.shadowOffsetX = 3;
  ctx.shadowOffsetY = 3;
  ctx.fillText(ad.brandName || 'ADVERTISE HERE', 38, Math.round(h * 0.46), w - 76);

  ctx.shadowBlur = 0;
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = 0;
  ctx.fillStyle = ad.accentColor || '#facc15';
  ctx.font = `700 ${Math.max(16, Math.round(h * 0.064))}px "Plus Jakarta Sans", sans-serif`;
  ctx.fillText(ad.tagline || 'Set custom ad images in Phone My Ads', 40, Math.round(h * 0.65), w - 80);

  ctx.fillStyle = '#ffffff';
  ctx.font = `600 ${Math.max(12, Math.round(h * 0.04))}px monospace`;
  ctx.fillText('⚡ MANAGE BILLBOARD IMAGES IN PHONE ➔ MY ADS APP', 40, h - 32, w - 80);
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
      if (renderedSlideCanvasCache.size >= 24) {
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
      const grad = ctx.createLinearGradient(0, 0, w, h);
      grad.addColorStop(0, ad.bgColor || '#1e1b4b');
      grad.addColorStop(1, '#09090b');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      const pad = Math.max(10, Math.round(Math.min(w, h) * 0.022));
      const innerW = w - pad * 2;
      const innerH = h - pad * 2;
      const hasBrand = Boolean(ad.brandName?.trim());
      const stripH = hasBrand ? Math.max(40, Math.round(h * 0.11)) : 0;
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
        ctx.fillStyle = 'rgba(9, 9, 11, 0.88)';
        ctx.fillRect(pad, h - pad - stripH, innerW, stripH);
        ctx.fillStyle = ad.accentColor || '#facc15';
        ctx.font = `900 ${Math.max(18, Math.round(stripH * 0.54))}px "Bungee", sans-serif`;
        ctx.fillText(ad.brandName, pad + 16, h - pad - Math.round(stripH * 0.3), innerW - 32);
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
  const w = options?.width ?? 1024;
  const h = options?.height ?? 720;
  const badgeText =
    options?.badgeText ??
    (ad.slot === 'TOLL_GATE'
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
  texture.generateMipmaps = false;
  texture.minFilter = THREE.LinearFilter;
  texture.magFilter = THREE.LinearFilter;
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
