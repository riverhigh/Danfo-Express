import * as THREE from 'three';

/**
 * Procedural texture generators with memory caching for ultra-crisp, zero-crash Lagos 3D rendering
 */

let cachedAsphaltTex: THREE.Texture | null = null;
let cachedCurbTex: THREE.Texture | null = null;
let cachedDashboardTex: THREE.Texture | null = null;
let cachedNairaTex: THREE.Texture | null = null;
const facadeTextureCache = new Map<string, THREE.Texture>();
const nightEmissiveCache = new Map<string, THREE.Texture>();
const signboardTextureCache = new Map<string, THREE.Texture>();
const busStopSignTextureCache = new Map<string, THREE.Texture>();
const bankSignTextureCache = new Map<string, THREE.Texture>();
const highwayGantryTextureCache = new Map<string, THREE.Texture>();
const roundaboutSignTextureCache = new Map<string, THREE.Texture>();
const boutiqueSignTextureCache = new Map<string, THREE.Texture>();
const policeLastwaSignTextureCache = new Map<string, THREE.Texture>();
let cachedHardwoodFloorTex: THREE.Texture | null = null;
let cachedBoutiqueRugTex: THREE.Texture | null = null;
const sharedTextureSet = new Set<THREE.Texture>();

const IS_MOBILE_VIEWPORT =
  typeof navigator !== 'undefined' &&
  (/Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent) ||
    (/Macintosh/i.test(navigator.userAgent) && navigator.maxTouchPoints > 1));

let sharedScratchCanvas: HTMLCanvasElement | null = null;

export function getScratchCanvas(width: number, height: number): {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
} {
  if (!sharedScratchCanvas) {
    sharedScratchCanvas = document.createElement('canvas');
  }
  const targetW = Math.max(1, Math.round(width));
  const targetH = Math.max(1, Math.round(height));
  if (sharedScratchCanvas.width !== targetW) sharedScratchCanvas.width = targetW;
  if (sharedScratchCanvas.height !== targetH) sharedScratchCanvas.height = targetH;
  const ctx = sharedScratchCanvas.getContext('2d', { willReadFrequently: true }) || sharedScratchCanvas.getContext('2d')!;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, targetW, targetH);
  return { canvas: sharedScratchCanvas, ctx };
}

export interface FinalizeTextureOptions {
  srgb?: boolean;
  wrapRepeat?: boolean;
  wrapS?: THREE.Wrapping;
  wrapT?: THREE.Wrapping;
  repeatX?: number;
  repeatY?: number;
  anisotropy?: number;
  generateMipmaps?: boolean;
}

export function finalizeCanvasToTexture(
  canvas: HTMLCanvasElement,
  ctx: CanvasRenderingContext2D,
  options: FinalizeTextureOptions = {}
): THREE.Texture {
  const {
    srgb = true,
    wrapRepeat = false,
    wrapS,
    wrapT,
    repeatX = 1,
    repeatY = 1,
    anisotropy,
    generateMipmaps,
  } = options;
  // Disable mipmaps on mobile to eliminate +33% VRAM overhead and GPU mip generation spikes.
  const useMipmaps = !IS_MOBILE_VIEWPORT && (generateMipmaps !== undefined ? generateMipmaps : wrapRepeat);
  const safeAnisotropy = useMipmaps
    ? Math.min(2, Math.max(1, anisotropy ?? 2))
    : 1;

  let tex: THREE.Texture;
  try {
    const w = Math.max(1, canvas.width);
    const h = Math.max(1, canvas.height);
    const img = ctx.getImageData(0, 0, w, h);
    // img.data owns its freshly allocated ArrayBuffer; wrap without cloning to halve startup memory churn.
    const dataView = new Uint8Array(img.data.buffer, img.data.byteOffset, img.data.byteLength);
    const dataTex = new THREE.DataTexture(dataView, w, h, THREE.RGBAFormat);
    dataTex.flipY = true;
    tex = dataTex;
  } catch {
    const fallbackCanvas = document.createElement('canvas');
    fallbackCanvas.width = Math.max(1, canvas.width);
    fallbackCanvas.height = Math.max(1, canvas.height);
    const fbCtx = fallbackCanvas.getContext('2d');
    if (fbCtx) fbCtx.drawImage(canvas, 0, 0);
    tex = new THREE.CanvasTexture(fallbackCanvas);
  }

  if (srgb) {
    tex.colorSpace = THREE.SRGBColorSpace;
  }
  if (wrapRepeat) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
  } else {
    if (wrapS !== undefined) tex.wrapS = wrapS;
    if (wrapT !== undefined) tex.wrapT = wrapT;
    if (repeatX !== 1 || repeatY !== 1) tex.repeat.set(repeatX, repeatY);
  }
  tex.generateMipmaps = useMipmaps;
  tex.minFilter = useMipmaps ? THREE.LinearMipmapLinearFilter : THREE.LinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.anisotropy = safeAnisotropy;
  tex.needsUpdate = true;
  return tex;
}

export function createStaticDataTexture(
  width: number,
  height: number,
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void,
  options: FinalizeTextureOptions = {}
): THREE.Texture {
  const { canvas, ctx } = getScratchCanvas(width, height);
  draw(ctx, canvas.width, canvas.height);
  return finalizeCanvasToTexture(canvas, ctx, options);
}

function registerSharedTexture(tex: THREE.Texture, keepMipmaps?: boolean): THREE.Texture {
  const useMipmaps = !IS_MOBILE_VIEWPORT && (keepMipmaps !== undefined ? keepMipmaps : tex.generateMipmaps);
  tex.generateMipmaps = useMipmaps;
  tex.minFilter = useMipmaps ? THREE.LinearMipmapLinearFilter : THREE.LinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.anisotropy = useMipmaps ? 2 : 1;
  (tex as any).__isSharedCachedTex = true;
  sharedTextureSet.add(tex);
  return tex;
}

export function isSharedCachedTexture(tex: THREE.Texture | null | undefined): boolean {
  if (!tex) return false;
  return (
    Boolean((tex as any).__isSharedCachedTex) ||
    tex === cachedAsphaltTex ||
    tex === cachedCurbTex ||
    tex === cachedDashboardTex ||
    tex === cachedNairaTex ||
    sharedTextureSet.has(tex)
  );
}

export function createAsphaltTexture(): THREE.Texture {
  if (cachedAsphaltTex) return cachedAsphaltTex;

  const { canvas, ctx } = getScratchCanvas(256, 256);

  // Base worn Lagos asphalt (avoids crushing into pure black under tone mapping)
  ctx.fillStyle = '#2b2927';
  ctx.fillRect(0, 0, 256, 256);

  // Fast grain and gravel speckles
  for (let i = 0; i < 3200; i++) {
    const x = Math.random() * 256;
    const y = Math.random() * 256;
    const brightness = Math.floor(Math.random() * 48) + 34;
    ctx.fillStyle = `rgb(${brightness}, ${brightness}, ${brightness})`;
    ctx.fillRect(x, y, 2, 2);
  }

  // Subtle tire skid mark streaks
  ctx.strokeStyle = 'rgba(18, 18, 18, 0.35)';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(70, 0);
  ctx.lineTo(70, 256);
  ctx.moveTo(185, 0);
  ctx.lineTo(185, 256);
  ctx.stroke();

  const texture = finalizeCanvasToTexture(canvas, ctx, {
    srgb: false,
    wrapRepeat: true,
    repeatX: 2,
    repeatY: 16,
  });
  cachedAsphaltTex = registerSharedTexture(texture);
  return cachedAsphaltTex;
}

export function createCurbTexture(): THREE.Texture {
  if (cachedCurbTex) return cachedCurbTex;

  const cw = IS_MOBILE_VIEWPORT ? 256 : 512;
  const ch = IS_MOBILE_VIEWPORT ? 64 : 128;
  const { canvas, ctx } = getScratchCanvas(cw, ch);
  ctx.setTransform(cw / 256, 0, 0, ch / 64, 0, 0);

  // Alternating Lagos Yellow and Black hazard stripes
  const stripeWidth = 32;
  for (let x = 0; x < 256; x += stripeWidth * 2) {
    ctx.fillStyle = '#facc15'; // Lagos Yellow
    ctx.fillRect(x, 0, stripeWidth, 64);
    ctx.fillStyle = '#09090b'; // Black
    ctx.fillRect(x + stripeWidth, 0, stripeWidth, 64);
  }

  const texture = finalizeCanvasToTexture(canvas, ctx, {
    srgb: true,
    wrapRepeat: true,
    repeatX: 16,
    repeatY: 1,
  });
  cachedCurbTex = registerSharedTexture(texture);
  return cachedCurbTex;
}

export function createBuildingFacadeTexture(name: string, accentColor: string): THREE.Texture {
  const cacheKey = `${name}::${accentColor}`;
  const existing = facadeTextureCache.get(cacheKey);
  if (existing) return existing;

  const w = IS_MOBILE_VIEWPORT ? 128 : 256;
  const h = IS_MOBILE_VIEWPORT ? 128 : 256;
  const { canvas, ctx } = getScratchCanvas(w, h);
  ctx.setTransform(w / 256, 0, 0, h / 256, 0, 0);

  // Concrete building base
  ctx.fillStyle = '#292524';
  ctx.fillRect(0, 0, 256, 256);

  // Windows grid
  for (let y = 70; y < 240; y += 35) {
    for (let x = 15; x < 240; x += 40) {
      // Window frame
      ctx.fillStyle = '#1c1917';
      ctx.fillRect(x, y, 28, 22);
      // Glass glow
      const isLit = ((x + y + name.length) % 3) !== 0;
      ctx.fillStyle = isLit ? '#fef08a' : '#0f172a';
      ctx.fillRect(x + 2, y + 2, 24, 18);
      // Air conditioner unit below some windows
      if ((x + y) % 5 === 0) {
        ctx.fillStyle = '#e2e8f0';
        ctx.fillRect(x + 5, y + 24, 18, 8);
      }
    }
  }

  // Shop signboard at ground floor
  ctx.fillStyle = accentColor;
  ctx.fillRect(0, 10, 256, 40);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 16px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(name, 128, 35, 244);

  const texture = registerSharedTexture(
    finalizeCanvasToTexture(canvas, ctx, {
      srgb: true,
      wrapRepeat: true,
      generateMipmaps: !IS_MOBILE_VIEWPORT,
    })
  );
  facadeTextureCache.set(cacheKey, texture);
  return texture;
}

export function createBuildingNightEmissiveTexture(name: string, accentColor: string): THREE.Texture {
  const cacheKey = `${name}::${accentColor}`;
  const existing = nightEmissiveCache.get(cacheKey);
  if (existing) return existing;

  const w = IS_MOBILE_VIEWPORT ? 128 : 256;
  const h = IS_MOBILE_VIEWPORT ? 128 : 256;
  const { canvas, ctx } = getScratchCanvas(w, h);
  ctx.setTransform(w / 256, 0, 0, h / 256, 0, 0);

  // Black non-emissive concrete mask
  ctx.fillStyle = '#000000';
  ctx.fillRect(0, 0, 256, 256);

  // Glowing night apartment/office windows matching createBuildingFacadeTexture grid
  for (let y = 70; y < 240; y += 35) {
    for (let x = 15; x < 240; x += 40) {
      const isLit = ((x + y + name.length) % 3) !== 0;
      if (isLit) {
        ctx.fillStyle = (x + y) % 2 === 0 ? '#fef08a' : '#fde68a';
        ctx.fillRect(x + 2, y + 2, 24, 18);
        ctx.fillStyle = '#ffffff';
        ctx.globalAlpha = 0.35;
        ctx.fillRect(x + 5, y + 4, 18, 12);
        ctx.globalAlpha = 1.0;
      }
    }
  }

  // Illuminated ground-floor signboard band & lettering
  ctx.fillStyle = accentColor;
  ctx.globalAlpha = 0.55;
  ctx.fillRect(0, 10, 256, 40);
  ctx.globalAlpha = 0.92;
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 16px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(name, 128, 35, 244);
  ctx.globalAlpha = 1.0;

  const texture = registerSharedTexture(
    finalizeCanvasToTexture(canvas, ctx, {
      srgb: true,
      wrapRepeat: true,
      generateMipmaps: !IS_MOBILE_VIEWPORT,
    })
  );
  nightEmissiveCache.set(cacheKey, texture);
  return texture;
}

export function createSignboardTexture(text: string, subtext: string, bgColor: string): THREE.Texture {
  const cacheKey = `${text}::${subtext}::${bgColor}`;
  const existing = signboardTextureCache.get(cacheKey);
  if (existing) return existing;

  const w = IS_MOBILE_VIEWPORT ? 192 : 512;
  const h = IS_MOBILE_VIEWPORT ? 60 : 160;
  const { canvas, ctx } = getScratchCanvas(w, h);
  ctx.setTransform(w / 512, 0, 0, h / 160, 0, 0);

  const isWhiteBg = bgColor.trim().toLowerCase() === '#ffffff' || bgColor.trim().toLowerCase() === '#fff';
  ctx.fillStyle = bgColor;
  ctx.fillRect(0, 0, 512, 160);

  // Border
  ctx.strokeStyle = isWhiteBg ? '#dc2626' : '#ffffff';
  ctx.lineWidth = 8;
  ctx.strokeRect(8, 8, 496, 144);

  // Text
  ctx.fillStyle = isWhiteBg ? '#dc2626' : '#ffffff';
  ctx.textAlign = 'center';
  if (isWhiteBg) {
    ctx.font = '900 28px "Arial Black", Impact, sans-serif';
    ctx.fillText(text, 256, 48, 480);

    ctx.font = '900 62px Impact, "Arial Black", sans-serif';
    ctx.fillText(subtext, 256, 126, 480);
  } else {
    ctx.font = '900 32px sans-serif';
    ctx.fillText(text, 256, 75, 480);

    ctx.font = '600 20px sans-serif';
    ctx.fillText(subtext, 256, 120, 480);
  }

  const texture = registerSharedTexture(finalizeCanvasToTexture(canvas, ctx, { srgb: true }));
  signboardTextureCache.set(cacheKey, texture);
  return texture;
}

export function createWideBannerTexture(text: string, subtext: string, bgColor: string): THREE.Texture {
  const cacheKey = `WIDE::${text}::${subtext}::${bgColor}`;
  const existing = signboardTextureCache.get(cacheKey);
  if (existing) return existing;

  const w = IS_MOBILE_VIEWPORT ? 256 : 768;
  const h = IS_MOBILE_VIEWPORT ? 32 : 64;
  const { canvas, ctx } = getScratchCanvas(w, h);
  ctx.setTransform(w / 1536, 0, 0, h / 128, 0, 0);

  const grad = ctx.createLinearGradient(0, 0, 1536, 0);
  grad.addColorStop(0, bgColor);
  grad.addColorStop(0.5, '#0284c7');
  grad.addColorStop(1, bgColor);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1536, 128);

  // Subtle diagonal Lagos BRT stripes
  ctx.fillStyle = 'rgba(250, 204, 21, 0.92)';
  ctx.fillRect(0, 0, 26, 128);
  ctx.fillRect(1510, 0, 26, 128);
  ctx.fillStyle = 'rgba(239, 68, 68, 0.92)';
  ctx.fillRect(26, 0, 12, 128);
  ctx.fillRect(1498, 0, 12, 128);

  // Crisp top & bottom trim border
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, 1536, 5);
  ctx.fillRect(0, 123, 1536, 5);

  // Route Headline & Fleet Subtext cleanly laid out with wide aspect ratio
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 42px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 768, 48, 1380);

  ctx.fillStyle = '#fde047';
  ctx.font = '700 26px sans-serif';
  ctx.fillText(subtext, 768, 94, 1380);

  const texture = registerSharedTexture(
    finalizeCanvasToTexture(canvas, ctx, { srgb: true, generateMipmaps: false }),
    false
  );
  signboardTextureCache.set(cacheKey, texture);
  return texture;
}

export function createBusStopSignTexture(
  stopName: string,
  nextStopLabel: string,
  stopUid?: string,
  isOppositeSide: boolean = false
): THREE.Texture {
  const cacheKey = `${stopName}::${nextStopLabel}::${stopUid || ''}::${isOppositeSide ? '1' : '0'}`;
  const existing = busStopSignTextureCache.get(cacheKey);
  if (existing) return existing;

  const w = IS_MOBILE_VIEWPORT ? 192 : 512;
  const h = IS_MOBILE_VIEWPORT ? 96 : 256;
  const { canvas, ctx } = getScratchCanvas(w, h);
  ctx.setTransform(w / 512, 0, 0, h / 256, 0, 0);

  // Lagos Yellow Header with Stop UID & Corridor Direction
  ctx.fillStyle = '#facc15';
  ctx.fillRect(0, 0, 512, 60);

  ctx.fillStyle = '#09090b';
  ctx.font = '900 19px sans-serif';
  ctx.textAlign = 'center';
  const headerText = stopUid
    ? `🚏 ${stopUid.toUpperCase()} • ${isOppositeSide ? 'TO IKEJA / MAINLAND' : 'TO CMS / ISLAND'}`
    : 'LAGOS BUS TRANSIT STOP 🚏';
  ctx.fillText(headerText, 256, 38, 492);

  // Green Main Body (or Deep Blue for Opposite Return Lane)
  ctx.fillStyle = isOppositeSide ? '#0369a1' : '#047857';
  ctx.fillRect(0, 60, 512, 196);

  // Border
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 6;
  ctx.strokeRect(6, 66, 500, 184);

  // Current Stop Name
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 28px sans-serif';
  ctx.fillText(stopName.toUpperCase(), 256, 120, 480);

  // Directional Next Bus Stop After This Stop
  ctx.fillStyle = '#fef08a';
  ctx.font = 'bold 22px sans-serif';
  ctx.fillText(
    `${isOppositeSide ? '↩ OTHER SIDE NEXT:' : '➔ NEXT STOP:'} ${nextStopLabel.toUpperCase()}`,
    256,
    172,
    480
  );

  ctx.fillStyle = '#a7f3d0';
  ctx.font = 'bold 16px sans-serif';
  ctx.fillText(
    isOppositeSide
      ? 'OUTBOUND CORRIDOR (MARYLAND ➔ IKEJA DIRECTION)'
      : 'INBOUND CORRIDOR (IKEJA ➔ MARYLAND ➔ OSHODI ➔ CMS)',
    256,
    220,
    480
  );

  const texture = registerSharedTexture(finalizeCanvasToTexture(canvas, ctx, { srgb: true }));
  busStopSignTextureCache.set(cacheKey, texture);
  return texture;
}

export function createDashboardClusterTexture(): THREE.Texture {
  if (cachedDashboardTex) return cachedDashboardTex;

  const { canvas, ctx } = getScratchCanvas(512, 256);

  // Dark textured dashboard background
  ctx.fillStyle = '#090d16';
  ctx.fillRect(0, 0, 512, 256);

  // High-tech textured mesh
  ctx.fillStyle = 'rgba(255, 255, 255, 0.04)';
  for (let y = 0; y < 256; y += 4) {
    ctx.fillRect(0, y, 512, 2);
  }

  // Instrument gauge bevel borders
  ctx.strokeStyle = '#1e293b';
  ctx.lineWidth = 4;

  // 1. Far Left Dial: Tachometer (RPM x1000)
  ctx.beginPath();
  ctx.arc(100, 135, 75, Math.PI * 0.75, Math.PI * 2.25);
  ctx.stroke();
  ctx.strokeStyle = '#f59e0b';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(100, 135, 75, Math.PI * 0.75, Math.PI * 1.85);
  ctx.stroke();
  // Redline
  ctx.strokeStyle = '#ef4444';
  ctx.beginPath();
  ctx.arc(100, 135, 75, Math.PI * 1.85, Math.PI * 2.25);
  ctx.stroke();
  ctx.fillStyle = '#94a3b8';
  ctx.font = 'bold 13px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('RPM x1000', 100, 155);

  // 2. Center-Left Dial: GRAPHIC FUEL GAUGE [E --- F]
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(205, 145, 48, Math.PI * 0.8, Math.PI * 2.2);
  ctx.stroke();

  // Fuel arc gradient: Red at E to Emerald at F
  ctx.strokeStyle = '#ef4444';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(205, 145, 48, Math.PI * 0.8, Math.PI * 1.2);
  ctx.stroke();
  ctx.strokeStyle = '#22c55e';
  ctx.beginPath();
  ctx.arc(205, 145, 48, Math.PI * 1.2, Math.PI * 2.2);
  ctx.stroke();

  // "E" and "F" Labels
  ctx.font = '900 16px monospace';
  ctx.fillStyle = '#ef4444';
  ctx.fillText('E', 175, 175);
  ctx.fillStyle = '#22c55e';
  ctx.fillText('F', 235, 175);
  ctx.fillStyle = '#facc15';
  ctx.font = 'bold 11px sans-serif';
  ctx.fillText('⛽ FUEL', 205, 135);

  // 3. Center-Right Dial: ACCELERATION / TORQUE METER (0 - 100%)
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(307, 145, 48, Math.PI * 0.8, Math.PI * 2.2);
  ctx.stroke();
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(307, 145, 48, Math.PI * 0.8, Math.PI * 2.2);
  ctx.stroke();
  ctx.fillStyle = '#38bdf8';
  ctx.font = '900 12px monospace';
  ctx.fillText('ACCEL %', 307, 135);
  ctx.fillStyle = '#94a3b8';
  ctx.font = '10px monospace';
  ctx.fillText('0', 280, 175);
  ctx.fillText('100', 335, 175);

  // 4. Far Right Dial: Speedometer (KM/H)
  ctx.strokeStyle = '#1e293b';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(412, 135, 75, Math.PI * 0.75, Math.PI * 2.25);
  ctx.stroke();
  ctx.strokeStyle = '#10b981';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(412, 135, 75, Math.PI * 0.75, Math.PI * 2.25);
  ctx.stroke();

  ctx.fillStyle = '#ffffff';
  ctx.font = '900 16px monospace';
  ctx.fillText('KM/H', 412, 155);

  // Speed Ticks (0, 20, 40, 60, 80, 100, 120, 140)
  for (let i = 0; i <= 7; i++) {
    const angle = Math.PI * 0.75 + (i / 7) * (Math.PI * 1.5);
    const x1 = 412 + Math.cos(angle) * 62;
    const y1 = 135 + Math.sin(angle) * 62;
    const x2 = 412 + Math.cos(angle) * 72;
    const y2 = 135 + Math.sin(angle) * 72;
    ctx.strokeStyle = i >= 5 ? '#ef4444' : '#e2e8f0';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();

    const speedVal = i * 20;
    const tx = 412 + Math.cos(angle) * 50;
    const ty = 135 + Math.sin(angle) * 50;
    ctx.fillStyle = i >= 5 ? '#ef4444' : '#cbd5e1';
    ctx.font = 'bold 9px monospace';
    ctx.fillText(`${speedVal}`, tx, ty + 3);
  }

  // Top Status Bar: Check Engine, Battery, Oil, High Beam
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(150, 15, 212, 36);
  ctx.strokeStyle = '#334155';
  ctx.strokeRect(150, 15, 212, 36);

  ctx.font = '10px sans-serif';
  ctx.fillStyle = '#eab308';
  ctx.fillText('⚡ 12.4V', 185, 36);
  ctx.fillStyle = '#22c55e';
  ctx.fillText('OIL: OK', 256, 36);
  ctx.fillStyle = '#38bdf8';
  ctx.fillText('BEAM', 325, 36);

  cachedDashboardTex = registerSharedTexture(finalizeCanvasToTexture(canvas, ctx, { srgb: false }));
  return cachedDashboardTex;
}

export function createNairaNoteTexture(): THREE.Texture {
  if (cachedNairaTex) return cachedNairaTex;

  const { canvas, ctx } = getScratchCanvas(256, 128);

  // Crisp Central Bank of Nigeria ₦1000 note gradient
  const grad = ctx.createLinearGradient(0, 0, 256, 128);
  grad.addColorStop(0, '#064e3b');
  grad.addColorStop(0.5, '#059669');
  grad.addColorStop(1, '#047857');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 128);

  // Outer border & guilloche pattern simulation
  ctx.strokeStyle = '#fef08a';
  ctx.lineWidth = 4;
  ctx.strokeRect(6, 6, 244, 116);

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 22px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('₦1000', 14, 34);
  ctx.fillText('₦1000', 170, 114);

  ctx.font = 'bold 13px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('CENTRAL BANK OF NIGERIA', 128, 55);

  ctx.fillStyle = '#d1fae5';
  ctx.font = '10px sans-serif';
  ctx.fillText('ONE THOUSAND NAIRA', 128, 75);

  // Security strip
  ctx.fillStyle = '#e2e8f0';
  ctx.fillRect(80, 6, 14, 116);

  cachedNairaTex = registerSharedTexture(finalizeCanvasToTexture(canvas, ctx, { srgb: false }));
  return cachedNairaTex;
}

export function createBankCorporateTexture(
  bankName: string = 'EKO CREST BANK',
  subText: string = 'COMMERCIAL BANKING • BULK CASH • DUAL TELLER'
): THREE.Texture {
  const cacheKey = `${bankName}::${subText}`;
  const existing = bankSignTextureCache.get(cacheKey);
  if (existing) return existing;

  const w = IS_MOBILE_VIEWPORT ? 192 : 512;
  const h = IS_MOBILE_VIEWPORT ? 72 : 192;
  const { canvas, ctx } = getScratchCanvas(w, h);
  ctx.setTransform(w / 512, 0, 0, h / 192, 0, 0);

  // Deep corporate navy blue gradient
  const grad = ctx.createLinearGradient(0, 0, 512, 192);
  grad.addColorStop(0, '#091e42');
  grad.addColorStop(0.5, '#0c2d6b');
  grad.addColorStop(1, '#081735');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 192);

  // Elegant gold trim border
  ctx.strokeStyle = '#facc15';
  ctx.lineWidth = 6;
  ctx.strokeRect(8, 8, 496, 176);

  // Inner subtle border
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
  ctx.lineWidth = 2;
  ctx.strokeRect(16, 16, 480, 160);

  // Bank Emblem / Building Icon
  ctx.fillStyle = '#facc15';
  ctx.font = '900 28px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('🏛️ ' + bankName.toUpperCase(), 256, 70);

  // Subtitle
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 18px sans-serif';
  ctx.fillText(subText.toUpperCase(), 256, 115);

  // Tagline
  ctx.fillStyle = '#93c5fd';
  ctx.font = '600 14px sans-serif';
  ctx.fillText('WALK-IN TELLER WITHDRAWAL (>₦100,000) • SAFE & SECURE', 256, 150);

  const tex = registerSharedTexture(finalizeCanvasToTexture(canvas, ctx, { srgb: false }));
  bankSignTextureCache.set(cacheKey, tex);
  return tex;
}

export function createBankQueueDisplayTexture(): THREE.Texture {
  const w = IS_MOBILE_VIEWPORT ? 192 : 384;
  const h = IS_MOBILE_VIEWPORT ? 64 : 128;
  const { canvas, ctx } = getScratchCanvas(w, h);
  ctx.setTransform(w / 384, 0, 0, h / 128, 0, 0);

  // Dark LED display panel
  ctx.fillStyle = '#05070c';
  ctx.fillRect(0, 0, 384, 128);

  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 4;
  ctx.strokeRect(4, 4, 376, 120);

  // Digital LED glow for Ticket announcement
  ctx.fillStyle = '#f59e0b';
  ctx.font = '900 24px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('NOW SERVING: B-041 @ COUNTER 2', 192, 48);

  ctx.fillStyle = '#10b981';
  ctx.font = 'bold 16px monospace';
  ctx.fillText('NEXT IN QUEUE: B-042 • B-043 • B-044', 192, 85);

  ctx.fillStyle = '#64748b';
  ctx.font = '11px sans-serif';
  ctx.fillText('PLEASE WAIT FOR CHIME BEFORE APPROACHING TELLER', 192, 112);

  return finalizeCanvasToTexture(canvas, ctx, { srgb: false });
}

export function createPosUmbrellaSignTexture(
  agentName: string = 'AUNTY BUKKY',
  themeColor: string = '#16a34a'
): THREE.Texture {
  const w = IS_MOBILE_VIEWPORT ? 192 : 384;
  const h = IS_MOBILE_VIEWPORT ? 96 : 192;
  const { canvas, ctx } = getScratchCanvas(w, h);
  ctx.setTransform(w / 384, 0, 0, h / 192, 0, 0);

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, 384, 192);

  // Header band
  ctx.fillStyle = themeColor;
  ctx.fillRect(0, 0, 384, 52);

  ctx.fillStyle = '#ffffff';
  ctx.font = '900 22px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`💳 ${agentName.toUpperCase()} POS`, 192, 36);

  // Main text
  ctx.fillStyle = '#0f172a';
  ctx.font = '900 26px sans-serif';
  ctx.fillText('CASH OUT HERE ₦', 192, 95);

  ctx.fillStyle = '#059669';
  ctx.font = 'bold 18px sans-serif';
  ctx.fillText('WITHDRAWAL • TRANSFER • AIRTIME', 192, 132);

  ctx.fillStyle = '#dc2626';
  ctx.font = '800 14px sans-serif';
  ctx.fillText('MAX: ₦100,000 PER TRANSACTION • 24/7', 192, 168);

  ctx.strokeStyle = themeColor;
  ctx.lineWidth = 6;
  ctx.strokeRect(3, 3, 378, 186);

  return finalizeCanvasToTexture(canvas, ctx, { srgb: false });
}

export function createCustomCarShopTexture(
  shopName: string = 'ALABA CUSTOM DANFO & SPRAY',
  subText: string = 'PAINT • BODY KITS • ARTWORK • HORNS'
): THREE.Texture {
  const w = IS_MOBILE_VIEWPORT ? 192 : 512;
  const h = IS_MOBILE_VIEWPORT ? 72 : 192;
  const { canvas, ctx } = getScratchCanvas(w, h);
  ctx.setTransform(w / 512, 0, 0, h / 192, 0, 0);

  const grad = ctx.createLinearGradient(0, 0, 512, 192);
  grad.addColorStop(0, '#78350f');
  grad.addColorStop(0.5, '#b45309');
  grad.addColorStop(1, '#92400e');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 192);

  // Yellow trim
  ctx.fillStyle = '#facc15';
  ctx.fillRect(0, 0, 512, 14);
  ctx.fillRect(0, 178, 512, 14);

  // Border
  ctx.strokeStyle = '#fef08a';
  ctx.lineWidth = 6;
  ctx.strokeRect(8, 8, 496, 176);

  ctx.fillStyle = '#ffffff';
  ctx.font = '900 28px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`🎨 ${shopName.toUpperCase()}`, 256, 68);

  ctx.fillStyle = '#fde047';
  ctx.font = 'bold 18px sans-serif';
  ctx.fillText('CUSTOM SPRAY PAINT • BODY TRIM', 256, 108);

  ctx.fillStyle = '#ffffff';
  ctx.font = '700 14px sans-serif';
  ctx.fillText(subText, 256, 148);

  return finalizeCanvasToTexture(canvas, ctx, { srgb: false });
}

export function createPoliceLastwaSignTexture(
  stationTitle: string = 'NIGERIA POLICE FORCE & LASTWA JOINT ENFORCEMENT COMMAND',
  subText: string = 'ZONE 2 AREA HEADQUARTERS • TRAFFIC COMPLIANCE & IMPOUND YARD'
): THREE.Texture {
  const key = `policeLastwa:${stationTitle}:${subText}`;
  const cached = policeLastwaSignTextureCache.get(key);
  if (cached) return cached;

  const w = IS_MOBILE_VIEWPORT ? 192 : 512;
  const h = IS_MOBILE_VIEWPORT ? 72 : 192;
  const { canvas, ctx } = getScratchCanvas(w, h);
  ctx.setTransform(w / 512, 0, 0, h / 192, 0, 0);

  // Left half police dark navy blue, Right half LASTWA wine / burgundy
  const grad = ctx.createLinearGradient(0, 0, 512, 0);
  grad.addColorStop(0, '#0f172a'); // Police Navy
  grad.addColorStop(0.48, '#1e293b');
  grad.addColorStop(0.52, '#4a0410'); // LASTWA Wine/Burgundy
  grad.addColorStop(1, '#831843');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 192);

  // Top header stripe: Police Blue/Yellow/Green on left, LASTWA Cream/Wine on right
  ctx.fillStyle = '#0284c7'; ctx.fillRect(0, 0, 170, 14);
  ctx.fillStyle = '#facc15'; ctx.fillRect(170, 0, 86, 14);
  ctx.fillStyle = '#fef08a'; ctx.fillRect(256, 0, 128, 14); // Cream
  ctx.fillStyle = '#9f1239'; ctx.fillRect(384, 0, 128, 14); // Wine

  // Yellow trim border
  ctx.strokeStyle = '#facc15';
  ctx.lineWidth = 5;
  ctx.strokeRect(6, 6, 500, 180);

  // Main text
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 20px sans-serif';
  ctx.fillText('🇳🇬 ' + stationTitle, 256, 58);

  // Subheaders
  ctx.fillStyle = '#fde047';
  ctx.font = 'bold 16px sans-serif';
  ctx.fillText('👮 NPF HIGHWAY PATROL  |  🚦 LASTWA TRAFFIC CORRECTION', 256, 102);

  ctx.fillStyle = '#cbd5e1';
  ctx.font = '700 13px sans-serif';
  ctx.fillText(subText, 256, 145);

  ctx.fillStyle = '#f43f5e';
  ctx.font = '800 11px sans-serif';
  ctx.fillText('ONE-WAY & OBSTRUCTION OFFENDERS WILL BE TOWED • FINES ENFORCED', 256, 172);

  const tex = registerSharedTexture(finalizeCanvasToTexture(canvas, ctx, { srgb: true }));
  policeLastwaSignTextureCache.set(key, tex);
  return tex;
}

export function createHighwayGantrySignTexture(
  mainDest: string = 'THIRD MAINLAND BRIDGE • CMS • VI',
  leftDest: string = 'IKORODU / OJOTA',
  rightDest: string = 'AIRPORT RD / IKEJA ALONG',
  footerText: string = '🚦 MAINTAIN 50 KM/H SPEED LIMIT • COMPLY WITH TRAFFIC SIGNALS',
  subtitleText: string = 'LAGOS EXPRESSWAY CORRIDOR • FED. MINISTRY OF WORKS'
): THREE.Texture {
  const cacheKey = `${mainDest}::${leftDest}::${rightDest}::${footerText}::${subtitleText}`;
  const existing = highwayGantryTextureCache.get(cacheKey);
  if (existing) return existing;

  const w = IS_MOBILE_VIEWPORT ? 384 : 1024;
  const h = IS_MOBILE_VIEWPORT ? 105 : 280;
  const { canvas, ctx } = getScratchCanvas(w, h);
  ctx.setTransform(w / 1024, 0, 0, h / 280, 0, 0);

  // Authentic Federal Ministry of Works / Lagos State Highway Green
  const bgGrad = ctx.createLinearGradient(0, 0, 0, 280);
  bgGrad.addColorStop(0, '#065f46');
  bgGrad.addColorStop(0.75, '#047857');
  bgGrad.addColorStop(1, '#064e3b');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, 1024, 280);

  // Reflective double white highway sign frame
  ctx.strokeStyle = '#f8fafc';
  ctx.lineWidth = 10;
  ctx.strokeRect(10, 10, 1004, 260);
  ctx.strokeStyle = 'rgba(248, 250, 252, 0.35)';
  ctx.lineWidth = 2;
  ctx.strokeRect(20, 20, 984, 240);

  // Subtle vertical lane dividers separating left / center / right exits
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(275, 26);
  ctx.lineTo(275, 198);
  ctx.moveTo(749, 26);
  ctx.lineTo(749, 198);
  ctx.stroke();

  // Left Exit Section (with crisp directional arrow)
  ctx.fillStyle = '#a7f3d0';
  ctx.font = '800 15px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('LEFT / SERVICE EXIT', 34, 48);
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 25px sans-serif';
  ctx.fillText('↖ ' + leftDest, 32, 92, 232);

  // Center Main Expressway Section
  ctx.textAlign = 'center';
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(420, 24, 184, 24);
  ctx.fillStyle = '#064e3b';
  ctx.font = '900 14px sans-serif';
  ctx.fillText('LAGOS STATE HWY', 512, 41);

  ctx.fillStyle = '#facc15';
  ctx.font = '900 38px sans-serif';
  ctx.fillText('↑ ' + mainDest, 512, 114, 456);

  ctx.font = '800 20px sans-serif';
  ctx.fillStyle = '#ecfdf5';
  ctx.fillText(subtitleText, 512, 162, 460);

  // Right Exit Section (with crisp directional arrow)
  ctx.textAlign = 'right';
  ctx.fillStyle = '#a7f3d0';
  ctx.font = '800 15px sans-serif';
  ctx.fillText('RIGHT EXIT / SPUR', 990, 48);
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 25px sans-serif';
  ctx.fillText(rightDest + ' ↗', 992, 92, 232);

  // High-contrast Footer Distance / Advisory Strip
  ctx.fillStyle = '#022c22';
  ctx.fillRect(16, 206, 992, 54);
  ctx.fillStyle = '#facc15';
  ctx.font = '900 21px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(footerText, 512, 241, 968);

  const tex = registerSharedTexture(
    finalizeCanvasToTexture(canvas, ctx, { srgb: true, generateMipmaps: false }),
    false
  );
  highwayGantryTextureCache.set(cacheKey, tex);
  return tex;
}

export function createRoundaboutSignTexture(
  name: string = 'MARYLAND INDEPENDENCE ROUNDABOUT'
): THREE.Texture {
  const existing = roundaboutSignTextureCache.get(name);
  if (existing) return existing;

  const w = IS_MOBILE_VIEWPORT ? 192 : 512;
  const h = IS_MOBILE_VIEWPORT ? 96 : 256;
  const { canvas, ctx } = getScratchCanvas(w, h);
  ctx.setTransform(w / 512, 0, 0, h / 256, 0, 0);

  // Blue traffic circle background
  ctx.fillStyle = '#1d4ed8';
  ctx.fillRect(0, 0, 512, 256);

  // White border
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 8;
  ctx.strokeRect(8, 8, 496, 240);

  // White circulating arrows symbol
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(256, 105, 45, 0, Math.PI * 1.8);
  ctx.stroke();

  // Arrowhead
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.moveTo(295, 68);
  ctx.lineTo(315, 62);
  ctx.lineTo(305, 84);
  ctx.closePath();
  ctx.fill();

  // Roundabout title
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 22px sans-serif';
  ctx.fillText(name.toUpperCase(), 256, 185);

  ctx.fillStyle = '#facc15';
  ctx.font = 'bold 16px sans-serif';
  ctx.fillText('YIELD TO TRAFFIC ON ROUNDABOUT RING', 256, 220);

  const tex = registerSharedTexture(finalizeCanvasToTexture(canvas, ctx, { srgb: true }));
  roundaboutSignTextureCache.set(name, tex);
  return tex;
}

export function createHardwoodFloorTexture(): THREE.Texture {
  if (cachedHardwoodFloorTex) return cachedHardwoodFloorTex;

  const size = IS_MOBILE_VIEWPORT ? 128 : 512;
  const { canvas, ctx } = getScratchCanvas(size, size);
  ctx.setTransform(size / 512, 0, 0, size / 512, 0, 0);

  ctx.fillStyle = '#8b5a2b';
  ctx.fillRect(0, 0, 512, 512);

  const plankCols = 8;
  const plankRows = 4;
  const plankW = 512 / plankCols;
  const plankH = 512 / plankRows;
  const tones = ['#946032', '#7e4e24', '#8b572a', '#9c6737', '#754820'];

  for (let col = 0; col < plankCols; col++) {
    const stagger = (col % 2) * (plankH * 0.5);
    for (let row = -1; row <= plankRows; row++) {
      const y = row * plankH + stagger;
      const x = col * plankW;
      ctx.fillStyle = tones[(col * 3 + row + 5) % tones.length];
      ctx.fillRect(x + 1, y + 1, plankW - 2, plankH - 2);

      ctx.strokeStyle = 'rgba(42, 22, 10, 0.22)';
      ctx.lineWidth = 1;
      for (let g = 0; g < 6; g++) {
        const gx = x + 6 + g * ((plankW - 12) / 5);
        ctx.beginPath();
        ctx.moveTo(gx, y + 2);
        ctx.bezierCurveTo(gx + 3, y + plankH * 0.35, gx - 3, y + plankH * 0.65, gx, y + plankH - 2);
        ctx.stroke();
      }

      ctx.strokeStyle = '#3f2310';
      ctx.lineWidth = 2;
      ctx.strokeRect(x + 0.5, y + 0.5, plankW - 1, plankH - 1);
    }
  }

  cachedHardwoodFloorTex = registerSharedTexture(
    finalizeCanvasToTexture(canvas, ctx, {
      srgb: true,
      wrapRepeat: true,
      repeatX: 3.5,
      repeatY: 4.5,
    })
  );
  return cachedHardwoodFloorTex;
}

export function createBoutiqueRugTexture(): THREE.Texture {
  if (cachedBoutiqueRugTex) return cachedBoutiqueRugTex;

  const size = IS_MOBILE_VIEWPORT ? 128 : 512;
  const { canvas, ctx } = getScratchCanvas(size, size);
  ctx.setTransform(size / 512, 0, 0, size / 512, 0, 0);

  // Outer mint/emerald rim
  ctx.beginPath();
  ctx.arc(256, 256, 248, 0, Math.PI * 2);
  ctx.fillStyle = '#34d399';
  ctx.fill();

  // Deep forest green ring
  ctx.beginPath();
  ctx.arc(256, 256, 224, 0, Math.PI * 2);
  ctx.fillStyle = '#064e3b';
  ctx.fill();

  // Vibrant gold-yellow inner medallion
  ctx.beginPath();
  ctx.arc(256, 256, 176, 0, Math.PI * 2);
  ctx.fillStyle = '#facc15';
  ctx.fill();

  // Stylized teardrop speech/pin motif matching Eko Drip boutique floor emblem
  ctx.beginPath();
  ctx.ellipse(246, 256, 108, 62, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#064e3b';
  ctx.fill();

  ctx.beginPath();
  ctx.arc(298, 256, 36, 0, Math.PI * 2);
  ctx.fillStyle = '#facc15';
  ctx.fill();

  cachedBoutiqueRugTex = registerSharedTexture(finalizeCanvasToTexture(canvas, ctx, { srgb: true }));
  return cachedBoutiqueRugTex;
}

export function createBoutiqueSignTexture(
  title: string = 'EKO DRIP BOUTIQUE',
  sub: string = 'LAGOS STREETWEAR • SUITS • AGBADA'
): THREE.Texture {
  const key = `${title}|${sub}`;
  const existing = boutiqueSignTextureCache.get(key);
  if (existing) return existing;

  const w = IS_MOBILE_VIEWPORT ? 192 : 512;
  const h = IS_MOBILE_VIEWPORT ? 48 : 128;
  const { canvas, ctx } = getScratchCanvas(w, h);
  ctx.setTransform(w / 1024, 0, 0, h / 256, 0, 0);

  const grad = ctx.createLinearGradient(0, 0, 1024, 0);
  grad.addColorStop(0, '#09090b');
  grad.addColorStop(0.5, '#064e3b');
  grad.addColorStop(1, '#09090b');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 256);

  ctx.strokeStyle = '#facc15';
  ctx.lineWidth = 10;
  ctx.strokeRect(10, 10, 1004, 236);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#facc15';
  ctx.font = '900 58px sans-serif';
  ctx.fillText(title, 512, 118);

  ctx.fillStyle = '#34d399';
  ctx.font = 'bold 28px monospace';
  ctx.fillText(sub, 512, 188);

  const tex = registerSharedTexture(finalizeCanvasToTexture(canvas, ctx, { srgb: true }));
  boutiqueSignTextureCache.set(key, tex);
  return tex;
}

const loungeSignTextureCache = new Map<string, THREE.Texture>();

export function createLoungeSignTexture(
  title: string = "EKO PALM WINE & CHILL LOUNGE",
  sub: string = 'FRESH PALM WINE • ICE COLD BEER • PEPPER SOUP'
): THREE.Texture {
  const key = `${title}|${sub}`;
  const existing = loungeSignTextureCache.get(key);
  if (existing) return existing;

  const w = IS_MOBILE_VIEWPORT ? 192 : 512;
  const h = IS_MOBILE_VIEWPORT ? 48 : 128;
  const { canvas, ctx } = getScratchCanvas(w, h);
  ctx.setTransform(w / 1024, 0, 0, h / 256, 0, 0);

  const grad = ctx.createLinearGradient(0, 0, 1024, 0);
  grad.addColorStop(0, '#1c1008');
  grad.addColorStop(0.5, '#451a03');
  grad.addColorStop(1, '#1c1008');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 256);

  ctx.strokeStyle = '#f59e0b';
  ctx.lineWidth = 10;
  ctx.strokeRect(10, 10, 1004, 236);

  ctx.strokeStyle = '#10b981';
  ctx.lineWidth = 3;
  ctx.strokeRect(20, 20, 984, 216);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#fde68a';
  ctx.font = '900 50px sans-serif';
  ctx.fillText(title, 512, 114, 960);

  ctx.fillStyle = '#34d399';
  ctx.font = 'bold 26px monospace';
  ctx.fillText(sub, 512, 186, 960);

  const tex = registerSharedTexture(finalizeCanvasToTexture(canvas, ctx, { srgb: true }));
  loungeSignTextureCache.set(key, tex);
  return tex;
}

let cachedMobileWcTex: THREE.Texture | null = null;

export function createMobileToiletSignTexture(): THREE.Texture {
  if (cachedMobileWcTex) return cachedMobileWcTex;

  const w = IS_MOBILE_VIEWPORT ? 192 : 512;
  const h = IS_MOBILE_VIEWPORT ? 72 : 192;
  const { canvas, ctx } = getScratchCanvas(w, h);
  ctx.setTransform(w / 512, 0, 0, h / 192, 0, 0);

  ctx.fillStyle = '#0369a1';
  ctx.fillRect(0, 0, 512, 192);

  ctx.strokeStyle = '#facc15';
  ctx.lineWidth = 8;
  ctx.strokeRect(8, 8, 496, 176);

  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.font = '900 42px sans-serif';
  ctx.fillText('WC • MOBILE TOILET', 256, 86, 480);

  ctx.fillStyle = '#fef08a';
  ctx.font = 'bold 26px monospace';
  ctx.fillText('CLEAN & FRESH · ₦100 USE', 256, 146, 480);

  cachedMobileWcTex = registerSharedTexture(finalizeCanvasToTexture(canvas, ctx, { srgb: true }));
  return cachedMobileWcTex;
}

const licensePlateTextureCache = new Map<string, THREE.Texture>();

export function createLicensePlateTexture(
  plateText: string = 'KTU-419XY',
  variant: 'COMMERCIAL' | 'PRIVATE' | 'POLICE' | 'ARMY' = 'COMMERCIAL'
): THREE.Texture {
  const key = `${plateText}::${variant}`;
  const existing = licensePlateTextureCache.get(key);
  if (existing) return existing;

  const w = IS_MOBILE_VIEWPORT ? 192 : 256;
  const h = IS_MOBILE_VIEWPORT ? 72 : 96;
  const { canvas, ctx } = getScratchCanvas(w, h);
  ctx.setTransform(w / 256, 0, 0, h / 96, 0, 0);

  const bgHex =
    variant === 'COMMERCIAL'
      ? '#fef08a'
      : variant === 'POLICE'
        ? '#0f172a'
        : variant === 'ARMY'
          ? '#14532d'
          : '#f8fafc';
  const mainTextHex =
    variant === 'COMMERCIAL'
      ? '#09090b'
      : variant === 'POLICE'
        ? '#facc15'
        : variant === 'ARMY'
          ? '#fef08a'
          : '#1e3a8a';

  ctx.fillStyle = bgHex;
  ctx.fillRect(0, 0, 256, 96);

  // Stamped metal border
  ctx.strokeStyle = variant === 'COMMERCIAL' ? '#18181b' : '#334155';
  ctx.lineWidth = 4;
  ctx.strokeRect(4, 4, 248, 88);

  // Top Lagos State header band
  ctx.fillStyle = variant === 'COMMERCIAL' ? '#15803d' : variant === 'POLICE' ? '#1d4ed8' : '#166534';
  ctx.fillRect(6, 6, 244, 22);

  ctx.fillStyle = '#ffffff';
  ctx.font = '900 12px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('LAGOS • CENTRE OF EXCELLENCE', 128, 21);

  // Registration characters
  ctx.fillStyle = mainTextHex;
  ctx.font = '900 34px monospace';
  ctx.fillText(plateText, 128, 68);

  // Mounting bolts
  ctx.fillStyle = '#94a3b8';
  ctx.beginPath();
  ctx.arc(18, 48, 3.5, 0, Math.PI * 2);
  ctx.arc(238, 48, 3.5, 0, Math.PI * 2);
  ctx.fill();

  const tex = registerSharedTexture(finalizeCanvasToTexture(canvas, ctx, { srgb: true }));
  licensePlateTextureCache.set(key, tex);
  return tex;
}

const airportSignTextureCache = new Map<string, THREE.Texture>();

export function createAirportGantrySignTexture(
  title: string = 'MURTALA MUHAMMED INT’L AIRPORT (MMIA)',
  sub: string = 'IKEJA TERMINALS • DEPARTURES & ARRIVALS'
): THREE.Texture {
  const key = `${title}::${sub}`;
  const existing = airportSignTextureCache.get(key);
  if (existing) return existing;

  const w = IS_MOBILE_VIEWPORT ? 192 : 512;
  const h = IS_MOBILE_VIEWPORT ? 48 : 128;
  const { canvas, ctx } = getScratchCanvas(w, h);
  ctx.setTransform(w / 1024, 0, 0, h / 256, 0, 0);

  const grad = ctx.createLinearGradient(0, 0, 1024, 0);
  grad.addColorStop(0, '#0c4a6e');
  grad.addColorStop(0.5, '#0369a1');
  grad.addColorStop(1, '#0c4a6e');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 256);

  ctx.strokeStyle = '#f8fafc';
  ctx.lineWidth = 10;
  ctx.strokeRect(10, 10, 1004, 236);

  ctx.fillStyle = '#facc15';
  ctx.fillRect(16, 186, 992, 50);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 40px sans-serif';
  ctx.fillText(`✈ ${title}`, 512, 92, 960);

  ctx.fillStyle = '#bae6fd';
  ctx.font = 'bold 26px sans-serif';
  ctx.fillText(sub, 512, 148, 960);

  ctx.fillStyle = '#09090b';
  ctx.font = '900 22px sans-serif';
  ctx.fillText('RIGHT EXIT ➔ AIRPORT SPUR BOULEVARD (1645M) • MAX SPEED 40 KM/H', 512, 219, 960);

  const tex = registerSharedTexture(
    finalizeCanvasToTexture(canvas, ctx, { srgb: true, generateMipmaps: false }),
    false
  );
  airportSignTextureCache.set(key, tex);
  return tex;
}

let cachedLagoonWaterTex: THREE.Texture | null = null;

export function createLagoonWaterTexture(): THREE.Texture {
  if (cachedLagoonWaterTex) return cachedLagoonWaterTex;

  const size = IS_MOBILE_VIEWPORT ? 128 : 512;
  const { canvas, ctx } = getScratchCanvas(size, size);
  ctx.setTransform(size / 512, 0, 0, size / 512, 0, 0);

  const grad = ctx.createLinearGradient(0, 0, 512, 512);
  grad.addColorStop(0, '#041c2c');
  grad.addColorStop(0.5, '#072f42');
  grad.addColorStop(1, '#031524');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 240; i++) {
    const x = (Math.sin(i * 19.3) * 0.5 + 0.5) * 512;
    const y = (Math.cos(i * 43.7) * 0.5 + 0.5) * 512;
    const w = 20 + (i % 6) * 12;
    ctx.fillStyle =
      i % 4 === 0
        ? 'rgba(56, 189, 248, 0.16)'
        : i % 3 === 0
        ? 'rgba(14, 116, 144, 0.22)'
        : i % 2 === 0
        ? 'rgba(20, 184, 166, 0.14)'
        : 'rgba(2, 12, 24, 0.34)';
    ctx.fillRect(x, y, w, 3);
  }

  cachedLagoonWaterTex = registerSharedTexture(
    finalizeCanvasToTexture(canvas, ctx, {
      srgb: true,
      wrapRepeat: true,
      repeatX: 18,
      repeatY: 125,
    })
  );
  return cachedLagoonWaterTex;
}

const speedSignTextureCache = new Map<string, THREE.Texture>();

export function createSpeedLimitSignTexture(limitText: string = '80'): THREE.Texture {
  const existing = speedSignTextureCache.get(limitText);
  if (existing) return existing;

  const size = IS_MOBILE_VIEWPORT ? 128 : 256;
  const { canvas, ctx } = getScratchCanvas(size, size);
  ctx.setTransform(size / 256, 0, 0, size / 256, 0, 0);

  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(0, 0, 256, 256);

  ctx.strokeStyle = '#dc2626';
  ctx.lineWidth = 26;
  ctx.beginPath();
  ctx.arc(128, 128, 102, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = '#09090b';
  ctx.textAlign = 'center';
  ctx.font = '900 94px sans-serif';
  ctx.fillText(limitText, 128, 148);
  ctx.font = 'bold 28px sans-serif';
  ctx.fillText('KM/H', 128, 186);

  const tex = registerSharedTexture(finalizeCanvasToTexture(canvas, ctx, { srgb: true }));
  speedSignTextureCache.set(limitText, tex);
  return tex;
}



