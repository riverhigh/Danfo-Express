import * as THREE from 'three';

export interface BillboardAd {
  id: string;
  slot?: 'HIGHWAY' | 'TOLL_GATE' | 'BRIDGE_WATER';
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
    tagline: "Hot Smokey Jollof Delivered in 20 Mins Flat!",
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

const BILLBOARD_STORAGE_KEY = 'danfo_custom_billboards';
const TOLL_BILLBOARD_STORAGE_KEY = 'danfo_toll_gate_billboards';
const BRIDGE_WATER_BILLBOARD_STORAGE_KEY = 'danfo_bridge_water_billboards';

export function getCustomBillboards(): BillboardAd[] {
  try {
    const raw = localStorage.getItem(BILLBOARD_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    // fallback
  }
  return DEFAULT_BILLBOARDS;
}

export function saveCustomBillboards(ads: BillboardAd[]): void {
  try {
    localStorage.setItem(BILLBOARD_STORAGE_KEY, JSON.stringify(ads));
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent(BILLBOARD_UPDATED_EVENT));
    }
  } catch {
    // ignore storage quota errors
  }
}

export function getTollGateBillboards(): BillboardAd[] {
  try {
    const raw = localStorage.getItem(TOLL_BILLBOARD_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    // fallback
  }
  return DEFAULT_TOLL_GATE_ADS;
}

export function saveTollGateBillboards(ads: BillboardAd[]): void {
  try {
    localStorage.setItem(TOLL_BILLBOARD_STORAGE_KEY, JSON.stringify(ads));
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent(BILLBOARD_UPDATED_EVENT));
    }
  } catch {
    // ignore
  }
}

export function getBridgeWaterBillboards(): BillboardAd[] {
  try {
    const raw = localStorage.getItem(BRIDGE_WATER_BILLBOARD_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length >= 30) return parsed;
    }
  } catch {
    // fallback
  }
  return DEFAULT_BRIDGE_WATER_ADS;
}

export function saveBridgeWaterBillboards(ads: BillboardAd[]): void {
  try {
    localStorage.setItem(BRIDGE_WATER_BILLBOARD_STORAGE_KEY, JSON.stringify(ads));
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent(BILLBOARD_UPDATED_EVENT));
    }
  } catch {
    // ignore
  }
}

export function resetAllBillboardsToDefault(): void {
  try {
    localStorage.removeItem(BILLBOARD_STORAGE_KEY);
    localStorage.removeItem(TOLL_BILLBOARD_STORAGE_KEY);
    localStorage.removeItem(BRIDGE_WATER_BILLBOARD_STORAGE_KEY);
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent(BILLBOARD_UPDATED_EVENT));
    }
  } catch {
    // ignore
  }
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
  ctx.lineWidth = Math.max(10, Math.round(w * 0.015));
  ctx.strokeRect(10, 10, w - 20, h - 20);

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
  ctx.fillRect(36, 32, Math.min(w - 72, 420), 40);
  ctx.fillStyle = '#09090b';
  ctx.font = '900 20px "Bungee", sans-serif';
  ctx.fillText(badgeText, 50, 59);

  ctx.fillStyle = ad.textColor || '#ffffff';
  ctx.font = `900 ${w >= 900 ? 64 : 48}px "Bungee", Impact, sans-serif`;
  ctx.shadowColor = 'rgba(0,0,0,0.85)';
  ctx.shadowBlur = 12;
  ctx.shadowOffsetX = 4;
  ctx.shadowOffsetY = 4;
  ctx.fillText(ad.brandName || 'ADVERTISE HERE', 46, Math.round(h * 0.44), w - 92);

  ctx.shadowBlur = 0;
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = 0;
  ctx.fillStyle = ad.accentColor || '#facc15';
  ctx.font = `700 ${w >= 900 ? 32 : 26}px "Plus Jakarta Sans", sans-serif`;
  ctx.fillText(ad.tagline || 'Set custom ad images in Phone My Ads', 48, Math.round(h * 0.62), w - 96);

  ctx.fillStyle = '#ffffff';
  ctx.font = '600 20px monospace';
  ctx.fillText('⚡ MANAGE BILLBOARD IMAGES IN PHONE ➔ MY ADS APP', 48, h - 42, w - 96);
}

export function createBillboardTexture(
  ad: BillboardAd,
  options?: { width?: number; height?: number; badgeText?: string }
): THREE.CanvasTexture {
  const w = options?.width ?? 1024;
  const h = options?.height ?? 512;
  const badgeText =
    options?.badgeText ??
    (ad.slot === 'TOLL_GATE'
      ? 'LEKKI TOLL PLAZA SKYBOARD'
      : ad.slot === 'BRIDGE_WATER'
      ? '3RD MAINLAND WATERWAY LED'
      : 'LAGOS EXPRESSWAY LED');

  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  drawFallbackBillboard(ctx, ad, w, h, badgeText);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;

  if (ad.imageUrl && typeof Image !== 'undefined') {
    const img = new Image();
    if (!ad.imageUrl.startsWith('data:') && !ad.imageUrl.startsWith('blob:')) {
      img.crossOrigin = 'anonymous';
    }
    img.onload = () => {
      try {
        ctx.fillStyle = '#09090b';
        ctx.fillRect(0, 0, w, h);

        // Cover fit inside illuminated LED frame
        const pad = 12;
        const innerW = w - pad * 2;
        const innerH = h - pad * 2;
        const scale = Math.max(innerW / Math.max(1, img.width), innerH / Math.max(1, img.height));
        const dw = img.width * scale;
        const dh = img.height * scale;
        const dx = pad + (innerW - dw) * 0.5;
        const dy = pad + (innerH - dh) * 0.5;

        ctx.save();
        ctx.beginPath();
        ctx.rect(pad, pad, innerW, innerH);
        ctx.clip();
        ctx.drawImage(img, dx, dy, dw, dh);
        ctx.restore();

        // Subtle caption strip if headline was set alongside image
        if (ad.brandName?.trim()) {
          ctx.fillStyle = 'rgba(9, 9, 11, 0.72)';
          ctx.fillRect(pad, h - 68, innerW, 56);
          ctx.fillStyle = ad.accentColor || '#facc15';
          ctx.font = '900 26px "Bungee", sans-serif';
          ctx.fillText(ad.brandName, 28, h - 32, innerW - 40);
        }

        // Illuminated outer border
        ctx.strokeStyle = ad.accentColor || '#facc15';
        ctx.lineWidth = 14;
        ctx.strokeRect(7, 7, w - 14, h - 14);

        texture.needsUpdate = true;
      } catch {
        // Ignore CORS-tainted draw fallback cleanly
      }
    };
    img.src = ad.imageUrl;
  }

  return texture;
}
