import * as THREE from 'three';
import { buildStylizedHuman } from './ProceduralHuman';
import { createHighwayGantrySignTexture, createSignboardTexture } from './textures';

export interface CmsTerminalHubBuildResult {
  group: THREE.Group;
  lampPositions: Array<{ x: number; y: number; z: number }>;
  disposableTextures: THREE.Texture[];
  setNightMode: (isNight: boolean) => void;
  update: (elapsedSec: number, isNight: boolean) => void;
}

interface AnimatedOverpassWalker {
  group: THREE.Group;
  phase: number;
  speed: number;
  dir: 1 | -1;
}

interface AnimatedFerry {
  group: THREE.Group;
  baseY: number;
  phase: number;
}

function createRedBrtLaneTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#8B2635';
    ctx.fillRect(0, 0, 256, 512);

    // Subtle aggregate micro-grain
    for (let i = 0; i < 420; i++) {
      const gx = (Math.abs(Math.sin(i * 12.9898)) * 256) % 256;
      const gy = (Math.abs(Math.sin(i * 78.233)) * 512) % 512;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.05)' : 'rgba(15,23,42,0.12)';
      ctx.fillRect(gx, gy, 3, 3);
    }

    // Crisp white lane boundary lines
    ctx.fillStyle = '#F8FAFC';
    ctx.fillRect(6, 0, 10, 512);
    ctx.fillRect(240, 0, 10, 512);

    // Bold pavement stencil: BRT ONLY / NO KEKE & DANFO
    ctx.save();
    ctx.translate(128, 256);
    ctx.rotate(-Math.PI / 2);
    ctx.fillStyle = '#F8FAFC';
    ctx.font = '900 44px "Arial Black", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('BRT ONLY', 0, -18);
    ctx.fillStyle = '#FDE047';
    ctx.font = '800 22px sans-serif';
    ctx.fillText('FINE ₦5,000', 0, 26);
    ctx.restore();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, 5);
  tex.anisotropy = Math.max(1, maxAnisotropy);
  tex.needsUpdate = true;
  return tex;
}

function createYellowBusBayTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#1E2229';
    ctx.fillRect(0, 0, 512, 1024);

    // Outer yellow commercial bay frame
    ctx.strokeStyle = '#F5B800';
    ctx.lineWidth = 18;
    ctx.strokeRect(16, 16, 480, 992);

    // Diagonal hatched yellow warning bars inside bay edges
    ctx.save();
    ctx.beginPath();
    ctx.rect(28, 28, 456, 968);
    ctx.clip();
    ctx.strokeStyle = 'rgba(245, 184, 0, 0.34)';
    ctx.lineWidth = 22;
    for (let y = -512; y < 1536; y += 68) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(512, y + 320);
      ctx.stroke();
    }
    ctx.restore();

    // Inner dark parking box so text stays crystal clear
    ctx.fillStyle = 'rgba(30, 34, 41, 0.78)';
    ctx.fillRect(88, 180, 336, 664);

    ctx.save();
    ctx.translate(256, 512);
    ctx.rotate(-Math.PI / 2);
    ctx.fillStyle = '#F5B800';
    ctx.font = '900 66px "Arial Black", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('CMS BUS STOP', 0, -24);
    ctx.fillStyle = '#F8FAFC';
    ctx.font = '800 30px sans-serif';
    ctx.fillText('COMMERCIAL LOADING BAY', 0, 34);
    ctx.restore();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.max(1, maxAnisotropy);
  tex.needsUpdate = true;
  return tex;
}

export function buildCmsTerminalMarinaHub(maxAnisotropy: number = 4): CmsTerminalHubBuildResult {
  const root = new THREE.Group();
  root.name = 'cms_terminal_marina_hub';

  const disposableTextures: THREE.Texture[] = [];
  const lampPositions: Array<{ x: number; y: number; z: number }> = [];
  const overpassWalkers: AnimatedOverpassWalker[] = [];
  const ferries: AnimatedFerry[] = [];

  // Shared materials with varied roughness for realistic contrast
  const concreteMat = new THREE.MeshStandardMaterial({ color: 0x9aa3ad, roughness: 0.84, metalness: 0.06 });
  const seaWallMat = new THREE.MeshStandardMaterial({ color: 0x6e7680, roughness: 0.9, metalness: 0.05 });
  const overpassRoofMat = new THREE.MeshStandardMaterial({ color: 0x1b4980, roughness: 0.36, metalness: 0.42 });
  const steelMat = new THREE.MeshStandardMaterial({ color: 0xdbe2ea, roughness: 0.28, metalness: 0.76 });
  const darkIronMat = new THREE.MeshStandardMaterial({ color: 0x1c2127, roughness: 0.45, metalness: 0.65 });
  const yellowAccentMat = new THREE.MeshStandardMaterial({ color: 0xf5b800, roughness: 0.38, metalness: 0.14 });
  const timberDeckMat = new THREE.MeshStandardMaterial({ color: 0x7c5334, roughness: 0.88, metalness: 0.04 });
  const asphaltWalkMat = new THREE.MeshStandardMaterial({ color: 0x2a313c, roughness: 0.88, metalness: 0.04 });
  const whitePaintMat = new THREE.MeshBasicMaterial({ color: 0xf8fafc, polygonOffset: true, polygonOffsetFactor: -1 });
  const catEyeRedMat = new THREE.MeshStandardMaterial({
    color: 0xfca5a5,
    emissive: 0xef4444,
    emissiveIntensity: 0.55,
    roughness: 0.25,
  });
  const canopyGlowMat = new THREE.MeshStandardMaterial({
    color: 0xfffbeb,
    emissive: 0xfde68a,
    emissiveIntensity: 0.4,
    roughness: 0.25,
  });

  // ---------------------------------------------------------------------------
  // 1. DEDICATED RED BRT EXPRESS LANE (West edge of Marina x = 121.3..125.5, z = 5745..5890)
  // ---------------------------------------------------------------------------
  const redBrtTex = createRedBrtLaneTexture(maxAnisotropy);
  disposableTextures.push(redBrtTex);
  const redBrtMat = new THREE.MeshStandardMaterial({
    map: redBrtTex,
    roughness: 0.68,
    metalness: 0.04,
    polygonOffset: true,
    polygonOffsetFactor: -1,
  });
  const brtStrip = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 145), redBrtMat);
  brtStrip.rotation.x = -Math.PI / 2;
  brtStrip.position.set(123.4, 0.042, 5817.5);
  root.add(brtStrip);

  // Raised reflective lane-divider kerbs/cats-eyes along x = 125.65 separating BRT from general traffic
  const dividerStudGeo = new THREE.BoxGeometry(0.24, 0.09, 0.72);
  const dividerCount = 34;
  const dividerStudInst = new THREE.InstancedMesh(dividerStudGeo, catEyeRedMat, dividerCount);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < dividerCount; i++) {
    dummy.position.set(125.65, 0.065, 5748 + i * 4.2);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    dividerStudInst.setMatrixAt(i, dummy.matrix);
  }
  dividerStudInst.instanceMatrix.needsUpdate = true;
  dividerStudInst.computeBoundingSphere();
  root.add(dividerStudInst);

  // ---------------------------------------------------------------------------
  // 2. CMS COMMERCIAL PULL-IN BAY & TERMINAL SHELTERS (East Marina x = 158.0..164.5)
  //    Flanks active stop shelter (z = 5819..5841) so player Danfo has an open loading pocket!
  // ---------------------------------------------------------------------------
  const yellowBayTex = createYellowBusBayTexture(maxAnisotropy);
  disposableTextures.push(yellowBayTex);
  const yellowBayMat = new THREE.MeshStandardMaterial({
    map: yellowBayTex,
    roughness: 0.74,
    metalness: 0.04,
    polygonOffset: true,
    polygonOffsetFactor: -1,
  });

  const bayNorth = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 28), yellowBayMat);
  bayNorth.rotation.x = -Math.PI / 2;
  bayNorth.position.set(161.2, 0.042, 5803.0);
  const baySouth = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 26), yellowBayMat);
  baySouth.rotation.x = -Math.PI / 2;
  baySouth.position.set(161.2, 0.042, 5856.0);
  root.add(bayNorth, baySouth);

  // Terminal platform canopies at North & South wings (kept x = 165.8..169.0, safely west of x=170 buildings)
  const shelterSignTex = createSignboardTexture(
    'CMS BUS TERMINAL • MARINA',
    'OBALENDE • 3RD MAINLAND BRIDGE • VI / LEKKI • EPE',
    '#1B4980'
  );
  disposableTextures.push(shelterSignTex);
  const shelterSignMat = new THREE.MeshStandardMaterial({ map: shelterSignTex, roughness: 0.32 });

  [5805, 5854].forEach((sz) => {
    const plat = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.24, 11.5), concreteMat);
    plat.position.set(167.2, 0.12, sz);
    root.add(plat);

    // Steel canopy pillars
    [-4.6, 4.6].forEach((dz) => {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 2.85, 8), darkIronMat);
      col.position.set(168.1, 1.54, sz + dz);
      root.add(col);
    });

    // Curved blue corrugated terminal roof
    const canopy = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.16, 12.0), overpassRoofMat);
    canopy.position.set(167.1, 2.98, sz);
    canopy.rotation.z = 0.08;
    const yellowTrim = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.24, 12.02), yellowAccentMat);
    yellowTrim.position.set(165.35, 2.84, sz);
    const underStrip = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.08, 9.5), canopyGlowMat);
    underStrip.position.set(167.1, 2.86, sz);
    const bench = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.48, 6.2), yellowAccentMat);
    bench.position.set(168.0, 0.48, sz);
    const fascia = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.72, 8.0), shelterSignMat);
    fascia.position.set(165.3, 3.32, sz);
    root.add(canopy, yellowTrim, underStrip, bench, fascia);
  });

  // ---------------------------------------------------------------------------
  // 3. CMS COVERED PEDESTRIAN OVERPASS & ZIGZAG STAIR RAMPS (z = 5796, spans x = 117.5..166.8)
  // ---------------------------------------------------------------------------
  const OVERPASS_Z = 5796;
  const DECK_Y = 7.65;
  const BRIDGE_SPAN = 49.6;
  const BRIDGE_CX = 142.15;

  const overpassGroup = new THREE.Group();
  overpassGroup.position.set(0, 0, OVERPASS_Z);

  // Main horizontal deck slab & non-slip walkway surface
  const deckSlab = new THREE.Mesh(new THREE.BoxGeometry(BRIDGE_SPAN, 0.56, 3.4), concreteMat);
  deckSlab.position.set(BRIDGE_CX, DECK_Y - 0.28, 0);
  const deckWalk = new THREE.Mesh(new THREE.BoxGeometry(BRIDGE_SPAN - 0.3, 0.06, 2.9), asphaltWalkMat);
  deckWalk.position.set(BRIDGE_CX, DECK_Y + 0.03, 0);
  overpassGroup.add(deckSlab, deckWalk);

  // Main support piers cleanly outside carriageway (x = 118.2 West & x = 166.1 East) + central median divider pier
  [118.2, 166.1].forEach((px) => {
    [-1.2, 1.2].forEach((pz) => {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.48, DECK_Y - 0.2, 10), concreteMat);
      col.position.set(px, (DECK_Y - 0.2) * 0.5, pz);
      const plinth = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.46, 1.15), yellowAccentMat);
      plinth.position.set(px, 0.23, pz);
      overpassGroup.add(col, plinth);
    });
  });

  // Steel guardrails, vertical truss posts & covered blue sheet metal roof
  const chordGeo = new THREE.BoxGeometry(BRIDGE_SPAN, 0.14, 0.12);
  const midRailGeo = new THREE.BoxGeometry(BRIDGE_SPAN, 0.1, 0.1);
  const postGeo = new THREE.BoxGeometry(0.11, 2.25, 0.11);
  [-1.58, 1.58].forEach((rz) => {
    const botChord = new THREE.Mesh(chordGeo, steelMat);
    botChord.position.set(BRIDGE_CX, DECK_Y + 0.06, rz);
    const midRail = new THREE.Mesh(midRailGeo, yellowAccentMat);
    midRail.position.set(BRIDGE_CX, DECK_Y + 1.05, rz);
    const topChord = new THREE.Mesh(chordGeo, steelMat);
    topChord.position.set(BRIDGE_CX, DECK_Y + 2.24, rz);
    overpassGroup.add(botChord, midRail, topChord);

    for (let sx = 118.2; sx <= 166.2; sx += 3.2) {
      const post = new THREE.Mesh(postGeo, darkIronMat);
      post.position.set(sx, DECK_Y + 1.15, rz);
      overpassGroup.add(post);
    }
  });

  // Blue corrugated pitched roof panels & under-canopy LED strips
  [-0.95, 0.95].forEach((rz) => {
    const roofPanel = new THREE.Mesh(new THREE.BoxGeometry(BRIDGE_SPAN + 0.8, 0.12, 2.15), overpassRoofMat);
    roofPanel.position.set(BRIDGE_CX, DECK_Y + 2.52, rz);
    roofPanel.rotation.x = rz < 0 ? 0.16 : -0.16;
    overpassGroup.add(roofPanel);
  });
  for (let lx = 123; lx <= 161; lx += 7.5) {
    const led = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.08, 0.24), canopyGlowMat);
    led.position.set(lx, DECK_Y + 2.34, 0);
    overpassGroup.add(led);
  }

  // Dual-faced Overpass Signboards facing oncoming & outbound drivers
  const bridgeSignTex = createSignboardTexture(
    'CMS BUS TERMINAL • PEDESTRIAN OVERPASS',
    'USE SKYBRIDGE • RED LANE STRICTLY FOR BRT (₦5,000 FINE)',
    '#1B4980'
  );
  disposableTextures.push(bridgeSignTex);
  const bridgeSignMat = new THREE.MeshStandardMaterial({ map: bridgeSignTex, roughness: 0.3 });
  [-1.72, 1.72].forEach((sz) => {
    const sb = new THREE.Mesh(new THREE.BoxGeometry(15.5, 1.45, 0.18), bridgeSignMat);
    sb.position.set(142.2, DECK_Y + 1.15, sz);
    if (sz < 0) sb.rotation.y = Math.PI;
    overpassGroup.add(sb);
  });

  // Dual Zigzag Staircase Ramps on West (x = 117.5) & East (x = 166.8) sidewalks
  // Upper flight descends North (-Z) to mid-landing at z = -9.6, y = 3.85; lower flight turns back South (+Z) to street apron!
  const buildZigzagStair = (baseX: number, sideDir: -1 | 1) => {
    const topLand = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.38, 3.2), concreteMat);
    topLand.position.set(baseX, DECK_Y - 0.19, 0);
    const midLand = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.38, 2.8), concreteMat);
    midLand.position.set(baseX + sideDir * 0.9, 3.82, -10.5);
    const midPier = new THREE.Mesh(new THREE.BoxGeometry(0.85, 3.82, 0.85), concreteMat);
    midPier.position.set(baseX + sideDir * 0.9, 1.91, -10.5);
    const footApron = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.16, 2.8), concreteMat);
    footApron.position.set(baseX + sideDir * 1.8, 0.08, -1.6);
    overpassGroup.add(topLand, midLand, midPier, footApron);

    // Upper flight: (z: -1.6 -> -9.1, y: 7.65 -> 3.85)
    const upperSteps = 10;
    for (let k = 0; k < upperSteps; k++) {
      const f = (k + 0.5) / upperSteps;
      const stepZ = -1.6 - f * 7.5;
      const stepY = DECK_Y - f * 3.8;
      const tread = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.2, 0.78), concreteMat);
      tread.position.set(baseX, stepY - 0.1, stepZ);
      overpassGroup.add(tread);
    }
    const upperPitch = Math.atan2(3.8, 7.5);
    [-0.95, 0.95].forEach((ox) => {
      const str = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.24, 8.6), steelMat);
      str.position.set(baseX + ox, 5.7, -5.35);
      str.rotation.x = upperPitch;
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 8.6), yellowAccentMat);
      rail.position.set(baseX + ox, 6.65, -5.35);
      rail.rotation.x = upperPitch;
      overpassGroup.add(str, rail);
    });

    // Lower return flight: (z: -9.1 -> -1.6, y: 3.85 -> 0.12) shifted outward by sideDir * 1.8m
    const lowerX = baseX + sideDir * 1.8;
    const lowerSteps = 10;
    for (let k = 0; k < lowerSteps; k++) {
      const f = (k + 0.5) / lowerSteps;
      const stepZ = -9.1 + f * 7.5;
      const stepY = 3.85 - f * 3.73;
      const tread = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.2, 0.78), concreteMat);
      tread.position.set(lowerX, stepY - 0.1, stepZ);
      overpassGroup.add(tread);
    }
    [-0.95, 0.95].forEach((ox) => {
      const str = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.24, 8.6), steelMat);
      str.position.set(lowerX + ox, 1.98, -5.35);
      str.rotation.x = -upperPitch;
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 8.6), yellowAccentMat);
      rail.position.set(lowerX + ox, 2.92, -5.35);
      rail.rotation.x = -upperPitch;
      overpassGroup.add(str, rail);
    });
  };
  buildZigzagStair(117.5, -1);
  buildZigzagStair(166.5, 1);

  // Animated Pedestrians walking across the overpass deck & stair landing
  const walkerPalette = [
    { top: 0xf59e0b, pants: 0x1e293b, skin: 0x4a2c18 },
    { top: 0x2563eb, pants: 0x0f172a, skin: 0x3e2723 },
    { top: 0xe11d48, pants: 0x334155, skin: 0x5c3a21 },
    { top: 0x10b981, pants: 0x1f2937, skin: 0x4a2c18 },
    { top: 0xf8fafc, pants: 0x1e3a8a, skin: 0x3e2723 },
  ];
  walkerPalette.forEach((wp, idx) => {
    const ped = buildStylizedHuman({
      topColor: wp.top,
      pantsColor: wp.pants,
      skinColor: wp.skin,
      shoeColor: 0x111827,
      scale: 0.95,
      lightweight: true,
    });
    ped.position.set(122 + idx * 8, DECK_Y + 0.06, idx % 2 === 0 ? -0.55 : 0.55);
    overpassGroup.add(ped);
    overpassWalkers.push({
      group: ped,
      phase: idx * 0.19,
      speed: 0.036 + (idx % 3) * 0.008,
      dir: idx % 2 === 0 ? 1 : -1,
    });
  });

  root.add(overpassGroup);

  // ---------------------------------------------------------------------------
  // 4. ROADSIDE HAWKERS WITH COLORFUL UMBRELLAS (#E63946, #2A9D8F, #F4A261)
  //    Selling Gala, Bottled Water & Plantain Chips along CMS Terminal sidewalk
  // ---------------------------------------------------------------------------
  const umbrellaColors = [0xe63946, 0x2a9d8f, 0xf4a261];
  const umbrellaMats = umbrellaColors.map(
    (c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.48, side: THREE.DoubleSide })
  );
  const galaBoxMat = new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.55 });
  const waterPackMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.2, metalness: 0.1 });
  const chipsJarMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.35 });

  const hawkerSpots = [
    { x: 166.9, z: 5811.5, colorIdx: 0, rotY: -Math.PI / 2, top: 0xe63946 },
    { x: 167.2, z: 5816.2, colorIdx: 1, rotY: -Math.PI / 2, top: 0x2a9d8f },
    { x: 167.0, z: 5844.8, colorIdx: 2, rotY: -Math.PI / 2, top: 0xf4a261 },
    { x: 167.3, z: 5849.2, colorIdx: 0, rotY: -Math.PI / 2, top: 0xf59e0b },
    { x: 118.4, z: 5786.5, colorIdx: 1, rotY: Math.PI / 2, top: 0x0ea5e9 },
  ];

  hawkerSpots.forEach((hs, idx) => {
    const hGroup = new THREE.Group();
    hGroup.position.set(hs.x, 0.04, hs.z);

    // Sidewalk display table / crate
    const crate = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.72, 1.35), timberDeckMat);
    crate.position.set(0, 0.36, 0);
    hGroup.add(crate);

    // Gala carton, bottled water & plantain chips display
    const galaPack = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.24, 0.44), galaBoxMat);
    galaPack.position.set(-0.18, 0.84, -0.32);
    const waterPack = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.28, 0.46), waterPackMat);
    waterPack.position.set(0.16, 0.86, 0.28);
    const chipsJar = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.16, 0.36, 10), chipsJarMat);
    chipsJar.position.set(-0.14, 0.90, 0.24);
    hGroup.add(galaPack, waterPack, chipsJar);

    // Colorful Street Umbrella
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.05, 2.55, 8), steelMat);
    pole.position.set(0.15, 1.28, 0);
    const canopy = new THREE.Mesh(new THREE.ConeGeometry(1.38, 0.62, 8), umbrellaMats[hs.colorIdx]);
    canopy.position.set(0.15, 2.58, 0);
    hGroup.add(pole, canopy);

    // Hawker NPC beside stall
    const hawkerNpc = buildStylizedHuman({
      topColor: hs.top,
      pantsColor: 0x1e293b,
      skinColor: idx % 2 === 0 ? 0x4a2c18 : 0x3e2723,
      waving: idx % 2 === 0,
      scale: 0.95,
      lightweight: true,
    });
    hawkerNpc.position.set(hs.x < 140 ? -0.65 : 0.65, 0, 0);
    hawkerNpc.rotation.y = hs.rotY;
    hGroup.add(hawkerNpc);

    root.add(hGroup);
  });

  // ---------------------------------------------------------------------------
  // 5. MARINA LAGOON WATERFRONT SEAWALL, WESTSIDE CMS FERRY JETTY & DISTANT APAPA VISTA
  // ---------------------------------------------------------------------------
  // West Seawall Promenade along Five Cowrie Creek (x = 115.6..120.0, z = 5720..5818)
  const westPromenade = new THREE.Mesh(new THREE.BoxGeometry(4.4, 2.4, 98), seaWallMat);
  westPromenade.position.set(117.8, -1.08, 5769);
  const westWalkTop = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.12, 98), concreteMat);
  westWalkTop.position.set(117.8, 0.14, 5769);
  root.add(westPromenade, westWalkTop);

  // Steel waterfront safety railing along seawall edge (x = 115.8)
  const railBeam = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 96), darkIronMat);
  railBeam.position.set(115.85, 1.12, 5769);
  const railMid = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 96), steelMat);
  railMid.position.set(115.85, 0.66, 5769);
  root.add(railBeam, railMid);

  const railPostGeo = new THREE.BoxGeometry(0.12, 1.08, 0.12);
  const postCount = 25;
  const seawallPosts = new THREE.InstancedMesh(railPostGeo, darkIronMat, postCount);
  for (let i = 0; i < postCount; i++) {
    dummy.position.set(115.85, 0.68, 5721 + i * 4.0);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    seawallPosts.setMatrixAt(i, dummy.matrix);
  }
  seawallPosts.instanceMatrix.needsUpdate = true;
  seawallPosts.computeBoundingSphere();
  root.add(seawallPosts);

  // Westside CMS Ferry Jetty Pier jutting out into Five Cowrie Creek / Lagos Lagoon (x = 102..116, z = 5764)
  const ferryPierDeck = new THREE.Mesh(new THREE.BoxGeometry(14.5, 0.34, 14.0), timberDeckMat);
  ferryPierDeck.position.set(108.5, 0.02, 5764);
  root.add(ferryPierDeck);

  [
    [102.5, 5758],
    [102.5, 5770],
    [108.5, 5758],
    [108.5, 5770],
  ].forEach(([px, pz]) => {
    const pile = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.45, 4.4, 8), seaWallMat);
    pile.position.set(px, -2.1, pz);
    root.add(pile);
  });

  // Ferry Waiting Shelter & Signboard
  const ferrySignTex = createSignboardTexture(
    'CMS FERRY JETTY • LAGOS WATERWAYS',
    'BOARDING: APAPA • MILE 2 • IKORODU • BADORE',
    '#0B2C4D'
  );
  disposableTextures.push(ferrySignTex);
  const ferryRoof = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.16, 9.6), overpassRoofMat);
  ferryRoof.position.set(110.2, 2.85, 5764);
  const ferrySign = new THREE.Mesh(
    new THREE.BoxGeometry(0.2, 1.05, 8.2),
    new THREE.MeshStandardMaterial({ map: ferrySignTex, roughness: 0.32 })
  );
  ferrySign.position.set(113.6, 3.15, 5764);
  ferrySign.rotation.y = Math.PI / 2;
  root.add(ferryRoof, ferrySign);
  [-4.2, 4.2].forEach((dz) => {
    const fp = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 2.8, 8), steelMat);
    fp.position.set(110.2, 1.45, 5764 + dz);
    root.add(fp);
  });

  // 2 Animated Commuter Ferry Boats floating on the Lagoon Water (y ~ -1.85)
  const hullBlueMat = new THREE.MeshStandardMaterial({ color: 0x0b2c4d, roughness: 0.42, metalness: 0.2 });
  const cabinWhiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.35 });
  const windowTintMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.12, metalness: 0.3 });

  [
    { x: 98.2, z: 5752, rotY: 0.08, phase: 0.2 },
    { x: 96.5, z: 5778, rotY: -0.14, phase: 1.9 },
  ].forEach((fb) => {
    const boat = new THREE.Group();
    const hull = new THREE.Mesh(new THREE.BoxGeometry(3.8, 1.25, 11.4), hullBlueMat);
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(3.86, 0.26, 11.42), yellowAccentMat);
    stripe.position.y = 0.22;
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(3.1, 1.35, 7.6), cabinWhiteMat);
    cabin.position.set(0, 1.28, -0.4);
    const winBand = new THREE.Mesh(new THREE.BoxGeometry(3.16, 0.54, 6.6), windowTintMat);
    winBand.position.set(0, 1.42, -0.35);
    const roof = new THREE.Mesh(new THREE.BoxGeometry(3.3, 0.14, 8.0), overpassRoofMat);
    roof.position.set(0, 2.02, -0.4);
    boat.add(hull, stripe, cabin, winBand, roof);
    boat.position.set(fb.x, -1.78, fb.z);
    boat.rotation.y = fb.rotY;
    root.add(boat);
    ferries.push({ group: boat, baseY: -1.78, phase: fb.phase });
  });

  // Distant West Apapa Port Cranes & Eko Bridge Ramp Silhouette across Five Cowrie Creek (x = 34..56, z = 5736..5796)
  const craneRedMat = new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.55, metalness: 0.35 });
  const containerTealMat = new THREE.MeshStandardMaterial({ color: 0x0f766e, roughness: 0.65 });
  const containerAmberMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.65 });

  const apapaQuay = new THREE.Mesh(new THREE.BoxGeometry(24, 3.4, 72), seaWallMat);
  apapaQuay.position.set(42, -1.6, 5766);
  root.add(apapaQuay);

  // Eko Bridge West Approach Silhouette
  const ekoRampSil = new THREE.Mesh(new THREE.BoxGeometry(28, 1.4, 14), concreteMat);
  ekoRampSil.position.set(42, 4.8, 5728);
  ekoRampSil.rotation.z = -0.11;
  root.add(ekoRampSil);

  // 2 Towering Apapa Ship-to-Shore Container Gantry Cranes
  [5750, 5782].forEach((cz, idx) => {
    const crane = new THREE.Group();
    crane.position.set(46, 0.1, cz);
    [-2.4, 2.4].forEach((dz) => {
      [-2.2, 2.2].forEach((dx) => {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(0.65, 22, 0.65), craneRedMat);
        leg.position.set(dx, 11, dz);
        crane.add(leg);
      });
    });
    const boom = new THREE.Mesh(new THREE.BoxGeometry(22, 1.2, 2.6), craneRedMat);
    boom.position.set(5.5, 19.5, 0);
    const mastTop = new THREE.Mesh(new THREE.BoxGeometry(1.4, 8.5, 1.8), craneRedMat);
    mastTop.position.set(-1.5, 25.5, 0);
    crane.add(boom, mastTop);
    root.add(crane);

    // Stacked shipping containers beside crane
    const cont = new THREE.Mesh(new THREE.BoxGeometry(3.0, 2.8, 7.2), idx === 0 ? containerTealMat : containerAmberMat);
    cont.position.set(37.5, 1.5, cz);
    root.add(cont);
  });

  // ---------------------------------------------------------------------------
  // 6. OVERHEAD HIGHWAY GANTRY SIGN FACING MARINA TRAFFIC (z = 5872, centerX = 143)
  // ---------------------------------------------------------------------------
  const gantrySignTex = createHighwayGantrySignTexture(
    'CMS / MARINA',
    'OBALENDE • THIRD MAINLAND BRIDGE',
    'VICTORIA ISLAND • LEKKI',
    'KEEP RIGHT • RED LANE STRICTLY FOR BRT (₦5,000 FINE)',
    'CMS BUS TERMINAL • WATERFRONT HUB'
  );
  disposableTextures.push(gantrySignTex);
  const gantrySignMat = new THREE.MeshStandardMaterial({ map: gantrySignTex, roughness: 0.34 });

  const gantryGroup = new THREE.Group();
  gantryGroup.position.set(143, 0, 5872);

  [-23.2, 23.2].forEach((gx) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.42, 9.6, 10), steelMat);
    leg.position.set(gx, 4.8, 0);
    const base = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.6, 1.3), yellowAccentMat);
    base.position.set(gx, 0.3, 0);
    gantryGroup.add(leg, base);
  });

  const crossbar = new THREE.Mesh(new THREE.BoxGeometry(47.2, 0.65, 0.65), steelMat);
  crossbar.position.set(0, 9.25, 0);
  gantryGroup.add(crossbar);

  const gantryBoard = new THREE.Mesh(new THREE.BoxGeometry(28.0, 3.1, 0.42), gantrySignMat);
  gantryBoard.position.set(0, 8.6, 0);
  gantryGroup.add(gantryBoard);
  root.add(gantryGroup);

  // Register terminal + overpass lamps for dynamic night lighting pool
  [
    { x: 142, y: 10.0, z: OVERPASS_Z },
    { x: 165, y: 4.0, z: 5805 },
    { x: 165, y: 4.0, z: 5854 },
    { x: 117, y: 4.5, z: 5764 },
  ].forEach((lp) => lampPositions.push(lp));

  const setNightMode = (isNight: boolean) => {
    canopyGlowMat.emissiveIntensity = isNight ? 2.4 : 0.35;
    catEyeRedMat.emissiveIntensity = isNight ? 2.0 : 0.45;
  };
  setNightMode(false);

  const update = (elapsedSec: number, isNight: boolean) => {
    // Animate pedestrians walking across the covered CMS overpass
    for (let i = 0; i < overpassWalkers.length; i++) {
      const w = overpassWalkers[i];
      const t = (w.phase + elapsedSec * w.speed) % 1;
      const spanFrac = w.dir === 1 ? t : 1 - t;
      w.group.position.x = 120.5 + spanFrac * 43.0;
      w.group.rotation.y = w.dir === 1 ? Math.PI / 2 : -Math.PI / 2;
      w.group.position.y = DECK_Y + 0.06 + Math.abs(Math.sin(elapsedSec * 7.5 + i)) * 0.05;
    }

    // Gentle Lagos Lagoon wave bobbing for moored ferries
    for (let i = 0; i < ferries.length; i++) {
      const f = ferries[i];
      f.group.position.y = f.baseY + Math.sin(elapsedSec * 1.45 + f.phase) * 0.11;
      f.group.rotation.z = Math.sin(elapsedSec * 1.1 + f.phase) * 0.025;
    }

    // Subtle night pulse on BRT divider studs
    if (isNight) {
      catEyeRedMat.emissiveIntensity = 1.65 + Math.sin(elapsedSec * 3.2) * 0.35;
    }
  };

  return {
    group: root,
    lampPositions,
    disposableTextures,
    setNightMode,
    update,
  };
}
