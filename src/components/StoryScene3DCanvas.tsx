import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { GraphicsQualityPreset } from '../types/game';
import { GRAPHICS_QUALITY_PRESETS } from '../game/config';
import { getStoredGraphicsQuality } from '../game/graphicsSettings';

export type StorySceneBeat =
  | 'FLASHBACK'
  | 'COURTROOM'
  | 'TIMESKIP_GATES'
  | 'KEKE_PICKUP'
  | 'SAFEHOUSE_ARRIVAL';

interface StoryScene3DCanvasProps {
  beat: StorySceneBeat;
  gatesOpen?: boolean;
  className?: string;
  graphicsQuality?: GraphicsQualityPreset;
}

function createLabelTexture(
  text: string,
  bgColor: string,
  textColor: string,
  borderColor?: string,
  subText?: string
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    if (borderColor) {
      ctx.strokeStyle = borderColor;
      ctx.lineWidth = 8;
      ctx.strokeRect(6, 6, canvas.width - 12, canvas.height - 12);
    }
    ctx.fillStyle = textColor;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = subText ? '900 34px system-ui, sans-serif' : '900 42px system-ui, sans-serif';
    ctx.fillText(text, canvas.width / 2, subText ? 46 : 64);
    if (subText) {
      ctx.font = '700 22px system-ui, sans-serif';
      ctx.fillStyle = '#fde68a';
      ctx.fillText(subText, canvas.width / 2, 92);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createCoatOfArmsTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#2c1810';
    ctx.fillRect(0, 0, 256, 256);
    // Gold outer ring
    ctx.strokeStyle = '#d97706';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.arc(128, 128, 108, 0, Math.PI * 2);
    ctx.stroke();
    // Green & white flag bands inside shield
    ctx.fillStyle = '#15803d';
    ctx.fillRect(72, 74, 36, 98);
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(108, 74, 40, 98);
    ctx.fillStyle = '#15803d';
    ctx.fillRect(148, 74, 36, 98);
    // Black shield border
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 5;
    ctx.strokeRect(72, 74, 112, 98);
    // Banner text
    ctx.fillStyle = '#fef3c7';
    ctx.font = '900 18px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('HIGH COURT', 128, 206);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function buildHumanFigure(options: {
  shirtColor: number;
  trouserColor: number;
  skinColor?: number;
  hasCap?: boolean;
  capColor?: number;
  hasWig?: boolean;
  isRobe?: boolean;
}): { root: THREE.Group; rightArmPivot: THREE.Group; leftArmPivot: THREE.Group } {
  const root = new THREE.Group();
  const skinMat = new THREE.MeshStandardMaterial({
    color: options.skinColor ?? 0x5c3a21,
    roughness: 0.72,
    metalness: 0.05,
  });
  const shirtMat = new THREE.MeshStandardMaterial({
    color: options.shirtColor,
    roughness: 0.8,
    metalness: 0.05,
  });
  const trouserMat = new THREE.MeshStandardMaterial({
    color: options.trouserColor,
    roughness: 0.85,
    metalness: 0.04,
  });
  const shoeMat = new THREE.MeshStandardMaterial({
    color: 0x111827,
    roughness: 0.55,
    metalness: 0.15,
  });

  // Legs (bottom-center at y=0)
  const legGeo = new THREE.CylinderGeometry(0.08, 0.07, 0.78, 10);
  const leftLeg = new THREE.Mesh(legGeo, trouserMat);
  leftLeg.position.set(-0.11, 0.42, 0);
  leftLeg.castShadow = true;
  root.add(leftLeg);

  const rightLeg = new THREE.Mesh(legGeo, trouserMat);
  rightLeg.position.set(0.11, 0.42, 0);
  rightLeg.castShadow = true;
  root.add(rightLeg);

  // Shoes
  const shoeGeo = new THREE.BoxGeometry(0.14, 0.08, 0.24);
  const leftShoe = new THREE.Mesh(shoeGeo, shoeMat);
  leftShoe.position.set(-0.11, 0.04, 0.04);
  root.add(leftShoe);
  const rightShoe = new THREE.Mesh(shoeGeo, shoeMat);
  rightShoe.position.set(0.11, 0.04, 0.04);
  root.add(rightShoe);

  // Torso
  const torsoGeo = options.isRobe
    ? new THREE.CylinderGeometry(0.22, 0.34, 0.88, 12)
    : new THREE.BoxGeometry(0.42, 0.62, 0.24);
  const torso = new THREE.Mesh(torsoGeo, shirtMat);
  torso.position.set(0, options.isRobe ? 0.96 : 1.1, 0);
  torso.castShadow = true;
  root.add(torso);

  if (options.isRobe) {
    // Red judicial sash
    const sashMat = new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.6 });
    const sash = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.72, 0.48), sashMat);
    sash.position.set(-0.08, 1.02, 0.02);
    sash.rotation.z = 0.2;
    root.add(sash);
  }

  // Head
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 14), skinMat);
  head.position.set(0, 1.56, 0);
  head.castShadow = true;
  root.add(head);

  if (options.hasWig) {
    const wigMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.9 });
    const wigTop = new THREE.Mesh(new THREE.SphereGeometry(0.175, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.62), wigMat);
    wigTop.position.set(0, 1.58, -0.01);
    root.add(wigTop);
    const curlGeo = new THREE.CylinderGeometry(0.055, 0.06, 0.26, 8);
    const curlL = new THREE.Mesh(curlGeo, wigMat);
    curlL.position.set(-0.16, 1.5, -0.02);
    root.add(curlL);
    const curlR = new THREE.Mesh(curlGeo, wigMat);
    curlR.position.set(0.16, 1.5, -0.02);
    root.add(curlR);
  } else if (options.hasCap) {
    const capMat = new THREE.MeshStandardMaterial({ color: options.capColor ?? 0x1e293b, roughness: 0.65 });
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.168, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.5), capMat);
    cap.position.set(0, 1.59, 0);
    root.add(cap);
  }

  // Arms
  const armGeo = new THREE.CylinderGeometry(0.058, 0.05, 0.54, 10);
  const leftArmPivot = new THREE.Group();
  leftArmPivot.position.set(-0.26, 1.36, 0);
  const leftArm = new THREE.Mesh(armGeo, shirtMat);
  leftArm.position.set(0, -0.24, 0);
  leftArmPivot.add(leftArm);
  const leftHand = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 8), skinMat);
  leftHand.position.set(0, -0.52, 0);
  leftArmPivot.add(leftHand);
  root.add(leftArmPivot);

  const rightArmPivot = new THREE.Group();
  rightArmPivot.position.set(0.26, 1.36, 0);
  const rightArm = new THREE.Mesh(armGeo, shirtMat);
  rightArm.position.set(0, -0.24, 0);
  rightArmPivot.add(rightArm);
  const rightHand = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 8), skinMat);
  rightHand.position.set(0, -0.52, 0);
  rightArmPivot.add(rightHand);
  root.add(rightArmPivot);

  return { root, rightArmPivot, leftArmPivot };
}

function buildKekeNapepRig(): { group: THREE.Group; bodyGroup: THREE.Group; wheels: THREE.Group[] } {
  const group = new THREE.Group();
  const bodyGroup = new THREE.Group();
  group.add(bodyGroup);

  const yellowPaint = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.34, metalness: 0.25 });
  const darkSteel = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.45, metalness: 0.7 });
  const vinylTarp = new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.78, metalness: 0.05 });
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.88, metalness: 0.05 });
  const rimMat = new THREE.MeshStandardMaterial({ color: 0xd4d4d8, roughness: 0.3, metalness: 0.82 });
  const seatMat = new THREE.MeshStandardMaterial({ color: 0x27272a, roughness: 0.72, metalness: 0.08 });
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0xbae6fd,
    roughness: 0.12,
    metalness: 0.1,
    transparent: true,
    opacity: 0.55,
  });
  const lampMat = new THREE.MeshStandardMaterial({
    color: 0xfef08a,
    emissive: 0xfde047,
    emissiveIntensity: 1.4,
    roughness: 0.2,
  });

  // Floor chassis pan
  const floorPan = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.14, 2.58), darkSteel);
  floorPan.position.set(0, 0.34, 0);
  floorPan.castShadow = true;
  bodyGroup.add(floorPan);

  // Front curved yellow apron nose
  const frontNose = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.86, 0.68), yellowPaint);
  frontNose.position.set(0, 0.76, 1.02);
  frontNose.castShadow = true;
  bodyGroup.add(frontNose);

  const frontFender = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.28, 14, 1, false, 0, Math.PI), yellowPaint);
  frontFender.rotation.z = Math.PI / 2;
  frontFender.rotation.y = Math.PI / 2;
  frontFender.position.set(0, 0.34, 1.18);
  bodyGroup.add(frontFender);

  // Windscreen + dark frame
  const windshield = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.56, 0.06), glassMat);
  windshield.position.set(0, 1.42, 0.92);
  windshield.rotation.x = -0.22;
  bodyGroup.add(windshield);

  // Headlamp + chrome bezel
  const headlamp = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.08, 16), lampMat);
  headlamp.rotation.x = Math.PI / 2;
  headlamp.position.set(0, 0.84, 1.38);
  bodyGroup.add(headlamp);

  // Side lower body panels + passenger rear tub
  const rearTub = new THREE.Mesh(new THREE.BoxGeometry(1.44, 0.72, 1.32), yellowPaint);
  rearTub.position.set(0, 0.74, -0.62);
  rearTub.castShadow = true;
  bodyGroup.add(rearTub);

  // Green & white Lagos stripe accent
  const stripeMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.45 });
  const stripe = new THREE.Mesh(new THREE.BoxGeometry(1.47, 0.1, 1.28), stripeMat);
  stripe.position.set(0, 0.62, -0.62);
  bodyGroup.add(stripe);

  // Passenger bench cushion & backrest
  const rearSeat = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.16, 0.54), seatMat);
  rearSeat.position.set(0, 0.78, -0.82);
  bodyGroup.add(rearSeat);
  const rearBack = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.44, 0.14), seatMat);
  rearBack.position.set(0, 1.05, -1.06);
  bodyGroup.add(rearBack);

  // Driver saddle & handlebar
  const riderSeat = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.14, 0.42), seatMat);
  riderSeat.position.set(0, 0.82, 0.25);
  bodyGroup.add(riderSeat);
  const handlebar = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.76, 10), darkSteel);
  handlebar.rotation.z = Math.PI / 2;
  handlebar.position.set(0, 1.12, 0.78);
  bodyGroup.add(handlebar);

  // Canopy pillars & yellow vinyl roof
  const pillarGeo = new THREE.CylinderGeometry(0.032, 0.032, 1.15, 8);
  const pillarPositions: [number, number, number][] = [
    [-0.56, 1.38, 0.78],
    [0.56, 1.38, 0.78],
    [-0.66, 1.38, -0.15],
    [0.66, 1.38, -0.15],
    [-0.66, 1.38, -1.2],
    [0.66, 1.38, -1.2],
  ];
  for (const [px, py, pz] of pillarPositions) {
    const pillar = new THREE.Mesh(pillarGeo, darkSteel);
    pillar.position.set(px, py, pz);
    bodyGroup.add(pillar);
  }

  const roof = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.12, 2.25), vinylTarp);
  roof.position.set(0, 1.94, -0.2);
  roof.castShadow = true;
  bodyGroup.add(roof);

  // Roof plate banner
  const plateTex = createLabelTexture('KEKE MARUWA', '#14532d', '#facc15', '#facc15');
  const plate = new THREE.Mesh(
    new THREE.PlaneGeometry(0.9, 0.22),
    new THREE.MeshStandardMaterial({ map: plateTex, roughness: 0.4 })
  );
  plate.position.set(0, 1.88, 0.94);
  bodyGroup.add(plate);

  // 3 Wheels (1 Front center, 2 Rear) sitting flush at Y = 0
  const wheels: THREE.Group[] = [];
  const wheelCoords: [number, number, number][] = [
    [0, 0.28, 1.14],
    [-0.72, 0.28, -0.78],
    [0.72, 0.28, -0.78],
  ];
  const tireGeo = new THREE.CylinderGeometry(0.28, 0.28, 0.16, 20);
  const rimGeo = new THREE.CylinderGeometry(0.16, 0.16, 0.17, 14);
  for (const [wx, wy, wz] of wheelCoords) {
    const wGrp = new THREE.Group();
    wGrp.position.set(wx, wy, wz);
    const tire = new THREE.Mesh(tireGeo, tireMat);
    tire.rotation.z = Math.PI / 2;
    tire.castShadow = true;
    wGrp.add(tire);
    const rim = new THREE.Mesh(rimGeo, rimMat);
    rim.rotation.z = Math.PI / 2;
    wGrp.add(rim);
    group.add(wGrp);
    wheels.push(wGrp);
  }

  return { group, bodyGroup, wheels };
}

export const StoryScene3DCanvas: React.FC<StoryScene3DCanvasProps> = ({
  beat,
  gatesOpen = false,
  className = '',
  graphicsQuality,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const gatesOpenRef = useRef<boolean>(gatesOpen);
  const [webglUnavailable, setWebglUnavailable] = useState(false);

  useEffect(() => {
    gatesOpenRef.current = gatesOpen;
  }, [gatesOpen]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const isMobile =
      typeof navigator !== 'undefined' &&
      (/Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent) ||
        (/Macintosh/i.test(navigator.userAgent) && navigator.maxTouchPoints > 1));

    const resolvedQuality = graphicsQuality || getStoredGraphicsQuality();
    const qPreset = GRAPHICS_QUALITY_PRESETS[resolvedQuality] || GRAPHICS_QUALITY_PRESETS.MEDIUM_30FPS;
    const width = Math.max(container.clientWidth, 320);
    const height = Math.max(container.clientHeight, 220);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isMobile && resolvedQuality !== 'LOW_24FPS',
        powerPreference: isMobile ? 'default' : 'high-performance',
      });
    } catch {
      try {
        renderer = new THREE.WebGLRenderer({
          antialias: false,
          powerPreference: 'default',
        });
      } catch {
        setWebglUnavailable(true);
        return;
      }
    }
    const gl = renderer.getContext();
    if (!gl) {
      try {
        renderer.dispose();
      } catch {}
      setWebglUnavailable(true);
      return;
    }
    setWebglUnavailable(false);
    const isSoftwareGl = (() => {
      try {
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
        const gpu = String(gl.getParameter(param) || '');
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();
    let isContextLost = false;
    renderer.setClearColor(0x09090b, 1);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.setPixelRatio(
      isSoftwareGl
        ? 1
        : Math.min(window.devicePixelRatio || 1, isMobile ? Math.min(1, qPreset.maxPixelRatio) : qPreset.maxPixelRatio)
    );
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl && !isMobile && qPreset.shadowsEnabled;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.backgroundColor = '#09090b';
    const onContextLost = (ev: Event) => {
      ev.preventDefault();
      isContextLost = true;
    };
    const onContextRestored = () => {
      isContextLost = false;
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    let envTarget: THREE.WebGLRenderTarget | null = null;
    if (!isMobile && !isSoftwareGl && (resolvedQuality === 'HIGH_45FPS' || resolvedQuality === 'ULTRA_60FPS')) {
      try {
        const pmremGenerator = new THREE.PMREMGenerator(renderer);
        const envRoom = new RoomEnvironment();
        envTarget = pmremGenerator.fromScene(envRoom, 0.04);
        scene.environment = envTarget.texture;
        envRoom.dispose();
        pmremGenerator.dispose();
      } catch {}
    }

    const camera = new THREE.PerspectiveCamera(46, width / height, 0.1, 140);

    // Beat-specific scene construction & dynamic animation callbacks
    let onFrame: (elapsed: number, dt: number) => void = () => {};

    if (beat === 'FLASHBACK') {
      scene.background = new THREE.Color(0x0b0d12);
      scene.fog = new THREE.FogExp2(0x0b0d12, 0.045);

      camera.position.set(2.8, 2.35, 8.2);
      camera.lookAt(0, 1.25, 0);

      const hemi = new THREE.HemisphereLight(0x94a3b8, 0x0f172a, 0.45);
      scene.add(hemi);

      const lampSpot = new THREE.SpotLight(0xe2e8f0, 48, 24, Math.PI / 4.5, 0.45, 1.5);
      lampSpot.position.set(-1.8, 5.8, 1.4);
      lampSpot.castShadow = !isSoftwareGl;
      scene.add(lampSpot);
      scene.add(lampSpot.target);

      // Wet wharf asphalt ground
      const ground = new THREE.Mesh(
        new THREE.PlaneGeometry(42, 42),
        new THREE.MeshStandardMaterial({ color: 0x181c24, roughness: 0.25, metalness: 0.35 })
      );
      ground.rotation.x = -Math.PI / 2;
      ground.receiveShadow = true;
      scene.add(ground);

      // Shipping Containers (composite corrugated panels + corner beams)
      const makeContainer = (x: number, z: number, rotY: number, color: number) => {
        const g = new THREE.Group();
        g.position.set(x, 0, z);
        g.rotation.y = rotY;
        const body = new THREE.Mesh(
          new THREE.BoxGeometry(2.5, 2.6, 6.2),
          new THREE.MeshStandardMaterial({ color, roughness: 0.72, metalness: 0.32 })
        );
        body.position.y = 1.3;
        body.castShadow = true;
        body.receiveShadow = true;
        g.add(body);
        const ribMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.5, metalness: 0.6 });
        for (let r = -2.4; r <= 2.4; r += 0.8) {
          const rib = new THREE.Mesh(new THREE.BoxGeometry(2.56, 2.46, 0.12), ribMat);
          rib.position.set(0, 1.3, r);
          g.add(rib);
        }
        scene.add(g);
      };
      makeContainer(-4.6, -2.5, 0.12, 0x27303f);
      makeContainer(4.8, -3.2, -0.18, 0x334155);
      makeContainer(-0.5, -7.8, Math.PI / 2, 0x1e293b);

      // Wharf Streetlight & volumetric glow cone
      const poleMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.4, metalness: 0.8 });
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, 6.0, 10), poleMat);
      pole.position.set(-2.2, 3.0, 1.0);
      scene.add(pole);
      const arm = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.09, 0.09), poleMat);
      arm.position.set(-1.7, 5.9, 1.0);
      scene.add(arm);
      const bulb = new THREE.Mesh(
        new THREE.SphereGeometry(0.18, 12, 10),
        new THREE.MeshStandardMaterial({ color: 0xf8fafc, emissive: 0xe2e8f0, emissiveIntensity: 2.0 })
      );
      bulb.position.set(-1.25, 5.8, 1.0);
      scene.add(bulb);
      const cone = new THREE.Mesh(
        new THREE.ConeGeometry(2.8, 5.8, 20, 1, true),
        new THREE.MeshBasicMaterial({
          color: 0xcbd5e1,
          transparent: true,
          opacity: 0.08,
          side: THREE.DoubleSide,
          depthWrite: false,
        })
      );
      cone.position.set(-1.25, 2.9, 1.0);
      scene.add(cone);

      // Planted contraband manifest wooden crate + metal straps
      const crateGrp = new THREE.Group();
      crateGrp.position.set(0.2, 0, 1.2);
      const crateBox = new THREE.Mesh(
        new THREE.BoxGeometry(1.15, 0.85, 0.95),
        new THREE.MeshStandardMaterial({ color: 0x64543e, roughness: 0.85, metalness: 0.05 })
      );
      crateBox.position.y = 0.425;
      crateBox.castShadow = true;
      crateGrp.add(crateBox);
      const strapMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.35, metalness: 0.85 });
      const strap1 = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.88, 0.09), strapMat);
      strap1.position.set(0, 0.44, -0.25);
      crateGrp.add(strap1);
      const strap2 = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.88, 0.09), strapMat);
      strap2.position.set(0, 0.44, 0.25);
      crateGrp.add(strap2);
      scene.add(crateGrp);

      // Two framing syndicate figures + accused protagonist
      const syndicateA = buildHumanFigure({ shirtColor: 0x1e293b, trouserColor: 0x0f172a, hasCap: true });
      syndicateA.root.position.set(-1.25, 0, 1.35);
      syndicateA.root.rotation.y = Math.PI * 0.4;
      syndicateA.rightArmPivot.rotation.x = -1.25; // pointing at crate
      scene.add(syndicateA.root);

      const syndicateB = buildHumanFigure({ shirtColor: 0x334155, trouserColor: 0x0f172a });
      syndicateB.root.position.set(1.55, 0, 0.85);
      syndicateB.root.rotation.y = -Math.PI * 0.35;
      scene.add(syndicateB.root);

      const accused = buildHumanFigure({ shirtColor: 0x94a3b8, trouserColor: 0x1e293b });
      accused.root.position.set(-0.2, 0, -0.2);
      accused.leftArmPivot.rotation.z = 0.4;
      accused.rightArmPivot.rotation.z = -0.4;
      scene.add(accused.root);

      // Police siren flash accent in distance
      const sirenLight = new THREE.PointLight(0x94a3b8, 12, 16);
      sirenLight.position.set(-3.2, 1.8, -4.5);
      scene.add(sirenLight);

      // Rain streaks
      const rainCount = 90;
      const rainPositions = new Float32Array(rainCount * 6);
      for (let i = 0; i < rainCount; i++) {
        const rx = (Math.random() - 0.5) * 14;
        const ry = Math.random() * 8;
        const rz = (Math.random() - 0.5) * 12;
        rainPositions[i * 6 + 0] = rx;
        rainPositions[i * 6 + 1] = ry;
        rainPositions[i * 6 + 2] = rz;
        rainPositions[i * 6 + 3] = rx - 0.08;
        rainPositions[i * 6 + 4] = ry - 0.55;
        rainPositions[i * 6 + 5] = rz;
      }
      const rainGeo = new THREE.BufferGeometry();
      rainGeo.setAttribute('position', new THREE.BufferAttribute(rainPositions, 3));
      const rainLines = new THREE.LineSegments(
        rainGeo,
        new THREE.LineBasicMaterial({ color: 0xcbd5e1, transparent: true, opacity: 0.38 })
      );
      scene.add(rainLines);

      onFrame = (elapsed, dt) => {
        const posAttr = rainGeo.getAttribute('position') as THREE.BufferAttribute;
        const arr = posAttr.array as Float32Array;
        for (let i = 0; i < rainCount; i++) {
          arr[i * 6 + 1] -= 9.5 * dt;
          arr[i * 6 + 4] -= 9.5 * dt;
          if (arr[i * 6 + 1] < 0) {
            const ny = 6.5 + Math.random() * 2;
            arr[i * 6 + 1] = ny;
            arr[i * 6 + 4] = ny - 0.55;
          }
        }
        posAttr.needsUpdate = true;

        sirenLight.intensity = 6 + Math.sin(elapsed * 9) * 6;
        camera.position.x = 2.6 - Math.sin(elapsed * 0.35) * 0.85;
        camera.position.z = 7.8 - Math.min(1.6, elapsed * 0.16);
        camera.lookAt(0, 1.15, 0.6);
      };
    } else if (beat === 'COURTROOM') {
      scene.background = new THREE.Color(0x1b110b);
      scene.fog = new THREE.Fog(0x1b110b, 10, 26);

      camera.position.set(0.45, 2.35, 6.2);
      camera.lookAt(0, 1.55, -1.2);

      const hemi = new THREE.HemisphereLight(0xfde68a, 0x29170e, 0.6);
      scene.add(hemi);
      const courtSpot = new THREE.SpotLight(0xfef3c7, 52, 22, Math.PI / 3.8, 0.38, 1.2);
      courtSpot.position.set(0, 6.2, 2.5);
      courtSpot.castShadow = !isSoftwareGl;
      scene.add(courtSpot);
      const redAccent = new THREE.PointLight(0xdc2626, 6, 10);
      redAccent.position.set(-2.5, 2.6, 0.5);
      scene.add(redAccent);

      const woodDark = new THREE.MeshStandardMaterial({ color: 0x3f1d0d, roughness: 0.45, metalness: 0.12 });
      const woodWarm = new THREE.MeshStandardMaterial({ color: 0x6b3416, roughness: 0.38, metalness: 0.15 });
      const brassMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.25, metalness: 0.85 });

      // Floor & mahogany wall paneling
      const floor = new THREE.Mesh(
        new THREE.PlaneGeometry(18, 18),
        new THREE.MeshStandardMaterial({ color: 0x26140b, roughness: 0.5, metalness: 0.1 })
      );
      floor.rotation.x = -Math.PI / 2;
      floor.receiveShadow = true;
      scene.add(floor);

      const backWall = new THREE.Mesh(new THREE.BoxGeometry(14, 6.5, 0.4), woodDark);
      backWall.position.set(0, 3.25, -4.2);
      scene.add(backWall);

      for (const px of [-3.6, 3.6]) {
        const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 6.2, 12), woodWarm);
        pillar.position.set(px, 3.1, -3.7);
        scene.add(pillar);
      }

      // Nigerian High Court Coat-of-Arms wall crest
      const crestTex = createCoatOfArmsTexture();
      const crest = new THREE.Mesh(
        new THREE.CircleGeometry(0.88, 28),
        new THREE.MeshStandardMaterial({ map: crestTex, roughness: 0.35, metalness: 0.25 })
      );
      crest.position.set(0, 3.75, -3.96);
      scene.add(crest);

      // Judge's elevated podium + mahogany bench
      const dais = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.55, 2.6), woodDark);
      dais.position.set(0, 0.275, -2.0);
      dais.receiveShadow = true;
      scene.add(dais);

      const bench = new THREE.Mesh(new THREE.BoxGeometry(4.4, 1.35, 0.9), woodWarm);
      bench.position.set(0, 1.22, -1.35);
      bench.castShadow = true;
      scene.add(bench);

      const benchTrim = new THREE.Mesh(new THREE.BoxGeometry(4.5, 0.1, 0.96), brassMat);
      benchTrim.position.set(0, 1.92, -1.35);
      scene.add(benchTrim);

      // Presiding Magistrate seated behind bench
      const judge = buildHumanFigure({
        shirtColor: 0x09090b,
        trouserColor: 0x09090b,
        skinColor: 0x4b2e1b,
        hasWig: true,
        isRobe: true,
      });
      judge.root.position.set(0, 0.72, -2.12);
      scene.add(judge.root);

      // Sounding block & animated Gavel
      const soundBlock = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.22, 0.12, 18), woodWarm);
      soundBlock.position.set(0.75, 2.02, -1.2);
      scene.add(soundBlock);

      const gavelPivot = new THREE.Group();
      gavelPivot.position.set(0.75, 2.22, -1.55);
      const gavelHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.48, 10), woodWarm);
      gavelHandle.rotation.x = Math.PI / 2;
      gavelHandle.position.set(0, 0, 0.2);
      gavelPivot.add(gavelHandle);
      const gavelHead = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.24, 14), brassMat);
      gavelHead.rotation.z = Math.PI / 2;
      gavelHead.position.set(0, 0, 0.42);
      gavelPivot.add(gavelHead);
      scene.add(gavelPivot);

      // Foreground Accused Dock Rail
      const dockRail = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.85, 0.16), woodWarm);
      dockRail.position.set(0, 0.425, 2.1);
      scene.add(dockRail);

      onFrame = (elapsed) => {
        // Periodic decisive gavel strike animation every ~2.2 seconds
        const cycle = (elapsed % 2.2) / 2.2;
        let angle = -0.04;
        if (cycle < 0.35) {
          angle = -0.65 * (cycle / 0.35);
        } else if (cycle < 0.5) {
          const t = (cycle - 0.35) / 0.15;
          angle = -0.65 + 0.78 * t;
        } else {
          angle = 0.08 * Math.exp(-(cycle - 0.5) * 6);
        }
        gavelPivot.rotation.x = angle;
        judge.rightArmPivot.rotation.x = -0.7 + angle * 0.8;
        camera.position.x = Math.sin(elapsed * 0.4) * 0.32;
        camera.lookAt(0, 1.7, -1.3);
      };
    } else if (beat === 'TIMESKIP_GATES') {
      const darkSky = new THREE.Color(0x0c0e14);
      const warmSky = new THREE.Color(0xfbbf24);
      scene.background = darkSky.clone();
      scene.fog = new THREE.Fog(0x18181b, 14, 52);

      camera.position.set(0, 2.5, 9.4);
      camera.lookAt(0, 2.3, 0);

      const hemi = new THREE.HemisphereLight(0xfef08a, 0x1e293b, 0.45);
      scene.add(hemi);
      const sunLight = new THREE.DirectionalLight(0xfde047, 0.4);
      sunLight.position.set(4, 10, -14);
      sunLight.castShadow = !isSoftwareGl;
      scene.add(sunLight);

      const concreteMat = new THREE.MeshStandardMaterial({ color: 0x57534e, roughness: 0.9, metalness: 0.05 });
      const wallMat = new THREE.MeshStandardMaterial({ color: 0x78716c, roughness: 0.88, metalness: 0.04 });
      const ironMat = new THREE.MeshStandardMaterial({ color: 0x1f2937, roughness: 0.42, metalness: 0.78 });

      // Yard & outside sunlit Lagos road
      const ground = new THREE.Mesh(
        new THREE.PlaneGeometry(54, 54),
        new THREE.MeshStandardMaterial({ color: 0x3f3f46, roughness: 0.92 })
      );
      ground.rotation.x = -Math.PI / 2;
      ground.receiveShadow = true;
      scene.add(ground);

      // Perimeter Kirikiri Prison walls flanking gatehouse
      const leftWall = new THREE.Mesh(new THREE.BoxGeometry(11, 4.4, 0.8), wallMat);
      leftWall.position.set(-8.6, 2.2, 0);
      scene.add(leftWall);
      const rightWall = new THREE.Mesh(new THREE.BoxGeometry(11, 4.4, 0.8), wallMat);
      rightWall.position.set(8.6, 2.2, 0);
      scene.add(rightWall);

      // Razor wire coils on top of walls
      const wireMat = new THREE.MeshStandardMaterial({ color: 0xd4d4d8, roughness: 0.3, metalness: 0.85 });
      for (const side of [-1, 1]) {
        for (let wx = 4.0; wx <= 12.5; wx += 0.9) {
          const coil = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.035, 6, 14), wireMat);
          coil.position.set(side * wx, 4.68, 0);
          coil.rotation.y = Math.PI / 2;
          scene.add(coil);
        }
      }

      // Guard Watchtower
      const tower = new THREE.Mesh(new THREE.BoxGeometry(2.2, 6.2, 2.2), concreteMat);
      tower.position.set(-6.8, 3.1, 1.8);
      scene.add(tower);
      const towerRoof = new THREE.Mesh(new THREE.ConeGeometry(2.0, 1.2, 4), ironMat);
      towerRoof.rotation.y = Math.PI / 4;
      towerRoof.position.set(-6.8, 7.2, 1.8);
      scene.add(towerRoof);

      // Gatehouse Columns & Overhead Sign Arch
      const pillarL = new THREE.Mesh(new THREE.BoxGeometry(1.1, 5.2, 1.1), concreteMat);
      pillarL.position.set(-3.4, 2.6, 0);
      scene.add(pillarL);
      const pillarR = new THREE.Mesh(new THREE.BoxGeometry(1.1, 5.2, 1.1), concreteMat);
      pillarR.position.set(3.4, 2.6, 0);
      scene.add(pillarR);
      const archBeam = new THREE.Mesh(new THREE.BoxGeometry(8.1, 1.15, 1.2), concreteMat);
      archBeam.position.set(0, 5.15, 0);
      scene.add(archBeam);

      const gateSignTex = createLabelTexture(
        'KIRIKIRI CORRECTIONAL',
        '#18181b',
        '#facc15',
        '#f59e0b',
        'LAGOS MAXIMUM FACILITY'
      );
      const gateSign = new THREE.Mesh(
        new THREE.PlaneGeometry(6.6, 1.05),
        new THREE.MeshStandardMaterial({ map: gateSignTex, roughness: 0.45 })
      );
      gateSign.position.set(0, 5.15, 0.62);
      scene.add(gateSign);

      // Twin Sliding Iron Prison Gates
      const buildGateLeaf = (isLeft: boolean) => {
        const leaf = new THREE.Group();
        const dir = isLeft ? -1 : 1;
        const frame = new THREE.Mesh(new THREE.BoxGeometry(2.85, 4.1, 0.16), ironMat);
        frame.position.set(dir * -1.425, 2.05, 0); // anchored relative to center gap
        // Actually build bars cleanly inside leaf centered at x = dir * 1.45
        leaf.remove(frame);
        const topRail = new THREE.Mesh(new THREE.BoxGeometry(2.86, 0.18, 0.16), ironMat);
        topRail.position.set(0, 4.0, 0);
        leaf.add(topRail);
        const midRail = new THREE.Mesh(new THREE.BoxGeometry(2.86, 0.16, 0.16), ironMat);
        midRail.position.set(0, 2.1, 0);
        leaf.add(midRail);
        const botRail = new THREE.Mesh(new THREE.BoxGeometry(2.86, 0.22, 0.16), ironMat);
        botRail.position.set(0, 0.18, 0);
        leaf.add(botRail);
        for (let bx = -1.25; bx <= 1.25; bx += 0.36) {
          const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 4.05, 8), ironMat);
          bar.position.set(bx, 2.05, 0);
          leaf.add(bar);
        }
        return leaf;
      };

      const leftGate = buildGateLeaf(true);
      leftGate.position.set(-1.44, 0, 0);
      scene.add(leftGate);

      const rightGate = buildGateLeaf(false);
      rightGate.position.set(1.44, 0, 0);
      scene.add(rightGate);

      // Outside Lagos sun sphere & parked Keke silhouette beyond open gate
      const sunOrb = new THREE.Mesh(
        new THREE.SphereGeometry(2.4, 20, 16),
        new THREE.MeshBasicMaterial({ color: 0xfef08a })
      );
      sunOrb.position.set(0, 4.6, -24);
      scene.add(sunOrb);

      const freedProtag = buildHumanFigure({ shirtColor: 0xd97706, trouserColor: 0x1e293b });
      freedProtag.root.position.set(0, 0, 3.2);
      freedProtag.root.rotation.y = Math.PI; // looking out toward freedom
      scene.add(freedProtag.root);

      let gateProgress = 0;
      onFrame = (elapsed, dt) => {
        const target = gatesOpenRef.current ? 1 : 0;
        gateProgress = THREE.MathUtils.damp(gateProgress, target, 2.4, dt);

        leftGate.position.x = -1.44 - gateProgress * 2.55;
        rightGate.position.x = 1.44 + gateProgress * 2.55;

        const currentBg = scene.background as THREE.Color;
        currentBg.lerpColors(darkSky, warmSky, gateProgress * 0.72);
        sunLight.intensity = 0.35 + gateProgress * 3.6;
        hemi.intensity = 0.4 + gateProgress * 0.9;

        freedProtag.root.position.z = 3.2 - gateProgress * 1.45;
        camera.position.z = 9.4 - gateProgress * 1.1;
        camera.position.y = 2.45 + Math.sin(elapsed * 0.6) * 0.08;
        camera.lookAt(0, 2.35, -1.5);
      };
    } else if (beat === 'KEKE_PICKUP') {
      scene.background = new THREE.Color(0x38bdf8);
      scene.fog = new THREE.Fog(0x7dd3fc, 22, 75);

      camera.position.set(4.1, 2.15, 5.2);
      camera.lookAt(-0.2, 1.0, 0);

      const hemi = new THREE.HemisphereLight(0xfef9c3, 0x3f3f46, 0.95);
      scene.add(hemi);
      const sun = new THREE.DirectionalLight(0xfffbeb, 2.6);
      sun.position.set(8, 12, 6);
      sun.castShadow = !isSoftwareGl;
      scene.add(sun);

      // Morning asphalt street & sidewalk
      const road = new THREE.Mesh(
        new THREE.PlaneGeometry(60, 40),
        new THREE.MeshStandardMaterial({ color: 0x27272a, roughness: 0.85, metalness: 0.05 })
      );
      road.rotation.x = -Math.PI / 2;
      road.receiveShadow = true;
      scene.add(road);

      const stripeMat = new THREE.MeshStandardMaterial({
        color: 0xfacc15,
        roughness: 0.5,
        polygonOffset: true,
        polygonOffsetFactor: -1,
      });
      for (let x = -14; x <= 14; x += 3.6) {
        const dash = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 0.22), stripeMat);
        dash.rotation.x = -Math.PI / 2;
        dash.position.set(x, 0.015, 2.4);
        scene.add(dash);
      }

      // Kirikiri prison wall backdrop across sidewalk
      const curb = new THREE.Mesh(
        new THREE.BoxGeometry(36, 0.22, 3.4),
        new THREE.MeshStandardMaterial({ color: 0x78716c, roughness: 0.9 })
      );
      curb.position.set(0, 0.11, -3.5);
      scene.add(curb);

      const prisonWall = new THREE.Mesh(
        new THREE.BoxGeometry(36, 3.8, 0.6),
        new THREE.MeshStandardMaterial({ color: 0x9ca3af, roughness: 0.88 })
      );
      prisonWall.position.set(0, 1.9, -5.0);
      scene.add(prisonWall);

      const gateBadge = new THREE.Mesh(
        new THREE.PlaneGeometry(5.5, 1.0),
        new THREE.MeshStandardMaterial({
          map: createLabelTexture('KIRIKIRI GATE · 2007', '#18181b', '#facc15', '#f59e0b'),
          roughness: 0.45,
        })
      );
      gateBadge.position.set(-1.5, 2.9, -4.68);
      scene.add(gateBadge);

      // Detailed 3D Yellow Keke Napep idling at the curb
      const keke = buildKekeNapepRig();
      keke.group.position.set(-0.7, 0, -0.35);
      keke.group.rotation.y = Math.PI * 0.36;
      scene.add(keke.group);

      // Brother Chinedu waving next to the Keke
      const chinedu = buildHumanFigure({
        shirtColor: 0x16a34a,
        trouserColor: 0x1e293b,
        hasCap: true,
        capColor: 0xfacc15,
      });
      chinedu.root.position.set(1.5, 0, 0.55);
      chinedu.root.rotation.y = 0.25;
      scene.add(chinedu.root);

      onFrame = (elapsed) => {
        // Gentle Keke idle vibration & Brother Chinedu friendly wave
        keke.bodyGroup.position.y = Math.sin(elapsed * 26) * 0.006;
        chinedu.rightArmPivot.rotation.z = -2.35 + Math.sin(elapsed * 6.5) * 0.35;
        camera.position.x = 3.9 + Math.sin(elapsed * 0.45) * 0.55;
        camera.lookAt(0.2, 1.0, -0.1);
      };
    } else {
      // SAFEHOUSE_ARRIVAL: Mushin Face-Me-I-Face-You Compound Courtyard
      scene.background = new THREE.Color(0x1f2937);
      scene.fog = new THREE.Fog(0x1f2937, 16, 48);

      camera.position.set(2.8, 2.35, 7.6);
      camera.lookAt(0.2, 1.25, -0.8);

      const hemi = new THREE.HemisphereLight(0xfef3c7, 0x27272a, 0.85);
      scene.add(hemi);
      const sun = new THREE.DirectionalLight(0xfde68a, 2.3);
      sun.position.set(6, 10, 7);
      sun.castShadow = !isSoftwareGl;
      scene.add(sun);

      // Compound concrete courtyard
      const ground = new THREE.Mesh(
        new THREE.PlaneGeometry(42, 42),
        new THREE.MeshStandardMaterial({ color: 0x44403c, roughness: 0.92, metalness: 0.04 })
      );
      ground.rotation.x = -Math.PI / 2;
      ground.receiveShadow = true;
      scene.add(ground);

      // Main "Face-Me-I-Face-You" bungalow block
      const plasterMat = new THREE.MeshStandardMaterial({ color: 0xd6c3a5, roughness: 0.86, metalness: 0.02 });
      const plinthMat = new THREE.MeshStandardMaterial({ color: 0x57534e, roughness: 0.9 });
      const zincMat = new THREE.MeshStandardMaterial({ color: 0x7c2d12, roughness: 0.52, metalness: 0.48 });

      const verandah = new THREE.Mesh(new THREE.BoxGeometry(12.8, 0.24, 1.6), plinthMat);
      verandah.position.set(-0.5, 0.12, -2.4);
      scene.add(verandah);

      const wall = new THREE.Mesh(new THREE.BoxGeometry(12.6, 3.1, 3.2), plasterMat);
      wall.position.set(-0.5, 1.75, -4.6);
      wall.castShadow = true;
      wall.receiveShadow = true;
      scene.add(wall);

      const roof = new THREE.Mesh(new THREE.BoxGeometry(13.6, 0.22, 4.9), zincMat);
      roof.position.set(-0.5, 3.55, -3.9);
      roof.rotation.x = 0.14;
      roof.castShadow = true;
      scene.add(roof);

      // 4 single-room wooden doors along compound corridor (Room 3 highlighted green!)
      const brownDoorMat = new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.72 });
      const greenDoorMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.55 });
      const windowGlowMat = new THREE.MeshStandardMaterial({
        color: 0xfacc15,
        emissive: 0xf59e0b,
        emissiveIntensity: 0.75,
        roughness: 0.3,
      });

      const roomCoords = [-5.0, -2.2, 0.6, 3.4];
      roomCoords.forEach((rx, idx) => {
        const isRoom3 = idx === 2;
        const door = new THREE.Mesh(
          new THREE.BoxGeometry(0.95, 2.05, 0.1),
          isRoom3 ? greenDoorMat : brownDoorMat
        );
        door.position.set(rx, 1.26, -2.98);
        scene.add(door);

        if (isRoom3) {
          const sign = new THREE.Mesh(
            new THREE.PlaneGeometry(0.85, 0.26),
            new THREE.MeshStandardMaterial({
              map: createLabelTexture('ROOM 3', '#14532d', '#fef08a', '#facc15'),
              roughness: 0.4,
            })
          );
          sign.position.set(rx, 2.48, -2.96);
          scene.add(sign);
        }

        const win = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.72, 0.1), windowGlowMat);
        win.position.set(rx + 1.25, 1.75, -2.98);
        scene.add(win);
      });

      // Compound prop: yellow jerrycan by verandah
      const jerrycan = new THREE.Mesh(
        new THREE.BoxGeometry(0.32, 0.46, 0.24),
        new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.4 })
      );
      jerrycan.position.set(1.55, 0.47, -2.1);
      scene.add(jerrycan);

      // Loaned Keke Napep parked in courtyard
      const keke = buildKekeNapepRig();
      keke.group.position.set(3.1, 0, 0.8);
      keke.group.rotation.y = -0.55;
      scene.add(keke.group);

      // Brother Chinedu pointing toward Room 3
      const chinedu = buildHumanFigure({
        shirtColor: 0x16a34a,
        trouserColor: 0x1e293b,
        hasCap: true,
        capColor: 0xfacc15,
      });
      chinedu.root.position.set(-0.65, 0, -0.5);
      chinedu.root.rotation.y = 0.35;
      scene.add(chinedu.root);

      onFrame = (elapsed) => {
        keke.bodyGroup.position.y = Math.sin(elapsed * 22) * 0.004;
        chinedu.leftArmPivot.rotation.z = 0.65 + Math.sin(elapsed * 2.5) * 0.15;
        camera.position.x = 2.6 + Math.sin(elapsed * 0.38) * 0.55;
        camera.lookAt(0.4, 1.35, -1.2);
      };
    }

    const clock = new THREE.Clock();
    let frameId = 0;
    let disposed = false;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync ? gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0) : null;
      gl.flush();
      if (!sync) {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const poll = () => {
        if (disposed) {
          gl.deleteSync(sync);
          return;
        }
        const status = gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (status === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    const frameBudgetMs = qPreset.targetFps > 0 ? 1000 / qPreset.targetFps : 1000 / 60;
    let nextRenderDueMs = 0;
    const tick = (now: number = performance.now()) => {
      if (disposed) return;
      if (!isSoftwareGl) {
        if (nextRenderDueMs === 0) {
          nextRenderDueMs = now;
        }
        if (now + 2.0 < nextRenderDueMs) {
          frameId = requestAnimationFrame(tick);
          return;
        }
        nextRenderDueMs += frameBudgetMs;
        if (now - nextRenderDueMs > frameBudgetMs * 2) {
          nextRenderDueMs = now + frameBudgetMs;
        }
      }
      const dt = Math.min(clock.getDelta(), 0.1);
      const elapsed = clock.elapsedTime;
      onFrame(elapsed, dt);
      if (!isContextLost) {
        try {
          renderer.render(scene, camera);
        } catch {}
      }
      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    tick();

    const handleResize = () => {
      if (!container || disposed) return;
      const w = Math.max(container.clientWidth, 320);
      const h = Math.max(container.clientHeight, 220);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    const resizeObserver = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(handleResize) : null;
    resizeObserver?.observe(container);
    window.addEventListener('resize', handleResize);

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver?.disconnect();
      window.removeEventListener('resize', handleResize);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);

      scene.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh || (obj as THREE.LineSegments).isLineSegments) {
          const mesh = obj as THREE.Mesh;
          mesh.geometry?.dispose();
          const mat = mesh.material;
          if (Array.isArray(mat)) {
            mat.forEach((m) => {
              Object.values(m).forEach((val) => {
                if (val && typeof val === 'object' && 'isTexture' in val) {
                  (val as THREE.Texture).dispose();
                }
              });
              m.dispose();
            });
          } else if (mat) {
            Object.values(mat).forEach((val) => {
              if (val && typeof val === 'object' && 'isTexture' in val) {
                (val as THREE.Texture).dispose();
              }
            });
            mat.dispose();
          }
        }
      });

      envTarget?.dispose();
      scene.environment = null;
      scene.background = null;
      renderer.dispose();
      if (!isContextLost) {
        try {
          renderer.forceContextLoss();
        } catch {}
      }
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [beat, graphicsQuality]);

  return (
    <div
      ref={containerRef}
      style={{ backgroundColor: '#09090b' }}
      className={`relative w-full h-full bg-zinc-950 ${beat === 'FLASHBACK' ? 'grayscale contrast-125' : ''} ${className}`}
    >
      {webglUnavailable && (
        <div className="absolute inset-0 bg-zinc-950 flex items-center justify-center p-4 text-center">
          <p className="text-xs font-mono text-amber-300/90">
            Lagos Story Scene (3D preview paused on this GPU — tap Continue below).
          </p>
        </div>
      )}
    </div>
  );
};
