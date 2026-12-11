import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import {
  ArrowLeft,
  Bed,
  Building2,
  Car,
  ChevronDown,
  ChevronUp,
  Clock,
  Droplets,
  LogOut,
  MapPin,
  Smartphone,
  Sparkles,
  Tv,
  Utensils,
  Waves,
} from 'lucide-react';
import { BookedHotelRecord, GameState, GraphicsQualityPreset, LagosHotelSpec } from '../types/game';
import { LAGOS_HOTELS } from '../game/economyData';
import { GRAPHICS_QUALITY_PRESETS, PLAYER_OUTFITS } from '../game/config';
import { getStoredGraphicsQuality } from '../game/graphicsSettings';
import { buildStylizedHuman, isSharedHumanResource } from '../game/three/ProceduralHuman';
import { soundEngine } from '../audio/soundEngine';
import { formatGameDate } from '../hooks/useGameSave';

interface HotelShortLet2DProps {
  isOpen: boolean;
  hotelId: string;
  gameState: GameState;
  bookedHotel: BookedHotelRecord | null;
  playerGender?: 'MALE' | 'FEMALE';
  equippedOutfitId?: string;
  graphicsQuality?: GraphicsQualityPreset;
  onBookHotel: (hotel: LagosHotelSpec, nights: number, payFrom: 'WALLET' | 'BANK') => boolean;
  onUpdateFloor: (floor: number) => void;
  onCheckOut: () => void;
  onAdvanceTime?: (deltaOrTargetMinutes: number, isAbsoluteTarget?: boolean, advanceDay?: boolean) => void;
  onUpdateNeeds?: (updates: Partial<GameState['needs']>) => void;
  onSpendCash: (amountNaira: number, reason: string) => boolean;
  onOpenPhone: () => void;
  onOpenMap?: () => void;
  onExitToStreet: () => void;
  addFeedMessage?: (msg: string) => void;
  streetHeat?: number;
  onReduceStreetHeat?: (amount: number, reason?: string) => void;
}

export const HotelShortLet2D: React.FC<HotelShortLet2DProps> = ({
  isOpen,
  hotelId,
  gameState,
  bookedHotel,
  playerGender = 'MALE',
  equippedOutfitId = 'lagos_hustler',
  graphicsQuality,
  onBookHotel,
  onUpdateFloor,
  onCheckOut,
  onAdvanceTime,
  onUpdateNeeds,
  onSpendCash,
  onOpenPhone,
  onOpenMap,
  onExitToStreet,
  addFeedMessage,
  streetHeat = 0,
  onReduceStreetHeat,
}) => {
  const hotel = useMemo(
    () => LAGOS_HOTELS.find((h) => h.id === hotelId) || LAGOS_HOTELS[0],
    [hotelId]
  );

  const [selectedNights, setSelectedNights] = useState<number>(1);
  const [payFrom, setPayFrom] = useState<'WALLET' | 'BANK'>('BANK');
  const [currentFloor, setCurrentFloor] = useState<number>(() =>
    bookedHotel && bookedHotel.hotelId === hotel.id
      ? Math.max(1, Math.min(hotel.floors, bookedHotel.currentFloor || 1))
      : 1
  );
  const [statusToast, setStatusToast] = useState<string | null>(null);
  const [isControlsExpanded, setIsControlsExpanded] = useState<boolean>(true);
  const canvasMountRef = useRef<HTMLDivElement | null>(null);
  const avatarTargetRef = useRef<{ x: number; z: number }>({ x: 0, z: 1.5 });
  const isRooftopPoolFloor = hotel.hasRooftopPool && currentFloor === hotel.floors;
  const isBookedHere = Boolean(bookedHotel && bookedHotel.hotelId === hotel.id);
  const curDay = gameState.dayNumber || 1;

  useEffect(() => {
    if (!isOpen) return;
    if (bookedHotel && bookedHotel.hotelId === hotel.id) {
      setCurrentFloor(Math.max(1, Math.min(hotel.floors, bookedHotel.currentFloor || 1)));
    } else {
      setCurrentFloor(1);
    }
  }, [isOpen, hotel.id, hotel.floors, bookedHotel]);

  const showToast = (msg: string) => {
    setStatusToast(msg);
    addFeedMessage?.(msg);
    window.setTimeout(() => {
      setStatusToast((prev) => (prev === msg ? null : prev));
    }, 2800);
  };

  // Interactive 2.5D Isometric Three.js Hotel Floor / Rooftop Pool Scene
  useEffect(() => {
    if (!isOpen) return;
    const container = canvasMountRef.current;
    if (!container) return;

    const width = container.clientWidth || 600;
    const height = container.clientHeight || 420;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(isRooftopPoolFloor ? '#082f49' : '#0f172a');

    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 120);
    camera.position.set(13, 12.5, 13);
    camera.lookAt(0, 0.8, 0);

    const isMobile =
      typeof navigator !== 'undefined' &&
      (/Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent) ||
        (/Macintosh/i.test(navigator.userAgent) && navigator.maxTouchPoints > 1));

    const resolvedQuality = graphicsQuality || getStoredGraphicsQuality();
    const qPreset = GRAPHICS_QUALITY_PRESETS[resolvedQuality] || GRAPHICS_QUALITY_PRESETS.MEDIUM_30FPS;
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
        return;
      }
    }
    if (!renderer.getContext()) {
      try {
        renderer.dispose();
      } catch {}
      return;
    }
    renderer.setClearColor(0x09090b, 1);
    renderer.domElement.style.backgroundColor = '#09090b';
    renderer.setSize(width, height);
    renderer.setPixelRatio(isMobile ? Math.min(1, qPreset.maxPixelRatio) : Math.min(window.devicePixelRatio || 1, qPreset.maxPixelRatio));
    renderer.shadowMap.enabled = false;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;

    let isContextLost = false;
    const onContextLost = (ev: Event) => {
      ev.preventDefault();
      isContextLost = true;
    };
    const onContextRestored = () => {
      isContextLost = false;
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    let envTex: THREE.Texture | null = null;
    if (!isMobile && (resolvedQuality === 'HIGH_45FPS' || resolvedQuality === 'ULTRA_60FPS')) {
      try {
        const pmrem = new THREE.PMREMGenerator(renderer);
        const roomEnv = new RoomEnvironment();
        envTex = pmrem.fromScene(roomEnv, 0.04).texture;
        roomEnv.dispose();
        pmrem.dispose();
        scene.environment = envTex;
      } catch {}
    }

    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const amb = new THREE.AmbientLight(isRooftopPoolFloor ? '#bae6fd' : '#fef3c7', isRooftopPoolFloor ? 1.15 : 0.9);
    scene.add(amb);

    const sun = new THREE.DirectionalLight('#fffbeb', isRooftopPoolFloor ? 1.7 : 1.35);
    sun.position.set(10, 16, 8);
    sun.castShadow = !isMobile && qPreset.shadowsEnabled;
    scene.add(sun);

    const accentHex = hotel.accentHex || '#f59e0b';
    const roomGroup = new THREE.Group();
    scene.add(roomGroup);

    let waterMesh: THREE.Mesh | null = null;

    if (isRooftopPoolFloor) {
      // Rooftop Deck Terrace & Infinity Swimming Pool
      const deckMat = new THREE.MeshStandardMaterial({ color: '#d6d3d1', roughness: 0.72 });
      const deck = new THREE.Mesh(new THREE.BoxGeometry(13, 0.5, 11), deckMat);
      deck.position.set(0, -0.25, 0);
      deck.receiveShadow = true;
      roomGroup.add(deck);

      // Pool basin rim
      const rimMat = new THREE.MeshStandardMaterial({ color: '#0284c7', roughness: 0.35 });
      const rim = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.25, 4.6), rimMat);
      rim.position.set(-1.1, 0.05, -1.2);
      roomGroup.add(rim);

      // Sparkling turquoise water surface
      const waterMat = new THREE.MeshStandardMaterial({
        color: '#22d3ee',
        emissive: '#0891b2',
        emissiveIntensity: 0.38,
        roughness: 0.12,
        metalness: 0.25,
        transparent: true,
        opacity: 0.88,
      });
      waterMesh = new THREE.Mesh(new THREE.BoxGeometry(6.6, 0.26, 4.0), waterMat);
      waterMesh.position.set(-1.1, 0.09, -1.2);
      roomGroup.add(waterMesh);

      // Glass safety balustrade
      const glassMat = new THREE.MeshStandardMaterial({
        color: '#bae6fd',
        transparent: true,
        opacity: 0.42,
        roughness: 0.1,
      });
      const backGlass = new THREE.Mesh(new THREE.BoxGeometry(13, 1.1, 0.12), glassMat);
      backGlass.position.set(0, 0.55, -5.4);
      roomGroup.add(backGlass);
      const leftGlass = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.1, 11), glassMat);
      leftGlass.position.set(-6.4, 0.55, 0);
      roomGroup.add(leftGlass);

      // Sun Loungers + Parasols
      const loungerMat = new THREE.MeshStandardMaterial({ color: '#fafaf9', roughness: 0.5 });
      const woodMat = new THREE.MeshStandardMaterial({ color: '#78350f', roughness: 0.7 });
      for (let i = 0; i < 2; i++) {
        const lx = 3.8;
        const lz = -2.4 + i * 2.5;
        const lounger = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.25, 0.95), loungerMat);
        lounger.position.set(lx, 0.22, lz);
        lounger.castShadow = true;
        roomGroup.add(lounger);
      }

      // Poolside Cabana Bar
      const barCounter = new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.05, 1.1), woodMat);
      barCounter.position.set(1.5, 0.52, 3.6);
      barCounter.castShadow = true;
      roomGroup.add(barCounter);
      const barTop = new THREE.Mesh(
        new THREE.BoxGeometry(3.6, 0.12, 1.25),
        new THREE.MeshStandardMaterial({ color: accentHex, roughness: 0.35 })
      );
      barTop.position.set(1.5, 1.08, 3.6);
      roomGroup.add(barTop);

      // Umbrella canopy
      const pole = new THREE.Mesh(
        new THREE.CylinderGeometry(0.06, 0.06, 2.5, 8),
        new THREE.MeshStandardMaterial({ color: '#e2e8f0', metalness: 0.6 })
      );
      pole.position.set(4.1, 1.25, -1.1);
      roomGroup.add(pole);
      const canopy = new THREE.Mesh(
        new THREE.ConeGeometry(1.6, 0.6, 8),
        new THREE.MeshStandardMaterial({ color: accentHex, roughness: 0.6 })
      );
      canopy.position.set(4.1, 2.5, -1.1);
      roomGroup.add(canopy);
    } else {
      // Luxury / Budget Hotel Floor Suite
      const isLuxury = hotel.nightlyRateNaira >= 45000;
      const floorColor = isLuxury ? '#451a03' : '#334155';
      const wallColor = isLuxury ? '#fef3c7' : '#e2e8f0';

      const floor = new THREE.Mesh(
        new THREE.BoxGeometry(11.5, 0.4, 9.5),
        new THREE.MeshStandardMaterial({ color: floorColor, roughness: 0.65 })
      );
      floor.position.set(0, -0.2, 0);
      floor.receiveShadow = true;
      roomGroup.add(floor);

      const wallMat = new THREE.MeshStandardMaterial({ color: wallColor, roughness: 0.85 });
      const backWall = new THREE.Mesh(new THREE.BoxGeometry(11.5, 3.4, 0.25), wallMat);
      backWall.position.set(0, 1.7, -4.65);
      roomGroup.add(backWall);

      const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.25, 3.4, 9.5), wallMat);
      leftWall.position.set(-5.65, 1.7, 0);
      roomGroup.add(leftWall);

      // Hotel Bed
      const frame = new THREE.Mesh(
        new THREE.BoxGeometry(3.2, 0.45, 2.5),
        new THREE.MeshStandardMaterial({ color: '#451a03', roughness: 0.6 })
      );
      frame.position.set(-2.9, 0.22, -2.3);
      frame.castShadow = true;
      roomGroup.add(frame);

      const mattress = new THREE.Mesh(
        new THREE.BoxGeometry(3.0, 0.38, 2.3),
        new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.7 })
      );
      mattress.position.set(-2.9, 0.56, -2.3);
      roomGroup.add(mattress);

      const blanket = new THREE.Mesh(
        new THREE.BoxGeometry(2.1, 0.4, 2.32),
        new THREE.MeshStandardMaterial({ color: accentHex, roughness: 0.75 })
      );
      blanket.position.set(-2.45, 0.58, -2.3);
      roomGroup.add(blanket);

      // Smart TV Console
      const tvStand = new THREE.Mesh(
        new THREE.BoxGeometry(2.4, 0.65, 0.6),
        new THREE.MeshStandardMaterial({ color: '#1c1917', roughness: 0.5 })
      );
      tvStand.position.set(2.5, 0.32, -4.1);
      roomGroup.add(tvStand);

      const tvScreen = new THREE.Mesh(
        new THREE.BoxGeometry(2.1, 1.15, 0.08),
        new THREE.MeshStandardMaterial({
          color: '#0f172a',
          emissive: '#0284c7',
          emissiveIntensity: 0.45,
        })
      );
      tvScreen.position.set(2.5, 1.45, -4.25);
      roomGroup.add(tvScreen);

      // En-Suite Bathroom Partition & Bathtub / Shower
      const bathWall = new THREE.Mesh(
        new THREE.BoxGeometry(0.2, 2.8, 3.6),
        new THREE.MeshStandardMaterial({ color: '#cbd5e1', roughness: 0.5 })
      );
      bathWall.position.set(1.8, 1.4, 2.7);
      roomGroup.add(bathWall);

      const tub = new THREE.Mesh(
        new THREE.BoxGeometry(2.1, 0.6, 1.15),
        new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.2 })
      );
      tub.position.set(3.8, 0.3, 3.3);
      roomGroup.add(tub);

      // Lounge Rug
      const rug = new THREE.Mesh(
        new THREE.BoxGeometry(3.4, 0.04, 2.4),
        new THREE.MeshStandardMaterial({ color: accentHex, roughness: 0.9 })
      );
      rug.position.set(-0.2, 0.03, 1.6);
      roomGroup.add(rug);
    }

    // Player Avatar
    const playerOutfit = PLAYER_OUTFITS.find((o) => o.id === equippedOutfitId);
    const human = buildStylizedHuman({
      gender: playerGender,
      outfit: playerOutfit,
      scale: 0.92,
    });
    human.position.set(avatarTargetRef.current.x, 0, avatarTargetRef.current.z);
    scene.add(human);

    const leftLeg = human.userData.leftLeg as THREE.Object3D | undefined;
    const rightLeg = human.userData.rightLeg as THREE.Object3D | undefined;

    let rafId = 0;
    let t = 0;
    let lastFrameMs = performance.now();
    const minFrameMs = qPreset.targetFps >= 60 ? 0 : 1000 / qPreset.targetFps;
    const renderLoop = (now: number = performance.now()) => {
      rafId = window.requestAnimationFrame(renderLoop);
      if (minFrameMs > 0 && now - lastFrameMs < minFrameMs * 0.92) {
        return;
      }
      lastFrameMs = now;
      t += 0.016;
      const dx = avatarTargetRef.current.x - human.position.x;
      const dz = avatarTargetRef.current.z - human.position.z;
      const dist = Math.hypot(dx, dz);
      if (dist > 0.08) {
        human.position.x += dx * 0.1;
        human.position.z += dz * 0.1;
        human.rotation.y = Math.atan2(dx, dz);
        if (leftLeg && rightLeg) {
          leftLeg.rotation.x = Math.sin(t * 10) * 0.45;
          rightLeg.rotation.x = -Math.sin(t * 10) * 0.45;
        }
      } else if (leftLeg && rightLeg) {
        leftLeg.rotation.x *= 0.85;
        rightLeg.rotation.x *= 0.85;
      }
      if (waterMesh) {
        waterMesh.position.y = 0.09 + Math.sin(t * 2.2) * 0.015;
      }
      if (!isContextLost) {
        try {
          renderer.render(scene, camera);
        } catch {}
      }
    };
    renderLoop();

    const onResize = () => {
      if (!container || isContextLost) return;
      const w = Math.max(1, container.clientWidth || 600);
      const h = Math.max(1, container.clientHeight || 420);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);
      scene.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const m = obj as THREE.Mesh;
          if (!isSharedHumanResource(m.geometry)) m.geometry?.dispose();
          if (Array.isArray(m.material)) {
            m.material.forEach((mat) => {
              if (!isSharedHumanResource(mat)) mat.dispose();
            });
          } else if (m.material && !isSharedHumanResource(m.material)) {
            m.material.dispose();
          }
        }
      });
      envTex?.dispose();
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
  }, [isOpen, hotel.id, hotel.accentHex, hotel.nightlyRateNaira, isRooftopPoolFloor, playerGender, equippedOutfitId, graphicsQuality]);

  if (!isOpen) return null;

  const totalCost = hotel.nightlyRateNaira * selectedNights;
  const availFunds = payFrom === 'BANK' ? (gameState.bankBalanceNaira || 0) : gameState.walletNaira;

  const handleFloorChange = (nextFloor: number) => {
    const clamped = Math.max(1, Math.min(hotel.floors, nextFloor));
    setCurrentFloor(clamped);
    onUpdateFloor(clamped);
    soundEngine.playCoin();
    if (hotel.hasRooftopPool && clamped === hotel.floors) {
      avatarTargetRef.current = { x: 1.4, z: 1.8 };
      showToast(`🏊 Elevator arrived at Floor ${clamped} — Rooftop Infinity Pool Deck!`);
    } else {
      avatarTargetRef.current = { x: 0, z: 1.5 };
      showToast(`🛗 Floor ${clamped} of ${hotel.floors} — Executive Suite`);
    }
  };

  const handleRoomSleep = () => {
    if (!isBookedHere) {
      showToast('🔑 Check in at reception first before resting in a suite!');
      return;
    }
    avatarTargetRef.current = { x: -2.9, z: -2.0 };
    soundEngine.playUpgradeChime();
    onUpdateNeeds?.({
      energy: 100,
      hygiene: Math.min(100, (gameState.needs?.hygiene ?? 70) + 15),
      fun: Math.min(100, (gameState.needs?.fun ?? 65) + 18),
    });
    onAdvanceTime?.(480, true, true);
    if (streetHeat > 0) {
      onReduceStreetHeat?.(28, `${hotel.name} Suite Lay Low`);
    }
    showToast(`🛏️ Slept well at ${hotel.name} Floor ${currentFloor}! Energy 100%${streetHeat > 0 ? ' · -28 Heat' : ''}.`);
  };

  const handleSwimPool = () => {
    if (!isBookedHere) {
      showToast('🔑 Book a room at this hotel to access the Rooftop Pool!');
      return;
    }
    avatarTargetRef.current = { x: -1.1, z: -1.0 };
    soundEngine.playCoin();
    onUpdateNeeds?.({
      fun: 100,
      hygiene: 100,
      energy: Math.min(100, (gameState.needs?.energy ?? 70) + 22),
      social: Math.min(100, (gameState.needs?.social ?? 65) + 15),
    });
    onAdvanceTime?.(45, false, false);
    if (streetHeat > 0) {
      onReduceStreetHeat?.(12, 'Rooftop Pool De-Stress');
    }
    showToast(`🏊 Rooftop Pool Swim! Fun 100%, Hygiene 100%, +22% Energy${streetHeat > 0 ? ' · -12 Heat' : ''}!`);
  };

  const handleRoomService = () => {
    if (!isBookedHere) {
      showToast('🔑 Check in first to order Room Service.');
      return;
    }
    const mealCost = hotel.nightlyRateNaira >= 45000 ? 6500 : 2800;
    if (!onSpendCash(mealCost, `Hotel Room Service (${hotel.name})`)) {
      showToast(`⚠️ Need ₦${mealCost.toLocaleString()} for Room Service!`);
      return;
    }
    avatarTargetRef.current = { x: 1.5, z: 2.2 };
    soundEngine.playCoin();
    onUpdateNeeds?.({
      hunger: 100,
      energy: Math.min(100, (gameState.needs?.energy ?? 70) + 25),
      fun: Math.min(100, (gameState.needs?.fun ?? 60) + 12),
    });
    showToast(`🍽️ Room Service delivered! Hunger 100% (-₦${mealCost.toLocaleString()})`);
  };

  const handleHotShower = () => {
    if (!isBookedHere) {
      showToast('🔑 Book a room first to use the suite shower.');
      return;
    }
    avatarTargetRef.current = { x: 3.5, z: 2.8 };
    soundEngine.playCoin();
    onUpdateNeeds?.({
      hygiene: 100,
      bladder: 100,
      energy: Math.min(100, (gameState.needs?.energy ?? 75) + 10),
    });
    showToast('🚿 Hot suite shower! Hygiene 100% & Bladder 100%!');
  };

  const handleWatchCable = () => {
    if (!isBookedHere) {
      showToast('🔑 Book a room first.');
      return;
    }
    avatarTargetRef.current = { x: 2.2, z: -2.4 };
    soundEngine.playCoin();
    onUpdateNeeds?.({
      fun: Math.min(100, (gameState.needs?.fun ?? 55) + 32),
      energy: Math.min(100, (gameState.needs?.energy ?? 75) + 8),
    });
    onAdvanceTime?.(30, false, false);
    showToast('📺 Relaxed with DSTV & Premier League highlights (+32% Fun)!');
  };

  return (
    <div className="fixed inset-0 z-[95] bg-stone-950 text-stone-100 flex flex-col overflow-hidden select-none">
      {/* Top Floating Pill HUD Bar (Matches PlayerHome2D layout) */}
      <div className="px-3 py-2.5 bg-stone-950/95 border-b border-stone-800 flex flex-wrap items-center justify-between gap-2 z-20 shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={onExitToStreet}
            className="px-2.5 py-1.5 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-200 text-xs font-bold flex items-center gap-1 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Street</span>
          </button>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="font-black text-xs sm:text-sm font-['Bungee'] text-amber-300 truncate">
                {hotel.name}
              </span>
              <span className="px-1.5 py-0.5 rounded bg-stone-800 text-[10px] font-mono text-sky-300">
                {hotel.floors}F
              </span>
              {hotel.hasRooftopPool && (
                <span className="px-1.5 py-0.5 rounded bg-cyan-500/20 border border-cyan-400/50 text-[10px] font-mono text-cyan-300 font-bold">
                  🏊 Rooftop Pool
                </span>
              )}
            </div>
            <div className="text-[10px] font-mono text-stone-400 truncate">
              {hotel.district} · Floor {currentFloor}/{hotel.floors}
              {isBookedHere && bookedHotel ? ` · Checked in until ${formatGameDate(bookedHotel.checkOutDay, 'short')}` : ' · Front Desk Lobby'}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5 flex-wrap">
          <div className="px-2.5 py-1 rounded-xl bg-stone-900 border border-stone-800 text-[11px] font-mono flex items-center gap-1">
            <Clock className="w-3 h-3 text-amber-400" />
            <span>{gameState.shiftClockDisplay || '08:00 AM'}</span>
          </div>
          <div className="px-2.5 py-1 rounded-xl bg-stone-900 border border-emerald-500/30 text-[11px] font-mono font-bold text-emerald-400">
            💵 ₦{gameState.walletNaira.toLocaleString()}
          </div>
          <div className="px-2.5 py-1 rounded-xl bg-stone-900 border border-sky-500/30 text-[11px] font-mono font-bold text-sky-300">
            🏦 ₦{(gameState.bankBalanceNaira || 0).toLocaleString()}
          </div>
          <button
            type="button"
            onClick={onOpenPhone}
            className="p-2 rounded-xl bg-violet-400 hover:bg-violet-300 text-stone-950 cursor-pointer"
            title="Open Smartphone"
          >
            <Smartphone className="w-4 h-4" />
          </button>
          {onOpenMap && (
            <button
              type="button"
              onClick={onOpenMap}
              className="p-2 rounded-xl bg-stone-800 hover:bg-stone-700 text-amber-300 cursor-pointer"
              title="Open Lagos Map"
            >
              <MapPin className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Main Isometric 2.5D Hotel Canvas */}
      <div className="relative flex-1 min-h-0 bg-stone-950">
        <div ref={canvasMountRef} className="w-full h-full" />

        {/* Floor Elevator Selector Rail (Left Side) */}
        <div className="absolute left-3 top-3 z-20 flex flex-col gap-1 bg-stone-950/90 border border-stone-700 rounded-2xl p-1.5 shadow-2xl">
          <div className="text-[9px] font-mono font-black text-amber-300 text-center px-1 uppercase">
            Lift
          </div>
          <button
            type="button"
            disabled={currentFloor >= hotel.floors}
            onClick={() => handleFloorChange(currentFloor + 1)}
            className="p-1.5 rounded-xl bg-stone-800 hover:bg-stone-700 disabled:opacity-35 text-white cursor-pointer flex items-center justify-center"
          >
            <ChevronUp className="w-4 h-4" />
          </button>
          <div className="flex flex-col-reverse gap-1 max-h-[210px] overflow-y-auto px-0.5">
            {Array.from({ length: hotel.floors }, (_, i) => i + 1).map((fl) => {
              const isPoolFl = hotel.hasRooftopPool && fl === hotel.floors;
              const active = fl === currentFloor;
              return (
                <button
                  key={fl}
                  type="button"
                  onClick={() => handleFloorChange(fl)}
                  className={`px-2 py-1 rounded-lg text-[10px] font-mono font-black transition cursor-pointer flex items-center justify-center gap-1 ${
                    active
                      ? isPoolFl
                        ? 'bg-cyan-400 text-stone-950'
                        : 'bg-amber-400 text-stone-950'
                      : 'bg-stone-900 text-stone-300 hover:bg-stone-800'
                  }`}
                >
                  <span>{fl}F</span>
                  {isPoolFl && <span>🏊</span>}
                </button>
              );
            })}
          </div>
          <button
            type="button"
            disabled={currentFloor <= 1}
            onClick={() => handleFloorChange(currentFloor - 1)}
            className="p-1.5 rounded-xl bg-stone-800 hover:bg-stone-700 disabled:opacity-35 text-white cursor-pointer flex items-center justify-center"
          >
            <ChevronDown className="w-4 h-4" />
          </button>
        </div>

        {/* Status Toast */}
        {statusToast && (
          <div className="absolute top-3 left-1/2 -translate-x-1/2 z-30 px-4 py-2 rounded-2xl bg-stone-950/95 border-2 border-amber-400 text-amber-200 text-xs font-bold shadow-2xl text-center max-w-md">
            {statusToast}
          </div>
        )}

        {/* Reception Booking Overlay if not checked in */}
        {!isBookedHere && (
          <div className="absolute right-3 top-3 z-20 w-[300px] sm:w-[330px] bg-stone-950/95 border-2 border-amber-400 rounded-3xl p-4 shadow-2xl space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="text-[10px] font-mono font-black text-amber-400 uppercase">
                  Short-Let &amp; Hotel Check-In
                </div>
                <h3 className="text-sm font-black text-white">{hotel.name}</h3>
                <p className="text-[11px] text-stone-400 mt-0.5">{hotel.tagline}</p>
              </div>
              <Building2 className="w-5 h-5 text-amber-400 shrink-0" />
            </div>

            <div className="grid grid-cols-3 gap-1.5 text-[11px] font-mono">
              {[1, 2, 5].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setSelectedNights(n)}
                  className={`py-1.5 rounded-xl border font-bold cursor-pointer ${
                    selectedNights === n
                      ? 'bg-amber-400 border-amber-300 text-stone-950'
                      : 'bg-stone-900 border-stone-800 text-stone-300'
                  }`}
                >
                  {n} Night{n > 1 ? 's' : ''}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-1.5 text-[11px] font-mono">
              <button
                type="button"
                onClick={() => setPayFrom('BANK')}
                className={`py-1.5 rounded-xl border font-bold cursor-pointer ${
                  payFrom === 'BANK'
                    ? 'bg-sky-400 border-sky-300 text-stone-950'
                    : 'bg-stone-900 border-stone-800 text-stone-300'
                }`}
              >
                🏦 Bank Transfer
              </button>
              <button
                type="button"
                onClick={() => setPayFrom('WALLET')}
                className={`py-1.5 rounded-xl border font-bold cursor-pointer ${
                  payFrom === 'WALLET'
                    ? 'bg-emerald-400 border-emerald-300 text-stone-950'
                    : 'bg-stone-900 border-stone-800 text-stone-300'
                }`}
              >
                💵 Cash
              </button>
            </div>

            <div className="bg-stone-900 border border-stone-800 rounded-xl p-2.5 flex items-center justify-between text-xs font-mono">
              <span className="text-stone-400">₦{hotel.nightlyRateNaira.toLocaleString()}/night × {selectedNights}</span>
              <span className="font-black text-amber-300">₦{totalCost.toLocaleString()}</span>
            </div>

            <button
              type="button"
              disabled={availFunds < totalCost}
              onClick={() => {
                const ok = onBookHotel(hotel, selectedNights, payFrom);
                if (ok) {
                  showToast(`🔑 Checked into ${hotel.name} (${selectedNights} night${selectedNights > 1 ? 's' : ''})! Explore all ${hotel.floors} floors!`);
                }
              }}
              className="w-full py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 disabled:bg-stone-800 disabled:text-stone-500 text-stone-950 font-black font-['Bungee'] text-xs cursor-pointer"
            >
              {availFunds >= totalCost
                ? `BOOK & CHECK IN · ₦${totalCost.toLocaleString()}`
                : 'INSUFFICIENT FUNDS'}
            </button>
          </div>
        )}
      </div>

      {/* Bottom Interactive Hotel Actions Dock */}
      <div className="bg-stone-950 border-t border-stone-800 px-3 py-2.5 shrink-0 z-20 space-y-2">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-3 text-[11px] font-mono text-stone-300 overflow-x-auto">
            <span>⚡ Energy {Math.round(gameState.needs?.energy ?? 100)}%</span>
            <span>🍖 Hunger {Math.round(gameState.needs?.hunger ?? 100)}%</span>
            <span>🧼 Hygiene {Math.round(gameState.needs?.hygiene ?? 100)}%</span>
            <span>🎉 Fun {Math.round(gameState.needs?.fun ?? 100)}%</span>
          </div>
          <button
            type="button"
            onClick={() => setIsControlsExpanded((v) => !v)}
            className="px-2 py-1 rounded-lg bg-stone-900 border border-stone-700 text-[10px] font-mono text-stone-300 cursor-pointer shrink-0"
          >
            {isControlsExpanded ? 'Hide Actions' : 'Room Actions'}
          </button>
        </div>

        {isControlsExpanded && (
          <div className="flex flex-wrap items-center gap-2">
            {isRooftopPoolFloor ? (
              <button
                type="button"
                onClick={handleSwimPool}
                className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-cyan-400 to-sky-400 hover:from-cyan-300 hover:to-sky-300 text-stone-950 font-black text-xs flex items-center gap-1.5 cursor-pointer shadow-lg"
              >
                <Waves className="w-4 h-4" />
                <span>Swim Rooftop Pool (-12 Heat)</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={handleRoomSleep}
                className="px-3.5 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-stone-950 font-black text-xs flex items-center gap-1.5 cursor-pointer shadow-lg"
              >
                <Bed className="w-4 h-4" />
                <span>Sleep &amp; Next Morning (Day {curDay + 1} · -28 Heat)</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleHotShower}
              className="px-3 py-2 rounded-xl bg-stone-800 hover:bg-stone-700 border border-stone-700 text-sky-300 font-bold text-xs flex items-center gap-1.5 cursor-pointer"
            >
              <Droplets className="w-3.5 h-3.5" />
              <span>Hot Shower</span>
            </button>

            <button
              type="button"
              onClick={handleRoomService}
              className="px-3 py-2 rounded-xl bg-stone-800 hover:bg-stone-700 border border-stone-700 text-emerald-300 font-bold text-xs flex items-center gap-1.5 cursor-pointer"
            >
              <Utensils className="w-3.5 h-3.5" />
              <span>Room Service (₦{(hotel.nightlyRateNaira >= 45000 ? 6500 : 2800).toLocaleString()})</span>
            </button>

            <button
              type="button"
              onClick={handleWatchCable}
              className="px-3 py-2 rounded-xl bg-stone-800 hover:bg-stone-700 border border-stone-700 text-purple-300 font-bold text-xs flex items-center gap-1.5 cursor-pointer"
            >
              <Tv className="w-3.5 h-3.5" />
              <span>Cable TV</span>
            </button>

            {hotel.hasRooftopPool && !isRooftopPoolFloor && (
              <button
                type="button"
                onClick={() => handleFloorChange(hotel.floors)}
                className="px-3 py-2 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-400/50 text-cyan-200 font-bold text-xs flex items-center gap-1.5 cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Go to Rooftop Pool ({hotel.floors}F)</span>
              </button>
            )}

            {isBookedHere && (
              <button
                type="button"
                onClick={() => {
                  onCheckOut();
                  showToast(`Checked out of ${hotel.name}.`);
                }}
                className="px-3 py-2 rounded-xl bg-rose-950/70 hover:bg-rose-900 border border-rose-500/40 text-rose-200 font-bold text-xs flex items-center gap-1.5 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Check Out</span>
              </button>
            )}

            <button
              type="button"
              onClick={onExitToStreet}
              className="ml-auto px-4 py-2 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-stone-950 font-black font-['Bungee'] text-xs flex items-center gap-1.5 cursor-pointer"
            >
              <Car className="w-4 h-4" />
              <span>Back to Lagos Street</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
