import * as THREE from 'three';
import type { HairStyleId, PlayerOutfit } from '../../types/game';

export type FacialHairStyle = 'NONE' | 'STUBBLE' | 'GOATEE' | 'BEARD';

export interface StylizedHumanOptions {
  outfit?: PlayerOutfit;
  topColor?: number | string;
  accentColor?: number | string;
  pantsColor?: number | string;
  shoeColor?: number | string;
  shoeSoleColor?: number | string;
  skinColor?: number | string;
  hairStyle?:
    | HairStyleId
    | 'GELE'
    | 'HEADPHONES'
    | 'BEANIE'
    | 'BERET'
    | 'NONE';
  hairColor?: number | string;
  facialHair?: FacialHairStyle;
  gender?: 'MALE' | 'FEMALE';
  isWoman?: boolean;
  isBlazer?: boolean;
  isShorts?: boolean;
  isRobe?: boolean;
  hasShades?: boolean;
  hasChain?: boolean;
  hasTie?: boolean;
  hasBag?: boolean;
  hasShoppingBag?: boolean;
  hasBasket?: boolean;
  hasBriefcase?: boolean;
  hasGhanaMustGo?: boolean;
  hasSuyaTray?: boolean;
  hasTicketBooklet?: boolean;
  waving?: boolean;
  seated?: boolean;
  scale?: number;
  withSelectionRing?: boolean;
  selectionRingColor?: number;
  lightweight?: boolean;
}

const geoCache = new Map<string, THREE.BufferGeometry>();

function cachedGeo(key: string, factory: () => THREE.BufferGeometry): THREE.BufferGeometry {
  let g = geoCache.get(key);
  if (!g) {
    g = factory();
    geoCache.set(key, g);
  }
  return g;
}

const matCache = new Map<string, THREE.MeshStandardMaterial>();

function getMat(
  color: number | string,
  roughness: number = 0.65,
  metalness: number = 0.03
): THREE.MeshStandardMaterial {
  const colHex = typeof color === 'number' ? `#${color.toString(16).padStart(6, '0')}` : color;
  const key = `${colHex}:${roughness.toFixed(2)}:${metalness.toFixed(2)}`;
  let m = matCache.get(key);
  if (!m) {
    m = new THREE.MeshStandardMaterial({ color, roughness, metalness });
    matCache.set(key, m);
  }
  return m;
}

const texCache = new Map<string, THREE.CanvasTexture>();

function getAnkaraTrimTexture(accentHex: string): THREE.CanvasTexture {
  const key = `ankara:${accentHex}`;
  let tex = texCache.get(key);
  if (!tex) {
    const c = document.createElement('canvas');
    c.width = 64;
    c.height = 64;
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = accentHex;
    ctx.fillRect(0, 0, 64, 64);
    ctx.fillStyle = '#facc15';
    for (let x = 0; x < 64; x += 16) {
      ctx.beginPath();
      ctx.moveTo(x + 8, 4);
      ctx.lineTo(x + 14, 16);
      ctx.lineTo(x + 8, 28);
      ctx.lineTo(x + 2, 16);
      ctx.closePath();
      ctx.fill();
    }
    ctx.fillStyle = 'rgba(15, 23, 42, 0.55)';
    ctx.fillRect(0, 32, 64, 10);
    ctx.fillStyle = '#f8fafc';
    for (let x = 4; x < 64; x += 12) {
      ctx.fillRect(x, 48, 6, 6);
    }
    tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.generateMipmaps = false;
    tex.minFilter = THREE.LinearFilter;
    texCache.set(key, tex);
  }
  return tex;
}

function toHexString(color: number | string): string {
  return typeof color === 'number' ? `#${color.toString(16).padStart(6, '0')}` : color;
}

function getContactShadowTexture(): THREE.CanvasTexture {
  const key = 'contact_shadow_radial';
  let tex = texCache.get(key);
  if (!tex) {
    const c = document.createElement('canvas');
    c.width = 64;
    c.height = 64;
    const ctx = c.getContext('2d')!;
    const grad = ctx.createRadialGradient(32, 32, 2, 32, 32, 31);
    grad.addColorStop(0.0, 'rgba(0, 0, 0, 0.44)');
    grad.addColorStop(0.45, 'rgba(0, 0, 0, 0.24)');
    grad.addColorStop(0.78, 'rgba(0, 0, 0, 0.06)');
    grad.addColorStop(1.0, 'rgba(0, 0, 0, 0.0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 64);
    tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.generateMipmaps = false;
    tex.minFilter = THREE.LinearFilter;
    texCache.set(key, tex);
  }
  return tex;
}

function getFabricWeaveTexture(
  baseHex: string,
  accentHex: string,
  style: 'cotton' | 'satin' | 'robe'
): THREE.CanvasTexture {
  const key = `fabric:${style}:${baseHex}:${accentHex}`;
  let tex = texCache.get(key);
  if (!tex) {
    const c = document.createElement('canvas');
    c.width = 64;
    c.height = 64;
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, 64, 64);

    if (style === 'cotton') {
      // Subtle linen/knit weave so shirts don't read as flat solid plastic
      ctx.fillStyle = 'rgba(255, 255, 255, 0.045)';
      for (let y = 0; y < 64; y += 4) ctx.fillRect(0, y, 64, 1);
      ctx.fillStyle = 'rgba(0, 0, 0, 0.05)';
      for (let x = 0; x < 64; x += 4) ctx.fillRect(x, 0, 1, 64);
      // Soft vertical tonal folds
      const foldGrad = ctx.createLinearGradient(0, 0, 64, 0);
      foldGrad.addColorStop(0.0, 'rgba(0, 0, 0, 0.08)');
      foldGrad.addColorStop(0.3, 'rgba(255, 255, 255, 0.06)');
      foldGrad.addColorStop(0.65, 'rgba(0, 0, 0, 0.05)');
      foldGrad.addColorStop(1.0, 'rgba(0, 0, 0, 0.08)');
      ctx.fillStyle = foldGrad;
      ctx.fillRect(0, 0, 64, 64);
    } else if (style === 'satin') {
      // Rich woven Aso-Oke / evening gown shimmer with delicate metallic threads
      const sheen = ctx.createLinearGradient(0, 0, 64, 64);
      sheen.addColorStop(0.0, 'rgba(255, 255, 255, 0.14)');
      sheen.addColorStop(0.5, 'rgba(0, 0, 0, 0.08)');
      sheen.addColorStop(1.0, 'rgba(255, 255, 255, 0.12)');
      ctx.fillStyle = sheen;
      ctx.fillRect(0, 0, 64, 64);
      ctx.fillStyle = accentHex;
      ctx.globalAlpha = 0.18;
      for (let y = 4; y < 64; y += 12) ctx.fillRect(0, y, 64, 2);
      ctx.globalAlpha = 0.28;
      for (let y = 8; y < 64; y += 16) {
        for (let x = 4; x < 64; x += 12) ctx.fillRect(x, y, 3, 3);
      }
      ctx.globalAlpha = 1.0;
    } else {
      // Ceremonial Agbada damask weave with tonal stripes
      ctx.fillStyle = 'rgba(255, 255, 255, 0.06)';
      for (let x = 0; x < 64; x += 8) ctx.fillRect(x, 0, 2, 64);
      ctx.fillStyle = accentHex;
      ctx.globalAlpha = 0.14;
      for (let y = 2; y < 64; y += 16) {
        ctx.beginPath();
        ctx.moveTo(8, y);
        ctx.lineTo(14, y + 6);
        ctx.lineTo(8, y + 12);
        ctx.lineTo(2, y + 6);
        ctx.closePath();
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(40, y);
        ctx.lineTo(46, y + 6);
        ctx.lineTo(40, y + 12);
        ctx.lineTo(34, y + 6);
        ctx.closePath();
        ctx.fill();
      }
      ctx.globalAlpha = 1.0;
    }

    tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(2, 2);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.generateMipmaps = false;
    tex.minFilter = THREE.LinearFilter;
    texCache.set(key, tex);
  }
  return tex;
}

function getAgbadaEmbroideryTexture(baseHex: string, accentHex: string): THREE.CanvasTexture {
  const key = `agbada_emb:${baseHex}:${accentHex}`;
  let tex = texCache.get(key);
  if (!tex) {
    const c = document.createElement('canvas');
    c.width = 96;
    c.height = 128;
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, 96, 128);

    // Ornate embroidered vertical center placket & swirling shoulder wings
    ctx.fillStyle = accentHex;
    ctx.fillRect(36, 0, 24, 122);
    ctx.strokeStyle = accentHex;
    ctx.lineWidth = 4;
    ctx.strokeRect(28, 6, 40, 108);

    // Inner filigree contrast diamonds
    ctx.fillStyle = baseHex;
    for (let y = 16; y < 108; y += 22) {
      ctx.beginPath();
      ctx.moveTo(48, y);
      ctx.lineTo(56, y + 8);
      ctx.lineTo(48, y + 16);
      ctx.lineTo(40, y + 8);
      ctx.closePath();
      ctx.fill();
    }
    // Traditional left-chest spiral emblem
    ctx.strokeStyle = accentHex;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(16, 44, 10, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(80, 44, 10, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = accentHex;
    ctx.fillRect(42, 0, 12, 34);

    tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.generateMipmaps = false;
    tex.minFilter = THREE.LinearFilter;
    texCache.set(key, tex);
  }
  return tex;
}

function getContactShadowMaterial(): THREE.MeshBasicMaterial {
  const key = 'shared_contact_shadow_mat';
  let m = matCache.get(key) as unknown as THREE.MeshBasicMaterial | undefined;
  if (!m) {
    m = new THREE.MeshBasicMaterial({
      map: getContactShadowTexture(),
      transparent: true,
      opacity: 0.78,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
    matCache.set(key, m as unknown as THREE.MeshStandardMaterial);
  }
  return m;
}

function makePleatedSkirtGeometry(
  topR: number,
  botR: number,
  height: number,
  radialSegs: number,
  folds: number,
  amp: number,
  scaleX: number,
  scaleZ: number
): THREE.BufferGeometry {
  const g = new THREE.CylinderGeometry(topR, botR, height, radialSegs, 5, true);
  const pos = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const t = Math.max(0, Math.min(1, (height * 0.5 - y) / height)); // 0 top, 1 hem
    const ang = Math.atan2(z, x);
    // Gentle vertical fabric fold ripples stronger near the hem
    const ripple = 1 + Math.sin(ang * folds) * amp * (0.15 + 0.85 * t * t);
    const flare = 1 + Math.sin(t * Math.PI * 0.65) * 0.06;
    pos.setXYZ(i, x * ripple * flare * scaleX, y, z * ripple * flare * scaleZ);
  }
  g.computeVertexNormals();
  return g;
}

export function isSharedHumanResource(
  obj: THREE.BufferGeometry | THREE.Material | THREE.Texture
): boolean {
  for (const g of geoCache.values()) {
    if (g === obj) return true;
  }
  for (const m of matCache.values()) {
    if (m === obj) return true;
  }
  for (const t of texCache.values()) {
    if (t === obj) return true;
  }
  return false;
}

/**
 * Safely disposes any non-shared geometries/materials attached to a human rig
 * (e.g. per-instance selection ring) when swapping outfits or gender.
 */
export function disposeHumanResources(root: THREE.Object3D | null | undefined): void {
  if (!root) return;
  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (!mesh.isMesh) return;
    if (mesh.geometry && !isSharedHumanResource(mesh.geometry)) {
      mesh.geometry.dispose();
    }
    if (Array.isArray(mesh.material)) {
      mesh.material.forEach((m) => {
        if (m && !isSharedHumanResource(m)) m.dispose();
      });
    } else if (mesh.material && !isSharedHumanResource(mesh.material)) {
      mesh.material.dispose();
    }
  });
}

function makeLatheProfile(
  pts: Array<[number, number]>,
  radialSegs: number,
  scaleX: number = 1,
  scaleY: number = 1,
  scaleZ: number = 1
): THREE.BufferGeometry {
  const vecs = pts.map(([r, y]) => new THREE.Vector2(Math.max(0.004, r), y));
  const g = new THREE.LatheGeometry(vecs, radialSegs);
  if (scaleX !== 1 || scaleY !== 1 || scaleZ !== 1) {
    g.scale(scaleX, scaleY, scaleZ);
  }
  g.computeVertexNormals();
  return g;
}

/**
 * Builds distinct, human-proportioned Male and Female 3D characters (~1.75m standing height, pivot at feet y=0)
 * using sculpted LatheGeometry torsos, heads, jawlines, tapered limbs, articulated hip/knee/ankle &
 * shoulder/elbow/wrist pivots, detailed Nigerian hairstyles, and soft matte skin/fabric materials.
 */
export function buildStylizedHuman(opts: StylizedHumanOptions = {}): THREE.Group {
  const root = new THREE.Group();
  const outfit = opts.outfit;
  const isWoman = opts.isWoman ?? opts.gender === 'FEMALE';

  const topCol = opts.topColor ?? outfit?.topColor ?? 0xfacc15;
  const accentCol = opts.accentColor ?? outfit?.accentColor ?? 0x15803d;
  const pantsCol = opts.pantsColor ?? outfit?.pantsColor ?? 0x1e293b;
  const shoeCol = opts.shoeColor ?? outfit?.shoeColor ?? 0x09090b;
  const soleCol = opts.shoeSoleColor ?? outfit?.shoeSoleColor ?? 0xf8fafc;
  const skinCol = opts.skinColor ?? 0x5c361e;
  const hairCol = opts.hairColor ?? outfit?.hairColor ?? 0x181412;
  const hairStyle =
    opts.hairStyle ?? outfit?.hairStyle ?? (isWoman ? 'BOX_BRAIDS' : 'SHORT_FADE');
  const facialHair: FacialHairStyle = isWoman ? 'NONE' : opts.facialHair ?? 'NONE';

  const isBlazer = opts.isBlazer ?? outfit?.isBlazer ?? false;
  const isShorts = opts.isShorts ?? outfit?.isShorts ?? false;
  const isRobe = opts.isRobe ?? outfit?.isRobe ?? false;
  const hasShades = opts.hasShades ?? outfit?.hasShades ?? false;
  const hasChain = opts.hasChain ?? outfit?.hasChain ?? false;
  const seated = Boolean(opts.seated);
  const seg = opts.lightweight ? 8 : 14;
  const limbSeg = opts.lightweight ? 6 : 12;

  // Distinct PBR skin & textured fabric materials (matte skin vs woven cotton vs satin/embroidered drapes)
  const topHex = toHexString(topCol);
  const accentHex = toHexString(accentCol);
  const skinMat = getMat(skinCol, 0.68, 0.03);
  const fabricStyle: 'cotton' | 'satin' | 'robe' = isRobe
    ? isWoman
      ? 'satin'
      : 'robe'
    : 'cotton';
  let topMat: THREE.MeshStandardMaterial;
  if (opts.lightweight) {
    // Reuse cached matte/satin material for crowd & background NPCs to avoid per-color CanvasTexture overhead
    topMat = getMat(
      topCol,
      isRobe ? (isWoman ? 0.36 : 0.44) : isBlazer ? 0.5 : 0.82,
      isRobe ? (isWoman ? 0.16 : 0.09) : isBlazer ? 0.05 : 0.0
    );
  } else {
    const topMatKey = `woven_top:${fabricStyle}:${topHex}:${accentHex}:${isBlazer ? 'b' : 's'}`;
    let cachedTop = matCache.get(topMatKey);
    if (!cachedTop) {
      cachedTop = new THREE.MeshStandardMaterial({
        map: getFabricWeaveTexture(topHex, accentHex, fabricStyle),
        roughness: isRobe ? (isWoman ? 0.36 : 0.44) : isBlazer ? 0.5 : 0.82,
        metalness: isRobe ? (isWoman ? 0.16 : 0.09) : isBlazer ? 0.05 : 0.0,
      });
      matCache.set(topMatKey, cachedTop);
    }
    topMat = cachedTop;
  }
  const accentMat = getMat(accentCol, isRobe ? 0.34 : 0.52, isRobe ? 0.24 : 0.06);
  const pantsMat = getMat(pantsCol, 0.82, 0.01);
  const shoeMat = getMat(shoeCol, 0.42, 0.08);
  const soleMat = getMat(soleCol, 0.65, 0.02);
  const hairMat = getMat(hairCol, 0.86, 0.02);
  const eyeMat = getMat(0x0b0b0f, 0.16, 0.08);
  const scleraMat = getMat(0xf4f5f7, 0.32, 0.0);
  const browMat = getMat(0x16110e, 0.78, 0.01);
  const lipMat = getMat(isWoman ? 0x7c2d2e : 0x3b1f18, isWoman ? 0.34 : 0.62, 0.03);
  const goldMat = getMat(0xf5c542, 0.26, 0.82);
  const shadesMat = getMat(0x07080c, 0.12, 0.72);
  const beadMat = getMat(0xd97706, 0.28, 0.55);

  // Subtle natural height & frame differentiation with pulled-in seamless shoulder joints
  const hipY = seated ? 0.46 : isWoman ? 0.845 : 0.865;
  const torsoY = seated ? 0.715 : isWoman ? 1.1 : 1.135;
  const neckY = seated ? 0.99 : isWoman ? 1.375 : 1.42;
  const headY = seated ? 1.135 : isWoman ? 1.52 : 1.575;
  const shoulderY = seated ? 0.922 : isWoman ? 1.308 : 1.352;
  const shoulderX = isWoman ? 0.148 : 0.194;
  const legSpreadX = isWoman ? 0.08 : 0.092;
  const chestFrontZ = isWoman ? 0.122 : 0.122;
  const waistRadiusX = isWoman ? 0.092 : 0.132;

  // 1. SCULPTED GENDER-DISTINCT TORSO & PELVIS
  const torsoGroup = new THREE.Group();
  torsoGroup.position.set(0, torsoY, 0);

  const torsoGeoKey = `sculpt_torso_${seg}_${isWoman ? 'f' : 'm'}_${isRobe ? 'robe' : 'std'}`;
  const torsoMesh = new THREE.Mesh(
    cachedGeo(torsoGeoKey, () => {
      if (isWoman) {
        // Defined narrow waist, soft sloped shoulders, natural upper bust taper
        return makeLatheProfile(
          [
            [0.01, -0.25],
            [isRobe ? 0.192 : 0.164, -0.25],
            [isRobe ? 0.168 : 0.142, -0.18],
            [0.086, -0.07],
            [0.098, 0.02],
            [0.14, 0.105],
            [0.144, 0.17],
            [0.124, 0.22],
            [0.068, 0.245],
            [0.046, 0.25],
          ],
          seg,
          1.05,
          1.0,
          0.74
        );
      }
      // Broad athletic V-taper male chest & straighter waist
      return makeLatheProfile(
        [
          [0.01, -0.25],
          [isRobe ? 0.185 : 0.142, -0.25],
          [isRobe ? 0.172 : 0.14, -0.16],
          [0.128, -0.06],
          [0.15, 0.04],
          [0.176, 0.14],
          [0.18, 0.205],
          [0.146, 0.245],
          [0.072, 0.258],
          [0.052, 0.262],
        ],
        seg,
        1.1,
        1.0,
        0.72
      );
    }),
    topMat
  );
  torsoGroup.add(torsoMesh);

  // Sculpted trapezius/clavicle shoulder yoke so neck & arms flow seamlessly without peg shoulders
  const yoke = new THREE.Mesh(
    cachedGeo(`sculpt_yoke_${limbSeg}_${isWoman ? 'f' : 'm'}`, () => {
      const g = new THREE.SphereGeometry(isWoman ? 0.148 : 0.184, limbSeg, 8, 0, Math.PI * 2, 0, Math.PI * 0.52);
      g.scale(1.06, isWoman ? 0.36 : 0.4, 0.62);
      return g;
    }),
    topMat
  );
  yoke.position.set(0, 0.195, 0);
  torsoGroup.add(yoke);

  // Sculpted fuller bust contour for female preset (paired lobes blended into chest)
  if (isWoman && !isRobe) {
    const bustLobeGeo = cachedGeo(`sculpt_bust_lobe_${limbSeg}`, () => {
      const g = new THREE.SphereGeometry(0.08, limbSeg, 10);
      g.scale(0.98, 0.88, 1.1);
      return g;
    });
    const bustL = new THREE.Mesh(bustLobeGeo, topMat);
    bustL.position.set(-0.056, 0.088, 0.072);
    const bustR = new THREE.Mesh(bustLobeGeo, topMat);
    bustR.position.set(0.056, 0.088, 0.072);
    torsoGroup.add(bustL, bustR);
  } else if (isWoman && isRobe) {
    const bustRobeGeo = cachedGeo(`sculpt_bust_robe_${limbSeg}`, () => {
      const g = new THREE.SphereGeometry(0.074, limbSeg, 10);
      g.scale(0.96, 0.85, 0.98);
      return g;
    });
    const bustL = new THREE.Mesh(bustRobeGeo, topMat);
    bustL.position.set(-0.054, 0.09, 0.064);
    const bustR = new THREE.Mesh(bustRobeGeo, topMat);
    bustR.position.set(0.054, 0.09, 0.064);
    torsoGroup.add(bustL, bustR);
  }

  // Sculpted Pelvis / Hip Curve / Robe Lower Hem
  const pelvisGeoKey = `sculpt_pelvis_${seg}_${isWoman ? 'f' : 'm'}_${isRobe ? 'robe' : isBlazer ? 'blz' : 'std'}`;
  const pelvisMesh = new THREE.Mesh(
    cachedGeo(pelvisGeoKey, () => {
      if (isWoman) {
        return makeLatheProfile(
          [
            [0.01, isRobe ? -0.42 : -0.34],
            [isRobe ? 0.244 : 0.158, isRobe ? -0.42 : -0.34],
            [isRobe ? 0.224 : 0.188, -0.25],
            [0.17, -0.18],
            [0.094, -0.14],
          ],
          seg,
          1.08,
          1.0,
          0.77
        );
      }
      return makeLatheProfile(
        [
          [0.01, isRobe ? -0.42 : -0.34],
          [isRobe ? 0.22 : 0.138, isRobe ? -0.42 : -0.34],
          [isRobe ? 0.202 : 0.146, -0.25],
          [0.142, -0.18],
          [0.136, -0.14],
        ],
        seg,
        1.06,
        1.0,
        0.74
      );
    }),
    isBlazer || isRobe ? topMat : pantsMat
  );
  torsoGroup.add(pelvisMesh);

  // Sculpted back-hip / glute silhouette (paired fuller curves for women, athletic taper for men)
  if (isWoman) {
    const gluteGeo = cachedGeo(`sculpt_glute_f_${limbSeg}`, () => {
      const g = new THREE.SphereGeometry(0.1, limbSeg, 10);
      g.scale(0.96, 0.94, 1.0);
      return g;
    });
    const gluteMat = isBlazer || isRobe ? topMat : pantsMat;
    const gluteL = new THREE.Mesh(gluteGeo, gluteMat);
    gluteL.position.set(-0.064, -0.244, -0.072);
    const gluteR = new THREE.Mesh(gluteGeo, gluteMat);
    gluteR.position.set(0.064, -0.244, -0.072);
    torsoGroup.add(gluteL, gluteR);
  } else {
    const seatCurve = new THREE.Mesh(
      cachedGeo(`sculpt_seat_${limbSeg}_m`, () => {
        const g = new THREE.SphereGeometry(0.088, limbSeg, 8);
        g.scale(1.24, 0.78, 0.62);
        return g;
      }),
      isBlazer || isRobe ? topMat : pantsMat
    );
    seatCurve.position.set(0, -0.245, -0.036);
    torsoGroup.add(seatCurve);
  }

  // Clothing Details conformed tightly to each body type's front surface
  if (isBlazer) {
    const innerShirt = new THREE.Mesh(
      cachedGeo(`blazer_v_${isWoman ? 'f' : 'm'}`, () => {
        const g = new THREE.CylinderGeometry(isWoman ? 0.048 : 0.056, 0.022, 0.23, 8);
        g.scale(1.06, 1, 0.52);
        return g;
      }),
      accentMat
    );
    innerShirt.position.set(0, 0.125, chestFrontZ * 0.78);
    torsoGroup.add(innerShirt);

    [-0.046, 0.046].forEach((lx) => {
      const lapel = new THREE.Mesh(
        cachedGeo('blazer_lapel_clean', () => new THREE.BoxGeometry(0.034, 0.245, 0.02)),
        topMat
      );
      lapel.position.set(lx, 0.115, chestFrontZ * 0.85);
      lapel.rotation.z = lx < 0 ? 0.18 : -0.18;
      torsoGroup.add(lapel);
    });
  } else if (isRobe) {
    const robeEmbroKey = `agbada_emb_mat:${topHex}:${accentHex}`;
    let robeEmbroMat = matCache.get(robeEmbroKey);
    if (!robeEmbroMat) {
      robeEmbroMat = new THREE.MeshStandardMaterial({
        map: isWoman
          ? getAnkaraTrimTexture(accentHex)
          : getAgbadaEmbroideryTexture(topHex, accentHex),
        roughness: 0.38,
        metalness: isWoman ? 0.16 : 0.28,
      });
      matCache.set(robeEmbroKey, robeEmbroMat);
    }

    const drapeKey = `robe_drape_mat:${topHex}:${accentHex}:${isWoman ? 'f' : 'm'}`;
    let drapeMat = matCache.get(drapeKey);
    if (!drapeMat) {
      drapeMat = new THREE.MeshStandardMaterial({
        map: getFabricWeaveTexture(topHex, accentHex, isWoman ? 'satin' : 'robe'),
        roughness: isWoman ? 0.34 : 0.42,
        metalness: isWoman ? 0.18 : 0.1,
        side: THREE.DoubleSide,
      });
      matCache.set(drapeKey, drapeMat);
    }

    if (isWoman) {
      // Sculpted hourglass floor-length maxi gown/iro wrapper with pleated folds
      if (!seated) {
        const gownSkirt = new THREE.Mesh(
          cachedGeo(`female_gown_skirt_${seg}`, () =>
            makePleatedSkirtGeometry(0.14, 0.295, 0.86, Math.max(14, seg + 4), 10, 0.065, 1.08, 0.88)
          ),
          drapeMat
        );
        gownSkirt.position.set(0, -0.62, 0);
        torsoGroup.add(gownSkirt);
      }
      // Draped satin Aso-Oke shoulder shawl (ipele) sweeping across torso
      const shawl = new THREE.Mesh(
        cachedGeo('female_ipele_shawl', () => {
          const g = new THREE.TorusGeometry(0.155, 0.042, 7, 16, Math.PI * 1.12);
          g.scale(1.08, 1.45, 0.72);
          return g;
        }),
        robeEmbroMat
      );
      shawl.position.set(-0.02, 0.08, 0.025);
      shawl.rotation.set(0.32, 0.2, 0.78);
      torsoGroup.add(shawl);

      // Decorative waist obi/sash accent
      const waistSash = new THREE.Mesh(
        cachedGeo('female_gown_sash', () => {
          const g = new THREE.CylinderGeometry(0.098, 0.114, 0.055, seg);
          g.scale(1.08, 1, 0.76);
          return g;
        }),
        accentMat
      );
      waistSash.position.set(0, -0.085, 0);
      torsoGroup.add(waistSash);
    } else {
      // Regal Male Agbada: embroidered chest placket + sweeping shoulder cape wings + flowing kaftan hem
      const placket = new THREE.Mesh(
        cachedGeo('agbada_placket_sculpt', () => new THREE.CylinderGeometry(0.068, 0.052, 0.34, 8, 1, false, -0.65, 1.3)),
        robeEmbroMat
      );
      placket.scale.set(1.0, 1.0, 0.75);
      placket.position.set(0, 0.04, chestFrontZ * 0.62);
      torsoGroup.add(placket);

      // Flowing draped Agbada cape wings over left & right shoulders
      const capeGeo = cachedGeo(`agbada_cape_${limbSeg}`, () => {
        const g = new THREE.CylinderGeometry(0.145, 0.265, 0.56, Math.max(10, limbSeg), 4, true, -Math.PI * 0.48, Math.PI * 0.96);
        g.scale(1.22, 1.0, 0.78);
        return g;
      });
      const cape = new THREE.Mesh(capeGeo, drapeMat);
      cape.position.set(0, -0.05, 0);
      cape.rotation.y = Math.PI;
      torsoGroup.add(cape);

      const capeFrontL = new THREE.Mesh(
        cachedGeo('agbada_wing_panel', () => new THREE.BoxGeometry(0.11, 0.52, 0.24)),
        drapeMat
      );
      capeFrontL.position.set(-0.205, -0.05, 0.0);
      capeFrontL.rotation.z = -0.14;
      const capeFrontR = capeFrontL.clone();
      capeFrontR.position.x = 0.205;
      capeFrontR.rotation.z = 0.14;
      torsoGroup.add(capeFrontL, capeFrontR);

      if (!seated) {
        // Pleated flowing lower kaftan hem (buba/sokoto drape)
        const kaftanHem = new THREE.Mesh(
          cachedGeo(`male_kaftan_hem_${seg}`, () =>
            makePleatedSkirtGeometry(0.175, 0.245, 0.52, Math.max(12, seg), 8, 0.045, 1.08, 0.78)
          ),
          drapeMat
        );
        kaftanHem.position.set(0, -0.45, 0);
        torsoGroup.add(kaftanHem);
      }
    }
  } else if (isWoman) {
    // Distinct tailored female neckline & cinched blouse trim (never identical block shirt!)
    const neckline = new THREE.Mesh(
      cachedGeo('female_scoop_neck', () => {
        const g = new THREE.SphereGeometry(0.068, 10, 6);
        g.scale(1.05, 0.72, 0.45);
        return g;
      }),
      skinMat
    );
    neckline.position.set(0, 0.228, 0.048);
    torsoGroup.add(neckline);

    const trimBand = new THREE.Mesh(
      cachedGeo(`female_blouse_hem_${seg}`, () => {
        const g = new THREE.CylinderGeometry(0.096, 0.116, 0.042, seg);
        g.scale(1.06, 1, 0.74);
        return g;
      }),
      accentMat
    );
    trimBand.position.set(0, -0.125, 0);
    torsoGroup.add(trimBand);
  } else {
    // Crisp male collared polo/shirt + tailored shoulder yoke accent & chest pocket
    const collar = new THREE.Mesh(
      cachedGeo('shirt_collar_m', () =>
        new THREE.CylinderGeometry(0.072, 0.082, 0.046, 12)
      ),
      accentMat
    );
    collar.scale.set(1.0, 1, 0.86);
    collar.position.set(0, 0.238, 0.008);
    torsoGroup.add(collar);

    const chestTrim = new THREE.Mesh(
      cachedGeo(`shirt_trim_${seg}_m`, () => {
        const g = new THREE.CylinderGeometry(0.168, 0.158, 0.04, seg);
        g.scale(1.08, 1, 0.72);
        return g;
      }),
      accentMat
    );
    chestTrim.position.set(0, 0.115, 0.004);
    torsoGroup.add(chestTrim);

    if (!opts.lightweight) {
      const pocket = new THREE.Mesh(
        cachedGeo('shirt_pocket_clean', () => new THREE.BoxGeometry(0.042, 0.046, 0.012)),
        accentMat
      );
      pocket.position.set(0.064, 0.085, chestFrontZ * 0.82);
      torsoGroup.add(pocket);
    }
  }

  // Conformed leather belt + brushed buckle
  if (!isRobe) {
    const belt = new THREE.Mesh(
      cachedGeo(`sculpt_belt_${seg}_${isWoman ? 'f' : 'm'}`, () => {
        const g = new THREE.CylinderGeometry(waistRadiusX * 1.15, waistRadiusX * 1.18, 0.042, seg);
        g.scale(1.06, 1, 0.76);
        return g;
      }),
      getMat(0x18181b, 0.4, 0.22)
    );
    belt.position.set(0, -0.175, 0);
    torsoGroup.add(belt);
    if (!opts.lightweight) {
      const buckle = new THREE.Mesh(
        cachedGeo('human_buckle', () => new THREE.BoxGeometry(0.036, 0.034, 0.016)),
        goldMat
      );
      buckle.position.set(0, -0.175, isWoman ? 0.098 : 0.106);
      torsoGroup.add(buckle);
    }
  }

  if (opts.hasTie) {
    const tie = new THREE.Mesh(
      cachedGeo('neck_tie_clean', () => new THREE.BoxGeometry(0.032, 0.24, 0.016)),
      accentMat
    );
    tie.position.set(0, 0.08, chestFrontZ * 0.92);
    torsoGroup.add(tie);
  }

  if (hasChain) {
    const chain = new THREE.Mesh(
      cachedGeo('gold_chain', () =>
        new THREE.TorusGeometry(isWoman ? 0.062 : 0.072, 0.0075, 6, 16, Math.PI * 1.18)
      ),
      goldMat
    );
    chain.rotation.x = Math.PI * 0.62;
    chain.rotation.z = -Math.PI * 0.09;
    chain.position.set(0, 0.185, chestFrontZ * 0.62);
    torsoGroup.add(chain);
  }

  root.add(torsoGroup);

  // 2. DISTINCT NECK & SCULPTED HEAD (Rounded cranium + tapered jawline & chin)
  const neck = new THREE.Mesh(
    cachedGeo(`sculpt_neck_${isWoman ? 'f' : 'm'}`, () =>
      new THREE.CylinderGeometry(isWoman ? 0.04 : 0.048, isWoman ? 0.048 : 0.058, 0.115, 10)
    ),
    skinMat
  );
  neck.position.set(0, neckY, 0.002);
  root.add(neck);

  const headGroup = new THREE.Group();
  headGroup.position.set(0, headY, 0.006);

  const skull = new THREE.Mesh(
    cachedGeo(`sculpt_head_${seg}_${isWoman ? 'f' : 'm'}`, () =>
      makeLatheProfile(
        isWoman
          ? [
              // Softer, narrower chin & delicate jawline
              [0.006, -0.116],
              [0.04, -0.104],
              [0.072, -0.072],
              [0.091, -0.032],
              [0.102, 0.018],
              [0.104, 0.064],
              [0.091, 0.102],
              [0.058, 0.128],
              [0.006, 0.138],
            ]
          : [
              // Stronger, slightly squarer masculine jawline
              [0.006, -0.12],
              [0.052, -0.106],
              [0.084, -0.074],
              [0.098, -0.03],
              [0.106, 0.02],
              [0.108, 0.066],
              [0.094, 0.106],
              [0.06, 0.132],
              [0.006, 0.14],
            ],
        seg,
        0.96,
        1.0,
        1.04
      )
    ),
    skinMat
  );
  headGroup.add(skull);

  if (!opts.lightweight) {
    // Subtle sculpted ears
    [-0.097, 0.097].forEach((earX) => {
      const ear = new THREE.Mesh(
        cachedGeo('human_ear_clean', () => {
          const g = new THREE.SphereGeometry(0.021, 7, 6);
          g.scale(0.5, 1.18, 0.72);
          return g;
        }),
        skinMat
      );
      ear.position.set(earX, 0.004, -0.012);
      headGroup.add(ear);
    });

    // Subtle nose bridge + tip
    const noseBridge = new THREE.Mesh(
      cachedGeo('human_nose_bridge', () => new THREE.CylinderGeometry(0.007, 0.012, 0.034, 6)),
      skinMat
    );
    noseBridge.position.set(0, 0.002, 0.106);
    noseBridge.rotation.x = -0.22;
    const noseTip = new THREE.Mesh(
      cachedGeo('human_nose_tip', () => new THREE.SphereGeometry(0.013, 6, 6)),
      skinMat
    );
    noseTip.scale.set(1.12, 0.78, 0.85);
    noseTip.position.set(0, -0.015, 0.111);
    headGroup.add(noseBridge, noseTip);

    // Expressive sculpted lips (subtle rose/plum tint for female preset)
    const mouth = new THREE.Mesh(
      cachedGeo(`sculpt_mouth_${isWoman ? 'f' : 'm'}`, () => {
        const g = new THREE.SphereGeometry(isWoman ? 0.021 : 0.02, 8, 6);
        g.scale(isWoman ? 1.25 : 1.18, 0.42, 0.5);
        return g;
      }),
      lipMat
    );
    mouth.position.set(0, -0.048, 0.096);
    headGroup.add(mouth);
  }

  // Optional male facial hair
  if (!isWoman && facialHair !== 'NONE') {
    const fHairMat = getMat(hairCol, 0.88, 0.02);
    if (facialHair === 'GOATEE' || facialHair === 'BEARD' || facialHair === 'STUBBLE') {
      const chinHair = new THREE.Mesh(
        cachedGeo(`facial_${facialHair}`, () => {
          const g = new THREE.SphereGeometry(
            facialHair === 'BEARD' ? 0.088 : facialHair === 'STUBBLE' ? 0.084 : 0.038,
            10,
            8,
            0,
            Math.PI * 2,
            Math.PI * 0.45,
            Math.PI * 0.5
          );
          g.scale(facialHair === 'GOATEE' ? 1.15 : 0.96, facialHair === 'BEARD' ? 0.82 : 0.68, 0.94);
          return g;
        }),
        fHairMat
      );
      chinHair.position.set(0, facialHair === 'GOATEE' ? -0.056 : -0.036, facialHair === 'GOATEE' ? 0.068 : 0.016);
      headGroup.add(chinHair);
    }
  }

  // Eyes / Sunglasses / Brows / Subtle Lashes
  if (hasShades) {
    const lensL = new THREE.Mesh(
      cachedGeo('shades_lens', () => new THREE.BoxGeometry(0.044, 0.024, 0.016)),
      shadesMat
    );
    lensL.position.set(-0.034, 0.022, 0.104);
    const lensR = new THREE.Mesh(
      cachedGeo('shades_lens', () => new THREE.BoxGeometry(0.044, 0.024, 0.016)),
      shadesMat
    );
    lensR.position.set(0.034, 0.022, 0.104);
    const bridge = new THREE.Mesh(
      cachedGeo('shades_bridge', () => new THREE.BoxGeometry(0.092, 0.008, 0.013)),
      goldMat
    );
    bridge.position.set(0, 0.028, 0.106);
    [-0.066, 0.066].forEach((tx) => {
      const temple = new THREE.Mesh(
        cachedGeo('shades_temple', () => new THREE.BoxGeometry(0.009, 0.007, 0.082)),
        shadesMat
      );
      temple.position.set(tx, 0.024, 0.064);
      headGroup.add(temple);
    });
    headGroup.add(lensL, lensR, bridge);
  } else {
    [-0.033, 0.033].forEach((ex) => {
      if (!opts.lightweight) {
        const eyeWhite = new THREE.Mesh(
          cachedGeo('human_eye_sclera', () => new THREE.SphereGeometry(0.0135, 8, 6)),
          scleraMat
        );
        eyeWhite.scale.set(1.18, 0.7, 0.58);
        eyeWhite.position.set(ex, 0.02, 0.098);
        headGroup.add(eyeWhite);
      }

      const iris = new THREE.Mesh(
        cachedGeo('human_eye', () => new THREE.SphereGeometry(0.0085, 7, 6)),
        eyeMat
      );
      iris.position.set(ex, 0.02, 0.104);
      headGroup.add(iris);

      if (!opts.lightweight) {
        const brow = new THREE.Mesh(
          cachedGeo(`human_brow_${isWoman ? 'f' : 'm'}`, () =>
            new THREE.BoxGeometry(isWoman ? 0.033 : 0.036, isWoman ? 0.0055 : 0.0085, 0.009)
          ),
          browMat
        );
        brow.position.set(ex, isWoman ? 0.04 : 0.038, 0.101);
        brow.rotation.z = ex < 0 ? (isWoman ? 0.1 : 0.04) : isWoman ? -0.1 : -0.04;
        headGroup.add(brow);
      }

      // Subtle upper lash line on female preset
      if (isWoman && !opts.lightweight) {
        const lash = new THREE.Mesh(
          cachedGeo('female_lash', () => new THREE.BoxGeometry(0.028, 0.0038, 0.008)),
          browMat
        );
        lash.position.set(ex, 0.027, 0.103);
        lash.rotation.z = ex < 0 ? 0.08 : -0.08;
        headGroup.add(lash);
      }
    });
  }

  // Distinct Nigerian Hairstyles & Headwear
  if (hairStyle === 'SHORT_FADE' || hairStyle === 'LOW_CUT') {
    const capH = hairStyle === 'LOW_CUT' ? Math.PI * 0.48 : Math.PI * 0.55;
    const topHair = new THREE.Mesh(
      cachedGeo(`hair_fade_${hairStyle}_${seg}`, () => {
        const g = new THREE.SphereGeometry(0.111, seg, 8, 0, Math.PI * 2, 0, capH);
        g.scale(0.95, 1.02, 1.02);
        return g;
      }),
      hairMat
    );
    topHair.position.set(0, 0.03, -0.004);
    headGroup.add(topHair);
  } else if (hairStyle === 'CORNROWS') {
    const baseCap = new THREE.Mesh(
      cachedGeo('hair_cornrows_cap', () => {
        const g = new THREE.SphereGeometry(0.11, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.54);
        g.scale(0.95, 1.0, 1.02);
        return g;
      }),
      hairMat
    );
    baseCap.position.set(0, 0.03, -0.005);
    headGroup.add(baseCap);
    const rowGeo = cachedGeo('hair_cornrow_ridge', () => new THREE.CylinderGeometry(0.011, 0.011, 0.19, 6));
    [-0.056, -0.028, 0, 0.028, 0.056].forEach((rx) => {
      const ridge = new THREE.Mesh(rowGeo, hairMat);
      ridge.rotation.x = Math.PI * 0.45;
      ridge.position.set(rx, 0.105 - Math.abs(rx) * 0.25, -0.01);
      headGroup.add(ridge);
    });
  } else if (hairStyle === 'DREADS' || hairStyle === 'BOX_BRAIDS') {
    const isBraids = hairStyle === 'BOX_BRAIDS';
    const crown = new THREE.Mesh(
      cachedGeo(`hair_locs_crown_${seg}`, () => {
        const g = new THREE.SphereGeometry(0.113, seg, 8, 0, Math.PI * 2, 0, Math.PI * 0.56);
        g.scale(0.97, 1.02, 1.04);
        return g;
      }),
      hairMat
    );
    crown.position.set(0, 0.032, -0.004);
    headGroup.add(crown);

    const locGeo = cachedGeo(
      isBraids ? 'hair_braid_strand' : 'hair_loc_strand',
      () => new THREE.CylinderGeometry(isBraids ? 0.011 : 0.013, isBraids ? 0.009 : 0.011, isBraids ? 0.28 : 0.19, 6)
    );
    const locAngles = isBraids
      ? [-2.85, -2.4, -1.95, -1.5, -1.05, 1.05, 1.5, 1.95, 2.4, 2.85, Math.PI]
      : [-2.6, -2.15, -1.7, -1.25, 1.25, 1.7, 2.15, 2.6, Math.PI];
    locAngles.forEach((ang, idx) => {
      const loc = new THREE.Mesh(locGeo, hairMat);
      const r = 0.1;
      loc.position.set(
        Math.sin(ang) * r,
        (isBraids ? -0.075 : -0.038) - (idx % 2) * 0.014,
        Math.cos(ang) * r - 0.01
      );
      loc.rotation.z = -Math.sin(ang) * 0.12;
      loc.rotation.x = Math.cos(ang) * 0.09;
      headGroup.add(loc);
      if (isBraids && !opts.lightweight && idx % 3 === 0) {
        const bead = new THREE.Mesh(
          cachedGeo('hair_braid_bead', () => new THREE.SphereGeometry(0.013, 6, 6)),
          beadMat
        );
        bead.position.set(0, -0.11, 0);
        loc.add(bead);
      }
    });
  } else if (hairStyle === 'PONYTAIL') {
    const crown = new THREE.Mesh(
      cachedGeo('hair_pony_crown', () => {
        const g = new THREE.SphereGeometry(0.112, seg, 8, 0, Math.PI * 2, 0, Math.PI * 0.56);
        g.scale(0.95, 1.02, 1.02);
        return g;
      }),
      hairMat
    );
    crown.position.set(0, 0.03, -0.004);
    const tie = new THREE.Mesh(
      cachedGeo('hair_pony_tie', () => new THREE.TorusGeometry(0.032, 0.009, 6, 10)),
      accentMat
    );
    tie.position.set(0, 0.065, -0.115);
    const tail = new THREE.Mesh(
      cachedGeo('hair_pony_tail', () =>
        makeLatheProfile(
          [
            [0.01, -0.22],
            [0.022, -0.18],
            [0.044, -0.08],
            [0.032, 0.0],
            [0.014, 0.03],
          ],
          8
        )
      ),
      hairMat
    );
    tail.position.set(0, 0.062, -0.14);
    tail.rotation.x = -0.35;
    headGroup.add(crown, tie, tail);
  } else if (hairStyle === 'BOB_WIG' || hairStyle === 'LONG_SLEEK') {
    const isBob = hairStyle === 'BOB_WIG';
    const crown = new THREE.Mesh(
      cachedGeo('hair_sleek_crown', () => {
        const g = new THREE.SphereGeometry(0.116, seg, 8, 0, Math.PI * 2, 0, Math.PI * 0.58);
        g.scale(0.98, 1.04, 1.06);
        return g;
      }),
      hairMat
    );
    crown.position.set(0, 0.03, -0.004);
    const backCascade = new THREE.Mesh(
      cachedGeo(isBob ? 'hair_bob_back' : 'hair_sleek_back', () =>
        new THREE.CylinderGeometry(
          0.104,
          isBob ? 0.112 : 0.122,
          isBob ? 0.19 : 0.27,
          12,
          1,
          false,
          Math.PI * 0.4,
          Math.PI * 1.2
        )
      ),
      hairMat
    );
    backCascade.position.set(0, isBob ? -0.042 : -0.082, -0.018);
    headGroup.add(crown, backCascade);
  } else if (hairStyle === 'AFRO_PUFF') {
    const afro = new THREE.Mesh(
      cachedGeo('hair_afro', () => new THREE.SphereGeometry(0.145, 14, 10)),
      hairMat
    );
    afro.position.set(0, 0.056, -0.016);
    headGroup.add(afro);
  } else if (hairStyle === 'CAP') {
    const capCrown = new THREE.Mesh(
      cachedGeo('headwear_cap_crown', () => {
        const g = new THREE.SphereGeometry(0.117, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.52);
        g.scale(0.96, 0.9, 1.04);
        return g;
      }),
      hairMat
    );
    capCrown.position.set(0, 0.042, -0.002);
    const visor = new THREE.Mesh(
      cachedGeo('headwear_cap_visor', () =>
        new THREE.CylinderGeometry(0.112, 0.112, 0.016, 12, 1, false, -Math.PI * 0.42, Math.PI * 0.84)
      ),
      accentMat
    );
    visor.scale.set(1, 1, 1.32);
    visor.position.set(0, 0.054, 0.052);
    visor.rotation.x = 0.08;
    headGroup.add(capCrown, visor);
  } else if (hairStyle === 'FILA') {
    const filaBody = new THREE.Mesh(
      cachedGeo('headwear_fila_sculpt', () =>
        makeLatheProfile(
          [
            [0.112, 0.0],
            [0.115, 0.03],
            [0.106, 0.085],
            [0.088, 0.112],
            [0.01, 0.116],
          ],
          14,
          0.98,
          1.0,
          1.04
        )
      ),
      hairMat
    );
    filaBody.position.set(0.012, 0.056, -0.006);
    filaBody.rotation.z = -0.18;
    const filaBand = new THREE.Mesh(
      cachedGeo('headwear_fila_band', () => new THREE.CylinderGeometry(0.113, 0.116, 0.022, 14)),
      accentMat
    );
    filaBand.scale.set(0.98, 1, 1.04);
    filaBand.position.set(0.005, 0.062, -0.006);
    filaBand.rotation.z = -0.18;
    headGroup.add(filaBody, filaBand);
  } else if (hairStyle === 'FEDORA') {
    const brim = new THREE.Mesh(
      cachedGeo('headwear_fedora_brim', () => new THREE.CylinderGeometry(0.18, 0.185, 0.016, 16)),
      hairMat
    );
    brim.position.set(0, 0.078, 0);
    const crown = new THREE.Mesh(
      cachedGeo('headwear_fedora_crown', () => new THREE.CylinderGeometry(0.098, 0.118, 0.088, 14)),
      hairMat
    );
    crown.position.set(0, 0.118, 0);
    const ribbon = new THREE.Mesh(
      cachedGeo('headwear_fedora_band', () => new THREE.CylinderGeometry(0.114, 0.117, 0.02, 14)),
      accentMat
    );
    ribbon.position.set(0, 0.09, 0);
    headGroup.add(brim, crown, ribbon);
  } else if (hairStyle === 'GELE') {
    // Layered sculpted pleated Aso-Oke Gele fan crown
    const geleMatKey = `gele_shimmer:${toHexString(hairCol)}:${accentHex}`;
    let geleMat = matCache.get(geleMatKey);
    if (!geleMat) {
      geleMat = new THREE.MeshStandardMaterial({
        map: getFabricWeaveTexture(toHexString(hairCol), accentHex, 'satin'),
        roughness: 0.36,
        metalness: 0.18,
      });
      matCache.set(geleMatKey, geleMat);
    }
    const baseWrap = new THREE.Mesh(
      cachedGeo('headwear_gele_base', () => new THREE.CylinderGeometry(0.128, 0.116, 0.078, 14)),
      geleMat
    );
    baseWrap.position.set(0, 0.072, -0.008);
    const pleatGeo = cachedGeo('headwear_gele_pleat', () => {
      const g = new THREE.TorusGeometry(0.132, 0.026, 7, 16, Math.PI * 1.18);
      g.scale(1.18, 1.0, 0.72);
      return g;
    });
    const pleat1 = new THREE.Mesh(pleatGeo, geleMat);
    pleat1.position.set(0, 0.102, -0.014);
    pleat1.rotation.set(0.32, -0.08, -0.14);
    const pleat2 = new THREE.Mesh(pleatGeo, geleMat);
    pleat2.scale.set(1.14, 1.12, 1.05);
    pleat2.position.set(0, 0.126, -0.026);
    pleat2.rotation.set(0.46, 0.08, -0.14);
    headGroup.add(baseWrap, pleat1, pleat2);
  } else if (hairStyle === 'BERET') {
    const beret = new THREE.Mesh(
      cachedGeo('headwear_beret', () => new THREE.CylinderGeometry(0.135, 0.118, 0.06, 12)),
      hairMat
    );
    beret.position.set(0.015, 0.1, -0.005);
    beret.rotation.z = -0.16;
    headGroup.add(beret);
  } else if (hairStyle === 'HEADPHONES') {
    const band = new THREE.Mesh(
      cachedGeo('headwear_hp_band', () => new THREE.TorusGeometry(0.116, 0.014, 6, 14, Math.PI)),
      hairMat
    );
    band.position.set(0, 0.032, 0);
    headGroup.add(band);
  } else if (hairStyle === 'BEANIE') {
    const beanie = new THREE.Mesh(
      cachedGeo('headwear_beanie', () => {
        const g = new THREE.SphereGeometry(0.118, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.56);
        g.scale(0.98, 1.0, 1.04);
        return g;
      }),
      hairMat
    );
    beanie.position.set(0, 0.032, 0);
    headGroup.add(beanie);
  }

  root.add(headGroup);

  // 3. SCULPTED ARTICULATED ARMS (Shoulder -> Upper Arm -> Elbow -> Forearm -> Wrist -> Hand)
  const makeArm = (side: -1 | 1) => {
    const armPivot = new THREE.Group();
    armPivot.position.set(side * shoulderX, shoulderY, 0);

    const sleeveColorMat = topMat;
    const lowerArmMat = isBlazer || isRobe ? topMat : skinMat;
    const armScale = isWoman ? 0.88 : 1.04;

    const shoulderBall = new THREE.Mesh(
      cachedGeo(`arm_shoulder_${isWoman ? 'f' : 'm'}`, () => new THREE.SphereGeometry(0.048 * armScale, limbSeg, 8)),
      sleeveColorMat
    );
    armPivot.add(shoulderBall);

    const upperArm = new THREE.Mesh(
      cachedGeo(`arm_upper_sculpt_${limbSeg}_${isWoman ? 'f' : 'm'}`, () =>
        makeLatheProfile(
          [
            [0.038 * armScale, -0.23],
            [0.045 * armScale, -0.15],
            [0.048 * armScale, -0.06],
            [0.046 * armScale, 0.0],
          ],
          limbSeg
        )
      ),
      sleeveColorMat
    );
    armPivot.add(upperArm);

    const elbowPivot = new THREE.Group();
    elbowPivot.position.set(0, -0.235, 0);

    const elbowJoint = new THREE.Mesh(
      cachedGeo(`arm_elbow_joint_${isWoman ? 'f' : 'm'}`, () => new THREE.SphereGeometry(0.035 * armScale, 8, 8)),
      lowerArmMat
    );
    elbowPivot.add(elbowJoint);

    const forearm = new THREE.Mesh(
      cachedGeo(`arm_forearm_sculpt_${limbSeg}_${isWoman ? 'f' : 'm'}`, () =>
        makeLatheProfile(
          [
            [0.025 * armScale, -0.23],
            [0.03 * armScale, -0.14],
            [0.036 * armScale, -0.05],
            [0.034 * armScale, 0.0],
          ],
          limbSeg
        )
      ),
      lowerArmMat
    );
    elbowPivot.add(forearm);

    const wristPivot = new THREE.Group();
    wristPivot.position.set(0, -0.235, 0);

    const palm = new THREE.Mesh(
      cachedGeo(`arm_hand_palm_round_${isWoman ? 'f' : 'm'}`, () => {
        const g = new THREE.SphereGeometry(0.032 * armScale, 8, 6);
        g.scale(0.62, 1.05, 0.92);
        return g;
      }),
      skinMat
    );
    palm.position.set(0, -0.032, 0.004);
    wristPivot.add(palm);

    const fingers = new THREE.Mesh(
      cachedGeo(`arm_hand_fingers_round_${isWoman ? 'f' : 'm'}`, () => {
        const g = new THREE.SphereGeometry(0.026 * armScale, 8, 6);
        g.scale(0.56, 1.28, 0.88);
        return g;
      }),
      skinMat
    );
    fingers.position.set(side * -0.005, -0.072 * armScale, 0.008);
    fingers.rotation.z = side * 0.28;
    fingers.rotation.x = -0.18;
    wristPivot.add(fingers);

    const thumb = new THREE.Mesh(
      cachedGeo('arm_hand_thumb', () => new THREE.CylinderGeometry(0.008, 0.01, 0.04, 6)),
      skinMat
    );
    thumb.position.set(side * -0.008, -0.032, 0.032 * armScale);
    thumb.rotation.x = 0.56;
    thumb.rotation.z = side * 0.28;
    wristPivot.add(thumb);

    wristPivot.rotation.z = side * 0.05;
    elbowPivot.add(wristPivot);

    if (side === -1 && !opts.lightweight) {
      const watch = new THREE.Mesh(
        cachedGeo('wrist_watch', () => new THREE.CylinderGeometry(0.03 * armScale, 0.03 * armScale, 0.02, 10)),
        goldMat
      );
      watch.position.set(0, -0.19, 0.002);
      elbowPivot.add(watch);
    }

    elbowPivot.rotation.x = seated ? -0.52 : -0.18;
    armPivot.add(elbowPivot);

    // Relaxed natural outward drape (-Z for left arm at -X, +Z for right arm at +X)
    armPivot.rotation.z = side * (isWoman ? 0.068 : 0.082);
    if (seated) {
      armPivot.rotation.x = -0.78;
      armPivot.rotation.z = side * 0.045;
    } else if (side === 1 && opts.waving) {
      armPivot.rotation.z = 2.15;
      armPivot.rotation.x = -0.3;
    }

    root.add(armPivot);
    return { armPivot, elbowPivot, wristPivot };
  };

  const leftArmRig = makeArm(-1);
  const rightArmRig = makeArm(1);
  const leftArm = leftArmRig.armPivot;
  const rightArm = rightArmRig.armPivot;
  const leftElbow = leftArmRig.elbowPivot;
  const rightElbow = rightArmRig.elbowPivot;
  const leftWrist = leftArmRig.wristPivot;
  const rightWrist = rightArmRig.wristPivot;

  // 4. SCULPTED ARTICULATED LEGS (Hip -> Tapered Thigh -> Knee -> Tapered Calf -> Ankle -> Shoe)
  const legScale = isWoman ? 0.92 : 1.02;
  const thighLen = isWoman ? 0.39 : 0.405;
  const shinLen = isWoman ? 0.385 : 0.395;

  const makeStandingLeg = (side: -1 | 1) => {
    const legPivot = new THREE.Group();
    legPivot.position.set(side * legSpreadX, hipY, 0);

    const thighMat = pantsMat;
    const shinMat = isShorts ? skinMat : pantsMat;

    const thigh = new THREE.Mesh(
      cachedGeo(`leg_thigh_sculpt_${limbSeg}_${isWoman ? 'f' : 'm'}`, () =>
        makeLatheProfile(
          [
            [0.056 * legScale, -thighLen],
            [0.068 * legScale, -thighLen * 0.55],
            [0.078 * legScale, -thighLen * 0.16],
            [0.072 * legScale, 0.0],
          ],
          limbSeg,
          1.0,
          1.0,
          1.04
        )
      ),
      thighMat
    );
    legPivot.add(thigh);

    const kneePivot = new THREE.Group();
    kneePivot.position.set(0, -thighLen, 0);

    const kneeJoint = new THREE.Mesh(
      cachedGeo(`leg_knee_joint_${isWoman ? 'f' : 'm'}`, () => new THREE.SphereGeometry(0.052 * legScale, 8, 6)),
      thighMat
    );
    kneePivot.add(kneeJoint);

    const shin = new THREE.Mesh(
      cachedGeo(`leg_shin_sculpt_${limbSeg}_${isWoman ? 'f' : 'm'}`, () =>
        makeLatheProfile(
          [
            [0.041 * legScale, -shinLen],
            [0.049 * legScale, -shinLen * 0.62],
            [0.061 * legScale, -shinLen * 0.24],
            [0.054 * legScale, 0.0],
          ],
          limbSeg
        )
      ),
      shinMat
    );
    kneePivot.add(shin);

    // Dedicated Ankle Pivot for smooth heel-to-toe foot lift & push-off
    const anklePivot = new THREE.Group();
    anklePivot.position.set(0, -shinLen, 0);

    const shoeUpper = new THREE.Mesh(
      cachedGeo(`shoe_upper_round_${isWoman ? 'f' : 'm'}`, () => {
        const g = new THREE.SphereGeometry(0.05 * legScale, 10, 7);
        g.scale(0.86, 0.62, 1.88);
        return g;
      }),
      shoeMat
    );
    shoeUpper.position.set(0, -0.028, 0.042);

    const shoeSole = new THREE.Mesh(
      cachedGeo(`shoe_sole_round_${isWoman ? 'f' : 'm'}`, () => {
        const g = new THREE.CylinderGeometry(0.046 * legScale, 0.048 * legScale, 0.02, 10);
        g.scale(0.95, 1.0, 2.05);
        return g;
      }),
      soleMat
    );
    shoeSole.position.set(0, -0.055, 0.042);

    anklePivot.add(shoeUpper, shoeSole);
    kneePivot.add(anklePivot);
    legPivot.add(kneePivot);
    root.add(legPivot);
    return { legPivot, kneePivot, anklePivot };
  };

  let leftLeg: THREE.Group;
  let rightLeg: THREE.Group;
  let leftKnee: THREE.Group | undefined;
  let rightKnee: THREE.Group | undefined;
  let leftAnkle: THREE.Group | undefined;
  let rightAnkle: THREE.Group | undefined;

  if (!seated) {
    const leftLegRig = makeStandingLeg(-1);
    const rightLegRig = makeStandingLeg(1);
    leftLeg = leftLegRig.legPivot;
    rightLeg = rightLegRig.legPivot;
    leftKnee = leftLegRig.kneePivot;
    rightKnee = rightLegRig.kneePivot;
    leftAnkle = leftLegRig.anklePivot;
    rightAnkle = rightLegRig.anklePivot;
  } else {
    const makeSeatedLeg = (side: -1 | 1) => {
      const legPivot = new THREE.Group();
      legPivot.position.set(side * legSpreadX, hipY, 0);

      const thigh = new THREE.Mesh(
        cachedGeo(`seated_thigh_${isWoman ? 'f' : 'm'}`, () => {
          const g = new THREE.CylinderGeometry(0.052 * legScale, 0.064 * legScale, 0.34, 10);
          g.rotateX(Math.PI / 2);
          return g;
        }),
        pantsMat
      );
      thigh.position.set(0, -0.02, 0.15);

      const shin = new THREE.Mesh(
        cachedGeo(`seated_shin_${isWoman ? 'f' : 'm'}`, () =>
          new THREE.CylinderGeometry(0.05 * legScale, 0.038 * legScale, 0.34, 10)
        ),
        isShorts ? skinMat : pantsMat
      );
      shin.position.set(0, -0.18, 0.31);

      const shoe = new THREE.Mesh(
        cachedGeo('seated_shoe', () => new THREE.BoxGeometry(0.084, 0.058, 0.17)),
        shoeMat
      );
      shoe.position.set(0, -0.35, 0.36);

      legPivot.add(thigh, shin, shoe);
      root.add(legPivot);
      return legPivot;
    };
    leftLeg = makeSeatedLeg(-1);
    rightLeg = makeSeatedLeg(1);
  }

  // 5. OPTIONAL ACCESSORIES
  if (opts.hasShoppingBag) {
    const bag = new THREE.Mesh(
      cachedGeo('shopping_bag', () => new THREE.BoxGeometry(0.09, 0.24, 0.2)),
      getMat(0xf8fafc, 0.45, 0.02)
    );
    bag.position.set(-shoulderX - 0.05, 0.72, 0.06);
    root.add(bag);
  }
  if (opts.hasBag) {
    const handbag = new THREE.Mesh(
      cachedGeo('handbag', () => new THREE.BoxGeometry(0.08, 0.2, 0.24)),
      getMat(0x78350f, 0.55, 0.1)
    );
    handbag.position.set(-shoulderX - 0.04, 0.75, 0.05);
    root.add(handbag);
  }
  if (opts.hasBasket) {
    const basket = new THREE.Mesh(
      cachedGeo('market_basket', () => new THREE.CylinderGeometry(0.24, 0.18, 0.18, 10)),
      getMat(0xd97706, 0.9, 0.0)
    );
    basket.position.set(shoulderX + 0.07, seated ? 0.55 : 0.85, 0.12);
    root.add(basket);
  }
  if (opts.hasBriefcase) {
    const bcase = new THREE.Mesh(
      cachedGeo('briefcase', () => new THREE.BoxGeometry(0.08, 0.25, 0.34)),
      getMat(0x1c1917, 0.45, 0.15)
    );
    bcase.position.set(shoulderX + 0.05, seated ? 0.52 : 0.66, 0.05);
    root.add(bcase);
  }
  if (opts.hasGhanaMustGo) {
    const gmg = new THREE.Mesh(
      cachedGeo('ghana_must_go', () => new THREE.BoxGeometry(0.24, 0.34, 0.4)),
      getMat(0xdc2626, 0.7, 0.0)
    );
    gmg.position.set(-0.3, seated ? 0.45 : 0.24, 0.05);
    root.add(gmg);
  }
  if (opts.hasSuyaTray) {
    const trayGroup = new THREE.Group();
    const tray = new THREE.Mesh(
      cachedGeo('suya_tray', () => new THREE.CylinderGeometry(0.21, 0.17, 0.035, 12)),
      getMat(0x78350f, 0.78, 0.05)
    );
    trayGroup.add(tray);
    const foil = new THREE.Mesh(
      cachedGeo('suya_foil', () => new THREE.CylinderGeometry(0.16, 0.16, 0.015, 10)),
      getMat(0xe2e8f0, 0.3, 0.65)
    );
    foil.position.y = 0.022;
    trayGroup.add(foil);
    const meatMat = getMat(0x9a3412, 0.62, 0.05);
    const onionMat = getMat(0xede9fe, 0.55, 0.0);
    for (let k = -2; k <= 2; k++) {
      const skewer = new THREE.Mesh(
        cachedGeo('suya_skewer', () => new THREE.BoxGeometry(0.028, 0.024, 0.22)),
        meatMat
      );
      skewer.position.set(k * 0.045, 0.04, 0);
      skewer.rotation.y = k * 0.08;
      trayGroup.add(skewer);
    }
    const onionRing = new THREE.Mesh(
      cachedGeo('suya_onion', () => new THREE.TorusGeometry(0.035, 0.008, 6, 10)),
      onionMat
    );
    onionRing.rotation.x = Math.PI / 2;
    onionRing.position.set(0.05, 0.055, 0.04);
    trayGroup.add(onionRing);
    trayGroup.position.set(0.06, 0.96, 0.26);
    root.add(trayGroup);
  }
  if (opts.hasTicketBooklet) {
    const bookletGroup = new THREE.Group();
    const cover = new THREE.Mesh(
      cachedGeo('nurtw_ticket_cover', () => new THREE.BoxGeometry(0.14, 0.024, 0.2)),
      getMat(0x15803d, 0.55, 0.08)
    );
    const pad = new THREE.Mesh(
      cachedGeo('nurtw_ticket_pad', () => new THREE.BoxGeometry(0.12, 0.018, 0.175)),
      getMat(0xf8fafc, 0.75, 0.0)
    );
    pad.position.set(0, 0.014, 0.005);
    const clip = new THREE.Mesh(
      cachedGeo('nurtw_ticket_clip', () => new THREE.BoxGeometry(0.06, 0.014, 0.025)),
      getMat(0xfacc15, 0.3, 0.75)
    );
    clip.position.set(0, 0.026, -0.078);
    const pen = new THREE.Mesh(
      cachedGeo('nurtw_ticket_pen', () => new THREE.CylinderGeometry(0.008, 0.008, 0.14, 6)),
      getMat(0x0f172a, 0.35, 0.4)
    );
    pen.rotation.x = Math.PI / 2;
    pen.rotation.z = 0.22;
    pen.position.set(0.055, 0.025, 0.01);
    bookletGroup.add(cover, pad, clip, pen);
    bookletGroup.position.set(0.22, seated ? 0.65 : 0.9, 0.16);
    bookletGroup.rotation.set(0.28, -0.25, -0.15);
    root.add(bookletGroup);
  }

  // Soft shared radial contact shadow grounding both standing and seated figures
  const contactShadow = new THREE.Mesh(
    cachedGeo('human_contact_shadow_disc', () => new THREE.CircleGeometry(0.38, 16)),
    getContactShadowMaterial()
  );
  contactShadow.rotation.x = -Math.PI / 2;
  contactShadow.position.set(0, seated ? 0.012 : 0.014, seated ? 0.14 : 0);
  root.add(contactShadow);

  let footRing: THREE.Mesh | null = null;
  if (opts.withSelectionRing) {
    footRing = new THREE.Mesh(
      cachedGeo('player_foot_ring', () => new THREE.RingGeometry(0.3, 0.4, 24)),
      new THREE.MeshBasicMaterial({
        color: opts.selectionRingColor ?? 0xfacc15,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.72,
      })
    );
    footRing.rotation.x = -Math.PI / 2;
    footRing.position.set(0, 0.025, 0);
    root.add(footRing);
  }

  if (opts.scale && opts.scale !== 1) {
    root.scale.setScalar(opts.scale);
  }

  root.userData = {
    leftLeg,
    rightLeg,
    leftKnee,
    rightKnee,
    leftAnkle,
    rightAnkle,
    leftArm,
    rightArm,
    leftElbow,
    rightElbow,
    leftWrist,
    rightWrist,
    legL: leftLeg,
    legR: rightLeg,
    armL: leftArm,
    armR: rightArm,
    head: headGroup,
    torso: torsoGroup,
    footRing,
    contactShadow,
    isWoman,
  };

  return root;
}

export const buildCharacterMesh = buildStylizedHuman;
