import * as THREE from 'three';
import type { HairStyleId, PlayerOutfit } from '../../types/game';

export interface StylizedHumanOptions {
  outfit?: PlayerOutfit;
  topColor?: number | string;
  accentColor?: number | string;
  pantsColor?: number | string;
  shoeColor?: number | string;
  shoeSoleColor?: number | string;
  skinColor?: number | string;
  hairStyle?: HairStyleId | 'GELE' | 'HEADPHONES' | 'BEANIE' | 'BERET' | 'NONE';
  hairColor?: number | string;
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
  roughness: number = 0.6,
  metalness: number = 0.05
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
    texCache.set(key, tex);
  }
  return tex;
}

export function isSharedHumanResource(obj: THREE.BufferGeometry | THREE.Material | THREE.Texture): boolean {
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
 * Builds a slim, athletic, well-proportioned procedural 3D human (~1.75m standing height, pivot at feet y=0)
 * styled with tapered limbs, distinct neck, sculpted head, detailed hair/headwear, and layered clothing.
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
  const skinCol = opts.skinColor ?? 0x4b2a17;
  const hairCol = opts.hairColor ?? outfit?.hairColor ?? 0x181412;
  const hairStyle = opts.hairStyle ?? outfit?.hairStyle ?? (isWoman ? 'LONG_SLEEK' : 'SHORT_FADE');

  const isBlazer = opts.isBlazer ?? outfit?.isBlazer ?? false;
  const isShorts = opts.isShorts ?? outfit?.isShorts ?? false;
  const isRobe = opts.isRobe ?? outfit?.isRobe ?? false;
  const hasShades = opts.hasShades ?? outfit?.hasShades ?? false;
  const hasChain = opts.hasChain ?? outfit?.hasChain ?? false;
  const seated = Boolean(opts.seated);
  const seg = opts.lightweight ? 8 : 12;

  const skinMat = getMat(skinCol, 0.72, 0.02);
  const topMat = getMat(topCol, isBlazer ? 0.52 : 0.62, 0.04);
  const accentMat = getMat(accentCol, 0.45, 0.08);
  const pantsMat = getMat(pantsCol, 0.72, 0.03);
  const shoeMat = getMat(shoeCol, 0.45, 0.08);
  const soleMat = getMat(soleCol, 0.55, 0.05);
  const hairMat = getMat(hairCol, 0.78, 0.04);
  const eyeMat = getMat(0x09090b, 0.2, 0.1);
  const goldMat = getMat(0xfacc15, 0.25, 0.78);
  const shadesMat = getMat(0x050507, 0.12, 0.7);

  const hipY = seated ? 0.46 : 0.85;
  const torsoY = seated ? 0.71 : 1.11;
  const neckY = seated ? 0.99 : 1.39;
  const headY = seated ? 1.14 : 1.54;
  const shoulderY = seated ? 0.94 : 1.34;

  // 1. SLIM TAPERED TORSO + PELVIS + LAYERED JACKET/ROBE DETAIL
  const torsoGroup = new THREE.Group();
  torsoGroup.position.set(0, torsoY, 0);

  const shoulderScaleX = isWoman ? 0.92 : 1.04;
  const waistRadius = isWoman ? 0.12 : 0.132;
  const chestRadius = isWoman ? 0.155 : 0.168;

  const chestMesh = new THREE.Mesh(
    cachedGeo(`torso_relaxed_${seg}_${isWoman ? 'f' : 'm'}`, () => {
      const g = new THREE.CylinderGeometry(chestRadius * 1.07, waistRadius * 1.16, 0.49, seg);
      g.scale(shoulderScaleX * 1.04, 1, 0.72);
      return g;
    }),
    topMat
  );
  torsoGroup.add(chestMesh);
  const shirtHem = new THREE.Mesh(
    cachedGeo(`shirt_hem_${seg}`, () => {
      const g = new THREE.CylinderGeometry(waistRadius * 1.15, waistRadius * 1.24, 0.1, seg);
      g.scale(1.04, 1, 0.74);
      return g;
    }),
    topMat
  );
  shirtHem.position.set(0, -0.21, 0);
  torsoGroup.add(shirtHem);

  // Tailored pelvis / lower jacket skirt
  const pelvisGeoKey = isRobe ? `robe_hem_${seg}` : `pelvis_${seg}`;
  const pelvisMesh = new THREE.Mesh(
    cachedGeo(pelvisGeoKey, () => {
      const g = isRobe
        ? new THREE.CylinderGeometry(0.15, 0.23, 0.36, seg)
        : new THREE.CylinderGeometry(waistRadius * 1.02, waistRadius * 1.08, 0.16, seg);
      g.scale(1.0, 1, 0.68);
      return g;
    }),
    isBlazer || isRobe ? topMat : pantsMat
  );
  pelvisMesh.position.set(0, isRobe ? -0.26 : -0.26, 0);
  torsoGroup.add(pelvisMesh);
  if (isWoman) {
    // Replace boxy male-style cylinders with one smooth, cohesive hourglass torso silhouette
    torsoGroup.remove(chestMesh, shirtHem, pelvisMesh);
    const femaleTorsoMesh = new THREE.Mesh(
      cachedGeo(`female_torso_lathe_${seg}_${isRobe ? 'robe' : 'std'}`, () => {
        const pts: THREE.Vector2[] = [
          new THREE.Vector2(0.01, -0.34),
          new THREE.Vector2(isRobe ? 0.195 : 0.142, -0.34),
          new THREE.Vector2(isRobe ? 0.175 : 0.15, -0.26),
          new THREE.Vector2(0.142, -0.18),
          new THREE.Vector2(0.114, -0.07),
          new THREE.Vector2(0.122, 0.02),
          new THREE.Vector2(0.136, 0.10),
          new THREE.Vector2(0.138, 0.18),
          new THREE.Vector2(0.126, 0.235),
          new THREE.Vector2(0.055, 0.25),
        ];
        const g = new THREE.LatheGeometry(pts, Math.max(12, seg));
        g.scale(1.06, 1.0, 0.72);
        return g;
      }),
      topMat
    );
    torsoGroup.add(femaleTorsoMesh);

    const femalePelvisMesh = new THREE.Mesh(
      cachedGeo(`female_pelvis_lathe_${seg}_${isRobe ? 'robe' : 'std'}`, () => {
        const pts: THREE.Vector2[] = [
          new THREE.Vector2(0.01, -0.36),
          new THREE.Vector2(isRobe ? 0.21 : 0.138, -0.36),
          new THREE.Vector2(isRobe ? 0.19 : 0.152, -0.27),
          new THREE.Vector2(0.145, -0.19),
          new THREE.Vector2(0.118, -0.155),
        ];
        const g = new THREE.LatheGeometry(pts, Math.max(12, seg));
        g.scale(1.07, 1.0, 0.75);
        return g;
      }),
      isBlazer || isRobe ? topMat : pantsMat
    );
    torsoGroup.add(femalePelvisMesh);

    // Subtle integrated upper-chest shaping so the blouse reads naturally from side angles
    const bustBlend = new THREE.Mesh(
      cachedGeo(`female_bust_blend_${seg}`, () => {
        const g = new THREE.SphereGeometry(0.092, Math.max(10, seg), 8);
        g.scale(1.18, 0.68, 0.62);
        return g;
      }),
      topMat
    );
    bustBlend.position.set(0, 0.095, 0.056);
    torsoGroup.add(bustBlend);
  }

  // Shirt V-neck / blazer lapel / accent stripe / tie / gold chain
  if (isBlazer) {
    const innerShirt = new THREE.Mesh(
      cachedGeo('blazer_inner_v', () => new THREE.CylinderGeometry(0.055, 0.025, 0.24, 8)),
      accentMat
    );
    innerShirt.scale.set(1.05, 1, 0.5);
    innerShirt.position.set(0, 0.12, 0.088);
    torsoGroup.add(innerShirt);

    [-0.048, 0.048].forEach((lx) => {
      const lapel = new THREE.Mesh(
        cachedGeo('blazer_lapel', () => new THREE.BoxGeometry(0.036, 0.25, 0.022)),
        topMat
      );
      lapel.position.set(lx, 0.11, 0.098);
      lapel.rotation.z = lx < 0 ? 0.18 : -0.18;
      torsoGroup.add(lapel);
    });
  } else if (isRobe) {
    const sash = new THREE.Mesh(
      cachedGeo('agbada_embroidery', () => new THREE.BoxGeometry(0.11, 0.38, 0.025)),
      accentMat
    );
    sash.position.set(0, 0.03, 0.105);
    torsoGroup.add(sash);
  } else {
    const collar = new THREE.Mesh(
      cachedGeo('shirt_collar', () => new THREE.CylinderGeometry(0.075, 0.085, 0.05, 10)),
      accentMat
    );
    collar.scale.set(1, 1, 0.85);
    collar.position.set(0, 0.24, 0.01);
    torsoGroup.add(collar);

    const chestTrim = new THREE.Mesh(
      cachedGeo('shirt_trim', () => {
        const g = new THREE.CylinderGeometry(chestRadius * 0.99, chestRadius * 0.94, 0.06, seg);
        g.scale(shoulderScaleX * 1.01, 1, 0.66);
        return g;
      }),
      accentMat
    );
    chestTrim.position.set(0, 0.11, 0);
    torsoGroup.add(chestTrim);

    // Subtle chest pocket badge
    const pocket = new THREE.Mesh(
      cachedGeo('shirt_pocket', () => new THREE.BoxGeometry(0.045, 0.052, 0.014)),
      accentMat
    );
    pocket.position.set(0.065, 0.08, 0.098);
    torsoGroup.add(pocket);
  }

  // Leather belt + polished buckle for non-robe outfits
  if (!isRobe) {
    const belt = new THREE.Mesh(
      cachedGeo(`human_belt_${seg}`, () => {
        const g = new THREE.CylinderGeometry(waistRadius * 1.07, waistRadius * 1.07, 0.045, seg);
        g.scale(1.01, 1, 0.69);
        return g;
      }),
      getMat(0x18181b, 0.35, 0.25)
    );
    belt.position.set(0, -0.2, 0);
    const buckle = new THREE.Mesh(
      cachedGeo('human_buckle', () => new THREE.BoxGeometry(0.038, 0.036, 0.016)),
      goldMat
    );
    buckle.position.set(0, -0.2, 0.096);
    torsoGroup.add(belt, buckle);
  } else {
    // Rich Ankara-inspired textured embroidery strip on traditional robes
    const accentStr = typeof accentCol === 'number' ? `#${accentCol.toString(16).padStart(6, '0')}` : accentCol;
    const robeTrimMatKey = `ankara_mat_${accentStr}`;
    let robeTrimMat = matCache.get(robeTrimMatKey);
    if (!robeTrimMat) {
      robeTrimMat = new THREE.MeshStandardMaterial({
        map: getAnkaraTrimTexture(accentStr),
        roughness: 0.52,
        metalness: 0.08,
      });
      matCache.set(robeTrimMatKey, robeTrimMat);
    }
    const robeEmblem = new THREE.Mesh(
      cachedGeo('robe_trim_strip', () => new THREE.BoxGeometry(0.08, 0.32, 0.016)),
      robeTrimMat
    );
    robeEmblem.position.set(0, -0.02, 0.114);
    torsoGroup.add(robeEmblem);
  }

  if (opts.hasTie) {
    const tie = new THREE.Mesh(
      cachedGeo('neck_tie', () => new THREE.BoxGeometry(0.036, 0.26, 0.02)),
      accentMat
    );
    tie.position.set(0, 0.08, 0.105);
    torsoGroup.add(tie);
  }

  if (hasChain) {
    const chain = new THREE.Mesh(
      cachedGeo('gold_chain', () => new THREE.TorusGeometry(0.07, 0.008, 6, 14, Math.PI * 1.15)),
      goldMat
    );
    chain.rotation.x = Math.PI * 0.62;
    chain.rotation.z = -Math.PI * 0.07;
    chain.position.set(0, 0.185, 0.068);
    torsoGroup.add(chain);
  }

  root.add(torsoGroup);

  // 2. NECK & SCULPTED HEAD + FACE + HAIR / HEADWEAR
  const neck = new THREE.Mesh(
    cachedGeo('human_neck', () => new THREE.CylinderGeometry(0.046, 0.055, 0.1, 10)),
    skinMat
  );
  neck.position.set(0, neckY, 0);
  root.add(neck);

  const headGroup = new THREE.Group();
  headGroup.position.set(0, headY, 0);

  const skull = new THREE.Mesh(
    cachedGeo(`human_head_${seg}`, () => {
      const g = new THREE.SphereGeometry(0.118, seg, seg);
      g.scale(0.88, 1.06, 0.94);
      return g;
    }),
    skinMat
  );
  headGroup.add(skull);

  // Sculpted ears, nose bridge, brow ridge, lips + eyes / sunglasses
  [-0.102, 0.102].forEach((earX) => {
    const ear = new THREE.Mesh(
      cachedGeo('human_ear', () => {
        const g = new THREE.SphereGeometry(0.022, 6, 6);
        g.scale(0.55, 1.15, 0.72);
        return g;
      }),
      skinMat
    );
    ear.position.set(earX, 0.0, -0.006);
    headGroup.add(ear);
  });

  const nose = new THREE.Mesh(
    cachedGeo('human_nose_sculpt', () => {
      const g = new THREE.CylinderGeometry(0.009, 0.015, 0.036, 6);
      g.scale(1.0, 1.0, 0.95);
      return g;
    }),
    skinMat
  );
  nose.position.set(0, -0.004, 0.108);
  nose.rotation.x = -0.18;
  headGroup.add(nose);

  const lipMat = getMat(0x2a140c, 0.65, 0.02);
  const mouth = new THREE.Mesh(
    cachedGeo('human_mouth', () => new THREE.BoxGeometry(0.038, 0.011, 0.012)),
    lipMat
  );
  mouth.position.set(0, -0.044, 0.102);
  headGroup.add(mouth);

  if (hasShades) {
    const lensL = new THREE.Mesh(
      cachedGeo('shades_lens', () => new THREE.BoxGeometry(0.044, 0.026, 0.018)),
      shadesMat
    );
    lensL.position.set(-0.036, 0.018, 0.106);
    const lensR = new THREE.Mesh(
      cachedGeo('shades_lens', () => new THREE.BoxGeometry(0.044, 0.026, 0.018)),
      shadesMat
    );
    lensR.position.set(0.036, 0.018, 0.106);
    const bridge = new THREE.Mesh(
      cachedGeo('shades_bridge', () => new THREE.BoxGeometry(0.095, 0.009, 0.014)),
      goldMat
    );
    bridge.position.set(0, 0.024, 0.108);
    [-0.068, 0.068].forEach((tx) => {
      const temple = new THREE.Mesh(
        cachedGeo('shades_temple', () => new THREE.BoxGeometry(0.01, 0.008, 0.08)),
        shadesMat
      );
      temple.position.set(tx, 0.02, 0.064);
      headGroup.add(temple);
    });
    headGroup.add(lensL, lensR, bridge);
  } else {
    const browMat = getMat(0x141110, 0.75, 0.02);
    [-0.034, 0.034].forEach((ex) => {
      const eyeWhite = new THREE.Mesh(
        cachedGeo('human_eye_sclera', () => new THREE.SphereGeometry(0.014, 6, 6)),
        getMat(0xf1f5f9, 0.35, 0.0)
      );
      eyeWhite.scale.set(1.15, 0.72, 0.6);
      eyeWhite.position.set(ex, 0.016, 0.102);

      const eye = new THREE.Mesh(
        cachedGeo('human_eye', () => new THREE.SphereGeometry(0.009, 6, 6)),
        eyeMat
      );
      eye.position.set(ex, 0.016, 0.108);

      const brow = new THREE.Mesh(
        cachedGeo('human_brow', () => new THREE.BoxGeometry(0.034, 0.008, 0.01)),
        browMat
      );
      brow.position.set(ex, 0.034, 0.104);
      headGroup.add(eyeWhite, eye, brow);
    });
  }

  // Hairstyles & Nigerian Headwear
  if (hairStyle === 'SHORT_FADE') {
    const topHair = new THREE.Mesh(
      cachedGeo('hair_fade', () => {
        const g = new THREE.SphereGeometry(0.119, seg, 8, 0, Math.PI * 2, 0, Math.PI * 0.56);
        g.scale(0.9, 1.05, 0.96);
        return g;
      }),
      hairMat
    );
    topHair.position.set(0, 0.015, -0.008);
    headGroup.add(topHair);
  } else if (hairStyle === 'DREADS') {
    const crown = new THREE.Mesh(
      cachedGeo('hair_dreads_crown', () => {
        const g = new THREE.SphereGeometry(0.12, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.55);
        g.scale(0.92, 1.02, 0.98);
        return g;
      }),
      hairMat
    );
    crown.position.set(0, 0.02, -0.006);
    headGroup.add(crown);

    // Individual locs cascading down the sides and back
    const locGeo = cachedGeo('hair_loc_strand', () => new THREE.CylinderGeometry(0.013, 0.011, 0.17, 6));
    const locAngles = [-2.6, -2.15, -1.7, -1.25, 1.25, 1.7, 2.15, 2.6, Math.PI];
    locAngles.forEach((ang, idx) => {
      const loc = new THREE.Mesh(locGeo, hairMat);
      const r = 0.105;
      loc.position.set(Math.sin(ang) * r, -0.045 - (idx % 2) * 0.015, Math.cos(ang) * r - 0.01);
      loc.rotation.z = -Math.sin(ang) * 0.12;
      loc.rotation.x = Math.cos(ang) * 0.1;
      headGroup.add(loc);
    });
  } else if (hairStyle === 'LONG_SLEEK') {
    const crown = new THREE.Mesh(
      cachedGeo('hair_sleek_crown', () => {
        const g = new THREE.SphereGeometry(0.123, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.58);
        g.scale(0.92, 1.06, 0.98);
        return g;
      }),
      hairMat
    );
    crown.position.set(0, 0.016, -0.005);
    const backCascade = new THREE.Mesh(
      cachedGeo('hair_sleek_back', () => new THREE.CylinderGeometry(0.105, 0.12, 0.25, 10, 1, false, Math.PI * 0.45, Math.PI * 1.1)),
      hairMat
    );
    backCascade.position.set(0, -0.09, -0.025);
    headGroup.add(crown, backCascade);
  } else if (hairStyle === 'AFRO_PUFF') {
    const afro = new THREE.Mesh(
      cachedGeo('hair_afro', () => new THREE.SphereGeometry(0.148, 12, 10)),
      hairMat
    );
    afro.position.set(0, 0.045, -0.02);
    headGroup.add(afro);
  } else if (hairStyle === 'CAP') {
    const capCrown = new THREE.Mesh(
      cachedGeo('headwear_cap_crown', () => {
        const g = new THREE.SphereGeometry(0.124, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.52);
        g.scale(0.92, 0.9, 0.98);
        return g;
      }),
      hairMat
    );
    capCrown.position.set(0, 0.032, -0.002);
    const visor = new THREE.Mesh(
      cachedGeo('headwear_cap_visor', () => new THREE.CylinderGeometry(0.115, 0.115, 0.016, 12, 1, false, -Math.PI * 0.42, Math.PI * 0.84)),
      accentMat
    );
    visor.scale.set(1, 1, 1.3);
    visor.position.set(0, 0.045, 0.048);
    visor.rotation.x = 0.08;
    headGroup.add(capCrown, visor);
  } else if (hairStyle === 'FILA') {
    const fila = new THREE.Mesh(
      cachedGeo('headwear_fila', () => new THREE.CylinderGeometry(0.115, 0.122, 0.105, 12)),
      hairMat
    );
    fila.position.set(0.01, 0.095, -0.01);
    fila.rotation.z = -0.14;
    headGroup.add(fila);
  } else if (hairStyle === 'FEDORA') {
    const brim = new THREE.Mesh(
      cachedGeo('headwear_fedora_brim', () => new THREE.CylinderGeometry(0.185, 0.19, 0.018, 16)),
      hairMat
    );
    brim.position.set(0, 0.068, 0);
    const crown = new THREE.Mesh(
      cachedGeo('headwear_fedora_crown', () => new THREE.CylinderGeometry(0.1, 0.122, 0.09, 14)),
      hairMat
    );
    crown.position.set(0, 0.11, 0);
    const ribbon = new THREE.Mesh(
      cachedGeo('headwear_fedora_band', () => new THREE.CylinderGeometry(0.118, 0.121, 0.022, 14)),
      accentMat
    );
    ribbon.position.set(0, 0.082, 0);
    headGroup.add(brim, crown, ribbon);
  } else if (hairStyle === 'GELE') {
    const gele = new THREE.Mesh(
      cachedGeo('headwear_gele', () => new THREE.CylinderGeometry(0.165, 0.125, 0.14, 12)),
      hairMat
    );
    gele.position.set(0, 0.09, -0.008);
    gele.rotation.z = 0.12;
    headGroup.add(gele);
  } else if (hairStyle === 'BERET') {
    const beret = new THREE.Mesh(
      cachedGeo('headwear_beret', () => new THREE.CylinderGeometry(0.138, 0.122, 0.065, 12)),
      hairMat
    );
    beret.position.set(0.015, 0.095, -0.005);
    beret.rotation.z = -0.16;
    headGroup.add(beret);
  } else if (hairStyle === 'HEADPHONES') {
    const band = new THREE.Mesh(
      cachedGeo('headwear_hp_band', () => new THREE.TorusGeometry(0.122, 0.015, 6, 14, Math.PI)),
      hairMat
    );
    band.position.set(0, 0.025, 0);
    headGroup.add(band);
  } else if (hairStyle === 'BEANIE') {
    const beanie = new THREE.Mesh(
      cachedGeo('headwear_beanie', () => new THREE.SphereGeometry(0.124, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.56)),
      hairMat
    );
    beanie.position.set(0, 0.02, 0);
    headGroup.add(beanie);
  }

  root.add(headGroup);

  // 3. SLIM ARTICULATED ARMS (Shoulder -> Upper Arm -> Elbow -> Forearm -> Hand)
  const makeArm = (side: -1 | 1) => {
    const armPivot = new THREE.Group();
    const shoulderX = side * (isWoman ? 0.182 : 0.198);
    armPivot.position.set(shoulderX, shoulderY, 0);

    const sleeveColorMat = topMat;
    const lowerArmMat = isBlazer || isRobe ? topMat : skinMat;

    const shoulderBall = new THREE.Mesh(
      cachedGeo('arm_shoulder', () => new THREE.SphereGeometry(0.044, 8, 8)),
      sleeveColorMat
    );
    armPivot.add(shoulderBall);

    const upperArm = new THREE.Mesh(
      cachedGeo('arm_upper_sleeve', () => new THREE.CylinderGeometry(0.048, 0.052, 0.22, 8)),
      sleeveColorMat
    );
    upperArm.position.set(0, -0.11, 0);
    armPivot.add(upperArm);

    const elbowPivot = new THREE.Group();
    elbowPivot.position.set(0, -0.235, 0);

    const elbowJoint = new THREE.Mesh(
      cachedGeo('arm_elbow_joint', () => new THREE.SphereGeometry(0.034, 8, 8)),
      lowerArmMat
    );
    elbowPivot.add(elbowJoint);

    const forearm = new THREE.Mesh(
      cachedGeo('arm_forearm', () => new THREE.CylinderGeometry(0.034, 0.025, 0.23, 8)),
      lowerArmMat
    );
    forearm.position.set(0, -0.115, 0);
    elbowPivot.add(forearm);

    // Articulated Wrist Pivot + Natural Contoured Palm, Slightly Curled Fingers & Thumb
    const wristPivot = new THREE.Group();
    wristPivot.position.set(0, -0.235, 0);

    const palm = new THREE.Mesh(
      cachedGeo('arm_hand_palm', () => new THREE.BoxGeometry(0.028, 0.068, 0.058)),
      skinMat
    );
    palm.position.set(0, -0.032, 0.004);
    wristPivot.add(palm);

    const fingers = new THREE.Mesh(
      cachedGeo('arm_hand_fingers', () => new THREE.BoxGeometry(0.023, 0.056, 0.054)),
      skinMat
    );
    fingers.position.set(side * -0.005, -0.078, 0.007);
    // Natural slight inward curl toward body rather than stiff straight fingers
    fingers.rotation.z = side * 0.34;
    fingers.rotation.x = -0.14;
    wristPivot.add(fingers);

    const thumb = new THREE.Mesh(
      cachedGeo('arm_hand_thumb', () => new THREE.CylinderGeometry(0.0085, 0.0105, 0.042, 6)),
      skinMat
    );
    thumb.position.set(side * -0.009, -0.034, 0.034);
    thumb.rotation.x = 0.56;
    thumb.rotation.z = side * 0.28;
    wristPivot.add(thumb);

    // Slight natural inward pronation of the wrist
    wristPivot.rotation.z = side * 0.06;
    elbowPivot.add(wristPivot);

    if (side === -1 && !opts.lightweight) {
      const watch = new THREE.Mesh(
        cachedGeo('wrist_watch', () => new THREE.CylinderGeometry(0.03, 0.03, 0.02, 8)),
        goldMat
      );
      watch.position.set(0, -0.19, 0.002);
      elbowPivot.add(watch);
    }

    elbowPivot.rotation.x = seated ? -0.52 : -0.16;
    armPivot.add(elbowPivot);

    armPivot.rotation.z = side * 0.055;
    if (seated) {
      armPivot.rotation.x = -0.78;
      armPivot.rotation.z = side * 0.04;
    } else if (side === 1 && opts.waving) {
      armPivot.rotation.z = -2.15;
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

  // 4. SLIM ARTICULATED LEGS (Hip -> Thigh -> Knee -> Shin -> Shoe)
  const legSpreadX = isWoman ? 0.078 : 0.086;

  const makeStandingLeg = (side: -1 | 1) => {
    const legPivot = new THREE.Group();
    legPivot.position.set(side * legSpreadX, hipY, 0);

    const thighMat = pantsMat;
    const shinMat = isShorts ? skinMat : pantsMat;

    const thigh = new THREE.Mesh(
      cachedGeo('leg_thigh_relaxed', () => new THREE.CylinderGeometry(0.078, 0.064, 0.4, 8)),
      thighMat
    );
    thigh.position.set(0, -0.2, 0);
    legPivot.add(thigh);

    const kneePivot = new THREE.Group();
    kneePivot.position.set(0, -0.4, 0);

    const kneeJoint = new THREE.Mesh(
      cachedGeo('leg_knee_joint', () => new THREE.SphereGeometry(0.051, 8, 6)),
      thighMat
    );
    kneePivot.add(kneeJoint);

    const shin = new THREE.Mesh(
      cachedGeo('leg_shin_relaxed', () => new THREE.CylinderGeometry(0.062, 0.049, 0.39, 8)),
      shinMat
    );
    shin.position.set(0, -0.185, 0);
    kneePivot.add(shin);

    // Sculpted Shoe Upper + Crisp Sole
    const shoeUpper = new THREE.Mesh(
      cachedGeo('shoe_upper', () => new THREE.BoxGeometry(0.088, 0.062, 0.19)),
      shoeMat
    );
    shoeUpper.position.set(0, -0.4, 0.035);
    const shoeToe = new THREE.Mesh(
      cachedGeo('shoe_toe', () => {
        const g = new THREE.SphereGeometry(0.044, 8, 6);
        g.scale(1.0, 0.68, 1.3);
        return g;
      }),
      shoeMat
    );
    shoeToe.position.set(0, -0.405, 0.115);

    const shoeSole = new THREE.Mesh(
      cachedGeo('shoe_sole', () => new THREE.BoxGeometry(0.094, 0.024, 0.215)),
      soleMat
    );
    shoeSole.position.set(0, -0.436, 0.04);

    kneePivot.add(shoeUpper, shoeToe, shoeSole);
    legPivot.add(kneePivot);
    root.add(legPivot);
    return { legPivot, kneePivot };
  };

  let leftLeg: THREE.Group;
  let rightLeg: THREE.Group;
  let leftKnee: THREE.Group | undefined;
  let rightKnee: THREE.Group | undefined;

  if (!seated) {
    const leftLegRig = makeStandingLeg(-1);
    const rightLegRig = makeStandingLeg(1);
    leftLeg = leftLegRig.legPivot;
    rightLeg = rightLegRig.legPivot;
    leftKnee = leftLegRig.kneePivot;
    rightKnee = rightLegRig.kneePivot;
  } else {
    const makeSeatedLeg = (side: -1 | 1) => {
      const legPivot = new THREE.Group();
      legPivot.position.set(side * legSpreadX, hipY, 0);

      const thigh = new THREE.Mesh(
        cachedGeo('seated_thigh', () => {
          const g = new THREE.CylinderGeometry(0.052, 0.064, 0.34, 8);
          g.rotateX(Math.PI / 2);
          return g;
        }),
        pantsMat
      );
      thigh.position.set(0, -0.02, 0.15);

      const shin = new THREE.Mesh(
        cachedGeo('seated_shin', () => new THREE.CylinderGeometry(0.05, 0.038, 0.34, 8)),
        isShorts ? skinMat : pantsMat
      );
      shin.position.set(0, -0.18, 0.31);

      const shoe = new THREE.Mesh(
        cachedGeo('seated_shoe', () => new THREE.BoxGeometry(0.086, 0.06, 0.17)),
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

  // 5. OPTIONAL ACCESSORIES (Boutique Shopping Bag, Market Basket, Briefcase, Ghana-Must-Go)
  if (opts.hasShoppingBag) {
    const bag = new THREE.Mesh(
      cachedGeo('shopping_bag', () => new THREE.BoxGeometry(0.09, 0.24, 0.2)),
      getMat(0xf8fafc, 0.45, 0.02)
    );
    bag.position.set(-0.24, 0.72, 0.06);
    root.add(bag);
  }
  if (opts.hasBag) {
    const handbag = new THREE.Mesh(
      cachedGeo('handbag', () => new THREE.BoxGeometry(0.08, 0.2, 0.24)),
      getMat(0x78350f, 0.55, 0.1)
    );
    handbag.position.set(-0.23, 0.75, 0.05);
    root.add(handbag);
  }
  if (opts.hasBasket) {
    const basket = new THREE.Mesh(
      cachedGeo('market_basket', () => new THREE.CylinderGeometry(0.24, 0.18, 0.18, 10)),
      getMat(0xd97706, 0.9, 0.0)
    );
    basket.position.set(0.26, seated ? 0.55 : 0.85, 0.12);
    root.add(basket);
  }
  if (opts.hasBriefcase) {
    const bcase = new THREE.Mesh(
      cachedGeo('briefcase', () => new THREE.BoxGeometry(0.08, 0.25, 0.34)),
      getMat(0x1c1917, 0.45, 0.15)
    );
    bcase.position.set(0.24, seated ? 0.52 : 0.66, 0.05);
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
    // Foil paper & spiced beef suya skewers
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
  };

  return root;
}
