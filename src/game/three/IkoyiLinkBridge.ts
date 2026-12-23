import * as THREE from 'three';
import { createSignboardTexture } from './textures';

export interface IkoyiLinkSample {
  t: number;
  x: number;
  y: number;
  z: number;
  tx: number; // forward unit tangent X (Ikoyi -> Lekki direction)
  tz: number; // forward unit tangent Z (Ikoyi -> Lekki direction)
  nx: number; // right-hand lateral unit normal X (perp = dx*nx + dz*nz; +nx points West/landward, -nx points East/lagoonward)
  nz: number;
  pitch: number; // elevation slope angle
}

export interface IkoyiLinkClosestResult {
  sample: IkoyiLinkSample;
  t: number;
  perp: number; // signed lateral distance from bridge centerline
  absPerp: number;
  distSq: number;
}

export interface IkoyiLinkBridgeBuildResult {
  group: THREE.Group;
  lampPositions: Array<{ x: number; y: number; z: number }>;
  disposableTextures: THREE.Texture[];
  setNightMode: (isNight: boolean) => void;
  update: (timeSec: number, worldMinutes?: number) => void;
}

// Cubic Bezier control points spanning Five Cowrie Creek between
// Ikoyi (Alexander Rd / Sura Cross-Link East at x=158, z=6360)
// and Lekki Phase 1 (Admiralty Way at x=126.0, z=7504)
const P0 = { x: 158.0, z: 6360.0 };
const P1 = { x: 315.0, z: 6430.0 };
const P2 = { x: 315.0, z: 7430.0 };
const P3 = { x: 126.0, z: 7504.0 };

export const IKOYI_LINK_DECK_HALF_WIDTH = 11.2; // 22.4m total deck width (16.4m drivable carriageway + twin 2.6m walkways + curbs)
export const IKOYI_LINK_DRIVE_HALF_WIDTH = 8.4; // +/- 8.4m clear asphalt carriageway between pedestrian walkway curbs
export const IKOYI_LINK_APEX = { x: 271.8, z: 6930.5, y: 14.0 };

export function evaluateIkoyiLinkElevation(t: number): number {
  // Smooth raised-cosine bell curve between t = 0.05 (Ikoyi approach) and t = 0.91 (Lekki Landmark Plaza)
  const s = THREE.MathUtils.clamp((t - 0.05) / 0.86, 0, 1);
  const bell = Math.sin(s * Math.PI);
  return 0.03 + bell * bell * 13.97;
}

export function evaluateIkoyiLinkXZ(t: number): { x: number; z: number; dx: number; dz: number } {
  const u = THREE.MathUtils.clamp(t, 0, 1);
  const mt = 1 - u;
  const mt2 = mt * mt;
  const u2 = u * u;

  const x = mt2 * mt * P0.x + 3 * mt2 * u * P1.x + 3 * mt * u2 * P2.x + u2 * u * P3.x;
  const z = mt2 * mt * P0.z + 3 * mt2 * u * P1.z + 3 * mt * u2 * P2.z + u2 * u * P3.z;

  const dx =
    3 * mt2 * (P1.x - P0.x) +
    6 * mt * u * (P2.x - P1.x) +
    3 * u2 * (P3.x - P2.x);
  const dz =
    3 * mt2 * (P1.z - P0.z) +
    6 * mt * u * (P2.z - P1.z) +
    3 * u2 * (P3.z - P2.z);

  return { x, z, dx, dz };
}

const SAMPLE_COUNT = 180;
export const IKOYI_LINK_CURVE_SAMPLES: IkoyiLinkSample[] = (() => {
  const arr: IkoyiLinkSample[] = [];
  for (let i = 0; i <= SAMPLE_COUNT; i++) {
    const t = i / SAMPLE_COUNT;
    const { x, z, dx, dz } = evaluateIkoyiLinkXZ(t);
    const len = Math.max(0.001, Math.hypot(dx, dz));
    const tx = dx / len;
    const tz = dz / len;
    // Right-hand perpendicular vector in XZ plane
    const nx = -tz;
    const nz = tx;
    const y = evaluateIkoyiLinkElevation(t);
    const dtStep = 0.004;
    const yNext = evaluateIkoyiLinkElevation(Math.min(1, t + dtStep));
    const yPrev = evaluateIkoyiLinkElevation(Math.max(0, t - dtStep));
    const xzNext = evaluateIkoyiLinkXZ(Math.min(1, t + dtStep));
    const xzPrev = evaluateIkoyiLinkXZ(Math.max(0, t - dtStep));
    const ds = Math.max(0.01, Math.hypot(xzNext.x - xzPrev.x, xzNext.z - xzPrev.z));
    const pitch = Math.atan2(yNext - yPrev, ds);
    arr.push({ t, x, y, z, tx, tz, nx, nz, pitch });
  }
  return arr;
})();

export function evaluateIkoyiLinkBridgePoint(t: number): IkoyiLinkSample {
  const u = THREE.MathUtils.clamp(t, 0, 1) * SAMPLE_COUNT;
  const idx0 = Math.min(SAMPLE_COUNT - 1, Math.floor(u));
  const f = u - idx0;
  const a = IKOYI_LINK_CURVE_SAMPLES[idx0];
  const b = IKOYI_LINK_CURVE_SAMPLES[idx0 + 1];
  const tx = THREE.MathUtils.lerp(a.tx, b.tx, f);
  const tz = THREE.MathUtils.lerp(a.tz, b.tz, f);
  const tLen = Math.max(0.001, Math.hypot(tx, tz));
  const utx = tx / tLen;
  const utz = tz / tLen;
  return {
    t: THREE.MathUtils.lerp(a.t, b.t, f),
    x: THREE.MathUtils.lerp(a.x, b.x, f),
    y: THREE.MathUtils.lerp(a.y, b.y, f),
    z: THREE.MathUtils.lerp(a.z, b.z, f),
    tx: utx,
    tz: utz,
    nx: -utz,
    nz: utx,
    pitch: THREE.MathUtils.lerp(a.pitch, b.pitch, f),
  };
}

export function findClosestIkoyiBridgeSample(x: number, z: number): IkoyiLinkClosestResult {
  let bestIdx = 0;
  let bestDistSq = Infinity;
  for (let i = 0; i <= SAMPLE_COUNT; i++) {
    const s = IKOYI_LINK_CURVE_SAMPLES[i];
    const dx = x - s.x;
    const dz = z - s.z;
    const d2 = dx * dx + dz * dz;
    if (d2 < bestDistSq) {
      bestDistSq = d2;
      bestIdx = i;
    }
  }
  const base = IKOYI_LINK_CURVE_SAMPLES[bestIdx];
  const dx = x - base.x;
  const dz = z - base.z;
  const alongMeters = dx * base.tx + dz * base.tz;
  // Refine t locally along tangent
  const dtEst = alongMeters / 1280;
  const refinedT = THREE.MathUtils.clamp(base.t + dtEst, 0, 1);
  const sample = evaluateIkoyiLinkBridgePoint(refinedT);
  const rdx = x - sample.x;
  const rdz = z - sample.z;
  const perp = rdx * sample.nx + rdz * sample.nz;
  return {
    sample,
    t: refinedT,
    perp,
    absPerp: Math.abs(perp),
    distSq: rdx * rdx + rdz * rdz,
  };
}

export function isPointOnIkoyiLinkBridge(x: number, z: number, marginMeters = 1.6): boolean {
  if (x < 124.0 || x > 334 || z < 6338 || z > 7526) return false;
  const closest = findClosestIkoyiBridgeSample(x, z);
  return closest.absPerp <= IKOYI_LINK_DECK_HALF_WIDTH + marginMeters;
}

function createChequeredCurbTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    for (let i = 0; i < 8; i++) {
      ctx.fillStyle = i % 2 === 0 ? '#FACC15' : '#18181B';
      ctx.fillRect(i * 32, 0, 32, 64);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.repeat.set(6, 1);
  tex.anisotropy = Math.max(1, maxAnisotropy);
  return tex;
}

function createWarmPoolTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(64, 64, 4, 64, 64, 62);
    grad.addColorStop(0, 'rgba(255, 198, 120, 0.85)');
    grad.addColorStop(0.42, 'rgba(249, 115, 22, 0.34)');
    grad.addColorStop(1, 'rgba(249, 115, 22, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 128);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createWaterSheenTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#0c4a6e';
    ctx.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 256; y += 8) {
      ctx.fillStyle = y % 16 === 0 ? 'rgba(56, 189, 248, 0.14)' : 'rgba(7, 89, 133, 0.25)';
      ctx.fillRect(0, y, 256, 4);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(8, 22);
  return tex;
}

/**
 * Builds the iconic curved cable-stayed Lekki-Ikoyi Link Bridge spanning Five Cowrie Creek
 * between Ikoyi (Alexander Rd / Sura East Loop) and Lekki Phase 1 (Admiralty Way).
 */
export function buildIkoyiLinkBridge(maxAnisotropy: number = 4): IkoyiLinkBridgeBuildResult {
  const root = new THREE.Group();
  const disposableTextures: THREE.Texture[] = [];

  const curbTex = createChequeredCurbTexture(maxAnisotropy);
  const warmPoolTex = createWarmPoolTexture();
  const creekWaterTex = createWaterSheenTexture();
  disposableTextures.push(curbTex, warmPoolTex, creekWaterTex);

  // Materials matching real Lekki-Ikoyi Bridge concrete, asphalt, cable stays, & warm/RGB night illumination
  const concreteMat = new THREE.MeshStandardMaterial({
    color: 0xd6d3cd,
    roughness: 0.78,
    metalness: 0.06,
  });
  const pylonConcreteMat = new THREE.MeshStandardMaterial({
    color: 0xe5e7eb,
    roughness: 0.68,
    metalness: 0.08,
  });
  const soffitDarkConcreteMat = new THREE.MeshStandardMaterial({
    color: 0x94a3b8,
    roughness: 0.86,
    metalness: 0.05,
  });
  const asphaltMat = new THREE.MeshStandardMaterial({
    color: 0x262930,
    roughness: 0.88,
    metalness: 0.05,
  });
  const sidewalkConcreteMat = new THREE.MeshStandardMaterial({
    color: 0xcbd5e1,
    roughness: 0.84,
    metalness: 0.04,
  });
  const yellowChequeredMat = new THREE.MeshStandardMaterial({
    map: curbTex,
    roughness: 0.58,
    metalness: 0.08,
  });
  const yellowLineMat = new THREE.MeshStandardMaterial({
    color: 0xfacc15,
    roughness: 0.52,
  });
  const whiteLineMat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    roughness: 0.52,
  });
  const steelPoleMat = new THREE.MeshStandardMaterial({
    color: 0x94a3b8,
    roughness: 0.32,
    metalness: 0.72,
  });
  const cableStayMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    roughness: 0.28,
    metalness: 0.68,
  });
  const sodiumLampBulbMat = new THREE.MeshStandardMaterial({
    color: 0xfff7ed,
    emissive: 0xf97316,
    emissiveIntensity: 0.35,
    roughness: 0.2,
  });
  const underDeckLedMat = new THREE.MeshStandardMaterial({
    color: 0xe0f2fe,
    emissive: 0x38bdf8,
    emissiveIntensity: 0.4,
    roughness: 0.2,
  });
  const towerAmberLedMat = new THREE.MeshStandardMaterial({
    color: 0xffedd5,
    emissive: 0xff7a1a,
    emissiveIntensity: 0.25,
    roughness: 0.2,
  });
  const towerGreenLedMat = new THREE.MeshStandardMaterial({
    color: 0xdcfce7,
    emissive: 0x22c55e,
    emissiveIntensity: 0.25,
    roughness: 0.2,
  });
  const towerCyanLedMat = new THREE.MeshStandardMaterial({
    color: 0xe0f2fe,
    emissive: 0x38bdf8,
    emissiveIntensity: 0.25,
    roughness: 0.2,
  });
  const beaconRedMat = new THREE.MeshStandardMaterial({
    color: 0xfef2f2,
    emissive: 0xef4444,
    emissiveIntensity: 0.8,
  });

  // =========================================================================
  // 1. FIVE COWRIE CREEK WATER CHANNELS & BANK ABUTMENTS
  // =========================================================================
  // Coastal lagoon/creek bays east of x = 165.4 (gaps around Bar Beach 6660..6900 & Oniru Beach 7110..7330)
  const creekMat = new THREE.MeshStandardMaterial({
    map: creekWaterTex,
    color: 0x0ea5e9,
    roughness: 0.16,
    metalness: 0.55,
  });
  const creekSegments: Array<[number, number, number, number]> = [
    [166.0, 224.0, 6382, 6658],
    [166.0, 224.0, 6902, 7108],
    [166.0, 224.0, 7332, 7478],
  ];
  creekSegments.forEach(([x0, x1, z0, z1]) => {
    const plane = new THREE.Mesh(
      new THREE.PlaneGeometry(x1 - x0, z1 - z0),
      creekMat
    );
    plane.rotation.x = -Math.PI * 0.5;
    plane.position.set((x0 + x1) * 0.5, 0.018, (z0 + z1) * 0.5);
    root.add(plane);
  });

  // Ikoyi Alexander Rd seamless connector slab (x = 152..172, z = 6346..6374) & Lekki Admiralty ramp apron
  const ikoyiApron = new THREE.Mesh(new THREE.BoxGeometry(24, 0.58, 28), asphaltMat);
  ikoyiApron.position.set(160, -0.26, 6360);
  const lekkiApron = new THREE.Mesh(new THREE.BoxGeometry(20, 0.58, 32), asphaltMat);
  lekkiApron.position.set(128, -0.26, 7504);
  root.add(ikoyiApron, lekkiApron);

  // =========================================================================
  // 2. CURVED CABLE-STAYED BOX-GIRDER DECK, WALKWAYS, CURBS & LANE MARKINGS
  // =========================================================================
  const deckSegCount = 136;
  const dummy = new THREE.Object3D();

  // Compute exact segment positions & transforms
  const deckSegments: Array<{
    cx: number;
    cy: number;
    cz: number;
    yaw: number;
    pitch: number;
    len: number;
    t: number;
    nx: number;
    nz: number;
  }> = [];

  for (let i = 0; i < deckSegCount; i++) {
    const t0 = i / deckSegCount;
    const t1 = (i + 1) / deckSegCount;
    const pA = evaluateIkoyiLinkBridgePoint(t0);
    const pB = evaluateIkoyiLinkBridgePoint(t1);
    const dx = pB.x - pA.x;
    const dy = pB.y - pA.y;
    const dz = pB.z - pA.z;
    const horizLen = Math.max(0.1, Math.hypot(dx, dz));
    const segLen = Math.hypot(horizLen, dy) + 0.55;
    const yaw = Math.atan2(dx, dz);
    const pitch = -Math.atan2(dy, horizLen);
    const mid = evaluateIkoyiLinkBridgePoint((t0 + t1) * 0.5);
    deckSegments.push({
      cx: (pA.x + pB.x) * 0.5,
      cy: (pA.y + pB.y) * 0.5,
      cz: (pA.z + pB.z) * 0.5,
      yaw,
      pitch,
      len: segLen,
      t: (t0 + t1) * 0.5,
      nx: mid.nx,
      nz: mid.nz,
    });
  }

  // Unit-length (1.0 in Z) geometries scaled per segment length so curve gaps never open
  const roadGeo = new THREE.BoxGeometry(17.2, 0.55, 1.0);
  const soffitGeo = new THREE.BoxGeometry(19.6, 1.15, 1.0);
  const walkwayGeo = new THREE.BoxGeometry(2.55, 0.34, 1.0);
  const curbGeo = new THREE.BoxGeometry(0.45, 0.95, 1.0);
  const railGeo = new THREE.BoxGeometry(0.14, 1.08, 1.0);
  const centerLineGeo = new THREE.PlaneGeometry(0.24, 1.0);
  const laneDashGeo = new THREE.PlaneGeometry(0.18, 0.55);

  const roadInst = new THREE.InstancedMesh(roadGeo, asphaltMat, deckSegCount);
  const soffitInst = new THREE.InstancedMesh(soffitGeo, soffitDarkConcreteMat, deckSegCount);
  const walkwayInst = new THREE.InstancedMesh(walkwayGeo, sidewalkConcreteMat, deckSegCount * 2);
  const curbInst = new THREE.InstancedMesh(curbGeo, yellowChequeredMat, deckSegCount * 2);
  const railInst = new THREE.InstancedMesh(railGeo, steelPoleMat, deckSegCount * 2);
  const centerLineInst = new THREE.InstancedMesh(centerLineGeo, yellowLineMat, deckSegCount * 2);
  const laneDashInst = new THREE.InstancedMesh(laneDashGeo, whiteLineMat, deckSegCount * 2);

  deckSegments.forEach((seg, idx) => {
    const euler = new THREE.Euler(seg.pitch, seg.yaw, 0, 'YXZ');

    // Asphalt carriageway (top sits cleanly at seg.cy!)
    dummy.position.set(seg.cx, seg.cy - 0.275, seg.cz);
    dummy.rotation.copy(euler);
    dummy.scale.set(1, 1, seg.len);
    dummy.updateMatrix();
    roadInst.setMatrixAt(idx, dummy.matrix);

    // Concrete box-girder underside soffit
    dummy.position.set(seg.cx, seg.cy - 1.12, seg.cz);
    dummy.rotation.copy(euler);
    dummy.scale.set(1, 1, seg.len);
    dummy.updateMatrix();
    soffitInst.setMatrixAt(idx, dummy.matrix);

    // Side pedestrian walkways, yellow-black edge barrier curbs & outer railings
    [-1, 1].forEach((sideSign, sIdx) => {
      const i2 = idx * 2 + sIdx;

      // Raised pedestrian sidewalk (lateral offset ±9.8m) — omit west of x=126.8 so no curb enters Lekki expressway
      const walkX = seg.cx + seg.nx * sideSign * 9.8;
      const curbX = seg.cx + seg.nx * sideSign * 8.55;
      const railX = seg.cx + seg.nx * sideSign * 11.05;
      const overlapsExpressway = walkX < 126.8 || curbX < 126.8 || railX < 126.8;

      dummy.position.set(walkX, seg.cy + 0.08, seg.cz + seg.nz * sideSign * 9.8);
      dummy.rotation.copy(euler);
      dummy.scale.set(overlapsExpressway ? 0 : 1, overlapsExpressway ? 0 : 1, overlapsExpressway ? 0 : seg.len);
      dummy.updateMatrix();
      walkwayInst.setMatrixAt(i2, dummy.matrix);

      // Inner yellow-black barrier curb separating carriageway from walkway (lateral ±8.55m)
      dummy.position.set(curbX, seg.cy + 0.42, seg.cz + seg.nz * sideSign * 8.55);
      dummy.rotation.copy(euler);
      dummy.scale.set(overlapsExpressway ? 0 : 1, overlapsExpressway ? 0 : 1, overlapsExpressway ? 0 : seg.len);
      dummy.updateMatrix();
      curbInst.setMatrixAt(i2, dummy.matrix);

      // Outer tubular pedestrian guard wall/rail (lateral ±11.05m)
      dummy.position.set(railX, seg.cy + 0.56, seg.cz + seg.nz * sideSign * 11.05);
      dummy.rotation.copy(euler);
      dummy.scale.set(overlapsExpressway ? 0 : 1, overlapsExpressway ? 0 : 1, overlapsExpressway ? 0 : seg.len);
      dummy.updateMatrix();
      railInst.setMatrixAt(i2, dummy.matrix);

      // Double-yellow center divider stripes (lateral ±0.22m)
      dummy.position.set(
        seg.cx + seg.nx * sideSign * 0.22,
        seg.cy + 0.032,
        seg.cz + seg.nz * sideSign * 0.22
      );
      dummy.rotation.set(-Math.PI * 0.5 + seg.pitch, seg.yaw, 0, 'YXZ');
      dummy.scale.set(1, seg.len, 1);
      dummy.updateMatrix();
      centerLineInst.setMatrixAt(i2, dummy.matrix);

      // White dashed lane dividers (lateral ±4.1m)
      dummy.position.set(
        seg.cx + seg.nx * sideSign * 4.1,
        seg.cy + 0.031,
        seg.cz + seg.nz * sideSign * 4.1
      );
      dummy.rotation.set(-Math.PI * 0.5 + seg.pitch, seg.yaw, 0, 'YXZ');
      dummy.scale.set(1, seg.len, 1);
      dummy.updateMatrix();
      laneDashInst.setMatrixAt(i2, dummy.matrix);
    });
  });

  [roadInst, soffitInst, walkwayInst, curbInst, railInst, centerLineInst, laneDashInst].forEach((inst) => {
    inst.instanceMatrix.needsUpdate = true;
    inst.computeBoundingSphere();
    inst.receiveShadow = true;
    root.add(inst);
  });

  // =========================================================================
  // 3. WATER SUPPORT PIERS, PILE CAPS & UNDER-DECK WHITE UPLIGHTS
  // =========================================================================
  const pierTs = [0.10, 0.16, 0.22, 0.28, 0.34, 0.40, 0.60, 0.66, 0.72, 0.78, 0.84, 0.89];
  const pierCapGeo = new THREE.BoxGeometry(18.4, 1.4, 4.6);
  const pierColumnGeo = new THREE.BoxGeometry(2.6, 1.0, 2.8);
  const underLedGeo = new THREE.BoxGeometry(2.2, 0.25, 0.5);

  const pierCapInst = new THREE.InstancedMesh(pierCapGeo, concreteMat, pierTs.length);
  const pierColInst = new THREE.InstancedMesh(pierColumnGeo, concreteMat, pierTs.length * 2);
  const underLedInst = new THREE.InstancedMesh(underLedGeo, underDeckLedMat, pierTs.length * 2);

  pierTs.forEach((pt, idx) => {
    const s = evaluateIkoyiLinkBridgePoint(pt);
    const yaw = Math.atan2(s.tx, s.tz);

    // Waterline pile cap
    dummy.position.set(s.x, 0.25, s.z);
    dummy.rotation.set(0, yaw, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    pierCapInst.setMatrixAt(idx, dummy.matrix);

    const colTopY = Math.max(0.9, s.y - 1.25);
    const colH = Math.max(0.5, colTopY + 0.2);

    [-1, 1].forEach((sideSign, sIdx) => {
      const i2 = idx * 2 + sIdx;
      dummy.position.set(s.x + s.nx * sideSign * 6.4, colTopY - colH * 0.5, s.z + s.nz * sideSign * 6.4);
      dummy.rotation.set(0, yaw, 0);
      dummy.scale.set(1, colH, 1);
      dummy.updateMatrix();
      pierColInst.setMatrixAt(i2, dummy.matrix);

      // Nighttime cool white uplight bar under outer deck soffit (matching IMG_7443)
      dummy.position.set(s.x + s.nx * sideSign * 9.5, Math.max(0.6, s.y - 1.45), s.z + s.nz * sideSign * 9.5);
      dummy.rotation.set(0, yaw, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      underLedInst.setMatrixAt(i2, dummy.matrix);
    });
  });

  [pierCapInst, pierColInst, underLedInst].forEach((inst) => {
    inst.instanceMatrix.needsUpdate = true;
    inst.computeBoundingSphere();
    root.add(inst);
  });

  // =========================================================================
  // 4. MONUMENTAL INVERTED-Y CONCRETE PYLON TOWER (t = 0.50, 78m TALL)
  // =========================================================================
  const pylonSample = evaluateIkoyiLinkBridgePoint(0.50);
  const pylonYaw = Math.atan2(pylonSample.tx, pylonSample.tz);
  const pylonGroup = new THREE.Group();
  pylonGroup.position.set(pylonSample.x, 0, pylonSample.z);
  pylonGroup.rotation.y = pylonYaw;
  root.add(pylonGroup);

  // Massive marine caisson water base straddling both sides of the 22.4m bridge deck
  const mainWaterBase = new THREE.Mesh(new THREE.BoxGeometry(36.0, 4.6, 11.4), concreteMat);
  mainWaterBase.position.set(0, -1.65, 0);
  const mainWaterTrim = new THREE.Mesh(new THREE.BoxGeometry(36.8, 0.75, 12.2), soffitDarkConcreteMat);
  mainWaterTrim.position.set(0, 0.65, 0);
  pylonGroup.add(mainWaterBase, mainWaterTrim);

  // Helper to build a tapered concrete structural beam/leg between two 3D local points
  const addTowerStrut = (
    pStart: THREE.Vector3,
    pEnd: THREE.Vector3,
    wBase: number,
    dBase: number,
    mat: THREE.Material
  ) => {
    const dir = new THREE.Vector3().subVectors(pEnd, pStart);
    const len = dir.length();
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(wBase, len, dBase), mat);
    mesh.position.copy(pStart).addScaledVector(dir, 0.5);
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
    mesh.castShadow = true;
    pylonGroup.add(mesh);
  };

  // Lower inclined A-legs: straddle deck cleanly at x = ±13.6m (deck edge is ±11.2m -> 2.4m clearance!), converging to x = ±2.6m at y = 55m
  [-1, 1].forEach((sideSign) => {
    const foot = new THREE.Vector3(sideSign * 13.8, 0.8, 0);
    const waist = new THREE.Vector3(sideSign * 2.55, 55.0, 0);
    const tip = new THREE.Vector3(sideSign * 4.5, 78.0, 0);

    addTowerStrut(foot, waist, 3.1, 4.4, pylonConcreteMat);
    addTowerStrut(waist, tip, 2.35, 3.5, pylonConcreteMat);

    // Pedestal collar at waterline base
    const collar = new THREE.Mesh(new THREE.BoxGeometry(4.8, 3.2, 6.2), pylonConcreteMat);
    collar.position.set(sideSign * 13.8, 1.8, 0);
    pylonGroup.add(collar);

    // Nighttime vertical colorful architectural LED strips on lower/upper pylon faces (IMG_7443)
    const lowerGreen = new THREE.Mesh(new THREE.BoxGeometry(0.28, 18.0, 0.45), towerGreenLedMat);
    lowerGreen.position.set(sideSign * 10.6, 20.0, 2.25);
    lowerGreen.rotation.z = sideSign * 0.205;
    const upperAmber = new THREE.Mesh(new THREE.BoxGeometry(0.28, 12.0, 0.45), towerAmberLedMat);
    upperAmber.position.set(sideSign * 4.8, 46.0, 2.25);
    upperAmber.rotation.z = sideSign * 0.205;
    const vTipCyan = new THREE.Mesh(new THREE.BoxGeometry(0.26, 15.0, 0.45), towerCyanLedMat);
    vTipCyan.position.set(sideSign * 3.6, 68.5, 1.85);
    vTipCyan.rotation.z = -sideSign * 0.085;
    pylonGroup.add(lowerGreen, upperAmber, vTipCyan);

    // Aviation red obstruction beacon at each V-tip peak
    const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.38, 8, 8), beaconRedMat);
    beacon.position.set(sideSign * 4.5, 78.35, 0);
    pylonGroup.add(beacon);
  });

  // Central concrete web & 3 signature horizontal cross-tie beams in upper throat (y = 51..66m, matching IMG_7444)
  [52.5, 57.5, 62.5, 67.2].forEach((cy, idx) => {
    const spanW = idx === 0 ? 7.2 : idx === 1 ? 6.0 : idx === 2 ? 6.4 : 7.0;
    const tie = new THREE.Mesh(new THREE.BoxGeometry(spanW, 1.65, 2.8), pylonConcreteMat);
    tie.position.set(0, cy, 0);
    pylonGroup.add(tie);

    if (idx >= 1 && idx <= 2) {
      const glowBar = new THREE.Mesh(
        new THREE.BoxGeometry(spanW - 1.2, 0.55, 3.05),
        idx === 1 ? towerCyanLedMat : towerAmberLedMat
      );
      glowBar.position.set(0, cy, 0);
      pylonGroup.add(glowBar);
    }
  });

  // =========================================================================
  // 5. SYMMETRIC FAN STAY CABLES (56 STEEL CABLES FROM UPPER Y-TOWER TO DECK)
  // =========================================================================
  const cableDeckDeltas = [0.025, 0.042, 0.059, 0.076, 0.093, 0.110, 0.127, 0.144, 0.161, 0.178, 0.195, 0.212, 0.229, 0.246];
  const cableVectors: Array<{ start: THREE.Vector3; end: THREE.Vector3 }> = [];

  [-1, 1].forEach((spanSign) => {
    cableDeckDeltas.forEach((dt, idx) => {
      const deckT = 0.50 + spanSign * dt;
      const deckPt = evaluateIkoyiLinkBridgePoint(deckT);
      const frac = idx / (cableDeckDeltas.length - 1);
      const anchorLocalY = THREE.MathUtils.lerp(49.0, 72.5, frac);
      // Anchor along the inclined inner pylon line
      const anchorLocalX = anchorLocalY <= 55.0
        ? THREE.MathUtils.lerp(13.8, 2.55, anchorLocalY / 55.0)
        : THREE.MathUtils.lerp(2.55, 4.5, (anchorLocalY - 55.0) / 23.0);

      [-1, 1].forEach((sideSign) => {
        const localAnchor = new THREE.Vector3(sideSign * anchorLocalX, anchorLocalY, spanSign * 1.1);
        localAnchor.applyAxisAngle(new THREE.Vector3(0, 1, 0), pylonYaw);
        localAnchor.add(new THREE.Vector3(pylonSample.x, 0, pylonSample.z));

        const deckAnchor = new THREE.Vector3(
          deckPt.x + deckPt.nx * sideSign * 10.65,
          deckPt.y + 0.85,
          deckPt.z + deckPt.nz * sideSign * 10.65
        );
        cableVectors.push({ start: localAnchor, end: deckAnchor });
      });
    });
  });

  const cableGeo = new THREE.CylinderGeometry(0.065, 0.065, 1.0, 5);
  const cableInst = new THREE.InstancedMesh(cableGeo, cableStayMat, cableVectors.length);
  const upVec = new THREE.Vector3(0, 1, 0);
  const tmpDir = new THREE.Vector3();
  const tmpQuat = new THREE.Quaternion();

  cableVectors.forEach((cv, idx) => {
    tmpDir.subVectors(cv.end, cv.start);
    const len = tmpDir.length();
    tmpQuat.setFromUnitVectors(upVec, tmpDir.clone().normalize());
    dummy.position.copy(cv.start).addScaledVector(tmpDir, 0.5);
    dummy.quaternion.copy(tmpQuat);
    dummy.scale.set(1, len, 1);
    dummy.updateMatrix();
    cableInst.setMatrixAt(idx, dummy.matrix);
  });
  cableInst.instanceMatrix.needsUpdate = true;
  cableInst.computeBoundingSphere();
  root.add(cableInst);

  // =========================================================================
  // 6. CURVED ROADWAY STREETLAMPS & NIGHTTIME WARM SODIUM POOLS
  // =========================================================================
  const lampCountSide = 26;
  const totalLamps = lampCountSide * 2;
  const lampPostGeo = new THREE.CylinderGeometry(0.09, 0.14, 7.6, 6);
  const lampArmGeo = new THREE.BoxGeometry(2.2, 0.12, 0.14);
  const lampBulbGeo = new THREE.SphereGeometry(0.24, 8, 6);
  const lampPoolGeo = new THREE.PlaneGeometry(11.5, 11.5);
  const lampPoolMat = new THREE.MeshBasicMaterial({
    map: warmPoolTex,
    transparent: true,
    opacity: 0.72,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -1,
  });

  const lampPostInst = new THREE.InstancedMesh(lampPostGeo, steelPoleMat, totalLamps);
  const lampArmInst = new THREE.InstancedMesh(lampArmGeo, steelPoleMat, totalLamps);
  const lampBulbInst = new THREE.InstancedMesh(lampBulbGeo, sodiumLampBulbMat, totalLamps);
  const lampPoolInst = new THREE.InstancedMesh(lampPoolGeo, lampPoolMat, totalLamps);
  const lampPositions: Array<{ x: number; y: number; z: number }> = [];

  let lIdx = 0;
  for (let i = 0; i < lampCountSide; i++) {
    const t = 0.04 + (i / (lampCountSide - 1)) * 0.91;
    const s = evaluateIkoyiLinkBridgePoint(t);
    const yaw = Math.atan2(s.tx, s.tz);

    [-1, 1].forEach((sideSign) => {
      const edgeX = s.x + s.nx * sideSign * 8.65;
      const edgeZ = s.z + s.nz * sideSign * 8.65;
      const roadPoolX = s.x + s.nx * sideSign * 4.5;
      const roadPoolZ = s.z + s.nz * sideSign * 4.5;

      dummy.position.set(edgeX, s.y + 4.1, edgeZ);
      dummy.rotation.set(0, yaw, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      lampPostInst.setMatrixAt(lIdx, dummy.matrix);

      dummy.position.set(
        edgeX - s.nx * sideSign * 1.0,
        s.y + 7.9,
        edgeZ - s.nz * sideSign * 1.0
      );
      dummy.rotation.set(0, yaw, sideSign * -0.14);
      dummy.updateMatrix();
      lampArmInst.setMatrixAt(lIdx, dummy.matrix);

      const bx = edgeX - s.nx * sideSign * 1.95;
      const by = s.y + 7.75;
      const bz = edgeZ - s.nz * sideSign * 1.95;
      dummy.position.set(bx, by, bz);
      dummy.rotation.set(0, yaw, 0);
      dummy.updateMatrix();
      lampBulbInst.setMatrixAt(lIdx, dummy.matrix);

      dummy.position.set(roadPoolX, s.y + 0.048, roadPoolZ);
      dummy.rotation.set(-Math.PI * 0.5 + s.pitch, yaw, 0, 'YXZ');
      dummy.updateMatrix();
      lampPoolInst.setMatrixAt(lIdx, dummy.matrix);

      lampPositions.push({ x: bx, y: by, z: bz });
      lIdx++;
    });
  }
  [lampPostInst, lampArmInst, lampBulbInst, lampPoolInst].forEach((inst) => {
    inst.instanceMatrix.needsUpdate = true;
    inst.computeBoundingSphere();
    root.add(inst);
  });

  // =========================================================================
  // 7. GREEN OVERHEAD HIGHWAY GANTRY SIGNS ON BOTH APPROACHES
  // =========================================================================
  const addApproachGantry = (
    tPos: number,
    title: string,
    subtitle: string,
    flipFacing: boolean
  ) => {
    const s = evaluateIkoyiLinkBridgePoint(tPos);
    const yaw = Math.atan2(s.tx, s.tz) + (flipFacing ? Math.PI : 0);
    const gantryGroup = new THREE.Group();
    gantryGroup.position.set(s.x, s.y, s.z);
    gantryGroup.rotation.y = yaw;

    // Twin steel portal legs straddling the carriageway outside the guard curbs
    [-10.4, 10.4].forEach((gx) => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 8.2, 8), steelPoleMat);
      leg.position.set(gx, 4.1, 0);
      gantryGroup.add(leg);
    });
    const crossbar = new THREE.Mesh(new THREE.BoxGeometry(22.0, 0.45, 0.45), steelPoleMat);
    crossbar.position.set(0, 7.8, 0);
    gantryGroup.add(crossbar);

    const signTex = createSignboardTexture(title, subtitle, '#065f46');
    disposableTextures.push(signTex);
    const signMat = new THREE.MeshStandardMaterial({
      map: signTex,
      roughness: 0.35,
      emissive: 0x064e3b,
      emissiveIntensity: 0.18,
    });
    const board = new THREE.Mesh(new THREE.BoxGeometry(17.5, 2.55, 0.32), signMat);
    board.position.set(0, 6.75, 0);
    gantryGroup.add(board);
    root.add(gantryGroup);
  };

  addApproachGantry(
    0.042,
    'LEKKI-IKOYI LINK BRIDGE ➔ LEKKI PHASE 1',
    'AJAH • EPE • CARS, KEKE & DANFO ONLY (NO 18-WHEELERS)',
    false
  );
  addApproachGantry(
    0.968,
    'LEKKI-IKOYI LINK BRIDGE ➔ IKOYI • OBALENDE',
    '3RD MAINLAND BRIDGE • CMS MARINA • CARS, KEKE & DANFO ONLY',
    true
  );

  // =========================================================================
  // 8. LANDMARK TOLL PLAZA CANOPY & SLOWDOWN CHICANE (LEKKI PHASE 1 APPROACH)
  // =========================================================================
  const plazaSample = evaluateIkoyiLinkBridgePoint(0.935);
  const plazaYaw = Math.atan2(plazaSample.tx, plazaSample.tz);
  const plazaGroup = new THREE.Group();
  plazaGroup.position.set(plazaSample.x, plazaSample.y, plazaSample.z);
  plazaGroup.rotation.y = plazaYaw;
  root.add(plazaGroup);

  const plazaSteelMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.36, metalness: 0.4 });
  const plazaNavyMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.45, metalness: 0.25 });
  const plazaRoof = new THREE.Mesh(new THREE.BoxGeometry(22.6, 0.9, 8.8), plazaSteelMat);
  plazaRoof.position.set(0, 6.45, 0);
  const plazaTrim = new THREE.Mesh(new THREE.BoxGeometry(23.0, 0.32, 9.2), towerCyanLedMat);
  plazaTrim.position.set(0, 6.95, 0);
  plazaGroup.add(plazaRoof, plazaTrim);

  // Open Landmark Toll Islands (leaving wide passable bays between x = ±9m!)
  [-9.2, 0.0, 9.2].forEach((bx) => {
    const island = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.55, 7.6), concreteMat);
    island.position.set(bx, 0.28, 0);
    const booth = new THREE.Mesh(new THREE.BoxGeometry(0.95, 2.7, 3.2), plazaNavyMat);
    booth.position.set(bx, 1.85, 0);
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 6.3, 8), plazaSteelMat);
    col.position.set(bx, 3.25, 0);
    plazaGroup.add(island, booth, col);
  });

  // Plaza Facade Banners (both directions)
  const plazaSignTex = createSignboardTexture(
    'LEKKI-IKOYI BRIDGE LANDMARK PLAZA',
    'SUSPENDED TOLL • OPEN DRIVE-THROUGH CHICANE • KEEP 40 KM/H',
    '#0369a1'
  );
  disposableTextures.push(plazaSignTex);
  const plazaBannerMat = new THREE.MeshStandardMaterial({
    map: plazaSignTex,
    roughness: 0.35,
    emissive: 0x0c4a6e,
    emissiveIntensity: 0.22,
  });
  [-4.46, 4.46].forEach((bz, idx) => {
    const banner = new THREE.Mesh(new THREE.BoxGeometry(17.8, 1.35, 0.14), plazaBannerMat);
    banner.position.set(0, 5.72, bz);
    if (idx === 0) banner.rotation.y = Math.PI;
    plazaGroup.add(banner);
  });

  // Yellow slowdown chicane warning bars across both carriageways
  [-7.5, -3.5, 3.5, 7.5].forEach((cz) => {
    const bar = new THREE.Mesh(new THREE.PlaneGeometry(15.6, 0.45), yellowLineMat);
    bar.rotation.x = -Math.PI * 0.5;
    bar.position.set(0, 0.045, cz);
    plazaGroup.add(bar);
  });

  // =========================================================================
  // 9. SIDE WALKWAY JOGGERS / PEDESTRIANS (MORNING & EVENING)
  // =========================================================================
  const joggerConfigs = [
    { tBase: 0.18, dir: 1, side: -1, shirt: 0x38bdf8, speed: 0.0022 },
    { tBase: 0.34, dir: -1, side: 1, shirt: 0xf97316, speed: 0.0024 },
    { tBase: 0.49, dir: 1, side: -1, shirt: 0x22c55e, speed: 0.0019 },
    { tBase: 0.62, dir: -1, side: 1, shirt: 0xfacc15, speed: 0.0021 },
    { tBase: 0.74, dir: 1, side: -1, shirt: 0xec4899, speed: 0.0025 },
    { tBase: 0.85, dir: -1, side: 1, shirt: 0xffffff, speed: 0.0018 },
  ];
  const joggers: Array<{ group: THREE.Group; tBase: number; dir: number; side: number; speed: number }> = [];
  const skinMat = new THREE.MeshStandardMaterial({ color: 0x6b3e26, roughness: 0.85 });
  const shortsMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.85 });

  joggerConfigs.forEach((jc) => {
    const jGroup = new THREE.Group();
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.21, 8, 8), skinMat);
    head.position.y = 1.62;
    const torso = new THREE.Mesh(
      new THREE.BoxGeometry(0.42, 0.56, 0.24),
      new THREE.MeshStandardMaterial({ color: jc.shirt, roughness: 0.7 })
    );
    torso.position.y = 1.16;
    const legs = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.72, 0.22), shortsMat);
    legs.position.y = 0.54;
    jGroup.add(head, torso, legs);
    root.add(jGroup);
    joggers.push({ group: jGroup, tBase: jc.tBase, dir: jc.dir, side: jc.side, speed: jc.speed });
  });

  const setNightMode = (isNight: boolean) => {
    lampPoolInst.visible = isNight;
    sodiumLampBulbMat.emissiveIntensity = isNight ? 5.2 : 0.35;
    underDeckLedMat.emissiveIntensity = isNight ? 3.8 : 0.35;
    towerAmberLedMat.emissiveIntensity = isNight ? 4.4 : 0.25;
    towerGreenLedMat.emissiveIntensity = isNight ? 4.4 : 0.25;
    towerCyanLedMat.emissiveIntensity = isNight ? 4.4 : 0.25;
    beaconRedMat.emissiveIntensity = isNight ? 5.0 : 0.8;
  };

  const update = (timeSec: number, worldMinutes?: number) => {
    const mins = typeof worldMinutes === 'number' ? ((worldMinutes % 1440) + 1440) % 1440 : 480;
    const isMorningOrEvening = (mins >= 330 && mins <= 570) || (mins >= 990 && mins <= 1230);
    for (let i = 0; i < joggers.length; i++) {
      const j = joggers[i];
      j.group.visible = isMorningOrEvening || i % 2 === 0;
      if (!j.group.visible) continue;
      const tSpan = (j.tBase + j.dir * timeSec * j.speed) % 0.78;
      const tNorm = 0.11 + (tSpan < 0 ? tSpan + 0.78 : tSpan);
      const s = evaluateIkoyiLinkBridgePoint(tNorm);
      j.group.position.set(
        s.x + s.nx * j.side * 9.8,
        s.y + 0.25 + Math.abs(Math.sin(timeSec * 8 + i)) * 0.08,
        s.z + s.nz * j.side * 9.8
      );
      j.group.rotation.y = Math.atan2(s.tx * j.dir, s.tz * j.dir);
    }
  };

  setNightMode(false);

  return {
    group: root,
    lampPositions,
    disposableTextures,
    setNightMode,
    update,
  };
}
