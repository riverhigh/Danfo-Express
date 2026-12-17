import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Car,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  LayoutGrid,
  ShoppingCart,
  X,
} from 'lucide-react';
import { DealershipVehicleSpec } from '../game/dealershipData';
import { PLAYER_OUTFITS } from '../game/config';
import { buildStylizedHuman, isSharedHumanResource } from '../game/three/ProceduralHuman';
import { applyAvatarPose } from '../game/three/avatarPose';
import { soundEngine } from '../audio/soundEngine';

interface DealershipShowroom3DProps {
  showroomTitle: string;
  vehicles: DealershipVehicleSpec[];
  ownedVehicles: string[];
  selectedBusId?: string;
  walletNaira: number;
  bankBalanceNaira?: number;
  playerGender?: 'MALE' | 'FEMALE';
  equippedOutfitId?: string;
  onSelectCatalogView: () => void;
  onClose: () => void;
  onPurchase: (v: DealershipVehicleSpec) => void;
  onEquip?: (vehicleId: string) => void;
}

function buildShowroomCarMesh(v: DealershipVehicleSpec): THREE.Group {
  const g = new THREE.Group();
  const bodyColor = new THREE.Color(v.defaultColorHex || '#eab308');
  const bodyMat = new THREE.MeshStandardMaterial({
    color: bodyColor,
    roughness: 0.24,
    metalness: 0.55,
  });
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    roughness: 0.1,
    metalness: 0.85,
    transparent: true,
    opacity: 0.86,
  });
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.85 });
  const rimMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.22, metalness: 0.85 });
  const headMat = new THREE.MeshBasicMaterial({ color: 0xfef9c3 });
  const tailMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0x27272a, roughness: 0.55 });

  const kind = v.chassisKind || 'CAR';
  const isBus = kind === 'DANFO' || v.id.includes('DANFO') || v.id.includes('VAN');
  const isKeke = kind === 'KEKE';
  const isSuper = kind === 'SUPERCAR';
  const isPickup = kind === 'PICKUP' || kind === 'TIPPER' || kind === 'EIGHTEEN_WHEELER';

  const len = isBus ? 4.8 : isKeke ? 2.4 : isPickup ? 4.6 : 4.2;
  const wid = isBus ? 1.95 : isKeke ? 1.3 : 1.85;
  const bodyH = isBus ? 1.55 : isKeke ? 1.25 : isSuper ? 0.62 : 0.78;
  const baseY = isKeke ? 0.42 : 0.48;

  // Main Lower Chassis
  const lower = new THREE.Mesh(new THREE.BoxGeometry(wid, bodyH * 0.68, len), bodyMat);
  lower.position.y = baseY + bodyH * 0.34;
  lower.castShadow = true;
  g.add(lower);

  // Cabin / Upper Greenhouse
  const cabinH = isBus ? 0.68 : isSuper ? 0.44 : 0.56;
  const cabinLen = isBus ? len * 0.92 : isPickup ? len * 0.46 : len * 0.54;
  const cabinZ = isPickup ? len * 0.1 : -len * 0.04;
  const cabin = new THREE.Mesh(new THREE.BoxGeometry(wid * 0.9, cabinH, cabinLen), isBus ? bodyMat : glassMat);
  cabin.position.set(0, baseY + bodyH * 0.68 + cabinH * 0.45, cabinZ);
  cabin.castShadow = true;
  g.add(cabin);

  // Windshield band
  const wind = new THREE.Mesh(new THREE.BoxGeometry(wid * 0.86, cabinH * 0.72, 0.08), glassMat);
  wind.position.set(0, baseY + bodyH * 0.68 + cabinH * 0.45, cabinZ + cabinLen * 0.5 + 0.02);
  g.add(wind);

  // Supercar rear wing
  if (isSuper) {
    const wing = new THREE.Mesh(new THREE.BoxGeometry(wid * 0.96, 0.08, 0.32), trimMat);
    wing.position.set(0, baseY + bodyH * 0.95, -len * 0.45);
    g.add(wing);
  }

  // Headlights & Taillights
  [-wid * 0.34, wid * 0.34].forEach((lx) => {
    const hl = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.14, 0.08), headMat);
    hl.position.set(lx, baseY + bodyH * 0.36, len * 0.5 + 0.02);
    const tl = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.14, 0.08), tailMat);
    tl.position.set(lx, baseY + bodyH * 0.36, -len * 0.5 - 0.02);
    g.add(hl, tl);
  });

  // Wheels
  const wheelR = isKeke ? 0.28 : 0.36;
  const wheelGeo = new THREE.CylinderGeometry(wheelR, wheelR, 0.24, 18);
  wheelGeo.rotateZ(Math.PI / 2);
  const rimGeo = new THREE.CylinderGeometry(wheelR * 0.58, wheelR * 0.58, 0.26, 12);
  rimGeo.rotateZ(Math.PI / 2);

  const wheelPos: Array<[number, number]> = isKeke
    ? [[0, len * 0.38], [-wid * 0.46, -len * 0.32], [wid * 0.46, -len * 0.32]]
    : [
        [-wid * 0.48, len * 0.32],
        [wid * 0.48, len * 0.32],
        [-wid * 0.48, -len * 0.32],
        [wid * 0.48, -len * 0.32],
      ];
  wheelPos.forEach(([wx, wz]) => {
    const tire = new THREE.Mesh(wheelGeo, tireMat);
    tire.position.set(wx, wheelR, wz);
    tire.castShadow = true;
    const rim = new THREE.Mesh(rimGeo, rimMat);
    rim.position.set(wx, wheelR, wz);
    g.add(tire, rim);
  });

  return g;
}

export const DealershipShowroom3D: React.FC<DealershipShowroom3DProps> = ({
  showroomTitle,
  vehicles,
  ownedVehicles,
  selectedBusId,
  walletNaira,
  bankBalanceNaira = 0,
  playerGender = 'MALE',
  equippedOutfitId = 'danfo_yellow',
  onSelectCatalogView,
  onClose,
  onPurchase,
  onEquip,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [carIndex, setCarIndex] = useState<number>(0);
  const keysRef = useRef<Record<string, boolean>>({});
  const stageGroupRef = useRef<THREE.Group | null>(null);
  const carMeshRef = useRef<THREE.Group | null>(null);

  const safeVehicles = vehicles.length > 0 ? vehicles : [];
  const activeCar = safeVehicles[carIndex % Math.max(1, safeVehicles.length)] || null;
  const isOwned = activeCar ? ownedVehicles.includes(activeCar.id) : false;
  const isEquipped = activeCar ? selectedBusId === activeCar.id : false;

  // Rebuild 3D car on the rotating stage whenever activeCar changes
  useEffect(() => {
    const stage = stageGroupRef.current;
    if (!stage || !activeCar) return;
    if (carMeshRef.current) {
      stage.remove(carMeshRef.current);
      carMeshRef.current.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const m = obj as THREE.Mesh;
          m.geometry?.dispose();
          if (Array.isArray(m.material)) m.material.forEach((mt) => mt.dispose());
          else m.material?.dispose();
        }
      });
    }
    const nextMesh = buildShowroomCarMesh(activeCar);
    nextMesh.position.y = 0.32;
    stage.add(nextMesh);
    carMeshRef.current = nextMesh;
  }, [activeCar]);

  // Mount Three.js Walkable Showroom Scene
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0b101b);

    const w = container.clientWidth || 800;
    const h = container.clientHeight || 520;
    const camera = new THREE.PerspectiveCamera(46, w / h, 0.2, 80);
    camera.position.set(0, 8.8, 12.2);
    camera.lookAt(0, 1.0, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setSize(w, h);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.shadowMap.enabled = true;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;

    const hemi = new THREE.HemisphereLight(0xf8fafc, 0x1e293b, 0.85);
    scene.add(hemi);
    const spot = new THREE.SpotLight(0xfffbeb, 55, 28, Math.PI * 0.32, 0.45, 1.2);
    spot.position.set(0, 9.5, 0);
    spot.castShadow = true;
    scene.add(spot);

    // Showroom Glossy Tile Floor
    const floor = new THREE.Mesh(
      new THREE.BoxGeometry(18, 0.2, 14),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.28, metalness: 0.25 })
    );
    floor.position.y = -0.1;
    floor.receiveShadow = true;
    scene.add(floor);

    // Cutaway Back & Side Glass Walls
    const wallMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.5 });
    const backWall = new THREE.Mesh(new THREE.BoxGeometry(18, 4.2, 0.25), wallMat);
    backWall.position.set(0, 2.1, -6.9);
    const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.25, 2.2, 14), wallMat);
    leftWall.position.set(-8.9, 1.1, 0);
    const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.25, 2.2, 14), wallMat);
    rightWall.position.set(8.9, 1.1, 0);
    scene.add(backWall, leftWall, rightWall);

    // Central Rotating Turntable Stage
    const stageGroup = new THREE.Group();
    const plinth = new THREE.Mesh(
      new THREE.CylinderGeometry(3.4, 3.65, 0.32, 48),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.22, metalness: 0.7 })
    );
    plinth.position.y = 0.16;
    plinth.receiveShadow = true;
    const ledRing = new THREE.Mesh(
      new THREE.TorusGeometry(3.52, 0.06, 12, 48),
      new THREE.MeshBasicMaterial({ color: 0xfacc15 })
    );
    ledRing.rotation.x = Math.PI / 2;
    ledRing.position.y = 0.31;
    stageGroup.add(plinth, ledRing);
    scene.add(stageGroup);
    stageGroupRef.current = stageGroup;

    // Initial car on stage
    if (activeCar) {
      const initMesh = buildShowroomCarMesh(activeCar);
      initMesh.position.y = 0.32;
      stageGroup.add(initMesh);
      carMeshRef.current = initMesh;
    }

    // Walkable Player Avatar
    const outfitSpec = PLAYER_OUTFITS.find((o) => o.id === equippedOutfitId) || PLAYER_OUTFITS[0];
    const avatarContainer = new THREE.Group();
    const avatar = buildStylizedHuman({
      gender: playerGender,
      outfit: outfitSpec,
      topColor: outfitSpec?.topColor || '#f59e0b',
      pantsColor: outfitSpec?.pantsColor || '#1e293b',
      skinColor: 0x5c3a21,
      scale: 0.95,
    });
    avatarContainer.add(avatar);
    avatarContainer.position.set(-4.2, 0, 3.6);
    scene.add(avatarContainer);

    const onKeyDown = (e: KeyboardEvent) => {
      keysRef.current[e.key.toLowerCase()] = true;
    };
    const onKeyUp = (e: KeyboardEvent) => {
      keysRef.current[e.key.toLowerCase()] = false;
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);

    const onResize = () => {
      if (!container) return;
      const nw = container.clientWidth || 800;
      const nh = container.clientHeight || 520;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    };
    window.addEventListener('resize', onResize);

    let rafId = 0;
    let lastT = performance.now();
    let walkPhase = 0;
    const camTargetPos = new THREE.Vector3();

    const animate = (now: number) => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min(0.05, Math.max(0.001, (now - lastT) / 1000));
      lastT = now;

      // Rotate the 1-car stage continuously
      stageGroup.rotation.y += dt * 0.55;

      // Player walking around the showroom floor (staying outside the 3.9m stage)
      const k = keysRef.current;
      let mx = 0;
      let mz = 0;
      if (k['a'] || k['arrowleft']) mx -= 1;
      if (k['d'] || k['arrowright']) mx += 1;
      if (k['w'] || k['arrowup']) mz -= 1;
      if (k['s'] || k['arrowdown']) mz += 1;

      const moving = mx !== 0 || mz !== 0;
      if (moving) {
        const len = Math.hypot(mx, mz);
        const nx = avatarContainer.position.x + (mx / len) * 4.2 * dt;
        const nz = avatarContainer.position.z + (mz / len) * 4.2 * dt;
        const clampedX = Math.max(-7.8, Math.min(7.8, nx));
        const clampedZ = Math.max(-5.8, Math.min(5.8, nz));
        if (Math.hypot(clampedX, clampedZ) > 3.95) {
          avatarContainer.position.x = clampedX;
          avatarContainer.position.z = clampedZ;
        }
        avatarContainer.rotation.y = Math.atan2(mx, mz);
        walkPhase += dt * 8.5;
      }
      applyAvatarPose(avatarContainer, avatar, moving ? 'WALK' : 'STAND', walkPhase, dt, { scale: 0.95, floorY: 0 });

      camTargetPos.set(avatarContainer.position.x * 0.45, 7.6, avatarContainer.position.z * 0.35 + 10.6);
      camera.position.lerp(camTargetPos, 0.08);
      camera.lookAt(0, 1.0, 0);
      renderer.render(scene, camera);
    };
    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('resize', onResize);
      stageGroupRef.current = null;
      carMeshRef.current = null;
      scene.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const m = obj as THREE.Mesh;
          if (m.geometry && !isSharedHumanResource(m.geometry)) m.geometry.dispose();
          if (Array.isArray(m.material)) {
            m.material.forEach((mt) => {
              if (mt && !isSharedHumanResource(mt)) mt.dispose();
            });
          } else if (m.material && !isSharedHumanResource(m.material)) {
            m.material.dispose();
          }
        }
      });
      pmrem.dispose();
      envTex.dispose();
      renderer.dispose();
    };
  }, [playerGender, equippedOutfitId]);

  const setDirKey = (key: string, down: boolean) => {
    keysRef.current[key] = down;
  };

  return (
    <div className="fixed inset-0 z-[130] bg-black/90 flex flex-col">
      {/* Top Showroom Header */}
      <div className="px-4 py-2.5 bg-stone-950/95 border-b border-amber-400/30 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <Car className="w-5 h-5 text-amber-400 shrink-0" />
          <div className="min-w-0">
            <div className="text-xs sm:text-sm font-black text-white uppercase truncate">{showroomTitle}</div>
            <div className="text-[10px] font-mono text-stone-400 truncate">
              Walkable 3D Showroom · Rotating Stage ({carIndex + 1}/{safeVehicles.length}) · Cash ₦{walletNaira.toLocaleString()} · Bank ₦{bankBalanceNaira.toLocaleString()}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onSelectCatalogView}
            className="px-3 py-1.5 rounded-xl bg-stone-800 hover:bg-stone-700 border border-white/10 text-xs font-bold text-stone-200 flex items-center gap-1.5 cursor-pointer"
          >
            <LayoutGrid className="w-3.5 h-3.5" />
            <span>Catalog &amp; Lot</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-stone-900 hover:bg-stone-800 border border-white/10 flex items-center justify-center text-stone-300 cursor-pointer"
            aria-label="Close Showroom"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* 3D Canvas */}
      <div className="relative flex-1 overflow-hidden">
        <div ref={mountRef} className="w-full h-full" />

        {/* On-Screen D-Pad for Mobile Walk */}
        <div className="absolute bottom-4 left-4 grid grid-cols-3 gap-1 w-28 pointer-events-auto">
          <div />
          <button
            type="button"
            onPointerDown={() => setDirKey('w', true)}
            onPointerUp={() => setDirKey('w', false)}
            onPointerLeave={() => setDirKey('w', false)}
            className="h-9 rounded-xl bg-stone-950/85 border border-white/15 flex items-center justify-center text-white active:bg-amber-400 active:text-stone-950 cursor-pointer"
          >
            <ArrowUp className="w-4 h-4" />
          </button>
          <div />
          <button
            type="button"
            onPointerDown={() => setDirKey('a', true)}
            onPointerUp={() => setDirKey('a', false)}
            onPointerLeave={() => setDirKey('a', false)}
            className="h-9 rounded-xl bg-stone-950/85 border border-white/15 flex items-center justify-center text-white active:bg-amber-400 active:text-stone-950 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onPointerDown={() => setDirKey('s', true)}
            onPointerUp={() => setDirKey('s', false)}
            onPointerLeave={() => setDirKey('s', false)}
            className="h-9 rounded-xl bg-stone-950/85 border border-white/15 flex items-center justify-center text-white active:bg-amber-400 active:text-stone-950 cursor-pointer"
          >
            <ArrowDown className="w-4 h-4" />
          </button>
          <button
            type="button"
            onPointerDown={() => setDirKey('d', true)}
            onPointerUp={() => setDirKey('d', false)}
            onPointerLeave={() => setDirKey('d', false)}
            className="h-9 rounded-xl bg-stone-950/85 border border-white/15 flex items-center justify-center text-white active:bg-amber-400 active:text-stone-950 cursor-pointer"
          >
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        {/* Bottom-Center Rotating Stage Vehicle Switcher & Buy/Equip Card */}
        {activeCar && (
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 w-[calc(100%-2rem)] max-w-md bg-stone-950/92 border border-amber-400/40 rounded-2xl p-3 shadow-2xl backdrop-blur-md space-y-2">
            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => {
                  soundEngine.playCoin();
                  setCarIndex((i) => (i - 1 + safeVehicles.length) % safeVehicles.length);
                }}
                className="w-9 h-9 rounded-xl bg-stone-900 hover:bg-stone-800 border border-white/10 flex items-center justify-center text-white cursor-pointer shrink-0"
                aria-label="Previous Car"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <div className="text-center min-w-0 flex-1">
                <div className="text-sm font-black text-white truncate">{activeCar.name}</div>
                <div className="text-[10.5px] font-mono text-amber-300 truncate">
                  ₦{activeCar.price.toLocaleString()} · Top {activeCar.speed} km/h · Handling {Math.round((activeCar.handling || 0.7) * 100)}%
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playCoin();
                  setCarIndex((i) => (i + 1) % safeVehicles.length);
                }}
                className="w-9 h-9 rounded-xl bg-stone-900 hover:bg-stone-800 border border-white/10 flex items-center justify-center text-white cursor-pointer shrink-0"
                aria-label="Next Car"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
            <div className="flex items-center gap-2">
              {isEquipped ? (
                <div className="flex-1 py-2 rounded-xl bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 text-xs font-black flex items-center justify-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>CURRENTLY EQUIPPED</span>
                </div>
              ) : isOwned ? (
                <button
                  type="button"
                  onClick={() => onEquip?.(activeCar.id)}
                  className="flex-1 py-2 rounded-xl bg-sky-400 hover:bg-sky-300 text-stone-950 text-xs font-black cursor-pointer"
                >
                  EQUIP &amp; DRIVE
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => onPurchase(activeCar)}
                  className="flex-1 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-stone-950 text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <ShoppingCart className="w-4 h-4" />
                  <span>BUY FOR ₦{activeCar.price.toLocaleString()}</span>
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
