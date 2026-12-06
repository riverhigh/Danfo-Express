import * as THREE from 'three';

export interface BillboardAd {
  id: string;
  slot?: 'HIGHWAY' | 'TOLL_GATE';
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
];

const BILLBOARD_STORAGE_KEY = 'danfo_custom_billboards';
const TOLL_BILLBOARD_STORAGE_KEY = 'danfo_toll_gate_billboards';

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

export function resetAllBillboardsToDefault(): void {
  try {
    localStorage.removeItem(BILLBOARD_STORAGE_KEY);
    localStorage.removeItem(TOLL_BILLBOARD_STORAGE_KEY);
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
  ctx.fillRect(36, 32, Math.min(w - 72, 360), 38);
  ctx.fillStyle = '#09090b';
  ctx.font = '900 20px "Bungee", sans-serif';
  ctx.fillText(badgeText, 50, 58);

  ctx.fillStyle = ad.textColor || '#ffffff';
  ctx.font = `900 ${w >= 900 ? 60 : 48}px "Bungee", Impact, sans-serif`;
  ctx.shadowColor = 'rgba(0,0,0,0.85)';
  ctx.shadowBlur = 12;
  ctx.shadowOffsetX = 4;
  ctx.shadowOffsetY = 4;
  ctx.fillText(ad.brandName || 'ADVERTISE HERE', 46, Math.round(h * 0.42), w - 92);

  ctx.shadowBlur = 0;
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = 0;
  ctx.fillStyle = ad.accentColor || '#facc15';
  ctx.font = `700 ${w >= 900 ? 30 : 26}px "Plus Jakarta Sans", sans-serif`;
  ctx.fillText(ad.tagline || 'Set custom ad images in Admin', 48, Math.round(h * 0.6), w - 96);

  ctx.fillStyle = '#ffffff';
  ctx.font = '600 20px monospace';
  ctx.fillText('⚡ MANAGE BILLBOARD IMAGES IN PHONE / START SETTINGS ➔ ADMIN ADS', 48, h - 42, w - 96);
}

export function createBillboardTexture(
  ad: BillboardAd,
  options?: { width?: number; height?: number; badgeText?: string }
): THREE.CanvasTexture {
  const w = options?.width ?? 1024;
  const h = options?.height ?? 512;
  const badgeText = options?.badgeText ?? (ad.slot === 'TOLL_GATE' ? 'LEKKI TOLL LED PILLAR' : 'LAGOS EXPRESSWAY LED');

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
