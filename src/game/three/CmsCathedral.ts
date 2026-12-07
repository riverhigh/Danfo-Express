import * as THREE from 'three';

export interface CmsCathedralBuildResult {
  group: THREE.Group;
  clockHands: {
    hourHands: THREE.Object3D[];
    minuteHands: THREE.Object3D[];
  };
  stainedGlassMat: THREE.MeshStandardMaterial;
  clerestoryGlowMat: THREE.MeshStandardMaterial;
  courtyardPoolMesh: THREE.InstancedMesh;
  lampPositions: Array<{ x: number; y: number; z: number }>;
  disposableTextures: THREE.Texture[];
  syncClocks: (worldMinutes?: number) => void;
  setNightMode: (isNight: boolean) => void;
}

function createTerracottaForecourtTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#B85C38';
    ctx.fillRect(0, 0, 512, 512);

    const tileW = 64;
    const tileH = 32;
    for (let row = 0; row < 512 / tileH; row++) {
      const offsetX = row % 2 === 0 ? 0 : tileW * 0.5;
      for (let col = -1; col < 512 / tileW + 1; col++) {
        const x = col * tileW + offsetX;
        const y = row * tileH;
        const hash = Math.abs(Math.sin(row * 19.3 + col * 47.7)) % 1;
        const shade = Math.round((hash - 0.5) * 18);
        const r = Math.min(255, Math.max(0, 184 + shade));
        const g = Math.min(255, Math.max(0, 92 + Math.round(shade * 0.6)));
        const b = Math.min(255, Math.max(0, 56 + Math.round(shade * 0.45)));
        ctx.fillStyle = `rgb(${r},${g},${b})`;
        ctx.fillRect(x + 2, y + 2, tileW - 4, tileH - 4);

        ctx.strokeStyle = 'rgba(72, 32, 18, 0.35)';
        ctx.lineWidth = 2;
        ctx.strokeRect(x + 1, y + 1, tileW - 2, tileH - 2);
      }
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(9, 14);
  tex.anisotropy = Math.max(1, maxAnisotropy);
  tex.needsUpdate = true;
  return tex;
}

function createClockDialTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const cx = 256;
    const cy = 256;

    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(cx, cy, 250, 0, Math.PI * 2);
    ctx.fill();

    // Outer recessed Gothic stone bezel ring
    ctx.strokeStyle = '#D7E0E8';
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.arc(cx, cy, 240, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = '#11161D';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(cx, cy, 224, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = '#64748B';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy, 178, 0, Math.PI * 2);
    ctx.stroke();

    // 60 minute ticks + 12 bold hour baton ticks
    for (let i = 0; i < 60; i++) {
      const ang = (i / 60) * Math.PI * 2;
      const isHour = i % 5 === 0;
      const rInner = isHour ? 186 : 206;
      const rOuter = 220;
      ctx.strokeStyle = '#11161D';
      ctx.lineWidth = isHour ? 9 : 3;
      ctx.beginPath();
      ctx.moveTo(cx + Math.sin(ang) * rInner, cy - Math.cos(ang) * rInner);
      ctx.lineTo(cx + Math.sin(ang) * rOuter, cy - Math.cos(ang) * rOuter);
      ctx.stroke();
    }

    // Subtle Gothic rosette center medallion
    ctx.fillStyle = '#11161D';
    ctx.beginPath();
    ctx.arc(cx, cy, 14, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.max(1, maxAnisotropy);
  tex.needsUpdate = true;
  return tex;
}

function createGothicStainedGlassTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#18222F';
    ctx.fillRect(0, 0, 256, 512);

    // Subtle jewel-toned stained glass lancet panes separated by crisp white lead mullions
    const panesX = 3;
    const panesY = 6;
    const pw = 256 / panesX;
    const ph = 512 / panesY;
    const colors = ['#1E3A5F', '#18222F', '#274060', '#332C4A', '#1F4959'];
    for (let py = 0; py < panesY; py++) {
      for (let px = 0; px < panesX; px++) {
        ctx.fillStyle = colors[(px + py * 2) % colors.length];
        ctx.fillRect(px * pw + 5, py * ph + 5, pw - 10, ph - 10);
      }
    }

    ctx.strokeStyle = '#E2E8F0';
    ctx.lineWidth = 6;
    for (let i = 1; i < panesX; i++) {
      ctx.beginPath();
      ctx.moveTo(i * pw, 0);
      ctx.lineTo(i * pw, 512);
      ctx.stroke();
    }
    for (let j = 1; j < panesY; j++) {
      ctx.beginPath();
      ctx.moveTo(0, j * ph);
      ctx.lineTo(256, j * ph);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.max(1, maxAnisotropy);
  tex.needsUpdate = true;
  return tex;
}

function createGothicPointedArchFrameGeo(
  outerW: number,
  outerH: number,
  archSpringY: number,
  thickness: number,
  depth: number
): THREE.ExtrudeGeometry {
  const halfOuter = outerW * 0.5;
  const halfInner = Math.max(0.15, halfOuter - thickness);
  const innerH = Math.max(archSpringY + 0.15, outerH - thickness * 1.15);

  const shape = new THREE.Shape();
  shape.moveTo(-halfOuter, 0);
  shape.lineTo(-halfOuter, archSpringY);
  shape.quadraticCurveTo(-halfOuter * 0.92, (archSpringY + outerH) * 0.68, 0, outerH);
  shape.quadraticCurveTo(halfOuter * 0.92, (archSpringY + outerH) * 0.68, halfOuter, archSpringY);
  shape.lineTo(halfOuter, 0);
  shape.closePath();

  const hole = new THREE.Path();
  hole.moveTo(-halfInner, 0);
  hole.lineTo(halfInner, 0);
  hole.lineTo(halfInner, archSpringY);
  hole.quadraticCurveTo(halfInner * 0.9, (archSpringY + innerH) * 0.68, 0, innerH);
  hole.quadraticCurveTo(-halfInner * 0.9, (archSpringY + innerH) * 0.68, -halfInner, archSpringY);
  hole.closePath();
  shape.holes.push(hole);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.06,
    bevelSize: 0.05,
    bevelSegments: 2,
    curveSegments: 10,
  });
  geo.center();
  return geo;
}

function createGothicPointedPanelGeo(
  width: number,
  height: number,
  archSpringY: number,
  depth: number
): THREE.ExtrudeGeometry {
  const hw = width * 0.5;
  const shape = new THREE.Shape();
  shape.moveTo(-hw, 0);
  shape.lineTo(hw, 0);
  shape.lineTo(hw, archSpringY);
  shape.quadraticCurveTo(hw * 0.9, (archSpringY + height) * 0.68, 0, height);
  shape.quadraticCurveTo(-hw * 0.9, (archSpringY + height) * 0.68, -hw, archSpringY);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: false,
    curveSegments: 10,
  });
  geo.center();
  return geo;
}

function createFlyingButtressArchGeo(): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.quadraticCurveTo(2.4, 2.3, 4.9, 3.6);
  shape.lineTo(4.9, 4.75);
  shape.quadraticCurveTo(2.3, 3.35, 0, 1.15);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.85,
    bevelEnabled: true,
    bevelThickness: 0.05,
    bevelSize: 0.04,
    bevelSegments: 1,
    curveSegments: 8,
  });
  geo.translate(0, 0, -0.425);
  return geo;
}

function createGablePrismGeo(width: number, height: number, length: number): THREE.ExtrudeGeometry {
  const hw = width * 0.5;
  const shape = new THREE.Shape();
  shape.moveTo(-hw, 0);
  shape.lineTo(hw, 0);
  shape.lineTo(0, height);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: length,
    bevelEnabled: false,
  });
  geo.translate(0, 0, -length * 0.5);
  return geo;
}

function createCourtyardPoolTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(64, 64, 4, 64, 64, 62);
    grad.addColorStop(0, 'rgba(255, 224, 150, 0.85)');
    grad.addColorStop(0.45, 'rgba(251, 191, 36, 0.35)');
    grad.addColorStop(1, 'rgba(251, 191, 36, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 128);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createLatinCrossMesh(mat: THREE.Material, scale: number = 1): THREE.Group {
  const cross = new THREE.Group();
  const vBar = new THREE.Mesh(new THREE.BoxGeometry(0.24 * scale, 2.1 * scale, 0.22 * scale), mat);
  vBar.position.y = 1.05 * scale;
  const hBar = new THREE.Mesh(new THREE.BoxGeometry(1.25 * scale, 0.24 * scale, 0.22 * scale), mat);
  hBar.position.y = 1.48 * scale;
  cross.add(vBar, hBar);
  return cross;
}

/**
 * Builds the iconic Cathedral Church of Christ (CMS), Marina Lagos Island
 * at world center (193, 0, 5895) — bordering CMS Marina Road (x = 166)
 * immediately beside the CMS / Marina Cathedral Bus Stop (z = 5830).
 */
export function buildCmsCathedralMarina(maxAnisotropy: number = 4): CmsCathedralBuildResult {
  const root = new THREE.Group();
  root.position.set(193.0, 0, 5895.0);

  const disposableTextures: THREE.Texture[] = [];
  const terracottaTex = createTerracottaForecourtTexture(maxAnisotropy);
  const clockDialTex = createClockDialTexture(maxAnisotropy);
  const stainedGlassTex = createGothicStainedGlassTexture(maxAnisotropy);
  const poolTex = createCourtyardPoolTexture();
  disposableTextures.push(terracottaTex, clockDialTex, stainedGlassTex, poolTex);

  // Authentic JSON Palette & Varied PBR Roughness / Metalness
  const primaryWallMat = new THREE.MeshStandardMaterial({
    color: 0x4a6174,
    roughness: 0.84,
    metalness: 0.04,
  });
  const shadeWallMat = new THREE.MeshStandardMaterial({
    color: 0x3b4f60,
    roughness: 0.88,
    metalness: 0.04,
  });
  const whiteTrimMat = new THREE.MeshStandardMaterial({
    color: 0xf2f5f8,
    roughness: 0.42,
    metalness: 0.08,
  });
  const slateRoofMat = new THREE.MeshStandardMaterial({
    color: 0x1e242b,
    roughness: 0.62,
    metalness: 0.14,
  });
  const terracottaMat = new THREE.MeshStandardMaterial({
    map: terracottaTex,
    roughness: 0.82,
    metalness: 0.03,
  });
  const embankmentStoneMat = new THREE.MeshStandardMaterial({
    color: 0x26323e,
    roughness: 0.92,
    metalness: 0.05,
  });
  const ironFenceMat = new THREE.MeshStandardMaterial({
    color: 0x1c2127,
    roughness: 0.36,
    metalness: 0.78,
  });
  const woodDoorMat = new THREE.MeshStandardMaterial({
    color: 0x2f1c12,
    roughness: 0.72,
    metalness: 0.06,
  });
  const clockDialMat = new THREE.MeshStandardMaterial({
    map: clockDialTex,
    color: 0xffffff,
    emissive: 0xfff8eb,
    emissiveMap: clockDialTex,
    emissiveIntensity: 0.25,
    roughness: 0.34,
    metalness: 0.05,
  });
  const clockHandsMat = new THREE.MeshStandardMaterial({
    color: 0x11161d,
    roughness: 0.32,
    metalness: 0.65,
  });
  const stainedGlassMat = new THREE.MeshStandardMaterial({
    map: stainedGlassTex,
    color: 0xffffff,
    emissive: 0xf59e0b,
    emissiveMap: stainedGlassTex,
    emissiveIntensity: 0.16,
    roughness: 0.14,
    metalness: 0.25,
  });
  const clerestoryGlowMat = new THREE.MeshStandardMaterial({
    color: 0x18222f,
    emissive: 0xfbbf24,
    emissiveIntensity: 0.22,
    roughness: 0.18,
    metalness: 0.18,
  });
  const palmTrunkMat = new THREE.MeshStandardMaterial({
    color: 0x6b5139,
    roughness: 0.92,
    metalness: 0.02,
  });
  const palmFoliageMat = new THREE.MeshStandardMaterial({
    color: 0x2e5a36,
    roughness: 0.76,
    metalness: 0.04,
  });
  const lanternBulbMat = new THREE.MeshStandardMaterial({
    color: 0xfffbeb,
    emissive: 0xfde68a,
    emissiveIntensity: 0.35,
    roughness: 0.2,
  });

  // =========================================================================
  // 1. RECLAIMED MARINA TERRACE EMBANKMENT & TERRACOTTA FORECOURT (#B85C38)
  // =========================================================================
  // Solid waterfront foundation bridging Marina seawall (x = 166 -> local -27) deep into lagoon bed
  const foundationSlab = new THREE.Mesh(
    new THREE.BoxGeometry(56.0, 3.28, 102.0),
    embankmentStoneMat
  );
  foundationSlab.position.set(1.0, -1.58, -4.0);
  root.add(foundationSlab);

  // Raised Street Curb / Sidewalk Strip facing Marina Road (local x = -27.0..-24.4)
  const marinaSidewalk = new THREE.Mesh(
    new THREE.BoxGeometry(4.6, 0.22, 100.0),
    new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.86 })
  );
  marinaSidewalk.position.set(-24.8, 0.04, -4.0);
  root.add(marinaSidewalk);

  // Terracotta Courtyard Forecourt wrapping North Plaza + West Marina Entrance
  const forecourtMain = new THREE.Mesh(
    new THREE.BoxGeometry(46.0, 0.24, 92.0),
    terracottaMat
  );
  forecourtMain.position.set(-0.2, 0.12, -3.5);
  forecourtMain.receiveShadow = true;
  root.add(forecourtMain);

  // Raised Terracotta Plinth under Cathedral & Entrance Steps
  const plinthDeck = new THREE.Mesh(
    new THREE.BoxGeometry(34.5, 0.22, 62.0),
    terracottaMat
  );
  plinthDeck.position.set(2.0, 0.33, 2.0);
  plinthDeck.receiveShadow = true;
  root.add(plinthDeck);

  // Entry stone steps along North (-Z) and West (-X) forecourt approaches
  const northSteps = new THREE.Mesh(new THREE.BoxGeometry(18.0, 0.14, 2.4), whiteTrimMat);
  northSteps.position.set(-9.0, 0.27, -28.4);
  const westSteps = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.14, 14.0), whiteTrimMat);
  westSteps.position.set(-16.2, 0.27, -20.5);
  root.add(northSteps, westSteps);

  // =========================================================================
  // 2. MAIN NAVE, CRUCIFORM TRANSEPT & CLERESTORY (54m L x 28m W x 22m H)
  // =========================================================================
  const bodyCenterX = 2.0; // world x = 195.0 (nave spans 181..209 -> aisle wings 179..211)
  const bodyCenterZ = 2.0; // world z = 5897.0 (54m long -> local -25..+29)
  const baseElevation = 0.44;

  // Lower Aisle Basilica Hall (28m W x 54m L x 9.6m tall)
  const lowerNave = new THREE.Mesh(
    new THREE.BoxGeometry(26.6, 9.6, 54.0),
    primaryWallMat
  );
  lowerNave.position.set(bodyCenterX, baseElevation + 4.8, bodyCenterZ);
  lowerNave.castShadow = true;
  lowerNave.receiveShadow = true;
  root.add(lowerNave);

  // Lower Aisle Lean-To Side Roofs (Dark Charcoal Slate #1E242B)
  [-1, 1].forEach((sideSign) => {
    const aisleRoof = new THREE.Mesh(
      new THREE.BoxGeometry(6.6, 0.45, 54.4),
      slateRoofMat
    );
    aisleRoof.position.set(bodyCenterX + sideSign * 10.2, baseElevation + 10.35, bodyCenterZ);
    aisleRoof.rotation.z = -sideSign * 0.24;
    root.add(aisleRoof);
  });

  // Upper Clerestory Nave Volume (15.4m W x 50.0m L, reaching eave height 16.8m)
  const clerestoryBody = new THREE.Mesh(
    new THREE.BoxGeometry(15.4, 7.2, 50.0),
    primaryWallMat
  );
  clerestoryBody.position.set(bodyCenterX, baseElevation + 13.2, bodyCenterZ);
  clerestoryBody.castShadow = true;
  root.add(clerestoryBody);

  // Crisp White Horizontal Stringcourses separating lower aisles & upper clerestory
  const stringCourseLower = new THREE.Mesh(new THREE.BoxGeometry(27.0, 0.34, 54.4), whiteTrimMat);
  stringCourseLower.position.set(bodyCenterX, baseElevation + 9.65, bodyCenterZ);
  const stringCourseUpper = new THREE.Mesh(new THREE.BoxGeometry(15.9, 0.36, 50.4), whiteTrimMat);
  stringCourseUpper.position.set(bodyCenterX, baseElevation + 16.7, bodyCenterZ);
  root.add(stringCourseLower, stringCourseUpper);

  // Steep Pitched Dark Charcoal Gable Roof over Main Nave (peaking at ~22m)
  const naveGableRoofGeo = createGablePrismGeo(16.0, 5.2, 50.8);
  const naveGableRoof = new THREE.Mesh(naveGableRoofGeo, slateRoofMat);
  naveGableRoof.position.set(bodyCenterX, baseElevation + 16.8, bodyCenterZ);
  naveGableRoof.castShadow = true;
  root.add(naveGableRoof);

  // White Roof Ridge Cresting Trim along Nave Peak
  const ridgeTrim = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.38, 51.0), whiteTrimMat);
  ridgeTrim.position.set(bodyCenterX, baseElevation + 22.05, bodyCenterZ);
  root.add(ridgeTrim);

  // Cruciform Transept Crossing Wings (East-West arms protruding to 29.5m width near South/Chancel side)
  const transeptZ = bodyCenterZ + 11.5;
  const transeptLower = new THREE.Mesh(new THREE.BoxGeometry(30.4, 16.4, 13.6), primaryWallMat);
  transeptLower.position.set(bodyCenterX, baseElevation + 8.2, transeptZ);
  transeptLower.castShadow = true;
  root.add(transeptLower);

  const transeptGableGeo = createGablePrismGeo(14.0, 4.9, 30.8);
  const transeptRoof = new THREE.Mesh(transeptGableGeo, slateRoofMat);
  transeptRoof.rotation.y = Math.PI * 0.5;
  transeptRoof.position.set(bodyCenterX, baseElevation + 16.4, transeptZ);
  root.add(transeptRoof);

  // White Transept Gable Coping & Latin Crosses at North/South & West/East Transept Apexes
  const westTranseptFacadeGable = new THREE.Mesh(createGablePrismGeo(13.8, 4.8, 0.5), primaryWallMat);
  westTranseptFacadeGable.rotation.y = Math.PI * 0.5;
  westTranseptFacadeGable.position.set(bodyCenterX - 15.1, baseElevation + 16.4, transeptZ);
  const westTranseptTrim = new THREE.Mesh(createGablePrismGeo(14.4, 5.15, 0.3), whiteTrimMat);
  westTranseptTrim.rotation.y = Math.PI * 0.5;
  westTranseptTrim.position.set(bodyCenterX - 15.22, baseElevation + 16.35, transeptZ);
  root.add(westTranseptTrim, westTranseptFacadeGable);

  const transeptCrossW = createLatinCrossMesh(whiteTrimMat, 1.05);
  transeptCrossW.rotation.y = Math.PI * 0.5;
  transeptCrossW.position.set(bodyCenterX - 15.2, baseElevation + 21.4, transeptZ);
  const southEndCross = createLatinCrossMesh(whiteTrimMat, 1.15);
  southEndCross.position.set(bodyCenterX, baseElevation + 21.8, bodyCenterZ + 25.3);
  const northEndCross = createLatinCrossMesh(whiteTrimMat, 1.0);
  northEndCross.position.set(bodyCenterX, baseElevation + 21.8, bodyCenterZ - 25.3);
  root.add(transeptCrossW, southEndCross, northEndCross);

  // =========================================================================
  // 3. CENTRAL CROSSING LANTERN TOWER (Height: 26m)
  // =========================================================================
  const crossingTower = new THREE.Mesh(new THREE.BoxGeometry(11.6, 8.6, 11.6), primaryWallMat);
  crossingTower.position.set(bodyCenterX, baseElevation + 20.6, transeptZ);
  const crossingTrimBand = new THREE.Mesh(new THREE.BoxGeometry(12.2, 0.48, 12.2), whiteTrimMat);
  crossingTrimBand.position.set(bodyCenterX, baseElevation + 24.8, transeptZ);
  const crossingPyramidalCap = new THREE.Mesh(new THREE.ConeGeometry(8.2, 2.4, 4), slateRoofMat);
  crossingPyramidalCap.rotation.y = Math.PI * 0.25;
  crossingPyramidalCap.position.set(bodyCenterX, baseElevation + 26.0, transeptZ);
  root.add(crossingTower, crossingTrimBand, crossingPyramidalCap);

  // 4 Corner Pinnacles on Crossing Tower
  [
    [-5.6, -5.6],
    [5.6, -5.6],
    [-5.6, 5.6],
    [5.6, 5.6],
  ].forEach(([cx, cz]) => {
    const tCol = new THREE.Mesh(new THREE.BoxGeometry(1.05, 9.6, 1.05), whiteTrimMat);
    tCol.position.set(bodyCenterX + cx, baseElevation + 21.2, transeptZ + cz);
    const tSpire = new THREE.Mesh(new THREE.ConeGeometry(0.75, 2.1, 4), whiteTrimMat);
    tSpire.rotation.y = Math.PI * 0.25;
    tSpire.position.set(bodyCenterX + cx, baseElevation + 27.0, transeptZ + cz);
    root.add(tCol, tSpire);
  });

  // =========================================================================
  // 4. 5-TIER SQUARE CLOCK TOWER (9.5m x 9.5m, 38m Height + Lightning Rod)
  // Positioned at front-west corner facing Marina Road & CMS Bus Stop
  // =========================================================================
  const towerX = -10.8; // world x = 182.2 (flush against front-west nave corner)
  const towerZ = -21.8; // world z = 5873.2 (facing Marina Road & CMS Bus Stop North)
  const towerGroup = new THREE.Group();
  towerGroup.position.set(towerX, baseElevation, towerZ);
  root.add(towerGroup);

  const towerTierSpecs = [
    { y0: 0.0, h: 8.5, w: 9.6 },
    { y0: 8.5, h: 7.2, w: 9.35 },
    { y0: 15.7, h: 7.2, w: 9.15 },
    { y0: 22.9, h: 8.4, w: 8.95 }, // Clock stage
    { y0: 31.3, h: 6.3, w: 8.8 }, // Belfry & parapet stage (top at 37.6 + 0.44 plinth = 38.0m)
  ];

  towerTierSpecs.forEach((tier, idx) => {
    const block = new THREE.Mesh(
      new THREE.BoxGeometry(tier.w, tier.h, tier.w),
      primaryWallMat
    );
    block.position.y = tier.y0 + tier.h * 0.5;
    block.castShadow = true;
    block.receiveShadow = true;
    towerGroup.add(block);

    // Crisp White Horizontal Cornice Band capping every tier
    const cornice = new THREE.Mesh(
      new THREE.BoxGeometry(tier.w + 0.62, 0.42, tier.w + 0.62),
      whiteTrimMat
    );
    cornice.position.y = tier.y0 + tier.h;
    towerGroup.add(cornice);

    // Corner Stepped Buttress Pilasters on every tier
    const cOff = tier.w * 0.5 - 0.12;
    [
      [-cOff, -cOff],
      [cOff, -cOff],
      [-cOff, cOff],
      [cOff, cOff],
    ].forEach(([px, pz]) => {
      const pilaster = new THREE.Mesh(
        new THREE.BoxGeometry(1.1, tier.h + 0.06, 1.1),
        idx % 2 === 0 ? primaryWallMat : shadeWallMat
      );
      pilaster.position.set(px, tier.y0 + tier.h * 0.5, pz);
      const pilasterTrim = new THREE.Mesh(
        new THREE.BoxGeometry(0.32, tier.h, 1.24),
        whiteTrimMat
      );
      pilasterTrim.position.set(px, tier.y0 + tier.h * 0.5, pz);
      towerGroup.add(pilaster, pilasterTrim);
    });
  });

  // Tier 1: Large Recessed Pointed Gothic Entrance Archways (North facing Forecourt & West facing Marina Road)
  const mainPortalFrameGeo = createGothicPointedArchFrameGeo(4.8, 6.2, 3.2, 0.72, 0.45);
  const mainPortalDoorGeo = createGothicPointedPanelGeo(3.4, 5.2, 2.8, 0.3);

  // North main entrance & West Marina entrance
  [
    { x: 0, z: -4.82, rotY: 0 },
    { x: -4.82, z: 0, rotY: -Math.PI * 0.5 },
  ].forEach((portal) => {
    const pFrame = new THREE.Mesh(mainPortalFrameGeo, whiteTrimMat);
    pFrame.position.set(portal.x, 3.1, portal.z);
    pFrame.rotation.y = portal.rotY;
    const pDoor = new THREE.Mesh(mainPortalDoorGeo, woodDoorMat);
    pDoor.position.set(portal.x * 0.96, 2.6, portal.z * 0.96);
    pDoor.rotation.y = portal.rotY;
    towerGroup.add(pFrame, pDoor);
  });

  // Side Gabled Entrance Porches flanking tower (matching Photo 2 & Photo 3 porches)
  const porchGroupW = new THREE.Group();
  porchGroupW.position.set(towerX - 5.2, baseElevation, towerZ + 8.0);
  const porchBody = new THREE.Mesh(new THREE.BoxGeometry(3.4, 4.4, 4.4), primaryWallMat);
  porchBody.position.y = 2.2;
  const porchGable = new THREE.Mesh(createGablePrismGeo(4.6, 2.2, 3.6), slateRoofMat);
  porchGable.rotation.y = Math.PI * 0.5;
  porchGable.position.y = 4.4;
  const porchArch = new THREE.Mesh(createGothicPointedArchFrameGeo(2.8, 3.8, 2.0, 0.42, 0.35), whiteTrimMat);
  porchArch.rotation.y = Math.PI * 0.5;
  porchArch.position.set(-1.72, 1.9, 0);
  const porchDoor = new THREE.Mesh(createGothicPointedPanelGeo(2.0, 3.2, 1.8, 0.25), woodDoorMat);
  porchDoor.rotation.y = Math.PI * 0.5;
  porchDoor.position.set(-1.62, 1.6, 0);
  const porchCross = createLatinCrossMesh(whiteTrimMat, 0.45);
  porchCross.rotation.y = Math.PI * 0.5;
  porchCross.position.set(-1.7, 6.6, 0);
  porchGroupW.add(porchBody, porchGable, porchArch, porchDoor, porchCross);
  root.add(porchGroupW);

  // North Gabled Porch right alongside the Tower
  const porchGroupN = new THREE.Group();
  porchGroupN.position.set(towerX + 8.0, baseElevation, towerZ - 3.6);
  const porchNBody = new THREE.Mesh(new THREE.BoxGeometry(4.4, 4.4, 3.4), primaryWallMat);
  porchNBody.position.y = 2.2;
  const porchNGable = new THREE.Mesh(createGablePrismGeo(4.6, 2.2, 3.6), slateRoofMat);
  porchNGable.position.y = 4.4;
  const porchNArch = new THREE.Mesh(createGothicPointedArchFrameGeo(2.8, 3.8, 2.0, 0.42, 0.35), whiteTrimMat);
  porchNArch.position.set(0, 1.9, -1.72);
  const porchNDoor = new THREE.Mesh(createGothicPointedPanelGeo(2.0, 3.2, 1.8, 0.25), woodDoorMat);
  porchNDoor.position.set(0, 1.6, -1.62);
  const porchNCross = createLatinCrossMesh(whiteTrimMat, 0.45);
  porchNCross.position.set(0, 6.6, -1.7);
  porchGroupN.add(porchNBody, porchNGable, porchNArch, porchNDoor, porchNCross);
  root.add(porchGroupN);

  // Tiers 2, 3 & 5: Instanced Twin Lancet & Triple Belfry Arched Windows on all 4 tower faces
  const lancetFrameGeo = createGothicPointedArchFrameGeo(1.75, 4.4, 2.7, 0.24, 0.22);
  const lancetGlassGeo = createGothicPointedPanelGeo(1.32, 3.9, 2.5, 0.14);

  const towerLancetTransforms: Array<{ pos: THREE.Vector3; rotY: number; scaleY: number }> = [];
  const towerDirections = [
    { nx: 0, nz: -1, tx: 1, tz: 0, rotY: 0 },
    { nx: 0, nz: 1, tx: 1, tz: 0, rotY: Math.PI },
    { nx: -1, nz: 0, tx: 0, tz: 1, rotY: -Math.PI * 0.5 },
    { nx: 1, nz: 0, tx: 0, tz: 1, rotY: Math.PI * 0.5 },
  ];

  // Tiers 2 & 3 twin lancets + Tier 1 upper side lancet
  [
    { yCenter: 12.1, halfW: 4.68, offsets: [-1.55, 1.55], scaleY: 1.0 },
    { yCenter: 19.3, halfW: 4.58, offsets: [-1.55, 1.55], scaleY: 1.0 },
    { yCenter: 34.1, halfW: 4.42, offsets: [-2.1, 0, 2.1], scaleY: 0.72 }, // Tier 5 triple belfry openings
  ].forEach((stage) => {
    towerDirections.forEach((dir) => {
      stage.offsets.forEach((off) => {
        towerLancetTransforms.push({
          pos: new THREE.Vector3(
            dir.nx * stage.halfW + dir.tx * off,
            stage.yCenter,
            dir.nz * stage.halfW + dir.tz * off
          ),
          rotY: dir.rotY,
          scaleY: stage.scaleY,
        });
      });
    });
  });

  const towerFrameInst = new THREE.InstancedMesh(lancetFrameGeo, whiteTrimMat, towerLancetTransforms.length);
  const towerGlassInst = new THREE.InstancedMesh(lancetGlassGeo, stainedGlassMat, towerLancetTransforms.length);
  const dummy = new THREE.Object3D();
  towerLancetTransforms.forEach((t, idx) => {
    dummy.position.copy(t.pos);
    dummy.rotation.set(0, t.rotY, 0);
    dummy.scale.set(1, t.scaleY, 1);
    dummy.updateMatrix();
    towerFrameInst.setMatrixAt(idx, dummy.matrix);
    towerGlassInst.setMatrixAt(idx, dummy.matrix);
  });
  towerFrameInst.instanceMatrix.needsUpdate = true;
  towerGlassInst.instanceMatrix.needsUpdate = true;
  towerFrameInst.computeBoundingSphere();
  towerGlassInst.computeBoundingSphere();
  towerGroup.add(towerFrameInst, towerGlassInst);

  // Tier 4 (Clock Stage, y = 27.1): 4 Large Circular White Clock Faces + Live Rotating Hour/Minute Hands
  const clockDialGeo = new THREE.CircleGeometry(2.15, 32);
  const clockRimGeo = new THREE.TorusGeometry(2.22, 0.16, 10, 32);
  const hourHands: THREE.Object3D[] = [];
  const minuteHands: THREE.Object3D[] = [];

  // Hand meshes pivoted at bottom-center inside Pivot Groups so rotation.z rotates cleanly clockwise (-angle)
  const hourHandGeo = new THREE.BoxGeometry(0.18, 1.25, 0.08);
  hourHandGeo.translate(0, 0.52, 0);
  const minuteHandGeo = new THREE.BoxGeometry(0.12, 1.75, 0.08);
  minuteHandGeo.translate(0, 0.78, 0);
  const centerPinGeo = new THREE.CylinderGeometry(0.15, 0.15, 0.14, 12);
  centerPinGeo.rotateX(Math.PI * 0.5);

  const clockY = 27.15;
  const clockHalf = 4.54;
  [
    { x: 0, z: -clockHalf, rotY: Math.PI }, // North (faces outward -Z toward CMS Bus Stop)
    { x: 0, z: clockHalf, rotY: 0 }, // South
    { x: -clockHalf, z: 0, rotY: -Math.PI * 0.5 }, // West (faces outward -X toward Marina Road)
    { x: clockHalf, z: 0, rotY: Math.PI * 0.5 }, // East
  ].forEach((face) => {
    const faceGroup = new THREE.Group();
    faceGroup.position.set(face.x, clockY, face.z);
    faceGroup.rotation.y = face.rotY;

    const dial = new THREE.Mesh(clockDialGeo, clockDialMat);
    const rim = new THREE.Mesh(clockRimGeo, whiteTrimMat);
    const pin = new THREE.Mesh(centerPinGeo, clockHandsMat);
    pin.position.z = 0.06;

    const hPivot = new THREE.Group();
    hPivot.position.z = 0.07;
    hPivot.add(new THREE.Mesh(hourHandGeo, clockHandsMat));

    const mPivot = new THREE.Group();
    mPivot.position.z = 0.11;
    mPivot.add(new THREE.Mesh(minuteHandGeo, clockHandsMat));

    hourHands.push(hPivot);
    minuteHands.push(mPivot);

    faceGroup.add(dial, rim, pin, hPivot, mPivot);
    towerGroup.add(faceGroup);
  });

  // Tier 5 Crown: Crenellated Parapet Merlons + 4 Corner Pinnacle Spires + Pyramidal Slate Cap + Lightning Rod
  const towerCapRoof = new THREE.Mesh(new THREE.ConeGeometry(6.3, 2.2, 4), slateRoofMat);
  towerCapRoof.rotation.y = Math.PI * 0.25;
  towerCapRoof.position.y = 38.7;
  towerGroup.add(towerCapRoof);

  const lightningRod = new THREE.Mesh(
    new THREE.CylinderGeometry(0.03, 0.09, 4.2, 6),
    ironFenceMat
  );
  lightningRod.position.y = 40.9;
  towerGroup.add(lightningRod);

  // 4 Corner Pinnacles at top of Clock Tower
  [
    [-4.35, -4.35],
    [4.35, -4.35],
    [-4.35, 4.35],
    [4.35, 4.35],
  ].forEach(([cx, cz]) => {
    const turret = new THREE.Mesh(new THREE.BoxGeometry(1.15, 2.1, 1.15), whiteTrimMat);
    turret.position.set(cx, 38.5, cz);
    const spire = new THREE.Mesh(new THREE.ConeGeometry(0.75, 2.4, 4), whiteTrimMat);
    spire.rotation.y = Math.PI * 0.25;
    spire.position.set(cx, 40.75, cz);
    towerGroup.add(turret, spire);
  });

  // =========================================================================
  // 5. MODULAR INSTANCED FLYING BUTTRESSES (10 Total: 5 West + 5 East)
  // =========================================================================
  const buttressZs = [-12.5, -5.0, 2.5, 10.0, 17.5];
  const buttressArchGeo = createFlyingButtressArchGeo();
  const pierMainGeo = new THREE.BoxGeometry(2.35, 12.2, 2.35);
  const pierGableGeo = createGablePrismGeo(2.55, 1.9, 2.55);
  const pierSpireGeo = new THREE.ConeGeometry(0.85, 2.6, 4);

  const pierCount = buttressZs.length * 2;
  const pierInst = new THREE.InstancedMesh(pierMainGeo, primaryWallMat, pierCount);
  const pierGableInst = new THREE.InstancedMesh(pierGableGeo, whiteTrimMat, pierCount);
  const pierSpireInst = new THREE.InstancedMesh(pierSpireGeo, whiteTrimMat, pierCount);
  const flyingArchInst = new THREE.InstancedMesh(buttressArchGeo, primaryWallMat, pierCount);

  let bIdx = 0;
  buttressZs.forEach((bz) => {
    [-1, 1].forEach((sideSign) => {
      const pierX = bodyCenterX + sideSign * 13.6;

      dummy.position.set(pierX, baseElevation + 6.1, bz);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      pierInst.setMatrixAt(bIdx, dummy.matrix);

      dummy.position.set(pierX, baseElevation + 12.2, bz);
      dummy.rotation.set(0, sideSign < 0 ? 0 : Math.PI, 0);
      dummy.updateMatrix();
      pierGableInst.setMatrixAt(bIdx, dummy.matrix);

      dummy.position.set(pierX, baseElevation + 14.3, bz);
      dummy.rotation.set(0, Math.PI * 0.25, 0);
      dummy.updateMatrix();
      pierSpireInst.setMatrixAt(bIdx, dummy.matrix);

      // Sloped Flying Buttress Arch connecting Outer Pier (12.8) inward to Clerestory Wall (7.8)
      dummy.position.set(bodyCenterX + sideSign * 12.8, baseElevation + 10.4, bz);
      dummy.rotation.set(0, sideSign < 0 ? 0 : Math.PI, 0);
      dummy.updateMatrix();
      flyingArchInst.setMatrixAt(bIdx, dummy.matrix);

      bIdx++;
    });
  });
  [pierInst, pierGableInst, pierSpireInst, flyingArchInst].forEach((inst) => {
    inst.instanceMatrix.needsUpdate = true;
    inst.computeBoundingSphere();
    root.add(inst);
  });

  // =========================================================================
  // 6. INSTANCED GOTHIC AISLE WINDOWS, ROSE/OCULUS WINDOWS & CLERESTORY ARCHES
  // =========================================================================
  const aisleBayZs = [-16.2, -8.8, -1.2, 6.2, 13.8, 21.2];
  const aisleFrameGeo = createGothicPointedArchFrameGeo(2.8, 6.4, 4.1, 0.34, 0.28);
  const aisleGlassGeo = createGothicPointedPanelGeo(2.15, 5.7, 3.85, 0.16);
  const oculusRimGeo = new THREE.TorusGeometry(0.95, 0.18, 8, 20);
  const oculusGlassGeo = new THREE.CircleGeometry(0.88, 20);

  const aisleCount = aisleBayZs.length * 2;
  const aisleWinFrameInst = new THREE.InstancedMesh(aisleFrameGeo, whiteTrimMat, aisleCount);
  const aisleWinGlassInst = new THREE.InstancedMesh(aisleGlassGeo, stainedGlassMat, aisleCount);
  const oculusRimInst = new THREE.InstancedMesh(oculusRimGeo, whiteTrimMat, aisleCount);
  const oculusGlassInst = new THREE.InstancedMesh(oculusGlassGeo, clerestoryGlowMat, aisleCount);

  let aIdx = 0;
  aisleBayZs.forEach((az) => {
    [-1, 1].forEach((sideSign) => {
      const wallX = bodyCenterX + sideSign * 13.38;
      const rotY = sideSign < 0 ? -Math.PI * 0.5 : Math.PI * 0.5;

      dummy.position.set(wallX, baseElevation + 4.1, az);
      dummy.rotation.set(0, rotY, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      aisleWinFrameInst.setMatrixAt(aIdx, dummy.matrix);
      aisleWinGlassInst.setMatrixAt(aIdx, dummy.matrix);

      // Circular Rose / Oculus Window centered above each aisle lancet pair
      dummy.position.set(wallX + sideSign * 0.08, baseElevation + 8.15, az);
      dummy.rotation.set(0, rotY, 0);
      dummy.updateMatrix();
      oculusRimInst.setMatrixAt(aIdx, dummy.matrix);
      oculusGlassInst.setMatrixAt(aIdx, dummy.matrix);
      aIdx++;
    });
  });

  // Upper Clerestory Gothic Windows with Warm Sanctuary Glow (between buttresses)
  const clereFrameGeo = createGothicPointedArchFrameGeo(2.2, 3.8, 2.3, 0.25, 0.22);
  const clereGlassGeo = createGothicPointedPanelGeo(1.72, 3.3, 2.1, 0.14);
  const clereFrameInst = new THREE.InstancedMesh(clereFrameGeo, whiteTrimMat, aisleCount);
  const clereGlassInst = new THREE.InstancedMesh(clereGlassGeo, clerestoryGlowMat, aisleCount);
  let cIdx = 0;
  aisleBayZs.forEach((az) => {
    [-1, 1].forEach((sideSign) => {
      const cWallX = bodyCenterX + sideSign * 7.78;
      const rotY = sideSign < 0 ? -Math.PI * 0.5 : Math.PI * 0.5;
      dummy.position.set(cWallX, baseElevation + 14.1, az);
      dummy.rotation.set(0, rotY, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      clereFrameInst.setMatrixAt(cIdx, dummy.matrix);
      clereGlassInst.setMatrixAt(cIdx, dummy.matrix);
      cIdx++;
    });
  });

  [
    aisleWinFrameInst,
    aisleWinGlassInst,
    oculusRimInst,
    oculusGlassInst,
    clereFrameInst,
    clereGlassInst,
  ].forEach((inst) => {
    inst.instanceMatrix.needsUpdate = true;
    inst.computeBoundingSphere();
    root.add(inst);
  });

  // =========================================================================
  // 7. INSTANCED WHITE CRENELLATED PARAPET MERLONS (Nave + Tower Crown)
  // =========================================================================
  const merlonGeo = new THREE.BoxGeometry(0.45, 0.65, 0.72);
  const merlonPositions: Array<{ x: number; y: number; z: number; rotY: number }> = [];
  // Nave Eaves Parapets (East & West Clerestory + Lower Aisle Eaves)
  for (let mz = bodyCenterZ - 24; mz <= bodyCenterZ + 24; mz += 1.65) {
    merlonPositions.push({ x: bodyCenterX - 7.75, y: baseElevation + 17.15, z: mz, rotY: 0 });
    merlonPositions.push({ x: bodyCenterX + 7.75, y: baseElevation + 17.15, z: mz, rotY: 0 });
  }
  // Clock Tower Crown Parapet Merlons (all 4 faces)
  for (let mt = -3.2; mt <= 3.2; mt += 1.28) {
    merlonPositions.push({ x: towerX + mt, y: baseElevation + 37.9, z: towerZ - 4.35, rotY: Math.PI * 0.5 });
    merlonPositions.push({ x: towerX + mt, y: baseElevation + 37.9, z: towerZ + 4.35, rotY: Math.PI * 0.5 });
    merlonPositions.push({ x: towerX - 4.35, y: baseElevation + 37.9, z: towerZ + mt, rotY: 0 });
    merlonPositions.push({ x: towerX + 4.35, y: baseElevation + 37.9, z: towerZ + mt, rotY: 0 });
  }
  const merlonInst = new THREE.InstancedMesh(merlonGeo, whiteTrimMat, merlonPositions.length);
  merlonPositions.forEach((m, idx) => {
    dummy.position.set(m.x, m.y, m.z);
    dummy.rotation.set(0, m.rotY, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    merlonInst.setMatrixAt(idx, dummy.matrix);
  });
  merlonInst.instanceMatrix.needsUpdate = true;
  merlonInst.computeBoundingSphere();
  root.add(merlonInst);

  // =========================================================================
  // 8. PERIMETER SLATE-BLUE PILLARS, BLACK WROUGHT-IRON FENCE & PALMS (#2E5A36)
  // =========================================================================
  // Perimeter fence along Marina Street Frontage (local x = -22.8, skipping open gate gaps!)
  const fencePillars: Array<{ x: number; z: number }> = [];
  const picketRows: Array<{ x: number; z: number; rotY: number }> = [];

  for (let fz = -46; fz <= 40; fz += 4.5) {
    const isMarinaGate = fz >= -24 && fz <= -16; // Open pedestrian gate directly facing Tower West entrance
    fencePillars.push({ x: -22.8, z: fz });
    if (!isMarinaGate && fz + 4.5 <= 40) {
      for (let pz = fz + 0.45; pz < fz + 4.3; pz += 0.36) {
        picketRows.push({ x: -22.8, z: pz, rotY: 0 });
      }
    }
  }
  // North Boundary Fence returning East along CMS Bus Stop Walkway (local z = -47)
  for (let fx = -22.8; fx <= 20.0; fx += 4.5) {
    const isNorthGate = fx >= -15 && fx <= -5; // Open forecourt steps gateway
    fencePillars.push({ x: fx, z: -47.0 });
    if (!isNorthGate && fx + 4.5 <= 20.0) {
      for (let px = fx + 0.45; px < fx + 4.3; px += 0.36) {
        picketRows.push({ x: px, z: -47.0, rotY: Math.PI * 0.5 });
      }
    }
  }

  const fencePlinthWest = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.72, 21.5), primaryWallMat);
  fencePlinthWest.position.set(-22.8, 0.48, -35.2);
  const fencePlinthWestS = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.72, 56.5), primaryWallMat);
  fencePlinthWestS.position.set(-22.8, 0.48, 12.0);
  root.add(fencePlinthWest, fencePlinthWestS);

  const pillarGeo = new THREE.BoxGeometry(0.95, 2.4, 0.95);
  const pillarCapGeo = new THREE.BoxGeometry(1.12, 0.24, 1.12);
  const pillarInst = new THREE.InstancedMesh(pillarGeo, primaryWallMat, fencePillars.length);
  const pillarCapInst = new THREE.InstancedMesh(pillarCapGeo, whiteTrimMat, fencePillars.length);
  fencePillars.forEach((fp, idx) => {
    dummy.position.set(fp.x, 1.32, fp.z);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    pillarInst.setMatrixAt(idx, dummy.matrix);

    dummy.position.set(fp.x, 2.58, fp.z);
    dummy.updateMatrix();
    pillarCapInst.setMatrixAt(idx, dummy.matrix);
  });
  pillarInst.instanceMatrix.needsUpdate = true;
  pillarCapInst.instanceMatrix.needsUpdate = true;
  pillarInst.computeBoundingSphere();
  pillarCapInst.computeBoundingSphere();
  root.add(pillarInst, pillarCapInst);

  const picketGeo = new THREE.BoxGeometry(0.06, 1.75, 0.06);
  const picketInst = new THREE.InstancedMesh(picketGeo, ironFenceMat, picketRows.length);
  picketRows.forEach((pk, idx) => {
    dummy.position.set(pk.x, 1.65, pk.z);
    dummy.rotation.set(0, pk.rotY, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    picketInst.setMatrixAt(idx, dummy.matrix);
  });
  picketInst.instanceMatrix.needsUpdate = true;
  picketInst.computeBoundingSphere();
  root.add(picketInst);

  // Royal Palm Trees & Trimmed Shrubs planted along Marina Street Edge (#2E5A36)
  const palmSpots = [
    { x: -24.2, z: -43.0, s: 1.05 },
    { x: -24.2, z: -31.0, s: 0.92 },
    { x: -24.2, z: -12.0, s: 1.1 },
    { x: -24.2, z: 0.0, s: 0.98 },
    { x: -24.2, z: 12.0, s: 1.06 },
    { x: -24.2, z: 24.0, s: 0.95 },
    { x: -19.5, z: -44.5, s: 0.9 },
    { x: 1.5, z: -44.5, s: 1.0 },
  ];
  const trunkGeo = new THREE.CylinderGeometry(0.22, 0.34, 6.2, 8);
  const frondCrownGeo = new THREE.ConeGeometry(2.6, 2.4, 8);
  const frondUpperGeo = new THREE.ConeGeometry(1.9, 2.1, 8);
  const palmTrunkInst = new THREE.InstancedMesh(trunkGeo, palmTrunkMat, palmSpots.length);
  const palmLowerCrownInst = new THREE.InstancedMesh(frondCrownGeo, palmFoliageMat, palmSpots.length);
  const palmUpperCrownInst = new THREE.InstancedMesh(frondUpperGeo, palmFoliageMat, palmSpots.length);
  const palmTint = new THREE.Color();

  palmSpots.forEach((ps, idx) => {
    dummy.position.set(ps.x, 3.1 * ps.s, ps.z);
    dummy.rotation.set(0, idx * 0.7, 0);
    dummy.scale.set(ps.s, ps.s, ps.s);
    dummy.updateMatrix();
    palmTrunkInst.setMatrixAt(idx, dummy.matrix);

    dummy.position.set(ps.x, 6.3 * ps.s, ps.z);
    dummy.updateMatrix();
    palmLowerCrownInst.setMatrixAt(idx, dummy.matrix);

    dummy.position.set(ps.x, 7.2 * ps.s, ps.z);
    dummy.rotation.set(0, idx * 0.7 + 0.4, 0);
    dummy.updateMatrix();
    palmUpperCrownInst.setMatrixAt(idx, dummy.matrix);

    palmTint.setHex(idx % 2 === 0 ? 0x2e5a36 : 0x35693f);
    palmLowerCrownInst.setColorAt(idx, palmTint);
    palmUpperCrownInst.setColorAt(idx, palmTint);
  });
  [palmTrunkInst, palmLowerCrownInst, palmUpperCrownInst].forEach((inst) => {
    inst.instanceMatrix.needsUpdate = true;
    if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
    inst.computeBoundingSphere();
    root.add(inst);
  });

  // Trimmed Hedge Planters inside Forecourt
  const hedgeGeo = new THREE.BoxGeometry(1.4, 0.95, 5.2);
  const hedgeCoords = [
    { x: -20.8, z: -29.5 },
    { x: -20.8, z: -11.5 },
    { x: -20.8, z: 2.0 },
    { x: -20.8, z: 16.0 },
  ];
  const hedgeInst = new THREE.InstancedMesh(hedgeGeo, palmFoliageMat, hedgeCoords.length);
  hedgeCoords.forEach((hc, idx) => {
    dummy.position.set(hc.x, 0.72, hc.z);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    hedgeInst.setMatrixAt(idx, dummy.matrix);
  });
  hedgeInst.instanceMatrix.needsUpdate = true;
  hedgeInst.computeBoundingSphere();
  root.add(hedgeInst);

  // =========================================================================
  // 9. FORECOURT HERITAGE BOLLARD LANTERNS & NIGHT ARCHITECTURAL POOLS
  // =========================================================================
  const lanternCoords = [
    { x: -21.5, z: -24.5 },
    { x: -21.5, z: -15.5 },
    { x: -16.0, z: -38.5 },
    { x: -5.0, z: -38.5 },
    { x: -18.5, z: 5.0 },
  ];
  const bollardPostGeo = new THREE.CylinderGeometry(0.11, 0.14, 2.9, 8);
  const bollardBulbGeo = new THREE.SphereGeometry(0.24, 10, 8);
  const poolGeo = new THREE.PlaneGeometry(11.5, 11.5);
  const poolMat = new THREE.MeshBasicMaterial({
    map: poolTex,
    transparent: true,
    opacity: 0.72,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -1,
  });

  const postInst = new THREE.InstancedMesh(bollardPostGeo, ironFenceMat, lanternCoords.length);
  const bulbInst = new THREE.InstancedMesh(bollardBulbGeo, lanternBulbMat, lanternCoords.length);
  const courtyardPoolMesh = new THREE.InstancedMesh(poolGeo, poolMat, lanternCoords.length);
  const lampPositions: Array<{ x: number; y: number; z: number }> = [];

  lanternCoords.forEach((lc, idx) => {
    dummy.position.set(lc.x, 1.68, lc.z);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    postInst.setMatrixAt(idx, dummy.matrix);

    dummy.position.set(lc.x, 3.22, lc.z);
    dummy.updateMatrix();
    bulbInst.setMatrixAt(idx, dummy.matrix);

    dummy.position.set(lc.x, 0.27, lc.z); // strictly >= 0.02 above terracotta 0.24 deck
    dummy.rotation.set(-Math.PI * 0.5, 0, 0);
    dummy.updateMatrix();
    courtyardPoolMesh.setMatrixAt(idx, dummy.matrix);

    lampPositions.push({
      x: root.position.x + lc.x,
      y: 3.4,
      z: root.position.z + lc.z,
    });
  });
  [postInst, bulbInst, courtyardPoolMesh].forEach((inst) => {
    inst.instanceMatrix.needsUpdate = true;
    inst.computeBoundingSphere();
    root.add(inst);
  });

  // Live Clock Hand Synchronization & Night Glow Helpers
  const syncClocks = (worldMinutes?: number) => {
    const minsRaw =
      typeof worldMinutes === 'number' && Number.isFinite(worldMinutes)
        ? ((worldMinutes % 1440) + 1440) % 1440
        : 600; // Default 10:00 AM
    const hours12 = (minsRaw / 60) % 12;
    const mins60 = minsRaw % 60;
    const hourAngle = -(hours12 / 12) * Math.PI * 2;
    const minuteAngle = -(mins60 / 60) * Math.PI * 2;
    for (let i = 0; i < hourHands.length; i++) {
      hourHands[i].rotation.z = hourAngle;
    }
    for (let i = 0; i < minuteHands.length; i++) {
      minuteHands[i].rotation.z = minuteAngle;
    }
  };

  const setNightMode = (isNight: boolean) => {
    courtyardPoolMesh.visible = isNight;
    lanternBulbMat.emissiveIntensity = isNight ? 4.8 : 0.3;
    stainedGlassMat.emissiveIntensity = isNight ? 1.15 : 0.16;
    clerestoryGlowMat.emissiveIntensity = isNight ? 2.1 : 0.22;
    clockDialMat.emissiveIntensity = isNight ? 1.45 : 0.25;
  };

  syncClocks(600);
  setNightMode(false);

  return {
    group: root,
    clockHands: { hourHands, minuteHands },
    stainedGlassMat,
    clerestoryGlowMat,
    courtyardPoolMesh,
    lampPositions,
    disposableTextures,
    syncClocks,
    setNightMode,
  };
}
