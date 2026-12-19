import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Anchor,
  ArrowLeft,
  BedDouble,
  Bookmark,
  Building2,
  Bus,
  Car,
  Compass,
  CornerUpRight,
  Crosshair,
  Fuel,
  GraduationCap,
  Home,
  Landmark,
  Layers,
  List,
  MapPin,
  Minus,
  Moon,
  Navigation,
  ParkingCircle,
  Plus,
  Search,
  ShoppingCart,
  Sparkles,
  Store,
  Sun,
  Trees,
  Users,
  Utensils,
  Wrench,
  X,
} from 'lucide-react';
import { DarkwebCustomerOrder, GasStationBay, JunctionStop, SupplierDropPin, SupplierErrandState } from '../types/game';
import { useDanfoStore } from '../game/store/useDanfoStore';
import {
  buildLagosMapPins,
  buildLiveTrafficSegments,
  computeLagosRoutePath,
  LAGOS_COASTLINE_POLYGONS,
  LAGOS_MAP_THEME,
  LAGOS_MAP_ZONE_LABELS,
  LAGOS_PARK_ZONES,
  LAGOS_ROAD_POLYLINES,
  LagosMapPin,
  MapFilterCategory,
  MapPinCategory,
  SMALL_STREET_DISTRICTS,
  WorldPoint,
} from '../game/worldMapData';
import { IKOYI_LINK_APEX } from '../game/three/IkoyiLinkBridge';
import {
  BILLBOARD_UPDATED_EVENT,
  getCustomBillboards,
  getBridgeWaterBillboards,
  getTollGateBillboards,
  getMallNetworkBillboards,
} from '../game/billboards';
import { BLUE_LINE_STATIONS, getBlueTrainTrackX } from '../game/config';

export interface MainMapProps {
  isOpen?: boolean;
  onClose: () => void;
  onNavigateTo: (loc: LagosMapPin) => void;
  walletNaira: number;
  junctions?: JunctionStop[];
  gasStations?: GasStationBay[];
  homeTierIndex?: number;
  currentDistanceMeters?: number;
  isNightTrip?: boolean;
  worldMinutes?: number;
  ownedGarageIds?: string[];
  garageStoredVehicles?: Record<string, string | null>;
  supplierErrand?: SupplierErrandState | null;
  activeSupplierDrop?: SupplierDropPin | null;
  darkwebOrders?: DarkwebCustomerOrder[];
  ikoyiUnlocked?: boolean;
}

type UiFilterKey = MapFilterCategory | 'PARK_ZONES';
type BottomTab = 'explore' | 'saved' | 'stops';

interface FilterOptionDef {
  id: UiFilterKey;
  label: string;
  Icon: React.ComponentType<{ className?: string }>;
}

const FILTER_OPTIONS: FilterOptionDef[] = [
  { id: 'ALL', label: 'All', Icon: MapPin },
  { id: 'SAFEHOUSE', label: 'Set home', Icon: Home },
  { id: 'SHOP', label: 'Restaurants & Shops', Icon: Utensils },
  { id: 'HOTEL', label: 'Hotels', Icon: BedDouble },
  { id: 'PARK_ZONES', label: 'Parks', Icon: Trees },
  { id: 'BUS_STOP', label: 'Bus Stops', Icon: MapPin },
  { id: 'PARK', label: 'Motor Parks', Icon: Bus },
  { id: 'FUEL', label: 'Fuel', Icon: Fuel },
  { id: 'MECHANIC', label: 'Mechanic', Icon: Wrench },
  { id: 'GARAGE', label: 'Garages', Icon: ParkingCircle },
  { id: 'DEALERSHIP', label: 'Dealerships', Icon: Car },
  { id: 'PORT', label: 'Apapa Port', Icon: Anchor },
  { id: 'NPC', label: 'Contacts', Icon: Users },
];

const CATEGORY_LABEL_META: Record<MapPinCategory, string> = {
  PARK: 'Motor Park',
  BUS_STOP: 'Bus Stop',
  GARAGE: 'Drive-In Garage',
  DEALERSHIP: 'Auto Dealership',
  NPC: 'Lagos Contact',
  FUEL: 'Petrol Station',
  MECHANIC: 'Mechanic Yard',
  SHOP: 'Food & Market',
  SAFEHOUSE: 'Safehouse',
  PORT: 'Customs Port',
  HOTEL: 'Hotel & Short-Let',
  LANDMARK: 'Landmark',
  HOME: 'Home',
  MISSION: 'Mission',
  WAYBILL: 'Waybill',
  NPC_TASK: 'Dispatch',
};

interface PinVisualStyle {
  bgClass: string;
  borderClass: string;
  labelTextClass: string;
  Icon: React.ComponentType<{ className?: string }>;
}

function getPinVisualStyle(pin: LagosMapPin): PinVisualStyle {
  const tag = pin.landmarkTag || '';

  if (pin.category === 'SAFEHOUSE' || pin.category === 'HOME') {
    return {
      bgClass: 'bg-[#6DD58C] text-[#052811]',
      borderClass: 'border-[#A7E9BC]',
      labelTextClass: 'text-[#81C995]',
      Icon: Home,
    };
  }
  if (tag === 'PARK_ZONE' || tag === 'PARK_RESERVE' || tag === 'BEACH') {
    return {
      bgClass: 'bg-[#81C995] text-[#052914]',
      borderClass: 'border-[#B2E3BE]',
      labelTextClass: 'text-[#81C995]',
      Icon: Trees,
    };
  }
  if (tag === 'CULTURE' || tag === 'TBS STADIUM') {
    return {
      bgClass: 'bg-[#C58AF9] text-[#280D47]',
      borderClass: 'border-[#DFBEFC]',
      labelTextClass: 'text-[#C58AF9]',
      Icon: Landmark,
    };
  }
  if (tag === 'AD_BOARD') {
    return {
      bgClass: 'bg-[#F59E0B] text-[#1C1917]',
      borderClass: 'border-[#FDE68A]',
      labelTextClass: 'text-[#FCD34D]',
      Icon: Sparkles,
    };
  }
  if (pin.category === 'HOTEL' || tag === 'HOTEL_LANDMARK' || tag === 'CLUB' || tag === 'PARK_ENTERTAINMENT') {
    return {
      bgClass: 'bg-[#F28B82] text-[#3B0B08]',
      borderClass: 'border-[#F7B9B4]',
      labelTextClass: 'text-[#F28B82]',
      Icon: tag === 'CLUB' || tag === 'PARK_ENTERTAINMENT' ? Building2 : BedDouble,
    };
  }
  if (pin.category === 'SHOP' || tag === 'MARKET' || tag === 'BOKUAA' || tag === 'MALL') {
    return {
      bgClass: 'bg-[#8AB4F8] text-[#092044]',
      borderClass: 'border-[#B5D0FB]',
      labelTextClass: 'text-[#8AB4F8]',
      Icon: tag === 'YOKOYA' ? Utensils : tag === 'SHOP' ? Store : ShoppingCart,
    };
  }
  if (tag === 'CAMPUS') {
    return {
      bgClass: 'bg-[#CBD5E1] text-[#0F172A]',
      borderClass: 'border-[#F1F5F9]',
      labelTextClass: 'text-[#CBD5E1]',
      Icon: GraduationCap,
    };
  }
  if (pin.category === 'PARK') {
    return {
      bgClass: 'bg-[#FBBF24] text-[#2B1902]',
      borderClass: 'border-[#FDE68A]',
      labelTextClass: 'text-[#FCD34D]',
      Icon: Bus,
    };
  }
  if (pin.category === 'BUS_STOP') {
    return {
      bgClass: 'bg-[#7AD3E0] text-[#052930]',
      borderClass: 'border-[#B5E8F0]',
      labelTextClass: 'text-[#9BE0EB]',
      Icon: MapPin,
    };
  }
  if (pin.category === 'FUEL') {
    return {
      bgClass: 'bg-[#FB923C] text-[#321203]',
      borderClass: 'border-[#FDBA74]',
      labelTextClass: 'text-[#FDBA74]',
      Icon: Fuel,
    };
  }
  if (pin.category === 'MECHANIC') {
    return {
      bgClass: 'bg-[#A78BFA] text-[#1E0E45]',
      borderClass: 'border-[#C4B5FD]',
      labelTextClass: 'text-[#C4B5FD]',
      Icon: Wrench,
    };
  }
  if (pin.category === 'GARAGE') {
    return {
      bgClass: 'bg-[#818CF8] text-[#111547]',
      borderClass: 'border-[#A5B4FC]',
      labelTextClass: 'text-[#A5B4FC]',
      Icon: ParkingCircle,
    };
  }
  if (pin.category === 'DEALERSHIP') {
    return {
      bgClass: 'bg-[#FB7185] text-[#3C0713]',
      borderClass: 'border-[#FDA4AF]',
      labelTextClass: 'text-[#FDA4AF]',
      Icon: Car,
    };
  }
  if (pin.category === 'PORT') {
    return {
      bgClass: 'bg-[#22D3EE] text-[#052B33]',
      borderClass: 'border-[#67E8F9]',
      labelTextClass: 'text-[#67E8F9]',
      Icon: Anchor,
    };
  }
  if (pin.category === 'NPC') {
    return {
      bgClass: 'bg-[#5EEAD4] text-[#042B26]',
      borderClass: 'border-[#99F6E4]',
      labelTextClass: 'text-[#5EEAD4]',
      Icon: Users,
    };
  }

  return {
    bgClass: 'bg-[#CBD5E1] text-[#0F172A]',
    borderClass: 'border-[#E2E8F0]',
    labelTextClass: 'text-[#E2E8F0]',
    Icon: Building2,
  };
}

function getDistrictTitleForZ(z: number, x: number): string {
  if (z >= 10850) return 'Epe Corridor';
  if (z >= 9900) return 'Sangotedo';
  if (z >= 8000) return 'Chevron & Ajah';
  if (z >= 6850) return 'Lekki Phase 1';
  if (z >= 5960) return x > 118 ? 'Ikoyi & Marina' : 'Victoria Island';
  if (z >= 5500) return x > 220 ? 'Banana Island' : 'Lagos Island';
  if (z < 520) return 'Agege & Mangoro';
  if (z < 1400) return 'Ikeja';
  if (z < 2100) return 'Oshodi';
  if (z < 3050) return 'Maryland & Ojota';
  if (z < 3900) return 'Yaba & Akoka';
  if (z < 4650) return 'Ojuelegba';
  return 'Ebute-Metta & Costain';
}

const X_ASPECT_BOOST = 3.2;
const MIN_ZOOM = 0.08;
const MAX_ZOOM = 2.6;

function formatDistanceLabel(meters: number): string {
  if (meters >= 1000) return `${(meters / 1000).toFixed(1)} km`;
  return `${Math.round(meters)} m`;
}

export const MainMap: React.FC<MainMapProps> = ({
  isOpen,
  onClose,
  onNavigateTo,
  walletNaira,
  junctions,
  gasStations,
  homeTierIndex,
  currentDistanceMeters,
  isNightTrip,
  worldMinutes,
  ownedGarageIds,
  garageStoredVehicles,
  supplierErrand,
  activeSupplierDrop,
  darkwebOrders,
  ikoyiUnlocked = false,
}) => {
  const storePlayerX = useDanfoStore((s) => s.playerX);
  const storePlayerZ = useDanfoStore((s) => s.playerZ);
  const storeDist = useDanfoStore((s) => s.distanceTraveledMeters);
  const storeHeadingYaw = useDanfoStore((s) => s.playerHeadingYaw);
  const storeVehicleX = useDanfoStore((s) => s.vehicleX);
  const storeVehicleZ = useDanfoStore((s) => s.vehicleZ);
  const storeVehicleYaw = useDanfoStore((s) => s.vehicleHeadingYaw);
  const isPlayerOnFoot = useDanfoStore((s) => s.isPlayerOnFoot);
  const activeGpsTarget = useDanfoStore((s) => s.activeGpsTarget);
  const setActiveGpsTarget = useDanfoStore((s) => s.setActiveGpsTarget);
  const clearActiveGpsTarget = useDanfoStore((s) => s.clearActiveGpsTarget);

  const playerX = Number.isFinite(storePlayerX) ? storePlayerX : 0;
  const playerZ =
    storePlayerZ > 0
      ? storePlayerZ
      : typeof currentDistanceMeters === 'number' && currentDistanceMeters > 0
        ? currentDistanceMeters
        : storeDist || 0;
  const vehicleX = Number.isFinite(storeVehicleX) ? storeVehicleX : playerX;
  const vehicleZ = Number.isFinite(storeVehicleZ) && storeVehicleZ >= -30 ? storeVehicleZ : playerZ;
  const vehicleSeparation = Math.hypot(playerX - vehicleX, playerZ - vehicleZ);
  const showSeparateVehicleMarker = isPlayerOnFoot || vehicleSeparation > 4;

  const [selectedPinId, setSelectedPinId] = useState<string | null>(null);
  const [activeFilter, setActiveFilter] = useState<UiFilterKey>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<BottomTab>('explore');
  const [showTraffic, setShowTraffic] = useState(true);
  const [adRefreshTick, setAdRefreshTick] = useState(0);

  useEffect(() => {
    const onAdsUpdated = () => setAdRefreshTick((t) => t + 1);
    window.addEventListener(BILLBOARD_UPDATED_EVENT, onAdsUpdated);
    return () => window.removeEventListener(BILLBOARD_UPDATED_EVENT, onAdsUpdated);
  }, []);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const [viewportSize, setViewportSize] = useState({ width: 800, height: 600 });

  const [camera, setCamera] = useState<{ centerX: number; centerZ: number; zoom: number }>({
    centerX: 10,
    centerZ: 1200,
    zoom: 0.28,
  });

  const activePointersRef = useRef<Map<number, { x: number; y: number }>>(new Map());
  const pinchStartRef = useRef<{ dist: number; zoom: number } | null>(null);
  const dragStartRef = useRef<{ x: number; y: number; centerX: number; centerZ: number; moved: boolean } | null>(null);

  const allPins = useMemo(() => {
    let basePins: LagosMapPin[] = [];
    try {
      basePins = buildLagosMapPins({
      junctions,
      gasStations,
      homeTierIndex,
      ownedGarageIds,
      garageStoredVehicles,
    });
    } catch {
      basePins = [];
    }
    const extraPins: LagosMapPin[] = [];
    if (supplierErrand && !supplierErrand.completed) {
      extraPins.push({
        id: 'crime-supplier-errand',
        uid: supplierErrand.stopUid,
        name: `Supplier Errand: ${supplierErrand.stopName}`,
        shortLabel: 'Errand Drop',
        district: 'Alhaji Musa Trust Task',
        areaGroup: supplierErrand.z >= 5500 ? 'ISLAND' : 'MAINLAND',
        category: 'LANDMARK',
        x: supplierErrand.x,
        z: supplierErrand.z,
        icon: '📦',
        description: `Deliver Musa's test package at ${supplierErrand.stopName} (+50% Trust & +₦${supplierErrand.rewardNaira.toLocaleString()}).`,
        priority: 99,
      });
    }
    if (activeSupplierDrop && !activeSupplierDrop.retrieved) {
      extraPins.push({
        id: `crime-drop-${activeSupplierDrop.id}`,
        name: `Secret Drop Pin: ${activeSupplierDrop.locationName}`,
        shortLabel: 'Dead Drop Pin',
        district: 'Alhaji Musa Hidden Stash',
        areaGroup: activeSupplierDrop.z >= 5500 ? 'ISLAND' : 'MAINLAND',
        category: 'LANDMARK',
        x: activeSupplierDrop.x,
        z: activeSupplierDrop.z,
        icon: '🕶️',
        description: 'Drive or walk here to retrieve your hidden goods into your vehicle secret compartment.',
        priority: 99,
      });
    }
    (darkwebOrders || []).forEach((ord) => {
      if (ord.completed || !ord.accepted) return;
      extraPins.push({
        id: `crime-dw-${ord.id}`,
        uid: ord.stopUid,
        name: `Darkweb Buyer: ${ord.customerAlias}`,
        shortLabel: `${ord.customerAlias} (${ord.stopName.split(' ')[0]})`,
        district: ord.stopName,
        areaGroup: ord.z >= 5500 ? 'ISLAND' : 'MAINLAND',
        category: 'LANDMARK',
        x: ord.x,
        z: ord.z,
        icon: '📲',
        description: `Deliver ${ord.qty}x ${ord.drugId} from Vehicle Hidden Storage for ₦${ord.payoutNaira.toLocaleString()}.`,
        fareNaira: ord.payoutNaira,
        priority: 99,
      });
    });
    extraPins.push({
      id: 'landmark-ikoyi-gate',
      name: ikoyiUnlocked
        ? 'Ikoyi Bourdillon Estate (Unlocked)'
        : 'Ikoyi Bourdillon Gate (Locked 🔒)',
      shortLabel: ikoyiUnlocked ? 'Ikoyi Estate' : 'Ikoyi Locked',
      district: 'Bourdillon Close • Ikoyi Island',
      areaGroup: 'ISLAND',
      category: 'LANDMARK',
      x: 171,
      z: 6904,
      icon: ikoyiUnlocked ? '🏰' : '🔒',
      description: ikoyiUnlocked
        ? 'Unlocked by Alhaji Balinko Bangote! Enter Bourdillon Gated Close to access the Ikoyi Waterfront Mansion.'
        : '🔒 IKOYI LOCKED until meeting Alhaji Bangote at Bangote Refinery (11,260m). Route to Alhaji Bangote to unlock access.',
      priority: 92,
      landmarkTag: 'ESTATE',
    });
    if (!ikoyiUnlocked) {
      extraPins.push({
        id: 'npc-alhaji-bangote',
        name: 'Alhaji Balinko Bangote (Keyholder)',
        shortLabel: 'Alhaji Bangote',
        district: 'Bangote Refinery VIP Gatehouse • Island',
        areaGroup: 'ISLAND',
        category: 'LANDMARK',
        x: 134.5,
        z: 11260,
        icon: '🏭',
        description:
          'Meet Alhaji Balinko Bangote at Bangote Refinery VIP Gatehouse (11,260m) to unlock Ikoyi Bourdillon Estate & Waterfront Mansion.',
        priority: 95,
        landmarkTag: 'VIP',
      });
    }
    const customAds = getCustomBillboards();
    customAds.forEach((ad, idx) => {
      const bz = ad.distanceMarkerMeters || 600 + idx * 500;
      const bx = bz >= 5500 ? 88 : bz >= 2020 ? 88 : 0;
      extraPins.push({
        id: `map-ad-hw-${ad.id}`,
        name: `📺 Billboard: ${ad.brandName}`,
        shortLabel: ad.brandName.slice(0, 14),
        district: `Highway Skyboard · ${Math.round(bz)}m`,
        areaGroup: bz >= 5500 ? 'ISLAND' : bz >= 2020 ? 'BRIDGE' : 'MAINLAND',
        category: 'LANDMARK',
        x: bx,
        z: bz,
        icon: '📺',
        description: `${ad.tagline}${ad.ownerName ? ` · Sponsor: ${ad.ownerName}` : ''}`,
        priority: 62,
        landmarkTag: 'AD_BOARD',
      });
    });
    const bridgeAds = getBridgeWaterBillboards();
    bridgeAds.forEach((ad, idx) => {
      if (idx % 3 !== 0 && !ad.isCustomOwner) return;
      const bz = ad.distanceMarkerMeters || 2260 + idx * 215;
      extraPins.push({
        id: `map-ad-3mb-${ad.id}`,
        name: `📺 3MB Lagoon Ad: ${ad.brandName}`,
        shortLabel: ad.brandName.slice(0, 14),
        district: `3rd Mainland Waterway · ${Math.round(bz)}m`,
        areaGroup: 'BRIDGE',
        category: 'LANDMARK',
        x: 152 + (idx % 3) * 5,
        z: bz,
        icon: '📺',
        description: `${ad.tagline}${ad.ownerName ? ` · Sponsor: ${ad.ownerName}` : ''}`,
        priority: 60,
        landmarkTag: 'AD_BOARD',
      });
    });
    const tollAds = getTollGateBillboards();
    if (tollAds[0]) {
      extraPins.push({
        id: `map-ad-toll-1`,
        name: `📺 Toll Plaza Ad: ${tollAds[0].brandName}`,
        shortLabel: tollAds[0].brandName.slice(0, 14),
        district: 'Admiralty Toll Gate · Lekki',
        areaGroup: 'ISLAND',
        category: 'LANDMARK',
        x: 88,
        z: 7350,
        icon: '📺',
        description: tollAds[0].tagline,
        priority: 64,
        landmarkTag: 'AD_BOARD',
      });
    }
    const mallAds = getMallNetworkBillboards();
    if (mallAds[0]) {
      extraPins.push({
        id: `map-ad-mall-1`,
        name: `📺 Mall LED Ad: ${mallAds[0].brandName}`,
        shortLabel: mallAds[0].brandName.slice(0, 14),
        district: 'Purple Maryland Mall LED Network',
        areaGroup: 'MAINLAND',
        category: 'LANDMARK',
        x: -36,
        z: 2780,
        icon: '📺',
        description: mallAds[0].tagline,
        priority: 63,
        landmarkTag: 'AD_BOARD',
      });
    }
    return [...extraPins, ...basePins];
  }, [junctions, gasStations, homeTierIndex, ownedGarageIds, garageStoredVehicles, supplierErrand, activeSupplierDrop, darkwebOrders, ikoyiUnlocked, adRefreshTick]);

  const trafficSegments = useMemo(
    () => buildLiveTrafficSegments(isNightTrip, worldMinutes),
    [isNightTrip, worldMinutes]
  );

  const selectedPin = useMemo(
    () => allPins.find((p) => p.id === selectedPinId) || null,
    [allPins, selectedPinId]
  );

  const safehousePin = useMemo(
    () => allPins.find((p) => p.category === 'SAFEHOUSE') || null,
    [allPins]
  );

  const savedPins = useMemo(() => {
    const ownedSet = new Set(ownedGarageIds || []);
    return allPins.filter((pin) => {
      if (pin.category === 'SAFEHOUSE') return true;
      if (activeGpsTarget?.id === pin.id) return true;
      if (pin.category === 'GARAGE' && ownedSet.has(pin.id.replace('garage-', ''))) return true;
      if (pin.id === 'landmark-eko-hotel' || pin.id === 'landmark-freedom-park') return true;
      return false;
    });
  }, [allPins, ownedGarageIds, activeGpsTarget]);

  useEffect(() => {
    if (!isOpen) {
      activePointersRef.current.clear();
      pinchStartRef.current = null;
      dragStartRef.current = null;
      return;
    }
    if (activeGpsTarget) {
      setSelectedPinId(activeGpsTarget.id);
    }
    setActiveTab('explore');
    setCamera({
      centerX: playerX + 12,
      centerZ: Math.max(250, Math.min(11450, playerZ + 380)),
      zoom: 0.28,
    });
  }, [isOpen]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!isOpen) return;
    const el = viewportRef.current;
    if (!el) return;
    const updateSize = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        setViewportSize({ width: rect.width, height: rect.height });
      }
    };
    updateSize();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(updateSize) : null;
    ro?.observe(el);
    window.addEventListener('resize', updateSize);
    return () => {
      ro?.disconnect();
      window.removeEventListener('resize', updateSize);
    };
  }, [isOpen]);

  const worldToScreen = useCallback(
    (wx: number, wz: number) => {
      const sx = viewportSize.width * 0.5 - (wx - camera.centerX) * camera.zoom * X_ASPECT_BOOST;
      const sy = viewportSize.height * 0.5 - (wz - camera.centerZ) * camera.zoom;
      return { sx, sy };
    },
    [camera, viewportSize]
  );

  const filteredPins = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allPins.filter((pin) => {
      if (activeFilter === 'PARK_ZONES') {
        const isGreenOrPark =
          pin.landmarkTag === 'PARK_ZONE' ||
          pin.landmarkTag === 'PARK_RESERVE' ||
          pin.landmarkTag === 'BEACH' ||
          pin.landmarkTag === 'PARK_ENTERTAINMENT' ||
          pin.landmarkTag === 'CULTURE';
        if (!isGreenOrPark) return false;
      } else if (activeFilter !== 'ALL' && pin.category !== activeFilter) {
        return false;
      }
      if (q) {
        const hay = `${pin.name} ${pin.shortLabel} ${pin.district} ${pin.description}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [allPins, activeFilter, searchQuery]);

  const previewTarget = useMemo(() => {
    if (selectedPin) return { x: selectedPin.x, z: selectedPin.z, id: selectedPin.id };
    if (activeGpsTarget) return { x: activeGpsTarget.x, z: activeGpsTarget.z, id: activeGpsTarget.id };
    return null;
  }, [selectedPin, activeGpsTarget]);

  const activeRoute = useMemo(() => {
    if (!previewTarget) return null;
    return computeLagosRoutePath(playerX, playerZ, previewTarget.x, previewTarget.z);
  }, [previewTarget, playerX, playerZ]);

  const listPins = useMemo(() => {
    return filteredPins
      .map((pin) => {
        const route = computeLagosRoutePath(playerX, playerZ, pin.x, pin.z);
        return { pin, distMeters: route.routeDistanceMeters };
      })
      .sort((a, b) => {
        if (searchQuery.trim()) return a.distMeters - b.distMeters;
        return a.pin.z - b.pin.z;
      });
  }, [filteredPins, playerX, playerZ, searchQuery]);

  const visiblePinsWithLayout = useMemo(() => {
    const { width, height } = viewportSize;
    const occupiedIconBoxes: Array<{ left: number; top: number; right: number; bottom: number }> = [];
    const occupiedLabelBoxes: Array<{ left: number; top: number; right: number; bottom: number }> = [];
    const keptPinCenters: Array<{ sx: number; sy: number }> = [];

    const sorted = [...filteredPins].sort((a, b) => {
      const aBoost =
        a.id === selectedPinId ? 1000 : activeGpsTarget?.id === a.id ? 900 : 0;
      const bBoost =
        b.id === selectedPinId ? 1000 : activeGpsTarget?.id === b.id ? 900 : 0;
      return b.priority + bBoost - (a.priority + aBoost);
    });

    const isFilteredMode = activeFilter !== 'ALL' || searchQuery.trim().length > 0;
    const minPinSpacingPx = isFilteredMode
      ? 14
      : camera.zoom < 0.14
        ? 34
        : camera.zoom < 0.28
          ? 26
          : camera.zoom < 0.5
            ? 18
            : 12;

    return sorted
      .map((pin) => {
        const { sx, sy } = worldToScreen(pin.x, pin.z);
        const onScreen = sx >= -60 && sx <= width + 60 && sy >= -60 && sy <= height + 60;
        if (!onScreen) return null;

        const isSelected = pin.id === selectedPinId;
        const isLockedGps = activeGpsTarget?.id === pin.id;

        if (
          !isSelected &&
          !isLockedGps &&
          !isFilteredMode &&
          pin.priority < 45 &&
          camera.zoom < 0.36
        ) {
          return null;
        }

        if (!isSelected && !isLockedGps && pin.priority < 92) {
          const tooClose = keptPinCenters.some(
            (c) => Math.hypot(sx - c.sx, sy - c.sy) < minPinSpacingPx
          );
          if (tooClose) {
            return null;
          }
        }

        keptPinCenters.push({ sx, sy });
        const ownIconIdx = occupiedIconBoxes.length;
        const iconRadius = isSelected || isLockedGps ? 20 : 15;
        occupiedIconBoxes.push({
          left: sx - iconRadius,
          top: sy - iconRadius,
          right: sx + iconRadius,
          bottom: sy + iconRadius,
        });

        const minZoomForPin =
          pin.priority >= 88
            ? 0.08
            : pin.priority >= 80
              ? 0.14
              : pin.priority >= 65
                ? 0.24
                : 0.42;
        const wantsLabel = isSelected || isLockedGps || isFilteredMode || camera.zoom >= minZoomForPin;

        let showLabel = false;
        let labelDir: 'right' | 'left' | 'top' | 'bottom' = 'left';
        if (wantsLabel) {
          const approxW = Math.min(185, pin.shortLabel.length * 6.8 + 20);
          const approxH = 20;
          const candidates: Array<{
            dir: 'right' | 'left' | 'top' | 'bottom';
            box: { left: number; top: number; right: number; bottom: number };
          }> = [
            {
              dir: 'left',
              box: { left: sx - 16 - approxW, top: sy - approxH * 0.5, right: sx - 16, bottom: sy + approxH * 0.5 },
            },
            {
              dir: 'right',
              box: { left: sx + 16, top: sy - approxH * 0.5, right: sx + 16 + approxW, bottom: sy + approxH * 0.5 },
            },
            {
              dir: 'top',
              box: { left: sx - approxW * 0.5, top: sy - 16 - approxH, right: sx + approxW * 0.5, bottom: sy - 16 },
            },
            {
              dir: 'bottom',
              box: { left: sx - approxW * 0.5, top: sy + 16, right: sx + approxW * 0.5, bottom: sy + 16 + approxH },
            },
          ];

          const boxesOverlap = (
            a: { left: number; top: number; right: number; bottom: number },
            b: { left: number; top: number; right: number; bottom: number },
            padX: number,
            padY: number
          ) => !(a.right + padX < b.left || a.left - padX > b.right || a.bottom + padY < b.top || a.top - padY > b.bottom);

          for (const cand of candidates) {
            const outOfViewport =
              cand.box.left < 8 ||
              cand.box.right > width - 8 ||
              cand.box.top < 110 ||
              cand.box.bottom > height - 135;
            if (outOfViewport && !(isSelected || isLockedGps)) continue;
            const hitsLabel = occupiedLabelBoxes.some((b) => boxesOverlap(cand.box, b, 10, 7));
            const hitsIcon = occupiedIconBoxes.some((b, idx) => idx !== ownIconIdx && boxesOverlap(cand.box, b, 6, 6));
            if (!hitsLabel && !hitsIcon) {
              showLabel = true;
              labelDir = cand.dir;
              occupiedLabelBoxes.push(cand.box);
              break;
            }
          }

          if (!showLabel && (isSelected || isLockedGps)) {
            showLabel = true;
            labelDir = sx < width * 0.34 ? 'right' : 'left';
            occupiedLabelBoxes.push(candidates[labelDir === 'right' ? 1 : 0].box);
          }
        }

        return {
          pin,
          sx,
          sy,
          isSelected,
          isLockedGps,
          showLabel,
          labelDir,
        };
      })
      .filter((v): v is NonNullable<typeof v> => v !== null);
  }, [
    filteredPins,
    viewportSize,
    worldToScreen,
    selectedPinId,
    activeGpsTarget,
    activeFilter,
    searchQuery,
    camera.zoom,
  ]);

  useEffect(() => {
    if (!isOpen) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animFrame = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(1, Math.floor(viewportSize.width));
    const h = Math.max(1, Math.floor(viewportSize.height));
    if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
      canvas.width = w * dpr;
      canvas.height = h * dpr;
    }

    const toScreen = (wx: number, wz: number) => ({
      x: w * 0.5 - (wx - camera.centerX) * camera.zoom * X_ASPECT_BOOST,
      y: h * 0.5 - (wz - camera.centerZ) * camera.zoom,
    });
    const toBox = (wx1: number, wz1: number, wx2: number, wz2: number, minW = 0, minH = 0) => {
      const p1 = toScreen(wx1, wz1);
      const p2 = toScreen(wx2, wz2);
      return {
        x: Math.min(p1.x, p2.x),
        y: Math.min(p1.y, p2.y),
        w: Math.max(minW, Math.abs(p2.x - p1.x)),
        h: Math.max(minH, Math.abs(p2.y - p1.y)),
      };
    };

    const renderFrame = (timeMs: number) => {
      ctx.save();
      ctx.scale(dpr, dpr);

      const traceWorldPoly = (pts: ReadonlyArray<WorldPoint>) => {
        if (pts.length === 0) return;
        ctx.beginPath();
        pts.forEach((pt, idx) => {
          const sp = toScreen(pt.x, pt.z);
          if (idx === 0) ctx.moveTo(sp.x, sp.y);
          else ctx.lineTo(sp.x, sp.y);
        });
        ctx.closePath();
      };

      ctx.fillStyle = LAGOS_MAP_THEME.lagoonWater;
      ctx.fillRect(0, 0, w, h);

      ctx.fillStyle = LAGOS_MAP_THEME.creekWater;
      traceWorldPoly(LAGOS_COASTLINE_POLYGONS.fiveCowrieCreekChannel);
      ctx.fill();
      const eastCreekBox = toBox(152, 6335, 380, 7535);
      ctx.fillRect(eastCreekBox.x, eastCreekBox.y, eastCreekBox.w, eastCreekBox.h);

      const landmassPolygons: Array<{ id: string; pts: WorldPoint[]; blockMode: 'MAINLAND' | 'ISLAND' | 'BANANA' }> = [
        { id: 'mainland', pts: LAGOS_COASTLINE_POLYGONS.mainland, blockMode: 'MAINLAND' },
        { id: 'lagosIslandAndIkoyi', pts: LAGOS_COASTLINE_POLYGONS.lagosIslandAndIkoyi, blockMode: 'ISLAND' },
        { id: 'bananaIsland', pts: LAGOS_COASTLINE_POLYGONS.bananaIsland, blockMode: 'BANANA' },
        { id: 'victoriaIslandAndLekki', pts: LAGOS_COASTLINE_POLYGONS.victoriaIslandAndLekki, blockMode: 'ISLAND' },
      ];

      landmassPolygons.forEach(({ pts, blockMode }) => {
        ctx.save();
        traceWorldPoly(pts);
        ctx.fillStyle = LAGOS_MAP_THEME.landmassBase;
        ctx.fill();
        ctx.clip();

        if (camera.zoom >= 0.14) {
          ctx.strokeStyle = LAGOS_MAP_THEME.secondaryStreet;
          ctx.lineWidth = Math.max(0.8, Math.min(1.6, camera.zoom * 3));
          const minZBound = blockMode === 'MAINLAND' ? -180 : 5520;
          const maxZBound = blockMode === 'MAINLAND' ? 5420 : blockMode === 'BANANA' ? 5840 : 11520;
          const stepZ = camera.zoom < 0.25 ? 160 : 95;
          const startBZ = Math.max(minZBound, Math.floor((camera.centerZ - h / (2 * camera.zoom)) / stepZ) * stepZ);
          const endBZ = Math.min(maxZBound, Math.ceil((camera.centerZ + h / (2 * camera.zoom)) / stepZ) * stepZ);
          const xCols =
            blockMode === 'MAINLAND'
              ? [-180, -110, -55, -22, 22, 65]
              : blockMode === 'BANANA'
                ? [255, 295, 335]
                : [52, 118, 165, 212];

          for (let bz = startBZ; bz <= endBZ; bz += stepZ) {
            const pLeft = toScreen(xCols[0], bz);
            const pRight = toScreen(xCols[xCols.length - 1], bz + (bz % 2 === 0 ? 18 : -12));
            ctx.beginPath();
            ctx.moveTo(pLeft.x, pLeft.y);
            ctx.lineTo(pRight.x, pRight.y);
            ctx.stroke();
          }
          xCols.forEach((bx) => {
            const pTop = toScreen(bx, startBZ);
            const pBot = toScreen(bx, endBZ);
            ctx.beginPath();
            ctx.moveTo(pTop.x, pTop.y);
            ctx.lineTo(pBot.x, pBot.y);
            ctx.stroke();
          });
        }
        ctx.restore();

        ctx.save();
        traceWorldPoly(pts);
        ctx.strokeStyle = LAGOS_MAP_THEME.coastlineEdgeStroke;
        ctx.lineWidth = 2.5;
        ctx.lineJoin = 'round';
        ctx.stroke();
        ctx.restore();
      });

      LAGOS_PARK_ZONES.forEach((pz) => {
        ctx.save();
        traceWorldPoly(pz.polygon);
        ctx.fillStyle = LAGOS_MAP_THEME.parkGreenZone;
        ctx.fill();
        ctx.strokeStyle = LAGOS_MAP_THEME.parkGreenStroke;
        ctx.lineWidth = 1.2;
        ctx.stroke();
        ctx.restore();
      });

      const lufasoPond = toBox(162, 10310, 204, 10395);
      ctx.fillStyle = LAGOS_MAP_THEME.creekWater;
      ctx.strokeStyle = LAGOS_MAP_THEME.coastlineEdgeStroke;
      ctx.lineWidth = 1;
      ctx.fillRect(lufasoPond.x, lufasoPond.y, lufasoPond.w, lufasoPond.h);
      ctx.strokeRect(lufasoPond.x, lufasoPond.y, lufasoPond.w, lufasoPond.h);

      const mkBox = toBox(34, 3350, 62, 4480);
      ctx.fillStyle = 'rgba(180, 83, 9, 0.22)';
      ctx.strokeStyle = 'rgba(245, 158, 11, 0.28)';
      ctx.lineWidth = 1;
      ctx.fillRect(mkBox.x, mkBox.y, mkBox.w, mkBox.h);
      ctx.strokeRect(mkBox.x, mkBox.y, mkBox.w, mkBox.h);

      [
        [6660, 6900],
        [7110, 7330],
        [7910, 8140],
        [8410, 8640],
      ].forEach(([bz0, bz1]) => {
        const sandBox = toBox(132, bz0, 186, bz1);
        ctx.fillStyle = 'rgba(245, 208, 128, 0.16)';
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
        ctx.lineWidth = 1;
        ctx.fillRect(sandBox.x, sandBox.y, sandBox.w, sandBox.h);
        ctx.strokeRect(sandBox.x, sandBox.y, sandBox.w, sandBox.h);
      });

      const refBox = toBox(122, 11135, 184, 11385);
      ctx.fillStyle = 'rgba(249, 115, 22, 0.16)';
      ctx.strokeStyle = 'rgba(251, 146, 60, 0.45)';
      ctx.lineWidth = 1.2;
      ctx.fillRect(refBox.x, refBox.y, refBox.w, refBox.h);
      ctx.strokeRect(refBox.x, refBox.y, refBox.w, refBox.h);

      const runwayBox = toBox(-265, 280, -223, 2200);
      ctx.fillStyle = '#141B27';
      ctx.strokeStyle = 'rgba(250, 204, 21, 0.28)';
      ctx.lineWidth = 1.1;
      ctx.fillRect(runwayBox.x, runwayBox.y, runwayBox.w, runwayBox.h);
      ctx.strokeRect(runwayBox.x, runwayBox.y, runwayBox.w, runwayBox.h);

      const rwBox = toBox(-220, 1480, -14, 1790);
      ctx.fillStyle = LAGOS_MAP_THEME.landmassBlock;
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.3)';
      ctx.lineWidth = 1.2;
      ctx.fillRect(rwBox.x, rwBox.y, rwBox.w, rwBox.h);
      ctx.strokeRect(rwBox.x, rwBox.y, rwBox.w, rwBox.h);

      const fountainPt = toScreen(-96, 1638);
      ctx.fillStyle = 'rgba(14, 165, 233, 0.5)';
      ctx.beginPath();
      ctx.arc(fountainPt.x, fountainPt.y, Math.max(3, 8.5 * camera.zoom), 0, Math.PI * 2);
      ctx.fill();

      const kkBox = toBox(16, -20, 34, 38);
      ctx.fillStyle = 'rgba(220, 38, 38, 0.18)';
      ctx.strokeStyle = 'rgba(248, 113, 113, 0.45)';
      ctx.fillRect(kkBox.x, kkBox.y, kkBox.w, kkBox.h);
      ctx.strokeRect(kkBox.x, kkBox.y, kkBox.w, kkBox.h);

      const portBox = toBox(-122, 5226, -16, 5314);
      ctx.fillStyle = 'rgba(6, 182, 212, 0.16)';
      ctx.strokeStyle = 'rgba(34, 211, 238, 0.45)';
      ctx.lineWidth = 1.2;
      ctx.fillRect(portBox.x, portBox.y, portBox.w, portBox.h);
      ctx.strokeRect(portBox.x, portBox.y, portBox.w, portBox.h);

      const cmsBrtBox = toBox(121, 5745, 126, 5890);
      ctx.fillStyle = 'rgba(139, 38, 53, 0.8)';
      ctx.fillRect(cmsBrtBox.x, cmsBrtBox.y, Math.max(3, cmsBrtBox.w), Math.max(8, cmsBrtBox.h));
      const cmsBayBox = toBox(158, 5782, 165, 5866);
      ctx.fillStyle = 'rgba(245, 184, 0, 0.65)';
      ctx.fillRect(cmsBayBox.x, cmsBayBox.y, Math.max(3, cmsBayBox.w), Math.max(8, cmsBayBox.h));
      const cmsJettyBox = toBox(102, 5755, 118, 5780);
      ctx.fillStyle = 'rgba(11, 44, 77, 0.8)';
      ctx.strokeStyle = LAGOS_MAP_THEME.activeGpsRoute;
      ctx.lineWidth = 1;
      ctx.fillRect(cmsJettyBox.x, cmsJettyBox.y, Math.max(6, cmsJettyBox.w), Math.max(5, cmsJettyBox.h));
      ctx.strokeRect(cmsJettyBox.x, cmsJettyBox.y, Math.max(6, cmsJettyBox.w), Math.max(5, cmsJettyBox.h));
      const cmsPassBox = toBox(117, 5793, 167, 5799);
      ctx.fillStyle = '#1B4980';
      ctx.fillRect(cmsPassBox.x, cmsPassBox.y, Math.max(8, cmsPassBox.w), Math.max(3, cmsPassBox.h));

      const cmsChurchBox = toBox(167, 5846, 212, 5940);
      ctx.fillStyle = 'rgba(74, 97, 116, 0.52)';
      ctx.strokeStyle = 'rgba(226, 232, 240, 0.7)';
      ctx.lineWidth = 1.1;
      ctx.fillRect(cmsChurchBox.x, cmsChurchBox.y, cmsChurchBox.w, cmsChurchBox.h);
      ctx.strokeRect(cmsChurchBox.x, cmsChurchBox.y, cmsChurchBox.w, cmsChurchBox.h);
      if (camera.zoom >= 0.34) {
        const cmsLabel = toScreen(189, 5895);
        ctx.fillStyle = '#E2E8F0';
        ctx.font = '600 9.5px "Plus Jakarta Sans", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('CMS Cathedral', cmsLabel.x, cmsLabel.y + 3);
      }

      const ikoroduDockPt = toScreen(44, 2255);
      const ajahDockPt = toScreen(147, 9395);
      ctx.save();
      ctx.setLineDash([5, 6]);
      ctx.strokeStyle = 'rgba(125, 211, 252, 0.36)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(ikoroduDockPt.x, ikoroduDockPt.y);
      ctx.quadraticCurveTo(ikoroduDockPt.x + 120 * camera.zoom, (ikoroduDockPt.y + ajahDockPt.y) * 0.5, ajahDockPt.x, ajahDockPt.y);
      ctx.stroke();
      ctx.setLineDash([]);
      const ikoJettyBox = toBox(16, 2236, 56, 2274);
      const ajahJettyBox = toBox(115, 9376, 158, 9414);
      ctx.fillStyle = 'rgba(14, 116, 144, 0.72)';
      ctx.strokeStyle = LAGOS_MAP_THEME.activeGpsRoute;
      ctx.lineWidth = 1.1;
      [ikoJettyBox, ajahJettyBox].forEach((jb) => {
        ctx.fillRect(jb.x, jb.y, Math.max(6, jb.w), Math.max(5, jb.h));
        ctx.strokeRect(jb.x, jb.y, Math.max(6, jb.w), Math.max(5, jb.h));
      });
      ctx.restore();

      SMALL_STREET_DISTRICTS.forEach((d) => {
        d.rects.forEach((r) => {
          const sb = toBox(r.minX, r.minZ, r.maxX, r.maxZ, 2, 2);
          ctx.fillStyle =
            r.kind === 'DEAD_END'
              ? 'rgba(239, 68, 68, 0.2)'
              : r.kind === 'EXIT'
                ? 'rgba(16, 185, 129, 0.2)'
                : LAGOS_MAP_THEME.secondaryStreet;
          ctx.fillRect(sb.x, sb.y, sb.w, sb.h);
          ctx.strokeStyle = r.kind === 'DEAD_END' ? 'rgba(248, 113, 113, 0.4)' : '#344156';
          ctx.lineWidth = 0.8;
          ctx.strokeRect(sb.x, sb.y, sb.w, sb.h);
        });
      });

      LAGOS_ROAD_POLYLINES.forEach((road) => {
        if (road.points.length < 2) return;
        const isPrimary = road.kind === 'EXPRESSWAY' || road.kind === 'BRIDGE' || road.kind === 'RAMP';
        const pxWidth = Math.max(
          road.kind === 'MARKET_CORRIDOR' ? 2.8 : isPrimary ? 6 : 4,
          road.widthMeters * camera.zoom * (road.kind === 'EXPRESSWAY' ? 0.56 : 0.4)
        );

        ctx.save();
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';

        ctx.beginPath();
        road.points.forEach((pt, i) => {
          const sp = toScreen(pt.x, pt.z);
          if (i === 0) ctx.moveTo(sp.x, sp.y);
          else ctx.lineTo(sp.x, sp.y);
        });

        if (road.id === 'lekki-ikoyi-link-bridge') {
          ctx.strokeStyle = LAGOS_MAP_THEME.highwayCasing;
          ctx.lineWidth = pxWidth + 2.5;
          ctx.stroke();

          ctx.strokeStyle = LAGOS_MAP_THEME.primaryHighwayAndBridge;
          ctx.lineWidth = pxWidth;
          ctx.stroke();

          ctx.strokeStyle = 'rgba(125, 211, 252, 0.48)';
          ctx.lineWidth = Math.max(1.4, pxWidth * 0.2);
          ctx.stroke();

          if (camera.zoom >= 0.24) {
            const apexScreen = toScreen(IKOYI_LINK_APEX.x, IKOYI_LINK_APEX.z);
            ctx.fillStyle = '#CBD5E1';
            ctx.font = '600 9.5px "Plus Jakarta Sans", sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText('Ikoyi Link Bridge', apexScreen.x - 10, apexScreen.y - 12);
          }
        } else if (isPrimary) {
          ctx.strokeStyle = LAGOS_MAP_THEME.highwayCasing;
          ctx.lineWidth = pxWidth + 2.6;
          ctx.stroke();

          ctx.strokeStyle = LAGOS_MAP_THEME.primaryHighwayAndBridge;
          ctx.lineWidth = pxWidth;
          ctx.stroke();

          ctx.strokeStyle = road.kind === 'BRIDGE' ? 'rgba(148, 163, 184, 0.34)' : 'rgba(148, 163, 184, 0.2)';
          ctx.lineWidth = Math.max(1, pxWidth * 0.14);
          ctx.stroke();
        } else {
          ctx.strokeStyle = LAGOS_MAP_THEME.highwayCasing;
          ctx.lineWidth = pxWidth + 1.4;
          ctx.stroke();

          ctx.strokeStyle = road.kind === 'ISLAND_ROAD' ? '#334259' : LAGOS_MAP_THEME.secondaryStreet;
          ctx.lineWidth = pxWidth;
          ctx.stroke();
        }
        ctx.restore();
      });

      const highwayShieldSpots = [
        { x: 0, z: 1450, code: 'E1' },
        { x: 88, z: 3800, code: 'E1' },
        { x: 112, z: 5560, code: 'E1' },
        { x: 88, z: 7500, code: 'E1' },
      ];
      highwayShieldSpots.forEach((sh) => {
        const pt = toScreen(sh.x, sh.z);
        if (pt.x < -30 || pt.x > w + 30 || pt.y < -30 || pt.y > h + 30) return;
        ctx.save();
        ctx.fillStyle = '#5B6A2B';
        ctx.strokeStyle = '#8DA347';
        ctx.lineWidth = 1.2;
        const bw = 20;
        const bh = 15;
        ctx.beginPath();
        ctx.roundRect(pt.x - bw * 0.5, pt.y - bh * 0.5, bw, bh, 3.5);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#ECF3B8';
        ctx.font = '700 9px "Plus Jakarta Sans", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(sh.code, pt.x, pt.y + 0.5);
        ctx.restore();
      });

      {
        ctx.save();
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.beginPath();
        for (let rz = -40; rz <= 5470; rz += 60) {
          const rx = getBlueTrainTrackX(rz);
          const sp = toScreen(rx, rz);
          if (rz === -40) ctx.moveTo(sp.x, sp.y);
          else ctx.lineTo(sp.x, sp.y);
        }
        const termPt = toScreen(getBlueTrainTrackX(5470), 5470);
        ctx.lineTo(termPt.x, termPt.y);

        ctx.strokeStyle = 'rgba(2, 132, 199, 0.35)';
        ctx.lineWidth = Math.max(4.5, 5.5 * camera.zoom);
        ctx.stroke();

        ctx.strokeStyle = '#0284c7';
        ctx.lineWidth = Math.max(2, 2.8 * camera.zoom);
        ctx.stroke();

        BLUE_LINE_STATIONS.forEach((st) => {
          const sp = toScreen(getBlueTrainTrackX(st.z), st.z);
          ctx.fillStyle = '#0369a1';
          ctx.strokeStyle = '#bae6fd';
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.arc(sp.x, sp.y, Math.max(3, Math.min(5.5, 4.5 * camera.zoom + 2)), 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        });
        ctx.restore();
      }

      if (showTraffic) {
        trafficSegments.forEach((seg) => {
          if (seg.points.length < 2) return;
          ctx.save();
          ctx.lineCap = 'round';
          ctx.beginPath();
          seg.points.forEach((pt, i) => {
            const sp = toScreen(pt.x + (seg.points[0].x === 0 ? 5.5 : 0), pt.z);
            if (i === 0) ctx.moveTo(sp.x, sp.y);
            else ctx.lineTo(sp.x, sp.y);
          });
          ctx.strokeStyle =
            seg.level === 'HEAVY'
              ? '#EF4444'
              : seg.level === 'MODERATE'
                ? '#FACC15'
                : '#22C55E';
          ctx.globalAlpha = seg.level === 'HEAVY' ? 0.84 : 0.62;
          ctx.lineWidth = Math.max(2, Math.min(4, camera.zoom * 9));
          ctx.stroke();
          ctx.restore();
        });
      }

      LAGOS_MAP_ZONE_LABELS.forEach((zl) => {
        if (zl.minZoom && camera.zoom < zl.minZoom) return;
        const sp = toScreen(zl.x, zl.z);
        if (sp.x < -140 || sp.x > w + 140 || sp.y < -40 || sp.y > h + 40) return;

        ctx.save();
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        if (zl.kind === 'WATER') {
          ctx.font = '600 10.5px "Plus Jakarta Sans", sans-serif';
          ctx.fillStyle = 'rgba(125, 211, 252, 0.34)';
          ctx.fillText(zl.label, sp.x, sp.y);
        } else if (zl.kind === 'DISTRICT') {
          ctx.font = '700 10.5px "Plus Jakarta Sans", sans-serif';
          ctx.lineWidth = 3.2;
          ctx.strokeStyle = 'rgba(13, 21, 34, 0.88)';
          ctx.strokeText(zl.label, sp.x, sp.y);
          ctx.fillStyle = 'rgba(226, 232, 240, 0.72)';
          ctx.fillText(zl.label, sp.x, sp.y);
        } else {
          ctx.font = '600 10px "Plus Jakarta Sans", sans-serif';
          ctx.lineWidth = 2.8;
          ctx.strokeStyle = 'rgba(13, 21, 34, 0.9)';
          ctx.strokeText(zl.label, sp.x, sp.y);
          ctx.fillStyle =
            zl.id === 'lbl-jaekel'
              ? '#C58AF9'
              : zl.id === 'lbl-apapa-park'
                ? '#E879F9'
                : zl.id === 'lbl-freedom' || zl.id === 'lbl-tinubu'
                  ? '#81C995'
                  : zl.id === 'lbl-idumota' || zl.id === 'lbl-tejuosho'
                    ? '#8AB4F8'
                    : zl.id === 'lbl-eko-hotel'
                      ? '#F28B82'
                      : 'rgba(226, 232, 240, 0.86)';
          ctx.fillText(zl.label, sp.x, sp.y);
        }
        ctx.restore();
      });

      if (activeRoute && activeRoute.points.length >= 2) {
        const dashOffset = -(timeMs * 0.03) % 24;
        ctx.save();
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';

        ctx.beginPath();
        activeRoute.points.forEach((pt, idx) => {
          const sp = toScreen(pt.x, pt.z);
          if (idx === 0) ctx.moveTo(sp.x, sp.y);
          else ctx.lineTo(sp.x, sp.y);
        });
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.34)';
        ctx.lineWidth = 10;
        ctx.stroke();

        ctx.strokeStyle = LAGOS_MAP_THEME.activeGpsRoute;
        ctx.lineWidth = 4.6;
        ctx.stroke();

        ctx.setLineDash([8, 16]);
        ctx.lineDashOffset = dashOffset;
        ctx.strokeStyle = '#F0F9FF';
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.restore();
      }

      if (showSeparateVehicleMarker) {
        const vScreen = toScreen(vehicleX, vehicleZ);
        ctx.save();
        ctx.translate(vScreen.x, vScreen.y);

        ctx.beginPath();
        ctx.arc(0, 0, 12, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(250, 204, 21, 0.24)';
        ctx.strokeStyle = '#FACC15';
        ctx.lineWidth = 1.8;
        ctx.fill();
        ctx.stroke();

        ctx.save();
        ctx.rotate(-storeVehicleYaw);
        ctx.fillStyle = '#FACC15';
        ctx.strokeStyle = '#09090B';
        ctx.lineWidth = 1.5;
        ctx.fillRect(-4.5, -7.5, 9, 15);
        ctx.strokeRect(-4.5, -7.5, 9, 15);
        ctx.fillStyle = '#09090B';
        ctx.fillRect(-3, -5.5, 6, 3);
        ctx.restore();

        ctx.fillStyle = '#141923';
        ctx.beginPath();
        ctx.roundRect(-24, 14, 48, 13, 4);
        ctx.fill();
        ctx.strokeStyle = 'rgba(250, 204, 21, 0.7)';
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.fillStyle = '#FDE047';
        ctx.font = '700 8px "Plus Jakarta Sans", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('VEHICLE', 0, 20.5);
        ctx.restore();
      }

      const pScreen = toScreen(playerX, playerZ);
      ctx.save();
      ctx.translate(pScreen.x, pScreen.y);

      ctx.beginPath();
      ctx.arc(0, 0, 14, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(66, 133, 244, 0.24)';
      ctx.fill();

      ctx.beginPath();
      ctx.arc(0, 0, 8.5, 0, Math.PI * 2);
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();

      ctx.beginPath();
      ctx.arc(0, 0, 6, 0, Math.PI * 2);
      ctx.fillStyle = isPlayerOnFoot ? '#34D399' : '#4285F4';
      ctx.fill();

      if (!isPlayerOnFoot) {
        ctx.rotate(-storeHeadingYaw);
        ctx.beginPath();
        ctx.moveTo(0, -13);
        ctx.lineTo(4.5, -6);
        ctx.lineTo(-4.5, -6);
        ctx.closePath();
        ctx.fillStyle = '#93C5FD';
        ctx.fill();
      }
      ctx.restore();

      ctx.restore();
      animFrame = requestAnimationFrame(renderFrame);
    };

    animFrame = requestAnimationFrame(renderFrame);
    return () => cancelAnimationFrame(animFrame);
  }, [
    isOpen,
    viewportSize,
    camera,
    showTraffic,
    trafficSegments,
    activeRoute,
    playerX,
    playerZ,
    vehicleX,
    vehicleZ,
    storeVehicleYaw,
    showSeparateVehicleMarker,
    isPlayerOnFoot,
    storeHeadingYaw,
  ]);

  if (!isOpen) return null;

  const adjustZoom = (factor: number, anchorScreenX?: number, anchorScreenY?: number) => {
    setCamera((prev) => {
      const nextZoom = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, prev.zoom * factor));
      if (anchorScreenX === undefined || anchorScreenY === undefined) {
        return { ...prev, zoom: nextZoom };
      }
      const dx = anchorScreenX - viewportSize.width * 0.5;
      const dy = anchorScreenY - viewportSize.height * 0.5;
      const worldAtAnchorX = prev.centerX - dx / (prev.zoom * X_ASPECT_BOOST);
      const worldAtAnchorZ = prev.centerZ - dy / prev.zoom;
      return {
        zoom: nextZoom,
        centerX: worldAtAnchorX + dx / (nextZoom * X_ASPECT_BOOST),
        centerZ: worldAtAnchorZ + dy / nextZoom,
      };
    });
  };

  const handleRecenter = () => {
    setCamera({
      centerX: playerX + 12,
      centerZ: Math.max(200, Math.min(11450, playerZ + 220)),
      zoom: 0.36,
    });
  };

  const handleZoomToPlayer = () => {
    setCamera({
      centerX: playerX,
      centerZ: Math.max(40, Math.min(11450, playerZ)),
      zoom: 1.15,
    });
  };

  const handleResetOverview = () => {
    setCamera({
      centerX: 60,
      centerZ: 5200,
      zoom: 0.14,
    });
  };

  const focusPin = (pin: LagosMapPin) => {
    setSelectedPinId(pin.id);
    setActiveTab('explore');
    setCamera((prev) => ({
      centerX: (playerX + pin.x) * 0.5,
      centerZ: pin.z,
      zoom: Math.max(prev.zoom, 0.35),
    }));
  };

  const handleFilterClick = (optId: UiFilterKey) => {
    if (optId === 'SAFEHOUSE' && safehousePin) {
      setActiveFilter('ALL');
      focusPin(safehousePin);
      return;
    }
    setActiveFilter((prev) => (prev === optId ? 'ALL' : optId));
  };

  const handleSetGpsRoute = (pinToRoute?: LagosMapPin | null) => {
    const target = pinToRoute || selectedPin;
    if (!target) {
      setActiveTab('stops');
      return;
    }
    setActiveGpsTarget({
      id: target.id,
      uid: target.uid,
      name: target.name,
      district: target.district,
      category: target.category,
      x: target.x,
      z: target.z,
      estimatedFare: target.fareNaira,
    });
    onNavigateTo(target);
    onClose();
  };

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const factor = e.deltaY < 0 ? 1.18 : 0.85;
    adjustZoom(factor, e.clientX - rect.left, e.clientY - rect.top);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    activePointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (activePointersRef.current.size === 2) {
      const pts = Array.from(activePointersRef.current.values());
      const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      pinchStartRef.current = { dist, zoom: camera.zoom };
      dragStartRef.current = null;
      return;
    }

    dragStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      centerX: camera.centerX,
      centerZ: camera.centerZ,
      moved: false,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!activePointersRef.current.has(e.pointerId)) return;
    activePointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (activePointersRef.current.size === 2 && pinchStartRef.current) {
      const pts = Array.from(activePointersRef.current.values());
      const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      if (pinchStartRef.current.dist > 10) {
        const nextZoom = Math.max(
          MIN_ZOOM,
          Math.min(MAX_ZOOM, pinchStartRef.current.zoom * (dist / pinchStartRef.current.dist))
        );
        setCamera((prev) => ({ ...prev, zoom: nextZoom }));
      }
      return;
    }

    const start = dragStartRef.current;
    if (!start) return;
    const dx = e.clientX - start.x;
    const dy = e.clientY - start.y;
    if (Math.hypot(dx, dy) > 4) {
      start.moved = true;
    }
    setCamera((prev) => ({
      ...prev,
      centerX: Math.max(-240, Math.min(340, start.centerX + dx / (prev.zoom * X_ASPECT_BOOST))),
      centerZ: Math.max(-180, Math.min(11750, start.centerZ + dy / prev.zoom)),
    }));
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    try {
      if (e.currentTarget.hasPointerCapture?.(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      // ignore pointer capture cleanup errors
    }
    activePointersRef.current.delete(e.pointerId);
    if (activePointersRef.current.size < 2) {
      pinchStartRef.current = null;
    }
    if (activePointersRef.current.size === 0) {
      dragStartRef.current = null;
    }
  };

  const selectedRouteDist = useMemo(() => {
    if (!selectedPin) return 0;
    try {
      const res = computeLagosRoutePath(playerX, playerZ, selectedPin.x, selectedPin.z);
      return Number.isFinite(res?.routeDistanceMeters) ? res.routeDistanceMeters : 0;
    } catch {
      return Math.round(Math.hypot(playerX - selectedPin.x, playerZ - selectedPin.z));
    }
  }, [selectedPin, playerX, playerZ]);
  const selectedEtaMin = Math.max(1, Math.round(selectedRouteDist / 450));
  const selectedVisual = selectedPin ? getPinVisualStyle(selectedPin) : null;
  const isSelectedAlreadyActive = Boolean(selectedPin && activeGpsTarget?.id === selectedPin.id);
  const currentDistrictName = getDistrictTitleForZ(playerZ, playerX);
  const tempCelsius = isNightTrip ? 26 : 31;
  const isSheetExpanded = Boolean(selectedPin) || activeTab !== 'explore';

  return (
    <div className="fixed inset-0 z-[90] bg-[#101F36] text-slate-100 overflow-hidden select-none font-sans">
      <div
        ref={viewportRef}
        onWheel={handleWheel}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        className="absolute inset-0 overflow-hidden bg-[#101F36] cursor-grab active:cursor-grabbing touch-none"
      >
        <canvas ref={canvasRef} className="absolute inset-0 w-full h-full block" />

        <div className="absolute inset-0 pointer-events-none z-10">
          {visiblePinsWithLayout.map(({ pin, sx, sy, isSelected, isLockedGps, showLabel, labelDir }) => {
            const visual = getPinVisualStyle(pin);
            const PinIcon = visual.Icon;
            const sizeClass = isSelected || isLockedGps ? 'w-9 h-9' : 'w-7 h-7';
            const iconSizeClass = isSelected || isLockedGps ? 'w-4 h-4' : 'w-3.5 h-3.5';
            const labelPosClass =
              labelDir === 'left'
                ? 'right-full mr-1.5 top-1/2 -translate-y-1/2 text-right'
                : labelDir === 'top'
                  ? 'bottom-full mb-1.5 left-1/2 -translate-x-1/2 text-center'
                  : labelDir === 'bottom'
                    ? 'top-full mt-1.5 left-1/2 -translate-x-1/2 text-center'
                    : 'left-full ml-1.5 top-1/2 -translate-y-1/2 text-left';

            return (
              <div
                key={pin.id}
                style={{ left: `${sx}px`, top: `${sy}px` }}
                className={`absolute -translate-x-1/2 -translate-y-1/2 pointer-events-auto ${
                  isSelected ? 'z-30' : isLockedGps ? 'z-25' : 'z-10'
                }`}
              >
                <button
                  type="button"
                  onPointerDown={(e) => e.stopPropagation()}
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedPinId(pin.id);
                    setActiveTab('explore');
                  }}
                  aria-label={pin.name}
                  className="group relative flex items-center cursor-pointer focus:outline-none"
                >
                  <span
                    className={`${sizeClass} rounded-full flex items-center justify-center border-2 shadow-lg transition-transform group-hover:scale-110 ${
                      visual.bgClass
                    } ${visual.borderClass} ${
                      isSelected
                        ? 'ring-4 ring-[#7AD3E0]/70 scale-110'
                        : isLockedGps
                          ? 'ring-4 ring-sky-400/70'
                          : ''
                    }`}
                  >
                    <PinIcon className={iconSizeClass} />
                  </span>

                  {showLabel && (
                    <span
                      style={{
                        textShadow: '0 1px 3px rgba(7,12,22,0.95), 0 0 6px rgba(7,12,22,0.9)',
                      }}
                      className={`absolute ${labelPosClass} px-1.5 py-0.5 rounded text-[11.5px] font-semibold whitespace-nowrap pointer-events-none transition-colors ${
                        isSelected
                          ? 'bg-[#0E4A52]/95 text-[#8CE6EC] border border-[#5BBCD0]/50 shadow-md'
                          : isLockedGps
                            ? 'bg-sky-950/90 text-sky-200 border border-sky-400/50 shadow-md'
                            : visual.labelTextClass
                      }`}
                    >
                      {pin.shortLabel}
                    </span>
                  )}
                </button>
              </div>
            );
          })}
        </div>
      </div>

      <div
        onPointerDown={(e) => e.stopPropagation()}
        className="absolute top-3 inset-x-3 sm:left-4 sm:right-auto sm:w-[440px] z-30 flex flex-col gap-2 pointer-events-none"
      >
        <div className="pointer-events-auto bg-[#222731]/95 backdrop-blur-md border border-white/10 rounded-full px-2 py-1 shadow-xl flex items-center gap-1.5">
          <button
            type="button"
            onClick={onClose}
            aria-label="Back to Lagos"
            className="w-10 h-10 rounded-full flex items-center justify-center text-slate-200 hover:bg-white/10 transition-colors cursor-pointer shrink-0"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>

          <div className="relative flex-1 min-w-0 flex items-center">
            <Search className="w-4 h-4 text-slate-400 shrink-0 mr-2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                if (e.target.value.trim()) {
                  setActiveTab('stops');
                }
              }}
              placeholder="Search Lagos stops, Eko Hotel, Fuel..."
              className="w-full bg-transparent text-sm text-white placeholder:text-slate-400 outline-none py-2 pr-6"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="w-8 h-8 rounded-full flex items-center justify-center text-slate-400 hover:text-white hover:bg-white/10 cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <span className="px-2.5 text-xs font-semibold text-emerald-300 tabular-nums whitespace-nowrap shrink-0">
            ₦{(walletNaira || 0).toLocaleString()}
          </span>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close Map"
            className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 text-slate-100 flex items-center justify-center transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="pointer-events-auto flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
          {FILTER_OPTIONS.map(({ id, label, Icon }) => {
            const isActive = activeFilter === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => handleFilterClick(id)}
                className={`min-h-[38px] px-3.5 py-1.5 rounded-full text-xs font-medium border whitespace-nowrap shrink-0 flex items-center gap-1.5 shadow-md transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-[#0E4A52] border-[#5BBCD0]/60 text-[#8CE6EC]'
                    : 'bg-[#222731]/95 border-white/10 text-slate-200 hover:bg-[#2C3341]'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span>{label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div
        onPointerDown={(e) => e.stopPropagation()}
        className="absolute right-3 top-[120px] sm:top-4 z-20 flex flex-col gap-2"
      >
        <button
          type="button"
          onClick={() => setShowTraffic((v) => !v)}
          aria-label="Toggle live traffic overlay"
          title="Toggle live traffic overlay"
          className={`w-11 h-11 rounded-full border shadow-lg flex items-center justify-center transition-colors cursor-pointer ${
            showTraffic
              ? 'bg-[#0E4A52] border-[#5BBCD0]/60 text-[#8CE6EC]'
              : 'bg-[#222731]/95 border-white/10 text-slate-200 hover:bg-[#2C3341]'
          }`}
        >
          <Layers className="w-5 h-5" />
        </button>

        <button
          type="button"
          onClick={handleResetOverview}
          aria-label="Overview Lagos Lagoon"
          title="Overview Lagos Lagoon"
          className="w-11 h-11 rounded-full bg-[#222731]/95 hover:bg-[#2C3341] border border-white/10 text-slate-200 flex items-center justify-center shadow-lg cursor-pointer"
        >
          <Compass className="w-5 h-5" />
        </button>

        <button
          type="button"
          onClick={() => adjustZoom(1.35)}
          aria-label="Zoom In"
          title="Zoom In"
          className="w-11 h-11 rounded-full bg-[#222731]/95 hover:bg-[#2C3341] border border-white/10 text-slate-200 flex items-center justify-center shadow-lg cursor-pointer"
        >
          <Plus className="w-5 h-5" />
        </button>

        <button
          type="button"
          onClick={() => adjustZoom(0.74)}
          aria-label="Zoom Out"
          title="Zoom Out"
          className="w-11 h-11 rounded-full bg-[#222731]/95 hover:bg-[#2C3341] border border-white/10 text-slate-200 flex items-center justify-center shadow-lg cursor-pointer"
        >
          <Minus className="w-5 h-5" />
        </button>
      </div>

      <div
        onPointerDown={(e) => e.stopPropagation()}
        className={`absolute right-3 z-20 flex flex-col items-center gap-2.5 transition-all ${
          isSheetExpanded ? 'bottom-[245px] sm:bottom-[230px]' : 'bottom-[138px] sm:bottom-[142px]'
        }`}
      >
        {showSeparateVehicleMarker && (
          <button
            type="button"
            onClick={() =>
              setCamera({
                centerX: vehicleX + 12,
                centerZ: Math.max(-50, Math.min(11540, vehicleZ + 120)),
                zoom: 0.42,
              })
            }
            aria-label="Locate parked vehicle"
            title="Locate parked vehicle"
            className="w-11 h-11 rounded-full bg-[#222731]/95 hover:bg-[#2C3341] border border-amber-400/40 text-amber-300 flex items-center justify-center shadow-xl cursor-pointer"
          >
            <Car className="w-5 h-5" />
          </button>
        )}

        <button
          type="button"
          onClick={handleZoomToPlayer}
          aria-label="Zoom to your exact marker"
          title="Zoom to your exact marker"
          className="px-2.5 h-12 rounded-full bg-emerald-500/90 hover:bg-emerald-400 text-slate-950 font-black text-[11px] flex items-center justify-center shadow-xl cursor-pointer active:scale-95"
        >
          📍 Me
        </button>

        <button
          type="button"
          onClick={handleRecenter}
          aria-label="Recenter on your GPS location"
          title="Recenter on your GPS location"
          className="w-12 h-12 rounded-full bg-[#222731]/95 hover:bg-[#2C3341] border border-white/15 flex items-center justify-center shadow-xl cursor-pointer active:scale-95"
        >
          <Crosshair className="w-5 h-5 text-[#60A5FA]" />
        </button>

        <button
          type="button"
          onClick={() => handleSetGpsRoute(selectedPin)}
          aria-label={selectedPin ? `Route to ${selectedPin.shortLabel}` : 'Browse Lagos stops to route'}
          title={selectedPin ? `Route to ${selectedPin.shortLabel}` : 'Browse Lagos stops to route'}
          className="w-13 h-13 rounded-2xl bg-[#7AD3E0] hover:bg-[#93DFEA] text-[#07262E] flex items-center justify-center shadow-xl cursor-pointer active:scale-95 transition-colors"
        >
          <CornerUpRight className="w-6 h-6" />
        </button>
      </div>

      <div
        onPointerDown={(e) => e.stopPropagation()}
        className="absolute bottom-0 inset-x-0 sm:inset-x-auto sm:left-1/2 sm:-translate-x-1/2 sm:w-full sm:max-w-xl z-30 bg-[#1B1F27]/96 backdrop-blur-md border-t sm:border-x border-white/10 rounded-t-3xl shadow-2xl flex flex-col overflow-hidden"
      >
        <div className="flex justify-center pt-2.5 pb-1">
          <div className="w-9 h-1 rounded-full bg-white/20" />
        </div>

        {selectedPin && selectedVisual ? (
          <div className="px-4 pb-3 pt-1 flex flex-col gap-3">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3 min-w-0">
                <div
                  className={`w-11 h-11 rounded-full flex items-center justify-center border-2 shrink-0 ${selectedVisual.bgClass} ${selectedVisual.borderClass}`}
                >
                  <selectedVisual.Icon className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs text-slate-400 truncate">
                    {CATEGORY_LABEL_META[selectedPin.category] || 'Lagos Stop'} · {selectedPin.district || 'Lagos'}
                  </div>
                  <h3 className="text-base sm:text-lg font-bold text-white leading-snug mt-0.5">
                    {selectedPin.name}
                  </h3>
                  <p className="text-xs text-slate-300/90 mt-0.5 line-clamp-2">
                    {selectedPin.description}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSelectedPinId(null)}
                aria-label="Close destination details"
                className="w-9 h-9 rounded-full bg-white/5 hover:bg-white/10 text-slate-300 flex items-center justify-center shrink-0 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2.5 pt-2 border-t border-white/10">
              <div className="flex items-center gap-3 text-xs tabular-nums">
                <span className="font-semibold text-[#8CE6EC]">
                  {formatDistanceLabel(selectedRouteDist)} · ~{selectedEtaMin} min
                </span>
                {selectedPin.fareNaira ? (
                  <span className="text-amber-300 font-semibold">
                    Est. ₦{selectedPin.fareNaira.toLocaleString()}
                  </span>
                ) : selectedPin.fuelPricePerLiter ? (
                  <span className="text-orange-300 font-semibold">
                    ₦{selectedPin.fuelPricePerLiter.toLocaleString()}/L
                  </span>
                ) : null}
              </div>

              <div className="flex items-center gap-2 w-full sm:w-auto">
                {isSelectedAlreadyActive && (
                  <button
                    type="button"
                    onClick={() => {
                      clearActiveGpsTarget();
                      setSelectedPinId(null);
                    }}
                    className="min-h-[44px] px-4 py-2 rounded-full bg-white/10 hover:bg-white/15 text-slate-200 text-xs font-semibold whitespace-nowrap cursor-pointer"
                  >
                    Clear Route
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => handleSetGpsRoute(selectedPin)}
                  className="flex-1 sm:flex-initial min-h-[44px] px-5 py-2 rounded-full bg-[#7AD3E0] hover:bg-[#93DFEA] text-[#07262E] text-sm font-bold flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer active:scale-95 transition-transform"
                >
                  <Navigation className="w-4 h-4" />
                  <span>{isSelectedAlreadyActive ? 'Resume Route' : 'Start Route'}</span>
                </button>
              </div>
            </div>
          </div>
        ) : activeTab === 'stops' ? (
          <div className="px-4 pb-2 pt-1 flex flex-col max-h-[46vh]">
            <div className="flex items-center justify-between pb-2 border-b border-white/10">
              <span className="text-sm font-semibold text-white">
                Lagos Stops & Landmarks ({listPins.length})
              </span>
              <button
                type="button"
                onClick={() => setActiveTab('explore')}
                className="w-8 h-8 rounded-full hover:bg-white/10 text-slate-400 hover:text-white flex items-center justify-center cursor-pointer"
                aria-label="Collapse stops list"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="overflow-y-auto divide-y divide-white/5 mt-1">
              {listPins.length === 0 ? (
                <div className="py-6 text-xs text-slate-400 text-center">
                  No matching stops or landmarks found.
                </div>
              ) : (
                listPins.map(({ pin, distMeters }) => {
                  const visual = getPinVisualStyle(pin);
                  const RowIcon = visual.Icon;
                  return (
                    <button
                      key={pin.id}
                      type="button"
                      onClick={() => focusPin(pin)}
                      className="w-full py-2.5 px-1 text-left flex items-center justify-between gap-3 hover:bg-white/5 rounded-xl transition-colors cursor-pointer"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span
                          className={`w-8 h-8 rounded-full flex items-center justify-center border shrink-0 ${visual.bgClass} ${visual.borderClass}`}
                        >
                          <RowIcon className="w-4 h-4" />
                        </span>
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-white truncate">{pin.name}</div>
                          <div className="text-[11px] text-slate-400 truncate">
                            {pin.district}
                            {pin.fareNaira ? ` · ₦${pin.fareNaira.toLocaleString()}` : ''}
                            {pin.fuelPricePerLiter ? ` · ₦${pin.fuelPricePerLiter.toLocaleString()}/L` : ''}
                          </div>
                        </div>
                      </div>
                      <span className="text-xs font-semibold text-[#8CE6EC] tabular-nums shrink-0">
                        {formatDistanceLabel(distMeters)}
                      </span>
                    </button>
                  );
                })
              )}
            </div>
          </div>
        ) : activeTab === 'saved' ? (
          <div className="px-4 pb-2 pt-1 flex flex-col max-h-[40vh]">
            <div className="flex items-center justify-between pb-2 border-b border-white/10">
              <span className="text-sm font-semibold text-white">
                Saved Places & Active Route
              </span>
              <button
                type="button"
                onClick={() => setActiveTab('explore')}
                className="w-8 h-8 rounded-full hover:bg-white/10 text-slate-400 hover:text-white flex items-center justify-center cursor-pointer"
                aria-label="Collapse saved places"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="overflow-y-auto divide-y divide-white/5 mt-1">
              {savedPins.map((pin) => {
                const visual = getPinVisualStyle(pin);
                const SavedIcon = visual.Icon;
                const distMeters = computeLagosRoutePath(playerX, playerZ, pin.x, pin.z).routeDistanceMeters;
                return (
                  <button
                    key={pin.id}
                    type="button"
                    onClick={() => focusPin(pin)}
                    className="w-full py-2.5 px-1 text-left flex items-center justify-between gap-3 hover:bg-white/5 rounded-xl transition-colors cursor-pointer"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className={`w-8 h-8 rounded-full flex items-center justify-center border shrink-0 ${visual.bgClass} ${visual.borderClass}`}
                      >
                        <SavedIcon className="w-4 h-4" />
                      </span>
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-white truncate">{pin.name}</div>
                        <div className="text-[11px] text-slate-400 truncate">
                          {activeGpsTarget?.id === pin.id ? 'Active GPS Destination · ' : ''}
                          {pin.district}
                        </div>
                      </div>
                    </div>
                    <span className="text-xs font-semibold text-[#8CE6EC] tabular-nums shrink-0">
                      {formatDistanceLabel(distMeters)}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="px-4 pb-2 pt-1 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <h2 className="text-base sm:text-lg font-bold text-white leading-tight truncate">
                Local vibe
              </h2>
              <p className="text-xs text-slate-400 truncate">
                {activeGpsTarget
                  ? `GPS: ${activeGpsTarget.name}`
                  : `${currentDistrictName} · ${showTraffic ? 'Live traffic on' : 'Traffic hidden'}`}
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {activeGpsTarget && (
                <button
                  type="button"
                  onClick={() => clearActiveGpsTarget()}
                  className="px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/15 text-xs font-semibold text-slate-200 whitespace-nowrap cursor-pointer"
                >
                  Clear GPS
                </button>
              )}
              <div className="px-3 py-1.5 rounded-full bg-[#262C36] border border-white/10 flex items-center gap-1.5 text-xs font-semibold text-white tabular-nums whitespace-nowrap">
                {isNightTrip ? (
                  <Moon className="w-3.5 h-3.5 text-sky-300" />
                ) : (
                  <Sun className="w-3.5 h-3.5 text-amber-400" />
                )}
                <span>{tempCelsius}°</span>
              </div>
            </div>
          </div>
        )}

        <div className="grid grid-cols-3 border-t border-white/5 px-2 py-1.5 bg-[#161A22]">
          <button
            type="button"
            onClick={() => {
              setSelectedPinId(null);
              setActiveTab('explore');
            }}
            className="min-h-[48px] flex flex-col items-center justify-center gap-0.5 cursor-pointer whitespace-nowrap"
          >
            <span
              className={`px-4 py-1 rounded-full transition-colors ${
                activeTab === 'explore' && !selectedPin ? 'bg-[#0E4A52] text-[#8CE6EC]' : 'text-slate-400'
              }`}
            >
              <MapPin className="w-4 h-4" />
            </span>
            <span
              className={`text-[11px] font-semibold ${
                activeTab === 'explore' && !selectedPin ? 'text-[#8CE6EC]' : 'text-slate-400'
              }`}
            >
              Explore
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              setSelectedPinId(null);
              setActiveTab((prev) => (prev === 'saved' ? 'explore' : 'saved'));
            }}
            className="min-h-[48px] flex flex-col items-center justify-center gap-0.5 cursor-pointer whitespace-nowrap"
          >
            <span
              className={`px-4 py-1 rounded-full transition-colors ${
                activeTab === 'saved' ? 'bg-[#0E4A52] text-[#8CE6EC]' : 'text-slate-400'
              }`}
            >
              <Bookmark className="w-4 h-4" />
            </span>
            <span
              className={`text-[11px] font-semibold ${
                activeTab === 'saved' ? 'text-[#8CE6EC]' : 'text-slate-400'
              }`}
            >
              Saved
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              setSelectedPinId(null);
              setActiveTab((prev) => (prev === 'stops' ? 'explore' : 'stops'));
            }}
            className="min-h-[48px] flex flex-col items-center justify-center gap-0.5 cursor-pointer whitespace-nowrap"
          >
            <span
              className={`px-4 py-1 rounded-full transition-colors ${
                activeTab === 'stops' ? 'bg-[#0E4A52] text-[#8CE6EC]' : 'text-slate-400'
              }`}
            >
              <List className="w-4 h-4" />
            </span>
            <span
              className={`text-[11px] font-semibold ${
                activeTab === 'stops' ? 'text-[#8CE6EC]' : 'text-slate-400'
              }`}
            >
              Stops ({listPins.length})
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};