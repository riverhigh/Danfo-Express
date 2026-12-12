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

  // Procedural SRGB CanvasTexture helper for crisp hotel interiors & rooftop pool decks
  const makeHotelTexture = (
    w: number,
    h: number,
    draw: (ctx: CanvasRenderingContext2D, cw: number, ch: number) => void,
    repeatX = 1,
    repeatY = 1
  ): THREE.CanvasTexture => {
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d')!;
    draw(ctx, w, h);
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    if (repeatX !== 1 || repeatY !== 1) {
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(repeatX, repeatY);
    }
    tex.anisotropy = 4;
    tex.needsUpdate = true;
    return tex;
  };

  // Interactive 3D Isometric Three.js Hotel Floor / Rooftop Pool Scene
  useEffect(() => {
    if (!isOpen) return;
    const container = canvasMountRef.current;
    if (!container) return;

    const width = container.clientWidth || 600;
    const height = container.clientHeight || 420;

    const texturesToDispose: THREE.Texture[] = [];
    const backdropTex = makeHotelTexture(4, 256, (ctx, w, h) => {
      const grad = ctx.createLinearGradient(0, 0, 0, h);
      if (isRooftopPoolFloor) {
        grad.addColorStop(0, '#072440');
        grad.addColorStop(0.55, '#0c3b62');
        grad.addColorStop(1, '#0b1e36');
      } else {
        grad.addColorStop(0, '#0b1124');
        grad.addColorStop(0.55, '#131d3b');
        grad.addColorStop(1, '#090f22');
      }
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
    });
    texturesToDispose.push(backdropTex);

    const scene = new THREE.Scene();
    scene.background = backdropTex;

    const camera = new THREE.PerspectiveCamera(35, width / height, 0.1, 120);
    const syncCameraFraming = (w: number, h: number) => {
      const asp = w / Math.max(1, h);
      const distScale = asp < 1 ? Math.min(1.38, 1 / Math.max(0.72, asp)) : 1;
      camera.position.set(12.2 * distScale, 11.2 * distScale, 12.2 * distScale);
      camera.lookAt(0, 0.85, 0);
      camera.aspect = asp;
      camera.updateProjectionMatrix();
    };
    syncCameraFraming(width, height);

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
        backdropTex.dispose();
        return;
      }
    }
    if (!renderer.getContext()) {
      try {
        renderer.dispose();
      } catch {}
      backdropTex.dispose();
      return;
    }
    renderer.setClearColor(0x09090b, 1);
    renderer.domElement.style.backgroundColor = '#09090b';
    renderer.setSize(width, height);
    renderer.setPixelRatio(
      isMobile ? Math.min(1.25, qPreset.maxPixelRatio) : Math.min(window.devicePixelRatio || 1, qPreset.maxPixelRatio)
    );
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.shadowMap.enabled = !isMobile && qPreset.shadowsEnabled;
    if (renderer.shadowMap.enabled) {
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    }
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;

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
        scene.environmentIntensity = 0.58;
      } catch {}
    }

    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const amb = new THREE.AmbientLight(isRooftopPoolFloor ? '#bae6fd' : '#fde68a', isRooftopPoolFloor ? 1.05 : 0.78);
    scene.add(amb);

    const hemi = new THREE.HemisphereLight(
      isRooftopPoolFloor ? '#e0f2fe' : '#fffbeb',
      isRooftopPoolFloor ? '#0f172a' : '#334155',
      0.82
    );
    scene.add(hemi);

    const sun = new THREE.DirectionalLight('#fffbeb', isRooftopPoolFloor ? 1.65 : 1.32);
    sun.position.set(10, 16, 9);
    sun.castShadow = renderer.shadowMap.enabled;
    if (sun.castShadow) {
      sun.shadow.mapSize.set(1024, 1024);
      sun.shadow.bias = -0.0006;
    }
    scene.add(sun);

    const accentHex = hotel.accentHex || '#f59e0b';
    const roomGroup = new THREE.Group();
    scene.add(roomGroup);

    let waterMesh: THREE.Mesh | null = null;

    if (isRooftopPoolFloor) {
      // Travertine Stone Rooftop Deck Texture
      const travertineTex = makeHotelTexture(256, 256, (ctx, w, h) => {
        ctx.fillStyle = '#d6d3d1';
        ctx.fillRect(0, 0, w, h);
        const s = 64;
        for (let y = 0; y < h; y += s) {
          for (let x = 0; x < w; x += s) {
            const v = 204 + (((x * 13 + y * 23) % 18) - 9);
            ctx.fillStyle = `rgb(${v + 4}, ${v}, ${v - 5})`;
            ctx.fillRect(x + 2, y + 2, s - 4, s - 4);
            ctx.strokeStyle = 'rgba(120, 113, 108, 0.25)';
            ctx.lineWidth = 2;
            ctx.strokeRect(x + 1, y + 1, s - 2, s - 2);
          }
        }
      }, 4, 4);
      const teakTex = makeHotelTexture(256, 256, (ctx, w, h) => {
        ctx.fillStyle = '#78350f';
        ctx.fillRect(0, 0, w, h);
        for (let y = 0; y < h; y += 24) {
          const v = 105 + ((y * 7) % 26);
          ctx.fillStyle = `rgb(${v + 24}, ${Math.round(v * 0.56)}, 20)`;
          ctx.fillRect(0, y + 2, w, 20);
        }
      }, 2, 2);
      const mosaicTex = makeHotelTexture(256, 256, (ctx, w, h) => {
        ctx.fillStyle = '#0891b2';
        ctx.fillRect(0, 0, w, h);
        const s = 16;
        for (let y = 0; y < h; y += s) {
          for (let x = 0; x < w; x += s) {
            const c = 190 + ((x * 7 + y * 13) % 45);
            ctx.fillStyle = `rgb(18, ${Math.min(242, c - 10)}, ${Math.min(255, c)})`;
            ctx.fillRect(x + 1, y + 1, s - 2, s - 2);
          }
        }
      }, 4, 3);
      texturesToDispose.push(travertineTex, teakTex, mosaicTex);

      const deckMat = new THREE.MeshStandardMaterial({ map: travertineTex, roughness: 0.65 });
      const teakMat = new THREE.MeshStandardMaterial({ map: teakTex, roughness: 0.55 });
      const copingMat = new THREE.MeshStandardMaterial({ color: '#f5f5f4', roughness: 0.35 });
      const chromeMat = new THREE.MeshStandardMaterial({ color: '#e2e8f0', metalness: 0.88, roughness: 0.18 });
      const accentMat = new THREE.MeshStandardMaterial({ color: accentHex, roughness: 0.35 });

      // Main Terrace Slab + Dark Architectural Fascia Rim
      const terraceBase = new THREE.Mesh(new THREE.BoxGeometry(13.4, 0.32, 11.4), new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.6 }));
      terraceBase.position.set(0, -0.34, 0);
      const deck = new THREE.Mesh(new THREE.BoxGeometry(13.0, 0.24, 11.0), deckMat);
      deck.position.set(0, -0.06, 0);
      deck.receiveShadow = true;
      roomGroup.add(terraceBase, deck);

      // Teak Sun Deck Platform on East/Front Side
      const sunDeck = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.08, 9.2), teakMat);
      sunDeck.position.set(3.9, 0.08, 0.2);
      sunDeck.receiveShadow = true;
      roomGroup.add(sunDeck);

      // Pool Coping Rim & Mosaic Basin
      const coping = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.2, 5.2), copingMat);
      coping.position.set(-1.6, 0.08, -1.2);
      const poolBasinFloor = new THREE.Mesh(
        new THREE.PlaneGeometry(6.5, 4.5),
        new THREE.MeshStandardMaterial({ map: mosaicTex, roughness: 0.25 })
      );
      poolBasinFloor.rotation.x = -Math.PI / 2;
      poolBasinFloor.position.set(-1.6, 0.14, -1.2);
      roomGroup.add(coping, poolBasinFloor);

      // Sparkling Turquoise Pool Water
      const waterMat = new THREE.MeshStandardMaterial({
        map: mosaicTex,
        color: '#22d3ee',
        emissive: '#0891b2',
        emissiveIntensity: 0.42,
        roughness: 0.08,
        metalness: 0.25,
        transparent: true,
        opacity: 0.84,
      });
      waterMesh = new THREE.Mesh(new THREE.PlaneGeometry(6.5, 4.5), waterMat);
      waterMesh.rotation.x = -Math.PI / 2;
      waterMesh.position.set(-1.6, 0.21, -1.2);
      roomGroup.add(waterMesh);

      // Pool Stainless Steel Ladder
      [-0.35, 0.15].forEach((lz) => {
        const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.65, 8), chromeMat);
        rail.position.set(1.65, 0.38, -1.2 + lz);
        roomGroup.add(rail);
      });

      // Underwater Pool Glow Point Light
      const poolGlow = new THREE.PointLight('#22d3ee', 2.4, 9);
      poolGlow.position.set(-1.6, 0.85, -1.2);
      roomGroup.add(poolGlow);

      // Open Glass Balustrade with Chrome Posts & Handrail (Back + Left edges for clear camera sightlines)
      const glassMat = new THREE.MeshStandardMaterial({
        color: '#bae6fd',
        transparent: true,
        opacity: 0.36,
        roughness: 0.08,
        metalness: 0.15,
      });
      const backGlass = new THREE.Mesh(new THREE.BoxGeometry(12.9, 1.0, 0.08), glassMat);
      backGlass.position.set(0, 0.56, -5.42);
      const backCap = new THREE.Mesh(new THREE.BoxGeometry(13.0, 0.06, 0.12), chromeMat);
      backCap.position.set(0, 1.08, -5.42);
      const leftGlass = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.0, 10.9), glassMat);
      leftGlass.position.set(-6.42, 0.56, 0);
      const leftCap = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.06, 11.0), chromeMat);
      leftCap.position.set(-6.42, 1.08, 0);
      roomGroup.add(backGlass, backCap, leftGlass, leftCap);

      [-6.42, -2.15, 2.15, 6.42].forEach((px) => {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.09, 1.08, 0.09), chromeMat);
        post.position.set(px, 0.56, -5.42);
        roomGroup.add(post);
      });
      [-1.8, 1.8, 5.42].forEach((pz) => {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.09, 1.08, 0.09), chromeMat);
        post.position.set(-6.42, 0.56, pz);
        roomGroup.add(post);
      });

      // Reclined Sun Loungers with Rolled Towels + Center Parasol
      const loungerMat = new THREE.MeshStandardMaterial({ color: '#fafaf9', roughness: 0.48 });
      const teakFrameMat = new THREE.MeshStandardMaterial({ color: '#78350f', roughness: 0.65 });
      [-2.6, 0.2].forEach((lz) => {
        const base = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.14, 0.92), teakFrameMat);
        base.position.set(3.9, 0.19, lz);
        base.castShadow = true;
        const cushion = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.12, 0.82), loungerMat);
        cushion.position.set(3.65, 0.3, lz);
        const backrest = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.12, 0.82), loungerMat);
        backrest.position.set(4.58, 0.45, lz);
        backrest.rotation.z = 0.45;
        const towel = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.58, 10), accentMat);
        towel.rotation.x = Math.PI / 2;
        towel.position.set(4.48, 0.56, lz);
        roomGroup.add(base, cushion, backrest, towel);
      });

      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 2.55, 10), chromeMat);
      pole.position.set(4.0, 1.32, -1.2);
      const canopy = new THREE.Mesh(new THREE.ConeGeometry(1.7, 0.55, 10), accentMat);
      canopy.position.set(4.0, 2.58, -1.2);
      canopy.castShadow = true;
      roomGroup.add(pole, canopy);

      // Poolside Cabana Bar & Barstools
      const barCounter = new THREE.Mesh(new THREE.BoxGeometry(3.8, 1.02, 1.05), teakMat);
      barCounter.position.set(-1.5, 0.54, 3.6);
      barCounter.castShadow = true;
      const barTop = new THREE.Mesh(new THREE.BoxGeometry(4.0, 0.1, 1.28), copingMat);
      barTop.position.set(-1.5, 1.08, 3.6);
      const barAccent = new THREE.Mesh(new THREE.BoxGeometry(3.82, 0.16, 1.08), accentMat);
      barAccent.position.set(-1.5, 0.94, 3.6);
      roomGroup.add(barCounter, barTop, barAccent);

      [-2.7, -1.5, -0.3].forEach((sx) => {
        const stoolStem = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.16, 0.66, 10), chromeMat);
        stoolStem.position.set(sx, 0.36, 2.55);
        const stoolSeat = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.2, 0.08, 14), accentMat);
        stoolSeat.position.set(sx, 0.7, 2.55);
        roomGroup.add(stoolStem, stoolSeat);
      });

      // Corner Potted Palms
      [
        [-5.6, -4.6],
        [5.6, -4.6],
        [-5.6, 4.4],
      ].forEach(([px, pz]) => {
        const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.24, 0.52, 10), copingMat);
        pot.position.set(px, 0.3, pz);
        const foliage = new THREE.Mesh(new THREE.DodecahedronGeometry(0.48, 1), new THREE.MeshStandardMaterial({ color: '#15803d', roughness: 0.72 }));
        foliage.position.set(px, 0.85, pz);
        roomGroup.add(pot, foliage);
      });
    } else {
      // Luxury / Standard Hotel Suite
      const isLuxury = hotel.nightlyRateNaira >= 45000;

      const floorTex = makeHotelTexture(256, 256, (ctx, w, h) => {
        if (isLuxury) {
          ctx.fillStyle = '#e7e5e4';
          ctx.fillRect(0, 0, w, h);
          const s = 64;
          for (let y = 0; y < h; y += s) {
            for (let x = 0; x < w; x += s) {
              const v = 226 + (((x * 11 + y * 17) % 16) - 8);
              ctx.fillStyle = `rgb(${v}, ${v - 3}, ${v - 8})`;
              ctx.fillRect(x + 1, y + 1, s - 2, s - 2);
            }
          }
          ctx.strokeStyle = 'rgba(180, 150, 105, 0.24)';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(0, 40);
          ctx.bezierCurveTo(90, 90, 160, 10, 256, 75);
          ctx.moveTo(20, 220);
          ctx.bezierCurveTo(100, 160, 175, 240, 256, 170);
          ctx.stroke();
        } else {
          ctx.fillStyle = '#78350f';
          ctx.fillRect(0, 0, w, h);
          for (let y = 0; y < h; y += 22) {
            const v = 112 + ((y * 5) % 28);
            ctx.fillStyle = `rgb(${v + 24}, ${Math.round(v * 0.58)}, 24)`;
            ctx.fillRect(0, y + 1, w, 20);
          }
        }
      }, 3, 3);

      const wallTex = makeHotelTexture(256, 256, (ctx, w, h) => {
        ctx.fillStyle = isLuxury ? '#faf5eb' : '#e2e8f0';
        ctx.fillRect(0, 0, w, h);
        for (let i = 0; i < 900; i++) {
          const px = (i * 73) % w;
          const py = (i * 139) % h;
          ctx.fillStyle = 'rgba(148, 163, 184, 0.14)';
          ctx.fillRect(px, py, 2, 2);
        }
      }, 2, 1);

      const rugTex = makeHotelTexture(256, 256, (ctx, w, h) => {
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = accentHex;
        ctx.lineWidth = 14;
        ctx.strokeRect(18, 18, w - 36, h - 36);
        ctx.strokeStyle = 'rgba(248, 250, 252, 0.25)';
        ctx.lineWidth = 4;
        ctx.strokeRect(36, 36, w - 72, h - 72);
      });

      const bathTileTex = makeHotelTexture(128, 128, (ctx, w, h) => {
        ctx.fillStyle = '#cbd5e1';
        ctx.fillRect(0, 0, w, h);
        for (let y = 0; y < h; y += 32) {
          for (let x = 0; x < w; x += 32) {
            ctx.fillStyle = ((x + y) / 32) % 2 === 0 ? '#f8fafc' : '#e2e8f0';
            ctx.fillRect(x + 1, y + 1, 30, 30);
          }
        }
      }, 3, 3);

      texturesToDispose.push(floorTex, wallTex, rugTex, bathTileTex);

      const woodMat = new THREE.MeshStandardMaterial({ map: floorTex, roughness: isLuxury ? 0.25 : 0.55, metalness: isLuxury ? 0.08 : 0.02 });
      const timberTrimMat = new THREE.MeshStandardMaterial({ color: '#451a03', roughness: 0.48 });
      const brassMat = new THREE.MeshStandardMaterial({ color: '#eab308', roughness: 0.22, metalness: 0.85 });
      const wallMat = new THREE.MeshStandardMaterial({ map: wallTex, roughness: 0.82 });
      const wallCapMat = new THREE.MeshStandardMaterial({ color: '#334155', roughness: 0.55 });

      const subSlab = new THREE.Mesh(new THREE.BoxGeometry(11.8, 0.26, 9.8), new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.7 }));
      subSlab.position.set(0, -0.25, 0);
      const floor = new THREE.Mesh(new THREE.BoxGeometry(11.4, 0.16, 9.4), woodMat);
      floor.position.set(0, -0.04, 0);
      floor.receiveShadow = true;
      roomGroup.add(subSlab, floor);

      const backWall = new THREE.Mesh(new THREE.BoxGeometry(11.6, 3.3, 0.26), wallMat);
      backWall.position.set(0, 1.65, -4.7);
      backWall.receiveShadow = true;
      const backCap = new THREE.Mesh(new THREE.BoxGeometry(11.66, 0.08, 0.3), wallCapMat);
      backCap.position.set(0, 3.34, -4.7);

      const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.26, 3.3, 9.5), wallMat);
      leftWall.position.set(-5.7, 1.65, 0);
      leftWall.receiveShadow = true;
      const leftCap = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.08, 9.56), wallCapMat);
      leftCap.position.set(-5.7, 3.34, 0);
      roomGroup.add(backWall, backCap, leftWall, leftCap);

      // Decorative Wall Art & Accent Timber Headboard Panel
      const headboardPanel = new THREE.Mesh(new THREE.BoxGeometry(3.9, 2.25, 0.1), timberTrimMat);
      headboardPanel.position.set(-2.9, 1.25, -4.52);
      const artFrame = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.05, 0.08), brassMat);
      artFrame.position.set(-2.9, 2.15, -4.46);
      const artCanvas = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.9, 0.09), new THREE.MeshStandardMaterial({ color: accentHex, roughness: 0.6 }));
      artCanvas.position.set(-2.9, 2.15, -4.45);
      roomGroup.add(headboardPanel, artFrame, artCanvas);

      // King Hotel Bed with Quilted Headboard, Nightstands & Warm Lamps
      const frame = new THREE.Mesh(new THREE.BoxGeometry(3.25, 0.36, 2.6), timberTrimMat);
      frame.position.set(-2.9, 0.22, -2.55);
      frame.castShadow = true;
      const mattress = new THREE.Mesh(new THREE.BoxGeometry(3.05, 0.34, 2.4), new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.65 }));
      mattress.position.set(-2.9, 0.52, -2.55);
      const blanket = new THREE.Mesh(new THREE.BoxGeometry(3.09, 0.36, 1.65), new THREE.MeshStandardMaterial({ color: accentHex, roughness: 0.72 }));
      blanket.position.set(-2.9, 0.54, -2.14);
      roomGroup.add(frame, mattress, blanket);

      [-0.72, 0.72].forEach((px) => {
        const pillow = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.16, 0.56), new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.6 }));
        pillow.position.set(-2.9 + px, 0.74, -3.38);
        roomGroup.add(pillow);
      });

      [-4.95, -0.85].forEach((nx) => {
        const ns = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.58, 0.58), timberTrimMat);
        ns.position.set(nx, 0.33, -3.55);
        ns.castShadow = true;
        const lampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 0.18, 10), brassMat);
        lampBase.position.set(nx, 0.71, -3.55);
        const shade = new THREE.Mesh(
          new THREE.ConeGeometry(0.22, 0.28, 12),
          new THREE.MeshStandardMaterial({ color: '#fef3c7', emissive: '#f59e0b', emissiveIntensity: 1.15, roughness: 0.4 })
        );
        shade.position.set(nx, 0.94, -3.55);
        roomGroup.add(ns, lampBase, shade);
      });

      const warmSuiteLight = new THREE.PointLight('#fde68a', 2.6, 11);
      warmSuiteLight.position.set(-2.6, 2.45, -2.2);
      roomGroup.add(warmSuiteLight);

      // Smart TV Wall Console
      const tvStand = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.62, 0.65), timberTrimMat);
      tvStand.position.set(2.4, 0.35, -4.18);
      tvStand.castShadow = true;
      const tvBezel = new THREE.Mesh(new THREE.BoxGeometry(2.3, 1.28, 0.08), new THREE.MeshStandardMaterial({ color: '#09090b', roughness: 0.35 }));
      tvBezel.position.set(2.4, 1.5, -4.34);
      const tvScreen = new THREE.Mesh(
        new THREE.BoxGeometry(2.16, 1.14, 0.09),
        new THREE.MeshStandardMaterial({
          color: '#0f172a',
          emissive: '#0284c7',
          emissiveIntensity: 0.52,
          roughness: 0.15,
        })
      );
      tvScreen.position.set(2.4, 1.5, -4.32);
      roomGroup.add(tvStand, tvBezel, tvScreen);

      // Patterned Lounge Rug + Velvet Armchair + Side Coffee Table
      const rug = new THREE.Mesh(
        new THREE.BoxGeometry(3.6, 0.04, 2.5),
        new THREE.MeshStandardMaterial({ map: rugTex, roughness: 0.92 })
      );
      rug.position.set(-1.1, 0.06, 1.65);
      rug.receiveShadow = true;
      roomGroup.add(rug);

      const armchairSeat = new THREE.Mesh(
        new THREE.BoxGeometry(1.05, 0.42, 0.95),
        new THREE.MeshStandardMaterial({ color: accentHex, roughness: 0.72 })
      );
      armchairSeat.position.set(-3.4, 0.26, 2.2);
      armchairSeat.castShadow = true;
      const armchairBack = new THREE.Mesh(
        new THREE.BoxGeometry(0.24, 0.78, 0.95),
        new THREE.MeshStandardMaterial({ color: accentHex, roughness: 0.72 })
      );
      armchairBack.position.set(-3.82, 0.58, 2.2);
      const coffeeTableTop = new THREE.Mesh(
        new THREE.CylinderGeometry(0.55, 0.55, 0.06, 20),
        new THREE.MeshStandardMaterial({ color: '#bae6fd', transparent: true, opacity: 0.65, roughness: 0.1 })
      );
      coffeeTableTop.position.set(-1.3, 0.48, 1.65);
      const coffeeTableLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.22, 0.42, 12), brassMat);
      coffeeTableLeg.position.set(-1.3, 0.25, 1.65);
      roomGroup.add(armchairSeat, armchairBack, coffeeTableTop, coffeeTableLeg);

      // En-Suite Bathroom Zone (Tile Floor + Frosted Partition + Vanity + Sculptural Bathtub)
      const bathFloor = new THREE.Mesh(
        new THREE.BoxGeometry(4.2, 0.04, 3.8),
        new THREE.MeshStandardMaterial({ map: bathTileTex, roughness: 0.35 })
      );
      bathFloor.position.set(3.55, 0.06, 2.75);
      const bathWall = new THREE.Mesh(
        new THREE.BoxGeometry(0.16, 2.6, 3.7),
        new THREE.MeshStandardMaterial({ color: '#cbd5e1', transparent: true, opacity: 0.65, roughness: 0.18 })
      );
      bathWall.position.set(1.5, 1.32, 2.75);
      const tubOuter = new THREE.Mesh(
        new THREE.BoxGeometry(2.2, 0.62, 1.15),
        new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.18 })
      );
      tubOuter.position.set(3.85, 0.35, 3.45);
      tubOuter.castShadow = true;
      const tubWater = new THREE.Mesh(
        new THREE.BoxGeometry(1.9, 0.08, 0.9),
        new THREE.MeshStandardMaterial({ color: '#38bdf8', roughness: 0.08, metalness: 0.2 })
      );
      tubWater.position.set(3.85, 0.64, 3.45);
      const vanity = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.82, 0.65), timberTrimMat);
      vanity.position.set(3.85, 0.45, 1.35);
      const basin = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.24, 0.12, 14), new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.15 }));
      basin.position.set(3.85, 0.9, 1.35);
      roomGroup.add(bathFloor, bathWall, tubOuter, tubWater, vanity, basin);
    }

    // Player Avatar centered nicely
    const playerOutfit = PLAYER_OUTFITS.find((o) => o.id === equippedOutfitId);
    const human = buildStylizedHuman({
      gender: playerGender,
      outfit: playerOutfit,
      scale: 0.92,
    });
    human.position.set(avatarTargetRef.current.x, 0.05, avatarTargetRef.current.z);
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
      const dt = Math.min(0.06, Math.max(0.001, (now - lastFrameMs) / 1000));
      lastFrameMs = now;
      t += dt;
      const dx = avatarTargetRef.current.x - human.position.x;
      const dz = avatarTargetRef.current.z - human.position.z;
      const dist = Math.hypot(dx, dz);
      const moveLerp = 1 - Math.exp(-6.5 * dt);
      if (dist > 0.08) {
        human.position.x += dx * moveLerp;
        human.position.z += dz * moveLerp;
        human.rotation.y = Math.atan2(dx, dz);
        if (leftLeg && rightLeg) {
          leftLeg.rotation.x = Math.sin(t * 10) * 0.45;
          rightLeg.rotation.x = -Math.sin(t * 10) * 0.45;
        }
      } else if (leftLeg && rightLeg) {
        const settle = Math.pow(0.85, dt * 60);
        leftLeg.rotation.x *= settle;
        rightLeg.rotation.x *= settle;
      }
      if (waterMesh) {
        waterMesh.position.y = 0.21 + Math.sin(t * 2.2) * 0.012;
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
      syncCameraFraming(w, h);
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);
      texturesToDispose.forEach((tex) => tex.dispose());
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
      avatarTargetRef.current = { x: 1.4, z: 1.6 };
      showToast(`🏊 Elevator arrived at Floor ${clamped} — Rooftop Infinity Pool Deck!`);
    } else {
      avatarTargetRef.current = { x: 0, z: 1.4 };
      showToast(`🛗 Floor ${clamped} of ${hotel.floors} — Executive Suite`);
    }
  };

  const handleRoomSleep = () => {
    if (!isBookedHere) {
      showToast('🔑 Check in at reception first before resting in a suite!');
      return;
    }
    avatarTargetRef.current = { x: -2.9, z: -1.8 };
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
    avatarTargetRef.current = { x: -1.6, z: -1.2 };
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
    avatarTargetRef.current = { x: -1.3, z: 1.65 };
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
    avatarTargetRef.current = { x: 3.5, z: 2.75 };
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
    <div
      onPointerDown={(e) => e.stopPropagation()}
      className="fixed inset-0 z-[95] bg-stone-950 text-stone-100 flex flex-col overflow-hidden select-none pointer-events-auto"
    >
      {/* Centered Top Header Bar */}
      <header className="px-3 sm:px-5 py-2.5 bg-stone-950/95 border-b border-white/10 z-20 shrink-0">
        <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-[1fr_auto_1fr] items-center gap-2">
          <div className="flex items-center justify-center md:justify-start gap-2 min-w-0">
            <button
              type="button"
              onClick={onExitToStreet}
              className="px-3 py-1.5 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-100 text-xs font-bold flex items-center gap-1 cursor-pointer shrink-0"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Street</span>
            </button>
            <div className="min-w-0 text-center md:text-left">
              <span className="font-black text-xs sm:text-sm font-['Bungee'] text-amber-300 truncate block">
                {hotel.name}
              </span>
              <span className="text-[11px] font-mono text-stone-400 truncate block">
                {hotel.district} · {hotel.floors} Floors{hotel.hasRooftopPool ? ' · Rooftop Pool' : ''}
              </span>
            </div>
          </div>

          <div className="flex items-center justify-center">
            <div className="px-3.5 py-1.5 rounded-xl bg-stone-900 border border-white/10 text-xs font-mono text-center whitespace-nowrap">
              <span className="font-bold text-white">Floor {currentFloor}/{hotel.floors}</span>
              <span className="mx-1.5 text-stone-500">·</span>
              <span className={isRooftopPoolFloor ? 'text-cyan-300 font-bold' : 'text-amber-300'}>
                {isRooftopPoolFloor
                  ? 'Infinity Pool Deck'
                  : isBookedHere && bookedHotel
                    ? `Checked in until ${formatGameDate(bookedHotel.checkOutDay, 'short')}`
                    : 'Executive Suite Preview'}
              </span>
            </div>
          </div>

          <div className="flex items-center justify-center md:justify-end gap-1.5 flex-wrap">
            <div className="px-2.5 py-1.5 rounded-xl bg-stone-900 border border-stone-800 text-[11px] font-mono flex items-center gap-1 tabular-nums">
              <Clock className="w-3 h-3 text-amber-400" />
              <span>{gameState.shiftClockDisplay || '08:00 AM'}</span>
            </div>
            <div className="px-2.5 py-1.5 rounded-xl bg-stone-900 border border-emerald-500/30 text-[11px] font-mono font-bold text-emerald-400 tabular-nums">
              ₦{gameState.walletNaira.toLocaleString()}
            </div>
            <div className="px-2.5 py-1.5 rounded-xl bg-stone-900 border border-sky-500/30 text-[11px] font-mono font-bold text-sky-300 tabular-nums">
              Bank ₦{(gameState.bankBalanceNaira || 0).toLocaleString()}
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
      </header>

      {/* Main Isometric 3D Hotel Canvas */}
      <div className="relative flex-1 min-h-0 bg-stone-950">
        <div ref={canvasMountRef} className="w-full h-full" />

        {/* Centered Vertical Floor Elevator Selector Rail (Left Edge) */}
        <div className="absolute left-3 top-1/2 -translate-y-1/2 z-20 flex flex-col gap-1 bg-stone-950/90 border border-white/15 rounded-2xl p-1.5 shadow-2xl">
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

        {/* Centered Reception Check-In Card when not checked in */}
        {!isBookedHere && (
          <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-20 w-[min(92vw,26rem)] bg-stone-950/92 backdrop-blur-md border border-amber-400/65 rounded-2xl p-4 shadow-2xl space-y-3">
            <div className="text-center space-y-0.5">
              <div className="text-[10px] font-mono font-black text-amber-400 uppercase tracking-wider">
                Reception Check-In
              </div>
              <h3 className="text-sm font-black text-white flex items-center justify-center gap-1.5">
                <Building2 className="w-4 h-4 text-amber-400 shrink-0" />
                <span>{hotel.name}</span>
              </h3>
              <p className="text-[11px] text-stone-400">{hotel.tagline}</p>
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
                Bank Transfer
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
                Pocket Cash
              </button>
            </div>

            <div className="bg-stone-900 border border-stone-800 rounded-xl p-2.5 flex items-center justify-between text-xs font-mono tabular-nums">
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

      {/* Centered Bottom Interactive Hotel Actions Dock */}
      <div className="bg-stone-950 border-t border-white/10 px-3 py-2.5 shrink-0 z-20">
        <div className="max-w-6xl mx-auto space-y-2">
          <div className="flex flex-wrap items-center justify-center gap-3">
            <div className="flex items-center justify-center flex-wrap gap-3 text-[11px] font-mono text-stone-300 tabular-nums">
              <span>Energy {Math.round(gameState.needs?.energy ?? 100)}%</span>
              <span className="text-stone-600">·</span>
              <span>Hunger {Math.round(gameState.needs?.hunger ?? 100)}%</span>
              <span className="text-stone-600">·</span>
              <span>Hygiene {Math.round(gameState.needs?.hygiene ?? 100)}%</span>
              <span className="text-stone-600">·</span>
              <span>Fun {Math.round(gameState.needs?.fun ?? 100)}%</span>
            </div>
            <button
              type="button"
              onClick={() => setIsControlsExpanded((v) => !v)}
              className="px-2.5 py-1 rounded-lg bg-stone-900 border border-stone-700 text-[10px] font-mono text-stone-300 cursor-pointer shrink-0"
            >
              {isControlsExpanded ? 'Hide Actions' : 'Room Actions'}
            </button>
          </div>

          {isControlsExpanded && (
            <div className="flex flex-wrap items-center justify-center gap-2">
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
                  <span>Sleep Till Morning (Day {curDay + 1})</span>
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
                  <span>Rooftop Pool ({hotel.floors}F)</span>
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
                className="px-4 py-2 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-stone-950 font-black font-['Bungee'] text-xs flex items-center gap-1.5 cursor-pointer"
              >
                <Car className="w-4 h-4" />
                <span>Back to Street</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
