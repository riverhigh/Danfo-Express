import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import {
  Armchair,
  Backpack,
  Battery,
  BatteryCharging,
  Bed,
  Box,
  Car,
  Check,
  ChevronDown,
  Clock,
  DoorOpen,
  Film,
  Fuel,
  Home as HomeIcon,
  Laptop,
  Layers,
  Lightbulb,
  LogOut,
  MapPin,
  Maximize2,
  Move,
  Paintbrush,
  Pause,
  Play,
  Plus,
  Power,
  RotateCcw,
  RotateCw,
  Shirt,
  ShoppingBag,
  Signal,
  SlidersHorizontal,
  Smartphone,
  Snowflake,
  Sparkles,
  Sun,
  Trash2,
  Tv,
  User,
  Utensils,
  Wifi,
  Wind,
  Wrench,
  X,
  Zap,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import {
  DrugItemId,
  GameState,
  HomeFurniturePlacement,
  HomeStorageBox,
  PlayerOutfit,
  PowerBandId,
  HomePowerSummary,
  GraphicsQualityPreset,
  SolarBatteryChemistry,
  HomeAppliancesState,
  StoredItemRecord,
  PhoneHardwareHealth,
  PhoneHardwareIssues,
  HomeDisplayedImportItem,
  RikanoTankCapacityLiters,
} from '../types/game';
import { getImportedItemHomeEffect, ImportedPropVisualKind } from '../game/economyData';
import {
  PLAYER_OUTFITS,
  POWER_BAND_CONFIGS,
  HOME_GENERATOR_MODELS,
  HomeGeneratorModelId,
  SOLAR_BATTERY_SPECS,
  MAX_SOLAR_BATTERIES,
  GRAPHICS_QUALITY_PRESETS,
  HOUSE_TIERS,
  PLAYER_HOUSE_LOCATIONS,
  RIKANO_HOME_250_TANK_OPTIONS,
  getHomeGeneratorPrice,
  getGeneratorServiceCost,
  computeRikanoServiceStatus,
  HOME_WALL_PAINT_CHOICES,
  HOME_TRIM_PAINT_CHOICES,
  formatBackupDuration,
  computeHomePowerSummary,
  getDistrictNepaBand,
} from '../game/config';
import { DEALERSHIP_VEHICLE_MAP, isElectricVehicleId, litersToGallons } from '../game/dealershipData';
import {
  ALABA_STORAGE_PREFIX,
  getBoxUsedItems,
  getTotalHomeStorageCapacity,
  getTotalHomeStorageUsed,
  HOME_BOX_MAX_ITEMS,
  HOME_STORAGE_BOX_PRICE_NAIRA,
  MAX_HOME_STORAGE_BOXES,
  RAMAZON_STORAGE_PREFIX,
  StorageLocationTarget,
} from '../game/storageSystem';
import { StorageSystemModal } from './StorageSystemModal';
import { HomeKitchenModal, KitchenCookDestination } from './HomeKitchenModal';
import { getCupboardCapacity, getFridgeCapacity } from '../game/cookingData';
import { buildStylizedHuman, isSharedHumanResource } from '../game/three/ProceduralHuman';
import { applyAvatarPose, AvatarPoseMode } from '../game/three/avatarPose';
import { soundEngine } from '../audio/soundEngine';
import { formatGameDate } from '../hooks/useGameSave';
import { HOME_FURNITURE_CATALOG, HOME_FURNITURE_ONLY, isElectronicItem, type FurnitureCatalogItem } from '../game/furnitureCatalog';
import {
  DATA_BURN_RATES_MB,
  HomeBroadbandState,
  isHomeBroadbandActive,
  MOBILE_CARRIERS,
  MobileCarrierId,
} from '../game/digitalEcosystem';
import { formatMbCompact, NoDataPromptBanner } from './PhoneEcosystemApps';
import { PhonePlugMiniGame } from './PhonePlugMiniGame';
import {
  DEFAULT_HOME_ROOM_PRESETS,
  HomeRoomPreset,
  loadCustomRoomPresets,
  PresetRoomKey,
  ROOM_PRESET_ITEM_KEYS,
  ROOM_PRESET_KEYS,
  ROOM_PRESET_LABELS,
  saveCustomRoomPresets,
} from '../game/homeRoomPresets';

export { HOME_FURNITURE_CATALOG, type FurnitureCatalogItem };

type HouseViewMode = 'FULL_ROOF' | 'NO_ROOF' | 'LOW_WALLS' | 'NO_WALLS';

const HOUSE_VIEW_MODES: Array<{ id: HouseViewMode; label: string; shortLabel: string }> = [
  { id: 'FULL_ROOF', label: 'Full House + Roof', shortLabel: 'Full Roof' },
  { id: 'NO_ROOF', label: 'No Roof (Full Walls)', shortLabel: 'No Roof' },
  { id: 'LOW_WALLS', label: 'Less Walls (Cutaway)', shortLabel: 'Less Walls' },
  { id: 'NO_WALLS', label: 'No Walls (Sims Open)', shortLabel: 'No Walls' },
];

interface PlayerHome2DProps {
  gameState: GameState;
  homeTierIndex?: number;
  ownedFurniture?: string[];
  alabaHomeElectronicsCargo?: string[];
  onUnloadAlabaElectronicsAtHome?: () => { ok: boolean; msg: string; unloadedIds: string[] };
  playerGender?: 'MALE' | 'FEMALE';
  equippedOutfitId?: string;
  ownedOutfitIds?: string[];
  onEquipOutfit?: (outfitId: string) => void;
  onBuyOutfit?: (outfit: PlayerOutfit) => boolean;
  onUpdateHomeState?: (updates: {
    homeTierIndex?: number;
    ownedFurniture?: string[];
    homeFurnitureLayout?: Record<string, HomeFurniturePlacement>;
  }) => void;
  onUpdateWalletAndCred: (walletDelta: number, credDelta?: number, staminaSet?: number) => void;
  onDebitBankForHome?: (amountNaira: number, label: string, credBonus?: number) => boolean;
  onGoToDrive: () => void;
  onExitDoor?: () => void;
  onOpenPhone: () => void;
  onOpenMap?: () => void;
  onBackToMenu: () => void;
  onAdvanceTime?: (deltaOrTargetMinutes: number, isAbsoluteTarget?: boolean, advanceDay?: boolean) => void;
  onConsumeNoodles?: (pieces: number) => void;
  onUpdateNeeds?: (updates: Partial<GameState['needs']>) => void;
  onSprayCash?: (amountNaira: number, contextLabel?: string) => boolean;
  onHostHousePartyBroadcast?: (houseTitle: string) => void;
  ctaLabel?: string;
  danfoSpawnedAtBusStop?: boolean;
  onBoardDanfo?: () => void;
  powerBand?: PowerBandId;
  solarPackageId?: string | null;
  solarBatteryType?: SolarBatteryChemistry;
  solarBatteryCount?: number;
  solarInverterOn?: boolean;
  homeAppliances?: HomeAppliancesState;
  graphicsQuality?: GraphicsQualityPreset;
  homePowerSummary?: HomePowerSummary;
  ownedVehicles?: string[];
  activeVehicleId?: string;
  onSelectPowerBand?: (band: PowerBandId) => void;
  onChargeEvAtHome?: () => void;
  onBuyGenerator?: (
    modelId: HomeGeneratorModelId,
    payFrom?: 'WALLET' | 'BANK',
    tankLiters?: RikanoTankCapacityLiters
  ) => boolean;
  onToggleGenerator?: () => boolean;
  onToggleSolarInverter?: () => boolean;
  onToggleHomeAppliance?: (key: keyof HomeAppliancesState) => boolean;
  onRefuelGeneratorWithJerrycan?: (jerrycanId?: string) => boolean;
  onServiceGenerator?: (payFrom?: 'WALLET' | 'BANK') => boolean;
  onUpgradeSolarBattery?: (chemistry: SolarBatteryChemistry, nextCount: number, payFrom?: 'WALLET' | 'BANK') => boolean;
  wireStatus?: 'UNMET' | 'DECLINED' | 'ACCEPTED';
  laptopOwned?: boolean;
  laptopBroken?: boolean;
  laptopHealth?: number;
  laptopInBag?: boolean;
  onToggleLaptopInBag?: () => void;
  onOpenBag?: () => void;
  homeFurnitureLayout?: Record<string, HomeFurniturePlacement>;
  efccTraceMeter?: number;
  onOpenLaptop?: () => void;
  phoneBatteryPercent?: number;
  hasPowerBank?: boolean;
  powerBankPercent?: number;
  heatFatigue?: boolean;
  onChargePhone?: () => boolean;
  onUsePowerBank?: () => boolean;
  onCollectNeighborTip?: () => boolean;
  onSetSleepQuality?: (updates: { heatFatigue?: boolean; sleepBuffUntilDay?: number }) => void;
  homeBroadband?: HomeBroadbandState;
  mobileDataMb?: number;
  mobileCarrierId?: MobileCarrierId;
  streetHeat?: number;
  onReduceStreetHeat?: (amount: number, reason?: string) => void;
  onOpenBroadbandSettings?: () => void;
  onConsumeOnlineData?: (mbCost: number, opts?: { silentZero?: boolean }) => { ok: boolean; error?: string };
  homeStorageBoxes?: HomeStorageBox[];
  vehicleHiddenStorage?: Record<string, Partial<Record<DrugItemId, number>>>;
  vehicleStorageItems?: Record<string, StoredItemRecord[]>;
  installedHiddenStorageVehicles?: Record<string, boolean>;
  drugInventory?: Partial<Record<DrugItemId, number>>;
  kushGrams?: number;
  onBuyHomeStorageBox?: () => { ok: boolean; msg: string };
  onTransferStorageItem?: (
    from: StorageLocationTarget,
    to: StorageLocationTarget,
    itemId: string,
    qty: number
  ) => { ok: boolean; msg: string };
  onDeleteStorageItem?: (
    target: StorageLocationTarget,
    itemId: string,
    qty: number
  ) => { ok: boolean; msg: string };
  fridgeItems?: StoredItemRecord[];
  cupboardItems?: StoredItemRecord[];
  onCookAtStove?: (
    recipeId: string,
    destination: KitchenCookDestination
  ) => { ok: boolean; msg: string };
  onEatStoredFood?: (
    source: 'FRIDGE' | 'CUPBOARD',
    itemId: string
  ) => { ok: boolean; msg: string };
  onEatBagFood?: (itemId: string) => { ok: boolean; msg: string };
  homeWallColor?: string;
  homeTrimColor?: string;
  onChangeHousePaint?: (wallColor: string, trimColor: string) => void;
  unplacedHomeItems?: string[];
  onPlaceHomeItem?: (itemKey: string, placement: HomeFurniturePlacement) => void;
  onQueueUnplacedHomeItem?: (itemKey: string) => void;
  phoneLeftAtHome?: boolean;
  phoneChargingOnTable?: boolean;
  phoneTableKey?: string | null;
  phoneHealth?: PhoneHardwareHealth;
  phoneIssues?: PhoneHardwareIssues;
  onDropPhoneOnTable?: (tableKey?: string) => boolean;
  onPickUpPhoneFromTable?: () => boolean;
  isSolarMpptPlaced?: boolean;
  isHomeBroadbandPlaced?: boolean;
  tabletOwned?: boolean;
  onOpenTablet?: () => void;
  homeDisplayImports?: HomeDisplayedImportItem[];
  lastImportUseByStorageId?: Record<string, number>;
  onUseOrDisplayImportedAtHome?: (
    storageId: string,
    action: 'USE' | 'DISPLAY' | 'REMOVE_DISPLAY'
  ) => { ok: boolean; msg: string };
  homeActionAlert?: { id: number; msg: string; kind: 'WARN' | 'INFO' } | null;
  onDismissHomeActionAlert?: () => void;
  onSwitchToAvailableRideAndWork?: () => void;
  storyQuestStep?: string;
  onCompleteStorySafehouseRest?: () => void;
}

type HomeInteractAction =
  | 'SLEEP'
  | 'EAT'
  | 'FRIDGE'
  | 'CUPBOARD'
  | 'QUICK_EAT'
  | 'TV'
  | 'EXIT_DOOR'
  | 'GENERATOR'
  | 'SOLAR'
  | 'FAN'
  | 'AC'
  | 'LIGHTS'
  | 'WASH'
  | 'GAME'
  | 'SOUND'
  | 'PC'
  | 'LAPTOP'
  | 'DRINK'
  | 'STORAGE'
  | 'PHONE_TABLE'
  | 'SIT_CHAIR'
  | 'TABLE_LAPTOP'
  | 'AIR_PURIFIER'
  | 'ESPRESSO'
  | 'CCTV_HUB'
  | 'MASSAGE_CHAIR'
  | 'AIR_FRYER'
  | 'BATH'
  | 'IMPORT_DISPLAY';

interface HomeSeatMeta {
  label: string;
  pose: AvatarPoseMode;
  seatY?: number;
  bedTopY?: number;
  localX?: number;
  localZ?: number;
  localYaw?: number;
  anchorObj?: THREE.Object3D;
}

type DevicePromptKind = 'GENERATOR' | 'SOLAR' | 'FAN' | 'TV' | 'AC' | 'LIGHTS';

const HOME_UPGRADE_TIERS = HOUSE_TIERS.map((t, idx) => ({
  id: t.id,
  name: t.title,
  location: `${t.location} · ${idx === 0 ? '1 Room Starter' : t.parkingSlots > 0 ? `${t.parkingSlots} Free Parking` : 'Luxury Residence'}`,
  purchaseCostNaira: t.purchaseCost,
}));

type RoomId =
  | 'bedroom_minor'
  | 'bathroom_minor'
  | 'entrance_area'
  | 'kitchen_dining_area'
  | 'main_living_recreation_room'
  | 'bedroom_major_studio'
  | 'bathroom_major';

interface RoomDef {
  id: RoomId;
  name: string;
  shortName: string;
  tierRequired: number;
  bounds: { minX: number; maxX: number; minZ: number; maxZ: number };
  center: { x: number; z: number };
  description: string;
}

const APARTMENT_ROOMS: RoomDef[] = [
  {
    id: 'bedroom_minor',
    name: 'Single Room (Starter)',
    shortName: 'Single Room',
    tierRequired: 0,
    bounds: { minX: -11, maxX: -4, minZ: 2.5, maxZ: 9.5 },
    center: { x: -7.5, z: 6.0 },
    description: 'Your starter single room — sleep on your mat or furnish it with money!',
  },
  {
    id: 'bathroom_minor',
    name: 'Private Bathroom',
    shortName: 'Private Bath',
    tierRequired: 1,
    bounds: { minX: -11, maxX: -6, minZ: -2.5, maxZ: 2.5 },
    center: { x: -8.5, z: 0.0 },
    description: 'Standing toilet, sink & small trash bin on patterned square tile',
  },
  {
    id: 'entrance_area',
    name: 'Entrance Foyer',
    shortName: 'Foyer',
    tierRequired: 1,
    bounds: { minX: -6, maxX: -2, minZ: -2.5, maxZ: 2.5 },
    center: { x: -4.0, z: 0.0 },
    description: 'Private passage foyer with welcome mat & wall hooks',
  },
  {
    id: 'kitchen_dining_area',
    name: 'Kitchen & Dining Area',
    shortName: 'Kitchen & Dining',
    tierRequired: 2,
    bounds: { minX: -11, maxX: -2, minZ: -9.5, maxZ: -2.5 },
    center: { x: -6.5, z: -6.0 },
    description: 'Circular dining table with 4 chairs & microwave on stand',
  },
  {
    id: 'main_living_recreation_room',
    name: 'Main Living & Recreation Room',
    shortName: 'Living & Pool',
    tierRequired: 2,
    bounds: { minX: -2, maxX: 11, minZ: -9.5, maxZ: 1.5 },
    center: { x: 4.5, z: -4.0 },
    description: 'Pool table with green felt, black multi-seater sofa, flat-screen TV & concentric round rug',
  },
  {
    id: 'bedroom_major_studio',
    name: 'Major Studio Bedroom',
    shortName: 'Studio Bed',
    tierRequired: 3,
    bounds: { minX: -4, maxX: 6.5, minZ: 1.5, maxZ: 9.5 },
    center: { x: 1.2, z: 5.5 },
    description: 'Double bed with purple bedding, modern PC work desk & standing circular ring light',
  },
  {
    id: 'bathroom_major',
    name: 'Master Bathroom',
    shortName: 'Master Bath',
    tierRequired: 3,
    bounds: { minX: 6.5, maxX: 11, minZ: 1.5, maxZ: 9.5 },
    center: { x: 8.75, z: 5.5 },
    description: 'White bathtub, standing toilet & sink unit on patterned square tile',
  },
];

const HOME_FRUSTUM_BASE = 23.5;

function getVisibleRoomsList(tierIndex: number, showAll: boolean): RoomDef[] {
  return showAll ? APARTMENT_ROOMS : APARTMENT_ROOMS.filter((r) => r.tierRequired <= tierIndex);
}

function computeRoomsBounds(rooms: RoomDef[]) {
  const list = rooms.length > 0 ? rooms : [APARTMENT_ROOMS[0]];
  let minX = Infinity;
  let maxX = -Infinity;
  let minZ = Infinity;
  let maxZ = -Infinity;
  for (const r of list) {
    if (r.bounds.minX < minX) minX = r.bounds.minX;
    if (r.bounds.maxX > maxX) maxX = r.bounds.maxX;
    if (r.bounds.minZ < minZ) minZ = r.bounds.minZ;
    if (r.bounds.maxZ > maxZ) maxZ = r.bounds.maxZ;
  }
  const width = Math.max(4, maxX - minX);
  const depth = Math.max(4, maxZ - minZ);
  return {
    minX,
    maxX,
    minZ,
    maxZ,
    width,
    depth,
    centerX: (minX + maxX) / 2,
    centerZ: (minZ + maxZ) / 2,
  };
}

function computeHouseFitCamera(rooms: RoomDef[], viewportW?: number, viewportH?: number) {
  const bounds = computeRoomsBounds(rooms);
  const w = Math.max(320, viewportW || (typeof window !== 'undefined' ? window.innerWidth : 1280));
  const h = Math.max(320, viewportH || (typeof window !== 'undefined' ? window.innerHeight : 720));
  const aspect = Math.max(0.4, w / h);
  const effFrustum = aspect < 1 ? HOME_FRUSTUM_BASE / Math.max(0.48, aspect) : HOME_FRUSTUM_BASE;
  const camW = effFrustum * aspect;
  const camH = effFrustum;
  const diag = Math.hypot(bounds.width, bounds.depth);
  const projW = Math.max(bounds.width, bounds.depth, diag * 0.96);
  const projH = diag * 0.56 + 4.4;
  const rawZoom = Math.min(camW / (projW * 1.18), camH / (projH * 1.24));
  const zoom = rooms.length === 1
    ? Math.max(1.15, Math.min(2.85, rawZoom))
    : Math.max(0.54, Math.min(2.15, rawZoom));
  return {
    centerX: bounds.centerX,
    centerZ: bounds.centerZ,
    zoom,
    bounds,
  };
}

function createTileTexture(
  colorA: string,
  colorB: string,
  groutColor: string,
  repeatsX: number,
  repeatsY: number,
  withDiamondAccent = false
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = colorA;
  ctx.fillRect(0, 0, 256, 256);

  ctx.fillStyle = colorB;
  ctx.fillRect(0, 0, 128, 128);
  ctx.fillRect(128, 128, 128, 128);

  // Subtle terrazzo / stone speckle for tactile depth
  for (let i = 0; i < 420; i++) {
    const px = ((i * 73) % 256);
    const py = ((i * 137) % 256);
    ctx.fillStyle = i % 3 === 0 ? 'rgba(255,255,255,0.08)' : 'rgba(15,23,42,0.06)';
    ctx.fillRect(px, py, (i % 3) + 1, (i % 2) + 1);
  }

  if (withDiamondAccent) {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.12)';
    ctx.beginPath();
    ctx.moveTo(128, 108);
    ctx.lineTo(148, 128);
    ctx.lineTo(128, 148);
    ctx.lineTo(108, 128);
    ctx.closePath();
    ctx.fill();
  }

  ctx.strokeStyle = groutColor;
  ctx.lineWidth = 4;
  ctx.strokeRect(2, 2, 124, 124);
  ctx.strokeRect(130, 2, 124, 124);
  ctx.strokeRect(2, 130, 124, 124);
  ctx.strokeRect(130, 130, 124, 124);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.magFilter = THREE.LinearFilter;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.anisotropy = 4;
  tex.repeat.set(repeatsX, repeatsY);
  tex.needsUpdate = true;
  return tex;
}

function createWoodPlankTexture(
  toneA: string,
  toneB: string,
  jointColor: string,
  repeatsX: number,
  repeatsY: number
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  const plankH = 32;
  for (let row = 0; row < 8; row++) {
    const y = row * plankH;
    const stagger = (row % 2) * 128;
    ctx.fillStyle = row % 2 === 0 ? toneA : toneB;
    ctx.fillRect(0, y, 256, plankH);

    // Alternating subtle warm plank shade
    ctx.fillStyle = row % 3 === 0 ? 'rgba(255,245,220,0.06)' : 'rgba(40,20,8,0.06)';
    ctx.fillRect(stagger, y, 128, plankH);

    // Fine wood grain lines
    ctx.strokeStyle = 'rgba(48,26,10,0.12)';
    ctx.lineWidth = 1;
    for (let g = 5; g < plankH - 3; g += 6) {
      ctx.beginPath();
      ctx.moveTo(0, y + g);
      ctx.bezierCurveTo(85, y + g + ((row + g) % 3) - 1, 170, y + g - ((row + g) % 2), 256, y + g);
      ctx.stroke();
    }

    // Plank seam
    ctx.fillStyle = jointColor;
    ctx.fillRect(0, y + plankH - 2, 256, 2);
    ctx.fillRect((stagger + 126) % 256, y, 2, plankH);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.magFilter = THREE.LinearFilter;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.anisotropy = 4;
  tex.repeat.set(repeatsX, repeatsY);
  tex.needsUpdate = true;
  return tex;
}

function createLawnTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#2d7a47';
  ctx.fillRect(0, 0, 256, 256);

  for (let i = 0; i < 900; i++) {
    const x = (i * 59) % 256;
    const y = (i * 113) % 256;
    ctx.fillStyle = i % 3 === 0 ? '#3a9458' : i % 3 === 1 ? '#25693c' : '#4cae6c';
    ctx.fillRect(x, y, 3, 2);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.magFilter = THREE.LinearFilter;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.anisotropy = 4;
  tex.repeat.set(8, 8);
  tex.needsUpdate = true;
  return tex;
}

function createWallPlasterTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, '#ffffff');
  grad.addColorStop(1, '#f4f6f9');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  for (let i = 0; i < 400; i++) {
    const x = (i * 47) % 256;
    const y = (i * 97) % 256;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.22)' : 'rgba(148,163,184,0.035)';
    ctx.fillRect(x, y, 2, 2);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.magFilter = THREE.LinearFilter;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.anisotropy = 4;
  tex.repeat.set(2, 1);
  tex.needsUpdate = true;
  return tex;
}

function createConcentricRugTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  const cx = 128;
  const cy = 128;
  const rings = [
    { r: 126, color: '#4a3525' },
    { r: 108, color: '#2d6a4f' },
    { r: 86, color: '#7f5539' },
    { r: 64, color: '#40916c' },
    { r: 42, color: '#9c6644' },
    { r: 22, color: '#52b788' },
  ];
  rings.forEach((ring) => {
    ctx.beginPath();
    ctx.arc(cx, cy, ring.r, 0, Math.PI * 2);
    ctx.fillStyle = ring.color;
    ctx.fill();
  });
  ctx.strokeStyle = 'rgba(255,255,255,0.09)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, cy, 96, 0, Math.PI * 2);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

function createTwilightBackdropTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 4;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, '#141A38');
  grad.addColorStop(0.55, '#182146');
  grad.addColorStop(1, '#1B234A');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 4, 256);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export const PlayerHome2D: React.FC<PlayerHome2DProps> = ({
  gameState,
  homeTierIndex = 0,
  ownedFurniture = [],
  alabaHomeElectronicsCargo = [],
  onUnloadAlabaElectronicsAtHome,
  playerGender = 'MALE',
  equippedOutfitId = 'lagos_hustler',
  ownedOutfitIds = ['lagos_hustler'],
  onEquipOutfit,
  onBuyOutfit,
  onUpdateHomeState,
  onUpdateWalletAndCred,
  onDebitBankForHome,
  onGoToDrive,
  onExitDoor,
  onOpenPhone,
  onOpenMap,
  onBackToMenu,
  onAdvanceTime,
  onConsumeNoodles,
  onUpdateNeeds,
  onSprayCash,
  onHostHousePartyBroadcast,
  ctaLabel,
  danfoSpawnedAtBusStop = false,
  onBoardDanfo,
  powerBand,
  solarPackageId,
  solarBatteryType,
  solarBatteryCount,
  solarInverterOn,
  homeAppliances,
  graphicsQuality = 'HIGH_45FPS',
  homePowerSummary,
  ownedVehicles = ['KEKE_NAPEP'],
  activeVehicleId,
  onSelectPowerBand,
  onChargeEvAtHome,
  onBuyGenerator,
  onToggleGenerator,
  onToggleSolarInverter,
  onToggleHomeAppliance,
  onRefuelGeneratorWithJerrycan,
  onServiceGenerator,
  onUpgradeSolarBattery,
  wireStatus = 'UNMET',
  laptopOwned = false,
  laptopBroken = false,
  laptopHealth = 100,
  laptopInBag = false,
  onToggleLaptopInBag,
  onOpenBag,
  homeFurnitureLayout = {},
  efccTraceMeter = 0,
  onOpenLaptop,
  phoneBatteryPercent,
  hasPowerBank,
  powerBankPercent,
  heatFatigue,
  onChargePhone,
  onUsePowerBank,
  onCollectNeighborTip,
  onSetSleepQuality,
  homeBroadband,
  mobileDataMb = 0,
  mobileCarrierId = 'NTM',
  streetHeat = 0,
  onReduceStreetHeat,
  onOpenBroadbandSettings,
  onConsumeOnlineData,
  homeStorageBoxes = [],
  vehicleHiddenStorage = {},
  vehicleStorageItems = {},
  installedHiddenStorageVehicles = {},
  drugInventory = {},
  kushGrams = 0,
  onBuyHomeStorageBox,
  onTransferStorageItem,
  onDeleteStorageItem,
  fridgeItems = [],
  cupboardItems = [],
  onCookAtStove,
  onEatStoredFood,
  onEatBagFood,
  homeWallColor = '#f1f5f9',
  homeTrimColor = '#334155',
  onChangeHousePaint,
  unplacedHomeItems = [],
  onPlaceHomeItem,
  onQueueUnplacedHomeItem,
  phoneLeftAtHome = false,
  phoneChargingOnTable = false,
  phoneTableKey = null,
  phoneHealth = { battery: 100, chargingPort: 100, screen: 100 },
  phoneIssues = { battery: false, chargingPort: false, screen: false },
  onDropPhoneOnTable,
  onPickUpPhoneFromTable,
  isSolarMpptPlaced = true,
  isHomeBroadbandPlaced = true,
  tabletOwned = false,
  onOpenTablet,
  homeDisplayImports = [],
  lastImportUseByStorageId = {},
  onUseOrDisplayImportedAtHome,
  homeActionAlert = null,
  onDismissHomeActionAlert,
  onSwitchToAvailableRideAndWork,
  storyQuestStep,
  onCompleteStorySafehouseRest,
}) => {
  const walletNaira = gameState.walletNaira || 0;
  const bankBalanceNaira = gameState.bankBalanceNaira ?? 0;
  const energy = gameState.needs?.energy ?? 85;
  const hunger = gameState.needs?.hunger ?? 85;
  const fun = gameState.needs?.fun ?? 85;
  const social = gameState.needs?.social ?? 85;
  const hygiene = gameState.needs?.hygiene ?? 85;
  const bladder = gameState.needs?.bladder ?? 85;
  const maxEnergy = 100;
  const phoneBattery = Math.max(0, Math.min(100, Math.round(phoneBatteryPercent ?? gameState.phoneBatteryPercent ?? 84)));
  const ownPowerBank = Boolean(hasPowerBank ?? gameState.hasPowerBank);
  const pbPercent = Math.max(0, Math.min(100, Math.round(powerBankPercent ?? gameState.powerBankPercent ?? 0)));
  const hasHeatFatigue = Boolean(heatFatigue ?? gameState.heatFatigue);
  const homeGenHealth = Math.max(0, Math.min(100, Math.round(gameState.generatorHealth ?? 100)));
  const [selectedRikanoHomeTank, setSelectedRikanoHomeTank] = useState<RikanoTankCapacityLiters>(200);
  const indomieItem = (gameState.inventory || []).find(
    (i) => i.id === 'item-indomie' || i.name.toLowerCase().includes('indomie')
  );
  const noodleQty = indomieItem?.quantity ?? 0;
  const bagItemCount = (gameState.inventory || []).reduce((sum, it) => sum + Math.max(0, it.quantity || 1), 0) + (laptopInBag ? 1 : 0);

  const mountRef = useRef<HTMLDivElement | null>(null);
  // Strictly default to Tier 0 Single Room (Mat only) in new games
  const [showAllRoomsUnveiled, setShowAllRoomsUnveiled] = useState<boolean>(false);
  const [houseViewMode, setHouseViewMode] = useState<HouseViewMode>('NO_ROOF');
  const [activeRoom, setActiveRoom] = useState<RoomId>('bedroom_minor');
  const [statusToast, setStatusToast] = useState<string>('');
  const [simActionProgress, setSimActionProgress] = useState<{ label: string; pct: number } | null>(null);
  const run5SecSimAction = (label: string, onDone: () => void) => {
    setSimActionProgress({ label, pct: 20 });
    let step = 1;
    const iv = window.setInterval(() => {
      step += 1;
      const nextPct = Math.min(100, step * 20);
      setSimActionProgress({ label, pct: nextPct });
      if (step >= 5) {
        window.clearInterval(iv);
        setSimActionProgress(null);
        onDone();
      }
    }, 1000);
  };
  const [showToastChip, setShowToastChip] = useState<boolean>(false);
  const firstToastMountRef = useRef<boolean>(true);
  const [drawerTab, setDrawerTab] = useState<'NONE' | 'UPGRADE' | 'FURNITURE' | 'WARDROBE' | 'POWER' | 'PAINT' | 'PRESETS'>('NONE');
  const [presetRoomTab, setPresetRoomTab] = useState<PresetRoomKey>('SITTING_ROOM');
  const [customPresets, setCustomPresets] = useState<HomeRoomPreset[]>(() => loadCustomRoomPresets());
  const [solarBootProgress, setSolarBootProgress] = useState<number | null>(null);
  const solarBootTimerRef = useRef<number | null>(null);
  const [isBathing, setIsBathing] = useState<boolean>(false);
  const isBathingRef = useRef<boolean>(false);
  isBathingRef.current = isBathing;
  const bathTimerRef = useRef<number | null>(null);
  const genAnimTimerRef = useRef<number>(0);
  const genPendingToggleRef = useRef<boolean>(false);
  const playerWaypointsRef = useRef<Array<{ x: number; z: number }>>([]);
  const [showStorageModal, setShowStorageModal] = useState<boolean>(false);
  const [showImportShowcaseModal, setShowImportShowcaseModal] = useState<boolean>(false);
  const [selectedStorageBoxIdx, setSelectedStorageBoxIdx] = useState<number>(0);
  const [showKitchenModal, setShowKitchenModal] = useState<boolean>(false);
  const [kitchenInitialTab, setKitchenInitialTab] = useState<'STOVE' | 'FRIDGE' | 'CUPBOARD'>('STOVE');
  const [showSleepPicker, setShowSleepPicker] = useState<boolean>(false);
  const [activeDevicePrompt, setActiveDevicePrompt] = useState<DevicePromptKind | null>(null);
  const [showTopStatsDropdown, setShowTopStatsDropdown] = useState<boolean>(false);
  const [showHouseTools, setShowHouseTools] = useState<boolean>(false);
  const [showActionsDrawer, setShowActionsDrawer] = useState<boolean>(false);
  const [dismissedDanfoBanner, setDismissedDanfoBanner] = useState<boolean>(false);
  const [roomFilterMode, setRoomFilterMode] = useState<'ALL' | RoomId>('ALL');
  const [tappedContext, setTappedContext] = useState<
    'BED' | 'KITCHEN' | 'BATH' | 'DESK' | 'LOUNGE' | null
  >(null);
  const [homeNoodleQty, setHomeNoodleQty] = useState<number>(1);
  const [unlockedTierIndex, setUnlockedTierIndex] = useState<number>(homeTierIndex);
  const [furnitureIds, setFurnitureIds] = useState<string[]>(ownedFurniture);
  const [furnitureLayoutState, setFurnitureLayoutState] = useState<Record<string, HomeFurniturePlacement>>(homeFurnitureLayout || {});
  const [isArrangeMode, setIsArrangeMode] = useState<boolean>(false);
  const [selectedFurnitureKey, setSelectedFurnitureKey] = useState<string | null>(null);
  const [webglUnavailable, setWebglUnavailable] = useState<boolean>(false);
  const [hexflixStreaming, setHexflixStreaming] = useState<boolean>(false);
  const [hexflixShowIdx, setHexflixShowIdx] = useState<number>(0);
  const [housePartyActive, setHousePartyActive] = useState<boolean>(false);
  const [partySprayFlash, setPartySprayFlash] = useState<boolean>(false);
  const [showPhonePlugMiniGame, setShowPhonePlugMiniGame] = useState<boolean>(false);
  const funRef = useRef<number>(fun);
  funRef.current = fun;
  const avatarContainerRef = useRef<THREE.Group | null>(null);
  const humanMeshRef = useRef<THREE.Group | null>(null);
  const equippedOutfitIdRef = useRef<string>(equippedOutfitId);
  const playerGenderRef = useRef<'MALE' | 'FEMALE'>(playerGender);
  equippedOutfitIdRef.current = equippedOutfitId;
  playerGenderRef.current = playerGender;
  const homeStorageBoxesRef = useRef<HomeStorageBox[]>(homeStorageBoxes);
  homeStorageBoxesRef.current = homeStorageBoxes;

  const activePowerBand: PowerBandId = powerBand || gameState.powerBand || 'C';
  const activeSolarPkgId: string | null =
    solarPackageId !== undefined ? solarPackageId : (gameState.solarPackageId ?? null);
  const activeBatteryType: SolarBatteryChemistry =
    solarBatteryType || gameState.solarBatteryType || 'CHEAP_LEAD_ACID';
  const activeBatteryCount: number =
    typeof solarBatteryCount === 'number'
      ? solarBatteryCount
      : typeof gameState.solarBatteryCount === 'number'
        ? gameState.solarBatteryCount
        : activeSolarPkgId
          ? 1
          : 0;
  const resolvedInverterOn =
    solarInverterOn !== undefined ? solarInverterOn : (gameState.house.solarInverterOn !== false);
  const resolvedAppliances: HomeAppliancesState =
    homeAppliances || gameState.house.homeAppliances || {
      fansOn: true,
      tvOn: true,
      acOn: true,
      lightsOn: true,
      electronicsOn: true,
    };
  const fansOn = resolvedAppliances.fansOn !== false;
  const tvOn = resolvedAppliances.tvOn !== false;
  const acOn = resolvedAppliances.acOn !== false;
  const lightsOn = resolvedAppliances.lightsOn !== false;
  const electronicsOn = resolvedAppliances.electronicsOn !== false;

  const powerSummary = React.useMemo<HomePowerSummary>(
    () =>
      homePowerSummary ||
      computeHomePowerSummary({
        band: activePowerBand,
        homeTierIndex: unlockedTierIndex,
        ownedFurniture: furnitureIds,
        ownedVehicles,
        solarPackageId: activeSolarPkgId,
        solarBatteryType: activeBatteryType,
        solarBatteryCount: activeBatteryCount,
        solarBatteryPercent: gameState.solarBatteryPercent ?? 100,
        solarInverterOn: resolvedInverterOn,
        homeAppliances: resolvedAppliances,
        hasGenerator: gameState.house.hasGenerator,
        generatorModel: gameState.house.generatorModel,
        generatorFuelLiters: gameState.house.generatorFuelLiters,
        generatorFuelCapacityLiters: gameState.house.generatorFuelCapacityLiters,
        generatorOn: gameState.house.generatorOn,
        generatorHealth: gameState.generatorHealth ?? 100,
        generatorLastServiceDay: gameState.house.generatorLastServiceDay,
        dayNumber: gameState.dayNumber || 1,
        worldMinutes: gameState.worldMinutes ?? 480,
        nepaBillDue: gameState.nepaBillDue ?? 0,
        nepaUnpaidMonths: gameState.nepaUnpaidMonths,
        nepaDisconnected: gameState.nepaDisconnected,
        nepaReconnectFeeDue: gameState.nepaReconnectFeeDue,
      }),
    [
      homePowerSummary,
      activePowerBand,
      unlockedTierIndex,
      furnitureIds,
      ownedVehicles,
      activeSolarPkgId,
      activeBatteryType,
      activeBatteryCount,
      gameState.solarBatteryPercent,
      resolvedInverterOn,
      resolvedAppliances,
      gameState.house.hasGenerator,
      gameState.house.generatorModel,
      gameState.house.generatorFuelLiters,
      gameState.house.generatorFuelCapacityLiters,
      gameState.house.generatorOn,
      gameState.generatorHealth,
      gameState.house.generatorLastServiceDay,
      gameState.dayNumber,
      gameState.worldMinutes,
      gameState.nepaBillDue,
      gameState.nepaUnpaidMonths,
      gameState.nepaDisconnected,
      gameState.nepaReconnectFeeDue,
    ]
  );
  const isPowerOnline = powerSummary.effectivePowerOn;
  const isSolarPowered = powerSummary.solarPoweredNow;
  const isGenPowered = Boolean(powerSummary.generatorPoweredNow);
  const hasHomeGen = Boolean(powerSummary.hasGenerator ?? gameState.house.hasGenerator);
  const homeGenOn = Boolean(powerSummary.generatorOn ?? gameState.house.generatorOn);
  const homeGenFuelL = powerSummary.generatorFuelLiters ?? gameState.house.generatorFuelLiters ?? 0;
  const homeGenCapL = powerSummary.generatorFuelCapacityLiters ?? gameState.house.generatorFuelCapacityLiters ?? 12;
  const homeGenModel = (gameState.house.generatorModel || 'BETTER_PASS') as HomeGeneratorModelId;
  const acSupportedBySource =
    isPowerOnline && !(isGenPowered && homeGenModel === 'BETTER_PASS');
  const lightingRigRef = useRef<{
    ambientLight: THREE.AmbientLight;
    hemiLight: THREE.HemisphereLight;
    dirLight: THREE.DirectionalLight;
    rimLight: THREE.DirectionalLight;
    globes: Array<{
      ptLight: THREE.PointLight;
      baseIntensity: number;
      bulbMat: THREE.MeshStandardMaterial;
      baseEmissive: number;
    }>;
    poweredScreens: Array<{ mat: THREE.MeshStandardMaterial; baseEmissive: number; kind?: 'TV' | 'LAMP' | 'ELECTRONICS' }>;
    acLedMats: THREE.MeshStandardMaterial[];
  } | null>(null);
  const isPowerOnlineRef = useRef<boolean>(isPowerOnline);
  const isSolarPoweredRef = useRef<boolean>(isSolarPowered);
  const fansOnRef = useRef<boolean>(fansOn);
  const tvOnRef = useRef<boolean>(tvOn);
  const acOnRef = useRef<boolean>(acOn);
  const lightsOnRef = useRef<boolean>(lightsOn);
  const electronicsOnRef = useRef<boolean>(electronicsOn);
  const hasSplitAcRef = useRef<boolean>(furnitureIds.includes('split_ac'));
  const acSupportedRef = useRef<boolean>(acSupportedBySource);
  const solarInverterOnRef = useRef<boolean>(resolvedInverterOn);
  isPowerOnlineRef.current = isPowerOnline;
  isSolarPoweredRef.current = isSolarPowered;
  fansOnRef.current = fansOn;
  tvOnRef.current = tvOn;
  acOnRef.current = acOn;
  lightsOnRef.current = lightsOn;
  electronicsOnRef.current = electronicsOn;
  hasSplitAcRef.current = furnitureIds.includes('split_ac');
  acSupportedRef.current = acSupportedBySource;
  solarInverterOnRef.current = resolvedInverterOn;

  useEffect(() => {
    setUnlockedTierIndex(homeTierIndex);
  }, [homeTierIndex]);

  useEffect(() => {
    setFurnitureIds(ownedFurniture);
  }, [ownedFurniture]);

  useEffect(() => {
    setFurnitureLayoutState(homeFurnitureLayout || {});
  }, [homeFurnitureLayout]);

  useEffect(() => {
    if (!hexflixStreaming) return;
    const tvInstalled = unlockedTierIndex >= 2 || furnitureIds.includes('led_tv_32');
    if (!tvInstalled || !isPowerOnline || !tvOn) {
      setHexflixStreaming(false);
      return;
    }
    const wifiLive = isHomeBroadbandActive(homeBroadband, gameState.dayNumber || 1, isPowerOnline);
    if (!wifiLive && mobileDataMb <= 0) {
      setHexflixStreaming(false);
      return;
    }
    const timer = window.setInterval(() => {
      const perTickMb = DATA_BURN_RATES_MB.HEXFLIX_TV_PER_MIN * (2 / 60);
      const res = onConsumeOnlineData?.(perTickMb, { silentZero: true });
      if (res && !res.ok) {
        setHexflixStreaming(false);
        setStatusToast('📡 Hexflix paused — 0 MB left! Top up SIM data or activate Home Wi-Fi.');
        return;
      }
      onUpdateNeeds?.({ fun: Math.min(100, funRef.current + 1.8) });
    }, 2000);
    return () => window.clearInterval(timer);
  }, [
    hexflixStreaming,
    unlockedTierIndex,
    furnitureIds,
    isPowerOnline,
    tvOn,
    homeBroadband,
    gameState.dayNumber,
    mobileDataMb,
    onConsumeOnlineData,
    onUpdateNeeds,
  ]);

  const playerTargetRef = useRef<{ x: number; z: number }>({ x: -7.1, z: 6.0 });
  const [doorsOpen, setDoorsOpen] = useState<boolean>(true);
  const doorsOpenRef = useRef<boolean>(true);
  const playerPosRef = useRef<{ x: number; z: number; yaw: number }>({ x: -7.1, z: 6.0, yaw: 0 });
  const playerPoseRef = useRef<{ arrivePose: AvatarPoseMode; yaw?: number; seatY?: number; bedTopY?: number }>({
    arrivePose: 'STAND',
  });
  const initialFitCam = computeHouseFitCamera(getVisibleRoomsList(homeTierIndex, false));
  const orbitRef = useRef<{ azimuth: number; polar: number; zoom: number }>({
    azimuth: Math.PI / 4, // 45 deg true isometric angle
    polar: 0.88, // high-angle 3/4 top-down dimetric tilt
    zoom: initialFitCam.zoom,
  });
  const orbitTargetRef = useRef<{ x: number; y: number; z: number }>({
    x: initialFitCam.centerX,
    y: 0.9,
    z: initialFitCam.centerZ,
  });
  const cameraAnimRef = useRef<{ targetX: number; targetZ: number; zoom: number } | null>(null);
  const updateCameraTransformRef = useRef<(() => void) | null>(null);
  const roomGroupsRef = useRef<Record<string, THREE.Group>>({});
  const importDisplayGroupRef = useRef<THREE.Group | null>(null);
  const onUseOrDisplayImportedAtHomeRef = useRef(onUseOrDisplayImportedAtHome);
  onUseOrDisplayImportedAtHomeRef.current = onUseOrDisplayImportedAtHome;
  const roomRoofGroupsRef = useRef<Record<string, THREE.Group>>({});
  const lawnBaseRef = useRef<{ group: THREE.Group | null; grass: THREE.Mesh | null; rim: THREE.Mesh | null }>({
    group: null,
    grass: null,
    rim: null,
  });
  const tier0ExtrasRef = useRef<{
    doorPlug: THREE.Object3D | null;
    tier1EastPlug: THREE.Object3D | null;
    tier1SouthPlug: THREE.Object3D | null;
    tier2SouthPlug: THREE.Object3D | null;
  }>({ doorPlug: null, tier1EastPlug: null, tier1SouthPlug: null, tier2SouthPlug: null });
  const wallMaterialsRef = useRef<{
    wallMat: THREE.MeshStandardMaterial | null;
    trimMat: THREE.MeshStandardMaterial | null;
    capMat: THREE.MeshStandardMaterial | null;
  }>({ wallMat: null, trimMat: null, capMat: null });
  const wallSegmentsRef = useRef<Array<{ group: THREE.Group; roomId: RoomId }>>([]);
  const powerEquipmentRef = useRef<{
    starterRoofGroup: THREE.Group | null;
    fullRoofGroup: THREE.Group | null;
    starterSolarGroup: THREE.Group | null;
    tier2SolarGroup: THREE.Group | null;
    fullSolarGroup: THREE.Group | null;
    starterMoonlinkDishGroup: THREE.Group | null;
    tier2MoonlinkDishGroup: THREE.Group | null;
    fullMoonlinkDishGroup: THREE.Group | null;
    moonlinkDishGroup: THREE.Group | null;
    fiberRouterGroup: THREE.Group | null;
    extGenGroup: THREE.Group | null;
    extGenTankMesh: THREE.Mesh | null;
    extGenSilentCover: THREE.Mesh | null;
    extGenLedMat: THREE.MeshStandardMaterial | null;
    mpptGroup: THREE.Group | null;
    mpptScreenMat: THREE.MeshStandardMaterial | null;
    solarCellMat: THREE.MeshStandardMaterial | null;
    batteryRackGroup: THREE.Group | null;
    batterySlots: Array<{
      slotGroup: THREE.Group;
      leadAcidMesh: THREE.Group;
      lithiumMesh: THREE.Group;
    }>;
  }>({
    starterRoofGroup: null,
    fullRoofGroup: null,
    starterSolarGroup: null,
    tier2SolarGroup: null,
    fullSolarGroup: null,
    starterMoonlinkDishGroup: null,
    tier2MoonlinkDishGroup: null,
    fullMoonlinkDishGroup: null,
    moonlinkDishGroup: null,
    fiberRouterGroup: null,
    extGenGroup: null,
    extGenTankMesh: null,
    extGenSilentCover: null,
    extGenLedMat: null,
    mpptGroup: null,
    mpptScreenMat: null,
    solarCellMat: null,
    batteryRackGroup: null,
    batterySlots: [],
  });
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const envTexRef = useRef<THREE.Texture | null>(null);
  const graphicsQualityRef = useRef<GraphicsQualityPreset>(graphicsQuality);
  graphicsQualityRef.current = graphicsQuality;
  const houseViewModeRef = useRef<HouseViewMode>(houseViewMode);
  houseViewModeRef.current = houseViewMode;
  const isHomeGenRunningRef = useRef<boolean>(hasHomeGen && homeGenOn && homeGenFuelL > 0.05 && homeGenHealth > 10);
  isHomeGenRunningRef.current = hasHomeGen && homeGenOn && homeGenFuelL > 0.05 && homeGenHealth > 10;

  const furnitureGroupsRef = useRef<Record<string, THREE.Object3D>>({});
  const movableItemsRef = useRef<
    Record<
      string,
      {
        obj: THREE.Object3D;
        label: string;
        defaultX: number;
        defaultY: number;
        defaultZ: number;
        defaultRotY: number;
        defaultRoomId: RoomId;
      }
    >
  >({});
  const arrangeRingMeshRef = useRef<THREE.Mesh | null>(null);
  const storageBoxGroupsRef = useRef<Array<{ group: THREE.Group; ledMat: THREE.MeshStandardMaterial }>>([]);
  const laptopGroupRef = useRef<THREE.Object3D | null>(null);
  const laptopScreenMatRef = useRef<THREE.MeshStandardMaterial | null>(null);
  const phoneOnTableGroupRef = useRef<THREE.Group | null>(null);
  const phoneScreenMatRef = useRef<THREE.MeshStandardMaterial | null>(null);
  const phonePlugLedMatRef = useRef<THREE.MeshStandardMaterial | null>(null);
  const laptopOwnedRef = useRef<boolean>(laptopOwned);
  const laptopInBagRef = useRef<boolean>(laptopInBag);
  const laptopBrokenRef = useRef<boolean>(laptopBroken);
  const unplacedHomeItemsRef = useRef<string[]>(unplacedHomeItems);
  const phoneLeftAtHomeRef = useRef<boolean>(phoneLeftAtHome);
  const phoneChargingOnTableRef = useRef<boolean>(phoneChargingOnTable);
  const phoneTableKeyRef = useRef<string | null>(phoneTableKey);
  const phoneIssuesRef = useRef<PhoneHardwareIssues>(phoneIssues);
  laptopOwnedRef.current = laptopOwned;
  laptopInBagRef.current = laptopInBag;
  laptopBrokenRef.current = laptopBroken;
  unplacedHomeItemsRef.current = unplacedHomeItems;
  phoneLeftAtHomeRef.current = phoneLeftAtHome;
  phoneChargingOnTableRef.current = phoneChargingOnTable;
  phoneTableKeyRef.current = phoneTableKey;
  phoneIssuesRef.current = phoneIssues;
  const extraAcUnitsRef = useRef<THREE.Object3D[]>([]);
  const fanRotorsRef = useRef<Array<{ obj: THREE.Object3D; axis: 'y' | 'z'; speed: number }>>([]);
  const unlockedTierRef = useRef<number>(unlockedTierIndex);
  const showAllRoomsRef = useRef<boolean>(showAllRoomsUnveiled);
  const isArrangeModeRef = useRef<boolean>(isArrangeMode);
  const selectedFurnitureKeyRef = useRef<string | null>(selectedFurnitureKey);
  const furnitureLayoutRef = useRef<Record<string, HomeFurniturePlacement>>(furnitureLayoutState);
  const onArrangeUpdateRef = useRef<((key: string, placement: HomeFurniturePlacement) => void) | null>(null);
  const furnitureTapActionRef = useRef<((action: HomeInteractAction, boxIdx?: number, hitObj?: THREE.Object3D) => void) | null>(null);
  unlockedTierRef.current = unlockedTierIndex;
  showAllRoomsRef.current = showAllRoomsUnveiled;
  isArrangeModeRef.current = isArrangeMode;
  selectedFurnitureKeyRef.current = selectedFurnitureKey;
  furnitureLayoutRef.current = furnitureLayoutState;

  const syncHouseViewAndPowerEquipment = React.useCallback(() => {
    const visibleList = getVisibleRoomsList(unlockedTierIndex, showAllRoomsUnveiled);
    const isSingleRoomOnly = !showAllRoomsUnveiled && unlockedTierIndex === 0;
    const isFullMansionFootprint = visibleList.length >= APARTMENT_ROOMS.length;
    const mode = houseViewMode;
    const eq = powerEquipmentRef.current;

    // 1. Walls cutaway / full / hidden
    wallSegmentsRef.current.forEach(({ group }) => {
      if (mode === 'NO_WALLS') {
        group.visible = false;
      } else if (mode === 'LOW_WALLS') {
        group.visible = true;
        group.scale.y = 0.28;
      } else {
        group.visible = true;
        group.scale.y = 1.0;
      }
    });

    // 2. Roof matched strictly to active visible rooms (Per-room roofs in Tier 1 & 2, Starter roof in Tier 0, Full roof when all 7 rooms active!)
    const showRoof = mode === 'FULL_ROOF';
    const usePerRoomRoofs = showRoof && !isSingleRoomOnly && !isFullMansionFootprint;
    Object.entries(roomRoofGroupsRef.current).forEach(([rId, roofGrp]) => {
      const rDef = APARTMENT_ROOMS.find((r) => r.id === rId);
      const roomVisible = Boolean(rDef && (showAllRoomsUnveiled || rDef.tierRequired <= unlockedTierIndex));
      roofGrp.visible = usePerRoomRoofs && roomVisible;
    });

    const unplacedSet = new Set(unplacedHomeItemsRef.current || []);
    const hasSolar = Boolean(activeSolarPkgId);
    const hasSolarPlaced = hasSolar && !unplacedSet.has('solar_mppt');
    const hasMoonlink = homeBroadband?.provider === 'MOONLINK' && (homeBroadband.expiresDay || 0) >= (gameState.dayNumber || 1);
    const hasFiber2 = homeBroadband?.provider === 'FIBER2' && (homeBroadband.expiresDay || 0) >= (gameState.dayNumber || 1);
    const hasFiberRouterPlaced = (hasFiber2 || hasMoonlink) && !unplacedSet.has('fiber_router');
    const hasMoonlinkDishPlaced = hasMoonlink && !unplacedSet.has('moonlink_dish');
    const hasBatteryRackPlaced = (hasSolar || activeBatteryCount > 0) && !unplacedSet.has('solar_battery_rack');
    const useStarterRoofDevices = isSingleRoomOnly || (!isFullMansionFootprint && unlockedTierIndex <= 1);
    const useTier2RoofDevices = !isSingleRoomOnly && !isFullMansionFootprint && unlockedTierIndex === 2;
    if (eq.starterRoofGroup) eq.starterRoofGroup.visible = showRoof && isSingleRoomOnly;
    if (eq.fullRoofGroup) eq.fullRoofGroup.visible = showRoof && isFullMansionFootprint;
    if (eq.starterSolarGroup) eq.starterSolarGroup.visible = showRoof && useStarterRoofDevices && hasSolarPlaced;
    if (eq.tier2SolarGroup) eq.tier2SolarGroup.visible = showRoof && useTier2RoofDevices && hasSolarPlaced;
    if (eq.fullSolarGroup) eq.fullSolarGroup.visible = showRoof && isFullMansionFootprint && hasSolarPlaced;
    if (eq.starterMoonlinkDishGroup) eq.starterMoonlinkDishGroup.visible = false;
    if (eq.tier2MoonlinkDishGroup) eq.tier2MoonlinkDishGroup.visible = false;
    if (eq.fullMoonlinkDishGroup) eq.fullMoonlinkDishGroup.visible = false;
    if (eq.moonlinkDishGroup) eq.moonlinkDishGroup.visible = hasMoonlinkDishPlaced;
    if (eq.fiberRouterGroup) eq.fiberRouterGroup.visible = hasFiberRouterPlaced;
    if (eq.solarCellMat) {
      eq.solarCellMat.emissiveIntensity = hasSolarPlaced && resolvedInverterOn ? 0.24 : 0.03;
    }

    // 3. Outside Physical Generator
    if (eq.extGenGroup) {
      eq.extGenGroup.visible = hasHomeGen;
      eq.extGenGroup.scale.setScalar(
        homeGenModel === 'RIKANO_250KVA' ? 1.32 : homeGenModel === 'SOUNDPROOF_5KVA' ? 1.0 : 0.46
      );
      if (eq.extGenSilentCover) {
        eq.extGenSilentCover.visible = homeGenModel === 'SOUNDPROOF_5KVA' || homeGenModel === 'RIKANO_250KVA';
      }
      if (eq.extGenTankMesh) {
        eq.extGenTankMesh.visible = homeGenModel !== 'SOUNDPROOF_5KVA' && homeGenModel !== 'RIKANO_250KVA';
        (eq.extGenTankMesh.material as THREE.MeshStandardMaterial).color.setHex(0x2563eb);
      }
      if (eq.extGenLedMat) {
        const running = hasHomeGen && homeGenOn && homeGenFuelL > 0.05 && homeGenHealth > 10;
        eq.extGenLedMat.emissive.set(running ? '#22c55e' : '#ef4444');
        eq.extGenLedMat.emissiveIntensity = running ? 2.4 : 0.6;
      }
    }

    // 4. Wall-mounted MPPT + 1–6 Batteries Inside House (only visible once placed!)
    if (eq.mpptGroup) eq.mpptGroup.visible = hasSolarPlaced;
    if (eq.mpptScreenMat) {
      const inverterLive = hasSolarPlaced && resolvedInverterOn;
      eq.mpptScreenMat.emissive.set(inverterLive ? '#22c55e' : '#f59e0b');
      eq.mpptScreenMat.emissiveIntensity = inverterLive ? 1.65 : 0.35;
    }
    if (eq.batteryRackGroup) eq.batteryRackGroup.visible = hasBatteryRackPlaced;
    eq.batterySlots.forEach((slot, idx) => {
      slot.slotGroup.visible = idx < activeBatteryCount;
      slot.leadAcidMesh.visible = activeBatteryType === 'CHEAP_LEAD_ACID';
      slot.lithiumMesh.visible = activeBatteryType === 'LITHIUM';
    });
  }, [
    showAllRoomsUnveiled,
    unlockedTierIndex,
    houseViewMode,
    activeSolarPkgId,
    resolvedInverterOn,
    hasHomeGen,
    homeGenModel,
    homeGenOn,
    homeGenFuelL,
    homeGenHealth,
    activeBatteryCount,
    activeBatteryType,
    homeBroadband,
    gameState.dayNumber,
    unplacedHomeItems,
  ]);

  useEffect(() => {
    syncHouseViewAndPowerEquipment();
  }, [syncHouseViewAndPowerEquipment]);

  // Apply pixelRatio, shadows & environment map when graphicsQuality changes
  useEffect(() => {
    const renderer = rendererRef.current;
    if (!renderer) return;
    const cfg = GRAPHICS_QUALITY_PRESETS[graphicsQuality] || GRAPHICS_QUALITY_PRESETS.HIGH_45FPS;
    const isLow = graphicsQuality === 'LOW_24FPS';
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, cfg.maxPixelRatio));
    renderer.shadowMap.enabled = Boolean(cfg.shadowsEnabled && !isLow);
    if (sceneRef.current) {
      sceneRef.current.environment =
        !isLow && (graphicsQuality === 'HIGH_45FPS' || graphicsQuality === 'ULTRA_60FPS')
          ? envTexRef.current
          : null;
    }
  }, [graphicsQuality]);

  // Sync room visibility, dynamic compound lawn size/center, and camera framing cleanly when tier or preview changes
  useEffect(() => {
    const visibleList = getVisibleRoomsList(unlockedTierIndex, showAllRoomsUnveiled);
    const isSingleRoomOnly = !showAllRoomsUnveiled && unlockedTierIndex === 0;
    Object.entries(roomGroupsRef.current).forEach(([roomId, grp]) => {
      const roomDef = APARTMENT_ROOMS.find((r) => r.id === roomId);
      if (!roomDef) return;
      grp.visible = showAllRoomsUnveiled || roomDef.tierRequired <= unlockedTierIndex;
    });
    if (tier0ExtrasRef.current.doorPlug) {
      tier0ExtrasRef.current.doorPlug.visible = isSingleRoomOnly;
    }
    if (tier0ExtrasRef.current.tier1EastPlug) {
      tier0ExtrasRef.current.tier1EastPlug.visible = !showAllRoomsUnveiled && unlockedTierIndex < 2;
    }
    if (tier0ExtrasRef.current.tier1SouthPlug) {
      tier0ExtrasRef.current.tier1SouthPlug.visible = !showAllRoomsUnveiled && unlockedTierIndex < 3;
    }
    if (tier0ExtrasRef.current.tier2SouthPlug) {
      tier0ExtrasRef.current.tier2SouthPlug.visible = !showAllRoomsUnveiled && unlockedTierIndex < 3;
    }

    const fit = computeHouseFitCamera(
      visibleList,
      mountRef.current?.clientWidth,
      mountRef.current?.clientHeight
    );
    if (lawnBaseRef.current.group) {
      const radius = Math.max(7.6, Math.hypot(fit.bounds.width, fit.bounds.depth) * 0.56 + 1.4);
      lawnBaseRef.current.group.position.set(fit.centerX, 0, fit.centerZ);
      lawnBaseRef.current.group.scale.set(radius, 1, radius);
    }

    cameraAnimRef.current = null;
    orbitTargetRef.current = { x: fit.centerX, y: 0.9, z: fit.centerZ };
    orbitRef.current.zoom = fit.zoom;
    updateCameraTransformRef.current?.();
  }, [showAllRoomsUnveiled, unlockedTierIndex]);

  useEffect(() => {
    const mats = wallMaterialsRef.current;
    if (mats.wallMat) mats.wallMat.color.set(homeWallColor);
    if (mats.trimMat) mats.trimMat.color.set(homeTrimColor);
    if (mats.capMat) mats.capMat.color.set(homeTrimColor);
  }, [homeWallColor, homeTrimColor]);

  // Sync 3D furniture visibility inside the player's room without recreating WebGL context
  useEffect(() => {
    const ownedSet = new Set(furnitureIds);
    const unplacedSet = new Set(unplacedHomeItems);
    const groups = furnitureGroupsRef.current;
    const hasWoodenBed = ownedSet.has('bed_frame_wooden') && !unplacedSet.has('bed_frame_wooden');
    const hasFoamMattress = ownedSet.has('mattress_foam') && !unplacedSet.has('mattress_foam');

    if (groups.floor_mat) {
      groups.floor_mat.visible = !hasWoodenBed && !hasFoamMattress;
    }
    if (groups.mattress_foam) {
      groups.mattress_foam.visible = hasFoamMattress && !hasWoodenBed;
    }
    if (groups.bed_frame_wooden) {
      groups.bed_frame_wooden.visible = hasWoodenBed;
    }
    const hasOwnedSplitAc = ownedSet.has('split_ac') && !unplacedSet.has('split_ac');
    extraAcUnitsRef.current.forEach((acUnit) => {
      acUnit.visible = hasOwnedSplitAc;
    });
    HOME_FURNITURE_CATALOG.forEach((item) => {
      if (item.id === 'mattress_foam' || item.id === 'bed_frame_wooden') return;
      if (groups[item.id]) {
        groups[item.id].visible = ownedSet.has(item.id) && !unplacedSet.has(item.id);
      }
    });
  }, [furnitureIds, unplacedHomeItems]);

  useEffect(() => {
    const unplacedSet = new Set(unplacedHomeItems);
    if (laptopGroupRef.current) {
      laptopGroupRef.current.visible = Boolean(laptopOwned && !laptopInBag && !unplacedSet.has('wire_laptop'));
    }
    if (laptopScreenMatRef.current) {
      laptopScreenMatRef.current.emissive.set(laptopBroken ? '#ef4444' : '#a855f7');
      laptopScreenMatRef.current.emissiveIntensity = laptopBroken ? 0.55 : 1.15;
    }
  }, [laptopOwned, laptopInBag, laptopBroken, unplacedHomeItems]);

  // Apply persisted custom furniture & electronics layout across rooms
  const applyAllFurnitureLayouts = React.useCallback((layout: Record<string, HomeFurniturePlacement>) => {
    const entries = movableItemsRef.current;
    const ownedSet = new Set(furnitureIds);
    const unplacedSet = new Set(unplacedHomeItemsRef.current || []);
    const hasDesk = ownedSet.has('desk_chair_set') && !unplacedSet.has('desk_chair_set');
    const hasBistro = ownedSet.has('dining_table_set') && !unplacedSet.has('dining_table_set');
    const hasKitchenDining = unlockedTierRef.current >= 2 && Boolean(entries.kitchen_dining_table);
    const hasNightstand = ownedSet.has('nightstand_lamp') && !unplacedSet.has('nightstand_lamp');

    const deskPlacement = layout.desk_chair_set;
    const deskX = deskPlacement ? deskPlacement.x : (entries.desk_chair_set?.defaultX ?? -8.25);
    const deskZ = deskPlacement ? deskPlacement.z : (entries.desk_chair_set?.defaultZ ?? 2.95);

    Object.entries(entries).forEach(([key, meta]) => {
      const saved = layout[key];
      if (key === 'wire_laptop' && !saved) {
        // Auto-place laptop onto desk if owned, otherwise onto best available table in the rental/RareBNB
        let hostKey = 'starter_side_table';
        let offsetX = 0.1;
        let offsetY = 0.64;
        let offsetZ = 0.04;
        let rotY = 0;
        if (hasDesk && entries.desk_chair_set) {
          hostKey = 'desk_chair_set';
          offsetX = -0.17;
          offsetY = 0.815;
          offsetZ = 0.11;
        } else if (hasBistro && entries.dining_table_set) {
          hostKey = 'dining_table_set';
          offsetX = 0;
          offsetY = 0.81;
          offsetZ = 0;
        } else if (hasKitchenDining && entries.kitchen_dining_table) {
          hostKey = 'kitchen_dining_table';
          offsetX = 0.35;
          offsetY = 0.905;
          offsetZ = 0;
        } else if (hasNightstand && entries.nightstand_lamp) {
          hostKey = 'nightstand_lamp';
          offsetX = -0.12;
          offsetY = 0.68;
          offsetZ = 0.05;
        }
        const hostMeta = entries[hostKey];
        const hostSaved = layout[hostKey];
        const hostRoomId = (hostSaved?.roomId as RoomId) || hostMeta?.defaultRoomId || 'bedroom_minor';
        const hostRoomGrp = roomGroupsRef.current[hostRoomId] || roomGroupsRef.current.bedroom_minor;
        if (hostRoomGrp && meta.obj.parent !== hostRoomGrp) {
          hostRoomGrp.add(meta.obj);
        }
        const hx = hostSaved ? hostSaved.x : (hostMeta?.defaultX ?? -6.15);
        const hz = hostSaved ? hostSaved.z : (hostMeta?.defaultZ ?? 8.45);
        meta.obj.position.set(hx + offsetX, offsetY, hz + offsetZ);
        meta.obj.rotation.y = (hostSaved?.rotY ?? hostMeta?.defaultRotY ?? 0) + rotY;
        return;
      }

      const targetRoomId = (saved?.roomId as RoomId) || meta.defaultRoomId;
      const targetRoomGrp = roomGroupsRef.current[targetRoomId] || roomGroupsRef.current[meta.defaultRoomId];
      if (targetRoomGrp && meta.obj.parent !== targetRoomGrp) {
        targetRoomGrp.add(meta.obj);
      }
      const nextX = saved ? saved.x : meta.defaultX;
      const nextZ = saved ? saved.z : meta.defaultZ;
      const nextRotY = saved ? saved.rotY : meta.defaultRotY;
      let nextY = meta.defaultY;
      if (saved) {
        if (key === 'wire_laptop') {
          const onDesk = hasDesk && Math.hypot(nextX - deskX, nextZ - deskZ) <= 0.85;
          const bistroMeta = entries.dining_table_set;
          const bistroSaved = layout.dining_table_set;
          const bx = bistroSaved ? bistroSaved.x : (bistroMeta?.defaultX ?? -7.95);
          const bz = bistroSaved ? bistroSaved.z : (bistroMeta?.defaultZ ?? 4.68);
          const onBistro = hasBistro && Math.hypot(nextX - bx, nextZ - bz) <= 0.75;
          nextY = onDesk ? 0.815 : onBistro ? 0.81 : 0.05;
        } else if (key === 'split_ac') {
          nextY = 2.38;
        } else if (key === 'fiber_router') {
          nextY = 0.85;
        } else if (key === 'solar_mppt') {
          nextY = 0;
        } else if (key.startsWith('storage_box_')) {
          nextY = 0.04;
        }
      }
      meta.obj.position.set(nextX, nextY, nextZ);
      meta.obj.rotation.y = nextRotY;
    });

    // Position 3D Phone-on-Table mesh onto chosen placed table
    const phoneGrp = phoneOnTableGroupRef.current;
    if (phoneGrp) {
      const ownedSet = new Set(furnitureIds);
      const unplacedSet = new Set(unplacedHomeItemsRef.current || []);
      const preferredKey = phoneTableKeyRef.current;
      const resolvedKey =
        preferredKey &&
        entries[preferredKey] &&
        (preferredKey === 'starter_side_table' || (ownedSet.has(preferredKey) && !unplacedSet.has(preferredKey)))
          ? preferredKey
          : ownedSet.has('desk_chair_set') && !unplacedSet.has('desk_chair_set')
          ? 'desk_chair_set'
          : ownedSet.has('dining_table_set') && !unplacedSet.has('dining_table_set')
          ? 'dining_table_set'
          : ownedSet.has('nightstand_lamp') && !unplacedSet.has('nightstand_lamp')
          ? 'nightstand_lamp'
          : 'starter_side_table';

      const tableMeta = entries[resolvedKey] || entries.starter_side_table;
      if (tableMeta) {
        const tableSaved = layout[resolvedKey];
        const tableRoomId = (tableSaved?.roomId as RoomId) || tableMeta.defaultRoomId;
        const tableRoomGrp = roomGroupsRef.current[tableRoomId] || roomGroupsRef.current.bedroom_minor;
        if (tableRoomGrp && phoneGrp.parent !== tableRoomGrp) {
          tableRoomGrp.add(phoneGrp);
        }
        const tx = tableSaved ? tableSaved.x : tableMeta.defaultX;
        const tz = tableSaved ? tableSaved.z : tableMeta.defaultZ;
        const surfaceY =
          resolvedKey === 'desk_chair_set'
            ? 0.8
            : resolvedKey === 'dining_table_set'
            ? 0.8
            : resolvedKey === 'nightstand_lamp'
            ? 0.65
            : 0.65;
        const offX = resolvedKey === 'desk_chair_set' ? 0.32 : resolvedKey === 'nightstand_lamp' ? 0.18 : 0;
        const offZ = resolvedKey === 'desk_chair_set' ? 0.12 : resolvedKey === 'nightstand_lamp' ? 0.18 : 0;
        phoneGrp.position.set(tx + offX, surfaceY, tz + offZ);
      }
      phoneGrp.visible = Boolean(phoneLeftAtHomeRef.current);
    }

    const ring = arrangeRingMeshRef.current;
    if (ring) {
      const selKey = selectedFurnitureKeyRef.current;
      const selMeta = selKey ? entries[selKey] : null;
      if (isArrangeModeRef.current && selMeta && selMeta.obj.visible) {
        ring.position.set(selMeta.obj.position.x, 0.075, selMeta.obj.position.z);
        ring.visible = true;
      } else {
        ring.visible = false;
      }
    }
  }, [furnitureIds]);

  useEffect(() => {
    applyAllFurnitureLayouts(furnitureLayoutState);
  }, [
    furnitureLayoutState,
    isArrangeMode,
    selectedFurnitureKey,
    unlockedTierIndex,
    showAllRoomsUnveiled,
    unplacedHomeItems,
    phoneLeftAtHome,
    phoneChargingOnTable,
    phoneTableKey,
    applyAllFurnitureLayouts,
  ]);

  useEffect(() => {
    if (phoneScreenMatRef.current && phonePlugLedMatRef.current) {
      const portFault = Boolean(phoneIssues.chargingPort);
      const chargingLive = Boolean(phoneLeftAtHome && phoneChargingOnTable && isPowerOnline && !portFault);
      phoneScreenMatRef.current.emissive.set(
        portFault ? '#ef4444' : chargingLive ? '#22c55e' : '#38bdf8'
      );
      phoneScreenMatRef.current.emissiveIntensity = chargingLive ? 1.55 : 0.75;
      phonePlugLedMatRef.current.emissive.set(
        portFault ? '#ef4444' : chargingLive ? '#22c55e' : '#f59e0b'
      );
      phonePlugLedMatRef.current.emissiveIntensity = chargingLive ? 2.0 : 0.65;
    }
  }, [phoneLeftAtHome, phoneChargingOnTable, isPowerOnline, phoneIssues.chargingPort]);

  // Render visible 3D imported Ramazon & Alaba props inside the room
  useEffect(() => {
    const hostGroup = importDisplayGroupRef.current;
    if (!hostGroup) return;
    while (hostGroup.children.length > 0) {
      const child = hostGroup.children[0];
      hostGroup.remove(child);
      child.traverse((n) => {
        if ((n as THREE.Mesh).isMesh) {
          const m = n as THREE.Mesh;
          m.geometry?.dispose();
          if (Array.isArray(m.material)) m.material.forEach((mm) => mm.dispose());
          else m.material?.dispose();
        }
      });
    }

    const displaySpots: Array<{ x: number; y: number; z: number; rotY: number }> = [
      { x: -6.35, y: 0.63, z: 8.35, rotY: 0.25 },
      { x: -5.95, y: 0.63, z: 8.55, rotY: -0.3 },
      { x: -7.85, y: 0.78, z: 4.65, rotY: 0.15 },
      { x: -8.25, y: 0.78, z: 4.82, rotY: -0.4 },
      { x: -9.85, y: 0.04, z: 6.4, rotY: 0.2 },
      { x: -9.6, y: 0.04, z: 4.4, rotY: 0.5 },
      { x: -5.2, y: 0.56, z: 5.85, rotY: -Math.PI / 2 },
      { x: -6.4, y: 0.04, z: 3.4, rotY: 0.0 },
    ];

    const makePropMesh = (kind: ImportedPropVisualKind): THREE.Group => {
      const g = new THREE.Group();
      const std = (color: string, emissive?: string, ei = 0.45) =>
        new THREE.MeshStandardMaterial({
          color,
          roughness: 0.35,
          metalness: 0.25,
          ...(emissive ? { emissive, emissiveIntensity: ei } : {}),
        });

      switch (kind) {
        case 'PHONE': {
          const body = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.025, 0.26), std('#0f172a'));
          const scr = new THREE.Mesh(new THREE.BoxGeometry(0.115, 0.01, 0.22), std('#0284c7', '#38bdf8', 0.9));
          scr.position.y = 0.014;
          g.add(body, scr);
          break;
        }
        case 'LAPTOP':
        case 'TABLET': {
          const base = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.03, 0.3), std('#334155'));
          base.position.y = 0.015;
          const lid = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.28, 0.025), std('#1e293b', '#60a5fa', 0.65));
          lid.position.set(0, 0.15, -0.14);
          lid.rotation.x = -0.18;
          g.add(base, lid);
          break;
        }
        case 'PC_RIG': {
          const tower = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.52, 0.48), std('#09090b', '#a855f7', 0.55));
          tower.position.set(-0.22, 0.26, 0);
          const mon = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.36, 0.04), std('#0f172a', '#22d3ee', 0.75));
          mon.position.set(0.2, 0.28, -0.05);
          g.add(tower, mon);
          break;
        }
        case 'VR': {
          const visor = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.14, 0.18), std('#f8fafc', '#818cf8', 0.5));
          visor.position.y = 0.07;
          const band = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.05, 0.24), std('#1e293b'));
          band.position.y = 0.07;
          g.add(band, visor);
          break;
        }
        case 'DRONE': {
          const core = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.09, 0.24), std('#f97316'));
          core.position.y = 0.06;
          g.add(core);
          [[-0.2, -0.2], [0.2, -0.2], [-0.2, 0.2], [0.2, 0.2]].forEach(([rx, rz]) => {
            const rotor = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.02, 10), std('#0f172a'));
            rotor.position.set(rx, 0.11, rz);
            g.add(rotor);
          });
          break;
        }
        case 'SOLAR_BATTERY':
        case 'GEN_SET': {
          const pack = new THREE.Mesh(
            new THREE.BoxGeometry(0.55, 0.46, 0.36),
            std(kind === 'SOLAR_BATTERY' ? '#059669' : '#dc2626', kind === 'SOLAR_BATTERY' ? '#10b981' : '#f59e0b', 0.45)
          );
          pack.position.y = 0.23;
          g.add(pack);
          break;
        }
        case 'SOUND_RIG': {
          const spk1 = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.64, 0.28), std('#18181b', '#ec4899', 0.45));
          spk1.position.set(-0.22, 0.32, 0);
          const spk2 = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.64, 0.28), std('#18181b', '#ec4899', 0.45));
          spk2.position.set(0.22, 0.32, 0);
          g.add(spk1, spk2);
          break;
        }
        case 'SOFA':
        case 'WARDROBE':
        case 'DINING': {
          const crate = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.48, 0.48), std('#92400e'));
          crate.position.y = 0.24;
          const trim = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.08, 0.5), std('#f59e0b', '#fbbf24', 0.3));
          trim.position.y = 0.46;
          g.add(crate, trim);
          break;
        }
        case 'WATCH_SNEAKERS':
        default: {
          const box = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.16, 0.24), std('#fbbf24', '#f59e0b', 0.35));
          box.position.y = 0.08;
          g.add(box);
          break;
        }
      }
      return g;
    };

    homeDisplayImports.slice(0, 8).forEach((item, idx) => {
      const spot = displaySpots[item.placedSlotIndex % displaySpots.length] || displaySpots[idx % displaySpots.length];
      const prop = makePropMesh(item.propKind);
      prop.position.set(spot.x, spot.y, spot.z);
      prop.rotation.y = spot.rotY;
      prop.userData.interactAction = 'IMPORT_DISPLAY';
      prop.userData.storageId = item.storageId;
      prop.userData.itemName = item.name;
      prop.traverse((c) => {
        c.userData.interactAction = 'IMPORT_DISPLAY';
        c.userData.storageId = item.storageId;
        c.userData.itemName = item.name;
      });
      hostGroup.add(prop);
    });
  }, [homeDisplayImports, unlockedTierIndex]);

  // Sync physical 3D Home Storage Boxes (50 items/box, up to 6 boxes in bedroom_minor)
  useEffect(() => {
    storageBoxGroupsRef.current.forEach((entry, idx) => {
      const boxData = homeStorageBoxes[idx];
      entry.group.visible = Boolean(boxData);
      if (boxData) {
        const used = getBoxUsedItems(boxData);
        if (used >= HOME_BOX_MAX_ITEMS) {
          entry.ledMat.emissive.set('#ef4444');
          entry.ledMat.emissiveIntensity = 1.8;
        } else if (used >= 40) {
          entry.ledMat.emissive.set('#f59e0b');
          entry.ledMat.emissiveIntensity = 1.6;
        } else if (used > 0) {
          entry.ledMat.emissive.set('#10b981');
          entry.ledMat.emissiveIntensity = 1.5;
        } else {
          entry.ledMat.emissive.set('#38bdf8');
          entry.ledMat.emissiveIntensity = 1.1;
        }
      }
    });
  }, [homeStorageBoxes]);

  // Apply live 3D room blackout vs grid vs solar brightness + appliance LEDs
  const applyLightingPowerState = React.useCallback(
    (
      powerOn: boolean,
      solarOn: boolean,
      roomLightsOn: boolean,
      screenTvOn: boolean,
      splitAcOn: boolean,
      acCanRun: boolean,
      hasAcOwned: boolean,
      homeElectronicsOn: boolean
    ) => {
      const rig = lightingRigRef.current;
      if (!rig) return;
      const effectiveLights = powerOn && roomLightsOn;
      if (effectiveLights) {
        const solarBoost = solarOn ? 1.12 : 1.0;
        rig.ambientLight.intensity = 1.15 * solarBoost;
        rig.hemiLight.intensity = 1.25 * solarBoost;
        rig.dirLight.intensity = 1.35 * solarBoost;
        rig.rimLight.intensity = 0.45;
        rig.globes.forEach((g) => {
          g.ptLight.intensity = g.baseIntensity * solarBoost;
          g.bulbMat.emissiveIntensity = g.baseEmissive * solarBoost;
        });
      } else {
        rig.ambientLight.intensity = powerOn ? 0.52 : 0.42;
        rig.hemiLight.intensity = powerOn ? 0.56 : 0.45;
        rig.dirLight.intensity = powerOn ? 0.62 : 0.5;
        rig.rimLight.intensity = 0.35;
        rig.globes.forEach((g) => {
          g.ptLight.intensity = 0;
          g.bulbMat.emissiveIntensity = 0.04;
        });
      }
      rig.poweredScreens.forEach((s) => {
        const isOn =
          s.kind === 'TV'
            ? powerOn && screenTvOn
            : s.kind === 'ELECTRONICS'
              ? powerOn && homeElectronicsOn
              : effectiveLights;
        s.mat.emissiveIntensity = isOn ? s.baseEmissive : 0.02;
      });
      rig.acLedMats.forEach((ledMat) => {
        const running = hasAcOwned && powerOn && splitAcOn && acCanRun;
        ledMat.emissive.set(running ? '#38bdf8' : hasAcOwned && powerOn && splitAcOn ? '#f59e0b' : '#475569');
        ledMat.emissiveIntensity = running ? 2.2 : hasAcOwned && powerOn && splitAcOn ? 0.9 : 0.08;
      });
    },
    []
  );

  useEffect(() => {
    const ownedAc = furnitureIds.includes('split_ac');
    applyLightingPowerState(
      isPowerOnline,
      isSolarPowered,
      lightsOn,
      tvOn,
      acOn,
      acSupportedBySource,
      ownedAc,
      electronicsOn
    );
  }, [
    isPowerOnline,
    isSolarPowered,
    lightsOn,
    tvOn,
    acOn,
    acSupportedBySource,
    furnitureIds,
    electronicsOn,
    applyLightingPowerState,
  ]);

  // Sync stylized 3D player avatar inside the house when outfit or gender changes
  useEffect(() => {
    const containerGroup = avatarContainerRef.current;
    if (!containerGroup) return;
    if (humanMeshRef.current) {
      containerGroup.remove(humanMeshRef.current);
      humanMeshRef.current.traverse((obj) => {
        const mesh = obj as THREE.Mesh;
        if (mesh.geometry && !isSharedHumanResource(mesh.geometry)) {
          mesh.geometry.dispose();
        }
        if (mesh.material) {
          if (Array.isArray(mesh.material)) {
            mesh.material.forEach((m) => {
              if (!isSharedHumanResource(m)) m.dispose();
            });
          } else if (!isSharedHumanResource(mesh.material)) {
            mesh.material.dispose();
          }
        }
      });
    }
    const activeOutfit = PLAYER_OUTFITS.find((o) => o.id === equippedOutfitId) || PLAYER_OUTFITS[0];
    const effectiveOutfit = isBathing
      ? {
          ...activeOutfit,
          topColor: playerGender === 'FEMALE' ? '#38bdf8' : '#7c4d32',
          pantsColor: '#e2e8f0',
          accentColor: '#38bdf8',
          shoeColor: '#7c4d32',
          isBlazer: false,
          isRobe: false,
          isShorts: true,
        }
      : activeOutfit;
    const nextHuman = buildStylizedHuman({
      outfit: effectiveOutfit,
      gender: playerGender,
      withSelectionRing: !isBathing,
      selectionRingColor: 0x34d399,
    });
    containerGroup.add(nextHuman);
    humanMeshRef.current = nextHuman;
  }, [equippedOutfitId, playerGender, isBathing]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    // 1. SCENE & DEEP TWILIGHT NAVY GRADIENT BACKDROP
    const scene = new THREE.Scene();
    const twilightBackdropTex = createTwilightBackdropTexture();
    scene.background = twilightBackdropTex;

    // 2. HIGH-ANGLE DIMETRIC / ISOMETRIC ORTHOGRAPHIC CAMERA (Scaled to fill screen cleanly)
    const aspect = Math.max(0.4, width / Math.max(1, height));
    const frustumSize = 23.5;
    const effectiveFrustum = aspect < 1 ? frustumSize / Math.max(0.48, aspect) : frustumSize;
    const camera = new THREE.OrthographicCamera(
      (-effectiveFrustum * aspect) / 2,
      (effectiveFrustum * aspect) / 2,
      effectiveFrustum / 2,
      -effectiveFrustum / 2,
      0.5,
      140
    );

    const updateCameraTransform = () => {
      const { azimuth, polar, zoom } = orbitRef.current;
      const tgt = orbitTargetRef.current;
      const radius = 36;
      camera.position.set(
        tgt.x + Math.sin(azimuth) * Math.sin(polar) * radius,
        tgt.y + Math.cos(polar) * radius,
        tgt.z + Math.cos(azimuth) * Math.sin(polar) * radius
      );
      camera.lookAt(tgt.x, tgt.y, tgt.z);
      camera.zoom = zoom;
      camera.updateProjectionMatrix();
    };
    updateCameraTransformRef.current = updateCameraTransform;
    updateCameraTransform();

    const isMobile =
      typeof navigator !== 'undefined' &&
      (/Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent) ||
        (/Macintosh/i.test(navigator.userAgent) && navigator.maxTouchPoints > 1));

    // 3. RENDERER (With mobile + software-WebGL protection, sRGB output, & context loss guard)
    let isSoftwareGl = false;
    let isContextLost = false;

    const qCfgInit = GRAPHICS_QUALITY_PRESETS[graphicsQualityRef.current] || GRAPHICS_QUALITY_PRESETS.HIGH_45FPS;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isMobile && graphicsQualityRef.current !== 'LOW_24FPS',
        powerPreference: isMobile ? 'default' : 'high-performance',
      });
      setWebglUnavailable(false);
    } catch {
      try {
        renderer = new THREE.WebGLRenderer({
          antialias: false,
          powerPreference: 'default',
        });
        setWebglUnavailable(false);
      } catch {
        twilightBackdropTex.dispose();
        setWebglUnavailable(true);
        return;
      }
    }
    const glCtx = renderer.getContext();
    if (!glCtx) {
      try {
        renderer.dispose();
      } catch {}
      twilightBackdropTex.dispose();
      setWebglUnavailable(true);
      return;
    }
    try {
      const dbg = glCtx.getExtension('WEBGL_debug_renderer_info');
      const rendererStr = String(
        (dbg ? glCtx.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : '') || glCtx.getParameter(glCtx.RENDERER) || ''
      );
      isSoftwareGl = /SwiftShader|llvmpipe|Software|Mesa OffScreen/i.test(rendererStr);
    } catch {}
    renderer.setClearColor(0x09090b, 1);
    renderer.domElement.style.backgroundColor = '#09090b';
    renderer.setSize(width, height);
    renderer.setPixelRatio(
      isSoftwareGl
        ? 1
        : Math.min(window.devicePixelRatio || 1, isMobile ? Math.min(1, qCfgInit.maxPixelRatio) : qCfgInit.maxPixelRatio)
    );
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.shadowMap.enabled = !isSoftwareGl && !isMobile && qCfgInit.shadowsEnabled;
    if (renderer.shadowMap.enabled) {
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    }
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;
    rendererRef.current = renderer;
    let contextLossTimer: number | null = null;
    const onContextLost = (ev: Event) => {
      ev.preventDefault();
      isContextLost = true;
      if (contextLossTimer !== null) window.clearTimeout(contextLossTimer);
      contextLossTimer = window.setTimeout(() => {
        if (isContextLost) setWebglUnavailable(true);
      }, 1200);
    };
    const onContextRestored = () => {
      isContextLost = false;
      if (contextLossTimer !== null) {
        window.clearTimeout(contextLossTimer);
        contextLossTimer = null;
      }
      setWebglUnavailable(false);
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    sceneRef.current = scene;
    // Procedural Studio Environment Map for crisp PBR highlights (High/Ultra desktop GPU only)
    let envRenderTarget: THREE.WebGLRenderTarget | null = null;
    if (
      !isSoftwareGl &&
      !isMobile &&
      (graphicsQualityRef.current === 'HIGH_45FPS' || graphicsQualityRef.current === 'ULTRA_60FPS')
    ) {
      try {
        const pmremGenerator = new THREE.PMREMGenerator(renderer);
        const roomEnv = new RoomEnvironment();
        envRenderTarget = pmremGenerator.fromScene(roomEnv, 0.04);
        envTexRef.current = envRenderTarget.texture;
        scene.environment = envRenderTarget.texture;
        scene.environmentIntensity = 0.65;
        roomEnv.dispose();
        pmremGenerator.dispose();
      } catch {}
    }

    // 4. BRIGHT TWILIGHT & WARM INTERIOR LIGHTING RIG
    const ambientLight = new THREE.AmbientLight('#dce7ff', 1.15);
    scene.add(ambientLight);

    const hemiLight = new THREE.HemisphereLight('#c7dbff', '#53658a', 1.25);
    hemiLight.position.set(0, 30, 0);
    scene.add(hemiLight);

    const dirLight = new THREE.DirectionalLight('#fff5e4', 1.35);
    dirLight.position.set(16, 28, 18);
    dirLight.castShadow = renderer.shadowMap.enabled;
    if (dirLight.castShadow) {
      dirLight.shadow.mapSize.set(1024, 1024);
      dirLight.shadow.bias = -0.0008;
      dirLight.shadow.normalBias = 0.02;
    }
    dirLight.shadow.camera.left = -20;
    dirLight.shadow.camera.right = 20;
    dirLight.shadow.camera.top = 20;
    dirLight.shadow.camera.bottom = -20;
    scene.add(dirLight);

    const rimLight = new THREE.DirectionalLight('#8ab4ff', 0.45);
    rimLight.position.set(-16, 14, -14);
    scene.add(rimLight);

    const flatMat = (color: string, roughness = 0.72, metalness = 0.06) =>
      new THREE.MeshStandardMaterial({
        color,
        roughness,
        metalness,
        flatShading: false,
      });

    // 5. DYNAMIC CENTERED COMPOUND LAWN + PER-ROOM CONCRETE SLABS (No corner drift, zero roof/floor mismatch!)
    // Strict vertical separation prevents Z-fighting: grass top = -0.15, slab top = -0.01, floor top = +0.04
    const initialVisibleRooms = getVisibleRoomsList(unlockedTierRef.current, showAllRoomsRef.current);
    const initialFit = computeHouseFitCamera(initialVisibleRooms, width, height);
    const initialRadius = Math.max(7.6, Math.hypot(initialFit.bounds.width, initialFit.bounds.depth) * 0.56 + 1.4);
    const isInitialSingleRoom = !showAllRoomsRef.current && unlockedTierIndex === 0;
    const lawnTex = createLawnTexture();
    const lawnMat = new THREE.MeshStandardMaterial({
      map: lawnTex,
      roughness: 0.9,
      metalness: 0.02,
    });

    const lawnBaseGroup = new THREE.Group();
    const grassMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(1.0, 1.03, 0.44, 56),
      lawnMat
    );
    grassMesh.position.y = -0.37;
    grassMesh.receiveShadow = true;
    const soilRimMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(1.03, 1.05, 0.24, 56),
      flatMat('#2c3c5c', 0.85, 0.04)
    );
    soilRimMesh.position.y = -0.66;
    lawnBaseGroup.add(grassMesh, soilRimMesh);
    lawnBaseGroup.position.set(initialFit.centerX, 0, initialFit.centerZ);
    lawnBaseGroup.scale.set(initialRadius, 1, initialRadius);
    scene.add(lawnBaseGroup);
    lawnBaseRef.current = { group: lawnBaseGroup, grass: grassMesh, rim: soilRimMesh };

    // Arrange Mode floor selection indicator ring
    const arrangeRingMesh = new THREE.Mesh(
      new THREE.RingGeometry(0.65, 0.85, 32),
      new THREE.MeshBasicMaterial({ color: '#38bdf8', side: THREE.DoubleSide, transparent: true, opacity: 0.88 })
    );
    arrangeRingMesh.rotation.x = -Math.PI / 2;
    arrangeRingMesh.position.y = 0.075;
    arrangeRingMesh.visible = false;
    scene.add(arrangeRingMesh);
    arrangeRingMeshRef.current = arrangeRingMesh;

    // Per-room THREE.Groups so locked rooms are completely hidden instead of ghosted/glitching
    const roomGroups: Record<RoomId, THREE.Group> = {
      bedroom_minor: new THREE.Group(),
      bathroom_minor: new THREE.Group(),
      entrance_area: new THREE.Group(),
      kitchen_dining_area: new THREE.Group(),
      main_living_recreation_room: new THREE.Group(),
      bedroom_major_studio: new THREE.Group(),
      bathroom_major: new THREE.Group(),
    };
    const slabMat = flatMat('#64748b', 0.78, 0.05);
    APARTMENT_ROOMS.forEach((r, idx) => {
      const grp = roomGroups[r.id];
      grp.visible = showAllRoomsRef.current || r.tierRequired <= unlockedTierRef.current;
      // Exact per-room foundation slab matching each room's bounds (never leaves a giant empty slab!)
      const rw = r.bounds.maxX - r.bounds.minX;
      const rd = r.bounds.maxZ - r.bounds.minZ;
      const rSlab = new THREE.Mesh(
        new THREE.BoxGeometry(rw + 0.42, 0.14, rd + 0.42),
        slabMat
      );
      rSlab.position.set(
        (r.bounds.minX + r.bounds.maxX) / 2,
        -0.08 - idx * 0.001,
        (r.bounds.minZ + r.bounds.maxZ) / 2
      );
      rSlab.receiveShadow = true;
      grp.add(rSlab);
      scene.add(grp);
    });
    roomGroupsRef.current = roomGroups;

    // 6. PROCEDURAL ARCHITECTURAL FLOOR SLABS (Solid thin BoxGeometry at y = 0.015, top at 0.04 => ZERO z-fighting!)
    const wallPlasterTex = createWallPlasterTexture();
    const texturesToDispose: THREE.Texture[] = [twilightBackdropTex, lawnTex, wallPlasterTex];
    const bwCheckerLiving = createTileTexture('#e8edf4', '#cbd5e1', 'rgba(71, 85, 105, 0.25)', 6.5, 5.5, true);
    const bwCheckerEntrance = createTileTexture('#dce4ef', '#f8fafc', 'rgba(71, 85, 105, 0.28)', 2.5, 2.5, true);
    const brownCheckerKitchen = createWoodPlankTexture('#b68652', '#a87846', '#6b4725', 4.5, 3.5);
    const brownCheckerMajorBed = createWoodPlankTexture('#c08e59', '#b07f4c', '#6b4725', 5.2, 4);
    const brownCheckerMinorBed = createWoodPlankTexture('#b98855', '#a97948', '#6b4725', 3.5, 3.5);
    const bathTileMajor = createTileTexture('#bfd3e6', '#eef4fa', 'rgba(100, 116, 139, 0.35)', 3.5, 5);
    const bathTileMinor = createTileTexture('#bfd3e6', '#eef4fa', 'rgba(100, 116, 139, 0.35)', 3, 3);
    const rugTex = createConcentricRugTexture();
    texturesToDispose.push(
      bwCheckerLiving,
      bwCheckerEntrance,
      brownCheckerKitchen,
      brownCheckerMajorBed,
      brownCheckerMinorBed,
      bathTileMajor,
      bathTileMinor,
      rugTex
    );

    const floorMeshes: THREE.Mesh[] = [];
    const addRoomFloor = (
      minX: number,
      maxX: number,
      minZ: number,
      maxZ: number,
      tex: THREE.CanvasTexture,
      roomId: RoomId
    ) => {
      const w = maxX - minX;
      const d = maxZ - minZ;
      const geo = new THREE.BoxGeometry(w, 0.05, d);
      const mat = new THREE.MeshStandardMaterial({
        map: tex,
        roughness: 0.62,
        metalness: 0.06,
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set((minX + maxX) / 2, 0.015, (minZ + maxZ) / 2);
      mesh.receiveShadow = true;
      mesh.userData = { roomId };
      roomGroups[roomId].add(mesh);
      floorMeshes.push(mesh);
    };

    // Build all 7 room floors into their respective room groups
    addRoomFloor(-2, 11, -9.5, 1.5, bwCheckerLiving, 'main_living_recreation_room');
    addRoomFloor(-6, -2, -2.5, 2.5, bwCheckerEntrance, 'entrance_area');
    addRoomFloor(-11, -2, -9.5, -2.5, brownCheckerKitchen, 'kitchen_dining_area');
    addRoomFloor(-4, 6.5, 1.5, 9.5, brownCheckerMajorBed, 'bedroom_major_studio');
    addRoomFloor(-11, -4, 2.5, 9.5, brownCheckerMinorBed, 'bedroom_minor');
    addRoomFloor(6.5, 11, 1.5, 9.5, bathTileMajor, 'bathroom_major');
    addRoomFloor(-11, -6, -2.5, 2.5, bathTileMinor, 'bathroom_minor');

    // 7. CLEAN SIMPLIFIED WALL DIVISIONS PER ROOM (Sealed leak-free walls with customizable paint & trim)
    const wallHeight = 3.16;
    const wallThickness = 0.24;
    const wallMat = new THREE.MeshStandardMaterial({
      color: homeWallColor,
      map: wallPlasterTex,
      roughness: 0.82,
      metalness: 0.02,
    });
    const wallTopCapMat = flatMat(homeTrimColor, 0.72, 0.08);
    const wallSkirtingMat = flatMat(homeTrimColor, 0.65, 0.08);
    const windowGlassMat = new THREE.MeshPhysicalMaterial({
      color: '#bae6fd',
      roughness: 0.14,
      metalness: 0.08,
      transparent: true,
      opacity: 0.62,
    });
    wallMaterialsRef.current = { wallMat, trimMat: wallSkirtingMat, capMat: wallTopCapMat };
    wallSegmentsRef.current = [];

    const addWallSegment = (
      x1: number,
      z1: number,
      x2: number,
      z2: number,
      roomId: RoomId,
      height = wallHeight,
      yOffset = 0
    ): THREE.Group => {
      const dx = x2 - x1;
      const dz = z2 - z1;
      const len = Math.hypot(dx, dz);
      const angle = Math.atan2(dx, dz);

      const group = new THREE.Group();
      // Full corner-to-corner overlap (+wallThickness) eliminates corner light/rain gaps
      const wallGeo = new THREE.BoxGeometry(wallThickness, height, len + wallThickness);
      const wallMesh = new THREE.Mesh(wallGeo, wallMat);
      wallMesh.position.y = height / 2 - 0.02 + yOffset;
      wallMesh.castShadow = true;
      wallMesh.receiveShadow = true;
      group.add(wallMesh);

      if (yOffset === 0) {
        const skirtingGeo = new THREE.BoxGeometry(wallThickness + 0.025, 0.14, len + wallThickness + 0.02);
        const skirtingMesh = new THREE.Mesh(skirtingGeo, wallSkirtingMat);
        skirtingMesh.position.y = 0.09;
        skirtingMesh.receiveShadow = true;
        group.add(skirtingMesh);
      }

      const capGeo = new THREE.BoxGeometry(wallThickness + 0.04, 0.08, len + wallThickness + 0.04);
      const capMesh = new THREE.Mesh(capGeo, wallTopCapMat);
      capMesh.position.y = yOffset + height + 0.02;
      group.add(capMesh);

      group.position.set((x1 + x2) / 2, 0, (z1 + z2) / 2);
      group.rotation.y = angle;
      roomGroups[roomId].add(group);
      wallSegmentsRef.current.push({ group, roomId });
      return group;
    };

    const addDoorLintel = (
      x1: number,
      z1: number,
      x2: number,
      z2: number,
      roomId: RoomId,
      lintelBottomY = 2.28
    ) => {
      return addWallSegment(x1, z1, x2, z2, roomId, Math.max(0.4, wallHeight - lintelBottomY), lintelBottomY);
    };

    const addWindowWallSegment = (
      x1: number,
      z1: number,
      x2: number,
      z2: number,
      roomId: RoomId,
      sillHeight = 1.05,
      lintelBottomY = 2.32
    ) => {
      const grp = new THREE.Group();
      const lower = addWallSegment(x1, z1, x2, z2, roomId, sillHeight, 0);
      const upper = addWallSegment(x1, z1, x2, z2, roomId, Math.max(0.4, wallHeight - lintelBottomY), lintelBottomY);
      roomGroups[roomId].remove(lower);
      roomGroups[roomId].remove(upper);
      grp.add(lower, upper);

      const dx = x2 - x1;
      const dz = z2 - z1;
      const len = Math.hypot(dx, dz);
      const angle = Math.atan2(dx, dz);
      const winH = Math.max(0.4, lintelBottomY - sillHeight);
      const winFrame = new THREE.Group();
      winFrame.position.set((x1 + x2) / 2, sillHeight + winH / 2, (z1 + z2) / 2);
      winFrame.rotation.y = angle;
      const glassPane = new THREE.Mesh(new THREE.BoxGeometry(0.06, winH - 0.08, Math.max(0.2, len - 0.08)), windowGlassMat);
      const mullion = new THREE.Mesh(new THREE.BoxGeometry(0.1, winH, 0.06), wallSkirtingMat);
      const sillTrim = new THREE.Mesh(new THREE.BoxGeometry(wallThickness + 0.06, 0.06, len + 0.04), wallSkirtingMat);
      sillTrim.position.y = -winH / 2 + 0.02;
      winFrame.add(glassPane, mullion, sillTrim);
      grp.add(winFrame);

      roomGroups[roomId].add(grp);
      wallSegmentsRef.current.push({ group: grp, roomId });
      return grp;
    };

    // (Tier 0) Starter Single Room Enclosing Walls
    addWallSegment(-11, 2.5, -11, 9.5, 'bedroom_minor'); // West
    addWallSegment(-11, 9.5, -4, 9.5, 'bedroom_minor'); // South
    addWallSegment(-4, 2.5, -4, 9.5, 'bedroom_minor'); // East
    addWallSegment(-11, 2.5, -5.8, 2.5, 'bedroom_minor'); // North left

    // Tier 0 sealed front wall + wooden entry door (hidden when Tier 1 Entrance opens up)
    const tier0DoorPlugGroup = new THREE.Group();
    const plugWall = addWallSegment(-5.8, 2.5, -4, 2.5, 'bedroom_minor');
    roomGroups.bedroom_minor.remove(plugWall);
    tier0DoorPlugGroup.add(plugWall);
    const frontDoorLeaf = new THREE.Mesh(new THREE.BoxGeometry(1.05, 2.25, 0.28), flatMat('#78350f'));
    frontDoorLeaf.position.set(-4.9, 1.15, 2.5);
    const frontDoorKnob = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 8), flatMat('#fbbf24', 0.2, 0.85));
    frontDoorKnob.position.set(-4.52, 1.05, 2.34);
    tier0DoorPlugGroup.add(frontDoorLeaf, frontDoorKnob);
    tier0DoorPlugGroup.visible = isInitialSingleRoom;
    roomGroups.bedroom_minor.add(tier0DoorPlugGroup);

    // (Tier 1) Private Bathroom + Entrance Foyer Walls & Exterior Exit Door (with sealed bathroom window + door lintels)
    addWallSegment(-11, 0.8, -11, 2.5, 'bathroom_minor');
    addWindowWallSegment(-11, -1.2, -11, 0.8, 'bathroom_minor', 1.15, 2.35);
    addWallSegment(-11, -2.5, -11, -1.2, 'bathroom_minor');
    addWallSegment(-11, -2.5, -6, -2.5, 'bathroom_minor');
    addWallSegment(-6, -2.5, -6, -0.7, 'bathroom_minor');
    addDoorLintel(-6, -0.7, -6, 0.7, 'bathroom_minor', 2.28);
    addWallSegment(-6, 0.7, -6, 2.5, 'bathroom_minor');

    addWallSegment(-5.2, -2.5, -2, -2.5, 'entrance_area'); // Upper wall partial
    addDoorLintel(-6.0, -2.5, -5.2, -2.5, 'entrance_area', 2.32); // Exit door overhead lintel
    const entranceExitDoor = new THREE.Group();
    entranceExitDoor.position.set(-5.6, 0, -2.5);
    const entranceDoorFrame = new THREE.Mesh(new THREE.BoxGeometry(0.92, 2.32, 0.26), wallSkirtingMat);
    entranceDoorFrame.position.y = 1.16;
    const entranceDoorLeaf = new THREE.Mesh(new THREE.BoxGeometry(0.78, 2.22, 0.29), flatMat('#78350f'));
    entranceDoorLeaf.position.y = 1.12;
    const entranceDoorKnob = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), flatMat('#fbbf24', 0.2, 0.85));
    entranceDoorKnob.position.set(0.26, 1.04, 0.16);
    entranceExitDoor.add(entranceDoorFrame, entranceDoorLeaf, entranceDoorKnob);
    roomGroups.entrance_area.add(entranceExitDoor);
    addWallSegment(-2, -2.5, -2, -1.2, 'entrance_area');
    addDoorLintel(-2, -1.2, -2, 0.6, 'entrance_area', 2.28);
    addWallSegment(-2, 0.6, -2, 1.5, 'entrance_area');

    // Tier 1 exterior plugs (keep Entrance sealed from outdoors before Tier 2 / Tier 3 rooms unlock)
    const tier1EastPlugGroup = addWindowWallSegment(-2, -1.2, -2, 0.6, 'entrance_area', 1.05, 2.28);
    tier1EastPlugGroup.visible = !showAllRoomsRef.current && unlockedTierRef.current < 2;

    const tier1SouthPlugGroup = new THREE.Group();
    const t1s1 = addWallSegment(-4, 2.5, -2, 2.5, 'entrance_area');
    const t1s2 = addWallSegment(-2, 1.5, -2, 2.5, 'entrance_area');
    roomGroups.entrance_area.remove(t1s1);
    roomGroups.entrance_area.remove(t1s2);
    tier1SouthPlugGroup.add(t1s1, t1s2);
    tier1SouthPlugGroup.visible = !showAllRoomsRef.current && unlockedTierRef.current < 3;
    roomGroups.entrance_area.add(tier1SouthPlugGroup);

    // (Tier 2) Kitchen & Dining + Main Living Room Walls
    addWallSegment(-11, -9.5, -2, -9.5, 'kitchen_dining_area');
    addWallSegment(-11, -9.5, -11, -2.5, 'kitchen_dining_area');
    addWallSegment(-2, -9.5, -2, -5.8, 'kitchen_dining_area');
    addDoorLintel(-2, -5.8, -2, -3.8, 'kitchen_dining_area', 2.32);
    addWallSegment(-2, -3.8, -2, -2.5, 'kitchen_dining_area');

    addWallSegment(-2, -9.5, 11, -9.5, 'main_living_recreation_room');
    addWallSegment(11, -9.5, 11, 1.5, 'main_living_recreation_room');

    // Tier 2 Living Room south exterior wall with windows (sealed before Tier 3 bedroom unlocks)
    const tier2SouthPlugGroup = new THREE.Group();
    const t2s1 = addWallSegment(-2, 1.5, 1.2, 1.5, 'main_living_recreation_room');
    const t2s2 = addWindowWallSegment(1.2, 1.5, 3.6, 1.5, 'main_living_recreation_room', 1.05, 2.32);
    const t2s3 = addWallSegment(3.6, 1.5, 6.2, 1.5, 'main_living_recreation_room');
    const t2s4 = addWindowWallSegment(6.2, 1.5, 8.6, 1.5, 'main_living_recreation_room', 1.05, 2.32);
    const t2s5 = addWallSegment(8.6, 1.5, 11, 1.5, 'main_living_recreation_room');
    [t2s1, t2s2, t2s3, t2s4, t2s5].forEach((seg) => {
      roomGroups.main_living_recreation_room.remove(seg);
      tier2SouthPlugGroup.add(seg);
    });
    tier2SouthPlugGroup.visible = !showAllRoomsRef.current && unlockedTierRef.current < 3;
    roomGroups.main_living_recreation_room.add(tier2SouthPlugGroup);

    tier0ExtrasRef.current = {
      doorPlug: tier0DoorPlugGroup,
      tier1EastPlug: tier1EastPlugGroup,
      tier1SouthPlug: tier1SouthPlugGroup,
      tier2SouthPlug: tier2SouthPlugGroup,
    };

    // (Tier 3) Major Studio Bedroom + Master Bathroom Walls
    addWallSegment(-4, 1.5, -4, 2.5, 'bedroom_major_studio');
    addWallSegment(-4, 1.5, 0.2, 1.5, 'bedroom_major_studio');
    addDoorLintel(0.2, 1.5, 2.2, 1.5, 'bedroom_major_studio', 2.28);
    addWallSegment(2.2, 1.5, 6.5, 1.5, 'bedroom_major_studio');
    addWallSegment(-4, 9.5, 6.5, 9.5, 'bedroom_major_studio');
    addWallSegment(6.5, 1.5, 6.5, 4.6, 'bedroom_major_studio');
    addDoorLintel(6.5, 4.6, 6.5, 6.2, 'bedroom_major_studio', 2.28);
    addWallSegment(6.5, 6.2, 6.5, 9.5, 'bedroom_major_studio');

    addWallSegment(6.5, 1.5, 11, 1.5, 'bathroom_major');
    addWallSegment(11, 1.5, 11, 9.5, 'bathroom_major');
    addWallSegment(6.5, 9.5, 11, 9.5, 'bathroom_major');

    // 7B. PHYSICAL ROOF + ROOFTOP SOLAR PANELS + WALL MPPT + 1-6 BATTERIES + OUTSIDE GENERATOR
    const roofTileMat = flatMat('#7f1d1d', 0.72, 0.15);
    const roofTrimMat = flatMat('#334155', 0.65, 0.22);
    const solarFrameMat = flatMat('#cbd5e1', 0.3, 0.75);
    const solarRackMat = flatMat('#334155', 0.4, 0.75);
    const solarCellMat = new THREE.MeshStandardMaterial({
      color: '#1e3a8a',
      roughness: 0.16,
      metalness: 0.68,
      emissive: '#0ea5e9',
      emissiveIntensity: 0.12,
    });
    const buildSolarPanelArray = (cols: number, xCenter: number, yBase: number, zCenter: number, tiltX: number) => {
      const arr = new THREE.Group();
      arr.position.set(xCenter, yBase, zCenter);
      arr.rotation.x = tiltX;
      const railSpan = Math.max(1.4, cols * 1.45 - 0.15);
      [-0.65, 0.65].forEach((rz) => {
        const rail = new THREE.Mesh(new THREE.BoxGeometry(railSpan, 0.06, 0.08), solarRackMat);
        rail.position.set(0, -0.07, rz);
        arr.add(rail);
      });
      // Mounting struts reaching cleanly down onto the roof surface
      [-railSpan * 0.42, railSpan * 0.42].forEach((lx) => {
        [-0.65, 0.65].forEach((lz) => {
          const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.045, 0.46, 8), solarRackMat);
          strut.position.set(lx, -0.3, lz);
          arr.add(strut);
        });
      });
      for (let i = 0; i < cols; i++) {
        const px = (i - (cols - 1) / 2) * 1.45;
        const frame = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.08, 2.05), solarFrameMat);
        frame.position.set(px, 0, 0);
        const cells = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.095, 1.94), solarCellMat);
        cells.position.set(px, 0.005, 0);
        arr.add(frame, cells);
      }
      return arr;
    };

    // Starter Roof (covers bedroom_minor -11.. -4, z 2.5..9.5)
    const starterRoofGroup = new THREE.Group();
    const sRoofEave = new THREE.Mesh(new THREE.BoxGeometry(7.6, 0.2, 7.6), roofTrimMat);
    sRoofEave.position.set(-7.5, 3.22, 6.0);
    const sRoofCap = new THREE.Mesh(new THREE.ConeGeometry(5.35, 2.1, 4), roofTileMat);
    sRoofCap.position.set(-7.5, 4.35, 6.0);
    sRoofCap.rotation.y = Math.PI / 4;
    starterRoofGroup.add(sRoofEave, sRoofCap);
    starterRoofGroup.visible = false;
    scene.add(starterRoofGroup);

    // Elevated above both Tier 0 cone slope and Tier 1 bedroom_minor upper roof deck
    const starterSolarGroup = buildSolarPanelArray(2, -7.5, 5.04, 7.55, 0.44);
    starterSolarGroup.visible = false;
    scene.add(starterSolarGroup);

    // Per-room exact matched roof pieces for intermediate tiers (Tier 1 & Tier 2) so roof matches unlocked footprint 1-to-1
    const roomRoofGroups: Record<RoomId, THREE.Group> = {} as Record<RoomId, THREE.Group>;
    APARTMENT_ROOMS.forEach((r, idx) => {
      const rRoof = new THREE.Group();
      const rw = r.bounds.maxX - r.bounds.minX;
      const rd = r.bounds.maxZ - r.bounds.minZ;
      const rcx = (r.bounds.minX + r.bounds.maxX) / 2;
      const rcz = (r.bounds.minZ + r.bounds.maxZ) / 2;
      const yOff = idx * 0.004;
      const eave = new THREE.Mesh(new THREE.BoxGeometry(rw + 0.52, 0.22, rd + 0.52), roofTrimMat);
      eave.position.set(rcx, 3.22 + yOff, rcz);
      const tier1Slope = new THREE.Mesh(new THREE.BoxGeometry(rw * 0.84, 0.65, rd * 0.84), roofTileMat);
      tier1Slope.position.set(rcx, 3.64 + yOff, rcz);
      const tier2Slope = new THREE.Mesh(new THREE.BoxGeometry(rw * 0.56, 0.55, rd * 0.56), roofTileMat);
      tier2Slope.position.set(rcx, 4.22 + yOff, rcz);
      rRoof.add(eave, tier1Slope, tier2Slope);
      rRoof.visible = false;
      roomGroups[r.id].add(rRoof);
      roomRoofGroups[r.id] = rRoof;
    });
    roomRoofGroupsRef.current = roomRoofGroups;

    // Tier 2 Living Room Roof Solar Array (mounted cleanly on top of main_living_recreation_room roof)
    const tier2SolarGroup = buildSolarPanelArray(3, 4.5, 5.02, -4.0, 0.28);
    tier2SolarGroup.visible = false;
    scene.add(tier2SolarGroup);

    // Full House Roof (covers exact full 7-room mansion footprint -11..11, z -9.5..9.5)
    const fullRoofGroup = new THREE.Group();
    const mainRoofDeck = new THREE.Mesh(new THREE.BoxGeometry(22.6, 0.24, 19.6), roofTrimMat);
    mainRoofDeck.position.set(0, 3.24, 0);
    const westHipRoof = new THREE.Mesh(new THREE.BoxGeometry(9.3, 1.35, 18.8), roofTileMat);
    westHipRoof.position.set(-6.35, 4.0, 0);
    const eastHipRoof = new THREE.Mesh(new THREE.BoxGeometry(13.0, 1.75, 18.8), roofTileMat);
    eastHipRoof.position.set(4.5, 4.2, 0);
    const ridgeCap = new THREE.Mesh(new THREE.BoxGeometry(13.3, 0.26, 1.4), roofTrimMat);
    ridgeCap.position.set(4.5, 5.15, 0);
    fullRoofGroup.add(mainRoofDeck, westHipRoof, eastHipRoof, ridgeCap);
    fullRoofGroup.visible = false;
    scene.add(fullRoofGroup);

    const fullSolarGroup = buildSolarPanelArray(4, 4.5, 5.54, 3.6, 0.24);
    fullSolarGroup.visible = false;
    scene.add(fullSolarGroup);

    const buildMoonlinkDish = (x: number, y: number, z: number) => {
      const grp = new THREE.Group();
      grp.position.set(x, y, z);
      const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 0.75, 8), flatMat('#475569', 0.4, 0.7));
      mast.position.y = 0.38;
      const dish = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.08, 0.7), flatMat('#f8fafc', 0.2, 0.25));
      dish.position.set(0, 0.82, 0);
      dish.rotation.set(0.36, 0, -0.25);
      const led = new THREE.Mesh(
        new THREE.BoxGeometry(0.12, 0.06, 0.12),
        new THREE.MeshStandardMaterial({ color: '#38bdf8', emissive: '#38bdf8', emissiveIntensity: 1.5 })
      );
      led.position.set(0, 0.88, 0);
      grp.add(mast, dish, led);
      grp.visible = false;
      scene.add(grp);
      return grp;
    };
    const starterMoonlinkDishGroup = buildMoonlinkDish(-8.4, 5.15, 5.0);
    const tier2MoonlinkDishGroup = buildMoonlinkDish(-6.5, 4.78, -6.0);
    const fullMoonlinkDishGroup = buildMoonlinkDish(-6.3, 4.86, -3.5);

    const moonlinkDishGroup = new THREE.Group();
    moonlinkDishGroup.position.set(-10.1, 0.04, 5.45);
    const mlBase = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.34, 0.14, 12), flatMat('#334155', 0.5, 0.6));
    mlBase.position.y = 0.07;
    const mlMast = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 1.15, 8), flatMat('#475569', 0.4, 0.7));
    mlMast.position.y = 0.68;
    const mlDish = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.07, 0.56), flatMat('#f8fafc', 0.2, 0.25));
    mlDish.position.set(0, 1.32, 0);
    mlDish.rotation.set(0.38, 0, -0.2);
    const mlLed = new THREE.Mesh(
      new THREE.BoxGeometry(0.1, 0.05, 0.1),
      new THREE.MeshStandardMaterial({ color: '#38bdf8', emissive: '#38bdf8', emissiveIntensity: 1.6 })
    );
    mlLed.position.set(0, 1.37, 0);
    const mlHit = new THREE.Mesh(
      new THREE.BoxGeometry(0.95, 1.6, 0.8),
      new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
    );
    mlHit.position.y = 0.8;
    moonlinkDishGroup.add(mlBase, mlMast, mlDish, mlLed, mlHit);
    moonlinkDishGroup.visible = false;
    roomGroups.bedroom_minor.add(moonlinkDishGroup);

    const fiberRouterGroup = new THREE.Group();
    fiberRouterGroup.position.set(-10.45, 1.35, 6.9);
    const routerBox = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.24, 0.44), flatMat('#0f172a', 0.35, 0.4));
    const routerLed = new THREE.Mesh(
      new THREE.BoxGeometry(0.04, 0.06, 0.22),
      new THREE.MeshStandardMaterial({ color: '#22c55e', emissive: '#22c55e', emissiveIntensity: 1.8 })
    );
    routerLed.position.set(0.11, 0.02, 0);
    const ant1 = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.28, 6), flatMat('#334155'));
    ant1.position.set(0, 0.24, -0.12);
    const ant2 = ant1.clone();
    ant2.position.set(0, 0.24, 0.12);
    const routerHit = new THREE.Mesh(
      new THREE.BoxGeometry(0.5, 0.6, 0.6),
      new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
    );
    fiberRouterGroup.add(routerBox, routerLed, ant1, ant2, routerHit);
    fiberRouterGroup.visible = false;
    roomGroups.bedroom_minor.add(fiberRouterGroup);

    // Physical Outside Petrol Generator (outside West wall on grass pad, visible in all tiers!)
    const extGenGroup = new THREE.Group();
    extGenGroup.position.set(-12.9, 0, 5.8);
    const genPad = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.14, 1.4), flatMat('#64748b', 0.9, 0));
    genPad.position.y = -0.08;
    const genFrame = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.85, 0.92), flatMat('#18181b', 0.45, 0.65));
    genFrame.position.y = 0.43;
    const genEngine = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.48, 0.56), flatMat('#475569', 0.35, 0.75));
    genEngine.position.set(-0.15, 0.34, 0);
    const genTank = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.24, 0.74), flatMat('#2563eb', 0.4, 0.3));
    genTank.position.set(0, 0.78, 0);
    const genSilentCover = new THREE.Mesh(new THREE.BoxGeometry(1.48, 1.02, 1.0), flatMat('#eab308', 0.32, 0.35));
    genSilentCover.position.set(0, 0.52, 0);
    genSilentCover.visible = false;
    const genExhaust = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.36, 8), flatMat('#0f172a', 0.4, 0.8));
    genExhaust.rotation.z = Math.PI / 2;
    genExhaust.position.set(-0.76, 0.62, 0.2);
    const extGenLedMat = new THREE.MeshStandardMaterial({
      color: '#22c55e',
      emissive: '#ef4444',
      emissiveIntensity: 0.6,
    });
    const genLed = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 0.08), extGenLedMat);
    genLed.position.set(0.45, 0.55, 0.49);
    extGenGroup.add(genPad, genFrame, genEngine, genTank, genSilentCover, genExhaust, genLed);
    extGenGroup.visible = false;
    scene.add(extGenGroup);

    // Wall-Mounted MPPT Charge Controller + 1–6 Battery Bank inside bedroom_minor (visible in ALL tiers!)
    const mpptGroup = new THREE.Group();
    mpptGroup.position.set(-10.72, 0, 3.65);
    const mpptPost = new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.25, 0.16), flatMat('#334155', 0.4, 0.7));
    mpptPost.position.set(-0.08, 1.12, 0);
    const mpptBody = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.68, 0.52), flatMat('#0284c7', 0.35, 0.35));
    mpptBody.position.set(0.06, 1.65, 0);
    const mpptScreenMat = new THREE.MeshStandardMaterial({
      color: '#0f172a',
      emissive: '#22c55e',
      emissiveIntensity: 1.5,
    });
    const mpptScreen = new THREE.Mesh(
      new THREE.BoxGeometry(0.04, 0.2, 0.32),
      mpptScreenMat
    );
    mpptScreen.position.set(0.16, 1.72, 0);
    const mpptConduit = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.35, 8), flatMat('#0f172a', 0.5, 0.6));
    mpptConduit.position.set(0.04, 2.55, 0.12);
    const mpptHitBox = new THREE.Mesh(
      new THREE.BoxGeometry(0.6, 2.35, 0.9),
      new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
    );
    mpptHitBox.position.set(0.1, 1.2, 0);
    mpptGroup.add(mpptPost, mpptBody, mpptScreen, mpptConduit, mpptHitBox);
    mpptGroup.visible = false;
    roomGroups.bedroom_minor.add(mpptGroup);

    const extGenHitBox = new THREE.Mesh(
      new THREE.BoxGeometry(2.1, 1.5, 1.7),
      new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
    );
    extGenHitBox.position.set(0, 0.65, 0);
    extGenGroup.add(extGenHitBox);

    // Battery Rack + 6 Individual Selectable Battery Units (Tubular Lead-Acid vs LiFePO4 Lithium)
    const batteryRackGroup = new THREE.Group();
    batteryRackGroup.position.set(-10.45, 0.04, 4.75);
    const rackShelfBottom = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.06, 1.38), flatMat('#1e293b', 0.5, 0.6));
    rackShelfBottom.position.y = 0.08;
    const rackShelfMid = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.05, 1.38), flatMat('#1e293b', 0.5, 0.6));
    rackShelfMid.position.y = 0.64;
    batteryRackGroup.add(rackShelfBottom, rackShelfMid);

    const batterySlots: Array<{
      slotGroup: THREE.Group;
      leadAcidMesh: THREE.Group;
      lithiumMesh: THREE.Group;
    }> = [];
    for (let i = 0; i < MAX_SOLAR_BATTERIES; i++) {
      const slotGroup = new THREE.Group();
      const shelfRow = i < 3 ? 0 : 1;
      const col = i % 3;
      slotGroup.position.set(0, shelfRow === 0 ? 0.11 : 0.67, -0.44 + col * 0.44);

      // Cheap Tubular Lead-Acid Battery (Blue/White)
      const leadAcidMesh = new THREE.Group();
      const laBox = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.42, 0.34), flatMat('#1d4ed8', 0.5, 0.15));
      laBox.position.y = 0.21;
      const laTop = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.06, 0.36), flatMat('#e2e8f0', 0.4, 0.1));
      laTop.position.y = 0.44;
      const laTerm = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.06, 0.08), flatMat('#dc2626', 0.4, 0.6));
      laTerm.position.set(0.14, 0.48, 0.1);
      leadAcidMesh.add(laBox, laTop, laTerm);

      // LiFePO4 Lithium Rack Module (White/Emerald with LED)
      const lithiumMesh = new THREE.Group();
      const liBox = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.36, 0.36), flatMat('#f8fafc', 0.25, 0.25));
      liBox.position.y = 0.18;
      const liStripe = new THREE.Mesh(
        new THREE.BoxGeometry(0.03, 0.14, 0.28),
        new THREE.MeshStandardMaterial({ color: '#10b981', emissive: '#10b981', emissiveIntensity: 1.6 })
      );
      liStripe.position.set(0.24, 0.2, 0);
      lithiumMesh.add(liBox, liStripe);

      slotGroup.add(leadAcidMesh, lithiumMesh);
      slotGroup.visible = false;
      batteryRackGroup.add(slotGroup);
      batterySlots.push({ slotGroup, leadAcidMesh, lithiumMesh });
    }
    batteryRackGroup.visible = false;
    roomGroups.bedroom_minor.add(batteryRackGroup);

    powerEquipmentRef.current = {
      starterRoofGroup,
      fullRoofGroup,
      starterSolarGroup,
      tier2SolarGroup,
      fullSolarGroup,
      starterMoonlinkDishGroup,
      tier2MoonlinkDishGroup,
      fullMoonlinkDishGroup,
      moonlinkDishGroup,
      fiberRouterGroup,
      extGenGroup,
      extGenTankMesh: genTank,
      extGenSilentCover: genSilentCover,
      extGenLedMat,
      mpptGroup,
      mpptScreenMat,
      solarCellMat,
      batteryRackGroup,
      batterySlots,
    };

    const interactiveFurniture: THREE.Object3D[] = [];
    const movableFurnitureList: THREE.Object3D[] = [];
    movableItemsRef.current = {};
    const registerMovable = (
      obj: THREE.Object3D,
      key: string,
      label: string,
      roomId: RoomId
    ) => {
      obj.userData.furnitureKey = key;
      obj.userData.furnitureLabel = label;
      obj.traverse((child) => {
        child.userData.furnitureKey = key;
        child.userData.furnitureLabel = label;
      });
      movableFurnitureList.push(obj);
      movableItemsRef.current[key] = {
        obj,
        label,
        defaultX: obj.position.x,
        defaultY: obj.position.y,
        defaultZ: obj.position.z,
        defaultRotY: obj.rotation.y,
        defaultRoomId: roomId,
      };
    };
    const tagInteractive = (obj: THREE.Object3D, action: HomeInteractAction, seatMeta?: HomeSeatMeta) => {
      obj.userData.interactAction = action;
      if (seatMeta) obj.userData.seatMeta = seatMeta;
      obj.traverse((child) => {
        child.userData.interactAction = action;
        if (seatMeta) child.userData.seatMeta = seatMeta;
      });
      interactiveFurniture.push(obj);
    };
    tagInteractive(frontDoorLeaf, 'EXIT_DOOR');
    tagInteractive(entranceExitDoor, 'EXIT_DOOR');
    tagInteractive(extGenGroup, 'GENERATOR');
    tagInteractive(mpptGroup, 'SOLAR');
    tagInteractive(batteryRackGroup, 'SOLAR');
    tagInteractive(starterSolarGroup, 'SOLAR');
    tagInteractive(tier2SolarGroup, 'SOLAR');
    tagInteractive(fullSolarGroup, 'SOLAR');
    registerMovable(mpptGroup, 'solar_mppt', 'Solar MPPT Inverter', 'bedroom_minor');
    registerMovable(batteryRackGroup, 'solar_battery_rack', 'Solar Battery Bank', 'bedroom_minor');
    registerMovable(fiberRouterGroup, 'fiber_router', 'Home Broadband Router', 'bedroom_minor');
    registerMovable(moonlinkDishGroup, 'moonlink_dish', 'Moonlink Satellite Dish', 'bedroom_minor');

    // 8. WALL-MOUNTED POINT LIGHT FIXTURES + LIGHT SWITCHES + SPLIT AC INDOOR UNITS
    const sceneGlobes: Array<{
      ptLight: THREE.PointLight;
      baseIntensity: number;
      bulbMat: THREE.MeshStandardMaterial;
      baseEmissive: number;
    }> = [];
    const poweredScreens: Array<{
      mat: THREE.MeshStandardMaterial;
      baseEmissive: number;
      kind?: 'TV' | 'LAMP' | 'ELECTRONICS';
    }> = [];
    const acLedMats: THREE.MeshStandardMaterial[] = [];

    const addWallGlobeLight = (
      x: number,
      z: number,
      armDirX: number,
      armDirZ: number,
      roomId: RoomId,
      color = '#ffedd5',
      intensity = 6.5,
      distance = 11
    ) => {
      const fixtureGroup = new THREE.Group();
      fixtureGroup.position.set(x, 2.35, z);

      const plate = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.24, 0.18), flatMat('#1e293b'));
      fixtureGroup.add(plate);

      const arm = new THREE.Mesh(
        new THREE.CylinderGeometry(0.035, 0.035, 0.38, 8),
        flatMat('#0f172a', 0.4, 0.6)
      );
      arm.rotation.z = armDirX !== 0 ? Math.PI / 2 : 0;
      arm.rotation.x = armDirZ !== 0 ? Math.PI / 2 : 0;
      arm.position.set(armDirX * 0.2, 0.05, armDirZ * 0.2);
      fixtureGroup.add(arm);

      const bulbMat = new THREE.MeshStandardMaterial({
        color: '#fffbeb',
        emissive: color,
        emissiveIntensity: 2.2,
        roughness: 0.2,
        flatShading: false,
      });
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 12), bulbMat);
      bulb.position.set(armDirX * 0.38, 0.05, armDirZ * 0.38);
      fixtureGroup.add(bulb);

      const ptLight = new THREE.PointLight(color, intensity, distance, 1.5);
      ptLight.position.set(armDirX * 0.45, -0.05, armDirZ * 0.45);
      fixtureGroup.add(ptLight);

      const globeHit = new THREE.Mesh(
        new THREE.BoxGeometry(0.55, 0.55, 0.55),
        new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
      );
      globeHit.position.set(armDirX * 0.28, 0.05, armDirZ * 0.28);
      fixtureGroup.add(globeHit);

      sceneGlobes.push({ ptLight, baseIntensity: intensity, bulbMat, baseEmissive: 2.2 });
      tagInteractive(fixtureGroup, 'LIGHTS');
      roomGroups[roomId].add(fixtureGroup);
    };

    const addWallLightSwitch = (x: number, z: number, rotY: number, roomId: RoomId) => {
      const swGroup = new THREE.Group();
      swGroup.position.set(x, 1.32, z);
      swGroup.rotation.y = rotY;
      const plate = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.34, 0.06), flatMat('#f8fafc', 0.35, 0.1));
      const rocker = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.15, 0.08), flatMat('#e2e8f0', 0.4, 0.1));
      rocker.position.set(0, 0, 0.02);
      const swHit = new THREE.Mesh(
        new THREE.BoxGeometry(0.55, 0.65, 0.45),
        new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
      );
      swGroup.add(plate, rocker, swHit);
      tagInteractive(swGroup, 'LIGHTS');
      roomGroups[roomId].add(swGroup);
    };

    const addWallSplitAc = (x: number, y: number, z: number, rotY: number, roomId: RoomId) => {
      const acGroup = new THREE.Group();
      acGroup.position.set(x, y, z);
      acGroup.rotation.y = rotY;
      const body = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.44, 0.34), flatMat('#f8fafc', 0.25, 0.15));
      const vent = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.09, 0.36), flatMat('#1e293b', 0.6, 0.2));
      vent.position.set(0, -0.14, 0.01);
      const ledMat = new THREE.MeshStandardMaterial({
        color: '#0f172a',
        emissive: '#38bdf8',
        emissiveIntensity: 2.0,
      });
      acLedMats.push(ledMat);
      const led = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.055, 0.04), ledMat);
      led.position.set(0.52, 0.06, 0.17);
      const acHit = new THREE.Mesh(
        new THREE.BoxGeometry(1.95, 0.78, 0.65),
        new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
      );
      acGroup.add(body, vent, led, acHit);
      tagInteractive(acGroup, 'AC');
      roomGroups[roomId].add(acGroup);
      return acGroup;
    };

    addWallGlobeLight(4.5, -9.3, 0, 1, 'main_living_recreation_room', '#fff0d4', 11.5, 16);
    addWallGlobeLight(10.8, -3.5, -1, 0, 'main_living_recreation_room', '#fff7ed', 9.5, 14);
    addWallGlobeLight(-6.5, -9.3, 0, 1, 'kitchen_dining_area', '#fff0d4', 9.5, 13);
    addWallGlobeLight(-10.8, 6.0, 1, 0, 'bedroom_minor', '#fff0d4', 11.0, 14);
    addWallGlobeLight(-10.8, 0.0, 1, 0, 'bathroom_minor', '#e0f2fe', 7.5, 10);
    addWallGlobeLight(-4.0, 2.35, 0, -1, 'entrance_area', '#fff7ed', 7.5, 10);
    addWallGlobeLight(1.5, 9.3, 0, -1, 'bedroom_major_studio', '#f3e8ff', 10.0, 14);
    addWallGlobeLight(10.8, 5.5, -1, 0, 'bathroom_major', '#e0f2fe', 8.5, 11);

    // Physical wall light switches near room doorways
    addWallLightSwitch(-4.2, 3.05, -Math.PI / 2, 'bedroom_minor');
    addWallLightSwitch(-1.82, -1.9, Math.PI / 2, 'main_living_recreation_room');
    addWallLightSwitch(-0.3, 1.68, 0, 'bedroom_major_studio');

    // 9. ROOM 1: ENTRANCE AREA (Simplified welcome mat + clean wall hooks)
    {
      const matMesh = new THREE.Mesh(
        new THREE.BoxGeometry(1.1, 0.04, 1.6),
        flatMat('#78350f')
      );
      matMesh.position.set(-5.2, 0.06, 0);
      roomGroups.entrance_area.add(matMesh);

      const rack = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.14, 0.08), flatMat('#451a03'));
      rack.position.set(-3.8, 1.65, 2.34);
      roomGroups.entrance_area.add(rack);
      [-4.2, -3.8, -3.4].forEach((hx) => {
        const hook = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.18, 0.12), flatMat('#94a3b8'));
        hook.position.set(hx, 1.6, 2.28);
        roomGroups.entrance_area.add(hook);
      });
    }

    // 10. ROOM 2: MAIN LIVING & RECREATION ROOM
    {
      // (a) Full-sized Pool Table with green felt, cues, and balls
      const poolGroup = new THREE.Group();
      poolGroup.position.set(2.2, 0, -5.6);

      // Wooden Cabinet Body
      const body = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.38, 2.1), flatMat('#5c3a21'));
      body.position.y = 0.68;
      body.castShadow = true;
      poolGroup.add(body);

      // 4 sturdy low-poly legs
      [
        [-1.6, -0.8],
        [1.6, -0.8],
        [-1.6, 0.8],
        [1.6, 0.8],
      ].forEach(([lx, lz]) => {
        const leg = new THREE.Mesh(
          new THREE.CylinderGeometry(0.14, 0.1, 0.55, 6),
          flatMat('#3b2313')
        );
        leg.position.set(lx, 0.28, lz);
        leg.castShadow = true;
        poolGroup.add(leg);
      });

      // Green Felt Playing Surface
      const felt = new THREE.Mesh(new THREE.BoxGeometry(3.5, 0.06, 1.8), flatMat('#15803d', 0.9));
      felt.position.y = 0.89;
      poolGroup.add(felt);

      // Wooden Cushions / Rails
      const railH = new THREE.Mesh(new THREE.BoxGeometry(3.84, 0.12, 0.16), flatMat('#451a03'));
      const railNorth = railH.clone();
      railNorth.position.set(0, 0.93, -0.98);
      const railSouth = railH.clone();
      railSouth.position.set(0, 0.93, 0.98);
      const railV = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.12, 1.84), flatMat('#451a03'));
      const railWest = railV.clone();
      railWest.position.set(-1.84, 0.93, 0);
      const railEast = railV.clone();
      railEast.position.set(1.84, 0.93, 0);
      poolGroup.add(railNorth, railSouth, railWest, railEast);

      // 6 Corner/Side Pockets
      [
        [-1.72, -0.88],
        [0, -0.9],
        [1.72, -0.88],
        [-1.72, 0.88],
        [0, 0.9],
        [1.72, 0.88],
      ].forEach(([px, pz]) => {
        const pocket = new THREE.Mesh(
          new THREE.CylinderGeometry(0.11, 0.11, 0.14, 8),
          flatMat('#09090b')
        );
        pocket.position.set(px, 0.94, pz);
        poolGroup.add(pocket);
      });

      // Billiard Balls (Cue ball + colorful rack)
      const ballColors = ['#f8fafc', '#facc15', '#ef4444', '#3b82f6', '#a855f7', '#f97316', '#10b981', '#18181b'];
      const ballPositions = [
        [-0.9, 0.05],
        [0.55, 0],
        [0.7, -0.09],
        [0.7, 0.09],
        [0.85, -0.17],
        [0.85, 0],
        [0.85, 0.17],
        [0.1, -0.35],
      ];
      ballPositions.forEach(([bx, bz], i) => {
        const ball = new THREE.Mesh(
          new THREE.SphereGeometry(0.065, 14, 10),
          flatMat(ballColors[i % ballColors.length], 0.22, 0.15)
        );
        ball.position.set(bx, 0.98, bz);
        poolGroup.add(ball);
      });

      // 2 Pool Cues resting on table
      const cueGeo = new THREE.CylinderGeometry(0.015, 0.028, 2.1, 6);
      const cue1 = new THREE.Mesh(cueGeo, flatMat('#d97706'));
      cue1.rotation.z = Math.PI / 2;
      cue1.rotation.y = 0.18;
      cue1.position.set(-0.3, 0.99, 0.45);
      const cue2 = new THREE.Mesh(cueGeo, flatMat('#b45309'));
      cue2.rotation.z = Math.PI / 2;
      cue2.rotation.y = -0.12;
      cue2.position.set(-0.2, 0.99, -0.52);
      poolGroup.add(cue1, cue2);

      roomGroups.main_living_recreation_room.add(poolGroup);
      registerMovable(poolGroup, 'living_pool_table', 'Pool Table', 'main_living_recreation_room');

      // (b) Concentric Patterned Round Rug (Green & Brown) — sits cleanly at y = 0.055 above floor top 0.04
      const rugMesh = new THREE.Mesh(
        new THREE.CylinderGeometry(2.35, 2.35, 0.025, 32),
        new THREE.MeshStandardMaterial({ map: rugTex, roughness: 0.95 })
      );
      rugMesh.position.set(7.2, 0.055, -3.6);
      rugMesh.receiveShadow = true;
      roomGroups.main_living_recreation_room.add(rugMesh);
      registerMovable(rugMesh, 'living_rug', 'Concentric Living Rug', 'main_living_recreation_room');

      // (c) Large Black Multi-Seater Sofa (L-Shaped Modern Low-Poly)
      const sofaGroup = new THREE.Group();
      sofaGroup.position.set(6.8, 0.04, -1.1);
      const sofaMat = flatMat('#18181b', 0.85, 0.05);
      const cushionMat = flatMat('#27272a', 0.8, 0.05);

      const baseMain = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.38, 1.25), sofaMat);
      baseMain.position.set(0, 0.22, 0);
      baseMain.castShadow = true;
      sofaGroup.add(baseMain);

      const backMain = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.65, 0.28), sofaMat);
      backMain.position.set(0, 0.62, 0.48);
      backMain.castShadow = true;
      sofaGroup.add(backMain);

      const chaise = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.38, 1.3), sofaMat);
      chaise.position.set(-1.27, 0.22, -1.15);
      chaise.castShadow = true;
      sofaGroup.add(chaise);

      [-1.2, 0, 1.2].forEach((cx) => {
        const cush = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.14, 0.95), cushionMat);
        cush.position.set(cx, 0.45, -0.05);
        sofaGroup.add(cush);
      });
      tagInteractive(sofaGroup, 'SIT_CHAIR', {
        label: 'Living Room Sofa',
        pose: 'SIT_RELAX',
        seatY: 0.54,
        localX: 0,
        localZ: -0.08,
        localYaw: Math.PI,
        anchorObj: sofaGroup,
      });
      roomGroups.main_living_recreation_room.add(sofaGroup);
      registerMovable(sofaGroup, 'living_sofa', 'L-Shaped Living Sofa', 'main_living_recreation_room');

      // (d) Large Flat-Screen TV on Modern Wooden Console Unit (against East wall)
      const tvGroup = new THREE.Group();
      tvGroup.position.set(10.25, 0.04, -3.6);

      const consoleUnit = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.55, 3.2), flatMat('#78350f'));
      consoleUnit.position.y = 0.3;
      consoleUnit.castShadow = true;
      tvGroup.add(consoleUnit);

      const tvPanel = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.35, 2.5), flatMat('#09090b', 0.3, 0.4));
      tvPanel.position.set(-0.05, 1.4, 0);
      tvGroup.add(tvPanel);

      const tvScreenMat = new THREE.MeshStandardMaterial({
        color: '#1e293b',
        emissive: '#0ea5e9',
        emissiveIntensity: 0.35,
        roughness: 0.2,
      });
      poweredScreens.push({ mat: tvScreenMat, baseEmissive: 0.35, kind: 'TV' });
      const tvScreen = new THREE.Mesh(
        new THREE.BoxGeometry(0.04, 1.22, 2.36),
        tvScreenMat
      );
      tvScreen.position.set(-0.1, 1.4, 0);
      tvGroup.add(tvScreen);
      tagInteractive(tvGroup, 'TV');
      roomGroups.main_living_recreation_room.add(tvGroup);
      registerMovable(tvGroup, 'living_tv_console', 'Living Room TV Console', 'main_living_recreation_room');

      // (e) Open Wall Shelving with Simplified Props (North Wall)
      const shelfGroup = new THREE.Group();
      shelfGroup.position.set(7.5, 1.5, -9.15);
      [0, 0.55].forEach((sy) => {
        const plank = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.08, 0.35), flatMat('#78350f'));
        plank.position.y = sy;
        shelfGroup.add(plank);
      });
      const propA = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.35, 0.22), flatMat('#10b981'));
      propA.position.set(-0.6, 0.22, 0);
      const propB = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.15, 0.34, 7), flatMat('#f59e0b'));
      propB.position.set(0.4, 0.75, 0);
      shelfGroup.add(propA, propB);
      roomGroups.main_living_recreation_room.add(shelfGroup);
    }

    // 11. ROOM 3: KITCHEN & DINING AREA (Circular dining table with 4 chairs + microwave on stand)
    {
      const diningGroup = new THREE.Group();
      diningGroup.position.set(-5.8, 0, -6.2);

      // Circular Dining Table
      const tableTop = new THREE.Mesh(
        new THREE.CylinderGeometry(1.35, 1.35, 0.1, 20),
        flatMat('#e2e8f0', 0.7)
      );
      tableTop.position.y = 0.82;
      tableTop.castShadow = true;
      diningGroup.add(tableTop);

      const tablePedestal = new THREE.Mesh(
        new THREE.CylinderGeometry(0.16, 0.22, 0.78, 10),
        flatMat('#334155')
      );
      tablePedestal.position.y = 0.4;
      diningGroup.add(tablePedestal);
      tagInteractive(tableTop, 'TABLE_LAPTOP', {
        label: 'Kitchen Dining Table',
        pose: 'SIT_TYPING',
        seatY: 0.52,
        localX: 0,
        localZ: -1.75,
        localYaw: 0,
        anchorObj: diningGroup,
      });

      // 4 Low-Poly Dining Chairs around the table
      [
        [0, -1.75, 0],
        [0, 1.75, Math.PI],
        [-1.75, 0, Math.PI / 2],
        [1.75, 0, -Math.PI / 2],
      ].forEach(([cx, cz, rotY], idx) => {
        const chair = new THREE.Group();
        chair.position.set(cx, 0, cz);
        chair.rotation.y = rotY;
        const seat = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.08, 0.62), flatMat('#475569'));
        seat.position.y = 0.48;
        seat.castShadow = true;
        chair.add(seat);
        const backrest = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.55, 0.08), flatMat('#334155'));
        backrest.position.set(0, 0.78, -0.27);
        chair.add(backrest);
        const chairBase = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.22, 0.46, 6), flatMat('#1e293b'));
        chairBase.position.y = 0.23;
        chair.add(chairBase);
        tagInteractive(chair, 'SIT_CHAIR', {
          label: `Dining Chair #${idx + 1}`,
          pose: 'SIT_RELAX',
          seatY: 0.52,
          localX: 0,
          localZ: 0.02,
          localYaw: 0,
          anchorObj: chair,
        });
        diningGroup.add(chair);
      });
      roomGroups.kitchen_dining_area.add(diningGroup);
      registerMovable(diningGroup, 'kitchen_dining_table', 'Dining Table & Chairs', 'kitchen_dining_area');

      // Microwave on a Separate Stand (North-West Kitchen Corner)
      const mwGroup = new THREE.Group();
      mwGroup.position.set(-9.6, 0.04, -8.4);
      const stand = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.88, 0.85), flatMat('#475569'));
      stand.position.y = 0.44;
      stand.castShadow = true;
      mwGroup.add(stand);

      const microwave = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.46, 0.55), flatMat('#e2e8f0'));
      microwave.position.set(0, 1.12, 0);
      mwGroup.add(microwave);

      const mwWindow = new THREE.Mesh(
        new THREE.BoxGeometry(0.52, 0.3, 0.04),
        new THREE.MeshStandardMaterial({ color: '#0f172a', emissive: '#38bdf8', emissiveIntensity: 0.4 })
      );
      mwWindow.position.set(-0.1, 1.12, 0.27);
      mwGroup.add(mwWindow);
      tagInteractive(mwGroup, 'EAT');
      roomGroups.kitchen_dining_area.add(mwGroup);
      registerMovable(mwGroup, 'kitchen_microwave_stand', 'Kitchen Microwave Stand', 'kitchen_dining_area');

      // Full Kitchen 4-Burner Gas Stove & Counter (North Wall)
      const stoveCounterGroup = new THREE.Group();
      stoveCounterGroup.position.set(-7.5, 0.04, -8.75);
      const counterCab = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.88, 0.78), flatMat('#334155'));
      counterCab.position.y = 0.44;
      counterCab.castShadow = true;
      const stoveTop = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.06, 0.82), flatMat('#cbd5e1', 0.3, 0.5));
      stoveTop.position.y = 0.91;
      const burner1 = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 0.04, 12), flatMat('#09090b'));
      burner1.position.set(-0.35, 0.96, -0.1);
      const burner2 = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 0.04, 12), flatMat('#09090b'));
      burner2.position.set(0.35, 0.96, -0.1);
      const stewPot = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.18, 0.24, 12), flatMat('#94a3b8', 0.25, 0.7));
      stewPot.position.set(-0.35, 1.09, -0.1);
      const potLid = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.21, 0.04, 12), flatMat('#e2e8f0', 0.2, 0.75));
      potLid.position.set(-0.35, 1.22, -0.1);
      stoveCounterGroup.add(counterCab, stoveTop, burner1, burner2, stewPot, potLid);
      tagInteractive(stoveCounterGroup, 'EAT');
      roomGroups.kitchen_dining_area.add(stoveCounterGroup);
      registerMovable(stoveCounterGroup, 'kitchen_gas_stove', 'Gas Stove & Cooking Counter', 'kitchen_dining_area');

      // Full Double-Door Kitchen Fridge
      const fullFridgeGroup = new THREE.Group();
      fullFridgeGroup.position.set(-5.3, 0.04, -8.75);
      const fridgeBody = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.95, 0.82), flatMat('#e2e8f0', 0.25, 0.35));
      fridgeBody.position.y = 0.975;
      fridgeBody.castShadow = true;
      const fridgeSeam = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.04, 0.84), flatMat('#475569'));
      fridgeSeam.position.y = 1.32;
      const fridgeHandleTop = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.42, 0.06), flatMat('#334155'));
      fridgeHandleTop.position.set(-0.34, 1.58, 0.43);
      const fridgeHandleBot = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.56, 0.06), flatMat('#334155'));
      fridgeHandleBot.position.set(-0.34, 0.84, 0.43);
      fullFridgeGroup.add(fridgeBody, fridgeSeam, fridgeHandleTop, fridgeHandleBot);
      tagInteractive(fullFridgeGroup, 'FRIDGE');
      roomGroups.kitchen_dining_area.add(fullFridgeGroup);
      registerMovable(fullFridgeGroup, 'kitchen_full_fridge', 'Double-Door Kitchen Fridge', 'kitchen_dining_area');

      // Kitchen Wooden Pantry Cupboard
      const kitchenCupboardGroup = new THREE.Group();
      kitchenCupboardGroup.position.set(-3.4, 0.04, -8.75);
      const cupBody = new THREE.Mesh(new THREE.BoxGeometry(1.25, 1.85, 0.72), flatMat('#78350f'));
      cupBody.position.y = 0.925;
      cupBody.castShadow = true;
      const cupDivider = new THREE.Mesh(new THREE.BoxGeometry(0.04, 1.75, 0.74), flatMat('#451a03'));
      cupDivider.position.y = 0.925;
      const cupShelfBar = new THREE.Mesh(new THREE.BoxGeometry(1.26, 0.05, 0.74), flatMat('#451a03'));
      cupShelfBar.position.y = 0.98;
      kitchenCupboardGroup.add(cupBody, cupDivider, cupShelfBar);
      tagInteractive(kitchenCupboardGroup, 'CUPBOARD');
      roomGroups.kitchen_dining_area.add(kitchenCupboardGroup);
      registerMovable(kitchenCupboardGroup, 'kitchen_pantry_cupboard', 'Kitchen Pantry Cupboard', 'kitchen_dining_area');
    }

    // 12. ROOM 4: BEDROOM MAJOR STUDIO (Double bed with purple bedding, PC work desk, circular ring light)
    {
      const bedGroup = new THREE.Group();
      bedGroup.position.set(-1.3, 0.04, 6.7);

      const frame = new THREE.Mesh(new THREE.BoxGeometry(2.7, 0.38, 3.2), flatMat('#5c3a21'));
      frame.position.y = 0.22;
      frame.castShadow = true;
      bedGroup.add(frame);

      const headboard = new THREE.Mesh(new THREE.BoxGeometry(2.7, 1.15, 0.22), flatMat('#451a03'));
      headboard.position.set(0, 0.65, 1.5);
      bedGroup.add(headboard);

      const mattress = new THREE.Mesh(new THREE.BoxGeometry(2.48, 0.28, 2.95), flatMat('#9333ea'));
      mattress.position.set(0, 0.52, -0.02);
      bedGroup.add(mattress);

      const blanket = new THREE.Mesh(new THREE.BoxGeometry(2.52, 0.3, 2.05), flatMat('#6b21a8'));
      blanket.position.set(0, 0.54, -0.45);
      bedGroup.add(blanket);

      [-0.62, 0.62].forEach((px) => {
        const pillow = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.16, 0.55), flatMat('#e9d5ff'));
        pillow.position.set(px, 0.72, 1.05);
        bedGroup.add(pillow);
      });
      tagInteractive(bedGroup, 'SLEEP', {
        label: 'Studio Double Bed',
        pose: 'LIE_BED',
        bedTopY: 0.70,
        localX: 0,
        localZ: -0.75,
        localYaw: Math.PI,
        anchorObj: bedGroup,
      });
      roomGroups.bedroom_major_studio.add(bedGroup);
      registerMovable(bedGroup, 'studio_double_bed', 'Studio Double Bed', 'bedroom_major_studio');

      const deskGroup = new THREE.Group();
      deskGroup.position.set(4.1, 0.04, 7.8);

      const deskTop = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.1, 1.1), flatMat('#78350f'));
      deskTop.position.y = 0.82;
      deskTop.castShadow = true;
      deskGroup.add(deskTop);

      const deskLegL = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.8, 1.0), flatMat('#1e293b'));
      deskLegL.position.set(-1.08, 0.4, 0);
      const deskLegR = deskLegL.clone();
      deskLegR.position.set(1.08, 0.4, 0);
      deskGroup.add(deskLegL, deskLegR);

      const monitor = new THREE.Mesh(
        new THREE.BoxGeometry(1.05, 0.62, 0.08),
        new THREE.MeshStandardMaterial({ color: '#0f172a', emissive: '#38bdf8', emissiveIntensity: 0.65 })
      );
      monitor.position.set(-0.15, 1.28, 0.25);
      deskGroup.add(monitor);

      const pcTower = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.58, 0.55), flatMat('#09090b'));
      pcTower.position.set(0.82, 1.16, 0.15);
      deskGroup.add(pcTower);

      const officeChair = new THREE.Group();
      officeChair.position.set(-0.15, 0, -0.85);
      const cSeat = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.1, 0.68), flatMat('#1e293b'));
      cSeat.position.y = 0.5;
      const cBack = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.72, 0.1), flatMat('#1e293b'));
      cBack.position.set(0, 0.88, -0.3);
      const cPost = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.28, 0.48, 6), flatMat('#09090b'));
      cPost.position.y = 0.24;
      officeChair.add(cSeat, cBack, cPost);
      tagInteractive(deskTop, 'TABLE_LAPTOP', {
        label: 'Studio PC Desk',
        pose: 'SIT_TYPING',
        seatY: 0.54,
        localX: -0.15,
        localZ: -0.85,
        localYaw: 0,
        anchorObj: deskGroup,
      });
      tagInteractive(officeChair, 'SIT_CHAIR', {
        label: 'Studio Swivel Chair',
        pose: 'SIT_TYPING',
        seatY: 0.54,
        localX: 0,
        localZ: 0,
        localYaw: 0,
        anchorObj: officeChair,
      });
      deskGroup.add(officeChair);
      roomGroups.bedroom_major_studio.add(deskGroup);
      registerMovable(deskGroup, 'studio_pc_desk', 'Studio PC Desk', 'bedroom_major_studio');

      const ringGroup = new THREE.Group();
      ringGroup.position.set(2.3, 0.04, 5.2);

      for (let i = 0; i < 3; i++) {
        const angle = (i * Math.PI * 2) / 3;
        const leg = new THREE.Mesh(
          new THREE.CylinderGeometry(0.03, 0.03, 0.95, 6),
          flatMat('#09090b')
        );
        leg.position.set(Math.cos(angle) * 0.28, 0.4, Math.sin(angle) * 0.28);
        leg.rotation.z = -Math.cos(angle) * 0.35;
        leg.rotation.x = Math.sin(angle) * 0.35;
        ringGroup.add(leg);
      }

      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.04, 1.45, 8), flatMat('#09090b'));
      stem.position.y = 1.15;
      ringGroup.add(stem);

      const ringMat = new THREE.MeshStandardMaterial({
        color: '#ffffff',
        emissive: '#e0f2fe',
        emissiveIntensity: 3.0,
        roughness: 0.1,
      });
      const ringTorus = new THREE.Mesh(
        new THREE.TorusGeometry(0.42, 0.055, 8, 24),
        ringMat
      );
      ringTorus.position.y = 2.15;
      ringTorus.rotation.y = -0.5;
      ringGroup.add(ringTorus);

      const ringPointLight = new THREE.PointLight('#e0f2fe', 8.0, 10, 1.4);
      ringPointLight.position.set(0, 2.15, 0);
      ringGroup.add(ringPointLight);
      sceneGlobes.push({ ptLight: ringPointLight, baseIntensity: 8.0, bulbMat: ringMat, baseEmissive: 3.0 });
      roomGroups.bedroom_major_studio.add(ringGroup);
      registerMovable(ringGroup, 'studio_ring_light', 'Studio Ring Light', 'bedroom_major_studio');
    }

    // 13. ROOM 5: STARTER SINGLE ROOM (Starts with ONLY a woven floor mat — NO bed until bought!)
    {
      const fMap: Record<string, THREE.Object3D> = {};
      const ownedInit = new Set(furnitureIds);

      // (A) DEFAULT STARTER WOVEN SLEEPING MAT (No bed!)
      const floorMatGroup = new THREE.Group();
      floorMatGroup.position.set(-8.8, 0.04, 7.15);
      const matBase = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.045, 2.35), flatMat('#d6b88d', 0.92));
      matBase.position.y = 0.025;
      matBase.receiveShadow = true;
      floorMatGroup.add(matBase);
      const trimL = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.052, 2.36), flatMat('#b91c1c'));
      trimL.position.set(-0.56, 0.028, 0);
      const trimR = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.052, 2.36), flatMat('#15803d'));
      trimR.position.set(0.56, 0.028, 0);
      floorMatGroup.add(trimL, trimR);
      const matRoll = new THREE.Mesh(
        new THREE.CylinderGeometry(0.12, 0.12, 0.92, 10),
        flatMat('#e2e8f0')
      );
      matRoll.rotation.z = Math.PI / 2;
      matRoll.position.set(0, 0.11, 0.95);
      floorMatGroup.add(matRoll);
      const matHitBox = new THREE.Mesh(
        new THREE.BoxGeometry(1.65, 0.36, 2.65),
        new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
      );
      matHitBox.position.y = 0.18;
      floorMatGroup.add(matHitBox);
      floorMatGroup.visible = !ownedInit.has('mattress_foam') && !ownedInit.has('bed_frame_wooden');
      tagInteractive(floorMatGroup, 'SLEEP', {
        label: 'Woven Sleeping Mat',
        pose: 'LIE_BED',
        bedTopY: 0.09,
        localX: 0,
        localZ: -0.68,
        localYaw: Math.PI,
        anchorObj: floorMatGroup,
      });
      roomGroups.bedroom_minor.add(floorMatGroup);
      fMap.floor_mat = floorMatGroup;

      // (B) VITAFOAM FLOOR MATTRESS (Purchasable upgrade ₦4,500)
      const foamGroup = new THREE.Group();
      foamGroup.position.set(-8.8, 0.04, 7.15);
      const foamPad = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.24, 2.5), flatMat('#2563eb', 0.85));
      foamPad.position.y = 0.12;
      foamPad.castShadow = true;
      foamGroup.add(foamPad);
      const foamPillow = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.13, 0.45), flatMat('#f8fafc'));
      foamPillow.position.set(0, 0.28, 0.95);
      foamGroup.add(foamPillow);
      foamGroup.visible = ownedInit.has('mattress_foam') && !ownedInit.has('bed_frame_wooden');
      tagInteractive(foamGroup, 'SLEEP', {
        label: 'Vitafoam Floor Mattress',
        pose: 'LIE_BED',
        bedTopY: 0.29,
        localX: 0,
        localZ: -0.68,
        localYaw: Math.PI,
        anchorObj: foamGroup,
      });
      roomGroups.bedroom_minor.add(foamGroup);
      fMap.mattress_foam = foamGroup;

      // (C) WOODEN SINGLE BED FRAME + BEDDING (Purchasable upgrade ₦12,000)
      const minorBedGroup = new THREE.Group();
      minorBedGroup.position.set(-8.8, 0.04, 7.2);
      const frame = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.34, 2.8), flatMat('#5c3a21'));
      frame.position.y = 0.18;
      frame.castShadow = true;
      minorBedGroup.add(frame);
      const headboard = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.95, 0.16), flatMat('#451a03'));
      headboard.position.set(0, 0.52, 1.35);
      minorBedGroup.add(headboard);
      const mattress = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.24, 2.65), flatMat('#cbd5e1'));
      mattress.position.y = 0.44;
      minorBedGroup.add(mattress);
      const blanket = new THREE.Mesh(new THREE.BoxGeometry(1.64, 0.26, 1.75), flatMat('#3b82f6'));
      blanket.position.set(0, 0.46, -0.4);
      minorBedGroup.add(blanket);
      const pillow = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.14, 0.5), flatMat('#f8fafc'));
      pillow.position.set(0, 0.6, 0.92);
      minorBedGroup.add(pillow);
      minorBedGroup.visible = ownedInit.has('bed_frame_wooden');
      tagInteractive(minorBedGroup, 'SLEEP', {
        label: 'Wooden Single Bed',
        pose: 'LIE_BED',
        bedTopY: 0.60,
        localX: 0,
        localZ: -0.72,
        localYaw: Math.PI,
        anchorObj: minorBedGroup,
      });
      roomGroups.bedroom_minor.add(minorBedGroup);
      fMap.bed_frame_wooden = minorBedGroup;

      // (D) NIGHTSTAND & WARM LAMP (Purchasable ₦5,500)
      const nsGroup = new THREE.Group();
      nsGroup.position.set(-6.8, 0.04, 8.35);
      const nightstand = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.62, 0.75), flatMat('#78350f'));
      nightstand.position.y = 0.31;
      nightstand.castShadow = true;
      nsGroup.add(nightstand);
      const lampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 0.2, 8), flatMat('#1e293b'));
      lampBase.position.y = 0.71;
      const lampShadeMat = new THREE.MeshStandardMaterial({ color: '#fef3c7', emissive: '#f59e0b', emissiveIntensity: 0.9 });
      poweredScreens.push({ mat: lampShadeMat, baseEmissive: 0.9 });
      const lampShade = new THREE.Mesh(
        new THREE.ConeGeometry(0.24, 0.32, 10, 1, false),
        lampShadeMat
      );
      lampShade.position.y = 0.97;
      nsGroup.add(lampBase, lampShade);
      nsGroup.visible = ownedInit.has('nightstand_lamp');
      roomGroups.bedroom_minor.add(nsGroup);
      fMap.nightstand_lamp = nsGroup;

      // (E) OX STANDING PEDESTAL FAN (Purchasable ₦80,000) + CEILING FAN ROTORS
      const fanGroup = new THREE.Group();
      fanGroup.position.set(-9.55, 0.04, 3.35);
      const fanBase = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 0.08, 12), flatMat('#0f172a'));
      fanBase.position.y = 0.04;
      const fanPole = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 1.35, 8), flatMat('#94a3b8'));
      fanPole.position.y = 0.71;
      const fanCage = new THREE.Mesh(
        new THREE.CylinderGeometry(0.36, 0.36, 0.16, 12),
        flatMat('#cbd5e1', 0.4, 0.4)
      );
      fanCage.rotation.x = Math.PI / 2;
      fanCage.rotation.z = -0.5;
      fanCage.position.y = 1.47;
      const standingBlades = new THREE.Group();
      standingBlades.position.set(0, 1.47, 0);
      standingBlades.rotation.y = -0.5;
      const bladeMat = flatMat('#38bdf8', 0.3, 0.5);
      for (let b = 0; b < 3; b++) {
        const bMesh = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.28, 0.025), bladeMat);
        bMesh.position.set(Math.cos((b * Math.PI * 2) / 3) * 0.14, Math.sin((b * Math.PI * 2) / 3) * 0.14, 0.09);
        bMesh.rotation.z = (b * Math.PI * 2) / 3;
        standingBlades.add(bMesh);
      }
      fanRotorsRef.current = [{ obj: standingBlades, axis: 'z', speed: 14 }];
      const fanHit = new THREE.Mesh(
        new THREE.CylinderGeometry(0.48, 0.48, 1.85, 8),
        new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
      );
      fanHit.position.y = 0.92;
      fanGroup.add(fanBase, fanPole, fanCage, standingBlades, fanHit);
      fanGroup.visible = ownedInit.has('standing_fan');
      tagInteractive(fanGroup, 'FAN');
      roomGroups.bedroom_minor.add(fanGroup);
      fMap.standing_fan = fanGroup;

      // Living room overhead ceiling fan (spins whenever power + Fans ON)
      const livingCeilingFan = new THREE.Group();
      livingCeilingFan.position.set(4.2, 2.86, -3.6);
      const cfRod = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.32, 8), flatMat('#e2e8f0'));
      cfRod.position.y = 0.16;
      const cfHub = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.09, 10), flatMat('#f8fafc'));
      const cfBlades = new THREE.Group();
      for (let b = 0; b < 3; b++) {
        const blade = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.025, 0.16), flatMat('#cbd5e1', 0.35, 0.4));
        const ang = (b * Math.PI * 2) / 3;
        blade.position.set(Math.cos(ang) * 0.52, 0, Math.sin(ang) * 0.52);
        blade.rotation.y = -ang;
        cfBlades.add(blade);
      }
      const cfHit = new THREE.Mesh(
        new THREE.CylinderGeometry(1.1, 1.1, 0.45, 10),
        new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
      );
      livingCeilingFan.add(cfRod, cfHub, cfBlades, cfHit);
      tagInteractive(livingCeilingFan, 'FAN');
      roomGroups.main_living_recreation_room.add(livingCeilingFan);
      fanRotorsRef.current.push({ obj: cfBlades, axis: 'y', speed: 8.5 });

      // (F) COZY RUG & ARMCHAIR (Purchasable ₦9,500)
      const rugChairGroup = new THREE.Group();
      rugChairGroup.position.set(-5.3, 0.04, 3.85);
      const roomRug = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.025, 1.6), flatMat('#991b1b', 0.95));
      roomRug.position.set(-0.3, 0.015, 0.3);
      rugChairGroup.add(roomRug);
      const chairSeat = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.42, 0.95), flatMat('#334155'));
      chairSeat.position.set(0.15, 0.23, 0);
      chairSeat.castShadow = true;
      const chairBack = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.6, 0.2), flatMat('#1e293b'));
      chairBack.position.set(0.15, 0.64, -0.38);
      rugChairGroup.add(chairSeat, chairBack);
      rugChairGroup.visible = ownedInit.has('lounge_rug_chair');
      tagInteractive(chairSeat, 'SIT_CHAIR', {
        label: 'Cozy Lounge Armchair',
        pose: 'SIT_RELAX',
        seatY: 0.48,
        localX: 0.15,
        localZ: 0.04,
        localYaw: 0,
        anchorObj: rugChairGroup,
      });
      tagInteractive(chairBack, 'SIT_CHAIR', {
        label: 'Cozy Lounge Armchair',
        pose: 'SIT_RELAX',
        seatY: 0.48,
        localX: 0.15,
        localZ: 0.04,
        localYaw: 0,
        anchorObj: rugChairGroup,
      });
      roomGroups.bedroom_minor.add(rugChairGroup);
      fMap.lounge_rug_chair = rugChairGroup;

      // (G) TWIN-DOOR WOODEN WARDROBE (Purchasable ₦11,000)
      const wardGroup = new THREE.Group();
      wardGroup.position.set(-5.1, 0.04, 8.75);
      const wardBody = new THREE.Mesh(new THREE.BoxGeometry(1.5, 2.15, 0.72), flatMat('#5c3a21'));
      wardBody.position.y = 1.07;
      wardBody.castShadow = true;
      const wardSplit = new THREE.Mesh(new THREE.BoxGeometry(0.04, 2.0, 0.74), flatMat('#29170a'));
      wardSplit.position.y = 1.07;
      wardGroup.add(wardBody, wardSplit);
      wardGroup.visible = ownedInit.has('wardrobe_cabinet');
      roomGroups.bedroom_minor.add(wardGroup);
      fMap.wardrobe_cabinet = wardGroup;

      // (H) CAMP GAS COOKER & MINI FRIDGE (Purchasable ₦14,500)
      const cookGroup = new THREE.Group();
      cookGroup.position.set(-10.1, 0.04, 8.75);
      const miniFridge = new THREE.Mesh(new THREE.BoxGeometry(0.75, 1.05, 0.72), flatMat('#e2e8f0'));
      miniFridge.position.set(-0.15, 0.52, 0);
      miniFridge.castShadow = true;
      const gasCyl = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.55, 10), flatMat('#0284c7'));
      gasCyl.position.set(0.62, 0.27, 0);
      const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.18, 0.22, 10), flatMat('#94a3b8', 0.3, 0.6));
      pot.position.set(0.62, 0.65, 0);
      cookGroup.add(miniFridge, gasCyl, pot);
      cookGroup.visible = ownedInit.has('mini_fridge_cooker');
      tagInteractive(cookGroup, 'EAT');
      roomGroups.bedroom_minor.add(cookGroup);
      fMap.mini_fridge_cooker = cookGroup;

      // Starter Single-Room Pantry Cupboard & Camp Stove (Always available in Tier 0+ so player can cook & store food)
      const starterPantryGroup = new THREE.Group();
      starterPantryGroup.position.set(-4.5, 0.04, 7.35);
      const pantryCabinet = new THREE.Mesh(new THREE.BoxGeometry(0.72, 1.08, 1.1), flatMat('#78350f'));
      pantryCabinet.position.y = 0.54;
      pantryCabinet.castShadow = true;
      const starterStove = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.08, 0.52), flatMat('#1e293b'));
      starterStove.position.set(0, 1.12, -0.22);
      const starterPot = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.15, 0.2, 10), flatMat('#cbd5e1', 0.3, 0.6));
      starterPot.position.set(0, 1.26, -0.22);
      const starterCooler = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.34, 0.4), flatMat('#38bdf8'));
      starterCooler.position.set(0, 1.25, 0.3);
      starterPantryGroup.add(pantryCabinet, starterStove, starterPot, starterCooler);
      tagInteractive(starterPantryGroup, 'EAT');
      roomGroups.bedroom_minor.add(starterPantryGroup);
      registerMovable(starterPantryGroup, 'starter_stove_cupboard', 'Starter Stove & Cupboard', 'bedroom_minor');

      // (I) 32" LED TV & STAND (Purchasable ₦18,000)
      const roomTvGroup = new THREE.Group();
      roomTvGroup.position.set(-4.55, 0.04, 5.9);
      const standMesh = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.55, 1.5), flatMat('#78350f'));
      standMesh.position.y = 0.27;
      standMesh.castShadow = true;
      const tvBody = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.85, 1.35), flatMat('#09090b'));
      tvBody.position.set(0.05, 1.01, 0);
      const tvGlowMat = new THREE.MeshStandardMaterial({ color: '#0f172a', emissive: '#38bdf8', emissiveIntensity: 0.55 });
      poweredScreens.push({ mat: tvGlowMat, baseEmissive: 0.55, kind: 'TV' });
      const tvGlow = new THREE.Mesh(
        new THREE.BoxGeometry(0.04, 0.76, 1.25),
        tvGlowMat
      );
      tvGlow.position.set(0.0, 1.01, 0);
      roomTvGroup.add(standMesh, tvBody, tvGlow);
      roomTvGroup.visible = ownedInit.has('tv_stand_console');
      tagInteractive(roomTvGroup, 'TV');
      roomGroups.bedroom_minor.add(roomTvGroup);
      fMap.tv_stand_console = roomTvGroup;

      // (J) INVERTER SPLIT AC UNITS (Hidden until player buys 'split_ac'!)
      const hasSplitAcInit = ownedInit.has('split_ac');
      const acMinor = addWallSplitAc(-7.5, 2.38, 9.22, Math.PI, 'bedroom_minor');
      const acLiving = addWallSplitAc(4.2, 2.42, -9.2, 0, 'main_living_recreation_room');
      const acMajor = addWallSplitAc(1.3, 2.42, 9.2, Math.PI, 'bedroom_major_studio');
      acMinor.visible = hasSplitAcInit;
      acLiving.visible = hasSplitAcInit;
      acMajor.visible = hasSplitAcInit;
      fMap.split_ac = acMinor;
      extraAcUnitsRef.current = [acLiving, acMajor];

      // (K) THERMOCOOL DEEP FREEZER (Purchasable ₦160,000)
      const freezerGroup = new THREE.Group();
      freezerGroup.position.set(-10.48, 0.04, 6.35);
      const freezerBody = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.78, 1.05), flatMat('#f8fafc', 0.35, 0.1));
      freezerBody.position.y = 0.39;
      freezerBody.castShadow = true;
      const freezerLid = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.07, 1.07), flatMat('#e2e8f0', 0.3, 0.15));
      freezerLid.position.y = 0.81;
      const freezerHandle = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 0.34), flatMat('#475569'));
      freezerHandle.position.set(0.28, 0.76, 0);
      const freezerLedMat = new THREE.MeshStandardMaterial({
        color: '#0f172a',
        emissive: '#10b981',
        emissiveIntensity: 1.8,
      });
      poweredScreens.push({ mat: freezerLedMat, baseEmissive: 1.8, kind: 'ELECTRONICS' });
      const freezerLed = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.05, 0.1), freezerLedMat);
      freezerLed.position.set(0.29, 0.18, 0.36);
      freezerGroup.add(freezerBody, freezerLid, freezerHandle, freezerLed);
      freezerGroup.visible = ownedInit.has('chest_freezer');
      tagInteractive(freezerGroup, 'FRIDGE');
      roomGroups.bedroom_minor.add(freezerGroup);
      fMap.chest_freezer = freezerGroup;

      // (L) AUTOMATIC WASHING MACHINE (Purchasable ₦145,000)
      const washerGroup = new THREE.Group();
      washerGroup.position.set(-10.48, 0.04, 7.55);
      const washerBody = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.85, 0.6), flatMat('#f8fafc', 0.3, 0.15));
      washerBody.position.y = 0.425;
      washerBody.castShadow = true;
      const washerDoor = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.06, 16), flatMat('#38bdf8', 0.15, 0.6));
      washerDoor.rotation.z = Math.PI / 2;
      washerDoor.position.set(0.3, 0.42, 0);
      const washerLedMat = new THREE.MeshStandardMaterial({
        color: '#0f172a',
        emissive: '#22d3ee',
        emissiveIntensity: 1.6,
      });
      poweredScreens.push({ mat: washerLedMat, baseEmissive: 1.6, kind: 'ELECTRONICS' });
      const washerPanel = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.1, 0.44), washerLedMat);
      washerPanel.position.set(0.3, 0.76, 0);
      washerGroup.add(washerBody, washerDoor, washerPanel);
      washerGroup.visible = ownedInit.has('washing_machine');
      tagInteractive(washerGroup, 'WASH');
      roomGroups.bedroom_minor.add(washerGroup);
      fMap.washing_machine = washerGroup;

      // (M0) STUDY DESK & OFFICE CHAIR SET (Required before Workstation PC or Wire Laptop)
      const deskChairGroup = new THREE.Group();
      deskChairGroup.position.set(-8.25, 0.04, 2.95);
      const pcDeskTop = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.07, 0.66), flatMat('#334155', 0.5, 0.2));
      pcDeskTop.position.y = 0.74;
      pcDeskTop.castShadow = true;
      const pcLegL = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.72, 0.6), flatMat('#0f172a'));
      pcLegL.position.set(-0.6, 0.36, 0);
      const pcLegR = pcLegL.clone();
      pcLegR.position.set(0.6, 0.36, 0);
      const pcChairSeat = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.08, 0.46), flatMat('#1e293b'));
      pcChairSeat.position.set(-0.1, 0.44, 0.6);
      const pcChairBack = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.5, 0.08), flatMat('#0284c7'));
      pcChairBack.position.set(-0.1, 0.72, 0.8);
      deskChairGroup.add(pcDeskTop, pcLegL, pcLegR, pcChairSeat, pcChairBack);
      tagInteractive(pcDeskTop, 'TABLE_LAPTOP', {
        label: 'Study Desk',
        pose: 'SIT_TYPING',
        seatY: 0.48,
        localX: -0.1,
        localZ: 0.6,
        localYaw: Math.PI,
        anchorObj: deskChairGroup,
      });
      tagInteractive(pcChairSeat, 'SIT_CHAIR', {
        label: 'Study Desk Chair',
        pose: 'SIT_TYPING',
        seatY: 0.48,
        localX: -0.1,
        localZ: 0.6,
        localYaw: Math.PI,
        anchorObj: deskChairGroup,
      });
      tagInteractive(pcChairBack, 'SIT_CHAIR', {
        label: 'Study Desk Chair',
        pose: 'SIT_TYPING',
        seatY: 0.48,
        localX: -0.1,
        localZ: 0.6,
        localYaw: Math.PI,
        anchorObj: deskChairGroup,
      });
      deskChairGroup.visible = ownedInit.has('desk_chair_set');
      roomGroups.bedroom_minor.add(deskChairGroup);
      fMap.desk_chair_set = deskChairGroup;

      // (M) WORKSTATION PC & DUAL MONITOR (Rests on top of Study Desk)
      const pcGroup = new THREE.Group();
      pcGroup.position.set(-8.25, 0.04, 2.95);
      const pcScreenMat = new THREE.MeshStandardMaterial({
        color: '#0f172a',
        emissive: '#38bdf8',
        emissiveIntensity: 0.9,
      });
      poweredScreens.push({ mat: pcScreenMat, baseEmissive: 0.9, kind: 'ELECTRONICS' });
      const monL = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.34, 0.04), pcScreenMat);
      monL.position.set(-0.24, 1.0, -0.18);
      monL.rotation.y = 0.15;
      const monR = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.34, 0.04), pcScreenMat);
      monR.position.set(0.24, 1.0, -0.18);
      monR.rotation.y = -0.15;
      const tower = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.42, 0.38), flatMat('#09090b', 0.3, 0.5));
      tower.position.set(0.48, 0.98, 0.08);
      pcGroup.add(monL, monR, tower);
      pcGroup.visible = ownedInit.has('desktop_pc_setup');
      tagInteractive(pcGroup, 'PC');
      roomGroups.bedroom_minor.add(pcGroup);
      fMap.desktop_pc_setup = pcGroup;

      // (M2) 3D WIRE WORKSTATION LAPTOP (Placed neatly on the Study Desk surface y = 0.775)
      const laptopGroup = new THREE.Group();
      laptopGroup.position.set(-8.42, 0.815, 3.06);
      const laptopBase = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.025, 0.25), flatMat('#111827', 0.35, 0.4));
      laptopBase.castShadow = true;
      const laptopKeys = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.008, 0.15), flatMat('#1e293b', 0.6, 0.2));
      laptopKeys.position.set(0, 0.014, -0.02);
      const laptopScreenPivot = new THREE.Group();
      laptopScreenPivot.position.set(0, 0.015, -0.12);
      laptopScreenPivot.rotation.x = -0.32;
      const laptopLid = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.23, 0.018), flatMat('#0f172a', 0.3, 0.45));
      laptopLid.position.set(0, 0.115, 0);
      const laptopScreenMat = new THREE.MeshStandardMaterial({
        color: '#0f172a',
        emissive: '#a855f7',
        emissiveIntensity: 1.15,
      });
      poweredScreens.push({ mat: laptopScreenMat, baseEmissive: 1.15, kind: 'ELECTRONICS' });
      const laptopPanel = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.19, 0.008), laptopScreenMat);
      laptopPanel.position.set(0, 0.115, 0.009);
      laptopScreenPivot.add(laptopLid, laptopPanel);
      laptopGroup.add(laptopBase, laptopKeys, laptopScreenPivot);
      laptopGroup.visible = Boolean(laptopOwnedRef.current);
      tagInteractive(laptopGroup, 'LAPTOP');
      roomGroups.bedroom_minor.add(laptopGroup);
      laptopGroupRef.current = laptopGroup;

      // (N) HOT & COLD WATER DISPENSER (Purchasable ₦68,000)
      const dispGroup = new THREE.Group();
      dispGroup.position.set(-7.15, 0.04, 2.85);
      const dispTower = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.96, 0.36), flatMat('#f8fafc', 0.3, 0.1));
      dispTower.position.y = 0.48;
      dispTower.castShadow = true;
      const dispBottle = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.15, 0.42, 12), flatMat('#0ea5e9', 0.15, 0.1));
      dispBottle.position.y = 1.17;
      const dispTapMat = new THREE.MeshStandardMaterial({
        color: '#0f172a',
        emissive: '#38bdf8',
        emissiveIntensity: 1.4,
      });
      poweredScreens.push({ mat: dispTapMat, baseEmissive: 1.4, kind: 'ELECTRONICS' });
      const dispPanel = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.14, 0.04), dispTapMat);
      dispPanel.position.set(0, 0.72, 0.19);
      dispGroup.add(dispTower, dispBottle, dispPanel);
      dispGroup.visible = ownedInit.has('water_dispenser');
      tagInteractive(dispGroup, 'DRINK');
      roomGroups.bedroom_minor.add(dispGroup);
      fMap.water_dispenser = dispGroup;

      // (O) FULL-LENGTH MIRROR & SHOE RACK (Purchasable ₦38,000)
      const mirrorGroup = new THREE.Group();
      mirrorGroup.position.set(-6.28, 0.04, 2.78);
      const shoeBase = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.24, 0.32), flatMat('#78350f'));
      shoeBase.position.y = 0.12;
      const mirrorFrame = new THREE.Mesh(new THREE.BoxGeometry(0.56, 1.55, 0.06), flatMat('#92400e'));
      mirrorFrame.position.set(0, 1.05, -0.08);
      const mirrorGlass = new THREE.Mesh(new THREE.BoxGeometry(0.46, 1.42, 0.07), flatMat('#cbd5e1', 0.08, 0.92));
      mirrorGlass.position.set(0, 1.05, -0.06);
      mirrorGroup.add(shoeBase, mirrorFrame, mirrorGlass);
      mirrorGroup.visible = ownedInit.has('wall_mirror_dresser');
      roomGroups.bedroom_minor.add(mirrorGroup);
      fMap.wall_mirror_dresser = mirrorGroup;

      // (P) COMPACT BISTRO TABLE & CHAIRS (Purchasable ₦72,000)
      const bistroGroup = new THREE.Group();
      bistroGroup.position.set(-7.95, 0.04, 4.68);
      const bTop = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.52, 0.06, 16), flatMat('#d97706', 0.6));
      bTop.position.y = 0.74;
      bTop.castShadow = true;
      const bPole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.18, 0.72, 10), flatMat('#1e293b'));
      bPole.position.y = 0.36;
      bistroGroup.add(bTop, bPole);
      tagInteractive(bTop, 'TABLE_LAPTOP', {
        label: 'Bistro Table',
        pose: 'SIT_TYPING',
        seatY: 0.49,
        localX: -0.72,
        localZ: 0,
        localYaw: Math.PI / 2,
        anchorObj: bistroGroup,
      });
      [-0.72, 0.72].forEach((sx, sIdx) => {
        const stoolGrp = new THREE.Group();
        stoolGrp.position.set(sx, 0, 0);
        const stoolSeat = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.06, 12), flatMat('#475569'));
        stoolSeat.position.set(0, 0.46, 0);
        const stoolLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.1, 0.44, 8), flatMat('#0f172a'));
        stoolLeg.position.set(0, 0.22, 0);
        stoolGrp.add(stoolSeat, stoolLeg);
        tagInteractive(stoolGrp, 'SIT_CHAIR', {
          label: `Bistro Stool #${sIdx + 1}`,
          pose: 'SIT_RELAX',
          seatY: 0.49,
          localX: 0,
          localZ: 0,
          localYaw: sx < 0 ? Math.PI / 2 : -Math.PI / 2,
          anchorObj: stoolGrp,
        });
        bistroGroup.add(stoolGrp);
      });
      bistroGroup.visible = ownedInit.has('dining_table_set');
      roomGroups.bedroom_minor.add(bistroGroup);
      fMap.dining_table_set = bistroGroup;

      // Starter Side Charging Table + 3D Phone-on-Table Mesh (Player drops phone here to charge)
      const sideTableGroup = new THREE.Group();
      sideTableGroup.position.set(-6.15, 0.04, 8.45);
      const stTop = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.06, 0.56), flatMat('#92400e', 0.55));
      stTop.position.y = 0.58;
      stTop.castShadow = true;
      const stShelf = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.04, 0.46), flatMat('#78350f', 0.65));
      stShelf.position.y = 0.24;
      [
        [-0.26, -0.21],
        [0.26, -0.21],
        [-0.26, 0.21],
        [0.26, 0.21],
      ].forEach(([lx, lz]) => {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.58, 0.06), flatMat('#451a03'));
        leg.position.set(lx, 0.29, lz);
        sideTableGroup.add(leg);
      });
      const socketBox = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.05, 0.1), flatMat('#f8fafc', 0.3));
      socketBox.position.set(-0.2, 0.63, -0.16);
      const stHit = new THREE.Mesh(
        new THREE.BoxGeometry(0.85, 0.9, 0.78),
        new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
      );
      stHit.position.y = 0.42;
      sideTableGroup.add(stTop, stShelf, socketBox, stHit);
      tagInteractive(sideTableGroup, 'PHONE_TABLE');
      roomGroups.bedroom_minor.add(sideTableGroup);
      registerMovable(sideTableGroup, 'starter_side_table', 'Side Charging Table', 'bedroom_minor');

      const phoneOnTableGroup = new THREE.Group();
      phoneOnTableGroup.position.set(-6.15, 0.65, 8.45);
      const phoneBody = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.022, 0.26), flatMat('#09090b', 0.3, 0.4));
      const phoneScreenMat = new THREE.MeshStandardMaterial({
        color: '#0f172a',
        emissive: '#22c55e',
        emissiveIntensity: 1.2,
      });
      const phoneScreen = new THREE.Mesh(new THREE.BoxGeometry(0.115, 0.008, 0.22), phoneScreenMat);
      phoneScreen.position.y = 0.013;
      const phoneCable = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.22, 6), flatMat('#e2e8f0'));
      phoneCable.rotation.x = Math.PI / 2;
      phoneCable.position.set(0, 0.008, -0.22);
      const phonePlugLedMat = new THREE.MeshStandardMaterial({
        color: '#0f172a',
        emissive: '#22c55e',
        emissiveIntensity: 1.6,
      });
      const phonePlugLed = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.025, 0.04), phonePlugLedMat);
      phonePlugLed.position.set(0, 0.018, -0.14);
      const phoneHit = new THREE.Mesh(
        new THREE.BoxGeometry(0.42, 0.35, 0.46),
        new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
      );
      phoneHit.position.y = 0.12;
      phoneOnTableGroup.add(phoneBody, phoneScreen, phoneCable, phonePlugLed, phoneHit);
      phoneOnTableGroup.visible = Boolean(phoneLeftAtHomeRef.current);
      tagInteractive(phoneOnTableGroup, 'PHONE_TABLE');
      roomGroups.bedroom_minor.add(phoneOnTableGroup);
      phoneOnTableGroupRef.current = phoneOnTableGroup;
      phoneScreenMatRef.current = phoneScreenMat;
      phonePlugLedMatRef.current = phonePlugLedMat;

      // (Q) PLUSH 2-SEATER VELVET SOFA (Purchasable ₦85,000)
      const velvetGroup = new THREE.Group();
      velvetGroup.position.set(-6.15, 0.04, 5.95);
      const vBase = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.34, 1.5), flatMat('#065f46', 0.85));
      vBase.position.y = 0.22;
      vBase.castShadow = true;
      const vBack = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.68, 1.5), flatMat('#047857', 0.85));
      vBack.position.set(-0.29, 0.52, 0);
      const vArmL = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.52, 0.16), flatMat('#047857'));
      vArmL.position.set(0, 0.36, -0.68);
      const vArmR = vArmL.clone();
      vArmR.position.set(0, 0.36, 0.68);
      velvetGroup.add(vBase, vBack, vArmL, vArmR);
      velvetGroup.visible = ownedInit.has('velvet_sofa');
      tagInteractive(velvetGroup, 'SIT_CHAIR', {
        label: 'Velvet 2-Seater Sofa',
        pose: 'SIT_RELAX',
        seatY: 0.44,
        localX: 0.08,
        localZ: 0,
        localYaw: Math.PI / 2,
        anchorObj: velvetGroup,
      });
      roomGroups.bedroom_minor.add(velvetGroup);
      fMap.velvet_sofa = velvetGroup;

      // (R) HOME THEATER & SUBWOOFER (Purchasable ₦95,000)
      const soundGroup = new THREE.Group();
      soundGroup.position.set(-4.52, 0.04, 5.9);
      const soundGlowMat = new THREE.MeshStandardMaterial({
        color: '#0f172a',
        emissive: '#06b6d4',
        emissiveIntensity: 1.5,
      });
      poweredScreens.push({ mat: soundGlowMat, baseEmissive: 1.5, kind: 'ELECTRONICS' });
      [-0.95, 0.95].forEach((sz) => {
        const spk = new THREE.Mesh(new THREE.BoxGeometry(0.28, 1.08, 0.28), flatMat('#09090b', 0.4, 0.3));
        spk.position.set(0, 0.54, sz);
        spk.castShadow = true;
        const woof = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.04, 12), soundGlowMat);
        woof.rotation.z = Math.PI / 2;
        woof.position.set(-0.14, 0.62, sz);
        soundGroup.add(spk, woof);
      });
      soundGroup.visible = ownedInit.has('sound_system');
      tagInteractive(soundGroup, 'SOUND');
      roomGroups.bedroom_minor.add(soundGroup);
      fMap.sound_system = soundGroup;

      // (S) NEXT-GEN GAMING CONSOLE (Purchasable ₦240,000)
      const gameGroup = new THREE.Group();
      gameGroup.position.set(-5.18, 0.04, 6.78);
      const gTable = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.36, 0.56), flatMat('#1e293b'));
      gTable.position.y = 0.18;
      const gTower = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.34, 0.24), flatMat('#f8fafc', 0.25, 0.15));
      gTower.position.set(0, 0.53, -0.06);
      const gStripMat = new THREE.MeshStandardMaterial({
        color: '#0f172a',
        emissive: '#3b82f6',
        emissiveIntensity: 1.8,
      });
      poweredScreens.push({ mat: gStripMat, baseEmissive: 1.8, kind: 'TV' });
      const gStrip = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.3, 0.04), gStripMat);
      gStrip.position.set(0, 0.53, -0.06);
      const pad1 = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.04, 0.1), flatMat('#09090b'));
      pad1.position.set(0, 0.38, 0.16);
      gameGroup.add(gTable, gTower, gStrip, pad1);
      gameGroup.visible = ownedInit.has('gaming_console');
      tagInteractive(gameGroup, 'GAME');
      roomGroups.bedroom_minor.add(gameGroup);
      fMap.gaming_console = gameGroup;

      // (T) MICROWAVE & ELECTRIC KETTLE (Purchasable ₦58,000)
      const mwStandGroup = new THREE.Group();
      mwStandGroup.position.set(-4.48, 0.04, 7.55);
      const mwTable = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.68, 0.85), flatMat('#475569'));
      mwTable.position.y = 0.34;
      mwTable.castShadow = true;
      const mwBox = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.28, 0.46), flatMat('#e2e8f0', 0.3, 0.3));
      mwBox.position.set(0, 0.82, -0.14);
      const mwDoorGlow = new THREE.MeshStandardMaterial({
        color: '#0f172a',
        emissive: '#38bdf8',
        emissiveIntensity: 0.7,
      });
      poweredScreens.push({ mat: mwDoorGlow, baseEmissive: 0.7, kind: 'ELECTRONICS' });
      const mwScreen = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.18, 0.26), mwDoorGlow);
      mwScreen.position.set(-0.21, 0.82, -0.14);
      const kettle = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, 0.24, 10), flatMat('#cbd5e1', 0.25, 0.75));
      kettle.position.set(0, 0.8, 0.24);
      mwStandGroup.add(mwTable, mwBox, mwScreen, kettle);
      mwStandGroup.visible = ownedInit.has('microwave_kettle');
      tagInteractive(mwStandGroup, 'QUICK_EAT');
      roomGroups.bedroom_minor.add(mwStandGroup);
      fMap.microwave_kettle = mwStandGroup;

      // (T1) HEPA SMART AIR PURIFIER (Purchasable ₦92,000, uses power)
      const purifierGroup = new THREE.Group();
      purifierGroup.position.set(-9.65, 0.04, 5.45);
      const purBase = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.21, 0.08, 16), flatMat('#1e293b', 0.4, 0.5));
      purBase.position.y = 0.04;
      purBase.castShadow = true;
      const purIntake = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.26, 16), flatMat('#334155', 0.65, 0.25));
      purIntake.position.y = 0.21;
      const purTower = new THREE.Mesh(new THREE.CylinderGeometry(0.165, 0.17, 0.44, 16), flatMat('#f8fafc', 0.25, 0.12));
      purTower.position.y = 0.56;
      purTower.castShadow = true;
      const purRingMat = new THREE.MeshStandardMaterial({
        color: '#0f172a',
        emissive: '#10b981',
        emissiveIntensity: 1.45,
      });
      poweredScreens.push({ mat: purRingMat, baseEmissive: 1.45, kind: 'ELECTRONICS' });
      const purRing = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.155, 0.045, 16), purRingMat);
      purRing.position.y = 0.80;
      const purCap = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 0.03, 14), flatMat('#0f172a', 0.35, 0.4));
      purCap.position.y = 0.835;
      purifierGroup.add(purBase, purIntake, purTower, purRing, purCap);
      purifierGroup.visible = ownedInit.has('air_purifier');
      tagInteractive(purifierGroup, 'AIR_PURIFIER');
      roomGroups.bedroom_minor.add(purifierGroup);
      fMap.air_purifier = purifierGroup;

      // (T2) ESPRESSO & CAPPUCCINO COFFEE BAR (Purchasable ₦115,000, uses power)
      const espressoGroup = new THREE.Group();
      espressoGroup.position.set(-4.52, 0.04, 4.75);
      const espStand = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.72, 0.52), flatMat('#5c3a21', 0.65, 0.1));
      espStand.position.y = 0.36;
      espStand.castShadow = true;
      const espBody = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.34, 0.32), flatMat('#cbd5e1', 0.22, 0.78));
      espBody.position.set(0, 0.89, 0);
      espBody.castShadow = true;
      const espHopper = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.05, 0.12, 10), flatMat('#0f172a', 0.25, 0.2));
      espHopper.position.set(0, 1.12, -0.06);
      const espCup = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.035, 0.07, 10), flatMat('#fef3c7', 0.3, 0.1));
      espCup.position.set(-0.1, 0.77, 0.09);
      const espScreenMat = new THREE.MeshStandardMaterial({
        color: '#0f172a',
        emissive: '#f59e0b',
        emissiveIntensity: 1.4,
      });
      poweredScreens.push({ mat: espScreenMat, baseEmissive: 1.4, kind: 'ELECTRONICS' });
      const espDisplay = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.08, 0.16), espScreenMat);
      espDisplay.position.set(-0.16, 0.99, 0);
      espressoGroup.add(espStand, espBody, espHopper, espCup, espDisplay);
      espressoGroup.visible = ownedInit.has('espresso_coffee_bar');
      tagInteractive(espressoGroup, 'ESPRESSO');
      roomGroups.bedroom_minor.add(espressoGroup);
      fMap.espresso_coffee_bar = espressoGroup;

      // (T3) SMART CCTV & SECURITY MONITOR HUB (Purchasable ₦135,000, uses power)
      const cctvGroup = new THREE.Group();
      cctvGroup.position.set(-7.18, 0.04, 3.72);
      const cctvRack = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.68, 0.36), flatMat('#0f172a', 0.4, 0.45));
      cctvRack.position.y = 0.34;
      cctvRack.castShadow = true;
      const cctvNvr = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.09, 0.26), flatMat('#1e293b', 0.35, 0.55));
      cctvNvr.position.set(0, 0.725, -0.02);
      const cctvAntL = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.16, 6), flatMat('#475569'));
      cctvAntL.position.set(-0.16, 0.83, -0.1);
      const cctvAntR = cctvAntL.clone();
      cctvAntR.position.set(0.16, 0.83, -0.1);
      const cctvScreenMat = new THREE.MeshStandardMaterial({
        color: '#052e16',
        emissive: '#22c55e',
        emissiveIntensity: 1.35,
      });
      poweredScreens.push({ mat: cctvScreenMat, baseEmissive: 1.35, kind: 'ELECTRONICS' });
      const cctvMonL = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.19, 0.03), cctvScreenMat);
      cctvMonL.position.set(-0.13, 0.90, 0.02);
      cctvMonL.rotation.y = 0.12;
      const cctvMonR = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.19, 0.03), cctvScreenMat);
      cctvMonR.position.set(0.13, 0.90, 0.02);
      cctvMonR.rotation.y = -0.12;
      cctvGroup.add(cctvRack, cctvNvr, cctvAntL, cctvAntR, cctvMonL, cctvMonR);
      cctvGroup.visible = ownedInit.has('home_cctv_hub');
      tagInteractive(cctvGroup, 'CCTV_HUB');
      roomGroups.bedroom_minor.add(cctvGroup);
      fMap.home_cctv_hub = cctvGroup;

      // (T4) ZERO-GRAVITY ELECTRIC MASSAGE CHAIR (Purchasable ₦280,000, uses power)
      const massageGroup = new THREE.Group();
      massageGroup.position.set(-7.22, 0.04, 6.65);
      const msgRail = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.12, 0.92), flatMat('#334155', 0.3, 0.65));
      msgRail.position.y = 0.08;
      msgRail.castShadow = true;
      const msgSeat = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.20, 0.62), flatMat('#18181b', 0.72, 0.1));
      msgSeat.position.set(0, 0.25, 0.06);
      const msgBack = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.76, 0.20), flatMat('#27272a', 0.7, 0.12));
      msgBack.position.set(0, 0.62, -0.28);
      msgBack.rotation.x = -0.22;
      const msgPillow = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.14, 0.14), flatMat('#d97706', 0.65, 0.15));
      msgPillow.position.set(0, 0.92, -0.31);
      const msgArmL = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.34, 0.68), flatMat('#09090b', 0.55, 0.2));
      msgArmL.position.set(-0.34, 0.38, 0.02);
      const msgArmR = msgArmL.clone();
      msgArmR.position.set(0.34, 0.38, 0.02);
      const msgPadMat = new THREE.MeshStandardMaterial({
        color: '#0f172a',
        emissive: '#38bdf8',
        emissiveIntensity: 1.45,
      });
      poweredScreens.push({ mat: msgPadMat, baseEmissive: 1.45, kind: 'ELECTRONICS' });
      const msgControl = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.04, 0.14), msgPadMat);
      msgControl.position.set(0.35, 0.56, 0.22);
      massageGroup.add(msgRail, msgSeat, msgBack, msgPillow, msgArmL, msgArmR, msgControl);
      massageGroup.visible = ownedInit.has('smart_massage_chair');
      tagInteractive(massageGroup, 'MASSAGE_CHAIR', {
        label: 'Zero-Gravity Massage Chair',
        pose: 'SIT_RELAX',
        seatY: 0.46,
        localX: 0,
        localZ: 0.08,
        localYaw: 0,
        anchorObj: massageGroup,
      });
      roomGroups.bedroom_minor.add(massageGroup);
      fMap.smart_massage_chair = massageGroup;

      // (T5) DIGITAL AIR FRYER & SMOOTHIE BLENDER (Purchasable ₦78,000, uses power)
      const airFryerGroup = new THREE.Group();
      airFryerGroup.position.set(-10.48, 0.04, 5.15);
      const afStand = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.66, 0.72), flatMat('#475569', 0.55, 0.25));
      afStand.position.y = 0.33;
      afStand.castShadow = true;
      const afBarrel = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.30, 14), flatMat('#18181b', 0.3, 0.4));
      afBarrel.position.set(0, 0.81, -0.15);
      afBarrel.castShadow = true;
      const afScreenMat = new THREE.MeshStandardMaterial({
        color: '#0f172a',
        emissive: '#fb923c',
        emissiveIntensity: 1.4,
      });
      poweredScreens.push({ mat: afScreenMat, baseEmissive: 1.4, kind: 'ELECTRONICS' });
      const afTouch = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.10, 0.14), afScreenMat);
      afTouch.position.set(0.15, 0.87, -0.15);
      const blBase = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 0.14, 12), flatMat('#e2e8f0', 0.25, 0.65));
      blBase.position.set(0, 0.73, 0.18);
      const blJar = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.065, 0.24, 12), flatMat('#10b981', 0.2, 0.1));
      blJar.position.set(0, 0.92, 0.18);
      airFryerGroup.add(afStand, afBarrel, afTouch, blBase, blJar);
      airFryerGroup.visible = ownedInit.has('air_fryer_blender');
      tagInteractive(airFryerGroup, 'AIR_FRYER');
      roomGroups.bedroom_minor.add(airFryerGroup);
      fMap.air_fryer_blender = airFryerGroup;

      // (U) 6 CLICKABLE 3D HOME STORAGE BOXES (50 items each, placed visibly in North-West / Center-West bedroom_minor)
      const crateCoords: Array<[number, number, number]> = [
        [-10.44, 0.04, 3.06],
        [-10.44, 0.04, 3.66],
        [-10.44, 0.49, 3.06],
        [-10.44, 0.49, 3.66],
        [-9.55, 0.04, 4.55],
        [-9.55, 0.49, 4.55],
      ];
      storageBoxGroupsRef.current = [];
      const initBoxes = homeStorageBoxesRef.current || [];
      crateCoords.forEach(([bx, by, bz], idx) => {
        const crateGroup = new THREE.Group();
        crateGroup.position.set(bx, by, bz);

        const crateBody = new THREE.Mesh(
          new THREE.BoxGeometry(0.54, 0.39, 0.48),
          flatMat('#92400e', 0.72, 0.12)
        );
        crateBody.position.y = 0.195;
        crateBody.castShadow = true;
        crateBody.receiveShadow = true;

        const crateLid = new THREE.Mesh(
          new THREE.BoxGeometry(0.56, 0.055, 0.50),
          flatMat('#334155', 0.45, 0.45)
        );
        crateLid.position.y = 0.415;
        crateLid.castShadow = true;

        const crateLatch = new THREE.Mesh(
          new THREE.BoxGeometry(0.11, 0.085, 0.04),
          flatMat('#fbbf24', 0.25, 0.8)
        );
        crateLatch.position.set(0.0, 0.34, 0.25);

        const crateSideLatch = new THREE.Mesh(
          new THREE.BoxGeometry(0.04, 0.085, 0.11),
          flatMat('#fbbf24', 0.25, 0.8)
        );
        crateSideLatch.position.set(0.28, 0.34, 0.0);

        const ledMat = new THREE.MeshStandardMaterial({
          color: '#0f172a',
          emissive: '#38bdf8',
          emissiveIntensity: 1.2,
        });
        const crateLed = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.035, 0.03), ledMat);
        crateLed.position.set(0.16, 0.35, 0.245);

        const crateSideLed = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.035, 0.16), ledMat);
        crateSideLed.position.set(0.275, 0.35, 0.14);

        const crateHit = new THREE.Mesh(
          new THREE.BoxGeometry(0.62, 0.48, 0.56),
          new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
        );
        crateHit.position.y = 0.24;

        crateGroup.add(crateBody, crateLid, crateLatch, crateSideLatch, crateLed, crateSideLed, crateHit);
        const boxData = initBoxes[idx];
        crateGroup.visible = Boolean(boxData);
        if (boxData) {
          const used = getBoxUsedItems(boxData);
          if (used >= HOME_BOX_MAX_ITEMS) ledMat.emissive.set('#ef4444');
          else if (used >= 40) ledMat.emissive.set('#f59e0b');
          else if (used > 0) ledMat.emissive.set('#10b981');
        }
        tagInteractive(crateGroup, 'STORAGE');
        crateGroup.userData.storageBoxIdx = idx;
        crateGroup.traverse((child) => {
          child.userData.storageBoxIdx = idx;
        });
        roomGroups.bedroom_minor.add(crateGroup);
        registerMovable(crateGroup, `storage_box_${idx}`, `Storage Box #${idx + 1}`, 'bedroom_minor');
        storageBoxGroupsRef.current.push({ group: crateGroup, ledMat });
      });

      // Register all purchasable room furniture & electronics as movable & rotatable
      const labelLookup: Record<string, string> = {
        floor_mat: 'Woven Sleeping Mat',
        mattress_foam: 'Vitafoam Mattress',
        bed_frame_wooden: 'Wooden Single Bed',
        nightstand_lamp: 'Nightstand & Lamp',
        standing_fan: 'Standing Pedestal Fan',
        lounge_rug_chair: 'Cozy Rug & Armchair',
        wardrobe_cabinet: 'Twin-Door Wardrobe',
        mini_fridge_cooker: 'Gas Cooker & Mini Fridge',
        tv_stand_console: '32" LED TV & Stand',
        chest_freezer: 'Deep Freezer',
        washing_machine: 'Washing Machine',
        desk_chair_set: 'Study Desk & Chair',
        desktop_pc_setup: 'Workstation PC',
        water_dispenser: 'Water Dispenser',
        wall_mirror_dresser: 'Mirror & Shoe Rack',
        dining_table_set: 'Bistro Table & Stools',
        velvet_sofa: 'Velvet 2-Seater Sofa',
        sound_system: 'Home Theater Audio',
        gaming_console: 'Gaming Console',
        microwave_kettle: 'Microwave & Kettle',
        split_ac: 'Split Inverter AC',
        air_purifier: 'HEPA Smart Air Purifier',
        espresso_coffee_bar: 'Espresso & Cappuccino Bar',
        home_cctv_hub: 'Smart CCTV & Security Hub',
        smart_massage_chair: 'Zero-Gravity Massage Chair',
        air_fryer_blender: 'Air Fryer & Smoothie Blender',
      };
      Object.entries(fMap).forEach(([k, obj]) => {
        registerMovable(obj, k, labelLookup[k] || k, 'bedroom_minor');
      });
      registerMovable(laptopGroup, 'wire_laptop', 'EkoBook Pro Laptop', 'bedroom_minor');
      laptopScreenMatRef.current = laptopScreenMat;
      laptopGroup.visible = Boolean(
        laptopOwnedRef.current &&
          !laptopInBagRef.current &&
          !(unplacedHomeItemsRef.current || []).includes('wire_laptop')
      );
      if (laptopBrokenRef.current) {
        laptopScreenMat.emissive.set('#ef4444');
        laptopScreenMat.emissiveIntensity = 0.55;
      }

      furnitureGroupsRef.current = fMap;

      const importDispGroup = new THREE.Group();
      importDispGroup.name = 'ImportedHomeShowcaseProps';
      roomGroups.bedroom_minor.add(importDispGroup);
      interactiveFurniture.push(importDispGroup);
      importDisplayGroupRef.current = importDispGroup;
    }

    lightingRigRef.current = {
      ambientLight,
      hemiLight,
      dirLight,
      rimLight,
      globes: sceneGlobes,
      poweredScreens,
      acLedMats,
    };
    applyLightingPowerState(
      isPowerOnlineRef.current,
      isSolarPoweredRef.current,
      lightsOnRef.current,
      tvOnRef.current,
      acOnRef.current,
      acSupportedRef.current,
      hasSplitAcRef.current,
      electronicsOnRef.current
    );

    // 14. ROOM 6: BATHROOM MAJOR (White bathtub + standing toilet & sink unit)
    {
      const tubGroup = new THREE.Group();
      tubGroup.position.set(9.7, 0.04, 6.8);
      const tubOuter = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.68, 2.9), flatMat('#f8fafc', 0.4));
      tubOuter.position.y = 0.34;
      tubOuter.castShadow = true;
      tubGroup.add(tubOuter);

      const tubWater = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.1, 2.55), flatMat('#38bdf8', 0.2));
      tubWater.position.y = 0.65;
      tubGroup.add(tubWater);
      roomGroups.bathroom_major.add(tubGroup);
      tubGroup.userData.interactAction = 'BATH';
      tubGroup.traverse((ch) => {
        ch.userData.interactAction = 'BATH';
      });
      interactiveFurniture.push(tubGroup);

      const sinkUnit = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.82, 1.2), flatMat('#e2e8f0'));
      sinkUnit.position.set(7.2, 0.45, 3.2);
      roomGroups.bathroom_major.add(sinkUnit);

      const toilet = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.75, 0.75), flatMat('#f8fafc'));
      toilet.position.set(7.2, 0.41, 8.2);
      roomGroups.bathroom_major.add(toilet);
    }

    // 15. ROOM 7: BATHROOM MINOR (Standing toilet & sink + small trash bin)
    {
      const minorSink = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.8, 0.9), flatMat('#f1f5f9'));
      minorSink.position.set(-10.2, 0.44, -1.3);
      roomGroups.bathroom_minor.add(minorSink);

      const minorToilet = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.72, 0.7), flatMat('#f8fafc'));
      minorToilet.position.set(-10.2, 0.4, 1.3);
      roomGroups.bathroom_minor.add(minorToilet);

      const trashBin = new THREE.Mesh(
        new THREE.CylinderGeometry(0.22, 0.18, 0.45, 10),
        flatMat('#475569')
      );
      trashBin.position.set(-7.2, 0.26, -1.6);
      roomGroups.bathroom_minor.add(trashBin);

      // Starter "Face Me I Slap U" Bath Bucket + Dipping Cup & Starter Potty
      const starterBucket = new THREE.Group();
      const bucketBody = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.19, 0.42, 14), flatMat('#0284c7'));
      bucketBody.position.y = 0.21;
      const bucketWater = new THREE.Mesh(new THREE.CylinderGeometry(0.215, 0.215, 0.04, 14), flatMat('#38bdf8'));
      bucketWater.position.y = 0.34;
      const bathBowl = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.08, 0.11, 10), flatMat('#facc15'));
      bathBowl.position.set(0.28, 0.055, 0.12);
      starterBucket.add(bucketBody, bucketWater, bathBowl);
      starterBucket.position.set(-8.6, 0.04, -1.35);
      starterBucket.userData = { action: 'BATH', label: 'Bath Bucket (Starter)' };
      roomGroups.bathroom_minor.add(starterBucket);

      const starterPotty = new THREE.Group();
      const pottyBase = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.25, 0.24, 12), flatMat('#e2e8f0'));
      pottyBase.position.y = 0.12;
      const pottyRim = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.04, 8, 16), flatMat('#64748b'));
      pottyRim.rotation.x = Math.PI / 2;
      pottyRim.position.y = 0.24;
      starterPotty.add(pottyBase, pottyRim);
      starterPotty.position.set(-8.5, 0.04, 1.35);
      starterPotty.userData = { label: 'Starter Potty' };
      roomGroups.bathroom_minor.add(starterPotty);
    }

    // 16. STYLIZED 3D DRIVER AVATAR IN THE APARTMENT (Synced with Boutique Outfits & Gender)
    const avatarGroup = new THREE.Group();
    const initialOutfit =
      PLAYER_OUTFITS.find((o) => o.id === equippedOutfitIdRef.current) || PLAYER_OUTFITS[0];
    const initialHuman = buildStylizedHuman({
      outfit: initialOutfit,
      gender: playerGenderRef.current,
      withSelectionRing: true,
      selectionRingColor: 0x34d399,
    });
    avatarGroup.add(initialHuman);
    avatarContainerRef.current = avatarGroup;
    humanMeshRef.current = initialHuman;

    avatarGroup.position.set(playerPosRef.current.x, 0.04, playerPosRef.current.z);
    avatarGroup.rotation.y = playerPosRef.current.yaw || 0;
    scene.add(avatarGroup);

    // 18. POINTER INTERACTION: Click furniture (mat/bed/cooker/TV) OR floor to walk, drag to orbit
    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();
    let isDragging = false;
    let downX = 0;
    let downY = 0;
    let movedDist = 0;
    let lastHoverCheck = 0;

    const isHierarchyVisible = (obj: THREE.Object3D | null): boolean => {
      let cur: THREE.Object3D | null = obj;
      let depth = 0;
      while (cur && depth++ < 32) {
        if (!cur.visible) return false;
        cur = cur.parent;
      }
      return true;
    };

    const onPointerDown = (e: PointerEvent) => {
      isDragging = true;
      downX = e.clientX;
      downY = e.clientY;
      movedDist = 0;
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!isDragging) {
        const now = performance.now();
        if (now - lastHoverCheck > 70 && e.target === renderer.domElement) {
          lastHoverCheck = now;
          const rect = renderer.domElement.getBoundingClientRect();
          mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
          mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
          raycaster.setFromCamera(mouse, camera);
          const fHits = raycaster
            .intersectObjects(interactiveFurniture, true)
            .filter((h) => isHierarchyVisible(h.object));
          renderer.domElement.style.cursor = fHits.length > 0 ? 'pointer' : 'grab';
        }
        return;
      }
      const dx = e.clientX - downX;
      const dy = e.clientY - downY;
      movedDist += Math.hypot(dx, dy);
      downX = e.clientX;
      downY = e.clientY;

      orbitRef.current.azimuth -= dx * 0.0065;
      orbitRef.current.polar = Math.max(0.45, Math.min(1.22, orbitRef.current.polar - dy * 0.005));
      updateCameraTransform();
    };

    const onPointerUp = (e: PointerEvent) => {
      if (!isDragging) return;
      isDragging = false;

      // If click (not drag): handle Arrange Mode selection/move OR interactive furniture/walk
      if (movedDist < 8) {
        const rect = renderer.domElement.getBoundingClientRect();
        mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        raycaster.setFromCamera(mouse, camera);

        if (isArrangeModeRef.current) {
          const movableHits = raycaster
            .intersectObjects(movableFurnitureList, true)
            .filter((h) => isHierarchyVisible(h.object));
          if (movableHits.length > 0) {
            const hitKey = movableHits[0].object.userData?.furnitureKey as string | undefined;
            const hitLabel = movableHits[0].object.userData?.furnitureLabel as string | undefined;
            if (hitKey) {
              setSelectedFurnitureKey(hitKey);
              soundEngine.playCoin();
              setStatusToast(`🪑 Selected ${hitLabel || hitKey} — tap any unlocked room floor to move it or tap Rotate!`);
              return;
            }
          }

          const floorHits = raycaster
            .intersectObjects(floorMeshes, false)
            .filter((h) => isHierarchyVisible(h.object));
          if (floorHits.length > 0) {
            const hit = floorHits[0];
            const roomId = hit.object.userData.roomId as RoomId;
            const roomDef = APARTMENT_ROOMS.find((r) => r.id === roomId);
            const activeKey = selectedFurnitureKeyRef.current;
            if (roomDef && activeKey && (showAllRoomsRef.current || roomDef.tierRequired <= unlockedTierRef.current)) {
              const clampedX = Math.max(roomDef.bounds.minX + 0.55, Math.min(roomDef.bounds.maxX - 0.55, hit.point.x));
              const clampedZ = Math.max(roomDef.bounds.minZ + 0.55, Math.min(roomDef.bounds.maxZ - 0.55, hit.point.z));
              const existing = furnitureLayoutRef.current[activeKey];
              const meta = movableItemsRef.current[activeKey];
              onArrangeUpdateRef.current?.(activeKey, {
                x: Number(clampedX.toFixed(2)),
                z: Number(clampedZ.toFixed(2)),
                rotY: existing ? existing.rotY : (meta?.defaultRotY ?? 0),
                roomId,
              });
              setActiveRoom(roomId);
              soundEngine.playCoin();
              setStatusToast(`✅ Moved ${meta?.label || activeKey} into ${roomDef.shortName}!`);
              return;
            } else if (roomDef && !activeKey) {
              setStatusToast('👆 Tap any furniture or electronic item first, then tap a floor spot to place it.');
              return;
            }
          }
          return;
        }

        const furnitureHits = raycaster
          .intersectObjects(interactiveFurniture, true)
          .filter((h) => isHierarchyVisible(h.object));
        if (furnitureHits.length > 0) {
          const hitObj = furnitureHits[0].object;
          const action = hitObj.userData?.interactAction as HomeInteractAction | undefined;
          const boxIdx = typeof hitObj.userData?.storageBoxIdx === 'number' ? hitObj.userData.storageBoxIdx : undefined;
          if (action && furnitureTapActionRef.current) {
            furnitureTapActionRef.current(action, boxIdx, hitObj);
            return;
          }
        }

        const hits = raycaster
          .intersectObjects(floorMeshes, false)
          .filter((h) => isHierarchyVisible(h.object));
        if (hits.length > 0) {
          const hit = hits[0];
          const roomId = hit.object.userData.roomId as RoomId;
          const roomDef = APARTMENT_ROOMS.find((r) => r.id === roomId);
          if (roomDef) {
            if (!showAllRoomsRef.current && roomDef.tierRequired > unlockedTierRef.current) {
              return;
            }
            playerTargetRef.current = {
              x: Math.max(roomDef.bounds.minX + 0.8, Math.min(roomDef.bounds.maxX - 0.8, hit.point.x)),
              z: Math.max(roomDef.bounds.minZ + 0.8, Math.min(roomDef.bounds.maxZ - 0.8, hit.point.z)),
            };
            playerPoseRef.current = { arrivePose: 'STAND' };
            setActiveRoom(roomId);
            setTappedContext(null);
            setStatusToast(`${roomDef.shortName} · Walking over`);
          }
        }
      }
    };

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      cameraAnimRef.current = null;
      orbitRef.current.zoom = Math.max(0.45, Math.min(4.2, orbitRef.current.zoom - e.deltaY * 0.0014));
      updateCameraTransform();
    };

    let lastPinchDist: number | null = null;
    const getTouchDist = (t1: Touch, t2: Touch) => Math.hypot(t1.clientX - t2.clientX, t1.clientY - t2.clientY);
    const onTouchStartPinch = (e: TouchEvent) => {
      if (e.touches.length === 2) {
        lastPinchDist = getTouchDist(e.touches[0], e.touches[1]);
      }
    };
    const onTouchMovePinch = (e: TouchEvent) => {
      if (e.touches.length === 2) {
        e.preventDefault();
        const dist = getTouchDist(e.touches[0], e.touches[1]);
        if (lastPinchDist !== null && lastPinchDist > 0) {
          cameraAnimRef.current = null;
          const ratio = dist / lastPinchDist;
          orbitRef.current.zoom = Math.max(0.45, Math.min(4.2, orbitRef.current.zoom * ratio));
          updateCameraTransform();
        }
        lastPinchDist = dist;
      }
    };
    const onTouchEndPinch = (e: TouchEvent) => {
      if (e.touches.length < 2) lastPinchDist = null;
    };

    const domElem = renderer.domElement;
    domElem.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    domElem.addEventListener('wheel', onWheel, { passive: false });
    domElem.addEventListener('touchstart', onTouchStartPinch, { passive: true });
    domElem.addEventListener('touchmove', onTouchMovePinch, { passive: false });
    domElem.addEventListener('touchend', onTouchEndPinch, { passive: true });

    const onResize = () => {
      if (!container) return;
      const w = Math.max(1, container.clientWidth || window.innerWidth);
      const h = Math.max(1, container.clientHeight || window.innerHeight);
      const asp = w / h;
      const effFrustum = asp < 1 ? HOME_FRUSTUM_BASE / Math.max(0.48, asp) : HOME_FRUSTUM_BASE;
      camera.left = (-effFrustum * asp) / 2;
      camera.right = (effFrustum * asp) / 2;
      camera.top = effFrustum / 2;
      camera.bottom = -effFrustum / 2;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);
    const resizeObserver = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(onResize) : null;
    if (resizeObserver) resizeObserver.observe(container);

    // Apply initial House View Mode, Furniture Layouts & Power Equipment visibility
    syncHouseViewAndPowerEquipment();
    applyAllFurnitureLayouts(furnitureLayoutRef.current);

    // 19. ANIMATION LOOP (With FPS Quality Cap from Settings)
    let reqId = 0;
    let lastTime = performance.now();
    let lastRenderTime = performance.now();
    const animate = (now: number) => {
      reqId = requestAnimationFrame(animate);
      const qPreset = GRAPHICS_QUALITY_PRESETS[graphicsQualityRef.current] || GRAPHICS_QUALITY_PRESETS.HIGH_45FPS;
      const minFrameMs = qPreset.targetFps >= 60 ? 0 : 1000 / qPreset.targetFps;
      if (minFrameMs > 0 && now - lastRenderTime < minFrameMs * 0.92) {
        return;
      }
      lastRenderTime = now;
      const dt = Math.min(0.06, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      // Smooth camera pan/zoom glide when zooming into a room or fitting house
      if (cameraAnimRef.current && !isDragging) {
        const anim = cameraAnimRef.current;
        const lerpAlpha = Math.min(1, dt * 8.5);
        orbitTargetRef.current.x += (anim.targetX - orbitTargetRef.current.x) * lerpAlpha;
        orbitTargetRef.current.z += (anim.targetZ - orbitTargetRef.current.z) * lerpAlpha;
        orbitRef.current.zoom += (anim.zoom - orbitRef.current.zoom) * lerpAlpha;
        updateCameraTransform();
        if (
          Math.abs(anim.targetX - orbitTargetRef.current.x) < 0.03 &&
          Math.abs(anim.targetZ - orbitTargetRef.current.z) < 0.03 &&
          Math.abs(anim.zoom - orbitRef.current.zoom) < 0.02
        ) {
          orbitTargetRef.current.x = anim.targetX;
          orbitTargetRef.current.z = anim.targetZ;
          orbitRef.current.zoom = anim.zoom;
          updateCameraTransform();
          cameraAnimRef.current = null;
        }
      }

      // Subtle exterior generator vibration when running
      const genGrp = powerEquipmentRef.current.extGenGroup;
      if (genGrp && genGrp.visible) {
        genGrp.position.y = isHomeGenRunningRef.current ? Math.sin(now * 0.08) * 0.012 : 0;
      }

      // Spin indoor fans only when electricity is available AND fans switch is ON
      if (isPowerOnlineRef.current && fansOnRef.current) {
        fanRotorsRef.current.forEach((f) => {
          if (f.axis === 'y') f.obj.rotation.y += f.speed * dt;
          else f.obj.rotation.z += f.speed * dt;
        });
      }

      // Tick generator pull/switch animation
      if (genAnimTimerRef.current > 0) {
        genAnimTimerRef.current = Math.max(0, genAnimTimerRef.current - dt);
        if (genAnimTimerRef.current === 0 && genPendingToggleRef.current) {
          genPendingToggleRef.current = false;
          window.dispatchEvent(new CustomEvent('lagos-home-gen-toggle-complete'));
        }
      }

      // Move avatar smoothly along waypoints & solid walls/furniture collision boxes
      const pos = playerPosRef.current;
      let tgt = playerTargetRef.current;
      if (playerWaypointsRef.current.length > 0) {
        const nextWp = playerWaypointsRef.current[0];
        if (Math.hypot(nextWp.x - pos.x, nextWp.z - pos.z) <= 0.35) {
          playerWaypointsRef.current.shift();
          tgt = playerWaypointsRef.current[0] || tgt;
        } else {
          tgt = nextWp;
        }
      }
      const poseMeta = playerPoseRef.current;
      const dx = tgt.x - pos.x;
      const dz = tgt.z - pos.z;
      const dist = Math.hypot(dx, dz);
      const human = humanMeshRef.current;

      // Solid furniture/electronics collision helper (ignores floor mats & target item when sitting/lying)
      const hitsSolidFurniture = (nx: number, nz: number): boolean => {
        if (isBathingRef.current || poseMeta.arrivePose === 'LIE_BED' || poseMeta.arrivePose === 'SIT_RELAX' || poseMeta.arrivePose === 'SIT_TYPING') {
          return false;
        }
        const entries = movableItemsRef.current;
        const pad = 0.3;
        const tmpBox = new THREE.Box3();
        for (const key in entries) {
          if (key === 'floor_mat' || key === 'solar_mppt' || key === 'fiber_router' || key === 'moonlink_dish') continue;
          const entry = entries[key];
          if (!entry?.obj || !entry.obj.visible) continue;
          // Walk cleanly if already inside/escaping the box
          tmpBox.setFromObject(entry.obj);
          const alreadyInside =
            pos.x >= tmpBox.min.x - pad &&
            pos.x <= tmpBox.max.x + pad &&
            pos.z >= tmpBox.min.z - pad &&
            pos.z <= tmpBox.max.z + pad;
          if (alreadyInside) continue;
          if (
            nx >= tmpBox.min.x - pad &&
            nx <= tmpBox.max.x + pad &&
            nz >= tmpBox.min.z - pad &&
            nz <= tmpBox.max.z + pad
          ) {
            return true;
          }
        }
        return false;
      };

      const isWalkableCoord = (nx: number, nz: number): boolean => {
        const isSingleRoom = !showAllRoomsRef.current && unlockedTierRef.current === 0;
        const inHouse = isSingleRoom
          ? nx >= -10.65 && nx <= -4.35 && nz >= 2.65 && nz <= 9.15
          : nx >= -10.65 && nx <= 10.65 && nz >= -9.15 && nz <= 9.15;
        // Exterior walkway to reach Generator Lawn strictly via the real front/exit door (never through West wall!)
        const inNorthWalkway = nz >= -4.2 && nz <= -2.5 && nx >= -14.8 && nx <= -4.2;
        const inWestLawn = nx >= -14.8 && nx <= -11.35 && nz >= -3.8 && nz <= 9.2;
        const inTier0ExitBand = isSingleRoom && nx >= -5.6 && nx <= -4.3 && nz >= -3.8 && nz <= 2.65;
        const inDoorwayNorth = !isSingleRoom && nx >= -6.2 && nx <= -4.8 && nz >= -3.2 && nz <= -2.1;
        const inTier0Doorway = isSingleRoom && nx >= -5.5 && nx <= -4.35 && nz >= 2.0 && nz <= 3.0;
        if (!inHouse && !inNorthWalkway && !inWestLawn && !inTier0ExitBand && !inDoorwayNorth && !inTier0Doorway) {
          return false;
        }
        // Solid exterior West wall at x = -11 (never phase straight through!)
        if (Math.abs(nx - -11.0) < 0.34 && nz > -2.5 && nz < 9.6) {
          return false;
        }
        // Interior partition walls (must use doorways!)
        if (!isSingleRoom) {
          const hitsWestPart = Math.abs(nx - -6.0) < 0.28 && nz >= -2.5 && nz <= 9.5 && !((nz >= 3.2 && nz <= 6.8 && doorsOpenRef.current) || (nz >= -0.7 && nz <= 0.7 && doorsOpenRef.current));
          const hitsEastPart = Math.abs(nx - 6.5) < 0.28 && nz >= -9.5 && nz <= 9.5 && !(nz >= 2.2 && nz <= 5.8 && doorsOpenRef.current);
          if (hitsWestPart || hitsEastPart) return false;
        }
        if (hitsSolidFurniture(nx, nz)) return false;
        return true;
      };

      let activePose: AvatarPoseMode;
      if (genAnimTimerRef.current > 0 && dist <= 0.65) {
        activePose = 'GEN_PULL';
      } else if (dist > 0.08) {
        const speed = 5.5;
        const step = Math.min(dist, speed * dt);
        const nextX = pos.x + (dx / dist) * step;
        const nextZ = pos.z + (dz / dist) * step;
        if (isWalkableCoord(nextX, nextZ)) {
          pos.x = nextX;
          pos.z = nextZ;
        } else if (isWalkableCoord(nextX, pos.z)) {
          pos.x = nextX;
        } else if (isWalkableCoord(pos.x, nextZ)) {
          pos.z = nextZ;
        } else if (playerWaypointsRef.current.length === 0) {
          playerTargetRef.current = { x: pos.x, z: pos.z };
        }
        pos.yaw = Math.atan2(dx, dz);
        avatarGroup.position.x = pos.x;
        avatarGroup.position.z = pos.z;
        avatarGroup.rotation.y = pos.yaw;
        activePose = 'WALK';
      } else {
        avatarGroup.position.x = pos.x;
        avatarGroup.position.z = pos.z;
        if (typeof poseMeta.yaw === 'number' && Number.isFinite(poseMeta.yaw)) {
          let diff = poseMeta.yaw - pos.yaw;
          if (!Number.isFinite(diff)) {
            diff = 0;
          } else {
            const twoPi = Math.PI * 2;
            diff = ((((diff + Math.PI) % twoPi) + twoPi) % twoPi) - Math.PI;
          }
          pos.yaw += diff * (1 - Math.exp(-10 * dt));
          avatarGroup.rotation.y = pos.yaw;
        }
        activePose = poseMeta.arrivePose;
      }

      applyAvatarPose(avatarGroup, human, activePose, now / 1000, dt, {
        scale: 1.0,
        floorY: 0.04,
        seatY: poseMeta.seatY ?? 0.48,
        bedTopY: poseMeta.bedTopY ?? 0.60,
      });

      if (!isContextLost) {
        try {
          renderer.render(scene, camera);
        } catch {}
      }
    };
    reqId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(reqId);
      rendererRef.current = null;
      domElem.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      domElem.removeEventListener('wheel', onWheel);
      domElem.removeEventListener('touchstart', onTouchStartPinch);
      domElem.removeEventListener('touchmove', onTouchMovePinch);
      domElem.removeEventListener('touchend', onTouchEndPinch);
      window.removeEventListener('resize', onResize);
      if (resizeObserver) resizeObserver.disconnect();

      if (contextLossTimer !== null) {
        window.clearTimeout(contextLossTimer);
        contextLossTimer = null;
      }
      if (solarBootTimerRef.current !== null) {
        window.clearInterval(solarBootTimerRef.current);
        solarBootTimerRef.current = null;
      }
      if (bathTimerRef.current !== null) {
        window.clearTimeout(bathTimerRef.current);
        bathTimerRef.current = null;
      }
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);
      avatarContainerRef.current = null;
      humanMeshRef.current = null;
      lightingRigRef.current = null;
      envRenderTarget?.dispose();
      texturesToDispose.forEach((t) => t.dispose());
      scene.traverse((obj) => {
        const mesh = obj as THREE.Mesh;
        if (mesh.geometry && !isSharedHumanResource(mesh.geometry)) {
          mesh.geometry.dispose();
        }
        if (mesh.material) {
          if (Array.isArray(mesh.material)) {
            mesh.material.forEach((m) => {
              if (!isSharedHumanResource(m)) m.dispose();
            });
          } else if (!isSharedHumanResource(mesh.material)) {
            mesh.material.dispose();
          }
        }
      });
      scene.environment = null;
      scene.background = null;
      sceneRef.current = null;
      envTexRef.current = null;
      rendererRef.current = null;
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  const currentRoomDef = APARTMENT_ROOMS.find((r) => r.id === activeRoom) || APARTMENT_ROOMS[0];
  const hasBedUpgrade = furnitureIds.includes('bed_frame_wooden');
  const hasFoamMattress = furnitureIds.includes('mattress_foam');
  const hasMiniCooker = furnitureIds.includes('mini_fridge_cooker');
  const hasRoomTv = furnitureIds.includes('tv_stand_console');
  const hasStandingFan = furnitureIds.includes('standing_fan');
  const hasSplitAc = furnitureIds.includes('split_ac');
  const hasChestFreezer = furnitureIds.includes('chest_freezer');
  const hasMicrowave = furnitureIds.includes('microwave_kettle');
  const hasSoundSystem = furnitureIds.includes('sound_system');
  const hasGamingConsole = furnitureIds.includes('gaming_console');
  const hasWashingMachine = furnitureIds.includes('washing_machine');
  const hasDesktopPc = furnitureIds.includes('desktop_pc_setup');
  const hasWaterDispenser = furnitureIds.includes('water_dispenser');
  const hasDiningTable = furnitureIds.includes('dining_table_set');
  const hasAirPurifier = furnitureIds.includes('air_purifier');
  const hasEspressoBar = furnitureIds.includes('espresso_coffee_bar');
  const hasCctvHub = furnitureIds.includes('home_cctv_hub');
  const hasMassageChair = furnitureIds.includes('smart_massage_chair');
  const hasAirFryer = furnitureIds.includes('air_fryer_blender');
  const hasAnyElectronics =
    hasMiniCooker ||
    hasChestFreezer ||
    hasMicrowave ||
    hasSoundSystem ||
    hasWashingMachine ||
    hasDesktopPc ||
    hasWaterDispenser ||
    hasAirPurifier ||
    hasEspressoBar ||
    hasCctvHub ||
    hasMassageChair ||
    hasAirFryer;
  const canCookHere = unlockedTierIndex >= 2 || hasMiniCooker || hasMicrowave;
  const canWatchTv = unlockedTierIndex >= 2 || hasRoomTv;

  const visibleRooms = showAllRoomsUnveiled
    ? APARTMENT_ROOMS
    : APARTMENT_ROOMS.filter((r) => r.tierRequired <= unlockedTierIndex);

  const sleepActionLabel = 'Sleep';

  const unreadMessagesCount = (gameState.messages || []).filter((m) =>
    m.isRead !== undefined ? !m.isRead : m.unread
  ).length;

  const commitFurniturePlacement = React.useCallback((key: string, placement: HomeFurniturePlacement) => {
    setFurnitureLayoutState((prev) => {
      const next = { ...prev, [key]: placement };
      if (!onPlaceHomeItem) {
        onUpdateHomeState?.({ homeFurnitureLayout: next });
      }
      return next;
    });
    onPlaceHomeItem?.(key, placement);
  }, [onPlaceHomeItem, onUpdateHomeState]);

  onArrangeUpdateRef.current = commitFurniturePlacement;

  const rotateSelectedFurniture = () => {
    if (!selectedFurnitureKey) return;
    const meta = movableItemsRef.current[selectedFurnitureKey];
    const current = furnitureLayoutState[selectedFurnitureKey] || {
      x: meta?.defaultX ?? -7.5,
      z: meta?.defaultZ ?? 6.0,
      rotY: meta?.defaultRotY ?? 0,
      roomId: meta?.defaultRoomId ?? 'bedroom_minor',
    };
    const nextRotY = Number((((current.rotY || 0) + Math.PI / 2) % (Math.PI * 2)).toFixed(3));
    commitFurniturePlacement(selectedFurnitureKey, { ...current, rotY: nextRotY });
    soundEngine.playCoin();
  };

  const resetSelectedFurniture = () => {
    if (!selectedFurnitureKey) return;
    setFurnitureLayoutState((prev) => {
      const next = { ...prev };
      delete next[selectedFurnitureKey];
      onUpdateHomeState?.({ homeFurnitureLayout: next });
      return next;
    });
    soundEngine.playCoin();
    setStatusToast('↺ Restored item to default spot.');
  };

  const resetAllFurnitureLayout = () => {
    setFurnitureLayoutState({});
    setSelectedFurnitureKey(null);
    onUpdateHomeState?.({ homeFurnitureLayout: {} });
    soundEngine.playCoin();
    setStatusToast('↺ All furniture & electronics restored to default spots.');
  };

  const adjustCameraZoom = (delta: number) => {
    cameraAnimRef.current = null;
    orbitRef.current.zoom = Math.max(0.48, Math.min(4.2, orbitRef.current.zoom + delta));
    updateCameraTransformRef.current?.();
  };

  const jumpToRoom = (roomId: RoomId, autoZoom = false) => {
    const def = APARTMENT_ROOMS.find((r) => r.id === roomId);
    if (!def) return;
    if (!showAllRoomsUnveiled && def.tierRequired > unlockedTierIndex) {
      setDrawerTab('UPGRADE');
      setStatusToast(`${def.shortName} unlocks at Tier ${def.tierRequired + 1}`);
      return;
    }
    playerTargetRef.current = { x: def.center.x, z: def.center.z };
    playerPoseRef.current = { arrivePose: 'STAND' };
    setActiveRoom(roomId);
    setRoomFilterMode(roomId);
    setTappedContext(null);
    if (autoZoom) {
      const roomFit = computeHouseFitCamera([def], mountRef.current?.clientWidth, mountRef.current?.clientHeight);
      cameraAnimRef.current = {
        targetX: def.center.x,
        targetZ: def.center.z,
        zoom: Math.max(1.9, Math.min(3.35, roomFit.zoom)),
      };
    }
    setStatusToast(`${def.shortName} · ${def.description}`);
  };

  const resolveSeatTarget = (meta?: HomeSeatMeta) => {
    if (!meta || !meta.anchorObj) return null;
    const anchor = meta.anchorObj;
    anchor.updateWorldMatrix(true, false);
    const localPt = new THREE.Vector3(meta.localX ?? 0, 0, meta.localZ ?? 0);
    const worldPt = localPt.applyMatrix4(anchor.matrixWorld);
    const worldQuat = new THREE.Quaternion();
    anchor.getWorldQuaternion(worldQuat);
    const euler = new THREE.Euler().setFromQuaternion(worldQuat, 'YXZ');
    return {
      x: worldPt.x,
      z: worldPt.z,
      yaw: euler.y + (meta.localYaw ?? 0),
    };
  };

  const triggerSleepAction = (seatMeta?: HomeSeatMeta) => {
    if ((typeof energy === 'number' ? energy : 100) >= 95) {
      setStatusToast('⚡ Energy is already high — no need to sleep right now!');
      setShowSleepPicker(false);
      return;
    }
    const sleepRoom: RoomId = unlockedTierIndex >= 3 ? 'bedroom_major_studio' : 'bedroom_minor';
    const resolved = resolveSeatTarget(seatMeta);
    if (resolved) {
      playerTargetRef.current = { x: resolved.x, z: resolved.z };
      playerPoseRef.current = {
        arrivePose: 'LIE_BED',
        yaw: resolved.yaw,
        bedTopY: seatMeta?.bedTopY ?? 0.60,
      };
    } else {
      const fallbackBedKey =
        sleepRoom === 'bedroom_major_studio'
          ? 'studio_double_bed'
          : hasBedUpgrade
          ? 'bed_frame_wooden'
          : hasFoamMattress
          ? 'mattress_foam'
          : 'floor_mat';
      const fallbackAnchor = movableItemsRef.current[fallbackBedKey]?.obj;
      const bedTop =
        fallbackBedKey === 'studio_double_bed'
          ? 0.70
          : fallbackBedKey === 'bed_frame_wooden'
          ? 0.60
          : fallbackBedKey === 'mattress_foam'
          ? 0.29
          : 0.09;
      const fallbackResolved = fallbackAnchor
        ? resolveSeatTarget({
            label: 'Bed',
            pose: 'LIE_BED',
            bedTopY: bedTop,
            localX: 0,
            localZ: -0.7,
            localYaw: Math.PI,
            anchorObj: fallbackAnchor,
          })
        : null;
      playerTargetRef.current = fallbackResolved
        ? { x: fallbackResolved.x, z: fallbackResolved.z }
        : sleepRoom === 'bedroom_major_studio'
        ? { x: -1.3, z: 5.95 }
        : { x: -8.8, z: 6.45 };
      playerPoseRef.current = {
        arrivePose: 'LIE_BED',
        yaw: fallbackResolved?.yaw ?? Math.PI,
        bedTopY: bedTop,
      };
    }
    setActiveRoom(sleepRoom);
    setDrawerTab('NONE');
    setShowTopStatsDropdown(false);
    setShowSleepPicker(false);
    const hasCoolingRest =
      isPowerOnline &&
      ((hasStandingFan && fansOn) || (hasSplitAc && acOn && acSupportedBySource) || isSolarPowered);
    const tierCap = Math.min(
      100,
      (unlockedTierIndex >= 3 || hasBedUpgrade ? 100 : hasFoamMattress ? 88 : 70) +
        (hasStandingFan && fansOn ? 8 : 0)
    );
    const finalEnergy = Math.max(energy, hasCoolingRest ? tierCap : Math.min(tierCap, isPowerOnline ? 85 : 74));
    onUpdateWalletAndCred(0, 0, finalEnergy);
    onAdvanceTime?.(360, false, false);
    if (streetHeat > 0) {
      onReduceStreetHeat?.(22, 'Home Sleep & Lay Low');
    }
    const hasMosquitoProtection = hasCoolingRest;
    if (!hasMosquitoProtection && Math.random() < 0.45) {
      const illness = Math.random() < 0.65 ? 'MALARIA' : 'TYPHOID';
      try { localStorage.setItem('danfo_sickness', illness); } catch {}
      onUpdateNeeds?.({ energy: Math.max(15, (gameState.needs?.energy ?? 100) - 22) });
      setStatusToast(`🦟 Mosquito bites! You caught ${illness} (no Fan/AC). Order meds on ChowRun Pharmacy — driving capped at 30 km/h!`);
    } else {
      setStatusToast(`😴 Slept well — Energy restored to ${Math.round(finalEnergy)}%`);
    }
  };

  const openKitchenModal = (tab: 'STOVE' | 'FRIDGE' | 'CUPBOARD' = 'STOVE') => {
    setActiveDevicePrompt(null);
    setDrawerTab('NONE');
    setShowHouseTools(false);
    setShowSleepPicker(false);
    setShowTopStatsDropdown(false);
    setKitchenInitialTab(tab);
    setShowKitchenModal(true);
    setStatusToast(
      tab === 'FRIDGE'
        ? '❄️ Opened Home Fridge — store meals: 7d Fridge · 14d Deep Freezer (high power)'
        : tab === 'CUPBOARD'
        ? '🗄️ Opened Kitchen Cupboard — store groceries & snacks'
        : '🍳 Opened Home Stove & Kitchen — cook Lagos dishes with ingredients'
    );
  };

  const triggerQuickHeatAction = () => {
    if (!hasMicrowave) return;
    if (!isPowerOnline || !electronicsOn) {
      setDrawerTab('POWER');
      setStatusToast(
        !isPowerOnline
          ? '🌑 No Power! Restore NEPA, Gen, or Solar to run the Microwave & Kettle.'
          : '⚡ Home Electronics switch is OFF in Power drawer!'
      );
      return;
    }
    jumpToRoom('bedroom_minor');
    const cost = hasChestFreezer ? 250 : 400;
    if (walletNaira < cost) {
      setStatusToast(`Need ₦${cost} cash for quick coffee & snacks`);
      return;
    }
    const eGain = hasDiningTable ? 24 : 20;
    const hGain = hasDiningTable ? 22 : 18;
    onUpdateWalletAndCred(-cost, 0, Math.min(100, energy + eGain));
    onUpdateNeeds?.({ hunger: Math.min(100, hunger + hGain) });
    onAdvanceTime?.(12, false, false);
    soundEngine.playCoin();
    setStatusToast(`☕ Hot coffee & snacks (+${eGain} Energy, +${hGain} Hunger, -₦${cost})`);
  };

  const triggerDispenserAction = () => {
    if (!hasWaterDispenser) return;
    if (!isPowerOnline || !electronicsOn) {
      setDrawerTab('POWER');
      setStatusToast(
        !isPowerOnline
          ? '🌑 No Power! Dispenser chiller needs electricity.'
          : '⚡ Home Electronics switch is OFF in Power drawer!'
      );
      return;
    }
    jumpToRoom('bedroom_minor');
    onUpdateWalletAndCred(0, 0, Math.min(100, energy + 15));
    onUpdateNeeds?.({ hunger: Math.min(100, hunger + 12) });
    onAdvanceTime?.(5, false, false);
    soundEngine.playCoin();
    setStatusToast('🧊 Chilled water from dispenser (+15 Energy · +12 Hunger)');
  };

  const triggerWashingMachineAction = () => {
    if (!hasWashingMachine) return;
    if (!isPowerOnline || !electronicsOn) {
      setDrawerTab('POWER');
      setStatusToast(
        !isPowerOnline
          ? '🌑 No Power! Turn on Gen, Solar, or NEPA to run Washing Machine.'
          : '⚡ Home Electronics switch is OFF in Power drawer!'
      );
      return;
    }
    jumpToRoom('bedroom_minor');
    onUpdateNeeds?.({ hygiene: Math.min(100, hygiene + 35) });
    onAdvanceTime?.(30, false, false);
    soundEngine.playCoin();
    setStatusToast('🫧 Spin-washed your outfits crisp clean (+35 Hygiene)');
  };

  const triggerGamingConsoleAction = () => {
    if (!hasGamingConsole) return;
    if (!isPowerOnline || !tvOn) {
      setDrawerTab('POWER');
      setStatusToast(
        !isPowerOnline
          ? '🌑 No Power! Restore electricity to run your Gaming Console.'
          : '📺 Switch TV & Console ON in Power drawer first!'
      );
      return;
    }
    jumpToRoom('bedroom_minor');
    onUpdateNeeds?.({
      fun: Math.min(100, fun + 45),
      social: Math.min(100, social + 10),
    });
    onAdvanceTime?.(40, false, false);
    soundEngine.playCoin();
    setStatusToast('🎮 Played FIFA & Lagos Street Nights (+45 Fun · +10 Social)');
  };

  const triggerSoundSystemAction = () => {
    if (!hasSoundSystem) return;
    if (!isPowerOnline || !electronicsOn) {
      setDrawerTab('POWER');
      setStatusToast(
        !isPowerOnline
          ? '🌑 No Power! Restore electricity to blast your Home Theater.'
          : '⚡ Home Electronics switch is OFF in Power drawer!'
      );
      return;
    }
    jumpToRoom('bedroom_minor');
    onUpdateNeeds?.({ fun: Math.min(100, fun + 35) });
    onAdvanceTime?.(25, false, false);
    soundEngine.playCoin();
    setStatusToast('🔊 Blasted Afrobeat surround sound (+35 Fun)');
  };

  const triggerDesktopPcAction = () => {
    if (!hasDesktopPc) return;
    if (!isPowerOnline || !electronicsOn) {
      setDrawerTab('POWER');
      setStatusToast(
        !isPowerOnline
          ? '🌑 No Power! Restore electricity to boot your Workstation PC.'
          : '⚡ Home Electronics switch is OFF in Power drawer!'
      );
      return;
    }
    jumpToRoom('bedroom_minor');
    onUpdateWalletAndCred(0, 2);
    onUpdateNeeds?.({ fun: Math.min(100, fun + 22) });
    onAdvanceTime?.(35, false, false);
    soundEngine.playCoin();
    setStatusToast('🖥️ Streamed & worked on Dual-Monitor Workstation (+22 Fun · +2 Cred)');
  };

  const triggerAirPurifierAction = () => {
    if (!hasAirPurifier) return;
    if (!isPowerOnline || !electronicsOn) {
      setDrawerTab('POWER');
      setStatusToast(
        !isPowerOnline
          ? '🌑 No Power! Restore NEPA, Gen, or Solar to run the HEPA Air Purifier.'
          : '⚡ Home Electronics switch is OFF in Power drawer!'
      );
      return;
    }
    jumpToRoom('bedroom_minor');
    onUpdateWalletAndCred(0, 0, Math.min(100, energy + 15));
    onUpdateNeeds?.({ hygiene: Math.min(100, hygiene + 14) });
    if (hasHeatFatigue) {
      onSetSleepQuality?.({ heatFatigue: false });
    }
    onAdvanceTime?.(15, false, false);
    soundEngine.playCoin();
    setStatusToast('🌬️ Crisp HEPA-filtered air cleared the room (+15 Energy · +14 Hygiene)');
  };

  const triggerEspressoAction = () => {
    if (!hasEspressoBar) return;
    if (!isPowerOnline || !electronicsOn) {
      setDrawerTab('POWER');
      setStatusToast(
        !isPowerOnline
          ? '🌑 No Power! Espresso Machine needs electricity to brew.'
          : '⚡ Home Electronics switch is OFF in Power drawer!'
      );
      return;
    }
    jumpToRoom('bedroom_minor');
    onUpdateWalletAndCred(0, 0, Math.min(100, energy + 32));
    onUpdateNeeds?.({ fun: Math.min(100, fun + 12) });
    onAdvanceTime?.(10, false, false);
    soundEngine.playCoin();
    setStatusToast('☕ Pulled fresh double-shot Cappuccino (+32 Energy · +12 Fun)');
  };

  const triggerCctvHubAction = () => {
    if (!hasCctvHub) return;
    if (!isPowerOnline || !electronicsOn) {
      setDrawerTab('POWER');
      setStatusToast(
        !isPowerOnline
          ? '🌑 No Power! Smart CCTV & Security Hub requires electricity.'
          : '⚡ Home Electronics switch is OFF in Power drawer!'
      );
      return;
    }
    jumpToRoom('bedroom_minor');
    if (streetHeat > 0) {
      onReduceStreetHeat?.(6, 'Home CCTV & Perimeter Security Sweep');
    }
    onUpdateWalletAndCred(0, 2);
    onUpdateNeeds?.({ fun: Math.min(100, fun + 10) });
    onAdvanceTime?.(15, false, false);
    soundEngine.playCoin();
    setStatusToast(
      streetHeat > 0
        ? '📹 Monitored street cameras & secured compound (-6 Street Heat · +2 Cred · +10 Fun)'
        : '📹 Checked Smart CCTV perimeter feeds (+2 Cred · +10 Fun)'
    );
  };

  const triggerMassageChairAction = (seatMeta?: HomeSeatMeta) => {
    if (!hasMassageChair) return;
    const resolved = resolveSeatTarget(seatMeta);
    if (resolved) {
      playerTargetRef.current = { x: resolved.x, z: resolved.z };
      playerPoseRef.current = {
        arrivePose: seatMeta?.pose || 'SIT_RELAX',
        yaw: resolved.yaw,
        seatY: seatMeta?.seatY ?? 0.46,
      };
    } else {
      jumpToRoom('bedroom_minor');
    }
    if (!isPowerOnline || !electronicsOn) {
      setDrawerTab('POWER');
      setStatusToast(
        !isPowerOnline
          ? '🌑 No Power! Restore power to run the Zero-Gravity Massage motors.'
          : '⚡ Home Electronics switch is OFF in Power drawer!'
      );
      return;
    }
    onUpdateWalletAndCred(0, 0, Math.min(100, energy + 35));
    onUpdateNeeds?.({ fun: Math.min(100, fun + 28) });
    if (hasHeatFatigue) {
      onSetSleepQuality?.({ heatFatigue: false });
    }
    onAdvanceTime?.(25, false, false);
    soundEngine.playCoin();
    setStatusToast('💆 Zero-Gravity full-body massage session (+35 Energy · +28 Fun)');
  };

  const triggerAirFryerAction = () => {
    if (!hasAirFryer) return;
    if (!isPowerOnline || !electronicsOn) {
      setDrawerTab('POWER');
      setStatusToast(
        !isPowerOnline
          ? '🌑 No Power! Air Fryer & Blender needs electricity.'
          : '⚡ Home Electronics switch is OFF in Power drawer!'
      );
      return;
    }
    jumpToRoom('bedroom_minor');
    onUpdateWalletAndCred(0, 0, Math.min(100, energy + 18));
    onUpdateNeeds?.({
      hunger: Math.min(100, hunger + 26),
      fun: Math.min(100, fun + 10),
    });
    onAdvanceTime?.(15, false, false);
    soundEngine.playCoin();
    setStatusToast('🍗 Air-fried crispy bites & blended smoothie (+26 Hunger · +18 Energy · +10 Fun)');
  };

  const triggerTvAction = () => {
    if (!canWatchTv) {
      setDrawerTab('FURNITURE');
      setShowSleepPicker(false);
      setStatusToast('Buy the 32" LED TV in Furniture to watch TV at home');
      return;
    }
    if (!isPowerOnline) {
      setDrawerTab('POWER');
      setShowSleepPicker(false);
      setStatusToast(`🌑 NEPA Blackout on Band ${activePowerBand}! Switch Band, pay NEPA, or install SolarFirst.`);
      return;
    }
    jumpToRoom(unlockedTierIndex >= 2 ? 'main_living_recreation_room' : 'bedroom_minor');
    const nextFun = Math.min(100, fun + 30);
    onUpdateWalletAndCred(0, 0, Math.min(100, energy + 18));
    onUpdateNeeds?.({ fun: nextFun });
    onAdvanceTime?.(45, false, false);
    soundEngine.playCoin();
    setStatusToast(
      unlockedTierIndex >= 2
        ? 'Played pool & watched TV (+30 Fun · +18 Energy)'
        : 'Watched TV (+30 Fun · +18 Energy)'
    );
  };

  const triggerChillFunAction = () => {
    const nextFun = Math.min(100, fun + 25);
    const nextSocial = Math.min(100, social + 12);
    onUpdateNeeds?.({ fun: nextFun, social: nextSocial });
    onAdvanceTime?.(25, false, false);
    soundEngine.playCoin();
    setStatusToast('🎶 Played Afrobeat & Whot cards (+25 Fun · +12 Social)');
  };

  const triggerCookNoodles = (pieces: number) => {
    if (noodleQty <= 0) return;
    const count = Math.max(1, Math.min(noodleQty, pieces));
    soundEngine.playCoin();
    onConsumeNoodles?.(count);
    onAdvanceTime?.(15, false, false);
    setHomeNoodleQty(Math.max(1, Math.min(Math.max(1, noodleQty - count), count)));
    setStatusToast(
      `🍜 Cooked ${count} pc${count > 1 ? 's' : ''} Indomie (+${count * 15} Energy · +${count * 12} Hunger · +${count * 5} Fun)`
    );
  };

  furnitureTapActionRef.current = (action, boxIdx, hitObj) => {
    if (action === 'IMPORT_DISPLAY') {
      const storageId = hitObj?.userData?.storageId as string | undefined;
      const itemName = (hitObj?.userData?.itemName as string | undefined) || 'Imported Item';
      if (storageId) {
        soundEngine.playCoin();
        const res = onUseOrDisplayImportedAtHomeRef.current?.(storageId, 'USE');
        setStatusToast(res?.msg || `✨ Used ${itemName}`);
        return;
      }
    }
    const seatMeta = hitObj?.userData?.seatMeta as HomeSeatMeta | undefined;
    if (action === 'SIT_CHAIR' && seatMeta) {
      soundEngine.playCoin();
      setActiveDevicePrompt(null);
      setDrawerTab('NONE');
      setShowSleepPicker(false);
      const resolved = resolveSeatTarget(seatMeta);
      if (resolved) {
        playerTargetRef.current = { x: resolved.x, z: resolved.z };
        playerPoseRef.current = {
          arrivePose: seatMeta.pose,
          yaw: resolved.yaw,
          seatY: seatMeta.seatY ?? 0.48,
        };
      }
      setStatusToast(`🪑 Sitting on ${seatMeta.label}`);
      return;
    }
    if (action === 'TABLE_LAPTOP') {
      soundEngine.playCoin();
      setActiveDevicePrompt(null);
      setTappedContext('DESK');
      const resolved = resolveSeatTarget(seatMeta);
      if (resolved) {
        playerTargetRef.current = { x: resolved.x, z: resolved.z };
        playerPoseRef.current = {
          arrivePose: laptopOwned ? 'SIT_TYPING' : 'SIT_RELAX',
          yaw: resolved.yaw,
          seatY: seatMeta?.seatY ?? 0.49,
        };
      }
      if (laptopOwned) {
        if (laptopInBagRef.current) {
          onToggleLaptopInBag?.();
          setStatusToast(`💻 Placed Laptop onto ${seatMeta?.label || 'Table'}!`);
        }
        if (!isPowerOnlineRef.current) {
          setStatusToast('🌑 Power Off! Turn on Generator, Solar, or wait for NEPA light to boot your Laptop.');
        }
        onOpenLaptop?.();
      } else {
        setStatusToast(`🪑 Sitting at ${seatMeta?.label || 'Table'} (Buy a Wire Laptop from Wire Cole to work here)`);
      }
      return;
    }
    if (action === 'STORAGE') {
      soundEngine.playCoin();
      setActiveDevicePrompt(null);
      setDrawerTab('NONE');
      setShowHouseTools(false);
      setShowSleepPicker(false);
      setShowTopStatsDropdown(false);
      playerTargetRef.current = { x: -9.3, z: 3.7 };
      playerPoseRef.current = { arrivePose: 'STAND' };
      setSelectedStorageBoxIdx(typeof boxIdx === 'number' ? boxIdx : 0);
      setShowStorageModal(true);
      setStatusToast(`📦 Opened Home 3D Storage Box #${(typeof boxIdx === 'number' ? boxIdx : 0) + 1}`);
    } else if (action === 'SLEEP') {
      soundEngine.playCoin();
      setActiveDevicePrompt(null);
      setTappedContext('BED');
      triggerSleepAction(seatMeta);
    } else if (action === 'EAT') {
      setActiveDevicePrompt(null);
      setTappedContext('KITCHEN');
      playerPoseRef.current = { arrivePose: 'STAND' };
      openKitchenModal('STOVE');
    } else if (action === 'FRIDGE') {
      setActiveDevicePrompt(null);
      setTappedContext('KITCHEN');
      playerPoseRef.current = { arrivePose: 'STAND' };
      openKitchenModal('FRIDGE');
    } else if (action === 'CUPBOARD') {
      setActiveDevicePrompt(null);
      setTappedContext('KITCHEN');
      playerPoseRef.current = { arrivePose: 'STAND' };
      openKitchenModal('CUPBOARD');
    } else if (action === 'QUICK_EAT') {
      setActiveDevicePrompt(null);
      setTappedContext('KITCHEN');
      triggerQuickHeatAction();
    } else if (action === 'DRINK') {
      setActiveDevicePrompt(null);
      setTappedContext('KITCHEN');
      triggerDispenserAction();
    } else if (action === 'WASH') {
      setActiveDevicePrompt(null);
      setTappedContext('BATH');
      triggerWashingMachineAction();
    } else if (action === 'GAME') {
      setActiveDevicePrompt(null);
      setTappedContext('LOUNGE');
      triggerGamingConsoleAction();
    } else if (action === 'SOUND') {
      setActiveDevicePrompt(null);
      setTappedContext('LOUNGE');
      triggerSoundSystemAction();
    } else if (action === 'PC') {
      setActiveDevicePrompt(null);
      setTappedContext('DESK');
      triggerDesktopPcAction();
    } else if (action === 'AIR_PURIFIER') {
      setActiveDevicePrompt(null);
      setTappedContext('BED');
      triggerAirPurifierAction();
    } else if (action === 'ESPRESSO') {
      setActiveDevicePrompt(null);
      setTappedContext('KITCHEN');
      triggerEspressoAction();
    } else if (action === 'CCTV_HUB') {
      setActiveDevicePrompt(null);
      setTappedContext('DESK');
      triggerCctvHubAction();
    } else if (action === 'MASSAGE_CHAIR') {
      setActiveDevicePrompt(null);
      setTappedContext('LOUNGE');
      triggerMassageChairAction(seatMeta);
    } else if (action === 'AIR_FRYER') {
      setActiveDevicePrompt(null);
      setTappedContext('KITCHEN');
      triggerAirFryerAction();
    } else if (action === 'LAPTOP') {
      setActiveDevicePrompt(null);
      setTappedContext('DESK');
      if (laptopInBagRef.current && laptopOwned) {
        onToggleLaptopInBag?.();
      }
      if (!isPowerOnlineRef.current) {
        setStatusToast('🌑 Power Off! Turn on Generator, install Solar, or wait for NEPA light to boot your Laptop.');
      }
      onOpenLaptop?.();
    } else if (action === 'PHONE_TABLE') {
      soundEngine.playCoin();
      setActiveDevicePrompt(null);
      setDrawerTab('NONE');
      setShowHouseTools(false);
      if (phoneLeftAtHomeRef.current) {
        const picked = onPickUpPhoneFromTable?.();
        setStatusToast(
          picked
            ? `📱 Picked up your phone (${phoneBattery}%) from the table!`
            : '📱 Picked up your phone.'
        );
      } else {
        const chosenTable =
          furnitureIds.includes('desk_chair_set') && !unplacedHomeItems.includes('desk_chair_set')
            ? 'desk_chair_set'
            : furnitureIds.includes('dining_table_set') && !unplacedHomeItems.includes('dining_table_set')
              ? 'dining_table_set'
              : furnitureIds.includes('nightstand_lamp') && !unplacedHomeItems.includes('nightstand_lamp')
                ? 'nightstand_lamp'
                : 'starter_side_table';
        onDropPhoneOnTable?.(chosenTable);
        setStatusToast(
          phoneIssues.chargingPort
            ? '🔌⚠️ Phone charging on table, but Charging Port is damaged!'
            : isPowerOnlineRef.current
              ? '📱⚡ Phone charging on table! Pick it up before you leave home.'
              : '📱 Phone charging on table (awaiting power).'
        );
      }
    } else if (action === 'EXIT_DOOR') {
      soundEngine.playDoorOpenClose();
      if (onExitDoor) onExitDoor();
      else onGoToDrive();
    } else if (action === 'BATH') {
      soundEngine.playCoin();
      setActiveDevicePrompt(null);
      setDrawerTab('NONE');
      setShowHouseTools(false);
      setTappedContext('BATH');
      if (isBathingRef.current) return;
      playerWaypointsRef.current = [];
      playerTargetRef.current = { x: 9.7, z: 6.8 };
      playerPoseRef.current = { arrivePose: 'SIT_RELAX', yaw: 0, seatY: 0.34 };
      setIsBathing(true);
      const ownedIds = furnitureIds;
      const hasWaterDrumOrTank = ownedIds.some((id) => id.startsWith('water_drum_') || id.startsWith('water_tank_'));
      const hasPump = ownedIds.includes('borehole_water_pump');
      const hasJacuzzi = ownedIds.includes('luxury_jacuzzi_spa');
      const isStarterNoRunningWater = unlockedTierIndex <= 1 && !hasPump && !hasWaterDrumOrTank;
      if (isStarterNoRunningWater) {
        if ((gameState.walletNaira || 0) < 100) {
          setStatusToast('💧 No running water! Need ₦100 to buy 1 bucket of water (or buy a 25L–100L Drum / Borehole Pump).');
          return;
        }
        onUpdateWalletAndCred(-100, 0, energy);
        setStatusToast('🪣 Bought 1 bucket of water (₦100) & bathing! Upgrade to 25L–100L Drum or 200L–500L Tank + Pump.');
      } else if (hasJacuzzi) {
        setStatusToast('🛁 Soaking in your Hydro-Jet Jacuzzi (+100 Hygiene, +22 Energy)!');
      } else if (hasPump) {
        setStatusToast('🚿 Running tank water via Borehole Pump (high power draw — switch off after 1 hr fill).');
      } else {
        setStatusToast('🛁 Taking a refreshing bath using stored Drum/Tank water!');
      }
      if (bathTimerRef.current) window.clearTimeout(bathTimerRef.current);
      bathTimerRef.current = window.setTimeout(() => {
        setIsBathing(false);
        onUpdateNeeds?.({
          hygiene: 100,
          fun: Math.min(100, funRef.current + 8),
        });
        onUpdateWalletAndCred(0, 0, Math.min(100, energy + 10));
        playerTargetRef.current = { x: 8.2, z: 5.5 };
        playerPoseRef.current = { arrivePose: 'STAND' };
        setStatusToast('✨ Fresh & clean! Previous outfit restored.');
      }, 4200);
    } else if (
      action === 'GENERATOR' ||
      action === 'SOLAR' ||
      action === 'FAN' ||
      action === 'TV' ||
      action === 'AC' ||
      action === 'LIGHTS'
    ) {
      soundEngine.playCoin();
      setDrawerTab('NONE');
      setShowSleepPicker(false);
      setShowTopStatsDropdown(false);
      if (action === 'GENERATOR') {
        // Route strictly through the real exterior door to the generator lawn (never through the wall!)
        const isSingle = !showAllRoomsRef.current && unlockedTierRef.current === 0;
        const alreadyOutside = playerPosRef.current.x <= -11.3;
        if (!alreadyOutside) {
          playerWaypointsRef.current = isSingle
            ? [
                { x: -4.9, z: 2.5 },
                { x: -4.9, z: -3.2 },
                { x: -12.9, z: -3.2 },
                { x: -12.9, z: 4.55 },
              ]
            : [
                { x: -5.6, z: -2.0 },
                { x: -5.6, z: -3.2 },
                { x: -12.9, z: -3.2 },
                { x: -12.9, z: 4.55 },
              ];
        } else {
          playerWaypointsRef.current = [];
        }
        playerTargetRef.current = { x: -12.9, z: 4.55 };
        playerPoseRef.current = { arrivePose: 'STAND', yaw: 0 };
      } else if (action === 'SOLAR') {
        playerWaypointsRef.current = [];
        playerTargetRef.current = { x: -9.5, z: 4.3 };
      } else if (action === 'FAN') {
        playerWaypointsRef.current = [];
        playerTargetRef.current = unlockedTierIndex >= 2 ? { x: 4.2, z: -3.0 } : { x: -9.0, z: 3.6 };
      } else if (action === 'TV') {
        playerWaypointsRef.current = [];
        playerTargetRef.current = unlockedTierIndex >= 2 ? { x: 8.8, z: -3.6 } : { x: -5.5, z: 5.9 };
      } else if (action === 'AC') {
        playerWaypointsRef.current = [];
        playerTargetRef.current = unlockedTierIndex >= 2 ? { x: 4.2, z: -7.5 } : { x: -7.5, z: 8.1 };
      } else if (action === 'LIGHTS') {
        playerWaypointsRef.current = [];
        playerTargetRef.current = unlockedTierIndex >= 2 ? { x: -1.1, z: -1.9 } : { x: -4.8, z: 3.1 };
      }
      setActiveDevicePrompt(action);
      const labels: Record<DevicePromptKind, string> = {
        GENERATOR: 'Walking out the door to Generator — tap switch to turn ON/OFF',
        SOLAR: 'Solar Inverter & MPPT Bank — tap switch to turn ON/OFF',
        FAN: 'Home Fans — tap switch to turn ON/OFF',
        TV: 'Home LED TV — turn ON/OFF or watch TV',
        AC: 'Wall Split AC — tap switch to turn ON/OFF',
        LIGHTS: 'Wall Light Switch — turn room lights ON/OFF',
      };
      setStatusToast(labels[action]);
    }
  };

  const handleBuyFurniture = (item: FurnitureCatalogItem) => {
    if (furnitureIds.includes(item.id)) return;
    if (item.id === 'desktop_pc_setup' && !furnitureIds.includes('desk_chair_set')) {
      setStatusToast('🪑 Buy Study Desk & Office Chair Set first before placing a Workstation PC!');
      return;
    }
    const nextOwned = [...furnitureIds, item.id];
    const credBonus = item.id === 'velvet_sofa' || item.id === 'wall_mirror_dresser' ? 2 : 0;
    if (onDebitBankForHome) {
      if (!onDebitBankForHome(item.priceNaira, `Home Furniture: ${item.name}`, credBonus)) {
        setStatusToast(`Need ₦${item.priceNaira.toLocaleString()} in Bank to buy ${item.name} (home/online uses Bank)`);
        return;
      }
    } else if (bankBalanceNaira < item.priceNaira) {
      setStatusToast(`Need ₦${item.priceNaira.toLocaleString()} in Bank to buy ${item.name} (home/online uses Bank)`);
      return;
    } else {
      onUpdateWalletAndCred(-item.priceNaira, credBonus);
    }
    setFurnitureIds(nextOwned);
    onUpdateHomeState?.({ ownedFurniture: nextOwned });
    onQueueUnplacedHomeItem?.(item.id);
    setDrawerTab('NONE');
    setIsArrangeMode(true);
    setSelectedFurnitureKey(item.id);
    soundEngine.playUpgradeChime();
    const wattHint = item.wattageUnits ? ` (+${item.wattageUnits} units/day power)` : '';
    setStatusToast(`📦 Bought ${item.name}! Tap any unlocked room floor to place it${wattHint}.`);
  };

  const resetIsoCamera = () => {
    const visibleList = getVisibleRoomsList(unlockedTierIndex, showAllRoomsUnveiled);
    const fit = computeHouseFitCamera(
      visibleList,
      mountRef.current?.clientWidth,
      mountRef.current?.clientHeight
    );
    orbitRef.current.azimuth = Math.PI / 4;
    orbitRef.current.polar = 0.88;
    cameraAnimRef.current = {
      targetX: fit.centerX,
      targetZ: fit.centerZ,
      zoom: fit.zoom,
    };
    updateCameraTransformRef.current?.();
    setStatusToast('🏠 Centered whole house view');
  };

  useEffect(() => {
    if (firstToastMountRef.current) {
      firstToastMountRef.current = false;
      return;
    }
    if (!statusToast) {
      setShowToastChip(false);
      return;
    }
    setShowToastChip(true);
    const timer = window.setTimeout(() => setShowToastChip(false), 4200);
    return () => window.clearTimeout(timer);
  }, [statusToast]);

  const formatCompactNaira = (amount: number): string => {
    const abs = Math.abs(amount);
    if (abs >= 1_000_000_000) return `₦${(amount / 1_000_000_000).toFixed(1).replace(/\.0$/, '')}B`;
    if (abs >= 1_000_000) return `₦${(amount / 1_000_000).toFixed(1).replace(/\.0$/, '')}M`;
    if (abs >= 100_000) return `₦${Math.round(amount / 1_000)}k`;
    return `₦${amount.toLocaleString()}`;
  };

  const activeTier = HOME_UPGRADE_TIERS[unlockedTierIndex] || HOME_UPGRADE_TIERS[0];
  const rentDue = Math.max(0, gameState.rentDue ?? 0);
  const nextRentDay = gameState.nextRentDueDay || ((gameState.dayNumber || 1) + 30);
  const currentDay = gameState.dayNumber || 1;
  const lateInterest = Math.max(0, gameState.rentInterestTotalNaira ?? 0);
  const isOverdue = rentDue > 0 && currentDay > nextRentDay;
  const compactDriveLabel = (ctaLabel || 'Work / Drive').replace(/^[^\w]+/, '').trim() || 'Work / Drive';

  return (
    <div className="fixed inset-0 z-50 bg-gradient-to-b from-[#141A38] via-[#182146] to-[#1B234A] flex flex-col overflow-hidden select-none">
      {/* 3D LOW-POLY ISOMETRIC APARTMENT VIEWPORT */}
      <div ref={mountRef} className="relative flex-1 w-full h-full cursor-grab active:cursor-grabbing" />
      {webglUnavailable && (
        <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center p-6 text-center">
          <div className="bg-[#161E42]/95 border border-amber-400/40 rounded-2xl px-5 py-4 max-w-sm shadow-2xl">
            <div className="text-sm font-['Bungee'] text-amber-400 mb-1">MUSHIN SAFEHOUSE</div>
            <p className="text-xs text-sky-100/80">
              3D room preview is unavailable on this device, but you can still sleep, manage upgrades, and head out to drive below.
            </p>
          </div>
        </div>
      )}

      {/* CLEAN FLOATING TOP HUD */}
      <header className="absolute top-2.5 pt-safe inset-x-2.5 sm:inset-x-3 z-40 pointer-events-none max-w-6xl mx-auto">
        <div className="relative">
          {/* Unified Single-Row Top Bar (never overflows or clips on mobile) */}
          <div className="pointer-events-auto w-full rounded-2xl bg-[#141B3D]/94 backdrop-blur-md border border-white/15 shadow-xl px-2 sm:px-3 py-1.5 flex items-center justify-between gap-1.5 min-w-0">
            {/* Left: Time & Date */}
            <div
              className="flex items-center gap-1.5 text-[11px] sm:text-xs font-semibold text-white tabular-nums whitespace-nowrap min-w-0"
              title={`${formatGameDate(gameState.dayNumber || 1, 'full')} · ${gameState.shiftClockDisplay || '08:00 AM'}`}
            >
              <span aria-hidden="true" className="shrink-0">{gameState.isNightTrip ? '🌙' : '☀️'}</span>
              <span className="shrink-0">{gameState.shiftClockDisplay || '08:00 AM'}</span>
              <span className="hidden sm:inline text-sky-300/60 shrink-0" aria-hidden="true">•</span>
              <span className="hidden sm:inline text-sky-100/85 truncate">
                {formatGameDate(gameState.dayNumber || 1, 'short')}
              </span>
            </div>

            {/* Right: Energy, Data, Bag & Compact Cash */}
            <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => {
                  setShowTopStatsDropdown((v) => !v);
                  setShowHouseTools(false);
                  setDrawerTab('NONE');
                }}
                className="min-h-[34px] px-2 sm:px-2.5 rounded-xl bg-white/6 hover:bg-white/12 text-[11px] sm:text-xs font-semibold text-white tabular-nums whitespace-nowrap flex items-center gap-1 cursor-pointer transition-colors"
                aria-expanded={showTopStatsDropdown}
                title="Energy, Bank & Daily Status"
              >
                <Zap className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                <span className="sm:hidden">{Math.round(energy)}</span>
                <span className="hidden sm:inline">{Math.round(energy)}/{maxEnergy}</span>
                <ChevronDown
                  className={`w-3 h-3 text-sky-300 transition-transform duration-150 shrink-0 ${
                    showTopStatsDropdown ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {(() => {
                const homeWifiLive = isHomeBroadbandActive(
                  homeBroadband,
                  gameState.dayNumber || 1,
                  isPowerOnline
                );
                const netOut = !homeWifiLive && mobileDataMb <= 0;
                return (
                  <button
                    type="button"
                    onClick={() => (onOpenBroadbandSettings ? onOpenBroadbandSettings() : onOpenPhone())}
                    title={
                      homeWifiLive
                        ? `${homeBroadband?.provider === 'MOONLINK' ? 'Moonlink' : 'Fiber2'} Home Wi-Fi (${homeBroadband?.remainingGb.toFixed(1)} GB left)`
                        : `${MOBILE_CARRIERS[mobileCarrierId].name} Mobile Data (${formatMbCompact(mobileDataMb)}) — Tap to Top Up`
                    }
                    className={`min-h-[34px] px-2 sm:px-2.5 rounded-xl text-[11px] font-mono font-bold tabular-nums whitespace-nowrap flex items-center gap-1 cursor-pointer transition-colors ${
                      homeWifiLive
                        ? 'bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25'
                        : netOut
                          ? 'bg-rose-500/20 text-rose-200 animate-pulse'
                          : 'bg-white/6 text-sky-200 hover:bg-white/12'
                    }`}
                  >
                    {homeWifiLive ? (
                      <Wifi className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    ) : (
                      <Signal className={`w-3.5 h-3.5 shrink-0 ${netOut ? 'text-rose-400' : 'text-amber-300'}`} />
                    )}
                    <span className="hidden sm:inline">
                      {homeWifiLive
                        ? `${homeBroadband?.provider === 'MOONLINK' ? 'ML' : 'F2'} ${homeBroadband?.remainingGb.toFixed(0)}G`
                        : `${MOBILE_CARRIERS[mobileCarrierId].name} ${formatMbCompact(mobileDataMb)}`}
                    </span>
                    <span className="sm:hidden">
                      {homeWifiLive ? `${homeBroadband?.remainingGb.toFixed(0)}G` : formatMbCompact(mobileDataMb)}
                    </span>
                  </button>
                );
              })()}

              {onOpenBag && (
                <button
                  type="button"
                  onClick={() => {
                    setShowTopStatsDropdown(false);
                    setShowHouseTools(false);
                    setDrawerTab('NONE');
                    onOpenBag();
                  }}
                  title={
                    laptopBroken
                      ? 'Open Bag — Broken Laptop needs Ikeja Computer Village repair!'
                      : laptopInBag
                        ? 'Open Bag — Laptop packed inside'
                        : 'Open Player Bag Compartments'
                  }
                  className={`min-h-[34px] px-2 sm:px-2.5 rounded-xl text-[11px] font-bold whitespace-nowrap flex items-center gap-1 cursor-pointer transition active:scale-95 ${
                    laptopBroken
                      ? 'bg-rose-500/90 text-white animate-pulse'
                      : laptopInBag
                        ? 'bg-amber-400 text-stone-950'
                        : 'bg-amber-400/90 hover:bg-amber-300 text-stone-950'
                  }`}
                >
                  <Backpack className="w-3.5 h-3.5 shrink-0" />
                  <span className="hidden sm:inline">Bag</span>
                  <span className="px-1 rounded bg-black/15 text-[10px] font-mono tabular-nums">
                    {bagItemCount}
                  </span>
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  setShowTopStatsDropdown((v) => !v);
                  setShowHouseTools(false);
                  setDrawerTab('NONE');
                }}
                className="min-h-[34px] pl-2 pr-1.5 rounded-xl bg-emerald-500/12 hover:bg-emerald-500/20 border border-emerald-400/25 flex items-center gap-1 cursor-pointer active:scale-95 transition-all shrink-0"
                title={`Wallet: ₦${walletNaira.toLocaleString()} · Tap for Bank & Stats`}
                aria-label="Wallet, Bank & Energy Stats"
              >
                <span className="text-[11px] sm:text-xs font-mono font-bold text-emerald-300 tabular-nums whitespace-nowrap">
                  <span className="sm:hidden">{formatCompactNaira(walletNaira)}</span>
                  <span className="hidden sm:inline">₦{walletNaira.toLocaleString()}</span>
                </span>
                <Plus className="w-3 h-3 text-emerald-300 shrink-0" />
              </button>
            </div>
          </div>

          {/* Always-visible compact Live Needs Strip inside House */}
          <div className="pointer-events-none flex items-center justify-center gap-1 flex-wrap mt-1">
            {[
              { label: '🍽️', name: 'Hunger', val: hunger },
              { label: '⚡', name: 'Energy', val: energy },
              { label: '🧼', name: 'Hygiene', val: hygiene },
              { label: '🚻', name: 'Bladder', val: bladder },
              { label: '🎉', name: 'Fun', val: fun },
              { label: '💬', name: 'Social', val: social },
            ].map((need) => {
              const v = Math.max(0, Math.min(100, Math.round(need.val)));
              const low = v <= 25;
              const mid = v <= 50;
              return (
                <div
                  key={need.name}
                  className={`px-1.5 py-0.5 rounded-lg border text-[10px] font-mono font-bold tabular-nums flex items-center gap-1 backdrop-blur-md ${
                    low
                      ? 'bg-rose-950/90 border-rose-400/80 text-rose-200 animate-pulse'
                      : mid
                      ? 'bg-amber-950/85 border-amber-400/60 text-amber-200'
                      : 'bg-[#0F1530]/80 border-white/15 text-sky-100'
                  }`}
                  title={`${need.name}: ${v}%`}
                >
                  <span>{need.label}</span>
                  <span>{v}%</span>
                </div>
              );
            })}
          </div>

          {/* Centered Stats Dropdown anchored to full-width header so it never clips off-screen */}
          {showTopStatsDropdown && (
            <div className="pointer-events-auto absolute left-1/2 -translate-x-1/2 top-full mt-2 w-[min(20rem,100%)] bg-[#161E42]/98 border border-white/15 rounded-2xl p-3.5 shadow-2xl space-y-3 z-50">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-sky-100">Driver Energy</span>
                  <span className="font-mono font-bold text-amber-300 tabular-nums">
                    {Math.round(energy)}/{maxEnergy}
                  </span>
                </div>
                <div className="h-2 rounded-full bg-[#0F1530] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-amber-400 to-emerald-400 transition-all"
                    style={{ width: `${Math.max(4, Math.min(100, energy))}%` }}
                  />
                </div>
                <div className="grid grid-cols-2 gap-2 pt-1 text-[11px]">
                  <div>
                    <div className="flex justify-between text-sky-200/80 mb-0.5">
                      <span>Hunger</span>
                      <span className="font-mono font-bold text-emerald-300 tabular-nums">{Math.round(hunger)}%</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-[#0F1530] overflow-hidden">
                      <div className="h-full rounded-full bg-emerald-400" style={{ width: `${Math.max(4, Math.min(100, hunger))}%` }} />
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between text-sky-200/80 mb-0.5">
                      <span>Fun</span>
                      <span className="font-mono font-bold text-violet-300 tabular-nums">{Math.round(fun)}%</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-[#0F1530] overflow-hidden">
                      <div className="h-full rounded-full bg-violet-400" style={{ width: `${Math.max(4, Math.min(100, fun))}%` }} />
                    </div>
                  </div>
                </div>
              </div>

              <div className="h-px bg-white/10" />

              <div className="rounded-xl bg-[#1E2958] border border-white/10 p-2.5 space-y-1 text-xs">
                <div className="w-full flex items-center justify-between">
                  <span className="text-sky-200/80">Cash Wallet</span>
                  <span className="font-mono font-bold text-emerald-300 tabular-nums">
                    ₦{walletNaira.toLocaleString()}
                  </span>
                </div>
                <div className="w-full flex items-center justify-between">
                  <span className="text-sky-200/80">Bank Balance</span>
                  <span className="font-mono font-bold text-sky-300 tabular-nums">
                    ₦{bankBalanceNaira.toLocaleString()}
                  </span>
                </div>
              </div>

              <div className="rounded-xl bg-[#111836] border border-white/10 p-2.5 space-y-1 text-[11px]">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sky-200/70">Home Tier</span>
                  <span className="font-semibold text-white">Level {unlockedTierIndex + 1}/{HOME_UPGRADE_TIERS.length}</span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sky-200/70">Rent Status</span>
                  <span
                    className={`font-mono font-bold tabular-nums ${
                      rentDue > 0 ? (isOverdue ? 'text-rose-400' : 'text-amber-300') : 'text-emerald-400'
                    }`}
                  >
                    {rentDue > 0 ? `₦${rentDue.toLocaleString()} Due` : 'Paid'}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sky-200/70 shrink-0">{rentDue > 0 ? 'Due Date' : 'Next Rent'}</span>
                  <span className="text-sky-100 tabular-nums text-right truncate">
                    {formatGameDate(nextRentDay, 'short')}
                  </span>
                </div>
                {hasHeatFatigue && (
                  <div className="flex items-center justify-between gap-2 text-amber-300 font-semibold pt-1 border-t border-white/10">
                    <span>Rest Quality</span>
                    <span>🥵 Heat Fatigue</span>
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={() => {
                  setShowTopStatsDropdown(false);
                  onBackToMenu();
                }}
                className="w-full min-h-[38px] rounded-xl bg-[#1E2958] hover:bg-[#283670] border border-white/12 text-xs font-semibold text-sky-100 flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
              >
                <LogOut className="w-3.5 h-3.5 text-amber-400" />
                <span>Main Menu</span>
              </button>
            </div>
          )}

          {/* Slim Sub-Header Strip: Power Status + House Tools */}
          <div className="mt-1.5 flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => {
                setShowSleepPicker(false);
                setShowTopStatsDropdown(false);
                setShowHouseTools(false);
                setDrawerTab((t) => (t === 'POWER' ? 'NONE' : 'POWER'));
              }}
              className={`pointer-events-auto min-h-[28px] px-2.5 rounded-xl border text-[11px] font-semibold flex items-center gap-1 shadow-md whitespace-nowrap cursor-pointer transition-colors ${
                drawerTab === 'POWER'
                  ? 'bg-emerald-400 text-stone-950 border-emerald-300'
                  : isSolarPowered
                  ? 'bg-emerald-950/90 hover:bg-emerald-900 border-emerald-400/40 text-emerald-200'
                  : isPowerOnline
                  ? 'bg-[#141B3D]/90 hover:bg-[#243063] border-amber-400/35 text-amber-200'
                  : 'bg-rose-950/90 hover:bg-rose-900 border-rose-400/40 text-rose-200'
              }`}
              title="Light Power Band & Solar Status"
            >
              {isSolarPowered ? (
                <Sun className="w-3 h-3 shrink-0" />
              ) : (
                <Zap className="w-3 h-3 shrink-0" />
              )}
              <span>
                {isSolarPowered
                  ? 'Solar ON'
                  : isGenPowered
                  ? 'Gen ON'
                  : isPowerOnline
                  ? `Band ${activePowerBand} ON`
                  : `Band ${activePowerBand} Out`}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                setShowTopStatsDropdown(false);
                setShowSleepPicker(false);
                setDrawerTab('NONE');
                setShowHouseTools((v) => !v);
              }}
              className={`pointer-events-auto min-h-[28px] px-2.5 rounded-xl border text-[11px] font-semibold flex items-center gap-1.5 shadow-md whitespace-nowrap cursor-pointer transition-colors ${
                showHouseTools || isArrangeMode || drawerTab === 'FURNITURE' || drawerTab === 'UPGRADE' || drawerTab === 'PAINT'
                  ? 'bg-amber-400 text-stone-950 border-amber-200'
                  : 'bg-[#141B3D]/90 hover:bg-[#243063] border-white/15 text-sky-100'
              }`}
              title="House Tools: Arrange, Storage, Furniture, Paint & Upgrade"
            >
              <SlidersHorizontal className="w-3 h-3 shrink-0" />
              <span>House Tools</span>
              <ChevronDown
                className={`w-3 h-3 transition-transform duration-150 ${showHouseTools ? 'rotate-180' : ''}`}
              />
            </button>
          </div>

          {/* Story Mission Banner: Rest on Bed to Trigger Tony Bank Call */}
          {storyQuestStep === 'SAFEHOUSE_REST' && (
            <div className="pointer-events-auto mt-2 mx-auto max-w-md bg-amber-950/90 border-2 border-amber-400/80 rounded-2xl px-3.5 py-2.5 shadow-xl flex items-center justify-between gap-2.5">
              <div className="min-w-0">
                <div className="text-[10px] font-['Bungee'] text-amber-300">
                  🏠 STORY MISSION · REST IN YOUR ROOM
                </div>
                <p className="text-[11px] text-amber-100/90 leading-snug">
                  Tap your bed or hit Rest Now to recover energy, then drive to Mainland Motor Park to meet the Park Chairman.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowSleepPicker(true)}
                className="min-h-[36px] px-3 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-stone-950 font-['Bungee'] text-[10px] shrink-0 cursor-pointer"
              >
                😴 REST NOW
              </button>
            </div>
          )}

          {/* House Tools Drawer (Arrange, Storage, Furniture, Paint, Upgrade) */}
          {showHouseTools && (
            <div className="pointer-events-auto mt-2 mx-auto max-w-md bg-[#161E42]/98 backdrop-blur-md border border-white/15 rounded-2xl p-3 shadow-2xl space-y-2 z-50">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-['Bungee'] text-amber-300">HOUSE TOOLS</span>
                <button
                  type="button"
                  onClick={() => setShowHouseTools(false)}
                  className="p-1 rounded-lg text-sky-200 hover:text-white hover:bg-white/10 cursor-pointer"
                  aria-label="Close House Tools"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setDrawerTab('NONE');
                    setShowSleepPicker(false);
                    setShowTopStatsDropdown(false);
                    setActiveDevicePrompt(null);
                    setShowHouseTools(false);
                    setIsArrangeMode((v) => {
                      const next = !v;
                      if (!next) setSelectedFurnitureKey(null);
                      setStatusToast(
                        next
                          ? '🪑 Arrange Mode ON: Tap any furniture or electronic item, then tap a floor spot or Rotate!'
                          : '🏠 Arrange Mode OFF'
                      );
                      return next;
                    });
                  }}
                  className={`min-h-[38px] px-3 rounded-xl border text-xs font-semibold flex items-center gap-2 cursor-pointer transition-colors ${
                    isArrangeMode
                      ? 'bg-cyan-400 text-stone-950 border-cyan-200'
                      : 'bg-[#1D2857] hover:bg-[#25336B] border-cyan-400/35 text-cyan-200'
                  }`}
                >
                  <Move className="w-3.5 h-3.5 shrink-0" />
                  <span>{isArrangeMode ? 'Arrange ON' : 'Arrange'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setShowHouseTools(false);
                    setShowSleepPicker(false);
                    setShowTopStatsDropdown(false);
                    setDrawerTab('NONE');
                    setSelectedStorageBoxIdx(0);
                    setShowStorageModal(true);
                  }}
                  className="min-h-[38px] px-3 rounded-xl border border-amber-400/35 bg-[#1D2857] hover:bg-[#25336B] text-amber-200 text-xs font-semibold flex items-center gap-2 cursor-pointer tabular-nums"
                >
                  <Box className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">
                    Storage ({getTotalHomeStorageUsed(homeStorageBoxes)}/{getTotalHomeStorageCapacity(homeStorageBoxes)})
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setShowHouseTools(false);
                    setShowSleepPicker(false);
                    setShowTopStatsDropdown(false);
                    setDrawerTab('FURNITURE');
                  }}
                  className="min-h-[38px] px-3 rounded-xl border border-white/15 bg-[#1D2857] hover:bg-[#25336B] text-amber-200 text-xs font-semibold flex items-center gap-2 cursor-pointer tabular-nums"
                >
                  <ShoppingBag className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">
                    Furniture ({furnitureIds.filter((id) => {
                      const f = HOME_FURNITURE_CATALOG.find((it) => it.id === id);
                      return f ? !isElectronicItem(f) : false;
                    }).length}/{HOME_FURNITURE_ONLY.length})
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setShowHouseTools(false);
                    setShowSleepPicker(false);
                    setShowTopStatsDropdown(false);
                    setDrawerTab('UPGRADE');
                  }}
                  className="min-h-[38px] px-3 rounded-xl border border-purple-400/35 bg-[#1D2857] hover:bg-[#25336B] text-purple-200 text-xs font-semibold flex items-center gap-2 cursor-pointer tabular-nums"
                >
                  <Sparkles className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">
                    Upgrade ({unlockedTierIndex + 1}/{HOME_UPGRADE_TIERS.length})
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setShowHouseTools(false);
                    setShowSleepPicker(false);
                    setShowTopStatsDropdown(false);
                    setDrawerTab('PRESETS');
                  }}
                  className="col-span-2 min-h-[38px] px-3 rounded-xl border border-sky-400/35 bg-[#1D2857] hover:bg-[#25336B] text-sky-200 text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Layers className="w-3.5 h-3.5 shrink-0" />
                  <span>Room Presets (Bath · Kitchen · Bed · Lounge)</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setShowHouseTools(false);
                    setShowSleepPicker(false);
                    setShowTopStatsDropdown(false);
                    setDrawerTab('PAINT');
                  }}
                  className="col-span-2 min-h-[38px] px-3 rounded-xl border border-emerald-400/35 bg-[#1D2857] hover:bg-[#25336B] text-emerald-200 text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Paintbrush className="w-3.5 h-3.5 shrink-0" />
                  <span>Wall &amp; Trim Paint (10 Options)</span>
                </button>
              </div>
            </div>
          )}

          {housePartyActive && (
            <div className="pointer-events-auto mt-1.5 mx-auto max-w-xl bg-gradient-to-r from-fuchsia-950/95 via-indigo-950/95 to-amber-950/95 border border-fuchsia-400/70 rounded-2xl px-3 py-2 shadow-2xl flex items-center justify-between gap-2">
              <div className="text-[11px] text-fuchsia-100 leading-snug min-w-0 font-bold">
                🎉 HOUSE PARTY LIVE · {Math.max(4, (unlockedTierIndex + 1) * 3)} Guests Vibing · {partySprayFlash ? '💸💸 NAIRA RAINING! 💵' : 'Music & Drinks Flowing'}
              </div>
              <button
                type="button"
                onClick={() => {
                  const ok = onSprayCash ? onSprayCash(5000, `House Party @ ${activeTier.name}`) : false;
                  if (ok) {
                    setPartySprayFlash(true);
                    window.setTimeout(() => setPartySprayFlash(false), 2200);
                  }
                }}
                className="px-2.5 py-1 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-black text-[10.5px] cursor-pointer shrink-0"
              >
                💸 Spray ₦5k
              </button>
            </div>
          )}

          {/* Visible Alert Banner when Exit / Go To Work needs attention */}
          {homeActionAlert && (
            <div className="pointer-events-auto mt-1.5 mx-auto max-w-xl bg-amber-950/95 border border-amber-400/75 rounded-2xl px-3 py-2 shadow-2xl flex items-center justify-between gap-2">
              <div className="text-[11px] text-amber-100 leading-snug min-w-0 font-semibold">
                {homeActionAlert.msg}
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                {onSwitchToAvailableRideAndWork && (
                  <button
                    type="button"
                    onClick={() => {
                      setDrawerTab('NONE');
                      setShowActionsDrawer(false);
                      onSwitchToAvailableRideAndWork();
                    }}
                    className="px-2.5 py-1 rounded-xl bg-amber-400 hover:bg-amber-300 text-stone-950 font-black text-[11px] cursor-pointer whitespace-nowrap"
                  >
                    Switch Ride &amp; Work ➔
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => onDismissHomeActionAlert?.()}
                  className="w-7 h-7 rounded-lg bg-white/10 hover:bg-white/20 text-amber-100 flex items-center justify-center cursor-pointer"
                  aria-label="Dismiss home alert"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}

          {/* Sleek Dismissible Danfo Delivery Toast */}
          {danfoSpawnedAtBusStop && !dismissedDanfoBanner && (
            <div className="pointer-events-auto mt-1.5 mx-auto max-w-xl bg-emerald-950/94 border border-emerald-400/60 rounded-2xl px-3 py-2 shadow-xl flex items-center justify-between gap-2">
              <div className="text-[11px] text-emerald-100 leading-snug min-w-0">
                <strong className="text-amber-300">🚐 DANFO DELIVERED:</strong> Parked at{' '}
                <strong>Ikeja Bay 02</strong>.
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    setDrawerTab('NONE');
                    setShowActionsDrawer(false);
                    if (onBoardDanfo) {
                      onBoardDanfo();
                    } else {
                      onGoToDrive();
                    }
                  }}
                  className="px-2.5 py-1 rounded-xl bg-amber-400 hover:bg-amber-300 text-stone-950 font-black text-[11px] cursor-pointer whitespace-nowrap"
                >
                  {onBoardDanfo ? 'Drive Danfo ➔' : 'Go Board ➔'}
                </button>
                <button
                  type="button"
                  onClick={() => setDismissedDanfoBanner(true)}
                  className="w-7 h-7 rounded-lg bg-white/10 hover:bg-white/20 text-emerald-100 flex items-center justify-center cursor-pointer"
                  aria-label="Dismiss delivery notification"
                  title="Dismiss"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>
      </header>

      {/* RESIDENCE / UPGRADE DRAWER */}
      {drawerTab === 'UPGRADE' && (
        <div className="absolute top-[calc(max(10px,env(safe-area-inset-top,10px))+4.25rem)] left-1/2 -translate-x-1/2 z-50 w-[min(25rem,calc(100vw-1.5rem))] max-h-[calc(100dvh-12rem)] overflow-y-auto bg-[#161E42]/96 backdrop-blur-md border border-purple-400/40 rounded-2xl p-4 shadow-2xl space-y-3">
          <div className="grid grid-cols-[2rem_1fr_2rem] items-center">
            <span />
            <span className="text-xs font-['Bungee'] text-purple-200 text-center">
              UPGRADE ({unlockedTierIndex + 1}/{HOME_UPGRADE_TIERS.length})
            </span>
            <button
              type="button"
              onClick={() => setDrawerTab('NONE')}
              className="w-8 h-8 rounded-lg flex items-center justify-center text-xs font-mono text-sky-200 hover:text-white hover:bg-white/10 cursor-pointer justify-self-end"
              aria-label="Close upgrade drawer"
            >
              ✕
            </button>
          </div>

          <div className="p-3 rounded-xl bg-emerald-500/12 border border-emerald-400/35 space-y-1">
            <div className="text-[11px] font-semibold text-emerald-300">Active Residence</div>
            <div className="text-xs font-bold text-white">{activeTier.name}</div>
            <div className="text-[11px] text-sky-200/75">{activeTier.location}</div>
          </div>

          <div className="p-3 rounded-xl bg-[#111836] border border-white/10 space-y-1.5 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-sky-200/70">Rent Status</span>
              <span
                className={
                  rentDue > 0
                    ? isOverdue
                      ? 'text-rose-400 font-bold tabular-nums'
                      : 'text-amber-300 font-bold tabular-nums'
                    : 'text-emerald-400 font-bold'
                }
              >
                {rentDue > 0 ? `₦${rentDue.toLocaleString()} Due` : 'Paid'}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-sky-200/70 shrink-0">{rentDue > 0 ? 'Due Date' : 'Next Payment'}</span>
              <span className="text-white font-medium tabular-nums text-right truncate">
                {formatGameDate(nextRentDay, 'short')}
              </span>
            </div>
            {lateInterest > 0 && (
              <div className="flex items-center justify-between text-rose-300 bg-rose-950/40 px-2 py-1 rounded-lg border border-rose-500/30">
                <span>Late Interest (+10%/day)</span>
                <span className="font-mono font-bold tabular-nums">+₦{lateInterest.toLocaleString()}</span>
              </div>
            )}
          </div>

          <div className="p-3 rounded-xl bg-amber-500/12 border border-amber-400/35 text-xs text-amber-100 leading-relaxed">
            <strong className="text-amber-300 block mb-0.5">Ready for a bigger home?</strong>
            Drive to <strong>Eko Homes &amp; Tenancy Agency</strong> at <strong>855m (Right Side -X)</strong>, walk inside, and pay the <strong>₦10,000 agency fee</strong> to move!
          </div>

          <button
            type="button"
            onClick={() => setShowAllRoomsUnveiled((v) => !v)}
            className={`w-full min-h-[38px] rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
              showAllRoomsUnveiled
                ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-200'
                : 'bg-[#1D2857] hover:bg-[#25336B] border-white/12 text-sky-100'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>{showAllRoomsUnveiled ? 'Hide Future Mansion Preview' : 'Preview Full Mansion Layout'}</span>
          </button>
        </div>
      )}

      {/* PLAYER AVATAR / WARDROBE DRAWER */}
      {drawerTab === 'WARDROBE' && (
        <div className="absolute top-[calc(max(10px,env(safe-area-inset-top,10px))+4.25rem)] left-1/2 -translate-x-1/2 z-50 w-[min(25rem,calc(100vw-1.5rem))] max-h-[calc(100dvh-12rem)] overflow-y-auto bg-[#161E42]/96 backdrop-blur-md border border-emerald-400/40 rounded-2xl p-4 shadow-2xl">
          <div className="grid grid-cols-[2rem_1fr_2rem] items-center mb-1.5">
            <span />
            <span className="text-xs font-['Bungee'] text-emerald-300 flex items-center justify-center gap-1.5">
              <Shirt className="w-4 h-4 shrink-0" />
              <span>PLAYER AVATAR &amp; CLOSET</span>
            </span>
            <button
              type="button"
              onClick={() => setDrawerTab('NONE')}
              className="w-8 h-8 rounded-lg flex items-center justify-center text-xs font-mono text-sky-200 hover:text-white hover:bg-white/10 cursor-pointer justify-self-end"
              aria-label="Close wardrobe drawer"
            >
              ✕
            </button>
          </div>
          <p className="text-[11px] text-sky-200/75 mb-2.5 text-center">
            Your wardrobe holds clothes purchased from <strong>Eko Drip 3D Boutique</strong>.
          </p>
          <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
            {PLAYER_OUTFITS.filter(
              (outfit) => ownedOutfitIds.includes(outfit.id) || outfit.priceNaira === 0
            ).map((outfit) => {
              const isEquipped = equippedOutfitId === outfit.id;

              return (
                <div
                  key={outfit.id}
                  className={`p-2.5 rounded-xl border flex items-center justify-between gap-2.5 ${
                    isEquipped
                      ? 'bg-emerald-500/18 border-emerald-400/60'
                      : 'bg-[#111836] border-white/10'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="flex items-center gap-0.5 shrink-0">
                      <span
                        className="w-3.5 h-6 rounded-l-md border border-white/20"
                        style={{ backgroundColor: outfit.topColor }}
                      />
                      <span
                        className="w-2.5 h-6 border-y border-white/20"
                        style={{ backgroundColor: outfit.pantsColor }}
                      />
                      <span
                        className="w-2 h-6 rounded-r-md border border-white/20"
                        style={{ backgroundColor: outfit.accentColor }}
                      />
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-white truncate">{outfit.name}</div>
                      <div className="text-[11px] text-sky-200/70 truncate">
                        {outfit.hairStyle.replace('_', ' ')} · {outfit.category}
                      </div>
                    </div>
                  </div>

                  {isEquipped ? (
                    <span className="px-2.5 py-1 rounded-lg bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 text-[11px] font-semibold flex items-center gap-1 shrink-0">
                      <Check className="w-3 h-3" />
                      <span>Wearing</span>
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        onEquipOutfit?.(outfit.id);
                        soundEngine.playCoin();
                        setStatusToast(`Wearing ${outfit.name}`);
                      }}
                      className="min-h-[34px] px-3 py-1 rounded-lg bg-emerald-400 hover:bg-emerald-300 text-stone-950 text-xs font-bold shrink-0 cursor-pointer"
                    >
                      Wear
                    </button>
                  )}
                </div>
              );
            })}
            {PLAYER_OUTFITS.filter(
              (o) => ownedOutfitIds.includes(o.id) || o.priceNaira === 0
            ).length <= 1 && (
              <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-400/30 text-[10.5px] text-amber-200 text-center">
                Visit a Boutique in the city to buy more outfits for your closet.
              </div>
            )}
          </div>
        </div>
      )}

      {/* EDITABLE ROOM PRESETS DRAWER (Bathroom, Kitchen, Bedroom, Sitting Room) */}
      {drawerTab === 'PRESETS' && (
        <div className="absolute top-[calc(max(10px,env(safe-area-inset-top,10px))+4.25rem)] left-1/2 -translate-x-1/2 z-50 w-[min(26rem,calc(100vw-1.5rem))] max-h-[calc(100dvh-12rem)] overflow-y-auto bg-[#161E42]/96 backdrop-blur-md border border-sky-400/45 rounded-2xl p-4 shadow-2xl space-y-3">
          <div className="grid grid-cols-[2rem_1fr_2rem] items-center">
            <span />
            <span className="text-xs font-['Bungee'] text-sky-300 text-center">ROOM PRESETS</span>
            <button
              type="button"
              onClick={() => setDrawerTab('NONE')}
              className="w-8 h-8 rounded-lg flex items-center justify-center text-xs font-mono text-sky-200 hover:text-white hover:bg-white/10 cursor-pointer justify-self-end"
              aria-label="Close room presets"
            >
              ✕
            </button>
          </div>
          <div className="grid grid-cols-4 gap-1">
            {ROOM_PRESET_KEYS.map((rk) => (
              <button
                key={rk}
                type="button"
                onClick={() => setPresetRoomTab(rk)}
                className={`px-1.5 py-1.5 rounded-lg text-[10px] font-bold cursor-pointer border truncate ${
                  presetRoomTab === rk
                    ? 'bg-sky-400 text-stone-950 border-sky-200'
                    : 'bg-[#111836] text-sky-200 border-white/10 hover:bg-white/10'
                }`}
              >
                {ROOM_PRESET_LABELS[rk].emoji} {ROOM_PRESET_LABELS[rk].label.split(' ')[0]}
              </button>
            ))}
          </div>
          <div className="space-y-2">
            {[...DEFAULT_HOME_ROOM_PRESETS, ...customPresets]
              .filter((p) => p.room === presetRoomTab)
              .map((preset) => (
                <div
                  key={preset.id}
                  className="p-2.5 rounded-xl bg-[#111836] border border-white/10 flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-white truncate">
                      {preset.isCustom ? '⭐ ' : ''}{preset.label}
                    </div>
                    <div className="text-[10px] text-sky-200/70 truncate">{preset.description}</div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        const next = { ...furnitureLayoutState, ...preset.placements };
                        setFurnitureLayoutState(next);
                        Object.entries(preset.placements).forEach(([k, pl]) => {
                          onPlaceHomeItem?.(k, pl);
                        });
                        if (!onPlaceHomeItem) {
                          onUpdateHomeState?.({ homeFurnitureLayout: next });
                        }
                        soundEngine.playUpgradeChime();
                        setStatusToast(`✅ Applied ${preset.label} preset (${ROOM_PRESET_LABELS[preset.room].label})`);
                      }}
                      className="px-2.5 py-1 rounded-lg bg-emerald-400 hover:bg-emerald-300 text-stone-950 text-[10.5px] font-black cursor-pointer"
                    >
                      Apply
                    </button>
                    {preset.isCustom && (
                      <button
                        type="button"
                        onClick={() => {
                          const updated = customPresets.filter((c) => c.id !== preset.id);
                          setCustomPresets(updated);
                          saveCustomRoomPresets(updated);
                        }}
                        className="px-2 py-1 rounded-lg bg-rose-500/20 text-rose-300 text-[10px] font-bold cursor-pointer"
                      >
                        ✕
                      </button>
                    )}
                  </div>
                </div>
              ))}
          </div>
          <div className="grid grid-cols-2 gap-2 pt-1 border-t border-white/10">
            <button
              type="button"
              onClick={() => {
                const keys = ROOM_PRESET_ITEM_KEYS[presetRoomTab];
                const saved: Record<string, HomeFurniturePlacement> = {};
                keys.forEach((k) => {
                  const meta = movableItemsRef.current[k];
                  const cur = furnitureLayoutState[k] || (meta
                    ? { x: meta.defaultX, z: meta.defaultZ, rotY: meta.defaultRotY, roomId: meta.defaultRoomId }
                    : null);
                  if (cur) saved[k] = cur;
                });
                const newPreset: HomeRoomPreset = {
                  id: `custom-${presetRoomTab.toLowerCase()}-${Date.now()}`,
                  room: presetRoomTab,
                  label: `My ${ROOM_PRESET_LABELS[presetRoomTab].label} #${customPresets.filter((c) => c.room === presetRoomTab).length + 1}`,
                  description: 'Saved from your current room layout.',
                  isCustom: true,
                  placements: saved,
                };
                const updated = [...customPresets, newPreset];
                setCustomPresets(updated);
                saveCustomRoomPresets(updated);
                soundEngine.playCoin();
                setStatusToast(`💾 Saved custom ${ROOM_PRESET_LABELS[presetRoomTab].label} preset!`);
              }}
              className="min-h-[34px] px-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-stone-950 text-[11px] font-black cursor-pointer"
            >
              💾 Save Current
            </button>
            <button
              type="button"
              onClick={() => {
                setDrawerTab('NONE');
                setIsArrangeMode(true);
                setStatusToast(`🪑 Edit ${ROOM_PRESET_LABELS[presetRoomTab].label} layout, then save as preset!`);
              }}
              className="min-h-[34px] px-2.5 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-400/40 text-cyan-200 text-[11px] font-bold cursor-pointer"
            >
              ✏️ Edit Layout
            </button>
          </div>
        </div>
      )}

      {/* FURNITURE SHOP DRAWER */}
      {drawerTab === 'FURNITURE' && (
        <div className="absolute top-[calc(max(10px,env(safe-area-inset-top,10px))+4.25rem)] left-1/2 -translate-x-1/2 z-50 w-[min(25rem,calc(100vw-1.5rem))] max-h-[calc(100dvh-12rem)] overflow-y-auto bg-[#161E42]/96 backdrop-blur-md border border-amber-400/40 rounded-2xl p-4 shadow-2xl">
          <div className="grid grid-cols-[2rem_1fr_2rem] items-center mb-1.5">
            <span />
            <span className="text-xs font-['Bungee'] text-amber-300 flex items-center justify-center gap-1.5">
              <Armchair className="w-4 h-4 shrink-0" />
              <span>ROOM FURNITURE</span>
            </span>
            <button
              type="button"
              onClick={() => setDrawerTab('NONE')}
              className="w-8 h-8 rounded-lg flex items-center justify-center text-xs font-mono text-sky-200 hover:text-white hover:bg-white/10 cursor-pointer justify-self-end"
              aria-label="Close furniture drawer"
            >
              ✕
            </button>
          </div>
          <p className="text-[11px] text-sky-200/75 mb-2.5 text-center">
            Buy beds, cozy furniture, 3D storage crates, and powered electronics — updates live in 3D!
          </p>
          {/* Buy 3D Home Storage Box card inside Furniture Shop */}
          <div className="p-2.5 rounded-xl border bg-amber-400/10 border-amber-400/40 flex items-center justify-between gap-2 mb-2.5">
            <div className="min-w-0">
              <div className="text-xs font-bold text-white flex items-center gap-1.5 flex-wrap">
                <span>📦 3D Home Storage Box ({homeStorageBoxes.length}/{MAX_HOME_STORAGE_BOXES})</span>
                <span className="px-1.5 py-0.5 rounded bg-emerald-400/20 text-[9px] font-mono text-emerald-300">
                  {HOME_BOX_MAX_ITEMS} items/box
                </span>
              </div>
              <div className="text-[11px] text-sky-200/75 leading-tight mt-0.5">
                Physical 3D crate placed in your room ({getTotalHomeStorageUsed(homeStorageBoxes)}/{getTotalHomeStorageCapacity(homeStorageBoxes)} stored).
              </div>
            </div>
            {homeStorageBoxes.length >= MAX_HOME_STORAGE_BOXES ? (
              <button
                type="button"
                onClick={() => {
                  setDrawerTab('NONE');
                  setSelectedStorageBoxIdx(0);
                  setShowStorageModal(true);
                }}
                className="px-2.5 py-1 rounded-lg bg-emerald-500/25 text-emerald-200 text-[11px] font-semibold shrink-0 cursor-pointer"
              >
                Open Boxes
              </button>
            ) : (
              <button
                type="button"
                disabled={walletNaira < HOME_STORAGE_BOX_PRICE_NAIRA || !onBuyHomeStorageBox}
                onClick={() => {
                  const res = onBuyHomeStorageBox?.();
                  if (res) setStatusToast(res.msg);
                }}
                className="min-h-[34px] px-3 py-1 rounded-lg bg-amber-400 hover:bg-amber-300 disabled:bg-stone-700 disabled:text-stone-400 text-stone-950 text-xs font-mono font-bold shrink-0 cursor-pointer tabular-nums"
              >
                ₦{HOME_STORAGE_BOX_PRICE_NAIRA.toLocaleString()}
              </button>
            )}
          </div>
          <div className="p-2.5 rounded-xl bg-amber-500/12 border border-amber-400/35 text-[11px] text-amber-100 leading-snug space-y-2">
            <div>
              📺 <strong>Home electronics &amp; appliances</strong> moved out of this menu. Pick them up cheaper at <strong>Alaba International Market</strong> and bring them home, or order on the <strong>Kumia</strong> phone app for delivery (+45% &amp; ₦15k shipping).
            </div>
            {alabaHomeElectronicsCargo.length > 0 && onUnloadAlabaElectronicsAtHome && (
              <button
                type="button"
                onClick={() => {
                  const res = onUnloadAlabaElectronicsAtHome();
                  setStatusToast(res.msg);
                  if (res.ok && res.unloadedIds.length > 0) {
                    setFurnitureIds((prev) => Array.from(new Set([...prev, ...res.unloadedIds])));
                    setSelectedFurnitureKey(res.unloadedIds[0]);
                    setDrawerTab('NONE');
                    setIsArrangeMode(true);
                    soundEngine.playUpgradeChime();
                  }
                }}
                className="w-full min-h-[38px] px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-stone-950 font-black text-xs cursor-pointer"
              >
                📦 Unload {alabaHomeElectronicsCargo.length} Alaba Electronic{alabaHomeElectronicsCargo.length === 1 ? '' : 's'} from Trunk
              </button>
            )}
          </div>
          <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
            {HOME_FURNITURE_ONLY.map((item) => {
              const isOwned = furnitureIds.includes(item.id);
              const missingDeskPrereq =
                item.id === 'desktop_pc_setup' && !furnitureIds.includes('desk_chair_set');
              return (
                <div
                  key={item.id}
                  className={`p-2.5 rounded-xl border flex items-center justify-between gap-2 ${
                    isOwned
                      ? 'bg-emerald-500/15 border-emerald-400/45'
                      : 'bg-[#111836] border-white/10'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-white flex items-center gap-1.5 flex-wrap">
                      <span>{item.name}</span>
                      {item.wattageUnits ? (
                        <span className="px-1.5 py-0.5 rounded bg-amber-400/15 border border-amber-400/30 text-[9px] font-mono text-amber-300">
                          ⚡ {item.wattageUnits}u/d
                        </span>
                      ) : (
                        <span className="px-1.5 py-0.5 rounded bg-sky-400/15 border border-sky-400/25 text-[9px] font-mono text-sky-300">
                          🪑 Furniture
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] text-sky-200/75 leading-tight mt-0.5">{item.perk}</div>
                  </div>
                  {isOwned ? (
                    <span className="px-2.5 py-1 rounded-lg bg-emerald-500/20 text-emerald-300 text-[11px] font-semibold shrink-0">
                      Placed
                    </span>
                  ) : missingDeskPrereq ? (
                    <button
                      type="button"
                      onClick={() => handleBuyFurniture(item)}
                      className="min-h-[34px] px-2.5 py-1 rounded-lg bg-stone-700 text-amber-200 border border-amber-400/40 text-[10px] font-bold shrink-0 cursor-pointer"
                    >
                      Need Desk Set
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={walletNaira < item.priceNaira}
                      onClick={() => handleBuyFurniture(item)}
                      className="min-h-[34px] px-3 py-1 rounded-lg bg-amber-400 hover:bg-amber-300 disabled:bg-stone-700 disabled:text-stone-400 text-stone-950 text-xs font-mono font-bold shrink-0 cursor-pointer tabular-nums"
                    >
                      ₦{item.priceNaira.toLocaleString()}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* WALL PAINT CUSTOMIZATION DRAWER (10 OPTIONS: 2 COLORS x 5 CHOICES) */}
      {drawerTab === 'PAINT' && (
        <div className="absolute top-[calc(max(10px,env(safe-area-inset-top,10px))+4.25rem)] left-1/2 -translate-x-1/2 z-50 w-[min(25rem,calc(100vw-1.5rem))] max-h-[calc(100dvh-12rem)] overflow-y-auto bg-[#161E42]/96 backdrop-blur-md border border-emerald-400/45 rounded-2xl p-4 shadow-2xl space-y-3.5">
          <div className="grid grid-cols-[2rem_1fr_2rem] items-center">
            <span />
            <span className="text-xs font-['Bungee'] text-emerald-300 flex items-center justify-center gap-1.5">
              <Paintbrush className="w-4 h-4 shrink-0" />
              <span>HOUSE PAINT (10)</span>
            </span>
            <button
              type="button"
              onClick={() => setDrawerTab('NONE')}
              className="w-8 h-8 rounded-lg flex items-center justify-center text-xs font-mono text-sky-200 hover:text-white hover:bg-white/10 cursor-pointer justify-self-end"
              aria-label="Close paint drawer"
            >
              ✕
            </button>
          </div>
          <p className="text-[11px] text-sky-200/75 text-center">
            Pick your <strong>Main Wall Color (5)</strong> and <strong>Trim &amp; Accent Color (5)</strong> — updates your 3D rooms live!
          </p>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-[11px] font-bold text-sky-100">
              <span>1. Main Wall Paint</span>
              <span className="font-mono text-[10px] text-emerald-300">
                {HOME_WALL_PAINT_CHOICES.find((c) => c.hex.toLowerCase() === homeWallColor.toLowerCase())?.label || 'Custom'}
              </span>
            </div>
            <div className="grid grid-cols-5 gap-1.5">
              {HOME_WALL_PAINT_CHOICES.map((opt) => {
                const selected = homeWallColor.toLowerCase() === opt.hex.toLowerCase();
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      onChangeHousePaint?.(opt.hex, homeTrimColor);
                      soundEngine.playCoin();
                      setStatusToast(`🎨 Wall paint changed to ${opt.label}!`);
                    }}
                    className={`p-1.5 rounded-xl border flex flex-col items-center gap-1 cursor-pointer transition-all ${
                      selected
                        ? 'bg-emerald-500/20 border-emerald-400 ring-1 ring-emerald-300'
                        : 'bg-[#111836] border-white/10 hover:border-white/35'
                    }`}
                    title={opt.label}
                  >
                    <span
                      className="w-8 h-8 rounded-lg border border-black/25 shadow-inner flex items-center justify-center"
                      style={{ backgroundColor: opt.hex }}
                    >
                      {selected && <Check className="w-4 h-4 text-stone-900 stroke-[3]" />}
                    </span>
                    <span className="text-[9px] font-semibold text-sky-100 leading-tight text-center truncate w-full">
                      {opt.label.split(' ').pop()}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-[11px] font-bold text-sky-100">
              <span>2. Trim &amp; Baseboard Color</span>
              <span className="font-mono text-[10px] text-amber-300">
                {HOME_TRIM_PAINT_CHOICES.find((c) => c.hex.toLowerCase() === homeTrimColor.toLowerCase())?.label || 'Custom'}
              </span>
            </div>
            <div className="grid grid-cols-5 gap-1.5">
              {HOME_TRIM_PAINT_CHOICES.map((opt) => {
                const selected = homeTrimColor.toLowerCase() === opt.hex.toLowerCase();
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      onChangeHousePaint?.(homeWallColor, opt.hex);
                      soundEngine.playCoin();
                      setStatusToast(`🖌️ Trim accent changed to ${opt.label}!`);
                    }}
                    className={`p-1.5 rounded-xl border flex flex-col items-center gap-1 cursor-pointer transition-all ${
                      selected
                        ? 'bg-amber-500/20 border-amber-400 ring-1 ring-amber-300'
                        : 'bg-[#111836] border-white/10 hover:border-white/35'
                    }`}
                    title={opt.label}
                  >
                    <span
                      className="w-8 h-8 rounded-lg border border-white/25 shadow-inner flex items-center justify-center"
                      style={{ backgroundColor: opt.hex }}
                    >
                      {selected && <Check className="w-4 h-4 text-white stroke-[3]" />}
                    </span>
                    <span className="text-[9px] font-semibold text-sky-100 leading-tight text-center truncate w-full">
                      {opt.label.split(' ').pop()}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* POWER BAND & SOLAR DRAWER */}
      {drawerTab === 'POWER' && (
        <div className="absolute top-[calc(max(10px,env(safe-area-inset-top,10px))+4.25rem)] left-1/2 -translate-x-1/2 z-50 w-[min(25rem,calc(100vw-1.5rem))] max-h-[calc(100dvh-12rem)] overflow-y-auto bg-[#161E42]/96 backdrop-blur-md border border-amber-400/45 rounded-2xl p-4 shadow-2xl space-y-3">
          <div className="grid grid-cols-[2rem_1fr_2rem] items-center">
            <span />
            <span className="text-xs font-['Bungee'] text-amber-300 flex items-center justify-center gap-1.5">
              {isSolarPowered ? <Sun className="w-4 h-4 text-emerald-300 shrink-0" /> : <Zap className="w-4 h-4 shrink-0" />}
              <span>LIGHT POWER &amp; SOLAR</span>
            </span>
            <button
              type="button"
              onClick={() => setDrawerTab('NONE')}
              className="w-8 h-8 rounded-lg flex items-center justify-center text-xs font-mono text-sky-200 hover:text-white hover:bg-white/10 cursor-pointer justify-self-end"
              aria-label="Close power drawer"
            >
              ✕
            </button>
          </div>

          {/* Live Solar Generation & Grid Status Widget */}
          <div className="p-3 rounded-xl bg-gradient-to-r from-[#0e1938] to-[#0f2634] border border-emerald-400/35 space-y-2">
            <div className="flex items-center justify-between gap-2 text-[11px]">
              <span className="font-bold text-emerald-300 flex items-center gap-1.5">
                <Sun className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                <span>
                  {powerSummary.solarTier > 0
                    ? `Battery: ${Math.round(powerSummary.solarBatteryPercent ?? gameState.solarBatteryPercent ?? 100)}% (${(powerSummary.batteryStoredKwh ?? 0).toFixed(1)}/${powerSummary.batteryCapacityKwh.toFixed(1)} kWh)`
                    : 'No Solar Installed'}
                </span>
              </span>
              <span
                className={`px-2 py-0.5 rounded-full text-[9.5px] font-mono font-bold border ${
                  powerSummary.gridOnlineNow
                    ? 'bg-amber-400/20 border-amber-300/50 text-amber-200'
                    : 'bg-rose-500/20 border-rose-400/50 text-rose-200'
                }`}
              >
                Grid: {powerSummary.gridOnlineNow ? 'ON' : 'OFF'}
              </span>
            </div>
            {powerSummary.solarTier > 0 && (
              <div className="w-full h-2 bg-stone-950 rounded-full overflow-hidden border border-white/10">
                <div
                  className={`h-full transition-all ${
                    (powerSummary.solarBatteryPercent ?? 100) <= 15
                      ? 'bg-rose-500'
                      : (powerSummary.solarBatteryPercent ?? 100) <= 45
                        ? 'bg-amber-400'
                        : 'bg-emerald-400'
                  }`}
                  style={{ width: `${Math.max(0, Math.min(100, Math.round(powerSummary.solarBatteryPercent ?? 100)))}%` }}
                />
              </div>
            )}
            <div className="text-[10px] text-sky-200/80 flex items-center justify-between">
              <span>
                Load: <strong className="text-amber-300">{(powerSummary.activeLoadKw ?? 0.35).toFixed(2)} kW</strong>
                {powerSummary.solarTier > 0 && ` · Sun: ${(powerSummary.solarGenerationKw ?? 0).toFixed(1)} kW`}
              </span>
              <span className="font-mono text-emerald-300">
                {powerSummary.solarTier > 0
                  ? `Grid OFF left: ${formatBackupDuration(powerSummary.batteryRuntimeHours ?? 0)}`
                  : `Band ${getDistrictNepaBand(PLAYER_HOUSE_LOCATIONS[unlockedTierIndex]?.locationName || 'Mushin')}`}
              </span>
            </div>

            {powerSummary.solarTier > 0 && !powerSummary.gridOnlineNow && onCollectNeighborTip && (
              <button
                type="button"
                onClick={() => {
                  if (onCollectNeighborTip()) {
                    setStatusToast('🔌 Neighbor charged phone on your Solar (+₦500 cash tip!)');
                  }
                }}
                className="w-full min-h-[32px] px-2.5 rounded-lg bg-emerald-400 hover:bg-emerald-300 text-stone-950 text-[11px] font-black cursor-pointer flex items-center justify-center gap-1.5"
              >
                <span>🔌 Neighbors Knocking: Charge Phones (+₦500 Tip)</span>
              </button>
            )}
          </div>

          {/* Phone Battery, Table Charging & Power Bank Outlet */}
          <div className="p-3 rounded-xl bg-[#111836] border border-sky-400/30 space-y-2">
            <div className="flex items-center justify-between text-[11px]">
              <span className="font-bold text-sky-200 flex items-center gap-1.5">
                {phoneLeftAtHome && phoneChargingOnTable && isPowerOnline && !phoneIssues.chargingPort ? (
                  <BatteryCharging className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                ) : (
                  <Battery className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                )}
                <span>Phone Table Charger</span>
              </span>
              <span
                className={`font-mono font-black tabular-nums ${
                  phoneBattery <= 5 ? 'text-rose-400' : phoneBattery <= 20 ? 'text-amber-300' : 'text-emerald-300'
                }`}
              >
                {phoneBattery}%{ownPowerBank ? ` · PB ${pbPercent}%` : ''}
              </span>
            </div>
            {(phoneIssues.chargingPort || phoneIssues.battery) && (
              <div className="text-[10px] text-rose-300 bg-rose-500/15 border border-rose-400/35 rounded-lg px-2 py-1">
                {phoneIssues.chargingPort
                  ? '⚠️ Charging Port damaged — cannot charge until repaired!'
                  : '⚠️ Battery degraded — charging capped at 55% until replaced.'}
              </div>
            )}
            <div className="grid grid-cols-2 gap-1.5">
              {phoneLeftAtHome ? (
                <button
                  type="button"
                  onClick={() => {
                    if (onPickUpPhoneFromTable?.()) {
                      setStatusToast(`📱 Picked up your phone (${phoneBattery}%) from table.`);
                    }
                  }}
                  className="min-h-[32px] px-2 rounded-lg bg-amber-400 hover:bg-amber-300 text-stone-950 text-[10.5px] font-black cursor-pointer"
                >
                  📱 Pick Up ({phoneBattery}%)
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    onDropPhoneOnTable?.();
                    setStatusToast(
                      phoneIssues.chargingPort
                        ? '🔌⚠️ Placed on table, but Charging Port is damaged!'
                        : isPowerOnline
                          ? '📱⚡ Charging phone on table!'
                          : '📱 Phone placed to charge (awaiting light/gen/solar).'
                    );
                  }}
                  className="min-h-[32px] px-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-stone-950 text-[10.5px] font-black cursor-pointer"
                >
                  🔌 Charge Phone
                </button>
              )}
              <button
                type="button"
                disabled={!ownPowerBank || pbPercent <= 0 || phoneLeftAtHome || phoneIssues.chargingPort || phoneBattery >= (phoneIssues.battery ? 55 : 100) || !onUsePowerBank}
                onClick={() => {
                  if (onUsePowerBank?.()) {
                    setStatusToast('🔋 Charged phone from 20,000mAh Power Bank!');
                  }
                }}
                className="min-h-[32px] px-2 rounded-lg bg-sky-400 hover:bg-sky-300 disabled:bg-stone-800 disabled:text-stone-500 text-stone-950 text-[10.5px] font-black cursor-pointer"
              >
                {phoneLeftAtHome ? 'On Table' : ownPowerBank ? '🔋 Power Bank' : 'No Power Bank'}
              </button>
            </div>
          </div>

          <div
            className={`p-3 rounded-xl border flex items-center justify-between gap-2 ${
              isSolarPowered
                ? 'bg-emerald-500/15 border-emerald-400/45 text-emerald-200'
                : isGenPowered
                ? 'bg-amber-500/20 border-amber-400/60 text-amber-100'
                : isPowerOnline
                ? 'bg-amber-500/15 border-amber-400/45 text-amber-100'
                : 'bg-rose-950/60 border-rose-500/50 text-rose-200'
            }`}
          >
            <div className="min-w-0">
              <div className="text-xs font-bold truncate">{powerSummary.powerSourceLabel}</div>
              <div className="text-[10px] opacity-85 mt-0.5">
                {isSolarPowered
                  ? `Stored ${(powerSummary.batteryStoredKwh ?? 0).toFixed(1)}/${powerSummary.batteryCapacityKwh.toFixed(1)} kWh · ~${formatBackupDuration(powerSummary.batteryRuntimeHours ?? 0)} Grid-OFF backup (${powerSummary.solarCoveragePercent}% bill cut)`
                  : isGenPowered
                  ? `Backup Generator running · ${homeGenFuelL.toFixed(1)}/${homeGenCapL}L (${litersToGallons(homeGenFuelL).toFixed(2)} gal)`
                  : isPowerOnline
                  ? `Band ${activePowerBand} light active · ₦${powerSummary.bandConfig.tariffPerUnitNaira}/kWh`
                  : hasHomeGen
                  ? homeGenHealth <= 10
                    ? 'Generator broke down! Service below or install Solar.'
                    : homeGenFuelL > 0.05
                    ? 'Blackout! Start your Generator below or install Solar.'
                    : 'Blackout & Generator empty! Pour Petrol Jerrycan fuel below.'
                  : 'Blackout! Buy a Home Generator below or install Solar.'}
              </div>
            </div>
          </div>

          {/* Band A / B / C / D Picker */}
          <div className="space-y-1.5">
            <div className="text-[11px] font-semibold text-sky-200">Select DisCo Tariff Band</div>
            <div className="grid grid-cols-2 gap-1.5">
              {(['A', 'B', 'C', 'D'] as PowerBandId[]).map((bId) => {
                const cfg = POWER_BAND_CONFIGS[bId];
                const selected = activePowerBand === bId;
                return (
                  <button
                    key={bId}
                    type="button"
                    onClick={() => {
                      onSelectPowerBand?.(bId);
                      setStatusToast(`⚡ Feeder switched to Band ${bId} (₦${cfg.tariffPerUnitNaira}/kWh · ~${cfg.dailyHours}h/day)`);
                    }}
                    className={`p-2 rounded-xl border text-left transition-colors cursor-pointer ${
                      selected
                        ? 'bg-amber-400 text-stone-950 border-amber-300'
                        : 'bg-[#111836] text-sky-100 border-white/10 hover:border-amber-400/50'
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs font-black">
                      <span>Band {bId}</span>
                      <span className="font-mono">₦{cfg.tariffPerUnitNaira}/u</span>
                    </div>
                    <div className={`text-[10px] mt-0.5 ${selected ? 'text-stone-900 font-semibold' : 'text-sky-200/70'}`}>
                      ~{cfg.dailyHours}h/day light
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Consumption & Monthly Bill Summary */}
          <div className="p-3 rounded-xl bg-[#111836] border border-white/10 space-y-1 text-[11px] font-mono">
            <div className="flex justify-between">
              <span className="text-sky-200/70">Base Home Load</span>
              <span className="text-white">{powerSummary.baseHomeUnits} kWh/day</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sky-200/70">Electrical Appliances</span>
              <span className="text-amber-300">+{powerSummary.applianceUnits} kWh/day</span>
            </div>
            {powerSummary.evChargingUnits > 0 && (
              <div className="flex justify-between">
                <span className="text-sky-200/70">Owned EV Charger Load</span>
                <span className="text-cyan-300">+{powerSummary.evChargingUnits} kWh/day</span>
              </div>
            )}
            <div className="flex justify-between pt-1 border-t border-white/10 font-bold">
              <span className="text-sky-100">Est. Monthly NEPA Bill</span>
              <span className={isSolarPowered ? 'text-emerald-400' : 'text-amber-300'}>
                ₦{powerSummary.effectiveMonthlyBillNaira.toLocaleString()}/mo
              </span>
            </div>
          </div>

          {/* Appliance Breakers (Save Electricity Units) */}
          {onToggleHomeAppliance && (
            <div className="p-3 rounded-xl bg-[#111836] border border-white/10 space-y-2">
              <div className="text-[11px] font-black text-sky-200 flex items-center justify-between">
                <span>⚡ APPLIANCE BREAKERS</span>
                <span className="text-[9.5px] font-mono text-sky-300/75">Save kWh units</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => onToggleHomeAppliance('lightsOn')}
                  className={`px-2.5 py-1.5 rounded-lg text-[10.5px] font-bold border cursor-pointer ${
                    lightsOn
                      ? 'bg-amber-400/20 border-amber-400/50 text-amber-200'
                      : 'bg-stone-900 border-white/10 text-stone-400'
                  }`}
                >
                  💡 Lights: {lightsOn ? 'ON' : 'OFF'}
                </button>
                {(hasStandingFan || unlockedTierIndex >= 2) && (
                  <button
                    type="button"
                    onClick={() => onToggleHomeAppliance('fansOn')}
                    className={`px-2.5 py-1.5 rounded-lg text-[10.5px] font-bold border cursor-pointer ${
                      fansOn
                        ? 'bg-sky-400/20 border-sky-400/50 text-sky-200'
                        : 'bg-stone-900 border-white/10 text-stone-400'
                    }`}
                  >
                    🌀 Fans: {fansOn ? 'ON' : 'OFF'}
                  </button>
                )}
                {(hasRoomTv || hasGamingConsole || unlockedTierIndex >= 2) && (
                  <button
                    type="button"
                    onClick={() => onToggleHomeAppliance('tvOn')}
                    className={`px-2.5 py-1.5 rounded-lg text-[10.5px] font-bold border cursor-pointer ${
                      tvOn
                        ? 'bg-indigo-400/20 border-indigo-400/50 text-indigo-200'
                        : 'bg-stone-900 border-white/10 text-stone-400'
                    }`}
                  >
                    📺 TV &amp; Console: {tvOn ? 'ON' : 'OFF'}
                  </button>
                )}
                {hasSplitAc && (
                  <button
                    type="button"
                    onClick={() => onToggleHomeAppliance('acOn')}
                    className={`px-2.5 py-1.5 rounded-lg text-[10.5px] font-bold border cursor-pointer ${
                      acOn
                        ? 'bg-cyan-400/20 border-cyan-400/50 text-cyan-200'
                        : 'bg-stone-900 border-white/10 text-stone-400'
                    }`}
                  >
                    ❄️ Split AC: {acOn ? 'ON' : 'OFF'}
                  </button>
                )}
                {hasAnyElectronics && (
                  <button
                    type="button"
                    onClick={() => onToggleHomeAppliance('electronicsOn')}
                    className={`px-2.5 py-1.5 rounded-lg text-[10.5px] font-bold border cursor-pointer ${
                      electronicsOn
                        ? 'bg-emerald-400/20 border-emerald-400/50 text-emerald-200'
                        : 'bg-stone-900 border-white/10 text-stone-400'
                    }`}
                  >
                    🔌 Electronics: {electronicsOn ? 'ON' : 'OFF'}
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Home Generator Purchase, Switch, Health & Diesel/Petrol Refuel */}
          {(() => {
            const isRikanoHome = homeGenModel === 'RIKANO_250KVA';
            const svcCost = getGeneratorServiceCost(homeGenModel);
            const rikanoSvc = isRikanoHome
              ? computeRikanoServiceStatus(gameState.dayNumber || 1, gameState.house.generatorLastServiceDay)
              : null;
            const rikanoPrice = getHomeGeneratorPrice('RIKANO_250KVA', selectedRikanoHomeTank);
            const canAffordRikano =
              gameState.walletNaira + (gameState.bankBalanceNaira ?? 0) >= rikanoPrice;
            return (
              <div className="p-3 rounded-xl bg-[#111836] border border-amber-400/35 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-black text-amber-300 flex items-center gap-1.5">
                    <Fuel className="w-3.5 h-3.5 shrink-0" />
                    <span>{isRikanoHome ? 'RIKANO 250kVA DIESEL GEN' : 'HOME GENERATOR'}</span>
                  </span>
                  {hasHomeGen && (
                    <span className="text-[10px] font-mono font-bold text-emerald-300 tabular-nums">
                      {homeGenFuelL.toFixed(1)}/{homeGenCapL}L ({litersToGallons(homeGenFuelL).toFixed(2)} gal)
                    </span>
                  )}
                </div>

                {hasHomeGen ? (
                  <>
                    <div className="text-[10px] text-sky-200/80 flex items-center justify-between gap-1">
                      <span className="truncate">{HOME_GENERATOR_MODELS[homeGenModel]?.name || 'Home Generator'}</span>
                      <span className="font-mono text-amber-200 shrink-0">
                        ~{Math.max(0, Math.floor(homeGenFuelL / (HOME_GENERATOR_MODELS[homeGenModel]?.litersPerGameHour || 0.65)))}h · {homeGenHealth}%
                      </span>
                    </div>
                    {isRikanoHome && rikanoSvc && (
                      <div className="text-[10px] font-mono flex items-center justify-between text-sky-200/85">
                        <span>Fuel: Diesel (AGO)</span>
                        <span className={rikanoSvc.isDue ? 'text-rose-400 font-black' : 'text-emerald-300'}>
                          {rikanoSvc.isDue ? '2-Mo Service DUE!' : `Service in ${rikanoSvc.daysUntilService}d`}
                        </span>
                      </div>
                    )}
                    <div className="w-full h-2.5 bg-stone-950 rounded-full overflow-hidden border border-white/10">
                      <div
                        className={`h-full transition-all ${homeGenFuelL <= 1 ? 'bg-rose-500' : 'bg-amber-400'}`}
                        style={{ width: `${Math.min(100, Math.round((homeGenFuelL / Math.max(1, homeGenCapL)) * 100))}%` }}
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-1.5">
                      <button
                        type="button"
                        disabled={!onToggleGenerator || (homeGenHealth <= 10 && !homeGenOn)}
                        onClick={() => {
                          const ok = onToggleGenerator?.();
                          if (ok) {
                            setStatusToast(homeGenOn ? '🔌 Generator turned OFF' : '🔌 Generator started!');
                          }
                        }}
                        className={`min-h-[34px] px-2.5 rounded-lg text-[11px] font-black cursor-pointer transition disabled:opacity-45 ${
                          homeGenOn
                            ? 'bg-emerald-500 hover:bg-emerald-400 text-stone-950'
                            : 'bg-amber-400 hover:bg-amber-300 text-stone-950'
                        }`}
                      >
                        {homeGenOn ? '🔌 GEN: ON' : '🔌 START GEN'}
                      </button>
                      {isRikanoHome ? (
                        <button
                          type="button"
                          onClick={onOpenPhone}
                          className="min-h-[34px] px-2.5 rounded-lg bg-sky-400 hover:bg-sky-300 text-stone-950 text-[11px] font-black cursor-pointer"
                        >
                          🛢️ ORDER DIESEL
                        </button>
                      ) : (
                        <button
                          type="button"
                          disabled={!onRefuelGeneratorWithJerrycan || homeGenFuelL >= homeGenCapL - 0.1 || !(gameState.jerrycans || []).some((j) => j.filledLiters > 0.1)}
                          onClick={() => {
                            if (onRefuelGeneratorWithJerrycan?.()) {
                              setStatusToast('⛽ Generator tank topped up from Jerrycan!');
                            }
                          }}
                          className="min-h-[34px] px-2.5 rounded-lg bg-sky-400 hover:bg-sky-300 disabled:bg-stone-800 disabled:text-stone-500 text-stone-950 text-[11px] font-black cursor-pointer"
                        >
                          🛢️ POUR JERRYCAN
                        </button>
                      )}
                    </div>
                    {(homeGenHealth < 95 || rikanoSvc?.isDue) && onServiceGenerator && (
                      <button
                        type="button"
                        onClick={() => {
                          if (onServiceGenerator('WALLET')) {
                            setStatusToast('🔧 Generator serviced back to 100% health!');
                          }
                        }}
                        className="w-full min-h-[32px] px-2.5 rounded-lg bg-stone-900 hover:bg-stone-800 border border-amber-400/40 text-amber-200 text-[10.5px] font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <Wrench className="w-3.5 h-3.5 shrink-0" />
                        <span>Service {isRikanoHome ? 'Rikano 250kVA' : 'Generator'} (₦{svcCost.toLocaleString()})</span>
                      </button>
                    )}
                    {isRikanoHome ? (
                      homeGenFuelL < homeGenCapL - 0.1 && (
                        <div className="text-[10px] text-amber-200/80">
                          Open Phone ➔ Pump app to order Diesel (AGO) in liters or gallons.
                        </div>
                      )
                    ) : (
                      !(gameState.jerrycans || []).some((j) => j.filledLiters > 0.1) &&
                      homeGenFuelL < homeGenCapL - 0.1 && (
                        <div className="text-[10px] text-amber-200/80">
                          Fill a Petrol Jerrycan at any Gas Station or use Pump app to refuel.
                        </div>
                      )
                    )}
                  </>
                ) : (
                  <div className="text-[11px] text-sky-200/80">
                    Stay powered during NEPA blackouts! Choose Petrol backup or Rikano 250kVA Lister Diesel.
                  </div>
                )}

                {onBuyGenerator && (!hasHomeGen || !isRikanoHome) && (
                  <div className="space-y-1.5 pt-1 border-t border-white/10">
                    {(!hasHomeGen || homeGenModel === 'BETTER_PASS') &&
                      (['BETTER_PASS', 'SOUNDPROOF_5KVA'] as HomeGeneratorModelId[]).map((mId) => {
                        const spec = HOME_GENERATOR_MODELS[mId];
                        const ownedThis = hasHomeGen && homeGenModel === mId;
                        if (ownedThis) return null;
                        const canAfford = (gameState.walletNaira + (gameState.bankBalanceNaira ?? 0)) >= spec.priceNaira;
                        return (
                          <button
                            key={mId}
                            type="button"
                            disabled={!canAfford}
                            onClick={() => {
                              if (onBuyGenerator(mId, 'WALLET')) {
                                setStatusToast(`🔌 Installed ${spec.name}!`);
                              }
                            }}
                            className="w-full p-2 rounded-lg bg-stone-900/90 hover:bg-stone-800 disabled:opacity-45 border border-amber-400/30 flex items-center justify-between gap-2 text-left cursor-pointer"
                          >
                            <div className="min-w-0">
                              <div className="text-[11px] font-bold text-white truncate">{spec.name}</div>
                              <div className="text-[9.5px] font-mono text-stone-400">
                                {spec.tankCapacityLiters}L ({litersToGallons(spec.tankCapacityLiters).toFixed(1)} gal) · Petrol · {spec.litersPerGameHour} L/hr
                              </div>
                            </div>
                            <span className="text-[11px] font-mono font-black text-amber-300 shrink-0">
                              ₦{spec.priceNaira.toLocaleString()}
                            </span>
                          </button>
                        );
                      })}

                    {/* Rikano 250kVA Lister Diesel Generator */}
                    <div className="p-2 rounded-lg bg-stone-900/95 border border-amber-400/40 space-y-1.5">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="text-[11px] font-black text-amber-300">Rikano Lister 250 kVA Diesel</div>
                          <div className="text-[9.5px] text-stone-400">
                            Diesel (Pump app) · 2-month (60d) service
                          </div>
                        </div>
                        <span className="text-[11px] font-mono font-black text-amber-300 shrink-0">
                          ₦{rikanoPrice.toLocaleString()}
                        </span>
                      </div>
                      <div className="grid grid-cols-3 gap-1">
                        {RIKANO_HOME_250_TANK_OPTIONS.map((opt) => (
                          <button
                            key={opt.capacityLiters}
                            type="button"
                            onClick={() => setSelectedRikanoHomeTank(opt.capacityLiters)}
                            className={`p-1 rounded border text-left cursor-pointer ${
                              selectedRikanoHomeTank === opt.capacityLiters
                                ? 'bg-amber-400/20 border-amber-400 text-white'
                                : 'bg-stone-950 border-white/10 text-stone-300'
                            }`}
                          >
                            <div className="text-[10px] font-black">{opt.capacityLiters}L</div>
                            <div className="text-[8.5px] font-mono text-amber-300">
                              ₦{(opt.priceNaira / 1_000_000).toFixed(2).replace(/\.00$/, '')}M
                            </div>
                          </button>
                        ))}
                      </div>
                      <button
                        type="button"
                        disabled={!canAffordRikano}
                        onClick={() => {
                          if (onBuyGenerator('RIKANO_250KVA', 'BANK', selectedRikanoHomeTank)) {
                            setStatusToast(`🛢️ Installed Rikano 250kVA (${selectedRikanoHomeTank}L Diesel)!`);
                          }
                        }}
                        className="w-full py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 disabled:bg-stone-800 disabled:text-stone-500 text-stone-950 text-[10.5px] font-black cursor-pointer"
                      >
                        Install Rikano 250kVA ({selectedRikanoHomeTank}L) · ₦{rikanoPrice.toLocaleString()}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })()}

          {/* EV Home Solar Charging Button */}
          {(() => {
            const hasAnyEv = ownedVehicles.some(isElectricVehicleId) || (activeVehicleId ? isElectricVehicleId(activeVehicleId) : false);
            if (!hasAnyEv) return null;
            return (
              <button
                type="button"
                disabled={!powerSummary.canEvHomeSolarCharge || !onChargeEvAtHome}
                onClick={() => {
                  onChargeEvAtHome?.();
                  setStatusToast(
                    isSolarPowered
                      ? '☀️ EV Charged via Home SolarFirst Inverter!'
                      : `⚡ EV Charged on Band ${activePowerBand} Home Line!`
                  );
                }}
                className="w-full min-h-[38px] rounded-xl bg-cyan-400 hover:bg-cyan-300 disabled:bg-stone-700 disabled:text-stone-400 text-stone-950 text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Zap className="w-4 h-4 shrink-0" />
                <span>
                  {powerSummary.canEvHomeSolarCharge
                    ? isSolarPowered
                      ? '☀️ Free Solar-Charge Active EV'
                      : `⚡ Charge Active EV (Band ${activePowerBand})`
                    : '🌑 EV Home Charge Offline (Blackout)'}
                </span>
              </button>
            );
          })()}

          {/* Wall MPPT & 1–6 Solar Battery Bank (Cheaper Lead-Acid vs Lithium) */}
          <div className="p-3 rounded-xl bg-[#111836] border border-emerald-400/35 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-black text-emerald-300">
                🔋 SOLAR BATTERY BANK &amp; WALL MPPT
              </span>
              <span className="text-[10px] font-mono font-bold text-amber-300 tabular-nums">
                {activeBatteryCount}/{MAX_SOLAR_BATTERIES} · {(powerSummary.batteryStoredKwh ?? 0).toFixed(1)}/{powerSummary.batteryCapacityKwh.toFixed(1)} kWh
              </span>
            </div>
            <p className="text-[10px] text-sky-200/80">
              {powerSummary.hasMppt
                ? `At ${(powerSummary.activeLoadKw ?? 0.35).toFixed(2)} kW current load, battery bank lasts ~${formatBackupDuration(powerSummary.batteryRuntimeHours ?? 0)} when Grid is OFF. Toggle off AC/TV to extend runtime!`
                : 'Install Solar or add 1–6 batteries to store power for NEPA blackouts. Runtime depends on your live kW load.'}
            </p>
            <div className="grid grid-cols-2 gap-1.5">
              {(['CHEAP_LEAD_ACID', 'LITHIUM'] as SolarBatteryChemistry[]).map((chem) => {
                const spec = SOLAR_BATTERY_SPECS[chem];
                const isSelected = activeBatteryType === chem;
                const nextCount = Math.min(MAX_SOLAR_BATTERIES, Math.max(1, activeBatteryCount + (isSelected ? 1 : 0)));
                const cost = spec.pricePerUnitNaira;
                const canAfford = walletNaira + bankBalanceNaira >= cost;
                const atMax = isSelected && activeBatteryCount >= MAX_SOLAR_BATTERIES;
                const unitHours = spec.kwhPerBattery / Math.max(0.08, powerSummary.activeLoadKw ?? 0.35);
                return (
                  <button
                    key={chem}
                    type="button"
                    disabled={!onUpgradeSolarBattery || atMax || !canAfford}
                    onClick={() => {
                      const targetCount = isSelected ? Math.min(MAX_SOLAR_BATTERIES, activeBatteryCount + 1) : Math.max(1, activeBatteryCount);
                      if (onUpgradeSolarBattery?.(chem, targetCount, 'WALLET')) {
                        setStatusToast(`🔋 Installed ${targetCount}/6 ${spec.shortName}!`);
                      }
                    }}
                    className={`p-2 rounded-xl border text-left transition-colors cursor-pointer disabled:opacity-45 ${
                      isSelected
                        ? 'bg-emerald-500/20 border-emerald-400 text-white'
                        : 'bg-stone-900 border-white/10 text-sky-100 hover:border-emerald-400/50'
                    }`}
                  >
                    <div className="text-[10px] font-black truncate">{chem === 'LITHIUM' ? '⚡ Lithium Rack' : '🔋 Lead-Acid'}</div>
                    <div className="text-[9px] font-mono text-emerald-300 mt-0.5">
                      {spec.kwhPerBattery}kWh (+{formatBackupDuration(unitHours)}/ea)
                    </div>
                    <div className="text-[9px] font-mono text-amber-300 mt-0.5">
                      ₦{(cost / 1000).toLocaleString()}k · {atMax ? 'MAX 6/6' : isSelected ? `+1 (${nextCount}/6)` : 'Switch'}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              setDrawerTab('NONE');
              onOpenPhone();
            }}
            className="w-full min-h-[38px] rounded-xl bg-emerald-500 hover:bg-emerald-400 text-stone-950 text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Sun className="w-4 h-4 shrink-0" />
            <span>{isSolarPowered ? 'Manage SolarFirst & MPPT in Phone' : 'Install SolarFirst in Phone (24/7 Power)'}</span>
          </button>
        </div>
      )}

      {/* SLEEP DURATION PICKER POPOVER */}
      {showSleepPicker && (
        <div className="absolute bottom-36 left-1/2 -translate-x-1/2 z-50 w-[min(23rem,calc(100vw-1.5rem))] bg-[#161E42]/96 backdrop-blur-md border border-indigo-400/50 rounded-2xl p-4 shadow-2xl">
          <div className="grid grid-cols-[2rem_1fr_2rem] items-center mb-2">
            <span />
            <div className="flex items-center justify-center gap-1.5">
              <Clock className="w-4 h-4 text-indigo-300 shrink-0" />
              <span className="text-xs font-['Bungee'] text-indigo-200">SLEEP DURATION</span>
            </div>
            <button
              type="button"
              onClick={() => setShowSleepPicker(false)}
              className="w-8 h-8 rounded-lg flex items-center justify-center text-xs font-mono text-sky-200 hover:text-white hover:bg-white/10 cursor-pointer justify-self-end"
              aria-label="Close sleep picker"
            >
              ✕
            </button>
          </div>
          <p className="text-[11px] text-sky-200/75 mb-2 tabular-nums text-center">
            {formatGameDate(gameState.dayNumber || 1, 'short')} · {gameState.shiftClockDisplay || '08:00 AM'} — Rest restores energy only. Time flows naturally.
          </p>
          <div
            className={`mb-2.5 px-2.5 py-1.5 rounded-xl border text-[10.5px] font-semibold ${
              isPowerOnline && ((hasStandingFan && fansOn) || (hasSplitAc && acOn && acSupportedBySource) || isSolarPowered)
                ? 'bg-emerald-500/15 border-emerald-400/40 text-emerald-200'
                : 'bg-amber-500/15 border-amber-400/40 text-amber-200'
            }`}
          >
            {isPowerOnline && ((hasStandingFan && fansOn) || (hasSplitAc && acOn && acSupportedBySource) || isSolarPowered)
              ? '❄️ Fan / AC powered & switched ON — Great rest clears Heat Fatigue!'
              : !isPowerOnline
              ? '🦟 No NEPA light (no fan/AC) — Long sleep triggers Heat Fatigue!'
              : (hasStandingFan && !fansOn) || (hasSplitAc && !acOn)
              ? '🥵 Fan / AC switched OFF — turn it ON in Power or tap the 3D unit!'
              : '🌡️ Room hot — Buy a Standing Fan or Split AC in Furniture, or install Solar!'}
          </div>
          <div className="grid grid-cols-2 gap-2">
            {(() => {
              const baseMins = gameState.worldMinutes ?? 480;
              const minsUntil7am = ((420 - baseMins + 1440) % 1440) || 1440;
              return [
                { label: '1 Hour', sub: '+22% Energy · -8 Heat', mins: 60, boost: 22, heatCool: 8, full: false },
                { label: '3 Hours', sub: '+52% Energy · -15 Heat', mins: 180, boost: 52, heatCool: 15, full: false },
                { label: '6 Hours', sub: '+84% Energy · -22 Heat', mins: 360, boost: 84, heatCool: 22, full: false },
                { label: 'Sleep Till 7 AM', sub: 'Rest until 07:00 AM · -25 Heat', mins: minsUntil7am, boost: 100, heatCool: 25, full: true },
              ];
            })().map((opt) => {
              const baseMins = gameState.worldMinutes ?? 480;
              const targetTotal = baseMins + opt.mins;
              const wrapped = Math.floor(targetTotal / 1440);
              const modMins = ((targetTotal % 1440) + 1440) % 1440;
              const h24 = Math.floor(modMins / 60);
              const minsPart = modMins % 60;
              const ampm = h24 >= 12 ? 'PM' : 'AM';
              const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
              const wakeLabel = `${String(h12).padStart(2, '0')}:${String(minsPart).padStart(2, '0')} ${ampm}`;
              const isNightWake = h24 >= 19 || h24 < 6;
              const tierCap = Math.min(
                100,
                (unlockedTierIndex >= 3 || hasBedUpgrade ? 100 : hasFoamMattress ? 88 : 70) +
                  (hasStandingFan && fansOn ? 8 : 0)
              );
              const hasCoolingRest =
                isPowerOnline &&
                ((hasStandingFan && fansOn) || (hasSplitAc && acOn && acSupportedBySource) || isSolarPowered);

              return (
                <button
                  key={`${opt.label}-${opt.mins}`}
                  type="button"
                  onClick={() => {
                    jumpToRoom(unlockedTierIndex >= 3 ? 'bedroom_major_studio' : 'bedroom_minor');
                    const effectiveCap =
                      opt.mins >= 120 && !hasCoolingRest
                        ? Math.min(tierCap, isPowerOnline ? 74 : 62)
                        : tierCap;
                    const finalEnergy = opt.full
                      ? Math.max(energy, effectiveCap)
                      : Math.min(effectiveCap, Math.max(energy, Math.round(energy + opt.boost)));
                    onUpdateWalletAndCred(0, 0, finalEnergy);
                    // Sleeping only restores energy & lowers heat — world clock flows naturally
                    if (streetHeat > 0) {
                      onReduceStreetHeat?.(opt.heatCool, 'Home Sleep & Lay Low');
                    }
                    if (opt.mins >= 120) {
                      if (hasCoolingRest) {
                        onSetSleepQuality?.({
                          heatFatigue: false,
                          sleepBuffUntilDay: (gameState.dayNumber || 1) + 1,
                        });
                        if (isSolarPowered || isPowerOnline) {
                          soundEngine.playUpNepaCheer();
                        }
                      } else {
                        onSetSleepQuality?.({ heatFatigue: true });
                        soundEngine.playMosquitoBuzz();
                      }
                    }
                    setShowSleepPicker(false);
                    const heatMsg = streetHeat > 0 ? ` · -${opt.heatCool} Heat` : '';
                    if (storyQuestStep === 'SAFEHOUSE_REST') {
                      onCompleteStorySafehouseRest?.();
                      setStatusToast('🪪 Rested! Drive to Mainland Motor Park to meet the Park Chairman & pay ₦5k weekly to unlock passengers.');
                    } else {
                      setStatusToast(
                        opt.mins >= 120 && !hasCoolingRest
                          ? `🦟 Rested (${Math.round(finalEnergy)}% Energy${heatMsg}) — Poor Rest / Heat Fatigue!`
                          : `❄️ Rested fresh (${Math.round(finalEnergy)}% Energy${heatMsg}) · Clock flows naturally`
                      );
                    }
                  }}
                  className="p-2.5 rounded-xl bg-[#111836] hover:bg-indigo-900/50 border border-white/12 hover:border-indigo-300/60 text-left transition-colors cursor-pointer active:scale-95 tabular-nums"
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-xs font-bold text-white">{opt.label}</span>
                    <span className="text-xs">{isNightWake ? '🌙' : '☀️'}</span>
                  </div>
                  <div className="text-[11px] font-mono text-indigo-300 mt-0.5">
                    Energy Only · No Time Skip
                  </div>
                  <div className="text-[10px] font-medium text-emerald-400 mt-0.5">{opt.sub}</div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* PHYSICAL HARDWARE PROMPT POPOVER (Tapping 3D Gen, Solar MPPT, Fan, TV, AC, or Wall Light Switch) */}
      {activeDevicePrompt && (
        <div className="absolute bottom-36 left-1/2 -translate-x-1/2 z-50 w-[min(24rem,calc(100vw-1.5rem))] bg-[#161E42]/96 backdrop-blur-md border border-amber-400/55 rounded-2xl p-4 shadow-2xl space-y-3">
          <div className="grid grid-cols-[2rem_1fr_2rem] items-center gap-2">
            <span />
            <div className="flex items-center justify-center gap-2 min-w-0">
              {activeDevicePrompt === 'GENERATOR' && <Fuel className="w-4 h-4 text-amber-300 shrink-0" />}
              {activeDevicePrompt === 'SOLAR' && <Sun className="w-4 h-4 text-emerald-300 shrink-0" />}
              {activeDevicePrompt === 'FAN' && <Wind className="w-4 h-4 text-sky-300 shrink-0" />}
              {activeDevicePrompt === 'TV' && <Tv className="w-4 h-4 text-sky-300 shrink-0" />}
              {activeDevicePrompt === 'AC' && <Snowflake className="w-4 h-4 text-cyan-300 shrink-0" />}
              {activeDevicePrompt === 'LIGHTS' && <Lightbulb className="w-4 h-4 text-amber-300 shrink-0" />}
              <span className="text-xs font-['Bungee'] text-amber-200 truncate">
                {activeDevicePrompt === 'GENERATOR' && 'OUTSIDE GENERATOR'}
                {activeDevicePrompt === 'SOLAR' && 'SOLAR INVERTER & MPPT'}
                {activeDevicePrompt === 'FAN' && 'ROOM & CEILING FANS'}
                {activeDevicePrompt === 'TV' && 'HOME TELEVISION'}
                {activeDevicePrompt === 'AC' && 'WALL SPLIT AC'}
                {activeDevicePrompt === 'LIGHTS' && 'ROOM LIGHT SWITCH'}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setActiveDevicePrompt(null)}
              className="w-8 h-8 rounded-lg flex items-center justify-center text-xs font-mono text-sky-200 hover:text-white hover:bg-white/10 cursor-pointer shrink-0 justify-self-end"
              aria-label="Close device control prompt"
            >
              ✕
            </button>
          </div>

          {activeDevicePrompt === 'GENERATOR' && (() => {
            const isRikanoHome = homeGenModel === 'RIKANO_250KVA';
            const svcCost = getGeneratorServiceCost(homeGenModel);
            const rikanoSvc = isRikanoHome
              ? computeRikanoServiceStatus(gameState.dayNumber || 1, gameState.house.generatorLastServiceDay)
              : null;
            return (
              <div className="space-y-2.5">
                <div className="p-2.5 rounded-xl bg-[#111836] border border-white/10 space-y-1.5 text-[11px]">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sky-200/80">{HOME_GENERATOR_MODELS[homeGenModel]?.name || 'Petrol Generator'}</span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold ${
                        homeGenOn && homeGenFuelL > 0.05 && homeGenHealth > 10
                          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/40'
                          : 'bg-rose-500/20 text-rose-300 border border-rose-400/40'
                      }`}
                    >
                      {homeGenOn && homeGenFuelL > 0.05 && homeGenHealth > 10 ? 'RUNNING' : 'OFF'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between font-mono text-[10.5px] text-amber-200">
                    <span>{isRikanoHome ? 'Diesel' : 'Fuel'}: {homeGenFuelL.toFixed(1)}/{homeGenCapL}L ({litersToGallons(homeGenFuelL).toFixed(2)} gal)</span>
                    <span>Health: {homeGenHealth}%</span>
                  </div>
                  {isRikanoHome && rikanoSvc && (
                    <div className="text-[10px] font-mono text-sky-300">
                      {rikanoSvc.isDue
                        ? '⚠️ 2-Month Service Overdue!'
                        : `Next 2-month service in ${rikanoSvc.daysUntilService} days`}
                    </div>
                  )}
                  <div className="w-full h-2 bg-stone-950 rounded-full overflow-hidden border border-white/10">
                    <div
                      className={`h-full transition-all ${homeGenFuelL <= 1 ? 'bg-rose-500' : 'bg-amber-400'}`}
                      style={{ width: `${Math.min(100, Math.round((homeGenFuelL / Math.max(1, homeGenCapL)) * 100))}%` }}
                    />
                  </div>
                </div>
                <button
                  type="button"
                  disabled={!onToggleGenerator || (homeGenHealth <= 10 && !homeGenOn) || genAnimTimerRef.current > 0}
                  onClick={() => {
                    // Walk to generator via the exterior door, bend & pull starter cord / flip switch, then toggle!
                    const isSingle = !showAllRoomsRef.current && unlockedTierRef.current === 0;
                    const alreadyOutside = playerPosRef.current.x <= -11.3;
                    if (!alreadyOutside) {
                      playerWaypointsRef.current = isSingle
                        ? [
                            { x: -4.9, z: 2.5 },
                            { x: -4.9, z: -3.2 },
                            { x: -12.9, z: -3.2 },
                            { x: -12.9, z: 4.55 },
                          ]
                        : [
                            { x: -5.6, z: -2.0 },
                            { x: -5.6, z: -3.2 },
                            { x: -12.9, z: -3.2 },
                            { x: -12.9, z: 4.55 },
                          ];
                    }
                    playerTargetRef.current = { x: -12.9, z: 4.55 };
                    playerPoseRef.current = { arrivePose: 'GEN_PULL', yaw: 0 };
                    genAnimTimerRef.current = 1.5;
                    genPendingToggleRef.current = true;
                    setStatusToast(
                      homeGenOn
                        ? '🔌 Walking to generator & flipping switch OFF...'
                        : '💪 Pulling generator starter cord...'
                    );
                    window.setTimeout(() => {
                      const ok = onToggleGenerator?.();
                      if (ok) {
                        setStatusToast(homeGenOn ? '🔌 Generator turned OFF' : '🔌 Generator started!');
                      }
                      playerPoseRef.current = { arrivePose: 'STAND', yaw: 0 };
                    }, 1500);
                  }}
                  className={`w-full min-h-[40px] rounded-xl text-xs font-black flex items-center justify-center gap-2 cursor-pointer transition disabled:opacity-45 ${
                    homeGenOn
                      ? 'bg-rose-500 hover:bg-rose-400 text-white'
                      : 'bg-emerald-400 hover:bg-emerald-300 text-stone-950'
                  }`}
                >
                  <Power className="w-4 h-4 shrink-0" />
                  <span>{homeGenOn ? 'TURN GENERATOR OFF' : 'START GENERATOR (PULL ROPE / KEY)'}</span>
                </button>
                <div className="grid grid-cols-2 gap-1.5">
                  {isRikanoHome ? (
                    <button
                      type="button"
                      onClick={() => {
                        setActiveDevicePrompt(null);
                        onOpenPhone();
                      }}
                      className="min-h-[34px] px-2 rounded-xl bg-sky-400 hover:bg-sky-300 text-stone-950 text-[11px] font-black cursor-pointer"
                    >
                      🛢️ Order Diesel (Pump)
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={!onRefuelGeneratorWithJerrycan || homeGenFuelL >= homeGenCapL - 0.1 || !(gameState.jerrycans || []).some((j) => j.filledLiters > 0.1)}
                      onClick={() => {
                        if (onRefuelGeneratorWithJerrycan?.()) {
                          setStatusToast('⛽ Poured petrol from Jerrycan into Generator!');
                        }
                      }}
                      className="min-h-[34px] px-2 rounded-xl bg-sky-400 hover:bg-sky-300 disabled:bg-stone-800 disabled:text-stone-500 text-stone-950 text-[11px] font-black cursor-pointer"
                    >
                      🛢️ Pour Jerrycan
                    </button>
                  )}
                  <button
                    type="button"
                    disabled={!onServiceGenerator || (homeGenHealth >= 95 && !rikanoSvc?.isDue)}
                    onClick={() => {
                      if (onServiceGenerator?.('WALLET')) {
                        setStatusToast('🔧 Generator serviced to 100%!');
                      }
                    }}
                    className="min-h-[34px] px-2 rounded-xl bg-stone-800 hover:bg-stone-700 disabled:opacity-45 border border-amber-400/40 text-amber-200 text-[11px] font-bold cursor-pointer"
                  >
                    🔧 Service (₦{(svcCost / 1000).toFixed(0)}k)
                  </button>
                </div>
              </div>
            );
          })()}

          {activeDevicePrompt === 'SOLAR' && (
            <div className="space-y-2.5">
              <div className="p-2.5 rounded-xl bg-[#111836] border border-emerald-400/30 space-y-1 text-[11px]">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sky-200/80">
                    {activeBatteryCount}/6 {activeBatteryType === 'LITHIUM' ? 'LiFePO4' : 'Lead-Acid'} · {(powerSummary.batteryStoredKwh ?? 0).toFixed(1)}/{powerSummary.batteryCapacityKwh.toFixed(1)} kWh ({Math.round(powerSummary.solarBatteryPercent ?? 100)}%)
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold ${
                      resolvedInverterOn
                        ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/40'
                        : 'bg-amber-500/20 text-amber-300 border border-amber-400/40'
                    }`}
                  >
                    {resolvedInverterOn ? 'INVERTER ON' : 'INVERTER OFF'}
                  </span>
                </div>
                <div className="text-[10.5px] text-sky-200/75">
                  Load: {(powerSummary.activeLoadKw ?? 0.35).toFixed(2)} kW · Grid: {powerSummary.gridOnlineNow ? 'ON' : `OFF (~${formatBackupDuration(powerSummary.batteryRuntimeHours ?? 0)} left)`}
                </div>
              </div>
              {solarBootProgress !== null && (
                <div className="p-2.5 rounded-xl bg-emerald-950/80 border border-emerald-400/60 space-y-1.5">
                  <div className="flex items-center justify-between text-[10.5px] font-mono font-bold text-emerald-200">
                    <span>⚡ Booting Solar Inverter...</span>
                    <span>{solarBootProgress}%</span>
                  </div>
                  <div className="w-full h-2.5 bg-stone-950 rounded-full overflow-hidden border border-emerald-400/30">
                    <div
                      className="h-full bg-gradient-to-r from-amber-400 via-emerald-400 to-cyan-400 transition-all duration-100"
                      style={{ width: `${solarBootProgress}%` }}
                    />
                  </div>
                </div>
              )}
              <button
                type="button"
                disabled={!onToggleSolarInverter || !activeSolarPkgId || solarBootProgress !== null}
                onClick={() => {
                  if (resolvedInverterOn) {
                    if (onToggleSolarInverter?.()) {
                      setStatusToast('🔋 Solar Inverter switched OFF — home falls back to NEPA / Gen');
                    }
                    return;
                  }
                  // 5-second Solar/Inverter booting sequence
                  if (solarBootTimerRef.current) window.clearInterval(solarBootTimerRef.current);
                  setSolarBootProgress(0);
                  const startedAt = Date.now();
                  const durationMs = 5000;
                  setStatusToast('☀️ Booting Solar MPPT & Pure Sine Inverter (5s)...');
                  solarBootTimerRef.current = window.setInterval(() => {
                    const pct = Math.min(100, Math.round(((Date.now() - startedAt) / durationMs) * 100));
                    setSolarBootProgress(pct);
                    if (pct >= 100) {
                      if (solarBootTimerRef.current) {
                        window.clearInterval(solarBootTimerRef.current);
                        solarBootTimerRef.current = null;
                      }
                      setSolarBootProgress(null);
                      if (onToggleSolarInverter?.()) {
                        soundEngine.playUpgradeChime();
                        setStatusToast('☀️ Solar Inverter online — 24/7 backup active!');
                      }
                    }
                  }, 100);
                }}
                className={`w-full min-h-[40px] rounded-xl text-xs font-black flex items-center justify-center gap-2 cursor-pointer transition disabled:opacity-45 ${
                  resolvedInverterOn
                    ? 'bg-amber-400 hover:bg-amber-300 text-stone-950'
                    : 'bg-emerald-400 hover:bg-emerald-300 text-stone-950'
                }`}
              >
                <Power className="w-4 h-4 shrink-0" />
                <span>
                  {solarBootProgress !== null
                    ? `BOOTING (${solarBootProgress}%)...`
                    : resolvedInverterOn
                    ? 'TURN SOLAR INVERTER OFF'
                    : 'TURN SOLAR INVERTER ON (5s BOOT)'}
                </span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveDevicePrompt(null);
                  setDrawerTab('POWER');
                }}
                className="w-full min-h-[34px] rounded-xl bg-[#1E2958] hover:bg-[#283670] border border-white/15 text-[11px] font-semibold text-sky-100 cursor-pointer"
              >
                🔋 Manage Batteries &amp; Tariff Band
              </button>
            </div>
          )}

          {activeDevicePrompt === 'FAN' && (
            <div className="space-y-2.5">
              <div className="p-2.5 rounded-xl bg-[#111836] border border-white/10 text-[11px] space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-sky-200/80">Power Feed</span>
                  <span className={isPowerOnline ? 'text-emerald-300 font-bold' : 'text-rose-300 font-bold'}>
                    {isPowerOnline ? powerSummary.powerSourceLabel : 'No Power (Blackout)'}
                  </span>
                </div>
                <div className="text-[10.5px] text-sky-200/75">
                  {fansOn && isPowerOnline
                    ? '🌀 Fan blades spinning — cools room during sleep!'
                    : !isPowerOnline
                    ? '🌑 Turn on Generator, Solar Inverter, or wait for NEPA to spin fans.'
                    : '⏸️ Fan switch is OFF (saves daily power units).'}
                </div>
              </div>
              <button
                type="button"
                disabled={!onToggleHomeAppliance}
                onClick={() => {
                  if (onToggleHomeAppliance?.('fansOn')) {
                    setStatusToast(fansOn ? '🌀 Fans turned OFF' : '🌀 Fans turned ON');
                  }
                }}
                className={`w-full min-h-[40px] rounded-xl text-xs font-black flex items-center justify-center gap-2 cursor-pointer transition ${
                  fansOn
                    ? 'bg-rose-500 hover:bg-rose-400 text-white'
                    : 'bg-emerald-400 hover:bg-emerald-300 text-stone-950'
                }`}
              >
                <Power className="w-4 h-4 shrink-0" />
                <span>{fansOn ? 'SWITCH FANS OFF' : 'SWITCH FANS ON'}</span>
              </button>
            </div>
          )}

          {activeDevicePrompt === 'TV' && (() => {
            const wifiLive = isHomeBroadbandActive(homeBroadband, gameState.dayNumber || 1, isPowerOnline);
            const hasStreamInternet = wifiLive || mobileDataMb > 0;
            const hexflixShows = ['Naija Noir: Eko Nights', 'Lagos Hustle Originals', 'Super Eagles UCL Replay'];
            const currentShow = hexflixShows[hexflixShowIdx % hexflixShows.length];
            return (
              <div className="space-y-2.5">
                <div className="p-2.5 rounded-xl bg-[#111836] border border-white/10 text-[11px] space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-sky-200/80">Smart TV Network</span>
                    <span className={wifiLive ? 'text-emerald-300 font-bold' : mobileDataMb > 0 ? 'text-amber-300 font-bold' : 'text-rose-400 font-bold'}>
                      {wifiLive
                        ? `${homeBroadband?.provider === 'MOONLINK' ? 'Moonlink Dish' : 'Fiber2 Wi-Fi'} (${homeBroadband?.remainingGb.toFixed(1)} GB)`
                        : mobileDataMb > 0
                          ? `Hotspot ${MOBILE_CARRIERS[mobileCarrierId].name} (${formatMbCompact(mobileDataMb)})`
                          : 'OFFLINE (0 MB)'}
                    </span>
                  </div>
                  <div className="text-[10.5px] text-sky-200/75">
                    {!isPowerOnline
                      ? '🌑 Restore power (NEPA, Generator, or Solar) to run the Smart TV.'
                      : wifiLive
                        ? '📡 Broadband Wi-Fi active — stream Hexflix HD or watch local cable.'
                        : '📺 Local Digital TV ready — connect Wi-Fi or hotspot to stream Hexflix.'}
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    disabled={!onToggleHomeAppliance}
                    onClick={() => {
                      if (onToggleHomeAppliance?.('tvOn')) {
                        if (tvOn) setHexflixStreaming(false);
                        setStatusToast(tvOn ? '📺 TV turned OFF' : '📺 TV turned ON');
                      }
                    }}
                    className={`min-h-[36px] px-2 rounded-xl text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer transition ${
                      tvOn
                        ? 'bg-rose-500 hover:bg-rose-400 text-white'
                        : 'bg-emerald-400 hover:bg-emerald-300 text-stone-950'
                    }`}
                  >
                    <Power className="w-3.5 h-3.5 shrink-0" />
                    <span>{tvOn ? 'TV OFF' : 'TV ON'}</span>
                  </button>
                  <button
                    type="button"
                    disabled={!isPowerOnline || !canWatchTv}
                    onClick={() => {
                      if (!tvOn) {
                        onToggleHomeAppliance?.('tvOn');
                      }
                      if (streetHeat > 0) {
                        onReduceStreetHeat?.(5, 'Stay Indoors & Lay Low');
                      }
                      setActiveDevicePrompt(null);
                      triggerTvAction();
                    }}
                    className="min-h-[36px] px-2 rounded-xl bg-sky-400 hover:bg-sky-300 disabled:bg-stone-800 disabled:text-stone-500 text-stone-950 text-xs font-black cursor-pointer"
                  >
                    📺 Live TV (+30 Fun)
                  </button>
                </div>

                {/* Hexflix Smart TV Streaming Section */}
                {!hasStreamInternet ? (
                  <NoDataPromptBanner
                    title={`No Data — Hexflix Smart TV (${DATA_BURN_RATES_MB.HEXFLIX_TV_PER_MIN} MB/min)`}
                    onTopUp={
                      onOpenBroadbandSettings
                        ? () => {
                            setActiveDevicePrompt(null);
                            onOpenBroadbandSettings();
                          }
                        : undefined
                    }
                  />
                ) : (
                  <div className="p-2.5 rounded-xl bg-rose-950/35 border border-rose-500/40 space-y-2">
                    <div className="flex items-center justify-between gap-2 text-[11px]">
                      <span className="font-black text-rose-200 flex items-center gap-1 truncate">
                        <Film className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                        <span className="truncate">Hexflix: {currentShow}</span>
                      </span>
                      <span className="text-[10px] font-mono text-amber-300 shrink-0">
                        {DATA_BURN_RATES_MB.HEXFLIX_TV_PER_MIN} MB/min
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled={!isPowerOnline || !canWatchTv}
                        onClick={() => {
                          if (!tvOn) onToggleHomeAppliance?.('tvOn');
                          const next = !hexflixStreaming;
                          setHexflixStreaming(next);
                          if (next && streetHeat > 0) {
                            onReduceStreetHeat?.(3, 'Binge Hexflix Indoors');
                          }
                          setStatusToast(
                            next
                              ? `🎬 Streaming "${currentShow}" on Hexflix (${DATA_BURN_RATES_MB.HEXFLIX_TV_PER_MIN} MB/min)`
                              : '⏸️ Paused Hexflix Smart TV'
                          );
                        }}
                        className={`flex-1 min-h-[34px] px-2.5 rounded-xl text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer disabled:bg-stone-800 disabled:text-stone-500 ${
                          hexflixStreaming
                            ? 'bg-amber-400 hover:bg-amber-300 text-stone-950'
                            : 'bg-rose-600 hover:bg-rose-500 text-white'
                        }`}
                      >
                        {hexflixStreaming ? (
                          <>
                            <Pause className="w-3.5 h-3.5" />
                            <span>Pause Hexflix</span>
                          </>
                        ) : (
                          <>
                            <Play className="w-3.5 h-3.5" />
                            <span>Stream Hexflix (+Fun)</span>
                          </>
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => setHexflixShowIdx((i) => (i + 1) % hexflixShows.length)}
                        className="min-h-[34px] px-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-[11px] font-bold text-white cursor-pointer"
                      >
                        Next
                      </button>
                    </div>
                  </div>
                )}

                {!wifiLive && onOpenBroadbandSettings && isPowerOnline && (
                  <div className="flex items-center justify-between pt-1 border-t border-white/10 text-[10px]">
                    <span className="text-stone-400">Need home broadband for Laptop &amp; Smart TV?</span>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveDevicePrompt(null);
                        onOpenBroadbandSettings();
                      }}
                      className="text-sky-300 underline cursor-pointer"
                    >
                      Install Wi-Fi
                    </button>
                  </div>
                )}
              </div>
            );
          })()}

          {activeDevicePrompt === 'AC' && hasSplitAc && (
            <div className="space-y-2.5">
              <div className="p-2.5 rounded-xl bg-[#111836] border border-white/10 text-[11px] space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-sky-200/80">Split Inverter AC</span>
                  <span
                    className={
                      acOn && acSupportedBySource
                        ? 'text-cyan-300 font-bold'
                        : acOn && isGenPowered && homeGenModel === 'BETTER_PASS'
                        ? 'text-amber-300 font-bold'
                        : 'text-rose-300 font-bold'
                    }
                  >
                    {acOn && acSupportedBySource
                      ? '❄️ COOLING ON'
                      : acOn && isGenPowered && homeGenModel === 'BETTER_PASS'
                      ? '⚠️ LOW VOLTAGE'
                      : !isPowerOnline
                      ? 'NO POWER'
                      : 'AC OFF'}
                  </span>
                </div>
                <div className="text-[10.5px] text-sky-200/75">
                  {isGenPowered && homeGenModel === 'BETTER_PASS'
                    ? '⚡ "I Better Pass My Neighbor" cannot power a Split AC — switch to NEPA Grid, 5kVA Soundproof Gen, or Solar!'
                    : acOn && isPowerOnline
                    ? '❄️ Ice-cold bedroom airflow clears Lagos Heat Fatigue on rest.'
                    : 'Switch AC ON when powered for crisp cooling rest.'}
                </div>
              </div>
              <button
                type="button"
                disabled={!onToggleHomeAppliance}
                onClick={() => {
                  if (onToggleHomeAppliance?.('acOn')) {
                    setStatusToast(acOn ? '❄️ Split AC turned OFF' : '❄️ Split AC turned ON');
                  }
                }}
                className={`w-full min-h-[40px] rounded-xl text-xs font-black flex items-center justify-center gap-2 cursor-pointer transition ${
                  acOn
                    ? 'bg-rose-500 hover:bg-rose-400 text-white'
                    : 'bg-cyan-400 hover:bg-cyan-300 text-stone-950'
                }`}
              >
                <Power className="w-4 h-4 shrink-0" />
                <span>{acOn ? 'TURN SPLIT AC OFF' : 'TURN SPLIT AC ON'}</span>
              </button>
            </div>
          )}

          {activeDevicePrompt === 'LIGHTS' && (
            <div className="space-y-2.5">
              <div className="p-2.5 rounded-xl bg-[#111836] border border-white/10 text-[11px] space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-sky-200/80">Wall Switch &amp; Globes</span>
                  <span className={isPowerOnline && lightsOn ? 'text-amber-300 font-bold' : 'text-stone-400 font-bold'}>
                    {isPowerOnline && lightsOn ? '💡 LIGHTS ON' : !isPowerOnline ? '🌑 NO POWER' : 'SWITCHED OFF'}
                  </span>
                </div>
                <div className="text-[10.5px] text-sky-200/75">
                  {isPowerOnline
                    ? lightsOn
                      ? 'Wall globes & bedside lamps illuminated.'
                      : 'Switch is OFF — room dimmed.'
                    : 'No electricity right now — start Generator, Solar Inverter, or wait for NEPA.'}
                </div>
              </div>
              <button
                type="button"
                disabled={!onToggleHomeAppliance}
                onClick={() => {
                  if (onToggleHomeAppliance?.('lightsOn')) {
                    setStatusToast(lightsOn ? '🌑 Room lights switched OFF' : '💡 Room lights switched ON');
                  }
                }}
                className={`w-full min-h-[40px] rounded-xl text-xs font-black flex items-center justify-center gap-2 cursor-pointer transition ${
                  lightsOn
                    ? 'bg-stone-700 hover:bg-stone-600 text-white'
                    : 'bg-amber-400 hover:bg-amber-300 text-stone-950'
                }`}
              >
                <Lightbulb className="w-4 h-4 shrink-0" />
                <span>{lightsOn ? 'SWITCH LIGHTS OFF' : 'SWITCH LIGHTS ON'}</span>
              </button>
            </div>
          )}
        </div>
      )}

      {/* MINIMAL CANVAS VIEWPORT CONTROLS (Max 3 controls: Roof Toggle, Fit/Reset, Zoom -/+) */}
      <div className="absolute right-2.5 sm:right-3 top-[6.25rem] z-30 pointer-events-auto flex flex-col items-end gap-1.5">
        <button
          type="button"
          onClick={() => {
            const idx = HOUSE_VIEW_MODES.findIndex((m) => m.id === houseViewMode);
            const next = HOUSE_VIEW_MODES[(idx + 1) % HOUSE_VIEW_MODES.length];
            setHouseViewMode(next.id);
            setStatusToast(`🏠 House View: ${next.label}`);
          }}
          className={`h-8 px-2.5 rounded-xl border text-[10.5px] font-semibold flex items-center gap-1 shadow-lg whitespace-nowrap cursor-pointer transition-colors ${
            houseViewMode === 'FULL_ROOF'
              ? 'bg-rose-500/90 text-white border-rose-300'
              : houseViewMode === 'LOW_WALLS'
              ? 'bg-sky-500/90 text-stone-950 border-sky-300'
              : houseViewMode === 'NO_WALLS'
              ? 'bg-emerald-400 text-stone-950 border-emerald-200'
              : 'bg-[#161E42]/92 hover:bg-[#232F63] border-white/15 text-sky-100'
          }`}
          title="Cycle Roof & Wall Cutaway (Full Roof -> No Roof -> Less Walls -> No Walls)"
        >
          <Layers className="w-3.5 h-3.5 shrink-0" />
          <span>{HOUSE_VIEW_MODES.find((m) => m.id === houseViewMode)?.shortLabel || 'No Roof'}</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setRoomFilterMode('ALL');
            setTappedContext(null);
            resetIsoCamera();
          }}
          className="h-8 px-2.5 rounded-xl bg-[#161E42]/92 hover:bg-[#232F63] border border-white/15 text-amber-300 text-[10.5px] font-semibold flex items-center gap-1 shadow-lg cursor-pointer"
          title="Fit & Center Full House"
          aria-label="Fit & Center Full House"
        >
          <RotateCcw className="w-3.5 h-3.5 shrink-0" />
          <span>Fit</span>
        </button>

        <div className="h-8 rounded-xl bg-[#161E42]/92 border border-white/15 shadow-lg flex items-center overflow-hidden">
          <button
            type="button"
            onClick={() => adjustCameraZoom(-0.45)}
            className="w-8 h-full hover:bg-[#232F63] text-sky-100 flex items-center justify-center cursor-pointer"
            title="Zoom Out"
            aria-label="Zoom Out"
          >
            <ZoomOut className="w-3.5 h-3.5" />
          </button>
          <div className="w-px h-4 bg-white/15" />
          <button
            type="button"
            onClick={() => adjustCameraZoom(0.45)}
            className="w-8 h-full hover:bg-[#232F63] text-sky-100 flex items-center justify-center cursor-pointer"
            title="Zoom In"
            aria-label="Zoom In"
          >
            <ZoomIn className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* ARRANGE FURNITURE, SOLAR, INTERNET & UNPLACED ITEMS FLOATING BAR */}
      {(isArrangeMode || unplacedHomeItems.length > 0) && (
        <div className="absolute top-28 left-1/2 -translate-x-1/2 z-50 w-[min(27rem,calc(100vw-3rem))] bg-[#0F172A]/95 backdrop-blur-md border border-cyan-400/55 rounded-2xl p-2.5 shadow-2xl flex flex-col gap-2">
          {unplacedHomeItems.length > 0 && (
            <div className="space-y-1.5 border-b border-white/10 pb-2">
              <div className="flex items-center justify-between text-[11px]">
                <span className="font-black text-amber-300">
                  📦 Unplaced Purchases ({unplacedHomeItems.length}) — Tap an item, then tap floor to place
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {unplacedHomeItems.map((uKey) => {
                  const label =
                    movableItemsRef.current[uKey]?.label ||
                    HOME_FURNITURE_CATALOG.find((f) => f.id === uKey)?.name ||
                    uKey;
                  const activeSel = isArrangeMode && selectedFurnitureKey === uKey;
                  return (
                    <button
                      key={uKey}
                      type="button"
                      onClick={() => {
                        setDrawerTab('NONE');
                        setShowHouseTools(false);
                        setIsArrangeMode(true);
                        setSelectedFurnitureKey(uKey);
                        setStatusToast(`📦 Selected ${label} — tap any unlocked room floor to place it!`);
                      }}
                      className={`px-2.5 py-1 rounded-lg text-[10.5px] font-bold border cursor-pointer transition-colors ${
                        activeSel
                          ? 'bg-amber-400 text-stone-950 border-amber-200'
                          : 'bg-amber-500/18 hover:bg-amber-500/30 text-amber-200 border-amber-400/40'
                      }`}
                    >
                      + Place {label}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {isArrangeMode && (
            <>
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-black text-cyan-300 flex items-center gap-1.5 truncate">
                  <Move className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">
                    {selectedFurnitureKey
                      ? `Placing: ${movableItemsRef.current[selectedFurnitureKey]?.label || selectedFurnitureKey}`
                      : 'Tap any furniture, Solar, Router, or Laptop'}
                  </span>
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setIsArrangeMode(false);
                    setSelectedFurnitureKey(null);
                  }}
                  className="px-2.5 py-1 rounded-lg bg-emerald-400 hover:bg-emerald-300 text-stone-950 font-black text-[11px] shrink-0 cursor-pointer"
                >
                  ✓ Done
                </button>
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  disabled={!selectedFurnitureKey}
                  onClick={rotateSelectedFurniture}
                  className="flex-1 min-h-[30px] px-2.5 rounded-lg bg-cyan-500/20 hover:bg-cyan-500/30 disabled:opacity-40 border border-cyan-400/40 text-cyan-200 text-[11px] font-bold flex items-center justify-center gap-1 cursor-pointer"
                >
                  <RotateCw className="w-3.5 h-3.5" />
                  <span>Rotate 90°</span>
                </button>
                <button
                  type="button"
                  disabled={!selectedFurnitureKey}
                  onClick={resetSelectedFurniture}
                  className="min-h-[30px] px-2.5 rounded-lg bg-white/10 hover:bg-white/20 disabled:opacity-40 text-sky-100 text-[11px] font-semibold cursor-pointer"
                >
                  ↺ Reset Item
                </button>
                <button
                  type="button"
                  onClick={resetAllFurnitureLayout}
                  className="min-h-[30px] px-2.5 rounded-lg bg-rose-500/20 hover:bg-rose-500/30 border border-rose-400/35 text-rose-200 text-[11px] font-semibold flex items-center gap-1 cursor-pointer"
                >
                  <Trash2 className="w-3 h-3" />
                  <span>Reset All</span>
                </button>
              </div>
            </>
          )}
        </div>
      )}

      {/* SLIM BOTTOM DOCK: FLOATING TOAST + EXPANDABLE ACTIONS SHEET + ROOM/EXIT + QUICK STRIP + NAV */}
      <div className="absolute bottom-2 pb-safe inset-x-2.5 sm:inset-x-3 z-40 pointer-events-none flex flex-col items-center gap-1.5 max-w-5xl mx-auto">
        {/* Auto-fading Toast Whisper (only appears briefly when triggered) */}
      {isGenPowered && homeGenModel === 'BETTER_PASS' && (
        <div className="mb-1 px-2.5 py-1 rounded-full bg-stone-900/85 border border-stone-600 text-[10px] font-mono text-stone-300 animate-pulse">
          💨 I Better Pass My Neighbor Smoking
        </div>
      )}
      {simActionProgress && (
        <div className="fixed inset-0 z-[130] bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-xs rounded-2xl bg-slate-900 border border-amber-400/50 p-4 space-y-2.5 text-center text-white shadow-2xl">
            <div className="text-xs font-black text-amber-300">{simActionProgress.label}</div>
            <div className="w-full h-2.5 rounded-full bg-slate-800 overflow-hidden">
              <div className="h-full bg-amber-400 transition-all duration-300" style={{ width: `${simActionProgress.pct}%` }} />
            </div>
            <div className="text-[10px] font-mono text-slate-400">{simActionProgress.pct}%</div>
          </div>
        </div>
      )}
        {showToastChip && statusToast && (
          <div className="pointer-events-auto max-w-md rounded-xl bg-[#111836]/95 backdrop-blur-md border border-sky-400/35 px-3 py-1.5 shadow-xl flex items-center gap-2 text-[11px] text-sky-100">
            <span className="truncate flex-1">{statusToast}</span>
            <button
              type="button"
              onClick={() => setShowToastChip(false)}
              className="text-sky-300/70 hover:text-white shrink-0 cursor-pointer"
              aria-label="Dismiss notice"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Contextual Actions Sheet + Quick Action Strip */}
        {(() => {
          const effectiveRoomScope =
            tappedContext !== null
              ? tappedContext
              : roomFilterMode === 'ALL'
              ? 'ALL'
              : roomFilterMode === 'kitchen_dining_area'
              ? 'KITCHEN'
              : roomFilterMode === 'bathroom_minor' || roomFilterMode === 'bathroom_major'
              ? 'BATH'
              : roomFilterMode === 'main_living_recreation_room'
              ? 'LOUNGE'
              : roomFilterMode === 'entrance_area'
              ? 'FOYER'
              : 'BED';

          const cookCount = Math.max(1, Math.min(Math.max(1, noodleQty), homeNoodleQty));

          // Build ordered quick-strip actions prioritized for current room/tapped item
          const quickButtons: React.ReactNode[] = [];
          const pushSleep = () =>
            quickButtons.push(
              <button
                key="q-sleep"
                type="button"
                onClick={() => triggerSleepAction()}
                className={`h-8 px-2.5 rounded-xl text-[11px] font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                  showSleepPicker
                    ? 'bg-indigo-500 text-white ring-1 ring-indigo-300'
                    : 'bg-indigo-600/85 hover:bg-indigo-500 text-white'
                }`}
              >
                <Bed className="w-3.5 h-3.5 shrink-0" />
                <span>{sleepActionLabel}</span>
              </button>
            );
          const pushChill = () =>
            quickButtons.push(
              <button
                key="q-chill"
                type="button"
                onClick={triggerChillFunAction}
                className="h-8 px-2.5 rounded-xl bg-violet-600/85 hover:bg-violet-500 text-white text-[11px] font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-colors"
                title="Play Afrobeat & Whot Cards (+25 Fun · +12 Social)"
              >
                <Sparkles className="w-3.5 h-3.5 shrink-0" />
                <span>Chill</span>
              </button>
            );
          const pushKitchen = () =>
            quickButtons.push(
              <button
                key="q-kitchen"
                type="button"
                onClick={() => openKitchenModal('STOVE')}
                className="h-8 px-2.5 rounded-xl bg-emerald-600/85 hover:bg-emerald-500 text-white text-[11px] font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-colors"
              >
                <Utensils className="w-3.5 h-3.5 shrink-0" />
                <span>Kitchen</span>
              </button>
            );

          if (effectiveRoomScope === 'KITCHEN') {
            pushKitchen();
            if (noodleQty > 0) {
              quickButtons.push(
                <button
                  key="q-noodles"
                  type="button"
                  onClick={() => triggerCookNoodles(cookCount)}
                  className="h-8 px-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-stone-950 text-[11px] font-bold whitespace-nowrap shrink-0 cursor-pointer tabular-nums"
                >
                  🍜 {cookCount}pc (+{cookCount * 15}⚡)
                </button>
              );
            }
            if (hasMicrowave) {
              quickButtons.push(
                <button
                  key="q-kettle"
                  type="button"
                  onClick={triggerQuickHeatAction}
                  className="h-8 px-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-amber-200 text-[11px] font-semibold whitespace-nowrap shrink-0 cursor-pointer"
                >
                  ☕ Kettle
                </button>
              );
            }
            if (hasEspressoBar) {
              quickButtons.push(
                <button
                  key="q-espresso"
                  type="button"
                  onClick={triggerEspressoAction}
                  className="h-8 px-2.5 rounded-xl bg-amber-600/85 hover:bg-amber-500 text-white text-[11px] font-semibold whitespace-nowrap shrink-0 cursor-pointer"
                >
                  ☕ Espresso
                </button>
              );
            }
            if (hasAirFryer) {
              quickButtons.push(
                <button
                  key="q-airfryer"
                  type="button"
                  onClick={triggerAirFryerAction}
                  className="h-8 px-2.5 rounded-xl bg-orange-600/85 hover:bg-orange-500 text-white text-[11px] font-semibold whitespace-nowrap shrink-0 cursor-pointer"
                >
                  🍗 Air Fryer
                </button>
              );
            }
            if (hasWaterDispenser) {
              quickButtons.push(
                <button
                  key="q-water"
                  type="button"
                  onClick={triggerDispenserAction}
                  className="h-8 px-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-cyan-200 text-[11px] font-semibold whitespace-nowrap shrink-0 cursor-pointer"
                >
                  🧊 Water
                </button>
              );
            }
          } else if (effectiveRoomScope === 'BATH') {
            if (hasWashingMachine) {
              quickButtons.push(
                <button
                  key="q-wash"
                  type="button"
                  onClick={triggerWashingMachineAction}
                  className="h-8 px-2.5 rounded-xl bg-teal-600/90 hover:bg-teal-500 text-white text-[11px] font-semibold whitespace-nowrap shrink-0 cursor-pointer"
                >
                  🫧 Wash
                </button>
              );
            }
            if (hasWaterDispenser) {
              quickButtons.push(
                <button
                  key="q-water"
                  type="button"
                  onClick={triggerDispenserAction}
                  className="h-8 px-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-cyan-200 text-[11px] font-semibold whitespace-nowrap shrink-0 cursor-pointer"
                >
                  🧊 Water
                </button>
              );
            }
            pushSleep();
            pushChill();
          } else if (effectiveRoomScope === 'LOUNGE') {
            if (canWatchTv) {
              quickButtons.push(
                <button
                  key="q-tv"
                  type="button"
                  onClick={triggerTvAction}
                  className="h-8 px-2.5 rounded-xl bg-sky-600/90 hover:bg-sky-500 text-white text-[11px] font-semibold flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Tv className="w-3.5 h-3.5 shrink-0" />
                  <span>{unlockedTierIndex >= 2 ? 'Pool & TV' : 'Watch TV'}</span>
                </button>
              );
            }
            if (hasGamingConsole) {
              quickButtons.push(
                <button
                  key="q-console"
                  type="button"
                  onClick={triggerGamingConsoleAction}
                  className="h-8 px-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-indigo-200 text-[11px] font-semibold whitespace-nowrap shrink-0 cursor-pointer"
                >
                  🎮 Console
                </button>
              );
            }
            if (hasSoundSystem) {
              quickButtons.push(
                <button
                  key="q-audio"
                  type="button"
                  onClick={triggerSoundSystemAction}
                  className="h-8 px-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-fuchsia-200 text-[11px] font-semibold whitespace-nowrap shrink-0 cursor-pointer"
                >
                  🔊 Audio
                </button>
              );
            }
            if (hasMassageChair) {
              quickButtons.push(
                <button
                  key="q-massage"
                  type="button"
                  onClick={() => triggerMassageChairAction()}
                  className="h-8 px-2.5 rounded-xl bg-amber-500/85 hover:bg-amber-400 text-stone-950 text-[11px] font-bold whitespace-nowrap shrink-0 cursor-pointer"
                >
                  💆 Massage
                </button>
              );
            }
            pushChill();
          } else if (effectiveRoomScope === 'FOYER') {
            quickButtons.push(
              <button
                key="q-storage"
                type="button"
                onClick={() => {
                  setSelectedStorageBoxIdx(0);
                  setShowStorageModal(true);
                }}
                className="h-8 px-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-stone-950 text-[11px] font-bold flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Box className="w-3.5 h-3.5 shrink-0" />
                <span>Storage</span>
              </button>
            );
            pushSleep();
            pushKitchen();
          } else if (effectiveRoomScope === 'DESK') {
            if (hasDesktopPc) {
              quickButtons.push(
                <button
                  key="q-deskpc"
                  type="button"
                  onClick={triggerDesktopPcAction}
                  className="h-8 px-2.5 rounded-xl bg-slate-700 hover:bg-slate-600 text-white text-[11px] font-semibold whitespace-nowrap shrink-0 cursor-pointer"
                >
                  🖥️ Desk PC
                </button>
              );
            }
            if (hasCctvHub) {
              quickButtons.push(
                <button
                  key="q-cctv"
                  type="button"
                  onClick={triggerCctvHubAction}
                  className="h-8 px-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-600 text-white text-[11px] font-semibold whitespace-nowrap shrink-0 cursor-pointer"
                >
                  📹 CCTV
                </button>
              );
            }
            if ((wireStatus === 'ACCEPTED' || laptopOwned) && onOpenLaptop) {
              quickButtons.push(
                <button
                  key="q-laptop"
                  type="button"
                  onClick={() => {
                    if (laptopOwned && laptopInBag) {
                      onToggleLaptopInBag?.();
                      setStatusToast('💻 Placed Laptop onto your table/desk and booting...');
                    }
                    onOpenLaptop();
                  }}
                  className="h-8 px-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-[11px] font-semibold flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Laptop className="w-3.5 h-3.5 shrink-0" />
                  <span>{laptopOwned ? (laptopInBag ? 'Place & Boot Laptop' : laptopBroken ? 'Broken' : 'Laptop') : 'Get Laptop'}</span>
                </button>
              );
            }
            pushSleep();
          } else {
            pushSleep();
            pushChill();
            pushKitchen();
            if ((wireStatus === 'ACCEPTED' || laptopOwned) && onOpenLaptop) {
              quickButtons.push(
                <button
                  key="q-laptop"
                  type="button"
                  onClick={() => {
                    if (laptopOwned && laptopInBag) {
                      onToggleLaptopInBag?.();
                      setStatusToast('💻 Placed Laptop onto your table/desk and booting...');
                    } else if (!isPowerOnline) {
                      setStatusToast('🌑 Power Off! Turn on Generator, Solar, or wait for NEPA light.');
                    }
                    onOpenLaptop();
                  }}
                  className={`h-8 px-2.5 rounded-xl text-[11px] font-semibold flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer ${
                    laptopBroken
                      ? 'bg-rose-600 text-white'
                      : laptopInBag
                        ? 'bg-purple-600/80 border border-purple-300/50 text-white'
                        : 'bg-white/10 hover:bg-white/20 text-purple-200'
                  }`}
                >
                  <Laptop className="w-3.5 h-3.5 shrink-0" />
                  <span>{laptopOwned ? (laptopInBag ? 'Use on Table' : 'Laptop') : 'Get Laptop'}</span>
                </button>
              );
            }
          }

          return (
            <>
              {/* Expandable Full Home Actions Bottom Sheet */}
              {showActionsDrawer && (
                <div className="pointer-events-auto w-full bg-[#141B3D]/97 backdrop-blur-md border border-white/15 rounded-2xl p-3 shadow-2xl space-y-2.5 max-h-[42dvh] overflow-y-auto">
                  <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-1.5">
                    <span className="text-[11px] font-['Bungee'] text-amber-300 tracking-wide">
                      HOME &amp; ROOM ACTIONS
                    </span>
                    <button
                      type="button"
                      onClick={() => setShowActionsDrawer(false)}
                      className="px-2 py-0.5 rounded-lg bg-white/10 hover:bg-white/20 text-[11px] font-semibold text-sky-100 cursor-pointer"
                    >
                      Close
                    </button>
                  </div>

                  {/* Section: Care & Entertainment */}
                  <div className="space-y-1">
                    <div className="text-[10px] font-semibold uppercase tracking-wider text-sky-300/60">
                      Rest &amp; Recreation
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setShowActionsDrawer(false);
                          triggerSleepAction();
                        }}
                        className="min-h-[36px] px-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                      >
                        <Bed className="w-3.5 h-3.5 shrink-0" />
                        <span>{sleepActionLabel}</span>
                      </button>

                      <button
                        type="button"
                        onClick={triggerChillFunAction}
                        className="min-h-[36px] px-3 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                      >
                        <Sparkles className="w-3.5 h-3.5 shrink-0" />
                        <span>Chill (+25 Fun)</span>
                      </button>

                      {hasWashingMachine && (
                        <button
                          type="button"
                          onClick={triggerWashingMachineAction}
                          className="min-h-[36px] px-3 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-xs font-semibold cursor-pointer"
                        >
                          🫧 Wash
                        </button>
                      )}

                      {canWatchTv && (
                        <button
                          type="button"
                          onClick={triggerTvAction}
                          className="min-h-[36px] px-3 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                        >
                          <Tv className="w-3.5 h-3.5 shrink-0" />
                          <span>{unlockedTierIndex >= 2 ? 'Pool & TV' : 'Watch TV'}</span>
                        </button>
                      )}

                      {hasGamingConsole && (
                        <button
                          type="button"
                          onClick={triggerGamingConsoleAction}
                          className="min-h-[36px] px-3 rounded-xl bg-indigo-500 hover:bg-indigo-400 text-white text-xs font-semibold cursor-pointer"
                        >
                          🎮 Console
                        </button>
                      )}

                      {hasSoundSystem && (
                        <button
                          type="button"
                          onClick={triggerSoundSystemAction}
                          className="min-h-[36px] px-3 rounded-xl bg-fuchsia-600 hover:bg-fuchsia-500 text-white text-xs font-semibold cursor-pointer"
                        >
                          🔊 Audio
                        </button>
                      )}

                      {hasMassageChair && (
                        <button
                          type="button"
                          onClick={() => triggerMassageChairAction()}
                          className="min-h-[36px] px-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 text-xs font-bold cursor-pointer"
                        >
                          💆 Massage Chair
                        </button>
                      )}

                      {hasAirPurifier && (
                        <button
                          type="button"
                          onClick={triggerAirPurifierAction}
                          className="min-h-[36px] px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold cursor-pointer"
                        >
                          🌬️ Air Purifier
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Section: Kitchen & Storage */}
                  <div className="space-y-1">
                    <div className="text-[10px] font-semibold uppercase tracking-wider text-sky-300/60">
                      Kitchen &amp; Storage
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setShowActionsDrawer(false);
                          openKitchenModal('STOVE');
                        }}
                        className="min-h-[36px] px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                      >
                        <Utensils className="w-3.5 h-3.5 shrink-0" />
                        <span>Kitchen &amp; Stove</span>
                      </button>

                      {noodleQty > 0 && (
                        <div className="flex items-center gap-1 bg-amber-950/70 border border-amber-400/50 rounded-xl p-1">
                          <button
                            type="button"
                            onClick={() => setHomeNoodleQty(Math.max(1, cookCount - 1))}
                            className="w-6 h-6 rounded-lg bg-[#1B244C] text-white text-xs font-bold cursor-pointer"
                          >
                            -
                          </button>
                          <button
                            type="button"
                            onClick={() => triggerCookNoodles(cookCount)}
                            className="min-h-[28px] px-2 rounded-lg bg-amber-400 hover:bg-amber-300 text-stone-950 text-[11px] font-black whitespace-nowrap cursor-pointer tabular-nums"
                          >
                            🍜 {cookCount}/{noodleQty}pc (+{cookCount * 15}⚡)
                          </button>
                          <button
                            type="button"
                            onClick={() => setHomeNoodleQty(Math.min(noodleQty, cookCount + 1))}
                            className="w-6 h-6 rounded-lg bg-[#1B244C] text-white text-xs font-bold cursor-pointer"
                          >
                            +
                          </button>
                        </div>
                      )}

                      {hasMicrowave && (
                        <button
                          type="button"
                          onClick={triggerQuickHeatAction}
                          className="min-h-[36px] px-3 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-xs font-semibold cursor-pointer"
                        >
                          ☕ Kettle
                        </button>
                      )}

                      {hasEspressoBar && (
                        <button
                          type="button"
                          onClick={triggerEspressoAction}
                          className="min-h-[36px] px-3 rounded-xl bg-amber-700 hover:bg-amber-600 text-white text-xs font-semibold cursor-pointer"
                        >
                          ☕ Espresso Bar
                        </button>
                      )}

                      {hasAirFryer && (
                        <button
                          type="button"
                          onClick={triggerAirFryerAction}
                          className="min-h-[36px] px-3 rounded-xl bg-orange-600 hover:bg-orange-500 text-white text-xs font-semibold cursor-pointer"
                        >
                          🍗 Air Fryer
                        </button>
                      )}

                      {hasWaterDispenser && (
                        <button
                          type="button"
                          onClick={triggerDispenserAction}
                          className="min-h-[36px] px-3 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold cursor-pointer"
                        >
                          🧊 Water
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => {
                          setShowActionsDrawer(false);
                          setSelectedStorageBoxIdx(0);
                          setShowStorageModal(true);
                        }}
                        className="min-h-[36px] px-3 rounded-xl bg-[#1D2857] hover:bg-[#25336B] border border-amber-400/35 text-amber-200 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                      >
                        <Box className="w-3.5 h-3.5 shrink-0" />
                        <span>Storage ({getTotalHomeStorageUsed(homeStorageBoxes)}/{getTotalHomeStorageCapacity(homeStorageBoxes)})</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setShowActionsDrawer(false);
                          setShowImportShowcaseModal(true);
                        }}
                        className="min-h-[36px] px-3 rounded-xl bg-indigo-700/80 hover:bg-indigo-600 border border-indigo-400/40 text-indigo-100 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                      >
                        <Sparkles className="w-3.5 h-3.5 shrink-0" />
                        <span>Imported Items ({homeDisplayImports.length}/8 in Room)</span>
                      </button>
                    </div>
                  </div>

                  {/* Section: Tech & Devices */}
                  <div className="space-y-1">
                    <div className="text-[10px] font-semibold uppercase tracking-wider text-sky-300/60">
                      Tech &amp; Devices
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      {hasDesktopPc && (
                        <button
                          type="button"
                          onClick={() => {
                            setShowActionsDrawer(false);
                            triggerDesktopPcAction();
                          }}
                          className="min-h-[36px] px-3 rounded-xl bg-slate-700 hover:bg-slate-600 text-white text-xs font-semibold cursor-pointer"
                        >
                          🖥️ Desk PC
                        </button>
                      )}

                      {hasCctvHub && (
                        <button
                          type="button"
                          onClick={() => {
                            setShowActionsDrawer(false);
                            triggerCctvHubAction();
                          }}
                          className="min-h-[36px] px-3 rounded-xl bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-semibold cursor-pointer"
                        >
                          📹 Smart CCTV Hub
                        </button>
                      )}

                      {(wireStatus === 'ACCEPTED' || laptopOwned) && onOpenLaptop && (
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => {
                              setShowActionsDrawer(false);
                              if (laptopOwned && laptopInBag) {
                                onToggleLaptopInBag?.();
                                setStatusToast('💻 Placed Laptop onto your table/desk and booting...');
                              } else if (!isPowerOnline) {
                                setStatusToast('🌑 Power Off! Turn on Generator, install Solar, or wait for NEPA light to boot your Laptop.');
                              }
                              onOpenLaptop();
                            }}
                            className={`min-h-[36px] px-3 rounded-xl text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                              laptopBroken
                                ? 'bg-rose-700 hover:bg-rose-600 text-white border border-rose-300'
                                : laptopInBag
                                  ? 'bg-amber-500 hover:bg-amber-400 text-stone-950'
                                  : !isPowerOnline
                                    ? 'bg-slate-800 text-slate-300 border border-rose-500/50'
                                    : laptopOwned
                                      ? 'bg-purple-600 hover:bg-purple-500 text-white'
                                      : 'bg-purple-950 hover:bg-purple-900 text-purple-200 border border-purple-400/50'
                            }`}
                          >
                            <Laptop className="w-3.5 h-3.5 shrink-0" />
                            <span>
                              {laptopOwned
                                ? laptopInBag
                                  ? 'Laptop (In Bag)'
                                  : laptopBroken
                                    ? 'Laptop Broken!'
                                    : isPowerOnline
                                      ? 'Laptop OS'
                                      : 'Laptop (No Power)'
                                : 'Get Laptop'}
                            </span>
                          </button>
                          {laptopOwned && onToggleLaptopInBag && (
                            <button
                              type="button"
                              onClick={() => {
                                onToggleLaptopInBag();
                                setStatusToast(
                                  laptopInBag
                                    ? '💻 Laptop unpacked onto your desk.'
                                    : '🎒 Laptop packed into your Bag — head to Computer Village Ikeja for repair!'
                                );
                              }}
                              className="min-h-[36px] px-2.5 rounded-xl bg-[#1B244C] hover:bg-[#25336B] border border-white/15 text-amber-300 text-xs font-semibold whitespace-nowrap cursor-pointer"
                            >
                              {laptopInBag ? 'Unpack' : 'Pack Bag'}
                            </button>
                          )}
                        </div>
                      )}

                      <button
                        type="button"
                        onClick={() => {
                          if (phoneLeftAtHome) {
                            onPickUpPhoneFromTable?.();
                            setStatusToast(`📱 Picked up your phone (${phoneBattery}%).`);
                          } else {
                            const chosenTable =
                              furnitureIds.includes('desk_chair_set') && !unplacedHomeItems.includes('desk_chair_set')
                                ? 'desk_chair_set'
                                : furnitureIds.includes('dining_table_set') && !unplacedHomeItems.includes('dining_table_set')
                                  ? 'dining_table_set'
                                  : furnitureIds.includes('nightstand_lamp') && !unplacedHomeItems.includes('nightstand_lamp')
                                    ? 'nightstand_lamp'
                                    : 'starter_side_table';
                            onDropPhoneOnTable?.(chosenTable);
                            setStatusToast(
                              phoneIssues.chargingPort
                                ? '🔌⚠️ Phone on table — Charging Port broken!'
                                : isPowerOnline
                                  ? '📱⚡ Phone charging on table!'
                                  : '📱 Phone set to charge on table (awaiting power).'
                            );
                          }
                        }}
                        className={`min-h-[36px] px-3 rounded-xl text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                          phoneLeftAtHome
                            ? 'bg-emerald-500 hover:bg-emerald-400 text-stone-950'
                            : 'bg-[#1D2857] hover:bg-[#25336B] border border-sky-400/40 text-sky-200'
                        }`}
                      >
                        <Smartphone className="w-3.5 h-3.5 shrink-0" />
                        <span>{phoneLeftAtHome ? `Pick Up Phone (${phoneBattery}%)` : 'Charge Phone'}</span>
                      </button>

                      {tabletOwned && onOpenTablet && (
                        <button
                          type="button"
                          onClick={() => {
                            setShowActionsDrawer(false);
                            onOpenTablet();
                          }}
                          className="min-h-[36px] px-3 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                        >
                          <span>📲 EyePed Tablet</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              )}

              <div className="pointer-events-auto flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    const next = !doorsOpenRef.current;
                    doorsOpenRef.current = next;
                    setDoorsOpen(next);
                    setStatusToast(next ? '🚪 Interior & Lawn Doors OPENED!' : '🚪 Interior Doors CLOSED!');
                  }}
                  className="px-2.5 py-1 rounded-lg bg-slate-900/90 hover:bg-slate-800 border border-white/15 text-[11px] font-bold text-white cursor-pointer"
                >
                  {doorsOpen ? '🚪 Doors: Open' : '🚪 Doors: Closed'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    playerTargetRef.current = { x: -12.6, z: 5.8 };
                    setStatusToast('⚡ Walking out to the Generator Lawn!');
                  }}
                  className="px-2.5 py-1 rounded-lg bg-amber-500/25 hover:bg-amber-500/35 border border-amber-400/40 text-[11px] font-bold text-amber-200 cursor-pointer"
                >
                  ⚡ Gen Lawn
                </button>
              </div>
              {/* Room Tabs + Exit House (single clean row) */}
              <div className="pointer-events-auto w-full flex items-center justify-between gap-1.5">
                {visibleRooms.length > 0 ? (
                  <div className="flex-1 min-w-0 flex items-center gap-1 overflow-x-auto no-scrollbar bg-[#141B3D]/92 backdrop-blur-md border border-white/12 rounded-xl p-1 shadow-lg">
                    {visibleRooms.length > 1 && (
                      <button
                        type="button"
                        onClick={() => {
                          setRoomFilterMode('ALL');
                          setTappedContext(null);
                          resetIsoCamera();
                        }}
                        className={`min-h-[28px] px-2.5 rounded-lg text-[11px] font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                          roomFilterMode === 'ALL'
                            ? 'bg-amber-400 text-stone-950 shadow-sm'
                            : 'text-sky-200 hover:text-white hover:bg-white/10'
                        }`}
                      >
                        All
                      </button>
                    )}
                    {visibleRooms.map((r) => {
                      const isActive =
                        visibleRooms.length === 1 ? activeRoom === r.id : roomFilterMode === r.id;
                      return (
                        <button
                          key={r.id}
                          type="button"
                          onClick={() => jumpToRoom(r.id, true)}
                          className={`min-h-[28px] px-2.5 rounded-lg text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                            isActive
                              ? 'bg-amber-400 text-stone-950 shadow-sm'
                              : 'text-sky-100/85 hover:text-white hover:bg-white/10'
                          }`}
                          title={`Zoom & center on ${r.name}`}
                        >
                          {r.shortName}
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <div />
                )}

                <button
                  type="button"
                  onClick={() => {
                    setDrawerTab('NONE');
                    setShowActionsDrawer(false);
                    setShowTopStatsDropdown(false);
                    setShowHouseTools(false);
                    setShowStorageModal(false);
                    setShowImportShowcaseModal(false);
                    soundEngine.playDoorOpenClose();
                    if (onExitDoor) onExitDoor();
                    else onGoToDrive();
                  }}
                  className="min-h-[36px] px-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 border border-emerald-200/60 text-stone-950 font-['Bungee'] text-[10px] flex items-center gap-1 shadow-lg whitespace-nowrap shrink-0 cursor-pointer active:scale-[0.98] transition-transform"
                  title="Walk out your front door onto your compound lawn"
                >
                  <DoorOpen className="w-3.5 h-3.5 shrink-0" />
                  <span>Exit</span>
                </button>
              </div>

              {/* Single-Row Slim Quick Action Bar */}
              <div className="pointer-events-auto w-full bg-[#141B3D]/92 backdrop-blur-md border border-white/12 rounded-2xl p-1 shadow-xl flex items-center gap-1.5">
                <div className="flex-1 min-w-0 flex items-center gap-1 overflow-x-auto no-scrollbar">
                  {quickButtons}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setShowTopStatsDropdown(false);
                    setShowHouseTools(false);
                    setShowActionsDrawer((v) => !v);
                  }}
                  className={`h-8 px-2.5 rounded-xl border text-[11px] font-bold flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                    showActionsDrawer
                      ? 'bg-amber-400 text-stone-950 border-amber-200'
                      : 'bg-white/8 hover:bg-white/15 border-white/15 text-amber-300'
                  }`}
                  aria-expanded={showActionsDrawer}
                  title="All room & device actions"
                >
                  <span>Actions</span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 transition-transform duration-150 ${
                      showActionsDrawer ? '' : 'rotate-180'
                    }`}
                  />
                </button>
              </div>
            </>
          );
        })()}

        {/* Sleek Floating Bottom Navigation Bar */}
        <nav
          aria-label="Home Navigation"
          className="pointer-events-auto w-full bg-[#141B3D]/96 border border-white/15 rounded-2xl p-1 shadow-2xl grid grid-cols-4 gap-1"
        >

          <button
            type="button"
            onClick={() => {
              setDrawerTab('NONE');
              setShowSleepPicker(false);
              setShowTopStatsDropdown(false);
              setShowActionsDrawer(false);
              resetIsoCamera();
            }}
            className={`min-h-[44px] px-1 sm:px-3 py-1 rounded-xl flex flex-col sm:flex-row items-center justify-center gap-0.5 sm:gap-1.5 text-[10px] sm:text-xs font-semibold leading-tight cursor-pointer transition-colors whitespace-nowrap min-w-0 ${
              drawerTab === 'NONE'
                ? 'bg-amber-400/18 text-amber-300 border border-amber-400/40'
                : 'text-sky-100/85 hover:text-white hover:bg-white/8'
            }`}
          >
            <HomeIcon className="w-4 h-4 shrink-0" />
            <span className="truncate">Home</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setDrawerTab('NONE');
              setShowActionsDrawer(false);
              setShowTopStatsDropdown(false);
              setShowHouseTools(false);
              setShowStorageModal(false);
              setShowImportShowcaseModal(false);
              onGoToDrive();
            }}
            className="min-h-[44px] px-1 sm:px-3 py-1 rounded-xl flex flex-col sm:flex-row items-center justify-center gap-0.5 sm:gap-1.5 text-[10px] sm:text-xs font-semibold leading-tight text-sky-100/85 hover:text-white hover:bg-white/8 cursor-pointer transition-colors whitespace-nowrap min-w-0"
          >
            <Car className="w-4 h-4 shrink-0" />
            <span className="truncate">{compactDriveLabel.toLowerCase().includes('bus') ? 'Bus' : 'Work'}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setShowTopStatsDropdown(false);
              setShowActionsDrawer(false);
              if (onOpenMap) {
                onOpenMap();
              } else {
                setStatusToast('Head to Drive to view Lagos City Map');
              }
            }}
            className="min-h-[44px] px-1 sm:px-3 py-1 rounded-xl flex flex-col sm:flex-row items-center justify-center gap-0.5 sm:gap-1.5 text-[10px] sm:text-xs font-semibold leading-tight text-sky-100/85 hover:text-white hover:bg-white/8 cursor-pointer transition-colors whitespace-nowrap min-w-0"
          >
            <MapPin className="w-4 h-4 shrink-0" />
            <span className="truncate">Map</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setShowTopStatsDropdown(false);
              setShowActionsDrawer(false);
              onOpenPhone();
            }}
            className={`min-h-[44px] px-1 sm:px-3 py-1 rounded-xl border flex flex-col sm:flex-row items-center justify-center gap-0.5 sm:gap-1.5 text-[10px] sm:text-xs font-semibold leading-tight cursor-pointer transition-colors whitespace-nowrap min-w-0 ${
              phoneLeftAtHome
                ? 'bg-amber-950/80 hover:bg-amber-900 border-amber-400/50 text-amber-200'
                : 'bg-[#1F2A5C] hover:bg-[#2A3878] border-white/15 text-emerald-300'
            }`}
            aria-label="Open Phone"
          >
            <span className="relative inline-flex items-center justify-center shrink-0">
              <Smartphone className="w-4 h-4 shrink-0" />
              {unreadMessagesCount > 0 && (
                <span className="absolute -top-1.5 -right-2 min-w-[16px] h-4 px-1 rounded-full bg-rose-500 text-white text-[9px] font-mono font-bold flex items-center justify-center leading-none tabular-nums shadow">
                  {unreadMessagesCount}
                </span>
              )}
            </span>
            <span className="truncate">
              {phoneLeftAtHome ? `Table ${phoneBattery}%` : 'Phone'}
            </span>
          </button>
        </nav>
      </div>

      {/* HOME 3D STORAGE BOX MANAGER MODAL */}
      <StorageSystemModal
        isOpen={showStorageModal}
        onClose={() => setShowStorageModal(false)}
        initialBoxIndex={selectedStorageBoxIdx}
        walletNaira={walletNaira}
        activeVehicleId={activeVehicleId || gameState.bus.id}
        activeVehicleName={
          DEALERSHIP_VEHICLE_MAP[activeVehicleId || gameState.bus.id]?.name || gameState.bus.name
        }
        hasVehicleHiddenStorage={Boolean(
          installedHiddenStorageVehicles?.[activeVehicleId || gameState.bus.id]
        )}
        inventory={gameState.inventory || []}
        drugInventory={drugInventory}
        kushGrams={kushGrams}
        vehicleHiddenStorage={vehicleHiddenStorage}
        vehicleStorageItems={vehicleStorageItems}
        homeStorageBoxes={homeStorageBoxes}
        onBuyHomeStorageBox={() =>
          onBuyHomeStorageBox
            ? onBuyHomeStorageBox()
            : { ok: false, msg: 'Storage box purchase unavailable here.' }
        }
        onTransferItem={(from, to, itemId, qty) =>
          onTransferStorageItem
            ? onTransferStorageItem(from, to, itemId, qty)
            : { ok: false, msg: 'Storage transfer unavailable here.' }
        }
        onDeleteItem={onDeleteStorageItem}
        currentDay={gameState.dayNumber || 1}
      />
      <HomeKitchenModal
        isOpen={showKitchenModal}
        initialTab={kitchenInitialTab}
        onClose={() => setShowKitchenModal(false)}
        currentDay={gameState.dayNumber || 1}
        bagInventory={gameState.inventory || []}
        fridgeItems={fridgeItems}
        cupboardItems={cupboardItems}
        fridgeCapacity={getFridgeCapacity(furnitureIds, unlockedTierIndex)}
        cupboardCapacity={getCupboardCapacity(unlockedTierIndex)}
        hasUpgradedKitchen={canCookHere}
        onCookAtStove={(recipeId, destination) => {
          run5SecSimAction('Cooking Meal (5s)...', () => {
            setStatusToast('🍳 Meal cooked & ready!');
          });
          const res = onCookAtStove
            ? onCookAtStove(recipeId, destination)
            : { ok: false, msg: 'Stove cooking unavailable here.' };
          setStatusToast(res.msg);
          return res;
        }}
        onEatStoredFood={(source, itemId) => {
          const res = onEatStoredFood
            ? onEatStoredFood(source, itemId)
            : { ok: false, msg: 'Kitchen meal action unavailable here.' };
          setStatusToast(res.msg);
          return res;
        }}
        onEatBagFood={(itemId) => {
          const res = onEatBagFood
            ? onEatBagFood(itemId)
            : { ok: false, msg: 'Bag food action unavailable here.' };
          setStatusToast(res.msg);
          return res;
        }}
        onTransferStorageItem={(from, to, itemId, qty) => {
          const res = onTransferStorageItem
            ? onTransferStorageItem(from, to, itemId, qty)
            : { ok: false, msg: 'Storage transfer unavailable here.' };
          setStatusToast(res.msg);
          return res;
        }}
      />
      {/* IMPORTED GOODS SHOWCASE, DISPLAY IN 3D & HOME USE MODAL */}
      {showImportShowcaseModal && (() => {
        const storedImportMap = new Map<string, StoredItemRecord>();
        homeStorageBoxes.forEach((box) => {
          box.items.forEach((it) => {
            if (it.id.startsWith(RAMAZON_STORAGE_PREFIX) || it.id.startsWith(ALABA_STORAGE_PREFIX) || it.category === 'RAMAZON_CARGO' || it.category === 'ALABA_CARGO') {
              const prev = storedImportMap.get(it.id);
              if (prev) {
                storedImportMap.set(it.id, { ...prev, quantity: prev.quantity + it.quantity });
              } else {
                storedImportMap.set(it.id, { ...it });
              }
            }
          });
        });
        const importedEntries = Array.from(storedImportMap.values());
        const currentDay = gameState.dayNumber || 1;
        return (
          <div className="fixed inset-0 z-[130] bg-stone-950/88 backdrop-blur-sm flex items-center justify-center p-3">
            <div className="w-full max-w-xl max-h-[85dvh] bg-[#141B3D] border border-indigo-400/45 rounded-2xl shadow-2xl flex flex-col overflow-hidden">
              <div className="px-4 py-3 border-b border-white/10 flex items-center justify-between gap-2 bg-[#0F1532]">
                <div>
                  <h3 className="text-sm font-['Bungee'] text-amber-300">
                    ✨ IMPORTED ITEMS AT HOME ({homeDisplayImports.length}/8 DISPLAYED)
                  </h3>
                  <p className="text-[11px] text-sky-200/75">
                    Keep imported Ramazon &amp; Alaba items in Home Storage, place them visibly in your 3D room, or use them daily for boosts.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowImportShowcaseModal(false)}
                  className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 text-white flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto p-3.5 space-y-2.5">
                {importedEntries.length === 0 && homeDisplayImports.length === 0 ? (
                  <div className="p-6 text-center rounded-xl bg-[#0F1532] border border-white/10 space-y-2">
                    <div className="text-3xl">📦</div>
                    <p className="text-xs font-bold text-white">No Imported Goods in Home Storage Yet</p>
                    <p className="text-[11px] text-sky-200/75">
                      Order goods from Ramazon or buy wholesale electronics/cargo at Alaba Market, then choose "Send to Home Storage" to keep, see, and use them in your house!
                    </p>
                  </div>
                ) : (
                  importedEntries.map((item) => {
                    const eff = getImportedItemHomeEffect(item.id);
                    const isDisplayed = homeDisplayImports.some((d) => d.storageId === item.id);
                    const lastUsed = lastImportUseByStorageId[item.id] ?? 0;
                    const readyToday = currentDay - lastUsed >= eff.cooldownDays;
                    return (
                      <div
                        key={item.id}
                        className="p-3 rounded-xl bg-[#0F1532] border border-white/12 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
                      >
                        <div className="min-w-0 space-y-0.5">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="text-base">{item.icon}</span>
                            <span className="text-xs font-bold text-white truncate">{item.name}</span>
                            <span className="px-1.5 py-0.5 rounded bg-amber-400/20 text-amber-300 text-[10px] font-mono font-bold">
                              ×{item.quantity} stored
                            </span>
                            {isDisplayed && (
                              <span className="px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 text-[10px] font-bold">
                                👁️ Visible in 3D
                              </span>
                            )}
                          </div>
                          <div className="text-[11px] text-cyan-300 font-semibold">{eff.summary}</div>
                          <div className="text-[10px] text-sky-200/70">
                            {readyToday ? `Ready: ${eff.actionLabel}` : `Used today · Ready Day ${lastUsed + eff.cooldownDays}`}
                          </div>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            disabled={!readyToday}
                            onClick={() => {
                              const res = onUseOrDisplayImportedAtHome?.(item.id, 'USE');
                              if (res) setStatusToast(res.msg);
                            }}
                            className="px-2.5 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 disabled:bg-stone-700 disabled:text-stone-400 text-stone-950 font-black text-[11px] cursor-pointer"
                          >
                            {readyToday ? '⚡ Use Now' : 'Used Today'}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              const res = onUseOrDisplayImportedAtHome?.(
                                item.id,
                                isDisplayed ? 'REMOVE_DISPLAY' : 'DISPLAY'
                              );
                              if (res) setStatusToast(res.msg);
                            }}
                            className={`px-2.5 py-1.5 rounded-lg font-bold text-[11px] cursor-pointer border ${
                              isDisplayed
                                ? 'bg-rose-500/20 border-rose-400/40 text-rose-200 hover:bg-rose-500/30'
                                : 'bg-indigo-500/25 border-indigo-400/50 text-indigo-100 hover:bg-indigo-500/40'
                            }`}
                          >
                            {isDisplayed ? 'Hide from 3D' : '👁️ See in Room'}
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        );
      })()}

      <PhonePlugMiniGame
        isOpen={showPhonePlugMiniGame}
        onClose={() => setShowPhonePlugMiniGame(false)}
        currentBatteryPercent={phoneBattery}
        onPlugSuccess={() => {
          if (onChargePhone?.()) {
            setStatusToast('⚡ Phone plugged in & charged to 100%!');
          }
        }}
      />
    </div>
  );
};
export default PlayerHome2D;
