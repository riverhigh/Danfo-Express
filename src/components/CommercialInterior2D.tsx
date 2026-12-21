import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Briefcase,
  Building2,
  CheckCircle2,
  Cpu,
  DoorOpen,
  Droplets,
  Fuel,
  Laptop,
  Layers,
  Lock,
  Megaphone,
  Monitor,
  Package,
  Power,
  RotateCcw,
  ShoppingBag,
  Smartphone,
  Store,
  Unlock,
  Users,
  Utensils,
  Wallet,
  Wrench,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import {
  BusinessAdTargetType,
  BusinessGeneratorState,
  BusinessWeeklyAdCampaign,
  CbcBusinessCategory,
  CbcCompanyRecord,
  GraphicsQualityPreset,
  HomeStorageBox,
  IslandDealershipState,
  LeasedOfficeRecord,
  OfficeNpcEmployeeRecord,
  OfficeSpaceSpec,
  OwnedBusinessRecord,
  OwnedExportBusinessRecord,
  RamazonItemId,
  RentedCommercialProperty,
  RikanoTankCapacityLiters,
  RoadsideShop,
  RoadsideShopItem,
} from '../types/game';
import {
  CBC_MONTHLY_WASH_LIMIT,
  CBC_ORDER_MAX_QTY,
  CBC_ORDER_MIN_QTY,
  CBC_REGISTRATION_FEE_NAIRA,
  CBC_STORE_CATALOG,
  CBC_STORE_MAX_CAPACITY,
  COMPANY_BANK_ACCOUNT_FEE_NAIRA,
  MAX_CBC_COMPANIES,
  NPC_MONTHLY_CLEAN_SALES_PER_EMPLOYEE,
  NPC_MONTHLY_DIRTY_WASH_PER_EMPLOYEE,
  OFFICE_NPC_CANDIDATES,
  PHONE_ROOT_COST_NAIRA,
  WEEKLY_BUSINESS_AD_PACKAGES,
} from '../game/economyData';
import {
  GRAPHICS_QUALITY_PRESETS,
  PLAYER_OUTFITS,
  RIKANO_400_SERVICE_COST,
  RIKANO_BUSINESS_400_SPEC,
  RIKANO_BUSINESS_400_TANK_OPTIONS,
  computeRikanoServiceStatus,
} from '../game/config';
import {
  RAMAZON_CATALOG,
  RAMAZON_OFFICE_SALE_COOLDOWN_DAYS,
  btcToUsd,
  getRamazonMonthKey,
  getRamazonOfficeResellNaira,
} from '../game/naijaVestAndUnderground';
import { extractRamazonItemId } from '../game/storageSystem';
import { buildStylizedHuman, isSharedHumanResource } from '../game/three/ProceduralHuman';
import { applyAvatarPose, AvatarPoseMode } from '../game/three/avatarPose';
import { soundEngine } from '../audio/soundEngine';

export interface WalkableBusinessSpec {
  id: string;
  name: string;
  location: string;
  icon: string;
  kind: 'OWNED_BIZ' | 'COMMERCIAL';
  dailyIncomeNaira: number;
}

export type CommercialInteriorTarget =
  | { kind: 'STORE'; shop: RoadsideShop }
  | { kind: 'OFFICE'; office: OfficeSpaceSpec }
  | { kind: 'BUSINESS'; biz: WalkableBusinessSpec };

type CutawayWallMode = 'NO_ROOF' | 'LOW_WALLS' | 'NO_WALLS';
type OfficePcTab = 'OVERVIEW' | 'COMPANIES' | 'STOCK' | 'STAFF' | 'ADS';

interface CommercialInterior2DProps {
  target: CommercialInteriorTarget | null;
  walletNaira: number;
  bankBalanceNaira: number;
  playerName: string;
  playerGender?: 'MALE' | 'FEMALE';
  equippedOutfitId?: string;
  graphicsQuality?: GraphicsQualityPreset;
  hygienePercent?: number;
  dayNumber?: number;
  laptopBtcBalance?: number;
  businessMonthlyWashes?: Record<string, { monthKey: number; count: number }>;
  ownedBusinesses?: OwnedBusinessRecord[];
  rentedCommercial?: RentedCommercialProperty[];
  ownedExportBusinesses?: OwnedExportBusinessRecord[];
  islandDealership?: IslandDealershipState;
  businessWeeklyAds?: BusinessWeeklyAdCampaign[];
  onClose: () => void;
  // Store callbacks
  onBuyShopItem: (item: RoadsideShopItem, consumeImmediately?: boolean) => void;
  onWashHandsFree?: () => void;
  // Tech Hub / Phone Root & Laptop Repair callbacks
  phoneRooted?: boolean;
  onRootPhone?: (payFrom: 'WALLET' | 'BANK') => { ok: boolean; msg: string };
  laptopOwned?: boolean;
  laptopInBag?: boolean;
  laptopBroken?: boolean;
  onOpenLaptop?: () => void;
  onOpenLaptopRepair?: () => void;
  onOpenPhoneRepairShop?: () => void;
  // Office & Business callbacks
  leasedOffices?: LeasedOfficeRecord[];
  officeEmployees?: OfficeNpcEmployeeRecord[];
  cbcCompanies?: CbcCompanyRecord[];
  onLeaseOffice?: (officeId: string, payFrom: 'WALLET' | 'BANK') => { ok: boolean; msg: string };
  onRegisterCbcCompany?: (
    name: string,
    category: CbcBusinessCategory,
    payFrom: 'BANK' | 'WALLET'
  ) => { ok: boolean; msg: string };
  onRequestCompanyBankAccount?: (
    companyId: string,
    payFrom: 'BANK' | 'WALLET'
  ) => { ok: boolean; msg: string };
  onDepositCompanyBank?: (
    companyId: string,
    amountNaira: number,
    fromAccount: 'BANK' | 'WALLET'
  ) => { ok: boolean; msg: string };
  onWithdrawCompanyBank?: (
    companyId: string,
    amountNaira: number
  ) => { ok: boolean; msg: string };
  onAssignCompanyOffice?: (
    companyId: string,
    officeId: string | null
  ) => { ok: boolean; msg: string };
  onHireOfficeNpc?: (
    candidateId: string,
    officeId: string,
    companyId: string | null
  ) => { ok: boolean; msg: string };
  onManageOfficeNpc?: (
    employeeId: string,
    action: 'FIRE' | 'ASSIGN',
    officeId?: string,
    companyId?: string | null
  ) => { ok: boolean; msg: string };
  onLaunchBusinessWeeklyAd?: (
    businessId: string,
    businessName: string,
    businessType: BusinessAdTargetType,
    packageId: string,
    payFrom: 'BANK' | 'WALLET'
  ) => { ok: boolean; msg: string };
  onBuyWholesaleStoreStock?: (
    companyId: string,
    productId: string,
    qty: number,
    payFrom: 'PERSONAL_BANK' | 'COMPANY_BANK' | 'WALLET'
  ) => { ok: boolean; msg: string };
  onResellStoreStock?: (
    companyId: string,
    productId: string,
    qty: number,
    useStolenBtcWash: boolean
  ) => { ok: boolean; msg: string };
  onRunAgencyBusinessSale?: (
    businessId: string,
    businessName: string,
    estimatedSaleProfitNaira: number,
    useStolenBtcWash: boolean
  ) => { ok: boolean; msg: string };
  onOpenMyBiz?: () => void;
  homeStorageBoxes?: HomeStorageBox[];
  lastRamazonOfficeSaleDay?: number;
  onSellRamazonAtOwnOffice?: (
    companyId: string,
    boxId: string,
    itemId: RamazonItemId,
    qty: number
  ) => { ok: boolean; earnedNaira: number; msg: string };
  businessGenerator?: BusinessGeneratorState;
  onBuyBusinessGenerator?: (
    tankLiters?: RikanoTankCapacityLiters,
    payFrom?: 'WALLET' | 'BANK'
  ) => { ok: boolean; msg: string };
  onToggleBusinessGenerator?: () => { ok: boolean; msg: string };
  onServiceBusinessGenerator?: (payFrom?: 'WALLET' | 'BANK') => { ok: boolean; msg: string };
}

type InteriorStationAction =
  | 'EXIT'
  | 'CATALOG'
  | 'DINING'
  | 'WASH'
  | 'ROOT_DESK'
  | 'LAPTOP_DESK'
  | 'CEO_PC'
  | 'CEO_CHAIR'
  | 'LOUNGE_SEAT'
  | 'STAFF_DESK'
  | 'PORTABLE_LAPTOP';

interface InteriorInteractable {
  id: string;
  label: string;
  sublabel?: string;
  action: InteriorStationAction;
  walkX: number;
  walkZ: number;
  faceYaw: number;
  sitMode?: AvatarPoseMode;
  seatOffsetY?: number;
  deskIdx?: number;
}

interface DeskSlotLayout {
  idx: number;
  x: number;
  z: number;
  chairX: number;
  chairZ: number;
  faceYaw: number;
}

const DESK_SLOTS_5: DeskSlotLayout[] = [
  { idx: 0, x: -5.8, z: -3.6, chairX: -5.8, chairZ: -2.4, faceYaw: Math.PI },
  { idx: 1, x: -1.6, z: -3.6, chairX: -1.6, chairZ: -2.4, faceYaw: Math.PI },
  { idx: 2, x: -5.8, z: 0.4, chairX: -5.8, chairZ: 1.6, faceYaw: Math.PI },
  { idx: 3, x: -1.6, z: 0.4, chairX: -1.6, chairZ: 1.6, faceYaw: Math.PI },
  { idx: 4, x: -3.7, z: -1.6, chairX: -3.7, chairZ: -0.4, faceYaw: Math.PI },
];

const inferNpcGender = (emp: OfficeNpcEmployeeRecord): 'MALE' | 'FEMALE' => {
  if (emp.avatar.includes('👩') || /tolu|amina/i.test(emp.name)) return 'FEMALE';
  return 'MALE';
};

const pickNpcOutfitId = (emp: OfficeNpcEmployeeRecord, idx: number): string => {
  if (emp.specialty === 'FINANCE') return 'island_chairman';
  if (emp.specialty === 'TECH_OPS') return 'cyber_phantom';
  const pool = ['lagos_corporate', 'danfo_captain', 'island_chairman', 'street_king'];
  return pool[idx % pool.length];
};

const resolveOutfit = (outfitId: string) =>
  PLAYER_OUTFITS.find((o) => o.id === outfitId) || PLAYER_OUTFITS[0];

const createInteriorBackdropTexture = (accentHex: string): THREE.CanvasTexture => {
  const canvas = document.createElement('canvas');
  canvas.width = 16;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0, '#070b16');
  grad.addColorStop(0.45, '#11192e');
  grad.addColorStop(0.75, '#1e293b');
  grad.addColorStop(1, '#0b101d');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 16, 512);
  ctx.fillStyle = `${accentHex}1c`;
  ctx.fillRect(0, 310, 16, 120);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
};

const createTileFloorTexture = (
  baseA: string,
  baseB: string,
  grout: string,
  repeat = 6
): THREE.CanvasTexture => {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = grout;
  ctx.fillRect(0, 0, 256, 256);
  const half = 128;
  const pad = 3;
  ctx.fillStyle = baseA;
  ctx.fillRect(pad, pad, half - pad * 2, half - pad * 2);
  ctx.fillRect(half + pad, half + pad, half - pad * 2, half - pad * 2);
  ctx.fillStyle = baseB;
  ctx.fillRect(half + pad, pad, half - pad * 2, half - pad * 2);
  ctx.fillRect(pad, half + pad, half - pad * 2, half - pad * 2);
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeat, repeat);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
};

export const CommercialInterior2D: React.FC<CommercialInterior2DProps> = ({
  target,
  walletNaira,
  bankBalanceNaira,
  playerName,
  playerGender = 'MALE',
  equippedOutfitId = 'lagos_corporate',
  graphicsQuality = 'HIGH_45FPS',
  hygienePercent = 100,
  dayNumber = 1,
  laptopBtcBalance = 0,
  businessMonthlyWashes = {},
  ownedBusinesses = [],
  rentedCommercial = [],
  ownedExportBusinesses = [],
  islandDealership,
  businessWeeklyAds = [],
  onClose,
  onBuyShopItem,
  onWashHandsFree,
  phoneRooted = false,
  onRootPhone,
  laptopOwned = false,
  laptopInBag = false,
  laptopBroken = false,
  onOpenLaptop,
  onOpenLaptopRepair,
  onOpenPhoneRepairShop,
  leasedOffices = [],
  officeEmployees = [],
  cbcCompanies = [],
  onLeaseOffice,
  onRegisterCbcCompany,
  onRequestCompanyBankAccount,
  onDepositCompanyBank,
  onWithdrawCompanyBank,
  onAssignCompanyOffice,
  onHireOfficeNpc,
  onManageOfficeNpc,
  onLaunchBusinessWeeklyAd,
  onBuyWholesaleStoreStock,
  onResellStoreStock: _onResellStoreStock,
  onRunAgencyBusinessSale: _onRunAgencyBusinessSale,
  onOpenMyBiz,
  homeStorageBoxes = [],
  lastRamazonOfficeSaleDay = 0,
  onSellRamazonAtOwnOffice,
  businessGenerator,
  onBuyBusinessGenerator,
  onToggleBusinessGenerator,
  onServiceBusinessGenerator,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [cutawayMode, setCutawayMode] = useState<CutawayWallMode>('LOW_WALLS');
  const [activeDrawer, setActiveDrawer] = useState<'NONE' | 'SHOP' | 'STAFF_DESK' | 'CEO_PC'>('NONE');
  const [selectedDeskIdx, setSelectedDeskIdx] = useState<number>(0);
  const [pcTab, setPcTab] = useState<OfficePcTab>('OVERVIEW');
  const [payFrom, setPayFrom] = useState<'BANK' | 'WALLET'>('BANK');
  const [filterCategory, setFilterCategory] = useState<'ALL' | 'EDIBLE' | 'BAG_GEAR'>('ALL');
  const [feedback, setFeedback] = useState<string | null>(null);
  const [officeAcHp, setOfficeAcHp] = useState<0 | 1 | 2 | 5>(0);
  const [activeHint, setActiveHint] = useState<string>('Tap any desk, chair, employee, or the 3D CEO PC');
  const [avatarPoseLabel, setAvatarPoseLabel] = useState<string>('Standing');

  // Form state inside 3D Office PC
  const [newCompName, setNewCompName] = useState<string>('');
  const [newCompCat, setNewCompCat] = useState<CbcBusinessCategory>('PHONES_GADGETS');
  const [transferAmountInput, setTransferAmountInput] = useState<string>('100000');
  const [selectedAdBizId, setSelectedAdBizId] = useState<string>('');
  const [stockOrderQty, setStockOrderQty] = useState<number>(CBC_ORDER_MIN_QTY);
  const [selectedBizRikanoTank, setSelectedBizRikanoTank] = useState<RikanoTankCapacityLiters>(200);

  const shop = target?.kind === 'STORE' ? target.shop : null;
  const office = target?.kind === 'OFFICE' ? target.office : null;
  const biz = target?.kind === 'BUSINESS' ? target.biz : null;

  const isBokuaa = Boolean(shop && shop.brand === 'BOKUAA');
  const isYokoya = Boolean(shop && (shop.brand === 'YOKOYA' || shop.category === 'BUKKA'));
  const isTechHub = Boolean(shop && shop.category === 'TECH');
  const isAutoParts = Boolean(shop && shop.category === 'AUTO_PARTS');

  const isOfficeOrBiz = Boolean(office || biz);

  const currentLease = useMemo(
    () => (office ? leasedOffices.find((l) => l.officeId === office.id) || null : null),
    [office, leasedOffices]
  );

  // For OFFICE show staff assigned to this office; for BUSINESS show all staff or linked office staff
  const staffAtPremises = useMemo(() => {
    if (office) return officeEmployees.filter((e) => e.officeId === office.id);
    if (biz) return officeEmployees;
    return [];
  }, [office, biz, officeEmployees]);

  const companiesAtOffice = useMemo(() => {
    if (office) return cbcCompanies.filter((c) => c.assignedOfficeId === office.id);
    return cbcCompanies;
  }, [office, cbcCompanies]);

  const deskCapacity = office ? office.deskCapacity : 4;

  // Refs for Three.js live interactions without recreating WebGL context
  const cutawayRef = useRef<CutawayWallMode>(cutawayMode);
  cutawayRef.current = cutawayMode;

  const cameraControlsRef = useRef<{
    zoom: number;
    yawOffset: number;
    pitchOffset: number;
    reset: () => void;
    walkToAction: (action: InteriorStationAction, deskIdx?: number) => void;
  }>({
    zoom: 1,
    yawOffset: 0,
    pitchOffset: 0,
    reset: () => {},
    walkToAction: () => {},
  });

  const npcGroupRef = useRef<THREE.Group | null>(null);
  const npcAnimatedRefs = useRef<Array<{ human: ReturnType<typeof buildStylizedHuman>; phase: number }>>([]);
  const monitorScreenRefs = useRef<THREE.MeshStandardMaterial[]>([]);
  const wallRefs = useRef<{ lowWalls: THREE.Object3D[]; highWalls: THREE.Object3D[]; roofGroup: THREE.Object3D[] }>({
    lowWalls: [],
    highWalls: [],
    roofGroup: [],
  });
  const pendingActionRef = useRef<(() => void) | null>(null);

  const targetKey = target
    ? target.kind === 'STORE'
      ? `STORE:${target.shop.id}`
      : target.kind === 'OFFICE'
        ? `OFFICE:${target.office.id}`
        : `BUSINESS:${target.biz.id}`
    : 'NONE';

  const latestInteractCallbackRef = useRef<(item: InteriorInteractable) => void>(() => {});
  latestInteractCallbackRef.current = (item: InteriorInteractable) => {
    if (item.action === 'EXIT') {
      onClose();
      return;
    }
    if (item.action === 'CEO_PC') {
      setPcTab('OVERVIEW');
      setActiveDrawer('CEO_PC');
      setActiveHint('Logged into 3D Executive Desktop PC');
      return;
    }
    if (item.action === 'PORTABLE_LAPTOP') {
      if (onOpenLaptop) {
        onOpenLaptop();
      } else {
        setFeedback('Carry your EkoBook Laptop in your bag to boot it at your office desk.');
      }
      return;
    }
    if (item.action === 'CEO_CHAIR') {
      setActiveHint('Seated at Executive Desk — click the 3D PC monitor to manage operations.');
      return;
    }
    if (item.action === 'LOUNGE_SEAT') {
      setActiveHint('Relaxing in the visitor lounge.');
      return;
    }
    if (item.action === 'STAFF_DESK') {
      setSelectedDeskIdx(item.deskIdx ?? 0);
      setActiveDrawer('STAFF_DESK');
      setActiveHint(`Inspecting Workstation #${(item.deskIdx ?? 0) + 1}`);
      return;
    }
    if (item.action === 'WASH') {
      onWashHandsFree?.();
      setFeedback('🧼 Washed hands clean at Yokoya basin (+15 Hygiene)!');
      setActiveDrawer('SHOP');
      return;
    }
    if (
      item.action === 'CATALOG' ||
      item.action === 'DINING' ||
      item.action === 'ROOT_DESK' ||
      item.action === 'LAPTOP_DESK'
    ) {
      setActiveDrawer('SHOP');
      setActiveHint(item.sublabel || item.label);
    }
  };

  // Sync cutaway wall heights cleanly without rebuilding scene
  useEffect(() => {
    const { lowWalls, highWalls, roofGroup } = wallRefs.current;
    for (const w of lowWalls) {
      w.visible = cutawayMode !== 'NO_WALLS';
    }
    for (const w of highWalls) {
      w.visible = cutawayMode === 'NO_ROOF';
    }
    for (const r of roofGroup) {
      r.visible = false;
    }
  }, [cutawayMode, targetKey]);

  // Sync seated NPC staff meshes + monitor glow dynamically when staffAtPremises changes
  useEffect(() => {
    const group = npcGroupRef.current;
    if (!group) return;

    while (group.children.length > 0) {
      const child = group.children[0];
      group.remove(child);
      child.traverse((obj) => {
        const mesh = obj as THREE.Mesh;
        if (mesh.geometry && !isSharedHumanResource(mesh.geometry)) mesh.geometry.dispose();
        const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
        for (const m of mats) {
          if (m && !isSharedHumanResource(m)) m.dispose();
        }
      });
    }
    npcAnimatedRefs.current = [];

    if (!isOfficeOrBiz) return;

    const slots = DESK_SLOTS_5.slice(0, deskCapacity);
    slots.forEach((slot, idx) => {
      const emp = staffAtPremises[idx];
      const mat = monitorScreenRefs.current[idx];
      if (mat) {
        mat.color.setHex(emp ? 0x0ea5e9 : 0x1e293b);
        mat.emissive.setHex(emp ? 0x38bdf8 : 0x0f172a);
        mat.emissiveIntensity = emp ? 0.95 : 0.2;
      }
      if (!emp) return;

      const human = buildStylizedHuman({
        gender: inferNpcGender(emp),
        outfit: resolveOutfit(pickNpcOutfitId(emp, idx)),
        scale: 0.94,
        seated: true,
      });
      human.position.set(slot.chairX, 0.04, slot.chairZ);
      human.rotation.y = slot.faceYaw;
      human.userData.interactIdx = idx;
      group.add(human);
      npcAnimatedRefs.current.push({ human, phase: idx * 1.7 });
    });
  }, [isOfficeOrBiz, deskCapacity, staffAtPremises, targetKey]);

  // Build Three.js Isometric Interior Scene
  useEffect(() => {
    if (!target || !mountRef.current) return;
    const container = mountRef.current;
    const width = Math.max(320, container.clientWidth);
    const height = Math.max(240, container.clientHeight);
    const gfx = GRAPHICS_QUALITY_PRESETS[graphicsQuality] || GRAPHICS_QUALITY_PRESETS.HIGH_45FPS;

    const renderer = new THREE.WebGLRenderer({
      antialias: graphicsQuality !== 'LOW_24FPS',
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, gfx.maxPixelRatio));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = gfx.shadowsEnabled;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const accentHex = office
      ? office.accentHex
      : isBokuaa
        ? '#facc15'
        : isYokoya
          ? '#f97316'
          : isTechHub
            ? '#06b6d4'
            : isAutoParts
              ? '#f59e0b'
              : '#10b981';

    const scene = new THREE.Scene();
    const backdropTex = createInteriorBackdropTexture(accentHex);
    scene.background = backdropTex;

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;

    // Orthographic isometric camera
    const frustumHalf = 8.4;
    const aspect = width / height;
    const camera = new THREE.OrthographicCamera(
      -frustumHalf * aspect,
      frustumHalf * aspect,
      frustumHalf,
      -frustumHalf,
      0.1,
      120
    );

    const camTarget = new THREE.Vector3(0.4, 0.9, -0.2);
    let camYaw = Math.PI * 0.25;
    let camPitch = 0.62;
    let camZoom = 1.06;

    const updateCamera = () => {
      const dist = 26;
      const cx = camTarget.x + dist * Math.cos(camPitch) * Math.sin(camYaw);
      const cy = camTarget.y + dist * Math.sin(camPitch);
      const cz = camTarget.z + dist * Math.cos(camPitch) * Math.cos(camYaw);
      camera.position.set(cx, cy, cz);
      camera.lookAt(camTarget);
      camera.zoom = camZoom;
      camera.updateProjectionMatrix();
    };
    updateCamera();

    // Lighting
    const hemi = new THREE.HemisphereLight(0xf8fafc, 0x1e293b, 0.9);
    scene.add(hemi);

    const sun = new THREE.DirectionalLight(0xfffbeb, 1.55);
    sun.position.set(12, 18, 11);
    sun.castShadow = gfx.shadowsEnabled;
    sun.shadow.mapSize.set(1024, 1024);
    sun.shadow.camera.near = 2;
    sun.shadow.camera.far = 48;
    sun.shadow.camera.left = -14;
    sun.shadow.camera.right = 14;
    sun.shadow.camera.top = 14;
    sun.shadow.camera.bottom = -14;
    sun.shadow.bias = -0.0005;
    scene.add(sun);

    const fillLight = new THREE.DirectionalLight(0x93c5fd, 0.45);
    fillLight.position.set(-12, 8, -10);
    scene.add(fillLight);

    const disposableGeos: THREE.BufferGeometry[] = [];
    const disposableMats: THREE.Material[] = [];
    const disposableTexs: THREE.Texture[] = [backdropTex, envTex];
    const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
      disposableGeos.push(g);
      return g;
    };
    const trackMat = <T extends THREE.Material>(m: T): T => {
      disposableMats.push(m);
      return m;
    };

    const floorTex = isOfficeOrBiz
      ? createTileFloorTexture('#1e293b', '#243247', '#0f172a', 7)
      : isBokuaa
        ? createTileFloorTexture('#dbeafe', '#eff6ff', '#93c5fd', 7)
        : isYokoya
          ? createTileFloorTexture('#7c2d12', '#9a3412', '#431407', 6)
          : isTechHub
            ? createTileFloorTexture('#0f172a', '#162238', '#083344', 7)
            : createTileFloorTexture('#292524', '#332f2e', '#1c1917', 6);
    disposableTexs.push(floorTex);

    // Structural Slab + Floor
    const slabMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x0b1120, roughness: 0.9 }));
    const slab = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(19.6, 0.4, 14.0)), slabMat);
    slab.position.set(0, -0.22, 0);
    slab.receiveShadow = true;
    scene.add(slab);

    const floorMat = trackMat(new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.55, metalness: 0.08 }));
    const floorMesh = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(19.2, 13.6)), floorMat);
    floorMesh.rotation.x = -Math.PI / 2;
    floorMesh.position.y = 0.0;
    floorMesh.receiveShadow = true;
    floorMesh.userData.isFloor = true;
    scene.add(floorMesh);

    // Cutaway outer walls
    const lowWallGroup: THREE.Object3D[] = [];
    const highWallGroup: THREE.Object3D[] = [];
    const wallColor = isOfficeOrBiz ? 0x1e293b : isBokuaa ? 0x1d4ed8 : isYokoya ? 0x7c2d12 : isTechHub ? 0x0f172a : 0x292524;
    const wallMat = trackMat(new THREE.MeshStandardMaterial({ color: wallColor, roughness: 0.72 }));
    const trimMat = trackMat(new THREE.MeshStandardMaterial({ color: new THREE.Color(accentHex), roughness: 0.35, metalness: 0.35 }));

    const addSegmentedWall = (x: number, y: number, z: number, w: number, h: number, d: number, isUpper = false) => {
      const m = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(w, h, d)), wallMat);
      m.position.set(x, y, z);
      m.castShadow = true;
      m.receiveShadow = true;
      scene.add(m);
      if (isUpper) highWallGroup.push(m);
      else lowWallGroup.push(m);
      return m;
    };

    // Back wall (lower 1.3m + upper 1.9m)
    addSegmentedWall(0, 0.65, -6.75, 19.4, 1.3, 0.25, false);
    addSegmentedWall(0, 2.25, -6.75, 19.4, 1.9, 0.25, true);
    // Accent crown strip along back wall
    const crownStrip = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(19.4, 0.14, 0.28)), trimMat);
    crownStrip.position.set(0, 1.32, -6.74);
    scene.add(crownStrip);
    lowWallGroup.push(crownStrip);

    // Left wall
    addSegmentedWall(-9.55, 0.65, 0, 0.25, 1.3, 13.7, false);
    addSegmentedWall(-9.55, 2.25, 0, 0.25, 1.9, 13.7, true);
    // Right wall
    addSegmentedWall(9.55, 0.65, 0, 0.25, 1.3, 13.7, false);
    addSegmentedWall(9.55, 2.25, 0, 0.25, 1.9, 13.7, true);

    wallRefs.current = { lowWalls: lowWallGroup, highWalls: highWallGroup, roofGroup: [] };
    for (const w of lowWallGroup) w.visible = cutawayRef.current !== 'NO_WALLS';
    for (const w of highWallGroup) w.visible = cutawayRef.current === 'NO_ROOF';

    // Entrance threshold mat & glass door pillars at z = 6.6
    const doorMatMesh = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(2.6, 0.04, 1.1)),
      trackMat(new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.9 }))
    );
    doorMatMesh.position.set(0, 0.02, 6.1);
    scene.add(doorMatMesh);

    const doorGlowStrip = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(2.3, 0.05, 0.1)),
      trackMat(new THREE.MeshStandardMaterial({ color: 0x22c55e, emissive: 0x22c55e, emissiveIntensity: 0.9 }))
    );
    doorGlowStrip.position.set(0, 0.03, 6.55);
    scene.add(doorGlowStrip);

    const interactables: InteriorInteractable[] = [];
    const clickableMeshes: Array<{ mesh: THREE.Object3D; interactableIndex: number }> = [];

    const registerInteractable = (item: InteriorInteractable, meshes: THREE.Object3D[]) => {
      const idx = interactables.length;
      interactables.push(item);
      for (const m of meshes) {
        m.userData.interactableIndex = idx;
        clickableMeshes.push({ mesh: m, interactableIndex: idx });
      }
      return idx;
    };

    registerInteractable(
      {
        id: 'exit-door',
        label: 'Exit to Street',
        sublabel: 'Step outside to Lagos',
        action: 'EXIT',
        walkX: 0,
        walkZ: 5.5,
        faceYaw: 0,
      },
      [doorMatMesh, doorGlowStrip]
    );

    const woodMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.55 }));
    const darkMetalMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.35, metalness: 0.6 }));
    const chromeMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.2, metalness: 0.85 }));
    const glassMat = trackMat(
      new THREE.MeshPhysicalMaterial({
        color: 0xbae6fd,
        transparent: true,
        opacity: 0.28,
        roughness: 0.08,
        metalness: 0.1,
      })
    );
    const leatherMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.45 }));

    const buildChairMesh = (x: number, z: number, yaw: number, cushionColor = 0x1e293b, exec = false) => {
      const g = new THREE.Group();
      const cushMat = trackMat(new THREE.MeshStandardMaterial({ color: cushionColor, roughness: 0.55 }));
      // Base pedestal / legs
      const ped = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.05, 0.24, 0.44, 12)), chromeMat);
      ped.position.y = 0.22;
      g.add(ped);
      // Seat cushion
      const seat = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(exec ? 0.64 : 0.52, 0.1, exec ? 0.62 : 0.5)),
        cushMat
      );
      seat.position.y = 0.46;
      seat.castShadow = true;
      g.add(seat);
      // Backrest
      const back = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(exec ? 0.62 : 0.5, exec ? 0.72 : 0.52, 0.09)),
        cushMat
      );
      back.position.set(0, exec ? 0.84 : 0.72, exec ? -0.27 : -0.22);
      back.castShadow = true;
      g.add(back);
      if (exec) {
        const armL = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.07, 0.22, 0.45)), leatherMat);
        armL.position.set(-0.31, 0.62, 0);
        const armR = armL.clone();
        armR.position.x = 0.31;
        g.add(armL, armR);
      }
      g.position.set(x, 0, z);
      g.rotation.y = yaw;
      scene.add(g);
      return g;
    };

    const buildPlant = (x: number, z: number, scale = 1) => {
      const g = new THREE.Group();
      const pot = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.28 * scale, 0.22 * scale, 0.48 * scale, 12)),
        trackMat(new THREE.MeshStandardMaterial({ color: 0xd6d3d1, roughness: 0.7 }))
      );
      pot.position.y = 0.24 * scale;
      pot.castShadow = true;
      g.add(pot);
      const leafMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.65 }));
      for (let i = 0; i < 6; i++) {
        const frond = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.24 * scale, 8, 6)), leafMat);
        const ang = (i / 6) * Math.PI * 2;
        frond.scale.set(1.3, 0.45, 0.7);
        frond.position.set(Math.cos(ang) * 0.22 * scale, (0.62 + (i % 2) * 0.14) * scale, Math.sin(ang) * 0.22 * scale);
        frond.rotation.y = ang;
        frond.castShadow = true;
        g.add(frond);
      }
      g.position.set(x, 0, z);
      scene.add(g);
    };

    monitorScreenRefs.current = [];
    const npcGroup = new THREE.Group();
    scene.add(npcGroup);
    npcGroupRef.current = npcGroup;

    if (isOfficeOrBiz) {
      // Decorative office carpet under workstation bullpen
      const bullpenRug = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(9.6, 0.025, 8.8)),
        trackMat(new THREE.MeshStandardMaterial({ color: 0x172554, roughness: 0.92 }))
      );
      bullpenRug.position.set(-3.7, 0.015, -1.6);
      bullpenRug.receiveShadow = true;
      scene.add(bullpenRug);

      // Corporate signboard on back wall
      const signBoard = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(4.6, 0.85, 0.12)),
        trackMat(new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.35, metalness: 0.5 }))
      );
      signBoard.position.set(-3.5, 1.05, -6.58);
      scene.add(signBoard);
      const signAccent = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(4.2, 0.14, 0.14)),
        trackMat(new THREE.MeshStandardMaterial({ color: new THREE.Color(accentHex), emissive: new THREE.Color(accentHex), emissiveIntensity: 0.7 }))
      );
      signAccent.position.set(-3.5, 0.72, -6.56);
      scene.add(signAccent);

      // Employee Desks (4–5 workstations)
      const slots = DESK_SLOTS_5.slice(0, deskCapacity);
      const deskTopMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.4 }));
      slots.forEach((slot, idx) => {
        const dg = new THREE.Group();
        const top = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.15, 0.08, 1.05)), deskTopMat);
        top.position.y = 0.76;
        top.castShadow = true;
        top.receiveShadow = true;
        dg.add(top);
        const legOffsets = [
          [-0.98, -0.45],
          [0.98, -0.45],
          [-0.98, 0.45],
          [0.98, 0.45],
        ];
        for (const [lx, lz] of legOffsets) {
          const leg = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.07, 0.74, 0.07)), darkMetalMat);
          leg.position.set(lx, 0.37, lz);
          dg.add(leg);
        }
        // Monitor stand + glowing screen facing chair (+Z)
        const monStand = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.14, 0.2, 0.14)), darkMetalMat);
        monStand.position.set(0, 0.88, -0.18);
        dg.add(monStand);
        const monBody = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.84, 0.5, 0.05)), darkMetalMat);
        monBody.position.set(0, 1.14, -0.2);
        dg.add(monBody);
        const scrMat = trackMat(
          new THREE.MeshStandardMaterial({
            color: 0x1e293b,
            emissive: 0x0f172a,
            emissiveIntensity: 0.25,
            roughness: 0.2,
          })
        );
        monitorScreenRefs.current[idx] = scrMat;
        const scr = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(0.76, 0.42)), scrMat);
        scr.position.set(0, 1.14, -0.172);
        dg.add(scr);
        // Keyboard + coffee mug
        const kb = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.42, 0.03, 0.16)), darkMetalMat);
        kb.position.set(0, 0.81, 0.16);
        dg.add(kb);
        const mug = new THREE.Mesh(
          trackGeo(new THREE.CylinderGeometry(0.05, 0.045, 0.1, 10)),
          trackMat(new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.4 }))
        );
        mug.position.set(0.68, 0.85, 0.15);
        dg.add(mug);

        dg.position.set(slot.x, 0, slot.z);
        scene.add(dg);

        const chairMesh = buildChairMesh(slot.chairX, slot.chairZ, slot.faceYaw, 0x334155, false);

        registerInteractable(
          {
            id: `staff-desk-${idx}`,
            label: `Workstation #${idx + 1}`,
            sublabel: 'Inspect or hire NPC employee',
            action: 'STAFF_DESK',
            walkX: slot.chairX + 0.9,
            walkZ: slot.chairZ + 0.9,
            faceYaw: Math.PI * 0.75,
            deskIdx: idx,
          },
          [dg, chairMesh]
        );
      });

      // ── PLAYER'S GLASS-PARTITIONED PRIVATE CEO OFFICE (Right Wing x: 2.9..9.4, z: -6.5..2.3) ──
      const ceoRug = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(5.6, 0.03, 7.6)),
        trackMat(new THREE.MeshStandardMaterial({ color: 0x312e81, roughness: 0.88 }))
      );
      ceoRug.position.set(6.15, 0.016, -2.1);
      ceoRug.receiveShadow = true;
      scene.add(ceoRug);

      // Glass partitions with open doorway at x=2.9, z: 0.1..2.1
      const addGlassWall = (x: number, z: number, w: number, d: number) => {
        const frameBottom = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(w, 0.16, d)), darkMetalMat);
        frameBottom.position.set(x, 0.08, z);
        const pane = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(w, 1.35, d)), glassMat);
        pane.position.set(x, 0.82, z);
        const frameTop = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(w, 0.08, d)), darkMetalMat);
        frameTop.position.set(x, 1.52, z);
        scene.add(frameBottom, pane, frameTop);
        lowWallGroup.push(frameBottom, pane, frameTop);
      };
      // Partition x=2.9 from z=-6.5 to z=0.0 (doorway from z=0.0 to z=2.3)
      addGlassWall(2.9, -3.25, 0.1, 6.5);
      // Partition front z=2.3 from x=2.9 to x=9.4
      addGlassWall(6.15, 2.3, 6.5, 0.1);

      // Mahogany CEO Desk at (6.2, -3.4)
      const ceoDeskGroup = new THREE.Group();
      const mahoganyMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x5c2c16, roughness: 0.38, metalness: 0.1 }));
      const ceoTop = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.2, 0.1, 1.35)), mahoganyMat);
      ceoTop.position.y = 0.78;
      ceoTop.castShadow = true;
      ceoTop.receiveShadow = true;
      ceoDeskGroup.add(ceoTop);
      const ceoModesty = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.0, 0.72, 0.12)), mahoganyMat);
      ceoModesty.position.set(0, 0.38, -0.52);
      ceoDeskGroup.add(ceoModesty);
      const ceoSidePedL = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.55, 0.72, 1.2)), mahoganyMat);
      ceoSidePedL.position.set(-1.25, 0.37, 0);
      const ceoSidePedR = ceoSidePedL.clone();
      ceoSidePedR.position.x = 1.25;
      ceoDeskGroup.add(ceoSidePedL, ceoSidePedR);
      ceoDeskGroup.position.set(6.2, 0, -3.4);
      scene.add(ceoDeskGroup);

      // Glowing Dual-Monitor 3D Desktop PC + Tower on CEO Desk
      const pcGroup = new THREE.Group();
      const tower = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.28, 0.56, 0.52)), darkMetalMat);
      tower.position.set(1.15, 1.11, -0.15);
      tower.castShadow = true;
      pcGroup.add(tower);
      const towerLed = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(0.03, 0.44, 0.04)),
        trackMat(new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x38bdf8, emissiveIntensity: 1.4 }))
      );
      towerLed.position.set(1.15, 1.11, 0.12);
      pcGroup.add(towerLed);

      const ceoScreenMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0x0284c7,
          emissive: 0x38bdf8,
          emissiveIntensity: 1.2,
          roughness: 0.15,
        })
      );
      for (const offset of [-0.46, 0.46]) {
        const stand = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.14, 0.2, 0.14)), chromeMat);
        stand.position.set(offset, 0.91, -0.25);
        const bezel = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.86, 0.54, 0.05)), darkMetalMat);
        bezel.position.set(offset, 1.2, -0.27);
        bezel.rotation.y = offset < 0 ? 0.14 : -0.14;
        const pane = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(0.78, 0.46)), ceoScreenMat);
        pane.position.set(offset + (offset < 0 ? 0.005 : -0.005), 1.2, -0.24);
        pane.rotation.y = offset < 0 ? 0.14 : -0.14;
        pcGroup.add(stand, bezel, pane);
      }
      const ceoKb = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.62, 0.03, 0.22)), darkMetalMat);
      ceoKb.position.set(0, 0.85, 0.2);
      pcGroup.add(ceoKb);
      pcGroup.position.set(6.2, 0, -3.4);
      scene.add(pcGroup);

      // Executive Swivel Chair at (6.2, -1.95) facing -Z (the CEO desk)
      const ceoChair = buildChairMesh(6.2, -1.95, Math.PI, 0x0f172a, true);

      // Optional Portable Laptop Dock on left corner of CEO desk
      if (laptopOwned && laptopInBag) {
        const lapGroup = new THREE.Group();
        const base = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.46, 0.03, 0.34)), chromeMat);
        base.position.set(0, 0.84, 0.15);
        const lid = new THREE.Mesh(
          trackGeo(new THREE.BoxGeometry(0.46, 0.32, 0.025)),
          trackMat(new THREE.MeshStandardMaterial({ color: 0x0ea5e9, emissive: 0x38bdf8, emissiveIntensity: 0.9 }))
        );
        lid.position.set(0, 0.99, -0.02);
        lid.rotation.x = -0.2;
        lapGroup.add(base, lid);
        lapGroup.position.set(4.85, 0, -3.35);
        scene.add(lapGroup);
        registerInteractable(
          {
            id: 'portable-laptop',
            label: 'Personal EkoBook Laptop',
            sublabel: 'Boot your personal darkweb & Ramazon OS',
            action: 'PORTABLE_LAPTOP',
            walkX: 4.9,
            walkZ: -2.0,
            faceYaw: Math.PI,
          },
          [lapGroup]
        );
      }

      // Bookshelf + Credenza behind CEO desk
      const shelf = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.6, 1.65, 0.5)), mahoganyMat);
      shelf.position.set(6.2, 0.82, -6.2);
      shelf.castShadow = true;
      scene.add(shelf);
      buildPlant(8.6, -5.8, 1.15);
      buildPlant(3.7, -5.8, 1.0);

      // Visitor Lounge (Front Left)
      const sofaGroup = new THREE.Group();
      const sofaMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x0f766e, roughness: 0.68 }));
      const sBase = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.4, 0.42, 0.9)), sofaMat);
      sBase.position.y = 0.21;
      sBase.castShadow = true;
      const sBack = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.4, 0.58, 0.2)), sofaMat);
      sBack.position.set(0, 0.62, -0.35);
      const sArmL = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.2, 0.32, 0.9)), sofaMat);
      sArmL.position.set(-1.1, 0.46, 0);
      const sArmR = sArmL.clone();
      sArmR.position.x = 1.1;
      sofaGroup.add(sBase, sBack, sArmL, sArmR);
      sofaGroup.position.set(-6.4, 0, 4.9);
      scene.add(sofaGroup);

      const coffeeTable = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(1.4, 0.38, 0.72)),
        woodMat
      );
      coffeeTable.position.set(-6.4, 0.19, 3.6);
      coffeeTable.castShadow = true;
      scene.add(coffeeTable);

      // Water dispenser near entrance
      const cooler = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(0.48, 1.1, 0.48)),
        trackMat(new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.3 }))
      );
      cooler.position.set(-8.6, 0.55, 2.8);
      const jug = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.18, 0.18, 0.42, 12)),
        trackMat(new THREE.MeshPhysicalMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.65 }))
      );
      jug.position.set(-8.6, 1.3, 2.8);
      scene.add(cooler, jug);

      registerInteractable(
        {
          id: 'ceo-pc',
          label: '3D CEO Desktop PC',
          sublabel: 'Open corporate management console',
          action: 'CEO_PC',
          walkX: 6.2,
          walkZ: -1.95,
          faceYaw: Math.PI,
          sitMode: 'SIT_TYPING',
          seatOffsetY: 0.46,
        },
        [pcGroup, ceoDeskGroup]
      );

      registerInteractable(
        {
          id: 'ceo-chair',
          label: 'CEO Executive Chair',
          sublabel: 'Sit at your private desk',
          action: 'CEO_CHAIR',
          walkX: 6.2,
          walkZ: -1.95,
          faceYaw: Math.PI,
          sitMode: 'SIT_RELAX',
          seatOffsetY: 0.46,
        },
        [ceoChair]
      );

      registerInteractable(
        {
          id: 'lounge-sofa',
          label: 'Reception Sofa',
          sublabel: 'Take a seat in the lobby',
          action: 'LOUNGE_SEAT',
          walkX: -6.4,
          walkZ: 4.95,
          faceYaw: 0,
          sitMode: 'SIT_RELAX',
          seatOffsetY: 0.42,
        },
        [sofaGroup]
      );
    } else {
      // ── STORE / TECH HUB / YOKOYA / LADIPO 3D INTERIOR ──
      const counterColor = isBokuaa ? 0x1d4ed8 : isYokoya ? 0x9a3412 : isTechHub ? 0x0e7490 : 0x3f3f46;
      const counterMat = trackMat(new THREE.MeshStandardMaterial({ color: counterColor, roughness: 0.45 }));
      const counter = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(4.6, 1.05, 1.1)), counterMat);
      counter.position.set(4.8, 0.525, -3.5);
      counter.castShadow = true;
      counter.receiveShadow = true;
      scene.add(counter);

      // Cashier / Shopkeeper NPC behind counter
      const clerk = buildStylizedHuman({
        gender: isYokoya ? 'FEMALE' : 'MALE',
        outfit: resolveOutfit(isTechHub ? 'cyber_phantom' : 'lagos_hustler'),
        scale: 0.95,
      });
      clerk.position.set(4.8, 0, -4.8);
      clerk.rotation.y = 0;
      scene.add(clerk);

      // Merchandise Shelving Rows
      const shelfMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.5 }));
      const boxColors = [0xfacc15, 0x38bdf8, 0xf97316, 0x34d399];
      for (let r = 0; r < 2; r++) {
        const sx = -6.2 + r * 3.8;
        const rack = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.1, 1.8, 5.2)), shelfMat);
        rack.position.set(sx, 0.9, -2.5);
        rack.castShadow = true;
        scene.add(rack);
        for (let tier = 0; tier < 3; tier++) {
          for (let b = 0; b < 4; b++) {
            const box = new THREE.Mesh(
              trackGeo(new THREE.BoxGeometry(0.45, 0.32, 0.7)),
              trackMat(new THREE.MeshStandardMaterial({ color: boxColors[(tier + b + r) % boxColors.length], roughness: 0.4 }))
            );
            box.position.set(sx + 0.38, 0.42 + tier * 0.54, -4.2 + b * 1.15);
            scene.add(box);
          }
        }
        registerInteractable(
          {
            id: `store-aisle-${r}`,
            label: isAutoParts ? 'Auto Parts Rack' : isTechHub ? 'Gadgets & Accessories' : 'Merchandise Aisle',
            sublabel: 'Browse & buy store stock',
            action: 'CATALOG',
            walkX: sx + 1.4,
            walkZ: -2.5,
            faceYaw: -Math.PI / 2,
          },
          [rack]
        );
      }

      registerInteractable(
        {
          id: 'store-counter',
          label: 'POS Checkout Counter',
          sublabel: 'Pay with Cash or Bank POS',
          action: 'CATALOG',
          walkX: 4.8,
          walkZ: -2.0,
          faceYaw: Math.PI,
        },
        [counter]
      );

      if (isBokuaa) {
        // Supermarket Illuminated Glass Drink Coolers along back wall + Checkout Conveyor
        const coolerBodyMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.35 }));
        const coolerGlassMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xbae6fd, emissive: 0x0284c7, emissiveIntensity: 0.45, roughness: 0.12 }));
        for (let c = 0; c < 3; c++) {
          const cx = -5.4 + c * 2.4;
          const cooler = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.0, 2.3, 0.85)), coolerBodyMat);
          cooler.position.set(cx, 1.15, -5.9);
          const glassFront = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.75, 1.85, 0.08)), coolerGlassMat);
          glassFront.position.set(cx, 1.2, -5.46);
          scene.add(cooler, glassFront);
        }
      }
      if (isYokoya) {
        // Restaurant Steaming Food Warmer Serving Bar
        const warmerBar = new THREE.Mesh(
          trackGeo(new THREE.BoxGeometry(3.6, 0.95, 0.95)),
          trackMat(new THREE.MeshStandardMaterial({ color: 0x7c2d12, roughness: 0.4 }))
        );
        warmerBar.position.set(0.2, 0.475, -5.5);
        scene.add(warmerBar);
        for (let pt = 0; pt < 3; pt++) {
          const tray = new THREE.Mesh(
            trackGeo(new THREE.BoxGeometry(0.85, 0.14, 0.55)),
            trackMat(new THREE.MeshStandardMaterial({ color: 0xe2e8f0, emissive: 0xf97316, emissiveIntensity: 0.25, metalness: 0.7 }))
          );
          tray.position.set(-0.8 + pt * 1.0, 0.98, -5.5);
          scene.add(tray);
        }
        // Dining tables + clickable chairs + hand-wash sink
        for (let t = 0; t < 2; t++) {
          const tx = -5.6 + t * 4.2;
          const tz = 3.2;
          const tbl = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.5, 0.76, 1.1)), woodMat);
          tbl.position.set(tx, 0.38, tz);
          tbl.castShadow = true;
          scene.add(tbl);
          const dChair = buildChairMesh(tx, tz + 1.05, Math.PI, 0xb45309, false);
          registerInteractable(
            {
              id: `dining-chair-${t}`,
              label: 'Dining Table',
              sublabel: 'Sit down & eat fresh swallow',
              action: 'DINING',
              walkX: tx,
              walkZ: tz + 1.05,
              faceYaw: Math.PI,
              sitMode: 'SIT_RELAX',
              seatOffsetY: 0.46,
            },
            [tbl, dChair]
          );
        }
        const sink = new THREE.Mesh(
          trackGeo(new THREE.BoxGeometry(1.1, 0.92, 0.7)),
          trackMat(new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.25 }))
        );
        sink.position.set(7.8, 0.46, 2.2);
        scene.add(sink);
        registerInteractable(
          {
            id: 'wash-basin',
            label: 'Hand-Wash Basin',
            sublabel: 'Free hygiene boost (+15%)',
            action: 'WASH',
            walkX: 6.7,
            walkZ: 2.2,
            faceYaw: Math.PI / 2,
          },
          [sink]
        );
      }

      if (isTechHub) {
        const rootBench = new THREE.Mesh(
          trackGeo(new THREE.BoxGeometry(2.4, 0.85, 1.1)),
          trackMat(new THREE.MeshStandardMaterial({ color: 0x083344, roughness: 0.35 }))
        );
        rootBench.position.set(5.2, 0.425, 2.4);
        const rootGlow = new THREE.Mesh(
          trackGeo(new THREE.BoxGeometry(1.1, 0.35, 0.08)),
          trackMat(new THREE.MeshStandardMaterial({ color: 0x22d3ee, emissive: 0x22d3ee, emissiveIntensity: 1.1 }))
        );
        rootGlow.position.set(5.2, 1.05, 2.3);
        scene.add(rootBench, rootGlow);
        const rootChair = buildChairMesh(5.2, 3.6, Math.PI, 0x0e7490, false);
        registerInteractable(
          {
            id: 'root-bench',
            label: 'Phone Rooting Bench',
            sublabel: 'Flash EkoRoot SuperUser APK',
            action: 'ROOT_DESK',
            walkX: 5.2,
            walkZ: 3.6,
            faceYaw: Math.PI,
            sitMode: 'SIT_TYPING',
            seatOffsetY: 0.46,
          },
          [rootBench, rootGlow, rootChair]
        );

        const repairBench = new THREE.Mesh(
          trackGeo(new THREE.BoxGeometry(2.4, 0.85, 1.1)),
          trackMat(new THREE.MeshStandardMaterial({ color: 0x312e81, roughness: 0.35 }))
        );
        repairBench.position.set(-4.8, 0.425, 3.2);
        scene.add(repairBench);
        registerInteractable(
          {
            id: 'repair-bench',
            label: 'Hardware Repair & Parts Clinic',
            sublabel: 'Fix laptops, phones & train repair skills',
            action: 'LAPTOP_DESK',
            walkX: -4.8,
            walkZ: 4.4,
            faceYaw: Math.PI,
          },
          [repairBench]
        );
      }

      buildPlant(-8.5, 5.5, 1.0);
      buildPlant(8.5, 5.5, 1.0);
    }

    // ── PLAYER AVATAR ──
    const playerContainer = new THREE.Group();
    const playerHuman = buildStylizedHuman({
      gender: playerGender,
      outfit: resolveOutfit(equippedOutfitId),
      scale: 0.96,
      withSelectionRing: true,
    });
    playerContainer.add(playerHuman);
    playerContainer.position.set(0, 0, 4.4);
    playerContainer.rotation.y = Math.PI;
    scene.add(playerContainer);

    let walkTarget: { x: number; z: number } | null = null;
    let activePose: AvatarPoseMode = 'STAND';
    let targetYaw = Math.PI;
    let seatTargetY = 0;

    cameraControlsRef.current.walkToAction = (action: InteriorStationAction, deskIdx?: number) => {
      const found = interactables.find(
        (it) => it.action === action && (deskIdx === undefined || it.deskIdx === deskIdx)
      );
      if (!found) return;
      activePose = 'STAND';
      seatTargetY = 0;
      walkTarget = { x: found.walkX, z: found.walkZ };
      pendingActionRef.current = () => {
        targetYaw = found.faceYaw;
        activePose = found.sitMode || 'STAND';
        seatTargetY = found.seatOffsetY || 0;
        setAvatarPoseLabel(
          activePose === 'SIT_TYPING'
            ? 'Working on 3D PC'
            : activePose === 'SIT_RELAX'
              ? 'Seated'
              : 'Standing'
        );
        latestInteractCallbackRef.current(found);
      };
    };

    cameraControlsRef.current.reset = () => {
      camYaw = Math.PI * 0.25;
      camPitch = 0.62;
      camZoom = 1.06;
      updateCamera();
    };

    // Keyboard & pointer drag / raycast handlers
    const keysHeld = new Set<string>();
    const onKeyDown = (e: KeyboardEvent) => {
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes((e.target as HTMLElement)?.tagName)) return;
      const k = e.key.toLowerCase();
      if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) {
        keysHeld.add(k);
        walkTarget = null;
        pendingActionRef.current = null;
        activePose = 'STAND';
        seatTargetY = 0;
        setAvatarPoseLabel('Walking');
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      keysHeld.delete(e.key.toLowerCase());
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);

    let dragging = false;
    let dragDist = 0;
    let lastX = 0;
    let lastY = 0;
    const raycaster = new THREE.Raycaster();
    const ndc = new THREE.Vector2();

    const onPointerDown = (e: PointerEvent) => {
      dragging = true;
      dragDist = 0;
      lastX = e.clientX;
      lastY = e.clientY;
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!dragging) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      dragDist += Math.hypot(dx, dy);
      lastX = e.clientX;
      lastY = e.clientY;
      if (dragDist > 5) {
        camYaw -= dx * 0.007;
        camPitch = Math.max(0.28, Math.min(1.15, camPitch + dy * 0.005));
        updateCamera();
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      const wasTap = dragging && dragDist <= 7;
      dragging = false;
      if (!wasTap) return;

      const rect = renderer.domElement.getBoundingClientRect();
      ndc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      ndc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(ndc, camera);

      // 1. Check NPCs first
      if (npcGroupRef.current && npcGroupRef.current.children.length > 0) {
        const npcHits = raycaster.intersectObjects(npcGroupRef.current.children, true);
        if (npcHits.length > 0) {
          let obj: THREE.Object3D | null = npcHits[0].object;
          while (obj && obj.userData.interactIdx === undefined) obj = obj.parent;
          const deskIdx = obj?.userData.interactIdx;
          if (typeof deskIdx === 'number') {
            cameraControlsRef.current.walkToAction('STAFF_DESK', deskIdx);
            return;
          }
        }
      }

      // 2. Check clickable 3D furniture / PC / desks / counters
      const targets = clickableMeshes.map((c) => c.mesh);
      const hits = raycaster.intersectObjects(targets, true);
      if (hits.length > 0) {
        let obj: THREE.Object3D | null = hits[0].object;
        while (obj && obj.userData.interactableIndex === undefined) obj = obj.parent;
        const idx = obj?.userData.interactableIndex;
        if (typeof idx === 'number' && interactables[idx]) {
          const item = interactables[idx];
          activePose = 'STAND';
          seatTargetY = 0;
          walkTarget = { x: item.walkX, z: item.walkZ };
          setAvatarPoseLabel('Walking...');
          pendingActionRef.current = () => {
            targetYaw = item.faceYaw;
            activePose = item.sitMode || 'STAND';
            seatTargetY = item.seatOffsetY || 0;
            setAvatarPoseLabel(
              activePose === 'SIT_TYPING'
                ? 'Working on 3D PC'
                : activePose === 'SIT_RELAX'
                  ? 'Seated'
                  : 'Standing'
            );
            latestInteractCallbackRef.current(item);
          };
          return;
        }
      }

      // 3. Otherwise click floor to walk anywhere
      const floorHits = raycaster.intersectObject(floorMesh, false);
      if (floorHits.length > 0) {
        const pt = floorHits[0].point;
        const clampedX = Math.max(-8.8, Math.min(8.8, pt.x));
        const clampedZ = Math.max(-5.8, Math.min(5.9, pt.z));
        activePose = 'STAND';
        seatTargetY = 0;
        walkTarget = { x: clampedX, z: clampedZ };
        pendingActionRef.current = null;
        setAvatarPoseLabel('Walking');
      }
    };

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      camZoom = Math.max(0.62, Math.min(2.1, camZoom - e.deltaY * 0.001));
      updateCamera();
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    renderer.domElement.addEventListener('wheel', onWheel, { passive: false });

    const onResize = () => {
      if (!mountRef.current) return;
      const w = Math.max(320, mountRef.current.clientWidth);
      const h = Math.max(240, mountRef.current.clientHeight);
      const a = w / h;
      camera.left = -frustumHalf * a;
      camera.right = frustumHalf * a;
      camera.top = frustumHalf;
      camera.bottom = -frustumHalf;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    // Expose zoom helpers
    (cameraControlsRef.current as unknown as { zoomIn: () => void; zoomOut: () => void }).zoomIn = () => {
      camZoom = Math.min(2.1, camZoom + 0.16);
      updateCamera();
    };
    (cameraControlsRef.current as unknown as { zoomIn: () => void; zoomOut: () => void }).zoomOut = () => {
      camZoom = Math.max(0.62, camZoom - 0.16);
      updateCamera();
    };

    let rafId = 0;
    let prevTime = performance.now();
    const walkSpeed = 4.6;

    const animate = (now: number) => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min(0.05, Math.max(0.001, (now - prevTime) / 1000));
      prevTime = now;
      const t = now * 0.001;

      // Keyboard movement
      let kx = 0;
      let kz = 0;
      if (keysHeld.has('w') || keysHeld.has('arrowup')) kz -= 1;
      if (keysHeld.has('s') || keysHeld.has('arrowdown')) kz += 1;
      if (keysHeld.has('a') || keysHeld.has('arrowleft')) kx -= 1;
      if (keysHeld.has('d') || keysHeld.has('arrowright')) kx += 1;

      let movingNow = false;
      if (kx !== 0 || kz !== 0) {
        const len = Math.hypot(kx, kz);
        const vx = (kx / len) * walkSpeed * dt;
        const vz = (kz / len) * walkSpeed * dt;
        playerContainer.position.x = Math.max(-8.8, Math.min(8.8, playerContainer.position.x + vx));
        playerContainer.position.z = Math.max(-5.8, Math.min(5.9, playerContainer.position.z + vz));
        targetYaw = Math.atan2(vx, vz);
        movingNow = true;
      } else if (walkTarget) {
        const dx = walkTarget.x - playerContainer.position.x;
        const dz = walkTarget.z - playerContainer.position.z;
        const dist = Math.hypot(dx, dz);
        if (dist > 0.12) {
          const step = Math.min(dist, walkSpeed * dt);
          playerContainer.position.x += (dx / dist) * step;
          playerContainer.position.z += (dz / dist) * step;
          targetYaw = Math.atan2(dx, dz);
          movingNow = true;
        } else {
          playerContainer.position.x = walkTarget.x;
          playerContainer.position.z = walkTarget.z;
          walkTarget = null;
          const cb = pendingActionRef.current;
          pendingActionRef.current = null;
          cb?.();
        }
      }

      // Smooth yaw rotation
      let diff = targetYaw - playerContainer.rotation.y;
      if (!Number.isFinite(diff)) {
        diff = 0;
      } else {
        const twoPi = Math.PI * 2;
        diff = ((((diff + Math.PI) % twoPi) + twoPi) % twoPi) - Math.PI;
      }
      playerContainer.rotation.y += diff * Math.min(1, dt * 12);

      const poseToApply: AvatarPoseMode = movingNow ? 'WALK' : activePose;
      if (!movingNow && activePose === 'STAND') {
        setAvatarPoseLabel((prev) => (prev === 'Walking' || prev === 'Walking...' ? 'Standing' : prev));
      }

      applyAvatarPose(playerContainer, playerHuman, poseToApply, t, dt, {
        seatY: seatTargetY,
      });

      // Subtle typing / breathing motion for seated NPC employees
      for (const npc of npcAnimatedRefs.current) {
        const wave = Math.sin(t * 7.5 + npc.phase);
        const torso = npc.human.userData.torso as THREE.Object3D | undefined;
        const head = npc.human.userData.head as THREE.Object3D | undefined;
        if (torso) torso.rotation.x = 0.07 + wave * 0.025;
        if (head) head.rotation.y = Math.sin(t * 1.4 + npc.phase) * 0.14;
      }

      renderer.render(scene, camera);
    };
    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('wheel', onWheel);
      window.removeEventListener('resize', onResize);
      npcGroupRef.current = null;
      for (const g of disposableGeos) g.dispose();
      for (const m of disposableMats) m.dispose();
      for (const tx of disposableTexs) tx.dispose();
      pmrem.dispose();
      renderer.dispose();
    };
  }, [targetKey, playerGender, equippedOutfitId, graphicsQuality, laptopOwned, laptopInBag]);

  const title = shop ? shop.name : office ? office.name : biz ? biz.name : 'Commercial Interior';
  const subtitle = shop
    ? `${shop.locationName} · Walk & Browse Shelves`
    : office
      ? `${office.corridor} · ${office.deskCapacity} Desks + Private CEO Office`
      : biz
        ? `${biz.location} · Executive Suite & Floor`
        : '';

  const totalFunds = walletNaira + bankBalanceNaira;
  const shopItems = useMemo(() => {
    if (!shop) return [];
    return shop.items.filter((item) => {
      if (filterCategory === 'ALL') return true;
      const isPack = (item.packQuantity ?? 1) > 1;
      const isEdible = !isPack && (item.category === 'MEAL' || item.category === 'GROCERY');
      return filterCategory === 'EDIBLE' ? isEdible : !isEdible;
    });
  }, [shop, filterCategory]);

  const currentMonthKey = getRamazonMonthKey(dayNumber);
  const laptopBtcUsd = btcToUsd(laptopBtcBalance);
  const inspectedSlotStaff = staffAtPremises[selectedDeskIdx] || null;

  const availableCandidates = useMemo(
    () => OFFICE_NPC_CANDIDATES.filter((c) => !officeEmployees.some((e) => e.candidateId === c.id)),
    [officeEmployees]
  );

  // Ad targets for 3D PC Ads tab
  const adTargets = useMemo(() => {
    const list: Array<{ id: string; name: string; type: BusinessAdTargetType }> = [];
    for (const c of cbcCompanies) {
      list.push({ id: c.id, name: c.name, type: 'CBC_STORE' });
    }
    for (const b of ownedBusinesses) {
      list.push({ id: b.id, name: b.name, type: 'AGENCY_BIZ' });
    }
    for (const e of ownedExportBusinesses) {
      list.push({ id: e.businessId, name: e.name, type: 'EXPORT_BIZ' });
    }
    if (islandDealership && islandDealership.ownership !== 'NONE') {
      list.push({ id: 'island-dealership', name: islandDealership.name, type: 'ISLAND_DEALERSHIP' });
    }
    if (biz && !list.some((x) => x.id === biz.id)) {
      list.push({ id: biz.id, name: biz.name, type: 'AGENCY_BIZ' });
    }
    return list;
  }, [cbcCompanies, ownedBusinesses, ownedExportBusinesses, islandDealership, biz]);

  const activeAdBiz = adTargets.find((t) => t.id === selectedAdBizId) || adTargets[0] || null;

  const storedRamazonRows = useMemo(
    () =>
      homeStorageBoxes.flatMap((box) =>
        box.items
          .map((entry) => {
            const itemId = extractRamazonItemId(entry.id);
            const spec = itemId ? RAMAZON_CATALOG.find((r) => r.id === itemId) : undefined;
            if (!itemId || !spec || entry.quantity <= 0) return null;
            return { boxId: box.id, itemId, spec, qty: entry.quantity };
          })
          .filter((r): r is NonNullable<typeof r> => Boolean(r))
      ),
    [homeStorageBoxes]
  );

  if (!target) return null;

  const nudgeWalk = (dx: number, dz: number) => {
    window.dispatchEvent(
      new KeyboardEvent('keydown', {
        key: dx < 0 ? 'a' : dx > 0 ? 'd' : dz < 0 ? 'w' : 's',
      })
    );
    window.setTimeout(() => {
      window.dispatchEvent(
        new KeyboardEvent('keyup', {
          key: dx < 0 ? 'a' : dx > 0 ? 'd' : dz < 0 ? 'w' : 's',
        })
      );
    }, 180);
  };

  return (
    <div
      onPointerDown={(e) => e.stopPropagation()}
      className="fixed inset-0 z-[96] bg-stone-950/95 flex flex-col overflow-hidden pointer-events-auto select-none"
    >
      {/* Top Isometric Interior HUD */}
      <header className="px-3 sm:px-5 py-2.5 bg-slate-950/90 backdrop-blur-md border-b border-white/10 flex flex-wrap items-center justify-between gap-2 z-20 shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-indigo-500/20 border border-indigo-400/40 flex items-center justify-center shrink-0">
            {shop ? (
              <Store className="w-4 h-4 text-amber-300" />
            ) : (
              <Building2 className="w-4 h-4 text-indigo-300" />
            )}
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="font-['Bungee'] text-xs sm:text-sm text-white truncate">{title}</h2>
              {office && (
                <span
                  className={`px-2 py-0.5 rounded-md text-[10px] font-mono font-black ${
                    currentLease
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/40'
                      : 'bg-amber-500/20 text-amber-300 border border-amber-400/40'
                  }`}
                >
                  {currentLease ? 'LEASED SUITE' : `RENT ₦${office.monthlyRentNaira.toLocaleString()}/MO`}
                </span>
              )}
              <span className="px-2 py-0.5 rounded-md text-[10px] font-mono bg-white/10 text-sky-200">
                {avatarPoseLabel}
              </span>
            </div>
            <p className="text-[10.5px] text-slate-400 truncate">{subtitle} · {activeHint}</p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
          <div className="px-2.5 py-1 rounded-xl bg-slate-900 border border-white/10 text-[11px] font-mono text-emerald-300">
            Cash ₦{walletNaira.toLocaleString()}
          </div>
          <div className="px-2.5 py-1 rounded-xl bg-slate-900 border border-white/10 text-[11px] font-mono text-sky-300">
            Bank ₦{bankBalanceNaira.toLocaleString()}
          </div>

          {isOfficeOrBiz && (
            <button
              type="button"
              onClick={() => cameraControlsRef.current.walkToAction('CEO_PC')}
              className="px-3 py-1.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-black text-[11px] cursor-pointer flex items-center gap-1.5 shadow"
            >
              <Monitor className="w-3.5 h-3.5" />
              <span>Use 3D Office PC</span>
            </button>
          )}

          {isOfficeOrBiz && laptopOwned && laptopInBag && onOpenLaptop && (
            <button
              type="button"
              onClick={() => cameraControlsRef.current.walkToAction('PORTABLE_LAPTOP')}
              className="px-2.5 py-1.5 rounded-xl bg-indigo-500/25 hover:bg-indigo-500/40 border border-indigo-400/40 text-indigo-200 font-bold text-[11px] cursor-pointer flex items-center gap-1.5"
            >
              <Laptop className="w-3.5 h-3.5" />
              <span>Laptop</span>
            </button>
          )}

          {shop && (
            <button
              type="button"
              onClick={() => setActiveDrawer((d) => (d === 'SHOP' ? 'NONE' : 'SHOP'))}
              className="px-3 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-[11px] cursor-pointer flex items-center gap-1.5"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span>{activeDrawer === 'SHOP' ? 'Hide Menu' : 'Browse Store'}</span>
            </button>
          )}

          <button
            type="button"
            onClick={() =>
              setCutawayMode((m) =>
                m === 'LOW_WALLS' ? 'NO_ROOF' : m === 'NO_ROOF' ? 'NO_WALLS' : 'LOW_WALLS'
              )
            }
            className="px-2.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-white/10 text-slate-200 text-[11px] font-mono cursor-pointer flex items-center gap-1"
            title="Toggle Wall Cutaway"
          >
            <Layers className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">
              {cutawayMode === 'LOW_WALLS' ? 'Cutaway' : cutawayMode === 'NO_ROOF' ? 'Full Walls' : 'No Walls'}
            </span>
          </button>

          <button
            type="button"
            onClick={onClose}
            className="px-3 py-1.5 rounded-xl bg-rose-500/90 hover:bg-rose-400 text-white font-black text-[11px] cursor-pointer flex items-center gap-1"
          >
            <DoorOpen className="w-3.5 h-3.5" />
            <span>Exit</span>
          </button>
        </div>
      </header>

      {/* Main 3D Isometric Viewport + Optional Drawer */}
      <div className="relative flex-1 min-h-0 flex">
        <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

        {/* Feedback Toast */}
        {feedback && (
          <div className="absolute top-3 left-1/2 -translate-x-1/2 z-30 max-w-md px-4 py-2 rounded-xl bg-slate-900/95 border border-emerald-400/50 text-emerald-200 text-xs font-medium shadow-2xl flex items-center gap-2">
            <span className="flex-1">{feedback}</span>
            <button
              type="button"
              onClick={() => setFeedback(null)}
              className="text-slate-400 hover:text-white cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Bottom-Left Walk D-Pad + Camera Zoom Controls */}
        <div className="absolute bottom-3 left-3 z-20 flex items-end gap-2">
          <div className="p-1.5 rounded-2xl bg-slate-950/80 backdrop-blur-md border border-white/10 grid grid-cols-3 gap-1">
            <div />
            <button
              type="button"
              onClick={() => nudgeWalk(0, -1)}
              className="w-8 h-8 rounded-lg bg-slate-800 hover:bg-slate-700 text-white flex items-center justify-center cursor-pointer"
              aria-label="Walk North"
            >
              <ArrowUp className="w-3.5 h-3.5" />
            </button>
            <div />
            <button
              type="button"
              onClick={() => nudgeWalk(-1, 0)}
              className="w-8 h-8 rounded-lg bg-slate-800 hover:bg-slate-700 text-white flex items-center justify-center cursor-pointer"
              aria-label="Walk West"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => nudgeWalk(0, 1)}
              className="w-8 h-8 rounded-lg bg-slate-800 hover:bg-slate-700 text-white flex items-center justify-center cursor-pointer"
              aria-label="Walk South"
            >
              <ArrowDown className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => nudgeWalk(1, 0)}
              className="w-8 h-8 rounded-lg bg-slate-800 hover:bg-slate-700 text-white flex items-center justify-center cursor-pointer"
              aria-label="Walk East"
            >
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="flex flex-col gap-1 p-1.5 rounded-2xl bg-slate-950/80 backdrop-blur-md border border-white/10">
            <button
              type="button"
              onClick={() => (cameraControlsRef.current as unknown as { zoomIn?: () => void }).zoomIn?.()}
              className="w-8 h-8 rounded-lg bg-slate-800 hover:bg-slate-700 text-white flex items-center justify-center cursor-pointer"
              title="Zoom In"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => (cameraControlsRef.current as unknown as { zoomOut?: () => void }).zoomOut?.()}
              className="w-8 h-8 rounded-lg bg-slate-800 hover:bg-slate-700 text-white flex items-center justify-center cursor-pointer"
              title="Zoom Out"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => cameraControlsRef.current.reset()}
              className="w-8 h-8 rounded-lg bg-slate-800 hover:bg-slate-700 text-white flex items-center justify-center cursor-pointer"
              title="Reset Camera"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Bottom-Center Quick Floor Hotspots */}
        {isOfficeOrBiz && activeDrawer === 'NONE' && (
          <div className="hidden md:flex absolute bottom-3 left-1/2 -translate-x-1/2 z-20 items-center gap-1.5 p-1.5 rounded-2xl bg-slate-950/85 backdrop-blur-md border border-white/10">
            <button
              type="button"
              onClick={() => cameraControlsRef.current.walkToAction('CEO_PC')}
              className="px-3 py-1.5 rounded-xl bg-sky-500/20 hover:bg-sky-500/35 border border-sky-400/40 text-sky-200 text-[11px] font-bold cursor-pointer flex items-center gap-1.5"
            >
              <Monitor className="w-3.5 h-3.5" />
              <span>CEO 3D PC</span>
            </button>
            <button
              type="button"
              onClick={() => cameraControlsRef.current.walkToAction('CEO_CHAIR')}
              className="px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/15 border border-white/10 text-slate-200 text-[11px] font-semibold cursor-pointer"
            >
              Sit in CEO Office
            </button>
            <button
              type="button"
              onClick={() => cameraControlsRef.current.walkToAction('STAFF_DESK', 0)}
              className="px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/15 border border-white/10 text-slate-200 text-[11px] font-semibold cursor-pointer flex items-center gap-1.5"
            >
              <Users className="w-3.5 h-3.5 text-emerald-300" />
              <span>Staff Desks ({staffAtPremises.length}/{deskCapacity})</span>
            </button>
            <button
              type="button"
              onClick={() => cameraControlsRef.current.walkToAction('LOUNGE_SEAT')}
              className="px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/15 border border-white/10 text-slate-200 text-[11px] font-semibold cursor-pointer"
            >
              Lobby Sofa
            </button>
          </div>
        )}

        {/* ── STAFF DESK INSPECTOR DRAWER (Tapped Employee Desk or Vacant Desk) ── */}
        {isOfficeOrBiz && activeDrawer === 'STAFF_DESK' && (
          <aside className="absolute right-3 top-3 bottom-3 w-[min(92vw,370px)] z-30 rounded-2xl bg-slate-950/94 backdrop-blur-xl border border-white/15 shadow-2xl flex flex-col overflow-hidden">
            <div className="px-4 py-3 border-b border-white/10 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Users className="w-4 h-4 text-emerald-300" />
                <div>
                  <div className="text-xs font-black text-white">Workstation #{selectedDeskIdx + 1}</div>
                  <div className="text-[10px] text-slate-400">Employee Desk Inspector</div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setActiveDrawer('NONE')}
                className="w-7 h-7 rounded-lg bg-white/5 hover:bg-white/15 text-slate-300 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 space-y-3 overflow-y-auto flex-1">
              {inspectedSlotStaff ? (
                <div className="p-3.5 rounded-2xl bg-slate-900 border border-emerald-400/35 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-2xl">{inspectedSlotStaff.avatar}</span>
                      <div>
                        <div className="text-sm font-bold text-white">{inspectedSlotStaff.name}</div>
                        <div className="text-[11px] text-emerald-300">{inspectedSlotStaff.role}</div>
                      </div>
                    </div>
                    <span className="px-2 py-0.5 rounded-md bg-emerald-500/20 text-emerald-300 text-[10px] font-mono font-bold">
                      {inspectedSlotStaff.morale}% Morale
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-[11px] font-mono">
                    <div className="p-2 rounded-xl bg-slate-950 border border-white/10">
                      <div className="text-slate-400">Daily Salary</div>
                      <div className="text-rose-300 font-bold">₦{inspectedSlotStaff.dailySalaryNaira.toLocaleString()}</div>
                    </div>
                    <div className="p-2 rounded-xl bg-slate-950 border border-white/10">
                      <div className="text-slate-400">Daily Boost</div>
                      <div className="text-emerald-300 font-bold">+₦{inspectedSlotStaff.dailyRevenueBoostNaira.toLocaleString()}</div>
                    </div>
                  </div>
                  <div className="text-[11px] text-slate-300">
                    Processes up to {NPC_MONTHLY_CLEAN_SALES_PER_EMPLOYEE} clean retail orders &amp; {NPC_MONTHLY_DIRTY_WASH_PER_EMPLOYEE} BTC wash settlements/month.
                  </div>
                  {onManageOfficeNpc && (
                    <button
                      type="button"
                      onClick={() => {
                        const res = onManageOfficeNpc(inspectedSlotStaff.id, 'FIRE');
                        setFeedback(res.msg);
                      }}
                      className="w-full py-2 rounded-xl bg-rose-500/20 hover:bg-rose-500/35 border border-rose-400/40 text-rose-200 font-bold text-xs cursor-pointer"
                    >
                      Release Staff From Desk
                    </button>
                  )}
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="p-3 rounded-2xl bg-slate-900 border border-white/10 text-xs text-slate-300">
                    This 3D desk is vacant. Hire an NPC specialist below (requires an active office lease).
                  </div>
                  {availableCandidates.length === 0 ? (
                    <div className="text-xs text-slate-400">All available specialists are already on your payroll!</div>
                  ) : (
                    availableCandidates.map((cand) => {
                      const leaseId = office ? (currentLease ? office.id : '') : leasedOffices[0]?.officeId || '';
                      return (
                        <div key={cand.id} className="p-3 rounded-xl bg-slate-900 border border-white/10 space-y-1.5">
                          <div className="flex items-center justify-between gap-2">
                            <div className="font-bold text-xs text-white">
                              {cand.avatar} {cand.name}
                            </div>
                            <span className="text-[10px] font-mono text-emerald-300">
                              +₦{cand.dailyRevenueBoostNaira.toLocaleString()}/d
                            </span>
                          </div>
                          <div className="text-[10.5px] text-slate-400">{cand.role} · ₦{cand.dailySalaryNaira.toLocaleString()}/day salary</div>
                          <button
                            type="button"
                            disabled={!onHireOfficeNpc || !leaseId}
                            onClick={() => {
                              if (!onHireOfficeNpc || !leaseId) return;
                              const res = onHireOfficeNpc(cand.id, leaseId, companiesAtOffice[0]?.id || null);
                              setFeedback(res.msg);
                            }}
                            className="w-full py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 disabled:bg-slate-800 disabled:text-slate-500 text-slate-950 font-black text-[11px] cursor-pointer"
                          >
                            {!leaseId ? 'Lease Office First (via 3D CEO PC)' : `Hire to Desk #${selectedDeskIdx + 1}`}
                          </button>
                        </div>
                      );
                    })
                  )}
                </div>
              )}

              <button
                type="button"
                onClick={() => {
                  setActiveDrawer('NONE');
                  cameraControlsRef.current.walkToAction('CEO_PC');
                }}
                className="w-full py-2.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-black text-xs cursor-pointer flex items-center justify-center gap-1.5"
              >
                <Monitor className="w-4 h-4" />
                <span>Walk to CEO Office 3D PC</span>
              </button>
            </div>
          </aside>
        )}

        {/* ── 3D OFFICE PC MANAGEMENT OS MODAL (Opened when clicking 3D PC in CEO Office) ── */}
        {isOfficeOrBiz && activeDrawer === 'CEO_PC' && (
          <div className="absolute inset-3 sm:inset-6 z-40 rounded-2xl bg-slate-950/96 backdrop-blur-xl border border-sky-400/35 shadow-[0_24px_80px_rgba(2,6,23,0.95)] flex flex-col overflow-hidden">
            {/* Desktop OS Header */}
            <div className="px-4 py-3 bg-slate-900 border-b border-white/10 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-sky-500/20 border border-sky-400/40 flex items-center justify-center">
                  <Monitor className="w-4 h-4 text-sky-300" />
                </div>
                <div>
                  <div className="text-xs sm:text-sm font-black text-white">
                    {title} · Executive 3D Workstation OS
                  </div>
                  <div className="text-[10px] font-mono text-slate-400">
                    CEO: {playerName} · Staff: {staffAtPremises.length}/{deskCapacity} · Stolen BTC: ${laptopBtcUsd.toLocaleString()}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {laptopOwned && laptopInBag && onOpenLaptop && (
                  <button
                    type="button"
                    onClick={() => {
                      setActiveDrawer('NONE');
                      onOpenLaptop();
                    }}
                    className="px-2.5 py-1.5 rounded-lg bg-indigo-500/25 hover:bg-indigo-500/40 border border-indigo-400/40 text-indigo-200 text-[11px] font-bold cursor-pointer flex items-center gap-1"
                  >
                    <Laptop className="w-3.5 h-3.5" />
                    <span>Open Personal EkoBook</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setActiveDrawer('NONE')}
                  className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-rose-600 text-slate-200 hover:text-white text-xs font-bold cursor-pointer flex items-center gap-1"
                >
                  <X className="w-3.5 h-3.5" />
                  <span>Minimize PC</span>
                </button>
              </div>
            </div>

            {/* PC Tabs */}
            <div className="px-4 py-2 bg-slate-900/60 border-b border-white/10 flex items-center gap-1.5 overflow-x-auto shrink-0">
              {(
                [
                  { id: 'OVERVIEW', label: 'Overview & Lease', icon: Building2 },
                  { id: 'COMPANIES', label: 'CBC & Corp Bank', icon: Wallet },
                  { id: 'STOCK', label: 'Stock & Ramazon', icon: Package },
                  { id: 'STAFF', label: `Staff (${staffAtPremises.length})`, icon: Users },
                  { id: 'ADS', label: 'Weekly Ads', icon: Megaphone },
                ] as const
              ).map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setPcTab(tab.id)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap cursor-pointer flex items-center gap-1.5 transition ${
                      pcTab === tab.id
                        ? 'bg-sky-500 text-slate-950'
                        : 'bg-slate-800/80 text-slate-300 hover:bg-slate-700'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>

            {/* PC Workspace Body */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {pcTab === 'OVERVIEW' && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  <div className="p-4 rounded-2xl bg-slate-900 border border-white/10 space-y-3">
                    <div className="text-sm font-black text-white">Suite Status &amp; Financials</div>
                    {office ? (
                      <>
                        <p className="text-xs text-slate-300">{office.description}</p>
                        <div className="grid grid-cols-2 gap-2 text-xs font-mono">
                          <div className="p-2.5 rounded-xl bg-slate-950 border border-white/10">
                            <div className="text-slate-400">Lease Status</div>
                            <div className={`font-bold ${currentLease ? 'text-emerald-300' : 'text-amber-300'}`}>
                              {currentLease ? `Active (Due Day ${currentLease.nextRentDueDay})` : 'Not Leased'}
                            </div>
                          </div>
                          <div className="p-2.5 rounded-xl bg-slate-950 border border-white/10">
                            <div className="text-slate-400">Floor Desks</div>
                            <div className="font-bold text-white">{staffAtPremises.length} / {office.deskCapacity} Staffed</div>
                          </div>
                        </div>
                        {!currentLease && onLeaseOffice && (
                          <div className="space-y-2 pt-1">
                            <div className="flex gap-2 text-xs font-mono">
                              <button
                                type="button"
                                onClick={() => setPayFrom('BANK')}
                                className={`flex-1 py-1.5 rounded-lg border cursor-pointer ${
                                  payFrom === 'BANK'
                                    ? 'bg-sky-500/20 border-sky-400 text-sky-300 font-bold'
                                    : 'bg-slate-950 border-white/10 text-slate-400'
                                }`}
                              >
                                Bank (₦{bankBalanceNaira.toLocaleString()})
                              </button>
                              <button
                                type="button"
                                onClick={() => setPayFrom('WALLET')}
                                className={`flex-1 py-1.5 rounded-lg border cursor-pointer ${
                                  payFrom === 'WALLET'
                                    ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300 font-bold'
                                    : 'bg-slate-950 border-white/10 text-slate-400'
                                }`}
                              >
                                Cash (₦{walletNaira.toLocaleString()})
                              </button>
                            </div>
                            <button
                              type="button"
                              onClick={() => {
                                const res = onLeaseOffice(office.id, payFrom);
                                setFeedback(res.msg);
                              }}
                              className="w-full py-2.5 rounded-xl bg-indigo-400 hover:bg-indigo-300 text-slate-950 font-black text-xs cursor-pointer"
                            >
                              Lease {office.name} (₦{office.monthlyRentNaira.toLocaleString()}/mo)
                            </button>
                          </div>
                        )}
                      </>
                    ) : biz ? (
                      <>
                        <div className="grid grid-cols-2 gap-2 text-xs font-mono">
                          <div className="p-2.5 rounded-xl bg-slate-950 border border-white/10">
                            <div className="text-slate-400">Est. Profit / Sale</div>
                            <div className="font-bold text-emerald-300">+₦{biz.dailyIncomeNaira.toLocaleString()}</div>
                          </div>
                          <div className="p-2.5 rounded-xl bg-slate-950 border border-white/10">
                            <div className="text-slate-400">Monthly BTC Wash</div>
                            <div className="font-bold text-purple-300">
                              {(() => {
                                const tr = businessMonthlyWashes[biz.id];
                                const cnt = tr && tr.monthKey === currentMonthKey ? tr.count : 0;
                                return `${cnt} / ${CBC_MONTHLY_WASH_LIMIT}`;
                              })()}
                            </div>
                          </div>
                        </div>
                        <div className="p-2.5 rounded-xl bg-slate-950 border border-white/10 text-xs text-slate-300">
                          {ownedBusinesses.some((b) => b.id === biz.id) || rentedCommercial.some((r) => r.id === biz.id)
                            ? 'Premises active! Assign NPC staff and stock wholesale goods from the tabs above to generate clean sales & monthly settlements.'
                            : 'Touring executive office. Acquire or lease premises via Eko Homes & MyBiz.'}
                        </div>
                      </>
                    ) : null}
                  </div>

                  <div className="p-4 rounded-2xl bg-slate-900 border border-white/10 space-y-3">
                    <div className="text-sm font-black text-white">Executive Quick Actions</div>
                    <div className="text-xs text-slate-300 space-y-1.5">
                      <p>• Every hired employee is rendered live at their 3D desk outside your glass office.</p>
                      <p>• Stock CBC stores with 20–100 wholesale units; NPCs settle up to {NPC_MONTHLY_CLEAN_SALES_PER_EMPLOYEE} clean &amp; {NPC_MONTHLY_DIRTY_WASH_PER_EMPLOYEE} BTC-wash deals per month per staff.</p>
                    </div>
                    <div className="grid grid-cols-2 gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => setPcTab('COMPANIES')}
                        className="py-2 rounded-xl bg-sky-500/20 hover:bg-sky-500/30 border border-sky-400/40 text-sky-200 font-bold text-xs cursor-pointer"
                      >
                        Manage CBC &amp; Bank
                      </button>
                      <button
                        type="button"
                        onClick={() => setPcTab('STAFF')}
                        className="py-2 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/40 text-emerald-200 font-bold text-xs cursor-pointer"
                      >
                        Hire / Manage Staff
                      </button>
                      {onOpenMyBiz && (
                        <button
                          type="button"
                          onClick={() => {
                            onClose();
                            onOpenMyBiz();
                          }}
                          className="col-span-2 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-white/10 text-slate-200 font-bold text-xs cursor-pointer"
                        >
                          Open Full MyBiz Mobile App
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Rikano 400kVA Industrial Business Generator */}
                  <div className="lg:col-span-2 p-4 rounded-2xl bg-gradient-to-br from-amber-950/45 via-slate-900 to-slate-950 border border-amber-400/35 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <div className="text-sm font-black text-amber-300 flex items-center gap-1.5">
                          <Fuel className="w-4 h-4 shrink-0" />
                          <span>Rikano Lister 400 kVA Industrial Diesel Plant</span>
                        </div>
                        <div className="text-xs text-slate-300 mt-0.5">
                          400 kVA diesel backup for all commercial operations (+18% sales revenue · 2-month / 60-day service cycle · Order diesel on Phone Pump app).
                        </div>
                      </div>
                      {businessGenerator?.owned && (
                        <span
                          className={`px-2.5 py-1 rounded-lg text-xs font-mono font-black ${
                            businessGenerator.isOn &&
                            businessGenerator.fuelLiters > 0.05 &&
                            businessGenerator.health > 10
                              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/40'
                              : 'bg-slate-800 text-slate-300 border border-white/10'
                          }`}
                        >
                          {businessGenerator.isOn &&
                          businessGenerator.fuelLiters > 0.05 &&
                          businessGenerator.health > 10
                            ? 'ONLINE (+18% REV)'
                            : 'STANDBY'}
                        </span>
                      )}
                    </div>

                    {businessGenerator?.owned ? (
                      (() => {
                        const svc = computeRikanoServiceStatus(dayNumber, businessGenerator.lastServiceDay);
                        return (
                          <div className="space-y-2.5">
                            <div className="grid grid-cols-3 gap-2 text-xs font-mono">
                              <div className="p-2.5 rounded-xl bg-slate-950 border border-white/10">
                                <div className="text-slate-400">Diesel Reserve</div>
                                <div className="font-bold text-amber-300">
                                  {businessGenerator.fuelLiters.toFixed(1)} / {businessGenerator.tankCapacityLiters}L
                                </div>
                              </div>
                              <div className="p-2.5 rounded-xl bg-slate-950 border border-white/10">
                                <div className="text-slate-400">Engine Health</div>
                                <div className={`font-bold ${businessGenerator.health <= 25 ? 'text-rose-400' : 'text-emerald-300'}`}>
                                  {Math.round(businessGenerator.health)}%
                                </div>
                              </div>
                              <div className="p-2.5 rounded-xl bg-slate-950 border border-white/10">
                                <div className="text-slate-400">2-Mo Service</div>
                                <div className={`font-bold ${svc.isDue ? 'text-rose-400' : 'text-sky-300'}`}>
                                  {svc.isDue ? 'DUE NOW!' : `${svc.daysUntilService}d left`}
                                </div>
                              </div>
                            </div>
                            <div className="p-2.5 rounded-xl bg-slate-900/80 border border-cyan-400/25 flex flex-wrap items-center justify-between gap-2 text-xs">
                              <div>
                                <span className="font-bold text-cyan-300">Office Desk &amp; AC ({officeAcHp > 0 ? `${officeAcHp}HP AC Active (+1 clean/+1 dirty/mo)` : 'No AC'})</span>
                              </div>
                              <div className="flex flex-wrap gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => {
                                    soundEngine.playCoin();
                                    setFeedback('🔋 Charged Phone & EyePed Tablet to 100% at Office Desk!');
                                  }}
                                  className="px-2.5 py-1 rounded-lg bg-emerald-500/20 border border-emerald-400/40 text-emerald-200 text-[10px] font-bold cursor-pointer"
                                >
                                  Charge Phone &amp; Tablet
                                </button>
                                {officeAcHp === 0 && [
                                  { hp: 1 as const, cost: 400_000, label: '1HP AC (₦400k)' },
                                  { hp: 2 as const, cost: 1_200_000, label: '2HP AC (₦1.2M)' },
                                  { hp: 5 as const, cost: 3_000_000, label: '5HP Standing AC (₦3M)' },
                                ].map((ac) => (
                                  <button
                                    key={ac.hp}
                                    type="button"
                                    disabled={bankBalanceNaira < ac.cost}
                                    onClick={() => {
                                      soundEngine.playCoin();
                                      setOfficeAcHp(ac.hp);
                                      setFeedback(`❄️ Installed ${ac.label} — Worker efficiency boosted (+1 clean / +1 dirty/mo)!`);
                                    }}
                                    className="px-2.5 py-1 rounded-lg bg-cyan-500/20 hover:bg-cyan-500/30 disabled:opacity-40 border border-cyan-400/40 text-cyan-200 text-[10px] font-bold cursor-pointer"
                                  >
                                    {ac.label}
                                  </button>
                                ))}
                              </div>
                            </div>
                            <div className="flex flex-wrap gap-2">
                              {onToggleBusinessGenerator && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    const res = onToggleBusinessGenerator();
                                    setFeedback(res.msg);
                                  }}
                                  className={`px-4 py-2 rounded-xl text-xs font-black flex items-center gap-1.5 cursor-pointer ${
                                    businessGenerator.isOn
                                      ? 'bg-rose-500/25 hover:bg-rose-500/35 border border-rose-400/50 text-rose-200'
                                      : 'bg-emerald-400 hover:bg-emerald-300 text-slate-950'
                                  }`}
                                >
                                  <Power className="w-3.5 h-3.5" />
                                  <span>{businessGenerator.isOn ? 'Shut Down 400kVA' : 'Start 400kVA'}</span>
                                </button>
                              )}
                              {onServiceBusinessGenerator && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    const res = onServiceBusinessGenerator(payFrom);
                                    setFeedback(res.msg);
                                  }}
                                  className="px-4 py-2 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/50 text-amber-200 text-xs font-black flex items-center gap-1.5 cursor-pointer"
                                >
                                  <Wrench className="w-3.5 h-3.5" />
                                  <span>Service Lister (₦{RIKANO_400_SERVICE_COST.toLocaleString()})</span>
                                </button>
                              )}
                            </div>
                          </div>
                        );
                      })()
                    ) : (
                      onBuyBusinessGenerator && (
                        <div className="space-y-2.5">
                          <div className="grid grid-cols-3 gap-2">
                            {RIKANO_BUSINESS_400_TANK_OPTIONS.map((opt) => (
                              <button
                                key={opt.capacityLiters}
                                type="button"
                                onClick={() => setSelectedBizRikanoTank(opt.capacityLiters)}
                                className={`p-2.5 rounded-xl border text-left cursor-pointer ${
                                  selectedBizRikanoTank === opt.capacityLiters
                                    ? 'bg-amber-400/20 border-amber-400 text-white'
                                    : 'bg-slate-950 border-white/10 text-slate-300'
                                }`}
                              >
                                <div className="text-xs font-black">{opt.capacityLiters}L Tank</div>
                                <div className="text-[11px] font-mono text-amber-300">
                                  ₦{opt.priceNaira.toLocaleString()}
                                </div>
                              </button>
                            ))}
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              const res = onBuyBusinessGenerator(selectedBizRikanoTank, payFrom);
                              setFeedback(res.msg);
                            }}
                            className="w-full py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs cursor-pointer"
                          >
                            Install {RIKANO_BUSINESS_400_SPEC.shortName} ({selectedBizRikanoTank}L Diesel Tank) · ₦
                            {(
                              RIKANO_BUSINESS_400_TANK_OPTIONS.find((t) => t.capacityLiters === selectedBizRikanoTank)
                                ?.priceNaira || RIKANO_BUSINESS_400_SPEC.basePriceNaira
                            ).toLocaleString()}
                          </button>
                        </div>
                      )
                    )}
                  </div>
                </div>
              )}

              {pcTab === 'COMPANIES' && (
                <div className="space-y-4">
                  {onRegisterCbcCompany && cbcCompanies.length < MAX_CBC_COMPANIES && (
                    <div className="p-4 rounded-2xl bg-slate-900 border border-white/10 space-y-2.5">
                      <div className="text-xs font-black text-white">
                        Incorporate New CBC Company ({cbcCompanies.length}/{MAX_CBC_COMPANIES}) · ₦{CBC_REGISTRATION_FEE_NAIRA.toLocaleString()}
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <input
                          type="text"
                          value={newCompName}
                          onChange={(e) => setNewCompName(e.target.value)}
                          placeholder="Company name (e.g. Eko Gadgets Ltd)"
                          className="flex-1 min-w-[180px] px-3 py-2 rounded-xl bg-slate-950 border border-white/15 text-xs text-white"
                        />
                        <select
                          value={newCompCat}
                          onChange={(e) => setNewCompCat(e.target.value as CbcBusinessCategory)}
                          className="px-3 py-2 rounded-xl bg-slate-950 border border-white/15 text-xs text-white"
                        >
                          <option value="PHONES_GADGETS">Phones &amp; Gadgets</option>
                          <option value="FURNITURE">Executive Furniture</option>
                        </select>
                        <button
                          type="button"
                          onClick={() => {
                            const res = onRegisterCbcCompany(newCompName, newCompCat, payFrom);
                            setFeedback(res.msg);
                            if (res.ok) setNewCompName('');
                          }}
                          className="px-4 py-2 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-black text-xs cursor-pointer"
                        >
                          Register Company
                        </button>
                      </div>
                    </div>
                  )}

                  {cbcCompanies.length === 0 ? (
                    <div className="p-4 rounded-2xl bg-slate-900 border border-white/10 text-xs text-slate-400">
                      No CBC companies registered yet. Incorporate one above to open corporate banking and wholesale stock lines.
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                      {cbcCompanies.map((comp) => {
                        const isLinkedHere = office ? comp.assignedOfficeId === office.id : false;
                        const amt = Math.max(1000, Math.round(Number(transferAmountInput) || 100000));
                        return (
                          <div key={comp.id} className="p-3.5 rounded-2xl bg-slate-900 border border-white/10 space-y-2.5">
                            <div className="flex items-center justify-between gap-2">
                              <div>
                                <div className="text-xs font-black text-white">{comp.name}</div>
                                <div className="text-[10px] font-mono text-slate-400">
                                  {comp.rcNumber} · {comp.category === 'PHONES_GADGETS' ? 'Phones/Gadgets' : 'Furniture'}
                                </div>
                              </div>
                              <span className="text-xs font-mono font-bold text-amber-300">
                                ₦{comp.companyBankBalanceNaira.toLocaleString()}
                              </span>
                            </div>

                            {!comp.hasCompanyBankAccount && onRequestCompanyBankAccount ? (
                              <button
                                type="button"
                                onClick={() => {
                                  const res = onRequestCompanyBankAccount(comp.id, payFrom);
                                  setFeedback(res.msg);
                                }}
                                className="w-full py-2 rounded-xl bg-sky-400 hover:bg-sky-300 text-slate-950 font-black text-xs cursor-pointer"
                              >
                                Open Corporate Bank Account (₦{COMPANY_BANK_ACCOUNT_FEE_NAIRA.toLocaleString()})
                              </button>
                            ) : (
                              <div className="space-y-2">
                                <div className="flex items-center gap-2">
                                  <input
                                    type="number"
                                    min={1000}
                                    step={10000}
                                    value={transferAmountInput}
                                    onChange={(e) => setTransferAmountInput(e.target.value)}
                                    className="w-28 px-2.5 py-1.5 rounded-lg bg-slate-950 border border-white/15 text-xs font-mono text-white"
                                  />
                                  {onDepositCompanyBank && (
                                    <button
                                      type="button"
                                      onClick={() => {
                                        const res = onDepositCompanyBank(comp.id, amt, payFrom);
                                        setFeedback(res.msg);
                                      }}
                                      className="flex-1 py-1.5 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/35 border border-emerald-400/40 text-emerald-200 text-[11px] font-bold cursor-pointer"
                                    >
                                      Deposit
                                    </button>
                                  )}
                                  {onWithdrawCompanyBank && (
                                    <button
                                      type="button"
                                      disabled={comp.companyBankBalanceNaira <= 0}
                                      onClick={() => {
                                        const res = onWithdrawCompanyBank(comp.id, comp.companyBankBalanceNaira);
                                        setFeedback(res.msg);
                                      }}
                                      className="flex-1 py-1.5 rounded-lg bg-sky-500/20 hover:bg-sky-500/35 disabled:opacity-40 border border-sky-400/40 text-sky-200 text-[11px] font-bold cursor-pointer"
                                    >
                                      Withdraw All
                                    </button>
                                  )}
                                </div>
                              </div>
                            )}

                            {office && onAssignCompanyOffice && (
                              <button
                                type="button"
                                onClick={() => {
                                  const res = onAssignCompanyOffice(comp.id, isLinkedHere ? null : office.id);
                                  setFeedback(res.msg);
                                }}
                                className={`w-full py-1.5 rounded-lg border text-[11px] font-bold cursor-pointer ${
                                  isLinkedHere
                                    ? 'bg-emerald-500/15 border-emerald-400/40 text-emerald-300'
                                    : 'bg-slate-950 border-white/10 text-slate-300 hover:bg-slate-800'
                                }`}
                              >
                                {isLinkedHere ? '✓ Headquartered Here (Click to Unlink)' : `Link HQ to ${office.name}`}
                              </button>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {pcTab === 'STOCK' && (
                <div className="space-y-4">
                  <div className="p-3 rounded-xl bg-slate-900 border border-white/10 flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="text-slate-300">Wholesale Batch Size (20–{CBC_ORDER_MAX_QTY}):</span>
                    <div className="flex items-center gap-1.5 font-mono">
                      {[20, 40, 60, 100].map((q) => (
                        <button
                          key={q}
                          type="button"
                          onClick={() => setStockOrderQty(q)}
                          className={`px-2.5 py-1 rounded-lg border cursor-pointer ${
                            stockOrderQty === q
                              ? 'bg-sky-400 text-slate-950 border-sky-300 font-black'
                              : 'bg-slate-950 text-slate-300 border-white/10'
                          }`}
                        >
                          {q}u
                        </button>
                      ))}
                    </div>
                  </div>

                  {companiesAtOffice.length === 0 ? (
                    <div className="p-4 rounded-2xl bg-slate-900 border border-white/10 text-xs text-slate-400">
                      Link a CBC company to this branch (in the CBC &amp; Corp Bank tab) to order wholesale store inventory.
                    </div>
                  ) : (
                    companiesAtOffice.map((c) => {
                      const prod = CBC_STORE_CATALOG.find((p) => p.category === c.category) || CBC_STORE_CATALOG[0];
                      const totalStoreUnits = Object.values(c.storeInventory || {}).reduce((s, n) => s + (n || 0), 0);
                      const remainingCap = Math.max(0, CBC_STORE_MAX_CAPACITY - totalStoreUnits);
                      const orderQty = Math.min(stockOrderQty, remainingCap);
                      const washRec = c.washMonthKey === currentMonthKey ? c.monthlyWashCount || 0 : 0;
                      return (
                        <div key={c.id} className="p-3.5 rounded-2xl bg-slate-900 border border-white/10 space-y-2">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-black text-white">{c.name}</span>
                            <span className="text-[11px] font-mono text-amber-300">
                              Stock {totalStoreUnits}/{CBC_STORE_MAX_CAPACITY} · Corp Bank ₦{c.companyBankBalanceNaira.toLocaleString()}
                            </span>
                          </div>
                          {prod && (
                            <div className="text-xs text-slate-300 flex items-center justify-between">
                              <span>{prod.icon} {prod.name} (Held: {c.storeInventory?.[prod.id] || 0})</span>
                              <span className="font-mono text-emerald-300">
                                ₦{prod.wholesaleNaira.toLocaleString()} → ₦{prod.retailNaira.toLocaleString()}
                              </span>
                            </div>
                          )}
                          <div className="text-[11px] font-mono text-slate-400">
                            Monthly Washes Settled: {washRec} · Active Staff: {staffAtPremises.length}
                          </div>
                          <button
                            type="button"
                            disabled={!prod || !onBuyWholesaleStoreStock || orderQty < CBC_ORDER_MIN_QTY}
                            onClick={() => {
                              if (!prod || !onBuyWholesaleStoreStock) return;
                              const res = onBuyWholesaleStoreStock(c.id, prod.id, orderQty, 'COMPANY_BANK');
                              setFeedback(res.msg);
                            }}
                            className="w-full py-2 rounded-xl bg-sky-500 hover:bg-sky-400 disabled:bg-slate-800 disabled:text-slate-500 text-slate-950 font-black text-xs cursor-pointer"
                          >
                            {remainingCap < CBC_ORDER_MIN_QTY
                              ? `Store At Cap (${totalStoreUnits}/${CBC_STORE_MAX_CAPACITY})`
                              : `Order ${orderQty} Units (Corp Bank · ₦${((prod?.wholesaleNaira || 0) * orderQty).toLocaleString()})`}
                          </button>
                        </div>
                      );
                    })
                  )}

                  {storedRamazonRows.length > 0 && companiesAtOffice[0] && (
                    <div className="p-3.5 rounded-2xl bg-cyan-950/35 border border-cyan-400/35 space-y-2">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-cyan-300">📦 Stored Ramazon Office Resale (+32%)</span>
                        <span className="font-mono text-amber-300">
                          {lastRamazonOfficeSaleDay > 0 &&
                          RAMAZON_OFFICE_SALE_COOLDOWN_DAYS - (dayNumber - lastRamazonOfficeSaleDay) > 0
                            ? `Cooldown ${RAMAZON_OFFICE_SALE_COOLDOWN_DAYS - (dayNumber - lastRamazonOfficeSaleDay)}d`
                            : 'Ready'}
                        </span>
                      </div>
                      {storedRamazonRows.map((row) => (
                        <div
                          key={`${row.boxId}-${row.itemId}`}
                          className="flex items-center justify-between gap-2 text-xs bg-slate-950 px-3 py-2 rounded-xl border border-white/10"
                        >
                          <span className="text-white truncate">
                            {row.spec.icon} {row.spec.name} ×{row.qty} · ₦{getRamazonOfficeResellNaira(row.itemId).toLocaleString()}/u
                          </span>
                          <button
                            type="button"
                            disabled={!onSellRamazonAtOwnOffice || staffAtPremises.length === 0}
                            onClick={() => {
                              if (!onSellRamazonAtOwnOffice) return;
                              const res = onSellRamazonAtOwnOffice(
                                companiesAtOffice[0].id,
                                row.boxId,
                                row.itemId,
                                row.qty
                              );
                              setFeedback(res.msg);
                            }}
                            className="px-3 py-1 rounded-lg bg-cyan-400 hover:bg-cyan-300 disabled:bg-slate-800 disabled:text-slate-500 text-slate-950 font-black cursor-pointer shrink-0"
                          >
                            Sell ×{row.qty}
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {pcTab === 'STAFF' && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  <div className="space-y-2.5">
                    <div className="text-xs font-black text-white">
                      Active Floor Staff ({staffAtPremises.length} / {deskCapacity} Desks)
                    </div>
                    {staffAtPremises.length === 0 ? (
                      <div className="p-3.5 rounded-2xl bg-slate-900 border border-white/10 text-xs text-slate-400">
                        All workstations are currently empty. Hire specialists on the right and watch them sit at their 3D desks!
                      </div>
                    ) : (
                      staffAtPremises.map((emp) => (
                        <div key={emp.id} className="p-3 rounded-2xl bg-slate-900 border border-white/10 flex items-center justify-between gap-2">
                          <div>
                            <div className="text-xs font-bold text-white">{emp.avatar} {emp.name}</div>
                            <div className="text-[10.5px] text-slate-400">
                              {emp.role} · Salary ₦{emp.dailySalaryNaira.toLocaleString()}/d · Boost +₦{emp.dailyRevenueBoostNaira.toLocaleString()}/d
                            </div>
                          </div>
                          {onManageOfficeNpc && (
                            <button
                              type="button"
                              onClick={() => {
                                const res = onManageOfficeNpc(emp.id, 'FIRE');
                                setFeedback(res.msg);
                              }}
                              className="px-2.5 py-1 rounded-lg bg-rose-500/20 hover:bg-rose-500/35 border border-rose-400/40 text-rose-200 text-[11px] font-bold cursor-pointer"
                            >
                              Release
                            </button>
                          )}
                        </div>
                      ))
                    )}
                  </div>

                  <div className="space-y-2.5">
                    <div className="text-xs font-black text-white">Hire NPC Specialists</div>
                    {availableCandidates.length === 0 ? (
                      <div className="p-3.5 rounded-2xl bg-slate-900 border border-white/10 text-xs text-slate-400">
                        All Lagos specialists are already employed across your branches.
                      </div>
                    ) : (
                      availableCandidates.map((cand) => {
                        const targetLeaseId = office ? (currentLease ? office.id : '') : leasedOffices[0]?.officeId || '';
                        return (
                          <div key={cand.id} className="p-3 rounded-2xl bg-slate-900 border border-white/10 space-y-1.5">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-xs font-bold text-white">{cand.avatar} {cand.name}</span>
                              <span className="text-[10px] font-mono text-emerald-300">+₦{cand.dailyRevenueBoostNaira.toLocaleString()}/d</span>
                            </div>
                            <div className="text-[10.5px] text-slate-400">{cand.role} · {cand.bio}</div>
                            <button
                              type="button"
                              disabled={!onHireOfficeNpc || !targetLeaseId}
                              onClick={() => {
                                if (!onHireOfficeNpc || !targetLeaseId) return;
                                const res = onHireOfficeNpc(cand.id, targetLeaseId, companiesAtOffice[0]?.id || null);
                                setFeedback(res.msg);
                              }}
                              className="w-full py-1.5 rounded-lg bg-emerald-400 hover:bg-emerald-300 disabled:bg-slate-800 disabled:text-slate-500 text-slate-950 font-black text-[11px] cursor-pointer"
                            >
                              {!targetLeaseId ? 'Lease Office First' : `Onboard (1d Salary ₦${cand.dailySalaryNaira.toLocaleString()})`}
                            </button>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              )}

              {pcTab === 'ADS' && (
                <div className="space-y-3">
                  {adTargets.length === 0 ? (
                    <div className="p-4 rounded-2xl bg-slate-900 border border-white/10 text-xs text-slate-400">
                      Register a CBC company or acquire a business first to launch 7-day radio/social/billboard ads.
                    </div>
                  ) : (
                    <>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs text-slate-300">Promote Business:</span>
                        <select
                          value={activeAdBiz?.id || ''}
                          onChange={(e) => setSelectedAdBizId(e.target.value)}
                          className="px-3 py-1.5 rounded-xl bg-slate-900 border border-white/15 text-xs text-white"
                        >
                          {adTargets.map((t) => (
                            <option key={t.id} value={t.id}>
                              {t.name}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                        {WEEKLY_BUSINESS_AD_PACKAGES.map((pkg) => {
                          const existing = activeAdBiz
                            ? businessWeeklyAds.find(
                                (a) =>
                                  a.businessId === activeAdBiz.id &&
                                  a.channel === pkg.channel &&
                                  dayNumber < a.expiresDay
                              )
                            : null;
                          return (
                            <div key={pkg.id} className="p-3.5 rounded-2xl bg-slate-900 border border-white/10 space-y-2">
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-xs font-black text-white">{pkg.channel === 'RADIO' ? '📻' : '📣'} {pkg.name}</span>
                                <span className="text-[10px] font-mono text-amber-300">₦{pkg.weeklyCostNaira.toLocaleString()}/7d</span>
                              </div>
                              <div className="text-[11px] text-slate-400">{pkg.description}</div>
                              <div className="text-[10.5px] font-mono text-emerald-300">
                                +{pkg.salesBoostPercent}% Sales · +₦{pkg.dailyRevenueBonusNaira.toLocaleString()}/day
                              </div>
                              <button
                                type="button"
                                disabled={!onLaunchBusinessWeeklyAd || !activeAdBiz || Boolean(existing)}
                                onClick={() => {
                                  if (!onLaunchBusinessWeeklyAd || !activeAdBiz) return;
                                  const res = onLaunchBusinessWeeklyAd(
                                    activeAdBiz.id,
                                    activeAdBiz.name,
                                    activeAdBiz.type,
                                    pkg.id,
                                    payFrom
                                  );
                                  setFeedback(res.msg);
                                }}
                                className="w-full py-2 rounded-xl bg-amber-400 hover:bg-amber-300 disabled:bg-slate-800 disabled:text-slate-500 text-slate-950 font-black text-[11px] cursor-pointer"
                              >
                                {existing ? `Active until Day ${existing.expiresDay}` : `Launch 7-Day Ad (${payFrom})`}
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    </>
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ── STORE / TECH HUB / YOKOYA SIDE DRAWER ── */}
        {shop && activeDrawer === 'SHOP' && (
          <aside className="absolute right-3 top-3 bottom-3 w-[min(94vw,400px)] z-30 rounded-2xl bg-slate-950/94 backdrop-blur-xl border border-white/15 shadow-2xl flex flex-col overflow-hidden">
            <div className="px-4 py-3 border-b border-white/10 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                {isYokoya ? <Utensils className="w-4 h-4 text-orange-400 shrink-0" /> : <ShoppingBag className="w-4 h-4 text-amber-400 shrink-0" />}
                <span className="text-xs font-black text-white truncate">{shop.name}</span>
              </div>
              <button
                type="button"
                onClick={() => setActiveDrawer('NONE')}
                className="w-7 h-7 rounded-lg bg-white/5 hover:bg-white/15 text-slate-300 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-3.5 space-y-3 overflow-y-auto flex-1">
              {isYokoya && (
                <div className="p-3 rounded-2xl bg-orange-950/50 border border-orange-400/50 space-y-2">
                  <div className="flex items-center justify-between text-xs font-bold text-orange-300">
                    <span className="flex items-center gap-1.5">
                      <Droplets className="w-3.5 h-3.5" /> Hygiene {Math.round(hygienePercent)}%
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        onWashHandsFree?.();
                        setFeedback('🧼 Washed hands clean at Yokoya basin (+15 Hygiene)!');
                      }}
                      className="px-2.5 py-1 rounded-lg bg-sky-400 hover:bg-sky-300 text-slate-950 font-black text-[11px] cursor-pointer"
                    >
                      Wash Hands Free
                    </button>
                  </div>
                </div>
              )}

              {isTechHub && (
                <div className="space-y-2.5">
                  <div className="p-3 rounded-2xl bg-cyan-950/55 border border-cyan-400/50 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-black text-cyan-300 flex items-center gap-1.5">
                        <Cpu className="w-4 h-4" /> Phone Rooting Bench
                      </span>
                      <span className="text-[10px] font-mono text-emerald-300 flex items-center gap-1">
                        {phoneRooted ? <Unlock className="w-3 h-3" /> : <Lock className="w-3 h-3" />}
                        {phoneRooted ? 'ROOTED' : 'STOCK OS'}
                      </span>
                    </div>
                    {phoneRooted ? (
                      <div className="text-[11px] text-emerald-200 flex items-center gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Phone already rooted! Install EkoDarkNet via Phone.
                      </div>
                    ) : (
                      <div className="space-y-2">
                        <div className="flex gap-1.5 text-[10px] font-mono">
                          <button
                            type="button"
                            onClick={() => setPayFrom('WALLET')}
                            className={`flex-1 py-1 rounded-lg border cursor-pointer ${
                              payFrom === 'WALLET' ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300' : 'bg-slate-900 border-slate-700 text-slate-400'
                            }`}
                          >
                            Cash
                          </button>
                          <button
                            type="button"
                            onClick={() => setPayFrom('BANK')}
                            className={`flex-1 py-1 rounded-lg border cursor-pointer ${
                              payFrom === 'BANK' ? 'bg-sky-500/20 border-sky-400 text-sky-300' : 'bg-slate-900 border-slate-700 text-slate-400'
                            }`}
                          >
                            Bank POS
                          </button>
                        </div>
                        <button
                          type="button"
                          disabled={!onRootPhone}
                          onClick={() => {
                            if (!onRootPhone) return;
                            const res = onRootPhone(payFrom);
                            setFeedback(res.msg);
                          }}
                          className="w-full py-2 rounded-xl bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-black text-xs cursor-pointer flex items-center justify-center gap-1.5"
                        >
                          <Smartphone className="w-3.5 h-3.5" />
                          <span>Root Phone (₦{PHONE_ROOT_COST_NAIRA.toLocaleString()})</span>
                        </button>
                      </div>
                    )}
                  </div>

                  {onOpenLaptopRepair && (
                    <button
                      type="button"
                      onClick={onOpenLaptopRepair}
                      className="w-full py-2 rounded-xl bg-indigo-400 hover:bg-indigo-300 text-slate-950 font-black text-xs cursor-pointer flex items-center justify-center gap-1.5"
                    >
                      <Wrench className="w-3.5 h-3.5" />
                      <span>
                        Open Repair, Training &amp; Parts Clinic {laptopBroken ? '(Repair Laptop)' : ''}
                      </span>
                    </button>
                  )}
                  {onOpenPhoneRepairShop && (
                    <button
                      type="button"
                      onClick={onOpenPhoneRepairShop}
                      className="w-full py-2 rounded-xl bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-black text-xs cursor-pointer flex items-center justify-center gap-1.5"
                    >
                      <Wrench className="w-3.5 h-3.5" />
                      <span>Open My Repair Workstation Shop (100 Parts Slots)</span>
                    </button>
                  )}
                </div>
              )}

              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-slate-200">
                  {isYokoya ? 'Swallow Menu' : 'Store Shelves'}
                </span>
                <div className="flex gap-1 text-[10px] font-mono">
                  {(['ALL', 'EDIBLE', 'BAG_GEAR'] as const).map((tab) => (
                    <button
                      key={tab}
                      type="button"
                      onClick={() => setFilterCategory(tab)}
                      className={`px-2 py-1 rounded-lg border cursor-pointer ${
                        filterCategory === tab
                          ? 'bg-amber-400 text-slate-950 border-amber-300 font-black'
                          : 'bg-slate-900 text-slate-300 border-slate-700'
                      }`}
                    >
                      {tab === 'ALL' ? 'All' : tab === 'EDIBLE' ? 'Food' : 'Gear'}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                {shopItems.map((item) => {
                  const canAfford = totalFunds >= item.price;
                  const packQty = item.packQuantity ?? 1;
                  const isMultiPack = packQty > 1;
                  const isEdible = !isMultiPack && (item.category === 'MEAL' || item.category === 'GROCERY');
                  return (
                    <div key={item.id} className="p-2.5 rounded-xl bg-slate-900 border border-white/10 space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="text-lg shrink-0">{item.icon || '🛍️'}</span>
                          <div className="min-w-0">
                            <div className="text-xs font-bold text-white truncate">{item.name}</div>
                            <div className="text-[10px] text-slate-400 truncate">{item.description}</div>
                          </div>
                        </div>
                        <span className="font-mono font-black text-xs text-yellow-300 shrink-0">
                          ₦{item.price.toLocaleString()}
                        </span>
                      </div>
                      <div className="flex gap-2">
                        {(isEdible || item.id === 'item-ac-compressor') && (
                          <button
                            type="button"
                            disabled={!canAfford}
                            onClick={() => {
                              onBuyShopItem(item, true);
                              setFeedback(`${item.icon} ${item.id === 'item-ac-compressor' ? 'Installed' : 'Enjoyed'} ${item.name}!`);
                            }}
                            className="flex-1 py-1.5 rounded-lg bg-emerald-400 hover:bg-emerald-300 disabled:bg-slate-800 disabled:text-slate-500 text-slate-950 font-black text-[10.5px] cursor-pointer"
                          >
                            {item.id === 'item-ac-compressor' ? 'BUY & INSTALL' : isYokoya ? 'DINE IN' : 'EAT NOW'}
                          </button>
                        )}
                        <button
                          type="button"
                          disabled={!canAfford}
                          onClick={() => {
                            onBuyShopItem(item, false);
                            setFeedback(`🛍️ Added ${item.name} to bag!`);
                          }}
                          className="flex-1 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-40 border border-white/10 text-white font-bold text-[10.5px] cursor-pointer"
                        >
                          {isMultiPack ? `PACK ${packQty}` : 'SAVE TO BAG'}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </aside>
        )}
      </div>
    </div>
  );
};
