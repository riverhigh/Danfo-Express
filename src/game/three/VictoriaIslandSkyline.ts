import * as THREE from 'three';
import {
  createBuildingFacadeTexture,
  createBuildingNightEmissiveTexture,
} from './textures';

export type RegisterNightBuildingMatFn = (
  mat: THREE.MeshStandardMaterial,
  dayIntensity?: number,
  nightIntensity?: number
) => THREE.MeshStandardMaterial;

export interface VictoriaIslandSkylineOptions {
  parentGroup: THREE.Group;
  islandLandMat: THREE.Material;
  isNightMode: boolean;
  registerNightBuildingMat: RegisterNightBuildingMatFn;
}

type TowerStyle =
  | 'STEPPED_CURTAIN'
  | 'TWIN_SKYBRIDGE'
  | 'HEX_BEACON'
  | 'DIAGRID_SAIL'
  | 'CROWN_RESORT'
  | 'CANTILEVER_OBSIDIAN';

interface SkyscraperSpec {
  id: string;
  name: string;
  x: number;
  z: number;
  w: number;
  d: number;
  h: number;
  style: TowerStyle;
  accentHex: string;
  glassHex: number;
  trimHex: number;
  beaconHex?: number;
  needsFoundation?: boolean;
}

const VI_SKYSCRAPERS: SkyscraperSpec[] = [
  {
    id: 'vi-sky-eko-crest',
    name: 'EKO CREST FINANCIAL CENTRE • VI',
    x: -6,
    z: 5880,
    w: 24,
    d: 28,
    h: 96,
    style: 'STEPPED_CURTAIN',
    accentHex: '#0ea5e9',
    glassHex: 0x0c4a6e,
    trimHex: 0xe2e8f0,
    beaconHex: 0x38bdf8,
    needsFoundation: true,
  },
  {
    id: 'vi-sky-kuramo-sail',
    name: 'KURAMO WATERFRONT SAIL TOWER • VI',
    x: -10,
    z: 5985,
    w: 22,
    d: 26,
    h: 112,
    style: 'DIAGRID_SAIL',
    accentHex: '#10b981',
    glassHex: 0x064e3b,
    trimHex: 0xfde68a,
    beaconHex: 0x34d399,
    needsFoundation: true,
  },
  {
    id: 'vi-sky-marina-spire',
    name: 'OZUMBA MBADIWE SKYLINE PLAZA • VI',
    x: -12,
    z: 6100,
    w: 24,
    d: 30,
    h: 88,
    style: 'HEX_BEACON',
    accentHex: '#f59e0b',
    glassHex: 0x1e293b,
    trimHex: 0xf59e0b,
    beaconHex: 0xfbbf24,
    needsFoundation: true,
  },
  {
    id: 'vi-sky-ahmadu-front',
    name: 'AHMADU BELLO CAPITAL TOWER • VI',
    x: 20,
    z: 6202,
    w: 20,
    d: 24,
    h: 68,
    style: 'STEPPED_CURTAIN',
    accentHex: '#2563eb',
    glassHex: 0x172554,
    trimHex: 0xcbd5e1,
    beaconHex: 0x60a5fa,
    needsFoundation: true,
  },
  {
    id: 'vi-sky-akin-adesola',
    name: 'AKIN ADESOLA EXECUTIVE TOWERS • VI',
    x: -8,
    z: 6235,
    w: 26,
    d: 34,
    h: 102,
    style: 'TWIN_SKYBRIDGE',
    accentHex: '#3b82f6',
    glassHex: 0x1e3a8a,
    trimHex: 0xe2e8f0,
    beaconHex: 0x38bdf8,
    needsFoundation: true,
  },
  {
    id: 'vi-sky-heritage-front',
    name: 'HERITAGE PLACE GLASS HOUSE • VI',
    x: 20,
    z: 6260,
    w: 19,
    d: 22,
    h: 62,
    style: 'CANTILEVER_OBSIDIAN',
    accentHex: '#14b8a6',
    glassHex: 0x134e4a,
    trimHex: 0x94a3b8,
    beaconHex: 0x2dd4bf,
  },
  {
    id: 'vi-sky-silverbird-back',
    name: 'VICTORIA ISLAND EXCHANGE TOWER',
    x: -8,
    z: 6350,
    w: 22,
    d: 28,
    h: 92,
    style: 'DIAGRID_SAIL',
    accentHex: '#8b5cf6',
    glassHex: 0x2e1065,
    trimHex: 0xe2e8f0,
    beaconHex: 0xa78bfa,
    needsFoundation: true,
  },
  {
    id: 'vi-sky-saka-tinubu',
    name: 'SAKA TINUBU DIAMOND TOWER • VI',
    x: 20,
    z: 6352,
    w: 18,
    d: 20,
    h: 58,
    style: 'HEX_BEACON',
    accentHex: '#ef4444',
    glassHex: 0x1e293b,
    trimHex: 0xfca5a5,
    beaconHex: 0xf87171,
  },
  {
    id: 'vi-sky-adeola-west-back',
    name: 'ADEOLA ODEKU PINNACLE TOWER • VI',
    x: -10,
    z: 6465,
    w: 24,
    d: 28,
    h: 118,
    style: 'STEPPED_CURTAIN',
    accentHex: '#0284c7',
    glassHex: 0x082f49,
    trimHex: 0xf8fafc,
    beaconHex: 0x38bdf8,
    needsFoundation: true,
  },
  {
    id: 'vi-sky-adeola-east-deep',
    name: 'EKO COURTYARD CORPORATE TOWERS • VI',
    x: 178,
    z: 6470,
    w: 22,
    d: 28,
    h: 82,
    style: 'TWIN_SKYBRIDGE',
    accentHex: '#0d9488',
    glassHex: 0x115e59,
    trimHex: 0xfde68a,
    beaconHex: 0x2dd4bf,
  },
  {
    id: 'vi-sky-kofo-abayomi',
    name: 'KOFO ABAYOMI SAPPHIRE TOWER • VI',
    x: -10,
    z: 6585,
    w: 22,
    d: 26,
    h: 98,
    style: 'CANTILEVER_OBSIDIAN',
    accentHex: '#f97316',
    glassHex: 0x0f172a,
    trimHex: 0xfbbf24,
    beaconHex: 0xfb923c,
    needsFoundation: true,
  },
  {
    id: 'vi-sky-lagoon-promenade',
    name: 'VICTORIA BAY GRAND RESIDENCES • VI',
    x: 19,
    z: 6608,
    w: 20,
    d: 24,
    h: 72,
    style: 'CROWN_RESORT',
    accentHex: '#06b6d4',
    glassHex: 0x164e63,
    trimHex: 0xf1f5f9,
    beaconHex: 0x22d3ee,
    needsFoundation: true,
  },
  {
    id: 'vi-sky-kuramo-east-deep',
    name: 'ADETOKUNBO ADEMOLA SKY TOWER • VI',
    x: 178,
    z: 6580,
    w: 20,
    d: 24,
    h: 86,
    style: 'HEX_BEACON',
    accentHex: '#2563eb',
    glassHex: 0x0f172a,
    trimHex: 0x93c5fd,
    beaconHex: 0x60a5fa,
  },
  {
    id: 'vi-sky-azikiwe-atlantic',
    name: 'EKO ATLANTIC CITY GATEWAY • VI',
    x: -10,
    z: 6725,
    w: 26,
    d: 32,
    h: 114,
    style: 'DIAGRID_SAIL',
    accentHex: '#0284c7',
    glassHex: 0x0c4a6e,
    trimHex: 0xe2e8f0,
    beaconHex: 0x38bdf8,
    needsFoundation: true,
  },
  {
    id: 'vi-sky-bar-beach-front',
    name: 'OCEAN PARADE PENTHOUSE TOWER • VI',
    x: 20,
    z: 6742,
    w: 18,
    d: 22,
    h: 64,
    style: 'CROWN_RESORT',
    accentHex: '#d97706',
    glassHex: 0x451a03,
    trimHex: 0xfef3c7,
    beaconHex: 0xfbbf24,
  },
  {
    id: 'vi-sky-pearl-companion',
    name: 'EKO PEARL MARINA RESIDENCE • VI',
    x: -8,
    z: 6855,
    w: 24,
    d: 28,
    h: 94,
    style: 'TWIN_SKYBRIDGE',
    accentHex: '#0ea5e9',
    glassHex: 0x0f172a,
    trimHex: 0xf8fafc,
    beaconHex: 0x38bdf8,
    needsFoundation: true,
  },
  {
    id: 'vi-sky-bishop-oluwole',
    name: 'BISHOP OLUWOLE FINANCIAL PLAZA • VI',
    x: 20,
    z: 6886,
    w: 18,
    d: 20,
    h: 58,
    style: 'STEPPED_CURTAIN',
    accentHex: '#15803d',
    glassHex: 0x064e3b,
    trimHex: 0xd1fae5,
    beaconHex: 0x34d399,
  },
  {
    id: 'vi-sky-oniru-east-1',
    name: 'WATER CORPORATION HARBOUR TOWER • VI',
    x: 158,
    z: 6952,
    w: 22,
    d: 26,
    h: 76,
    style: 'CANTILEVER_OBSIDIAN',
    accentHex: '#0284c7',
    glassHex: 0x0f172a,
    trimHex: 0x7dd3fc,
    beaconHex: 0x38bdf8,
  },
  {
    id: 'vi-sky-oniru-east-deep',
    name: 'ONIRU WATERFRONT MEGATOWER • VI',
    x: 182,
    z: 7020,
    w: 20,
    d: 26,
    h: 94,
    style: 'STEPPED_CURTAIN',
    accentHex: '#10b981',
    glassHex: 0x064e3b,
    trimHex: 0xfde68a,
    beaconHex: 0x34d399,
  },
  {
    id: 'vi-sky-kuramo-west-crown',
    name: 'KURAMO WATERS SKY TERRACE • VI',
    x: -10,
    z: 7015,
    w: 22,
    d: 28,
    h: 88,
    style: 'HEX_BEACON',
    accentHex: '#6366f1',
    glassHex: 0x1e1b4b,
    trimHex: 0xc7d2fe,
    beaconHex: 0x818cf8,
    needsFoundation: true,
  },
  {
    id: 'vi-sky-oriental-backdrop',
    name: 'LEKKI CHANNEL IMPERIAL TOWERS • VI',
    x: -8,
    z: 7145,
    w: 24,
    d: 30,
    h: 98,
    style: 'CROWN_RESORT',
    accentHex: '#f59e0b',
    glassHex: 0x1e293b,
    trimHex: 0xfde68a,
    beaconHex: 0xfbbf24,
    needsFoundation: true,
  },
  {
    id: 'vi-sky-palms-front',
    name: 'FOUR POINTS ONIRU SKY TOWER • VI',
    x: 20,
    z: 7184,
    w: 18,
    d: 22,
    h: 66,
    style: 'STEPPED_CURTAIN',
    accentHex: '#0284c7',
    glassHex: 0x0c4a6e,
    trimHex: 0xe2e8f0,
    beaconHex: 0x38bdf8,
  },
  {
    id: 'vi-sky-oniru-south-east',
    name: 'ONIRU ROYAL CREST TOWER • VI',
    x: 158,
    z: 7168,
    w: 20,
    d: 24,
    h: 70,
    style: 'DIAGRID_SAIL',
    accentHex: '#0d9488',
    glassHex: 0x134e4a,
    trimHex: 0x99f6e4,
    beaconHex: 0x2dd4bf,
  },
  {
    id: 'vi-sky-admiralty-gate',
    name: 'VICTORIA ISLAND GATEWAY SPIRE',
    x: -4,
    z: 7285,
    w: 24,
    d: 28,
    h: 84,
    style: 'TWIN_SKYBRIDGE',
    accentHex: '#e11d48',
    glassHex: 0x1e293b,
    trimHex: 0xfecdd3,
    beaconHex: 0xfb7185,
    needsFoundation: true,
  },
];

export function buildVictoriaIslandSkyline(opts: VictoriaIslandSkylineOptions): void {
  const { parentGroup, islandLandMat, isNightMode, registerNightBuildingMat } = opts;
  const skylineGroup = new THREE.Group();
  skylineGroup.name = 'VictoriaIslandSkyline';

  const podiumStoneMat = new THREE.MeshStandardMaterial({
    color: 0x334155,
    roughness: 0.72,
    metalness: 0.14,
  });
  const warmMarbleMat = new THREE.MeshStandardMaterial({
    color: 0xd6d3d1,
    roughness: 0.58,
    metalness: 0.1,
  });
  const brushedAluminumMat = new THREE.MeshStandardMaterial({
    color: 0xcbd5e1,
    roughness: 0.28,
    metalness: 0.82,
  });
  const darkSteelMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    roughness: 0.36,
    metalness: 0.76,
  });
  const warmLobbyMat = registerNightBuildingMat(
    new THREE.MeshStandardMaterial({
      color: 0xfef3c7,
      emissive: 0xf59e0b,
      roughness: 0.2,
      metalness: 0.25,
    }),
    isNightMode ? 0.9 : 0.35,
    1.15
  );
  const beaconRedMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });

  // Continuous Western Waterfront Seawall Embankment supporting the West VI Skyline Promenade (x = -40..36, z = 5845..7320)
  const westSkylineDeck = new THREE.Mesh(new THREE.BoxGeometry(76, 4.4, 1480), islandLandMat);
  westSkylineDeck.position.set(-2, -2.22, 6582);
  const westSeawallCap = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.2, 1480), podiumStoneMat);
  westSeawallCap.position.set(-39.4, -0.3, 6582);
  const westPromenadeWalk = new THREE.Mesh(new THREE.BoxGeometry(4.5, 0.14, 1476), warmMarbleMat);
  westPromenadeWalk.position.set(-36.2, 0.05, 6582);
  skylineGroup.add(westSkylineDeck, westSeawallCap, westPromenadeWalk);

  const glassMatCache = new Map<number, THREE.MeshStandardMaterial>();
  const trimMatCache = new Map<number, THREE.MeshStandardMaterial>();
  const ledMatCache = new Map<number, THREE.MeshStandardMaterial>();

  const getGlassMat = (hex: number) => {
    let mat = glassMatCache.get(hex);
    if (!mat) {
      mat = new THREE.MeshStandardMaterial({
        color: hex,
        roughness: 0.12,
        metalness: 0.82,
      });
      glassMatCache.set(hex, mat);
    }
    return mat;
  };

  const getTrimMat = (hex: number) => {
    let mat = trimMatCache.get(hex);
    if (!mat) {
      mat = new THREE.MeshStandardMaterial({
        color: hex,
        roughness: 0.3,
        metalness: 0.72,
      });
      trimMatCache.set(hex, mat);
    }
    return mat;
  };

  const getLedMat = (hex: number) => {
    let mat = ledMatCache.get(hex);
    if (!mat) {
      mat = registerNightBuildingMat(
        new THREE.MeshStandardMaterial({
          color: hex,
          emissive: hex,
          roughness: 0.2,
        }),
        0.35,
        2.4
      );
      ledMatCache.set(hex, mat);
    }
    return mat;
  };

  VI_SKYSCRAPERS.forEach((spec) => {
    const tower = new THREE.Group();
    tower.position.set(spec.x, 0, spec.z);

    const fTex = createBuildingFacadeTexture(spec.name, spec.accentHex);
    const emTex = createBuildingNightEmissiveTexture(spec.name, spec.accentHex);
    const facadeMat = registerNightBuildingMat(
      new THREE.MeshStandardMaterial({
        map: fTex,
        emissive: 0xffffff,
        emissiveMap: emTex,
        roughness: 0.28,
        metalness: 0.42,
      }),
      0.08,
      1.32
    );
    const glassMat = getGlassMat(spec.glassHex);
    const trimMat = getTrimMat(spec.trimHex);
    const ledMat = getLedMat(spec.beaconHex ?? 0x38bdf8);

    // 1. Grounded Foundation & Stone/Marble Podium Base
    if (spec.needsFoundation) {
      const plinth = new THREE.Mesh(new THREE.BoxGeometry(spec.w + 8, 2.2, spec.d + 8), islandLandMat);
      plinth.position.y = -1.1;
      tower.add(plinth);
    }

    const podiumH = Math.min(11, Math.max(7.5, spec.h * 0.11));
    const podium = new THREE.Mesh(new THREE.BoxGeometry(spec.w + 4.2, podiumH, spec.d + 4.2), podiumStoneMat);
    podium.position.y = podiumH * 0.5;
    const lobbyGlass = new THREE.Mesh(new THREE.BoxGeometry(spec.w + 4.45, podiumH * 0.55, spec.d * 0.72), warmLobbyMat);
    lobbyGlass.position.y = podiumH * 0.42;
    const podiumCornice = new THREE.Mesh(new THREE.BoxGeometry(spec.w + 4.9, 0.75, spec.d + 4.9), trimMat);
    podiumCornice.position.y = podiumH + 0.35;
    tower.add(podium, lobbyGlass, podiumCornice);

    const upperStartY = podiumH + 0.7;

    if (spec.style === 'STEPPED_CURTAIN') {
      const lowerH = spec.h * 0.54;
      const midH = spec.h * 0.24;
      const topH = spec.h * 0.14;

      const lowerShaft = new THREE.Mesh(new THREE.BoxGeometry(spec.w, lowerH, spec.d), facadeMat);
      lowerShaft.position.y = upperStartY + lowerH * 0.5;

      // Vertical architectural aluminum curtain-wall fins along East & West facades
      [-spec.d * 0.32, 0, spec.d * 0.32].forEach((fz) => {
        const fin = new THREE.Mesh(new THREE.BoxGeometry(spec.w + 0.9, lowerH + midH * 0.6, 0.7), brushedAluminumMat);
        fin.position.set(0, upperStartY + (lowerH + midH * 0.6) * 0.5, fz);
        tower.add(fin);
      });

      const midY = upperStartY + lowerH;
      const midTier = new THREE.Mesh(new THREE.BoxGeometry(spec.w * 0.78, midH, spec.d * 0.78), glassMat);
      midTier.position.y = midY + midH * 0.5;
      const midCrownRing = new THREE.Mesh(new THREE.BoxGeometry(spec.w * 0.82, 0.65, spec.d * 0.82), ledMat);
      midCrownRing.position.y = midY + 0.3;

      const topY = midY + midH;
      const topTier = new THREE.Mesh(new THREE.BoxGeometry(spec.w * 0.54, topH, spec.d * 0.54), facadeMat);
      topTier.position.y = topY + topH * 0.5;

      const crownY = topY + topH;
      const crownRing = new THREE.Mesh(new THREE.BoxGeometry(spec.w * 0.58, 1.1, spec.d * 0.58), ledMat);
      crownRing.position.y = crownY + 0.55;
      const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.55, 16, 8), brushedAluminumMat);
      spire.position.y = crownY + 8.5;
      const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.5, 8, 8), beaconRedMat);
      beacon.position.y = crownY + 16.6;

      tower.add(lowerShaft, midTier, midCrownRing, topTier, crownRing, spire, beacon);
    } else if (spec.style === 'TWIN_SKYBRIDGE') {
      const shaftH = spec.h * 0.82;
      const towerD = spec.d * 0.36;
      const gapZ = spec.d * 0.28;

      [-gapZ, gapZ].forEach((offsetZ) => {
        const shaft = new THREE.Mesh(new THREE.BoxGeometry(spec.w * 0.82, shaftH, towerD), facadeMat);
        shaft.position.set(0, upperStartY + shaftH * 0.5, offsetZ);

        const glassCore = new THREE.Mesh(new THREE.BoxGeometry(spec.w * 0.86, shaftH * 0.96, towerD * 0.52), glassMat);
        glassCore.position.set(0, upperStartY + shaftH * 0.5, offsetZ);

        const cap = new THREE.Mesh(new THREE.BoxGeometry(spec.w * 0.88, 1.5, towerD * 1.06), trimMat);
        cap.position.set(0, upperStartY + shaftH + 0.75, offsetZ);

        const ledRim = new THREE.Mesh(new THREE.BoxGeometry(spec.w * 0.9, 0.55, towerD * 1.08), ledMat);
        ledRim.position.set(0, upperStartY + shaftH + 1.65, offsetZ);

        const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.32, 9, 8), brushedAluminumMat);
        spire.position.set(0, upperStartY + shaftH + 6.2, offsetZ);

        tower.add(shaft, glassCore, cap, ledRim, spire);
      });

      const bridgeY = upperStartY + shaftH * 0.62;
      const skybridge = new THREE.Mesh(new THREE.BoxGeometry(spec.w * 0.64, 5.2, spec.d * 0.44), glassMat);
      skybridge.position.set(0, bridgeY, 0);
      const bridgeTrimTop = new THREE.Mesh(new THREE.BoxGeometry(spec.w * 0.68, 0.65, spec.d * 0.46), ledMat);
      bridgeTrimTop.position.set(0, bridgeY + 2.8, 0);
      const bridgeTrimBot = new THREE.Mesh(new THREE.BoxGeometry(spec.w * 0.68, 0.65, spec.d * 0.46), trimMat);
      bridgeTrimBot.position.set(0, bridgeY - 2.8, 0);
      tower.add(skybridge, bridgeTrimTop, bridgeTrimBot);
    } else if (spec.style === 'HEX_BEACON') {
      const radius = Math.min(spec.w, spec.d) * 0.48;
      const mainH = spec.h * 0.74;
      const mainCyl = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.88, radius, mainH, 8), facadeMat);
      mainCyl.position.y = upperStartY + mainH * 0.5;
      tower.add(mainCyl);

      // Decorative metallic horizon rings every ~16m
      for (let ry = upperStartY + 14; ry < upperStartY + mainH - 4; ry += 16) {
        const ring = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.96, radius * 0.96, 0.7, 8), trimMat);
        ring.position.y = ry;
        tower.add(ring);
      }

      const obsY = upperStartY + mainH;
      const obsDeck = new THREE.Mesh(new THREE.CylinderGeometry(radius * 1.02, radius * 0.82, 5.5, 8), glassMat);
      obsDeck.position.y = obsY + 2.75;
      const obsGlow = new THREE.Mesh(new THREE.CylinderGeometry(radius * 1.05, radius * 1.05, 0.8, 8), ledMat);
      obsGlow.position.y = obsY + 5.6;

      const crownCone = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.25, radius * 0.82, 11, 8), glassMat);
      crownCone.position.y = obsY + 11.2;
      const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.42, 14, 8), brushedAluminumMat);
      spire.position.y = obsY + 23.5;
      const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.48, 8, 8), beaconRedMat);
      beacon.position.y = obsY + 30.8;

      tower.add(obsDeck, obsGlow, crownCone, spire, beacon);
    } else if (spec.style === 'DIAGRID_SAIL') {
      const baseH = spec.h * 0.52;
      const midH = spec.h * 0.28;
      const sailH = spec.h * 0.2;

      const lowerBody = new THREE.Mesh(new THREE.BoxGeometry(spec.w, baseH, spec.d), facadeMat);
      lowerBody.position.y = upperStartY + baseH * 0.5;

      const midBody = new THREE.Mesh(new THREE.BoxGeometry(spec.w * 0.84, midH, spec.d * 0.78), glassMat);
      midBody.position.set(0, upperStartY + baseH + midH * 0.5, -spec.d * 0.08);

      // Twin sculpted vertical sail blades framing the facade
      [-spec.w * 0.48, spec.w * 0.48].forEach((bx) => {
        const blade = new THREE.Mesh(new THREE.BoxGeometry(1.1, baseH + midH + sailH * 0.8, spec.d * 0.34), trimMat);
        blade.position.set(bx, upperStartY + (baseH + midH + sailH * 0.8) * 0.5, 0);
        tower.add(blade);
      });

      const sailFin = new THREE.Mesh(new THREE.BoxGeometry(spec.w * 0.65, sailH, spec.d * 0.52), facadeMat);
      sailFin.position.set(0, upperStartY + baseH + midH + sailH * 0.5, -spec.d * 0.14);

      const spineLed = new THREE.Mesh(new THREE.BoxGeometry(0.95, baseH + midH + sailH, 0.95), ledMat);
      spineLed.position.set(spec.w * 0.46, upperStartY + (baseH + midH + sailH) * 0.5, spec.d * 0.38);

      const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.45, 13, 8), brushedAluminumMat);
      spire.position.set(0, upperStartY + baseH + midH + sailH + 6.5, -spec.d * 0.14);

      tower.add(lowerBody, midBody, sailFin, spineLed, spire);
    } else if (spec.style === 'CROWN_RESORT') {
      const mainH = spec.h * 0.78;
      const mainBody = new THREE.Mesh(new THREE.BoxGeometry(spec.w, mainH, spec.d), facadeMat);
      mainBody.position.y = upperStartY + mainH * 0.5;

      // Stepped sky-terrace wings & warm illuminated penthouse crown
      const wingH = mainH * 0.65;
      [-spec.d * 0.42, spec.d * 0.42].forEach((wz) => {
        const wing = new THREE.Mesh(new THREE.BoxGeometry(spec.w * 1.12, wingH, spec.d * 0.22), warmMarbleMat);
        wing.position.set(0, upperStartY + wingH * 0.5, wz);
        tower.add(wing);
      });

      const topY = upperStartY + mainH;
      const penthouse = new THREE.Mesh(new THREE.BoxGeometry(spec.w * 0.78, 7.5, spec.d * 0.78), glassMat);
      penthouse.position.y = topY + 3.75;
      const roofPergola = new THREE.Mesh(new THREE.BoxGeometry(spec.w * 0.9, 1.1, spec.d * 0.9), trimMat);
      roofPergola.position.y = topY + 8.0;
      const crownStrip = new THREE.Mesh(new THREE.BoxGeometry(spec.w * 0.92, 0.55, spec.d * 0.92), ledMat);
      crownStrip.position.y = topY + 8.8;
      tower.add(mainBody, penthouse, roofPergola, crownStrip);
    } else {
      // CANTILEVER_OBSIDIAN
      const lowerH = spec.h * 0.45;
      const upperH = spec.h * 0.42;

      const lowerBlock = new THREE.Mesh(new THREE.BoxGeometry(spec.w * 0.86, lowerH, spec.d * 0.84), darkSteelMat);
      lowerBlock.position.y = upperStartY + lowerH * 0.5;

      const midBelt = new THREE.Mesh(new THREE.BoxGeometry(spec.w * 0.92, 2.2, spec.d * 0.92), ledMat);
      midBelt.position.y = upperStartY + lowerH + 1.1;

      const upperCantilever = new THREE.Mesh(new THREE.BoxGeometry(spec.w * 1.04, upperH, spec.d * 0.94), facadeMat);
      upperCantilever.position.set(1.2, upperStartY + lowerH + 2.2 + upperH * 0.5, 0);

      const roofY = upperStartY + lowerH + 2.2 + upperH;
      const helipadDeck = new THREE.Mesh(new THREE.CylinderGeometry(spec.w * 0.34, spec.w * 0.34, 0.8, 16), trimMat);
      helipadDeck.position.set(1.2, roofY + 0.4, 0);
      const helipadGlow = new THREE.Mesh(new THREE.TorusGeometry(spec.w * 0.3, 0.25, 8, 24), ledMat);
      helipadGlow.rotation.x = Math.PI / 2;
      helipadGlow.position.set(1.2, roofY + 0.9, 0);
      tower.add(lowerBlock, midBelt, upperCantilever, helipadDeck, helipadGlow);
    }

    skylineGroup.add(tower);
  });

  parentGroup.add(skylineGroup);
}
