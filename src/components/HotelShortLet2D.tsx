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
  Laptop,
  Lightbulb,
  LogOut,
  MapPin,
  Power,
  RotateCcw,
  Smartphone,
  Sparkles,
  Tv,
  Utensils,
  Waves,
  Wind,
  Zap,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { BookedHotelRecord, GameState, GraphicsQualityPreset, LagosHotelSpec } from '../types/game';
import { LAGOS_HOTELS } from '../game/economyData';
import { GRAPHICS_QUALITY_PRESETS, PLAYER_OUTFITS } from '../game/config';
import { getStoredGraphicsQuality } from '../game/graphicsSettings';
import { buildStylizedHuman, isSharedHumanResource } from '../game/three/ProceduralHuman';
import { applyAvatarPose, AvatarPoseMode } from '../game/three/avatarPose';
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
  laptopOwned?: boolean;
  laptopInBag?: boolean;
  laptopBroken?: boolean;
  onOpenLaptop?: () => void;
  onToggleLaptopInBag?: () => { ok: boolean; inBag?: boolean; msg: string };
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
  onPowerStateChange?: (powerOnline: boolean) => void;
}

export interface HotelPowerSpec {
  gridBand: string;
  backupType: 'NONE' | 'MANUAL_GEN' | 'AUTO_DIESEL_GEN' | 'SOLAR_HYBRID';
  backupLabel: string;
  badgeText: string;
  defaultGenOn: boolean;
  hasInverterSolar: boolean;
  nepaUptimeRatio: number;
}

export function getHotelPowerSpec(hotelId: string): HotelPowerSpec {
  switch (hotelId) {
    case 'hotel-yaba-budget':
      return {
        gridBand: 'Band B NEPA',
        backupType: 'MANUAL_GEN',
        backupLabel: '2.5kVA Petrol Gen',
        badgeText: '⚡ NEPA + 2.5kVA Gen',
        defaultGenOn: true,
        hasInverterSolar: false,
        nepaUptimeRatio: 0.55,
      };
    case 'hotel-ikeja-airport':
      return {
        gridBand: 'Band A Express',
        backupType: 'AUTO_DIESEL_GEN',
        backupLabel: '100kVA Auto-Gen',
        badgeText: '⚡ Band A + 100kVA Gen',
        defaultGenOn: true,
        hasInverterSolar: false,
        nepaUptimeRatio: 0.78,
      };
    case 'hotel-vi-lagoon':
      return {
        gridBand: 'Band A VIP',
        backupType: 'SOLAR_HYBRID',
        backupLabel: '24/7 Gen + Solar',
        badgeText: '⚡ 24/7 Hybrid + Solar',
        defaultGenOn: true,
        hasInverterSolar: true,
        nepaUptimeRatio: 0.9,
      };
    case 'hotel-ikoyi-royal':
      return {
        gridBand: 'Dedicated Line',
        backupType: 'SOLAR_HYBRID',
        backupLabel: 'Dual Gen + Inverter',
        badgeText: '⚡ 24/7 Dual Gen + Solar',
        defaultGenOn: true,
        hasInverterSolar: true,
        nepaUptimeRatio: 0.96,
      };
    case 'hotel-lekki-sky':
    default:
      return {
        gridBand: 'Solar Resort Grid',
        backupType: 'SOLAR_HYBRID',
        backupLabel: 'Solar Roof + 60kVA Gen',
        badgeText: '☀️ 24/7 Solar + Gen',
        defaultGenOn: true,
        hasInverterSolar: true,
        nepaUptimeRatio: 0.88,
      };
  }
}

type HotelInteractKind = 'BED' | 'CHAIR' | 'LOUNGER' | 'LAPTOP_SURFACE' | 'TV' | 'BATH' | 'POOL';

interface HotelInteractMeta {
  kind: HotelInteractKind;
  label: string;
  walkX: number;
  walkZ: number;
  yaw: number;
  pose: AvatarPoseMode;
  seatY?: number;
  bedTopY?: number;
}

interface HotelSuiteArchitecture {
  roomW: number;
  roomD: number;
  floorStyle: 'OAK_WARM' | 'SLATE_HERRING' | 'CREAM_MARBLE' | 'DARK_GOLD_MARBLE' | 'BEACH_TERRACOTTA';
  wallHex: string;
  trimHex: string;
  hasDedicatedDesk: boolean;
  bed: { x: number; z: number; rotY: number; w: number; d: number; topY: number; style: 'STANDARD' | 'PLATFORM' | 'CANOPY' | 'RESORT' };
  workSpot: {
    x: number;
    z: number;
    surfaceY: number;
    chairX: number;
    chairZ: number;
    chairYaw: number;
    seatY: number;
    label: string;
  };
  loungeSpot: {
    x: number;
    z: number;
    yaw: number;
    seatY: number;
    type: 'SOFA' | 'ARMCHAIR' | 'STOOL';
  };
  tvSpot: { x: number; z: number; rotY: number; walkX: number; walkZ: number };
  bathSpot: { x: number; z: number; walkX: number; walkZ: number; hasTub: boolean };
  extraSeat?: { x: number; z: number; yaw: number; seatY: number };
}

function getSuiteArchitecture(hotelId: string): HotelSuiteArchitecture {
  switch (hotelId) {
    case 'hotel-yaba-budget':
      return {
        roomW: 10.2,
        roomD: 8.6,
        floorStyle: 'OAK_WARM',
        wallHex: '#fef3c7',
        trimHex: '#78350f',
        hasDedicatedDesk: false,
        bed: { x: 2.5, z: -2.4, rotY: 0, w: 2.4, d: 2.4, topY: 0.56, style: 'STANDARD' },
        workSpot: {
          x: -2.4,
          z: 1.4,
          surfaceY: 0.76,
          chairX: -2.4,
          chairZ: 2.2,
          chairYaw: Math.PI,
          seatY: 0.46,
          label: 'Round Bistro Table',
        },
        loungeSpot: { x: -3.25, z: 1.4, yaw: Math.PI / 2, seatY: 0.46, type: 'STOOL' },
        tvSpot: { x: -4.65, z: -1.6, rotY: Math.PI / 2, walkX: -3.2, walkZ: -1.6 },
        bathSpot: { x: 3.1, z: 2.45, walkX: 2.2, walkZ: 2.2, hasTub: false },
      };
    case 'hotel-ikeja-airport':
      return {
        roomW: 11.4,
        roomD: 9.4,
        floorStyle: 'SLATE_HERRING',
        wallHex: '#e2e8f0',
        trimHex: '#1e293b',
        hasDedicatedDesk: true,
        bed: { x: -3.2, z: -1.1, rotY: Math.PI / 2, w: 2.8, d: 2.4, topY: 0.66, style: 'PLATFORM' },
        workSpot: {
          x: 2.9,
          z: -3.65,
          surfaceY: 0.78,
          chairX: 2.9,
          chairZ: -2.7,
          chairYaw: Math.PI,
          seatY: 0.48,
          label: 'Executive Writing Desk',
        },
        loungeSpot: { x: -3.3, z: 2.55, yaw: Math.PI / 4, seatY: 0.46, type: 'ARMCHAIR' },
        tvSpot: { x: 0.2, z: -4.25, rotY: 0, walkX: 0.2, walkZ: -2.6 },
        bathSpot: { x: 3.5, z: 2.45, walkX: 2.4, walkZ: 2.2, hasTub: false },
      };
    case 'hotel-vi-lagoon':
      return {
        roomW: 12.0,
        roomD: 9.8,
        floorStyle: 'CREAM_MARBLE',
        wallHex: '#f5f5f4',
        trimHex: '#065f46',
        hasDedicatedDesk: false,
        bed: { x: -2.7, z: -2.55, rotY: 0, w: 3.1, d: 2.6, topY: 0.68, style: 'PLATFORM' },
        workSpot: {
          x: -2.1,
          z: 1.9,
          surfaceY: 0.74,
          chairX: -2.1,
          chairZ: 2.75,
          chairYaw: Math.PI,
          seatY: 0.45,
          label: 'Marble Bistro Table',
        },
        loungeSpot: { x: -4.0, z: 1.85, yaw: Math.PI / 2, seatY: 0.46, type: 'SOFA' },
        tvSpot: { x: 2.7, z: -4.35, rotY: 0, walkX: 2.7, walkZ: -2.6 },
        bathSpot: { x: 3.7, z: 2.7, walkX: 2.5, walkZ: 2.3, hasTub: true },
      };
    case 'hotel-ikoyi-royal':
      return {
        roomW: 13.0,
        roomD: 10.4,
        floorStyle: 'DARK_GOLD_MARBLE',
        wallHex: '#faf5ff',
        trimHex: '#3b0764',
        hasDedicatedDesk: true,
        bed: { x: -0.6, z: -2.95, rotY: 0, w: 3.4, d: 2.7, topY: 0.72, style: 'CANOPY' },
        workSpot: {
          x: 4.35,
          z: -2.2,
          surfaceY: 0.8,
          chairX: 3.45,
          chairZ: -2.2,
          chairYaw: Math.PI / 2,
          seatY: 0.49,
          label: 'Penthouse Marble Study Desk',
        },
        loungeSpot: { x: -3.7, z: 2.35, yaw: Math.PI / 3, seatY: 0.46, type: 'SOFA' },
        tvSpot: { x: -0.6, z: 4.15, rotY: Math.PI, walkX: -0.6, walkZ: 2.4 },
        bathSpot: { x: 4.1, z: 2.95, walkX: 2.8, walkZ: 2.4, hasTub: true },
        extraSeat: { x: -1.75, z: 2.35, yaw: -Math.PI / 2, seatY: 0.45 },
      };
    case 'hotel-lekki-sky':
    default:
      return {
        roomW: 11.8,
        roomD: 9.6,
        floorStyle: 'BEACH_TERRACOTTA',
        wallHex: '#fff7ed',
        trimHex: '#9a3412',
        hasDedicatedDesk: false,
        bed: { x: -3.0, z: 2.1, rotY: Math.PI / 2, w: 3.0, d: 2.5, topY: 0.64, style: 'RESORT' },
        workSpot: {
          x: 3.1,
          z: -2.1,
          surfaceY: 0.76,
          chairX: 2.25,
          chairZ: -2.1,
          chairYaw: Math.PI / 2,
          seatY: 0.46,
          label: 'Rattan Veranda Table',
        },
        loungeSpot: { x: 3.95, z: -2.1, yaw: -Math.PI / 2, seatY: 0.46, type: 'ARMCHAIR' },
        tvSpot: { x: -2.6, z: -4.25, rotY: 0, walkX: -2.6, walkZ: -2.6 },
        bathSpot: { x: 3.65, z: 2.55, walkX: 2.4, walkZ: 2.2, hasTub: true },
      };
  }
}

export const HotelShortLet2D: React.FC<HotelShortLet2DProps> = ({
  isOpen,
  hotelId,
  gameState,
  bookedHotel,
  playerGender = 'MALE',
  equippedOutfitId = 'lagos_hustler',
  graphicsQuality,
  laptopOwned = false,
  laptopInBag = false,
  laptopBroken = false,
  onOpenLaptop,
  onToggleLaptopInBag,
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
  onPowerStateChange,
}) => {
  const hotel = useMemo(
    () => LAGOS_HOTELS.find((h) => h.id === hotelId) || LAGOS_HOTELS[0],
    [hotelId]
  );
  const suiteArch = useMemo(() => getSuiteArchitecture(hotel.id), [hotel.id]);
  const powerSpec = useMemo(() => getHotelPowerSpec(hotel.id), [hotel.id]);

  const [selectedNights, setSelectedNights] = useState<number>(1);
  const [payFrom, setPayFrom] = useState<'WALLET' | 'BANK'>('BANK');
  const [currentFloor, setCurrentFloor] = useState<number>(() =>
    bookedHotel && bookedHotel.hotelId === hotel.id
      ? Math.max(1, Math.min(hotel.floors, bookedHotel.currentFloor || 1))
      : 1
  );
  const [statusToast, setStatusToast] = useState<string | null>(null);
  const [isControlsExpanded, setIsControlsExpanded] = useState<boolean>(true);
  const [isLaptopPlacedOnTable, setIsLaptopPlacedOnTable] = useState<boolean>(
    () => Boolean(laptopOwned && laptopInBag)
  );
  const [activePoseUi, setActivePoseUi] = useState<AvatarPoseMode>('STAND');

  // Hotel / Lodge / Shortlet Power System states
  const [masterBreakerOn, setMasterBreakerOn] = useState<boolean>(true);
  const [backupGenOn, setBackupGenOn] = useState<boolean>(() => powerSpec.defaultGenOn);
  const [solarInverterOn, setSolarInverterOn] = useState<boolean>(() => powerSpec.hasInverterSolar);
  const [lightsOn, setLightsOn] = useState<boolean>(true);
  const [acOn, setAcOn] = useState<boolean>(true);
  const [tvActive, setTvActive] = useState<boolean>(true);

  const canvasMountRef = useRef<HTMLDivElement | null>(null);
  const avatarTargetRef = useRef<{
    x: number;
    z: number;
    yaw?: number;
    arrivePose: AvatarPoseMode;
    seatY?: number;
    bedTopY?: number;
  }>({ x: 0, z: 1.2, arrivePose: 'STAND' });
  const currentPoseRef = useRef<AvatarPoseMode>('STAND');
  const orbitRef = useRef<{ azimuth: number; polar: number; zoom: number }>({
    azimuth: Math.PI / 4,
    polar: 0.92,
    zoom: 1,
  });
  const updateCameraRef = useRef<(() => void) | null>(null);
  const laptopMeshRef = useRef<THREE.Group | null>(null);
  const interactHandlerRef = useRef<((meta: HotelInteractMeta) => void) | null>(null);
  const powerVisualRefs = useRef<{
    amb: THREE.AmbientLight | null;
    hemi: THREE.HemisphereLight | null;
    sun: THREE.DirectionalLight | null;
    suiteLight: THREE.PointLight | null;
    poolLight: THREE.PointLight | null;
    shadeMat: THREE.MeshStandardMaterial | null;
    deskLampMat: THREE.MeshStandardMaterial | null;
    tvScreenMat: THREE.MeshStandardMaterial | null;
    acLedMat: THREE.MeshStandardMaterial | null;
    breakerLedMat: THREE.MeshStandardMaterial | null;
    laptopScreenMat: THREE.MeshStandardMaterial | null;
  }>({
    amb: null,
    hemi: null,
    sun: null,
    suiteLight: null,
    poolLight: null,
    shadeMat: null,
    deskLampMat: null,
    tvScreenMat: null,
    acLedMat: null,
    breakerLedMat: null,
    laptopScreenMat: null,
  });

  const isRooftopPoolFloor = hotel.hasRooftopPool && currentFloor === hotel.floors;
  const isBookedHere = Boolean(bookedHotel && bookedHotel.hotelId === hotel.id);
  const curDay = gameState.dayNumber || 1;
  const hasLaptopAvailableHere = Boolean(laptopOwned && (laptopInBag || isLaptopPlacedOnTable));

  // Simulated Lagos NEPA Grid Window based on in-game clock & hotel band reliability
  const nepaGridOnline = useMemo(() => {
    const worldHour = Math.floor(((gameState.worldMinutes ?? 480) % 1440) / 60);
    if (hotel.id === 'hotel-yaba-budget') {
      // Band B Yaba shortlet: light out during afternoon load-shedding (12-16h) & late night (2-5h)
      return !((worldHour >= 12 && worldHour <= 16) || (worldHour >= 2 && worldHour <= 5));
    }
    if (hotel.id === 'hotel-ikeja-airport') {
      return !(worldHour >= 13 && worldHour <= 15);
    }
    return true;
  }, [gameState.worldMinutes, hotel.id]);

  const activePowerSource: 'NEPA' | 'SOLAR' | 'GEN' | 'OFF' = !masterBreakerOn
    ? 'OFF'
    : nepaGridOnline
    ? 'NEPA'
    : solarInverterOn && powerSpec.hasInverterSolar
    ? 'SOLAR'
    : backupGenOn
    ? 'GEN'
    : 'OFF';
  const effectivePowerOnline = activePowerSource !== 'OFF';

  useEffect(() => {
    if (!isOpen) return;
    setMasterBreakerOn(true);
    setBackupGenOn(powerSpec.defaultGenOn);
    setSolarInverterOn(powerSpec.hasInverterSolar);
    setLightsOn(true);
    setAcOn(true);
    setTvActive(true);
  }, [isOpen, hotel.id, powerSpec.defaultGenOn, powerSpec.hasInverterSolar]);

  useEffect(() => {
    if (isOpen) {
      onPowerStateChange?.(effectivePowerOnline);
    }
  }, [isOpen, effectivePowerOnline, onPowerStateChange]);

  useEffect(() => {
    if (!isOpen) return;
    if (bookedHotel && bookedHotel.hotelId === hotel.id) {
      setCurrentFloor(Math.max(1, Math.min(hotel.floors, bookedHotel.currentFloor || 1)));
    } else {
      setCurrentFloor(1);
    }
    setIsLaptopPlacedOnTable(Boolean(laptopOwned && laptopInBag));
    avatarTargetRef.current = { x: 0, z: 1.2, arrivePose: 'STAND' };
    currentPoseRef.current = 'STAND';
    setActivePoseUi('STAND');
  }, [isOpen, hotel.id, hotel.floors, bookedHotel, laptopOwned, laptopInBag]);

  useEffect(() => {
    if (laptopMeshRef.current) {
      laptopMeshRef.current.visible = Boolean(laptopOwned && laptopInBag && isLaptopPlacedOnTable);
    }
  }, [laptopOwned, laptopInBag, isLaptopPlacedOnTable, isRooftopPoolFloor, hotel.id]);

  // Live 3D suite/rooftop lighting sync without rebuilding WebGL scene
  useEffect(() => {
    const refs = powerVisualRefs.current;
    const roomLit = effectivePowerOnline && lightsOn;
    if (refs.amb) {
      refs.amb.intensity = isRooftopPoolFloor
        ? effectivePowerOnline
          ? 1.05
          : 0.42
        : roomLit
        ? 0.85
        : effectivePowerOnline
        ? 0.34
        : 0.18;
    }
    if (refs.hemi) {
      refs.hemi.intensity = isRooftopPoolFloor
        ? effectivePowerOnline
          ? 0.84
          : 0.38
        : roomLit
        ? 0.84
        : 0.28;
    }
    if (refs.sun) {
      refs.sun.intensity = isRooftopPoolFloor
        ? effectivePowerOnline
          ? 1.65
          : 0.72
        : roomLit
        ? 1.32
        : 0.45;
    }
    if (refs.suiteLight) {
      refs.suiteLight.intensity = roomLit ? 2.75 : 0;
    }
    if (refs.poolLight) {
      refs.poolLight.intensity = effectivePowerOnline && lightsOn ? 2.4 : 0.2;
    }
    if (refs.shadeMat) {
      refs.shadeMat.emissiveIntensity = roomLit ? 1.2 : 0.02;
    }
    if (refs.deskLampMat) {
      refs.deskLampMat.emissiveIntensity = roomLit ? 1.05 : 0.02;
    }
    if (refs.tvScreenMat) {
      refs.tvScreenMat.emissiveIntensity = effectivePowerOnline && tvActive ? 0.65 : 0.03;
    }
    if (refs.acLedMat) {
      refs.acLedMat.emissive.set(effectivePowerOnline && acOn ? '#38bdf8' : '#ef4444');
      refs.acLedMat.emissiveIntensity = effectivePowerOnline && acOn ? 1.4 : 0.25;
    }
    if (refs.breakerLedMat) {
      refs.breakerLedMat.emissive.set(
        activePowerSource === 'NEPA'
          ? '#10b981'
          : activePowerSource === 'SOLAR'
          ? '#f59e0b'
          : activePowerSource === 'GEN'
          ? '#38bdf8'
          : '#ef4444'
      );
      refs.breakerLedMat.emissiveIntensity = effectivePowerOnline ? 1.6 : 0.7;
    }
    if (refs.laptopScreenMat) {
      refs.laptopScreenMat.emissiveIntensity = effectivePowerOnline
        ? laptopBroken
          ? 0.6
          : 1.3
        : 0.12;
    }
  }, [effectivePowerOnline, activePowerSource, lightsOn, acOn, tvActive, isRooftopPoolFloor, laptopBroken]);

  const showToast = (msg: string) => {
    setStatusToast(msg);
    addFeedMessage?.(msg);
    window.setTimeout(() => {
      setStatusToast((prev) => (prev === msg ? null : prev));
    }, 3000);
  };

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

  const handleUseLaptopOnSurface = () => {
    if (!laptopOwned) {
      showToast('💻 You do not own a Wire Laptop yet. Order one from Wire Cole on your Phone.');
      return;
    }
    if (!laptopInBag) {
      showToast('🎒 Your Wire Laptop is still on your desk/table at home! Pack it into your Bag at home to use it at hotels.');
      return;
    }
    setIsLaptopPlacedOnTable(true);
    if (isRooftopPoolFloor) {
      avatarTargetRef.current = {
        x: 3.4,
        z: 2.35,
        yaw: 0,
        arrivePose: 'SIT_TYPING',
        seatY: 0.48,
      };
    } else {
      avatarTargetRef.current = {
        x: suiteArch.workSpot.chairX,
        z: suiteArch.workSpot.chairZ,
        yaw: suiteArch.workSpot.chairYaw,
        arrivePose: 'SIT_TYPING',
        seatY: suiteArch.workSpot.seatY,
      };
    }
    currentPoseRef.current = 'WALK';
    setActivePoseUi('SIT_TYPING');
    soundEngine.playCoin();
    if (!isBookedHere) {
      showToast(`💻 Set laptop on ${isRooftopPoolFloor ? 'Cabana Table' : suiteArch.workSpot.label} (Check in for suite Wi-Fi & power!).`);
    } else if (!effectivePowerOnline) {
      showToast(`🔋 Suite power is OFF — switch ON Backup Gen or Master Power to charge your Laptop!`);
    } else {
      showToast(`💻 Plugged laptop into ${isRooftopPoolFloor ? 'Rooftop Cabana Table' : suiteArch.workSpot.label} (${activePowerSource} Power)!`);
    }
    onOpenLaptop?.();
  };

  interactHandlerRef.current = (meta: HotelInteractMeta) => {
    soundEngine.playCoin();
    avatarTargetRef.current = {
      x: meta.walkX,
      z: meta.walkZ,
      yaw: meta.yaw,
      arrivePose: meta.pose,
      seatY: meta.seatY,
      bedTopY: meta.bedTopY,
    };
    currentPoseRef.current = 'WALK';
    setActivePoseUi(meta.pose);

    if (meta.kind === 'LAPTOP_SURFACE') {
      if (laptopOwned && laptopInBag) {
        setIsLaptopPlacedOnTable(true);
        showToast(`💻 Sitting at ${meta.label} — opening Laptop OS...`);
        onOpenLaptop?.();
      } else if (laptopOwned) {
        showToast(`🪑 Sitting at ${meta.label}. (Pack Laptop in Bag at home to bring it here!)`);
      } else {
        showToast(`🪑 Relaxing at ${meta.label}.`);
      }
    } else if (meta.kind === 'BED') {
      showToast(
        isBookedHere
          ? `🛏️ Lying down on ${meta.label}. Tap "Sleep Till Morning" below to rest overnight.`
          : `🛏️ Testing the ${meta.label} — check in at reception to sleep overnight.`
      );
    } else if (meta.kind === 'LOUNGER') {
      showToast(`☀️ Reclining on ${meta.label} by the pool!`);
    } else if (meta.kind === 'CHAIR') {
      showToast(`🪑 Sitting down on ${meta.label}.`);
    } else if (meta.kind === 'TV') {
      handleWatchCable();
    } else if (meta.kind === 'BATH') {
      handleHotShower();
    } else if (meta.kind === 'POOL') {
      handleSwimPool();
    }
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
    const syncCameraFraming = () => {
      const w = Math.max(1, container.clientWidth || width);
      const h = Math.max(1, container.clientHeight || height);
      const asp = w / h;
      const distScale = (asp < 1 ? Math.min(1.42, 1 / Math.max(0.7, asp)) : 1) / orbitRef.current.zoom;
      const r = 17.5 * distScale;
      const { azimuth, polar } = orbitRef.current;
      camera.position.set(
        Math.sin(azimuth) * Math.sin(polar) * r,
        Math.cos(polar) * r,
        Math.cos(azimuth) * Math.sin(polar) * r
      );
      camera.lookAt(0, 0.75, 0);
      camera.aspect = asp;
      camera.updateProjectionMatrix();
    };
    updateCameraRef.current = syncCameraFraming;
    syncCameraFraming();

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
        renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: 'default' });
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

    const amb = new THREE.AmbientLight(isRooftopPoolFloor ? '#bae6fd' : '#fde68a', isRooftopPoolFloor ? 1.05 : 0.8);
    scene.add(amb);

    const hemi = new THREE.HemisphereLight(
      isRooftopPoolFloor ? '#e0f2fe' : '#fffbeb',
      isRooftopPoolFloor ? '#0f172a' : '#334155',
      0.84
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

    powerVisualRefs.current.amb = amb;
    powerVisualRefs.current.hemi = hemi;
    powerVisualRefs.current.sun = sun;
    powerVisualRefs.current.suiteLight = null;
    powerVisualRefs.current.poolLight = null;
    powerVisualRefs.current.shadeMat = null;
    powerVisualRefs.current.deskLampMat = null;
    powerVisualRefs.current.tvScreenMat = null;
    powerVisualRefs.current.acLedMat = null;
    powerVisualRefs.current.breakerLedMat = null;
    powerVisualRefs.current.laptopScreenMat = null;

    const accentHex = hotel.accentHex || '#f59e0b';
    const roomGroup = new THREE.Group();
    scene.add(roomGroup);

    const interactiveObjects: THREE.Object3D[] = [];
    const tagInteract = (obj: THREE.Object3D, meta: HotelInteractMeta) => {
      obj.userData.hotelInteract = meta;
      obj.traverse((ch) => {
        ch.userData.hotelInteract = meta;
      });
      interactiveObjects.push(obj);
    };

    const buildPortableLaptopMesh = (x: number, y: number, z: number, rotY = 0) => {
      const grp = new THREE.Group();
      grp.position.set(x, y, z);
      grp.rotation.y = rotY;
      const base = new THREE.Mesh(
        new THREE.BoxGeometry(0.42, 0.028, 0.29),
        new THREE.MeshStandardMaterial({ color: '#111827', roughness: 0.35, metalness: 0.45 })
      );
      base.castShadow = true;
      const keys = new THREE.Mesh(
        new THREE.BoxGeometry(0.35, 0.01, 0.17),
        new THREE.MeshStandardMaterial({ color: '#1f2937', roughness: 0.65 })
      );
      keys.position.set(0, 0.016, -0.02);
      const lidPivot = new THREE.Group();
      lidPivot.position.set(0, 0.018, -0.14);
      lidPivot.rotation.x = -0.3;
      const lid = new THREE.Mesh(
        new THREE.BoxGeometry(0.42, 0.27, 0.02),
        new THREE.MeshStandardMaterial({ color: '#0f172a', roughness: 0.3, metalness: 0.5 })
      );
      lid.position.set(0, 0.135, 0);
      const laptopScreenMat = new THREE.MeshStandardMaterial({
        color: '#0f172a',
        emissive: laptopBroken ? '#ef4444' : '#a855f7',
        emissiveIntensity: laptopBroken ? 0.6 : 1.3,
      });
      powerVisualRefs.current.laptopScreenMat = laptopScreenMat;
      const screen = new THREE.Mesh(
        new THREE.BoxGeometry(0.38, 0.23, 0.01),
        laptopScreenMat
      );
      screen.position.set(0, 0.135, 0.01);
      lidPivot.add(lid, screen);
      grp.add(base, keys, lidPivot);
      grp.visible = Boolean(laptopOwned && laptopInBag && isLaptopPlacedOnTable);
      return grp;
    };

    let waterMesh: THREE.Mesh | null = null;
    let floorPlaneMesh: THREE.Mesh | null = null;
    let walkBounds = { minX: -5.4, maxX: 5.4, minZ: -4.2, maxZ: 4.2 };

    if (isRooftopPoolFloor) {
      walkBounds = { minX: -5.8, maxX: 5.8, minZ: -4.6, maxZ: 4.6 };
      const travertineTex = makeHotelTexture(256, 256, (ctx, w, h) => {
        ctx.fillStyle = hotel.id === 'hotel-ikoyi-royal' ? '#292524' : '#d6d3d1';
        ctx.fillRect(0, 0, w, h);
        const s = 64;
        for (let y = 0; y < h; y += s) {
          for (let x = 0; x < w; x += s) {
            const base = hotel.id === 'hotel-ikoyi-royal' ? 46 : 204;
            const v = base + (((x * 13 + y * 23) % 18) - 9);
            ctx.fillStyle = `rgb(${v + 4}, ${v}, ${v - 3})`;
            ctx.fillRect(x + 2, y + 2, s - 4, s - 4);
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

      const deckMat = new THREE.MeshStandardMaterial({ map: travertineTex, roughness: 0.62 });
      const teakMat = new THREE.MeshStandardMaterial({ map: teakTex, roughness: 0.55 });
      const copingMat = new THREE.MeshStandardMaterial({ color: '#f5f5f4', roughness: 0.35 });
      const chromeMat = new THREE.MeshStandardMaterial({ color: '#e2e8f0', metalness: 0.88, roughness: 0.18 });
      const accentMat = new THREE.MeshStandardMaterial({ color: accentHex, roughness: 0.38 });

      const terraceBase = new THREE.Mesh(
        new THREE.BoxGeometry(13.4, 0.32, 11.4),
        new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.6 })
      );
      terraceBase.position.set(0, -0.34, 0);
      const deck = new THREE.Mesh(new THREE.BoxGeometry(13.0, 0.24, 11.0), deckMat);
      deck.position.set(0, -0.06, 0);
      deck.receiveShadow = true;
      roomGroup.add(terraceBase, deck);
      floorPlaneMesh = deck;

      // Distinct Rooftop Pool shape per hotel
      const poolCenterX = hotel.id === 'hotel-lekki-sky' ? -1.2 : -1.7;
      const poolCenterZ = hotel.id === 'hotel-ikoyi-royal' ? -1.4 : -1.2;
      const poolW = hotel.id === 'hotel-ikoyi-royal' ? 7.6 : 6.5;
      const poolD = hotel.id === 'hotel-lekki-sky' ? 5.2 : 4.5;

      const sunDeck = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.08, 9.2), teakMat);
      sunDeck.position.set(3.9, 0.08, 0.2);
      sunDeck.receiveShadow = true;
      roomGroup.add(sunDeck);

      const coping = new THREE.Mesh(new THREE.BoxGeometry(poolW + 0.7, 0.2, poolD + 0.7), copingMat);
      coping.position.set(poolCenterX, 0.08, poolCenterZ);
      const poolBasinFloor = new THREE.Mesh(
        new THREE.PlaneGeometry(poolW, poolD),
        new THREE.MeshStandardMaterial({ map: mosaicTex, roughness: 0.25 })
      );
      poolBasinFloor.rotation.x = -Math.PI / 2;
      poolBasinFloor.position.set(poolCenterX, 0.14, poolCenterZ);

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
      waterMesh = new THREE.Mesh(new THREE.PlaneGeometry(poolW, poolD), waterMat);
      waterMesh.rotation.x = -Math.PI / 2;
      waterMesh.position.set(poolCenterX, 0.21, poolCenterZ);
      tagInteract(waterMesh, {
        kind: 'POOL',
        label: 'Rooftop Infinity Pool',
        walkX: poolCenterX + poolW * 0.35,
        walkZ: poolCenterZ,
        yaw: -Math.PI / 2,
        pose: 'STAND',
      });
      roomGroup.add(coping, poolBasinFloor, waterMesh);

      const poolGlow = new THREE.PointLight('#22d3ee', 2.4, 9);
      poolGlow.position.set(poolCenterX, 0.85, poolCenterZ);
      powerVisualRefs.current.poolLight = poolGlow;
      roomGroup.add(poolGlow);

      // Balustrade
      const glassMat = new THREE.MeshStandardMaterial({
        color: '#bae6fd',
        transparent: true,
        opacity: 0.36,
        roughness: 0.08,
        metalness: 0.15,
      });
      const backGlass = new THREE.Mesh(new THREE.BoxGeometry(12.9, 1.0, 0.08), glassMat);
      backGlass.position.set(0, 0.56, -5.42);
      const leftGlass = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.0, 10.9), glassMat);
      leftGlass.position.set(-6.42, 0.56, 0);
      roomGroup.add(backGlass, leftGlass);

      // Interactive Reclining Sun Loungers
      const loungerMat = new THREE.MeshStandardMaterial({ color: '#fafaf9', roughness: 0.48 });
      const teakFrameMat = new THREE.MeshStandardMaterial({ color: '#78350f', roughness: 0.65 });
      [-2.8, -0.3].forEach((lz, lIdx) => {
        const lGroup = new THREE.Group();
        lGroup.position.set(3.9, 0.12, lz);
        const base = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.14, 0.92), teakFrameMat);
        base.position.y = 0.07;
        base.castShadow = true;
        const cushion = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.12, 0.82), loungerMat);
        cushion.position.set(-0.25, 0.18, 0);
        const backrest = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.12, 0.82), loungerMat);
        backrest.position.set(0.68, 0.33, 0);
        backrest.rotation.z = 0.45;
        const towel = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.58, 10), accentMat);
        towel.rotation.x = Math.PI / 2;
        towel.position.set(0.58, 0.44, 0);
        lGroup.add(base, cushion, backrest, towel);
        tagInteract(lGroup, {
          kind: 'LOUNGER',
          label: `Pool Sun Lounger #${lIdx + 1}`,
          walkX: 3.65,
          walkZ: lz,
          yaw: -Math.PI / 2,
          pose: 'RECLINE_LOUNGER',
          seatY: 0.42,
        });
        roomGroup.add(lGroup);
      });

      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 2.55, 10), chromeMat);
      pole.position.set(4.0, 1.32, -1.55);
      const canopy = new THREE.Mesh(new THREE.ConeGeometry(1.75, 0.55, 10), accentMat);
      canopy.position.set(4.0, 2.58, -1.55);
      roomGroup.add(pole, canopy);

      // Poolside Cabana Table (usable for Laptop!) & Barstools
      const cabanaGroup = new THREE.Group();
      cabanaGroup.position.set(3.4, 0.12, 3.25);
      const cabTop = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.72, 0.07, 18), copingMat);
      cabTop.position.y = 0.72;
      cabTop.castShadow = true;
      const cabStem = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.24, 0.7, 10), chromeMat);
      cabStem.position.y = 0.36;
      cabanaGroup.add(cabTop, cabStem);
      tagInteract(cabanaGroup, {
        kind: 'LAPTOP_SURFACE',
        label: 'Poolside Cabana Table',
        walkX: 3.4,
        walkZ: 2.35,
        yaw: 0,
        pose: 'SIT_TYPING',
        seatY: 0.48,
      });
      roomGroup.add(cabanaGroup);

      const cabanaChair = new THREE.Group();
      cabanaChair.position.set(3.4, 0.12, 2.35);
      const ccSeat = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.24, 0.08, 14), accentMat);
      ccSeat.position.y = 0.42;
      const ccLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.18, 0.4, 10), chromeMat);
      ccLeg.position.y = 0.2;
      cabanaChair.add(ccSeat, ccLeg);
      tagInteract(cabanaChair, {
        kind: 'CHAIR',
        label: 'Cabana Stool',
        walkX: 3.4,
        walkZ: 2.35,
        yaw: 0,
        pose: 'SIT_RELAX',
        seatY: 0.48,
      });
      roomGroup.add(cabanaChair);

      const poolLaptop = buildPortableLaptopMesh(3.4, 0.89, 3.25, Math.PI);
      laptopMeshRef.current = poolLaptop;
      tagInteract(poolLaptop, {
        kind: 'LAPTOP_SURFACE',
        label: 'Poolside Cabana Table',
        walkX: 3.4,
        walkZ: 2.35,
        yaw: 0,
        pose: 'SIT_TYPING',
        seatY: 0.48,
      });
      roomGroup.add(poolLaptop);

      // Poolside Bar Counter + Interactive Barstools
      const barCounter = new THREE.Mesh(new THREE.BoxGeometry(3.8, 1.02, 1.05), teakMat);
      barCounter.position.set(-1.5, 0.54, 3.6);
      barCounter.castShadow = true;
      const barTop = new THREE.Mesh(new THREE.BoxGeometry(4.0, 0.1, 1.28), copingMat);
      barTop.position.set(-1.5, 1.08, 3.6);
      const barAccent = new THREE.Mesh(new THREE.BoxGeometry(3.82, 0.16, 1.08), accentMat);
      barAccent.position.set(-1.5, 0.94, 3.6);
      roomGroup.add(barCounter, barTop, barAccent);

      [-2.7, -1.5, -0.3].forEach((sx, sIdx) => {
        const stool = new THREE.Group();
        stool.position.set(sx, 0.04, 2.55);
        const stoolStem = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.16, 0.66, 10), chromeMat);
        stoolStem.position.y = 0.33;
        const stoolSeat = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.2, 0.08, 14), accentMat);
        stoolSeat.position.y = 0.67;
        stool.add(stoolStem, stoolSeat);
        tagInteract(stool, {
          kind: 'CHAIR',
          label: `Sky Barstool #${sIdx + 1}`,
          walkX: sx,
          walkZ: 2.55,
          yaw: 0,
          pose: 'SIT_RELAX',
          seatY: 0.68,
        });
        roomGroup.add(stool);
      });

      [
        [-5.6, -4.6],
        [5.6, -4.6],
        [-5.6, 4.4],
      ].forEach(([px, pz]) => {
        const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.24, 0.52, 10), copingMat);
        pot.position.set(px, 0.3, pz);
        const foliage = new THREE.Mesh(
          new THREE.DodecahedronGeometry(0.48, 1),
          new THREE.MeshStandardMaterial({ color: '#15803d', roughness: 0.72 })
        );
        foliage.position.set(px, 0.85, pz);
        roomGroup.add(pot, foliage);
      });
    } else {
      // Distinct Suite Interior Architecture per Hotel
      const { roomW, roomD, floorStyle, wallHex, trimHex, hasDedicatedDesk, bed, workSpot, loungeSpot, tvSpot, bathSpot } = suiteArch;
      walkBounds = {
        minX: -(roomW / 2 - 0.75),
        maxX: roomW / 2 - 0.75,
        minZ: -(roomD / 2 - 0.75),
        maxZ: roomD / 2 - 0.75,
      };

      const floorTex = makeHotelTexture(256, 256, (ctx, w, h) => {
        if (floorStyle === 'DARK_GOLD_MARBLE') {
          ctx.fillStyle = '#18181b';
          ctx.fillRect(0, 0, w, h);
          const s = 64;
          for (let y = 0; y < h; y += s) {
            for (let x = 0; x < w; x += s) {
              const v = 26 + (((x * 9 + y * 13) % 12) - 6);
              ctx.fillStyle = `rgb(${v}, ${v}, ${v + 4})`;
              ctx.fillRect(x + 1, y + 1, s - 2, s - 2);
            }
          }
          ctx.strokeStyle = 'rgba(234, 179, 8, 0.35)';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(0, 50);
          ctx.bezierCurveTo(80, 110, 170, 20, 256, 95);
          ctx.moveTo(20, 220);
          ctx.bezierCurveTo(100, 170, 180, 235, 256, 180);
          ctx.stroke();
        } else if (floorStyle === 'CREAM_MARBLE') {
          ctx.fillStyle = '#e7e5e4';
          ctx.fillRect(0, 0, w, h);
          const s = 64;
          for (let y = 0; y < h; y += s) {
            for (let x = 0; x < w; x += s) {
              const v = 228 + (((x * 11 + y * 17) % 14) - 7);
              ctx.fillStyle = `rgb(${v}, ${v - 2}, ${v - 7})`;
              ctx.fillRect(x + 1, y + 1, s - 2, s - 2);
            }
          }
          ctx.strokeStyle = 'rgba(16, 185, 129, 0.2)';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(0, 40);
          ctx.bezierCurveTo(90, 90, 160, 10, 256, 75);
          ctx.stroke();
        } else if (floorStyle === 'SLATE_HERRING') {
          ctx.fillStyle = '#334155';
          ctx.fillRect(0, 0, w, h);
          const s = 32;
          for (let y = 0; y < h; y += s) {
            for (let x = 0; x < w; x += s) {
              const v = 52 + (((x + y) / s) % 2 === 0 ? 10 : -4);
              ctx.fillStyle = `rgb(${v}, ${v + 10}, ${v + 24})`;
              ctx.fillRect(x + 1, y + 1, s - 2, s - 2);
            }
          }
        } else if (floorStyle === 'BEACH_TERRACOTTA') {
          ctx.fillStyle = '#d6a87c';
          ctx.fillRect(0, 0, w, h);
          for (let y = 0; y < h; y += 24) {
            const v = 188 + ((y * 5) % 22);
            ctx.fillStyle = `rgb(${v + 24}, ${Math.round(v * 0.8)}, ${Math.round(v * 0.56)})`;
            ctx.fillRect(0, y + 1, w, 21);
          }
        } else {
          // OAK_WARM
          ctx.fillStyle = '#78350f';
          ctx.fillRect(0, 0, w, h);
          for (let y = 0; y < h; y += 22) {
            const v = 116 + ((y * 5) % 28);
            ctx.fillStyle = `rgb(${v + 26}, ${Math.round(v * 0.62)}, 26)`;
            ctx.fillRect(0, y + 1, w, 20);
          }
        }
      }, 3, 3);

      const wallTex = makeHotelTexture(256, 256, (ctx, w, h) => {
        ctx.fillStyle = wallHex;
        ctx.fillRect(0, 0, w, h);
        for (let i = 0; i < 800; i++) {
          ctx.fillStyle = 'rgba(148, 163, 184, 0.12)';
          ctx.fillRect((i * 73) % w, (i * 139) % h, 2, 2);
        }
      }, 2, 1);

      const rugTex = makeHotelTexture(256, 256, (ctx, w, h) => {
        ctx.fillStyle = floorStyle === 'DARK_GOLD_MARBLE' ? '#2e1065' : '#1e293b';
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

      const floorMat = new THREE.MeshStandardMaterial({
        map: floorTex,
        roughness: floorStyle.includes('MARBLE') ? 0.24 : 0.52,
        metalness: floorStyle.includes('MARBLE') ? 0.08 : 0.02,
      });
      const timberTrimMat = new THREE.MeshStandardMaterial({ color: trimHex, roughness: 0.48 });
      const brassMat = new THREE.MeshStandardMaterial({ color: '#eab308', roughness: 0.22, metalness: 0.85 });
      const wallMat = new THREE.MeshStandardMaterial({ map: wallTex, roughness: 0.82 });
      const wallCapMat = new THREE.MeshStandardMaterial({ color: '#334155', roughness: 0.55 });

      const subSlab = new THREE.Mesh(
        new THREE.BoxGeometry(roomW + 0.4, 0.26, roomD + 0.4),
        new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.7 })
      );
      subSlab.position.set(0, -0.25, 0);
      const floor = new THREE.Mesh(new THREE.BoxGeometry(roomW, 0.16, roomD), floorMat);
      floor.position.set(0, -0.04, 0);
      floor.receiveShadow = true;
      roomGroup.add(subSlab, floor);
      floorPlaneMesh = floor;

      const backWall = new THREE.Mesh(new THREE.BoxGeometry(roomW + 0.2, 3.25, 0.24), wallMat);
      backWall.position.set(0, 1.62, -roomD / 2);
      const backCap = new THREE.Mesh(new THREE.BoxGeometry(roomW + 0.26, 0.08, 0.28), wallCapMat);
      backCap.position.set(0, 3.28, -roomD / 2);

      const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.24, 3.25, roomD + 0.2), wallMat);
      leftWall.position.set(-roomW / 2, 1.62, 0);
      const leftCap = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.08, roomD + 0.26), wallCapMat);
      leftCap.position.set(-roomW / 2, 3.28, 0);
      roomGroup.add(backWall, backCap, leftWall, leftCap);

      // Panoramic window accent on Ikeja & VI Lagoon
      if (hotel.id === 'hotel-ikeja-airport' || hotel.id === 'hotel-vi-lagoon') {
        const winGlass = new THREE.Mesh(
          new THREE.BoxGeometry(3.4, 1.55, 0.08),
          new THREE.MeshStandardMaterial({
            color: '#38bdf8',
            emissive: '#0284c7',
            emissiveIntensity: 0.35,
            transparent: true,
            opacity: 0.55,
          })
        );
        if (hotel.id === 'hotel-ikeja-airport') {
          winGlass.position.set(-2.5, 1.85, -roomD / 2 + 0.12);
        } else {
          winGlass.rotation.y = Math.PI / 2;
          winGlass.position.set(-roomW / 2 + 0.12, 1.85, 1.2);
        }
        roomGroup.add(winGlass);
      }

      // BED (Unique orientation & style per hotel, clickable to lie down!)
      const bedGroup = new THREE.Group();
      bedGroup.position.set(bed.x, 0.04, bed.z);
      bedGroup.rotation.y = bed.rotY;

      const frame = new THREE.Mesh(new THREE.BoxGeometry(bed.w, 0.34, bed.d), timberTrimMat);
      frame.position.y = 0.17;
      frame.castShadow = true;
      const hb = new THREE.Mesh(
        new THREE.BoxGeometry(bed.w + 0.08, bed.style === 'CANOPY' ? 2.1 : 1.15, 0.18),
        timberTrimMat
      );
      hb.position.set(0, bed.style === 'CANOPY' ? 1.05 : 0.62, -bed.d / 2 + 0.06);
      const mattress = new THREE.Mesh(
        new THREE.BoxGeometry(bed.w - 0.18, 0.3, bed.d - 0.2),
        new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.65 })
      );
      mattress.position.set(0, 0.45, 0);
      const blanket = new THREE.Mesh(
        new THREE.BoxGeometry(bed.w - 0.14, 0.32, bed.d * 0.62),
        new THREE.MeshStandardMaterial({ color: accentHex, roughness: 0.72 })
      );
      blanket.position.set(0, 0.47, bed.d * 0.16);
      bedGroup.add(frame, hb, mattress, blanket);

      [-bed.w * 0.24, bed.w * 0.24].forEach((px) => {
        const pillow = new THREE.Mesh(
          new THREE.BoxGeometry(bed.w * 0.34, 0.15, 0.48),
          new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.6 })
        );
        pillow.position.set(px, 0.66, -bed.d / 2 + 0.44);
        bedGroup.add(pillow);
      });

      if (bed.style === 'CANOPY') {
        const postGeo = new THREE.CylinderGeometry(0.055, 0.055, 2.2, 8);
        [
          [-bed.w / 2 + 0.1, -bed.d / 2 + 0.1],
          [bed.w / 2 - 0.1, -bed.d / 2 + 0.1],
          [-bed.w / 2 + 0.1, bed.d / 2 - 0.1],
          [bed.w / 2 - 0.1, bed.d / 2 - 0.1],
        ].forEach(([cx, cz]) => {
          const post = new THREE.Mesh(postGeo, brassMat);
          post.position.set(cx, 1.1, cz);
          bedGroup.add(post);
        });
      }

      // Compute head-to-foot offset in world space (local -Z is headboard, +Z is foot)
      const sinB = Math.sin(bed.rotY);
      const cosB = Math.cos(bed.rotY);
      const bedFootWalkX = bed.x + sinB * 0.75;
      const bedFootWalkZ = bed.z + cosB * 0.75;
      tagInteract(bedGroup, {
        kind: 'BED',
        label: `${hotel.name} Bed`,
        walkX: bedFootWalkX,
        walkZ: bedFootWalkZ,
        yaw: bed.rotY,
        pose: 'LIE_BED',
        bedTopY: bed.topY,
      });
      roomGroup.add(bedGroup);

      // Nightstand lamp beside bed
      const ns = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.56, 0.56), timberTrimMat);
      ns.position.set(bed.x + cosB * (bed.w / 2 + 0.48), 0.32, bed.z - sinB * (bed.w / 2 + 0.48));
      const shadeMat = new THREE.MeshStandardMaterial({ color: '#fef3c7', emissive: '#f59e0b', emissiveIntensity: 1.15 });
      powerVisualRefs.current.shadeMat = shadeMat;
      const shade = new THREE.Mesh(
        new THREE.ConeGeometry(0.22, 0.28, 12),
        shadeMat
      );
      shade.position.set(ns.position.x, 0.78, ns.position.z);
      roomGroup.add(ns, shade);

      const warmSuiteLight = new THREE.PointLight('#fde68a', 2.6, 12);
      warmSuiteLight.position.set(bed.x, 2.5, bed.z);
      powerVisualRefs.current.suiteLight = warmSuiteLight;
      roomGroup.add(warmSuiteLight);

      // Wall-mounted Split AC Unit & Smart Power Breaker Box (Back Wall)
      const acBody = new THREE.Mesh(
        new THREE.BoxGeometry(1.32, 0.34, 0.28),
        new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.28 })
      );
      acBody.position.set(bed.x < 0 ? 1.8 : -1.8, 2.62, -roomD / 2 + 0.26);
      const acVent = new THREE.Mesh(
        new THREE.BoxGeometry(1.16, 0.06, 0.04),
        new THREE.MeshStandardMaterial({ color: '#0f172a', roughness: 0.5 })
      );
      acVent.position.set(acBody.position.x, 2.49, -roomD / 2 + 0.39);
      const acLedMat = new THREE.MeshStandardMaterial({
        color: '#0f172a',
        emissive: '#38bdf8',
        emissiveIntensity: 1.4,
      });
      powerVisualRefs.current.acLedMat = acLedMat;
      const acLed = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.04, 0.04), acLedMat);
      acLed.position.set(acBody.position.x + 0.5, 2.56, -roomD / 2 + 0.4);
      roomGroup.add(acBody, acVent, acLed);

      const breakerBox = new THREE.Mesh(
        new THREE.BoxGeometry(0.38, 0.52, 0.08),
        new THREE.MeshStandardMaterial({ color: '#334155', roughness: 0.45, metalness: 0.35 })
      );
      breakerBox.position.set(-roomW / 2 + 0.16, 1.55, roomD / 2 - 0.95);
      const breakerLedMat = new THREE.MeshStandardMaterial({
        color: '#0f172a',
        emissive: '#10b981',
        emissiveIntensity: 1.6,
      });
      powerVisualRefs.current.breakerLedMat = breakerLedMat;
      const breakerLed = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.1, 0.1), breakerLedMat);
      breakerLed.position.set(-roomW / 2 + 0.2, 1.64, roomD / 2 - 0.95);
      roomGroup.add(breakerBox, breakerLed);

      // TV CONSOLE (clickable!)
      const tvGroup = new THREE.Group();
      tvGroup.position.set(tvSpot.x, 0.04, tvSpot.z);
      tvGroup.rotation.y = tvSpot.rotY;
      const tvStand = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.58, 0.58), timberTrimMat);
      tvStand.position.y = 0.29;
      const tvBezel = new THREE.Mesh(
        new THREE.BoxGeometry(2.05, 1.15, 0.08),
        new THREE.MeshStandardMaterial({ color: '#09090b', roughness: 0.35 })
      );
      tvBezel.position.set(0, 1.38, -0.1);
      const tvScreenMat = new THREE.MeshStandardMaterial({ color: '#0f172a', emissive: '#0284c7', emissiveIntensity: 0.56 });
      powerVisualRefs.current.tvScreenMat = tvScreenMat;
      const tvScreen = new THREE.Mesh(
        new THREE.BoxGeometry(1.92, 1.02, 0.09),
        tvScreenMat
      );
      tvScreen.position.set(0, 1.38, -0.08);
      tvGroup.add(tvStand, tvBezel, tvScreen);
      tagInteract(tvGroup, {
        kind: 'TV',
        label: 'Smart Cable TV',
        walkX: tvSpot.walkX,
        walkZ: tvSpot.walkZ,
        yaw: tvSpot.rotY,
        pose: 'STAND',
      });
      roomGroup.add(tvGroup);

      // WORK SPOT: EITHER DEDICATED DESK OR SUITE TABLE (No Desk -> uses Table!)
      const workTableGroup = new THREE.Group();
      workTableGroup.position.set(workSpot.x, 0.04, workSpot.z);
      if (hasDedicatedDesk) {
        const isEastWall = hotel.id === 'hotel-ikoyi-royal';
        if (isEastWall) workTableGroup.rotation.y = -Math.PI / 2;
        const dTop = new THREE.Mesh(
          new THREE.BoxGeometry(1.85, 0.09, 0.85),
          floorStyle === 'DARK_GOLD_MARBLE'
            ? new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.22 })
            : timberTrimMat
        );
        dTop.position.y = workSpot.surfaceY - 0.04;
        dTop.castShadow = true;
        const dLegL = new THREE.Mesh(new THREE.BoxGeometry(0.1, workSpot.surfaceY - 0.08, 0.75), wallCapMat);
        dLegL.position.set(-0.82, (workSpot.surfaceY - 0.08) / 2, 0);
        const dLegR = dLegL.clone();
        dLegR.position.set(0.82, (workSpot.surfaceY - 0.08) / 2, 0);
        const deskLampMat = new THREE.MeshStandardMaterial({ color: '#fef08a', emissive: '#eab308', emissiveIntensity: 1.0 });
        powerVisualRefs.current.deskLampMat = deskLampMat;
        const deskLamp = new THREE.Mesh(
          new THREE.ConeGeometry(0.14, 0.18, 10),
          deskLampMat
        );
        deskLamp.position.set(0.64, workSpot.surfaceY + 0.16, -0.2);
        workTableGroup.add(dTop, dLegL, dLegR, deskLamp);
      } else {
        // Bistro / Veranda Table (used for Laptop + Room Service!)
        const tTop = new THREE.Mesh(
          new THREE.CylinderGeometry(0.68, 0.68, 0.07, 20),
          hotel.id === 'hotel-vi-lagoon'
            ? new THREE.MeshStandardMaterial({ color: '#f5f5f4', roughness: 0.2 })
            : hotel.id === 'hotel-lekki-sky'
            ? new THREE.MeshStandardMaterial({ color: '#d97706', roughness: 0.65 })
            : timberTrimMat
        );
        tTop.position.y = workSpot.surfaceY - 0.04;
        tTop.castShadow = true;
        const tStem = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.24, workSpot.surfaceY - 0.08, 12), brassMat);
        tStem.position.y = (workSpot.surfaceY - 0.08) / 2;
        workTableGroup.add(tTop, tStem);
      }
      tagInteract(workTableGroup, {
        kind: 'LAPTOP_SURFACE',
        label: workSpot.label,
        walkX: workSpot.chairX,
        walkZ: workSpot.chairZ,
        yaw: workSpot.chairYaw,
        pose: 'SIT_TYPING',
        seatY: workSpot.seatY,
      });
      roomGroup.add(workTableGroup);

      // Chair at the Desk / Table (tapping sits you down cleanly!)
      const workChairGroup = new THREE.Group();
      workChairGroup.position.set(workSpot.chairX, 0.04, workSpot.chairZ);
      workChairGroup.rotation.y = workSpot.chairYaw;
      const wcSeat = new THREE.Mesh(
        new THREE.BoxGeometry(0.56, 0.09, 0.56),
        new THREE.MeshStandardMaterial({ color: accentHex, roughness: 0.65 })
      );
      wcSeat.position.y = workSpot.seatY - 0.04;
      wcSeat.castShadow = true;
      const wcBack = new THREE.Mesh(
        new THREE.BoxGeometry(0.54, hasDedicatedDesk ? 0.65 : 0.48, 0.09),
        new THREE.MeshStandardMaterial({ color: trimHex, roughness: 0.6 })
      );
      wcBack.position.set(0, workSpot.seatY + (hasDedicatedDesk ? 0.3 : 0.22), -0.24);
      const wcStem = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.22, workSpot.seatY - 0.08, 10), wallCapMat);
      wcStem.position.y = (workSpot.seatY - 0.08) / 2;
      workChairGroup.add(wcSeat, wcBack, wcStem);
      tagInteract(workChairGroup, {
        kind: 'CHAIR',
        label: hasDedicatedDesk ? 'Desk Chair' : 'Table Chair',
        walkX: workSpot.chairX,
        walkZ: workSpot.chairZ,
        yaw: workSpot.chairYaw,
        pose: hasLaptopAvailableHere ? 'SIT_TYPING' : 'SIT_RELAX',
        seatY: workSpot.seatY,
      });
      roomGroup.add(workChairGroup);

      // Portable 3D Laptop placed directly onto the hotel desk or table!
      const suiteLaptop = buildPortableLaptopMesh(
        workSpot.x,
        workSpot.surfaceY + 0.055,
        workSpot.z,
        workSpot.chairYaw + Math.PI
      );
      laptopMeshRef.current = suiteLaptop;
      tagInteract(suiteLaptop, {
        kind: 'LAPTOP_SURFACE',
        label: workSpot.label,
        walkX: workSpot.chairX,
        walkZ: workSpot.chairZ,
        yaw: workSpot.chairYaw,
        pose: 'SIT_TYPING',
        seatY: workSpot.seatY,
      });
      roomGroup.add(suiteLaptop);

      // LOUNGE RUG + INTERACTIVE SOFA / ARMCHAIR / STOOL
      const rug = new THREE.Mesh(
        new THREE.BoxGeometry(3.1, 0.04, 2.3),
        new THREE.MeshStandardMaterial({ map: rugTex, roughness: 0.92 })
      );
      rug.position.set(loungeSpot.x + (loungeSpot.x < 0 ? 0.9 : -0.9), 0.06, loungeSpot.z);
      rug.receiveShadow = true;
      roomGroup.add(rug);

      const loungeGroup = new THREE.Group();
      loungeGroup.position.set(loungeSpot.x, 0.04, loungeSpot.z);
      loungeGroup.rotation.y = loungeSpot.yaw;
      if (loungeSpot.type === 'SOFA') {
        const sSeat = new THREE.Mesh(
          new THREE.BoxGeometry(1.9, 0.38, 0.9),
          new THREE.MeshStandardMaterial({ color: accentHex, roughness: 0.72 })
        );
        sSeat.position.y = 0.21;
        sSeat.castShadow = true;
        const sBack = new THREE.Mesh(
          new THREE.BoxGeometry(1.9, 0.68, 0.22),
          new THREE.MeshStandardMaterial({ color: trimHex, roughness: 0.72 })
        );
        sBack.position.set(0, 0.5, -0.36);
        loungeGroup.add(sSeat, sBack);
      } else if (loungeSpot.type === 'ARMCHAIR') {
        const aSeat = new THREE.Mesh(
          new THREE.BoxGeometry(0.92, 0.38, 0.88),
          new THREE.MeshStandardMaterial({ color: accentHex, roughness: 0.72 })
        );
        aSeat.position.y = 0.21;
        aSeat.castShadow = true;
        const aBack = new THREE.Mesh(
          new THREE.BoxGeometry(0.92, 0.68, 0.2),
          new THREE.MeshStandardMaterial({ color: trimHex, roughness: 0.72 })
        );
        aBack.position.set(0, 0.5, -0.34);
        loungeGroup.add(aSeat, aBack);
      } else {
        const stSeat = new THREE.Mesh(
          new THREE.CylinderGeometry(0.24, 0.22, 0.08, 14),
          new THREE.MeshStandardMaterial({ color: accentHex, roughness: 0.65 })
        );
        stSeat.position.y = 0.42;
        const stLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.16, 0.4, 8), wallCapMat);
        stLeg.position.y = 0.2;
        loungeGroup.add(stSeat, stLeg);
      }
      tagInteract(loungeGroup, {
        kind: 'CHAIR',
        label: loungeSpot.type === 'SOFA' ? 'Suite Lounge Sofa' : loungeSpot.type === 'ARMCHAIR' ? 'Velvet Armchair' : 'Bistro Stool',
        walkX: loungeSpot.x,
        walkZ: loungeSpot.z,
        yaw: loungeSpot.yaw,
        pose: 'SIT_RELAX',
        seatY: loungeSpot.seatY,
      });
      roomGroup.add(loungeGroup);

      // EN-SUITE BATHROOM (Shower or Luxury Tub, clickable!)
      const bathGroup = new THREE.Group();
      bathGroup.position.set(bathSpot.x, 0.04, bathSpot.z);
      const bathFloor = new THREE.Mesh(
        new THREE.BoxGeometry(3.6, 0.04, 3.4),
        new THREE.MeshStandardMaterial({ map: bathTileTex, roughness: 0.35 })
      );
      bathFloor.position.y = 0.02;
      const bathGlass = new THREE.Mesh(
        new THREE.BoxGeometry(0.14, 2.45, 3.2),
        new THREE.MeshStandardMaterial({ color: '#cbd5e1', transparent: true, opacity: 0.55, roughness: 0.18 })
      );
      bathGlass.position.set(-1.75, 1.25, 0);
      bathGroup.add(bathFloor, bathGlass);

      if (bathSpot.hasTub) {
        const tubOuter = new THREE.Mesh(
          new THREE.BoxGeometry(2.05, 0.58, 1.1),
          new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.18 })
        );
        tubOuter.position.set(0.3, 0.31, 0.65);
        const tubWater = new THREE.Mesh(
          new THREE.BoxGeometry(1.78, 0.08, 0.86),
          new THREE.MeshStandardMaterial({ color: '#38bdf8', roughness: 0.08 })
        );
        tubWater.position.set(0.3, 0.58, 0.65);
        bathGroup.add(tubOuter, tubWater);
      } else {
        const showerTray = new THREE.Mesh(
          new THREE.BoxGeometry(1.4, 0.1, 1.4),
          new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.25 })
        );
        showerTray.position.set(0.5, 0.07, 0.6);
        const showerHead = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.08, 0.08, 10), brassMat);
        showerHead.position.set(0.5, 2.1, 0.9);
        bathGroup.add(showerTray, showerHead);
      }

      const vanity = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.8, 0.6), timberTrimMat);
      vanity.position.set(0.4, 0.42, -1.05);
      const basin = new THREE.Mesh(
        new THREE.CylinderGeometry(0.26, 0.22, 0.12, 14),
        new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.15 })
      );
      basin.position.set(0.4, 0.86, -1.05);
      bathGroup.add(vanity, basin);
      tagInteract(bathGroup, {
        kind: 'BATH',
        label: bathSpot.hasTub ? 'En-Suite Spa Tub' : 'En-Suite Shower',
        walkX: bathSpot.walkX,
        walkZ: bathSpot.walkZ,
        yaw: Math.PI / 2,
        pose: 'STAND',
      });
      roomGroup.add(bathGroup);

      // Decorative plant in corner
      const plantPot = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.18, 0.44, 10), brassMat);
      plantPot.position.set(-roomW / 2 + 0.65, 0.26, -roomD / 2 + 0.65);
      const plantFoliage = new THREE.Mesh(
        new THREE.DodecahedronGeometry(0.42, 1),
        new THREE.MeshStandardMaterial({ color: '#15803d', roughness: 0.72 })
      );
      plantFoliage.position.set(-roomW / 2 + 0.65, 0.75, -roomD / 2 + 0.65);
      roomGroup.add(plantPot, plantFoliage);
    }

    // Player Avatar wrapped in container so pose Y-offsets stay silky smooth
    const avatarContainer = new THREE.Group();
    const playerOutfit = PLAYER_OUTFITS.find((o) => o.id === equippedOutfitId);
    const human = buildStylizedHuman({
      gender: playerGender,
      outfit: playerOutfit,
      scale: 0.92,
      withSelectionRing: true,
      selectionRingColor: 0xfbbf24,
    });
    avatarContainer.add(human);
    avatarContainer.position.set(avatarTargetRef.current.x, 0.04, avatarTargetRef.current.z);
    scene.add(avatarContainer);

    // Orbit, Zoom & Tap-to-Interact Raycasting
    const raycaster = new THREE.Raycaster();
    const ptr = new THREE.Vector2();
    let isDragging = false;
    let movedDrag = false;
    let downX = 0;
    let downY = 0;

    const onPointerDown = (e: PointerEvent) => {
      isDragging = true;
      movedDrag = false;
      downX = e.clientX;
      downY = e.clientY;
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!isDragging) return;
      const dx = e.clientX - downX;
      const dy = e.clientY - downY;
      if (Math.hypot(dx, dy) > 6) movedDrag = true;
      if (movedDrag) {
        downX = e.clientX;
        downY = e.clientY;
        orbitRef.current.azimuth -= dx * 0.008;
        orbitRef.current.polar = Math.max(0.45, Math.min(1.25, orbitRef.current.polar - dy * 0.006));
        syncCameraFraming();
      }
    };
    const onPointerUp = (e: PointerEvent) => {
      if (!isDragging) return;
      isDragging = false;
      if (movedDrag) return;
      const rect = renderer.domElement.getBoundingClientRect();
      ptr.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      ptr.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(ptr, camera);

      const objHits = raycaster.intersectObjects(interactiveObjects, true).filter((h) => h.object.visible);
      if (objHits.length > 0) {
        let cur: THREE.Object3D | null = objHits[0].object;
        let meta: HotelInteractMeta | undefined;
        while (cur && !meta) {
          meta = cur.userData?.hotelInteract as HotelInteractMeta | undefined;
          cur = cur.parent;
        }
        if (meta && interactHandlerRef.current) {
          interactHandlerRef.current(meta);
          return;
        }
      }

      if (floorPlaneMesh) {
        const floorHits = raycaster.intersectObject(floorPlaneMesh, false);
        if (floorHits.length > 0) {
          const p = floorHits[0].point;
          const clampedX = Math.max(walkBounds.minX, Math.min(walkBounds.maxX, p.x));
          const clampedZ = Math.max(walkBounds.minZ, Math.min(walkBounds.maxZ, p.z));
          avatarTargetRef.current = { x: clampedX, z: clampedZ, arrivePose: 'STAND' };
          currentPoseRef.current = 'WALK';
          setActivePoseUi('STAND');
        }
      }
    };
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      orbitRef.current.zoom = Math.max(0.65, Math.min(2.15, orbitRef.current.zoom - e.deltaY * 0.0012));
      syncCameraFraming();
    };

    const domElem = renderer.domElement;
    domElem.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    domElem.addEventListener('wheel', onWheel, { passive: false });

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

      const tgt = avatarTargetRef.current;
      const dx = tgt.x - avatarContainer.position.x;
      const dz = tgt.z - avatarContainer.position.z;
      const dist = Math.hypot(dx, dz);

      let activePose: AvatarPoseMode;
      if (dist > 0.1) {
        const moveLerp = 1 - Math.exp(-6.5 * dt);
        avatarContainer.position.x += dx * moveLerp;
        avatarContainer.position.z += dz * moveLerp;
        avatarContainer.rotation.y = Math.atan2(dx, dz);
        activePose = 'WALK';
      } else {
        if (typeof tgt.yaw === 'number') {
          let diff = tgt.yaw - avatarContainer.rotation.y;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          avatarContainer.rotation.y += diff * (1 - Math.exp(-10 * dt));
        }
        activePose = tgt.arrivePose;
      }
      currentPoseRef.current = activePose;

      applyAvatarPose(avatarContainer, human, activePose, t, dt, {
        scale: 0.92,
        floorY: 0.04,
        seatY: tgt.seatY ?? 0.46,
        bedTopY: tgt.bedTopY ?? 0.68,
      });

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
      syncCameraFraming();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      domElem.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      domElem.removeEventListener('wheel', onWheel);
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
  }, [isOpen, hotel.id, hotel.accentHex, hotel.nightlyRateNaira, isRooftopPoolFloor, playerGender, equippedOutfitId, graphicsQuality, suiteArch, laptopOwned, laptopInBag, laptopBroken]);

  if (!isOpen) return null;

  const totalCost = hotel.nightlyRateNaira * selectedNights;
  const availFunds = payFrom === 'BANK' ? (gameState.bankBalanceNaira || 0) : gameState.walletNaira;

  const handleFloorChange = (nextFloor: number) => {
    const clamped = Math.max(1, Math.min(hotel.floors, nextFloor));
    setCurrentFloor(clamped);
    onUpdateFloor(clamped);
    soundEngine.playCoin();
    if (hotel.hasRooftopPool && clamped === hotel.floors) {
      avatarTargetRef.current = { x: 1.4, z: 1.6, arrivePose: 'STAND' };
      setActivePoseUi('STAND');
      showToast(`🏊 Elevator arrived at Floor ${clamped} — Rooftop Infinity Pool Deck!`);
    } else {
      avatarTargetRef.current = { x: 0, z: 1.2, arrivePose: 'STAND' };
      setActivePoseUi('STAND');
      showToast(`🛗 Floor ${clamped} of ${hotel.floors} — ${suiteArch.workSpot.label} Suite`);
    }
  };

  const handleRoomSleep = () => {
    if (!isBookedHere) {
      showToast('🔑 Check in at reception first before resting in a suite!');
      return;
    }
    const sinB = Math.sin(suiteArch.bed.rotY);
    const cosB = Math.cos(suiteArch.bed.rotY);
    avatarTargetRef.current = {
      x: suiteArch.bed.x + sinB * 0.75,
      z: suiteArch.bed.z + cosB * 0.75,
      yaw: suiteArch.bed.rotY,
      arrivePose: 'LIE_BED',
      bedTopY: suiteArch.bed.topY,
    };
    setActivePoseUi('LIE_BED');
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
    avatarTargetRef.current = { x: -1.6, z: -1.2, arrivePose: 'STAND' };
    setActivePoseUi('STAND');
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
    avatarTargetRef.current = {
      x: suiteArch.workSpot.chairX,
      z: suiteArch.workSpot.chairZ,
      yaw: suiteArch.workSpot.chairYaw,
      arrivePose: 'SIT_RELAX',
      seatY: suiteArch.workSpot.seatY,
    };
    setActivePoseUi('SIT_RELAX');
    soundEngine.playCoin();
    onUpdateNeeds?.({
      hunger: 100,
      energy: Math.min(100, (gameState.needs?.energy ?? 70) + 25),
      fun: Math.min(100, (gameState.needs?.fun ?? 60) + 12),
    });
    showToast(`🍽️ Room Service served at ${suiteArch.workSpot.label}! Hunger 100% (-₦${mealCost.toLocaleString()})`);
  };

  const handleHotShower = () => {
    if (!isBookedHere) {
      showToast('🔑 Book a room first to use the suite shower.');
      return;
    }
    avatarTargetRef.current = {
      x: suiteArch.bathSpot.walkX,
      z: suiteArch.bathSpot.walkZ,
      yaw: Math.PI / 2,
      arrivePose: 'STAND',
    };
    setActivePoseUi('STAND');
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
    if (!effectivePowerOnline) {
      showToast('🌑 No Power! Switch ON Backup Gen or Master Power to watch Cable TV.');
      return;
    }
    setTvActive(true);
    avatarTargetRef.current = {
      x: suiteArch.loungeSpot.x,
      z: suiteArch.loungeSpot.z,
      yaw: suiteArch.loungeSpot.yaw,
      arrivePose: 'SIT_RELAX',
      seatY: suiteArch.loungeSpot.seatY,
    };
    setActivePoseUi('SIT_RELAX');
    soundEngine.playCoin();
    onUpdateNeeds?.({
      fun: Math.min(100, (gameState.needs?.fun ?? 55) + 32),
      energy: Math.min(100, (gameState.needs?.energy ?? 75) + (acOn ? 12 : 8)),
    });
    onAdvanceTime?.(30, false, false);
    showToast(`📺 Relaxed on lounge seating watching DSTV (${activePowerSource} Power${acOn ? ' · Split AC Cool' : ''}) (+32% Fun)!`);
  };

  const handleToggleGenerator = () => {
    soundEngine.playCoin();
    setBackupGenOn((prev) => {
      const next = !prev;
      showToast(
        next
          ? `🔌 ${powerSpec.backupLabel} STARTED! Suite power & AC backup active.`
          : `🛑 ${powerSpec.backupLabel} switched OFF.`
      );
      return next;
    });
  };

  const handleToggleMasterBreaker = () => {
    soundEngine.playCoin();
    setMasterBreakerOn((prev) => {
      const next = !prev;
      showToast(next ? '⚡ Master Suite Power Breaker ON!' : '🌑 Master Suite Breaker OFF (Power Saver).');
      return next;
    });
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
                {hotel.district} · {suiteArch.hasDedicatedDesk ? 'Writing Desk' : suiteArch.workSpot.label} · {hotel.floors}F
              </span>
            </div>
          </div>

          <div className="flex items-center justify-center gap-2 flex-wrap">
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
            <button
              type="button"
              onClick={handleToggleMasterBreaker}
              className={`px-2.5 py-1.5 rounded-xl border text-[11px] font-mono font-bold flex items-center gap-1 cursor-pointer ${
                activePowerSource === 'NEPA'
                  ? 'bg-emerald-950/80 border-emerald-500/50 text-emerald-300'
                  : activePowerSource === 'SOLAR'
                  ? 'bg-amber-950/80 border-amber-400/50 text-amber-300'
                  : activePowerSource === 'GEN'
                  ? 'bg-sky-950/80 border-sky-400/50 text-sky-300'
                  : 'bg-rose-950/85 border-rose-500/60 text-rose-300'
              }`}
              title="Click to toggle Master Suite Power Breaker"
            >
              <Zap className="w-3 h-3" />
              <span>
                {activePowerSource === 'NEPA'
                  ? `${powerSpec.gridBand} ON`
                  : activePowerSource === 'SOLAR'
                  ? 'Solar Inverter ON'
                  : activePowerSource === 'GEN'
                  ? `${powerSpec.backupLabel} ON`
                  : 'POWER OFF'}
              </span>
            </button>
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
        <div ref={canvasMountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

        {/* Hint & Camera Controls (Top-Right) */}
        <div className="absolute top-3 right-3 z-20 flex items-center gap-1 bg-stone-950/85 border border-white/15 rounded-xl p-1 shadow-xl">
          <button
            type="button"
            onClick={() => {
              orbitRef.current.zoom = Math.min(2.15, orbitRef.current.zoom + 0.16);
              updateCameraRef.current?.();
            }}
            className="p-1.5 rounded-lg bg-stone-900 hover:bg-stone-800 text-stone-200 cursor-pointer"
            title="Zoom In"
          >
            <ZoomIn className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => {
              orbitRef.current.zoom = Math.max(0.65, orbitRef.current.zoom - 0.16);
              updateCameraRef.current?.();
            }}
            className="p-1.5 rounded-lg bg-stone-900 hover:bg-stone-800 text-stone-200 cursor-pointer"
            title="Zoom Out"
          >
            <ZoomOut className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => {
              orbitRef.current = { azimuth: Math.PI / 4, polar: 0.92, zoom: 1 };
              updateCameraRef.current?.();
            }}
            className="p-1.5 rounded-lg bg-stone-900 hover:bg-stone-800 text-amber-300 cursor-pointer"
            title="Reset Camera"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Interactive Tip Banner (Top-Left) */}
        <div className="absolute top-3 left-3 z-20 hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-stone-950/80 border border-white/10 text-[10.5px] font-mono text-stone-300 pointer-events-none">
          <span>Tap floor to walk · Tap chair/bed to sit/lie · Tap {suiteArch.hasDedicatedDesk ? 'desk' : 'table'} for laptop</span>
          {activePoseUi !== 'STAND' && activePoseUi !== 'WALK' && (
            <span className="px-1.5 py-0.5 rounded bg-amber-400/20 text-amber-300 font-bold">
              {activePoseUi === 'LIE_BED' ? 'Lying Down' : activePoseUi === 'RECLINE_LOUNGER' ? 'Reclining' : 'Seated'}
            </span>
          )}
        </div>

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
          <div className="absolute top-14 left-1/2 -translate-x-1/2 z-30 px-4 py-2 rounded-2xl bg-stone-950/95 border-2 border-amber-400 text-amber-200 text-xs font-bold shadow-2xl text-center max-w-md">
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

              {laptopOwned && onOpenLaptop && (
                <button
                  type="button"
                  onClick={handleUseLaptopOnSurface}
                  className={`px-3 py-2 rounded-xl font-bold text-xs flex items-center gap-1.5 cursor-pointer border ${
                    hasLaptopAvailableHere
                      ? 'bg-purple-600 hover:bg-purple-500 border-purple-300 text-white shadow-lg'
                      : 'bg-stone-900 hover:bg-stone-800 border-stone-700 text-stone-400'
                  }`}
                >
                  <Laptop className="w-3.5 h-3.5" />
                  <span>
                    {laptopInBag
                      ? `Laptop on ${isRooftopPoolFloor ? 'Cabana Table' : suiteArch.hasDedicatedDesk ? 'Desk' : 'Table'}`
                      : 'Laptop (At Home)'}
                  </span>
                </button>
              )}

              {laptopOwned && laptopInBag && onToggleLaptopInBag && (
                <button
                  type="button"
                  onClick={() => setIsLaptopPlacedOnTable((v) => !v)}
                  className="px-2.5 py-2 rounded-xl bg-stone-900 hover:bg-stone-800 border border-stone-700 text-purple-200 font-mono text-[11px] cursor-pointer"
                >
                  {isLaptopPlacedOnTable ? 'Pack Laptop' : 'Place on Table'}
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

              {/* Hotel / Lodge / Shortlet Power & Utility Controls */}
              <button
                type="button"
                onClick={handleToggleGenerator}
                className={`px-3 py-2 rounded-xl border font-bold text-xs flex items-center gap-1.5 cursor-pointer ${
                  backupGenOn
                    ? 'bg-sky-500/20 hover:bg-sky-500/30 border-sky-400/60 text-sky-200'
                    : 'bg-stone-900 hover:bg-stone-800 border-stone-700 text-stone-400'
                }`}
              >
                <Power className="w-3.5 h-3.5" />
                <span>{powerSpec.backupLabel}: {backupGenOn ? 'ON' : 'OFF'}</span>
              </button>

              {powerSpec.hasInverterSolar && (
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playCoin();
                    setSolarInverterOn((v) => !v);
                  }}
                  className={`px-3 py-2 rounded-xl border font-bold text-xs flex items-center gap-1.5 cursor-pointer ${
                    solarInverterOn
                      ? 'bg-amber-500/20 hover:bg-amber-500/30 border-amber-400/60 text-amber-200'
                      : 'bg-stone-900 hover:bg-stone-800 border-stone-700 text-stone-400'
                  }`}
                >
                  <Zap className="w-3.5 h-3.5" />
                  <span>Solar Inverter: {solarInverterOn ? 'ON' : 'OFF'}</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  soundEngine.playCoin();
                  setLightsOn((v) => !v);
                }}
                className={`px-3 py-2 rounded-xl border font-bold text-xs flex items-center gap-1.5 cursor-pointer ${
                  lightsOn && effectivePowerOnline
                    ? 'bg-yellow-400/20 hover:bg-yellow-400/30 border-yellow-400/60 text-yellow-200'
                    : 'bg-stone-900 hover:bg-stone-800 border-stone-700 text-stone-400'
                }`}
              >
                <Lightbulb className="w-3.5 h-3.5" />
                <span>Lights {lightsOn && effectivePowerOnline ? 'ON' : 'OFF'}</span>
              </button>

              {!isRooftopPoolFloor && (
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playCoin();
                    setAcOn((v) => !v);
                  }}
                  className={`px-3 py-2 rounded-xl border font-bold text-xs flex items-center gap-1.5 cursor-pointer ${
                    acOn && effectivePowerOnline
                      ? 'bg-cyan-500/20 hover:bg-cyan-500/30 border-cyan-400/60 text-cyan-200'
                      : 'bg-stone-900 hover:bg-stone-800 border-stone-700 text-stone-400'
                  }`}
                >
                  <Wind className="w-3.5 h-3.5" />
                  <span>Split AC {acOn && effectivePowerOnline ? 'ON' : 'OFF'}</span>
                </button>
              )}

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
