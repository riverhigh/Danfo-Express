import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Car,
  Crosshair,
  List,
  MapPin,
  Minus,
  Navigation,
  Plus,
  Search,
  TrafficCone,
  X,
} from 'lucide-react';
import { DarkwebCustomerOrder, GasStationBay, JunctionStop, SupplierDropPin, SupplierErrandState } from '../types/game';
import { useDanfoStore } from '../game/store/useDanfoStore';
import {
  buildLagosMapPins,
  buildLiveTrafficSegments,
  computeLagosRoutePath,
  LAGOS_ROAD_POLYLINES,
  LagosMapPin,
  MapFilterCategory,
  MapPinCategory,
  SMALL_STREET_DISTRICTS,
} from '../game/worldMapData';
import { IKOYI_LINK_APEX } from '../game/three/IkoyiLinkBridge';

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
}

const FILTER_OPTIONS: Array<{ id: MapFilterCategory; label: string; icon: string }> = [
  { id: 'ALL', label: 'All', icon: '🗺️' },
  { id: 'PARK', label: 'Parks', icon: '🚍' },
  { id: 'BUS_STOP', label: 'Bus Stops', icon: '🚏' },
  { id: 'GARAGE', label: 'Garages', icon: '🅿️' },
  { id: 'DEALERSHIP', label: 'Dealerships', icon: '🏪' },
  { id: 'HOTEL', label: 'Hotels & Short-Let', icon: '🏨' },
  { id: 'PORT', label: 'Apapa Port', icon: '⚓' },
  { id: 'NPC', label: 'Map Contacts', icon: '🧑🏾‍🤝‍🧑🏾' },
  { id: 'SHOP', label: 'Bokuaa, Yokoya & Shops', icon: '🍲' },
  { id: 'FUEL', label: 'Fuel', icon: '⛽' },
  { id: 'MECHANIC', label: 'Mechanic', icon: '🔧' },
  { id: 'SAFEHOUSE', label: 'Safehouse', icon: '🏠' },
];

const CATEGORY_BADGE_META: Record<
  MapPinCategory,
  { label: string; pinBg: string; pinBorder: string; badgeClass: string }
> = {
  PARK: {
    label: 'Motor Park',
    pinBg: 'bg-amber-400 text-stone-950',
    pinBorder: 'border-amber-200',
    badgeClass: 'bg-amber-400/20 text-amber-300 border-amber-400/40',
  },
  BUS_STOP: {
    label: 'Bus Stop',
    pinBg: 'bg-sky-400 text-stone-950',
    pinBorder: 'border-sky-200',
    badgeClass: 'bg-sky-400/20 text-sky-300 border-sky-400/40',
  },
  GARAGE: {
    label: 'Private Drive-In Garage',
    pinBg: 'bg-indigo-400 text-stone-950',
    pinBorder: 'border-indigo-200',
    badgeClass: 'bg-indigo-400/20 text-indigo-300 border-indigo-400/40',
  },
  DEALERSHIP: {
    label: 'Auto Dealership',
    pinBg: 'bg-rose-400 text-stone-950',
    pinBorder: 'border-rose-200',
    badgeClass: 'bg-rose-400/20 text-rose-300 border-rose-400/40',
  },
  NPC: {
    label: 'Named Lagos Contact',
    pinBg: 'bg-teal-400 text-stone-950',
    pinBorder: 'border-teal-200',
    badgeClass: 'bg-teal-400/20 text-teal-300 border-teal-400/40',
  },
  FUEL: {
    label: 'Petrol Station',
    pinBg: 'bg-orange-400 text-stone-950',
    pinBorder: 'border-orange-200',
    badgeClass: 'bg-orange-400/20 text-orange-300 border-orange-400/40',
  },
  MECHANIC: {
    label: 'Mechanic',
    pinBg: 'bg-violet-400 text-stone-950',
    pinBorder: 'border-violet-200',
    badgeClass: 'bg-violet-400/20 text-violet-300 border-violet-400/40',
  },
  SHOP: {
    label: 'Bokuaa, Yokoya & Shops',
    pinBg: 'bg-yellow-400 text-blue-950',
    pinBorder: 'border-blue-500',
    badgeClass: 'bg-yellow-400/20 text-yellow-300 border-blue-400/60',
  },
  SAFEHOUSE: {
    label: 'Safehouse',
    pinBg: 'bg-emerald-400 text-stone-950',
    pinBorder: 'border-emerald-200',
    badgeClass: 'bg-emerald-400/20 text-emerald-300 border-emerald-400/40',
  },
  PORT: {
    label: 'Apapa Customs Port',
    pinBg: 'bg-cyan-400 text-stone-950',
    pinBorder: 'border-cyan-200',
    badgeClass: 'bg-cyan-400/20 text-cyan-300 border-cyan-400/40',
  },
  HOTEL: {
    label: 'Hotel & Short-Let',
    pinBg: 'bg-pink-400 text-stone-950',
    pinBorder: 'border-pink-200',
    badgeClass: 'bg-pink-400/20 text-pink-300 border-pink-400/40',
  },
  LANDMARK: {
    label: 'Landmark',
    pinBg: 'bg-slate-300 text-stone-950',
    pinBorder: 'border-slate-100',
    badgeClass: 'bg-slate-400/20 text-slate-200 border-slate-400/40',
  },
  HOME: {
    label: 'Player Home',
    pinBg: 'bg-emerald-400 text-stone-950',
    pinBorder: 'border-emerald-200',
    badgeClass: 'bg-emerald-400/20 text-emerald-300 border-emerald-400/40',
  },
  MISSION: {
    label: 'Mission Target',
    pinBg: 'bg-amber-400 text-stone-950',
    pinBorder: 'border-amber-200',
    badgeClass: 'bg-amber-400/20 text-amber-300 border-amber-400/40',
  },
  WAYBILL: {
    label: 'Waybill Route',
    pinBg: 'bg-cyan-400 text-stone-950',
    pinBorder: 'border-cyan-200',
    badgeClass: 'bg-cyan-400/20 text-cyan-300 border-cyan-400/40',
  },
  NPC_TASK: {
    label: 'VIP Dispatch',
    pinBg: 'bg-teal-400 text-stone-950',
    pinBorder: 'border-teal-200',
    badgeClass: 'bg-teal-400/20 text-teal-300 border-teal-400/40',
  },
};

// Lateral scale multiplier makes cross-streets, Airport Spur (-146m), Lagoon & 3rd Mainland Bridge (+164m)
// cleanly legible alongside the 6,000m North-South corridor while preserving exact (x, z) coordinates.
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
  const [activeFilter, setActiveFilter] = useState<MapFilterCategory>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [showListDrawer, setShowListDrawer] = useState(false);
  const [showTraffic, setShowTraffic] = useState(true);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const [viewportSize, setViewportSize] = useState({ width: 800, height: 600 });

  // Camera state: (centerX, centerZ) in world meters, zoom = pixels per world-Z meter
  const [camera, setCamera] = useState<{ centerX: number; centerZ: number; zoom: number }>({
    centerX: 10,
    centerZ: 1200,
    zoom: 0.28,
  });

  // Track pointer gestures for pan & pinch-zoom
  const activePointersRef = useRef<Map<number, { x: number; y: number }>>(new Map());
  const pinchStartRef = useRef<{ dist: number; zoom: number } | null>(null);
  const dragStartRef = useRef<{ x: number; y: number; centerX: number; centerZ: number; moved: boolean } | null>(null);

  const allPins = useMemo(() => {
    const basePins = buildLagosMapPins({
      junctions,
      gasStations,
      homeTierIndex,
      ownedGarageIds,
      garageStoredVehicles,
    });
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
    return [...extraPins, ...basePins];
  }, [junctions, gasStations, homeTierIndex, ownedGarageIds, garageStoredVehicles, supplierErrand, activeSupplierDrop, darkwebOrders]);

  const trafficSegments = useMemo(
    () => buildLiveTrafficSegments(isNightTrip, worldMinutes),
    [isNightTrip, worldMinutes]
  );

  const selectedPin = useMemo(
    () => allPins.find((p) => p.id === selectedPinId) || null,
    [allPins, selectedPinId]
  );

  // Sync camera to player when map opens, and reset active pointers when closing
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
    setCamera({
      centerX: playerX + 12,
      centerZ: Math.max(250, Math.min(11450, playerZ + 380)),
      zoom: 0.28,
    });
  }, [isOpen]); // eslint-disable-line react-hooks/exhaustive-deps

  // Measure viewport container dynamically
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
      if (activeFilter !== 'ALL' && pin.category !== activeFilter) return false;
      if (q) {
        const hay = `${pin.name} ${pin.shortLabel} ${pin.district} ${pin.description}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [allPins, activeFilter, searchQuery]);

  // Compute route polyline for currently previewed pin (or active locked GPS route)
  const previewTarget = useMemo(() => {
    if (selectedPin) return { x: selectedPin.x, z: selectedPin.z, id: selectedPin.id };
    if (activeGpsTarget) return { x: activeGpsTarget.x, z: activeGpsTarget.z, id: activeGpsTarget.id };
    return null;
  }, [selectedPin, activeGpsTarget]);

  const activeRoute = useMemo(() => {
    if (!previewTarget) return null;
    return computeLagosRoutePath(playerX, playerZ, previewTarget.x, previewTarget.z);
  }, [previewTarget, playerX, playerZ]);

  // Precompute distances for search list sorted by proximity / corridor order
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

  // Smart screen-space decluttering for pin pills
  const visiblePinsWithLayout = useMemo(() => {
    const { width, height } = viewportSize;
    const occupiedLabelBoxes: Array<{ left: number; top: number; right: number; bottom: number }> = [];

    const sorted = [...filteredPins].sort((a, b) => {
      const aBoost =
        a.id === selectedPinId ? 1000 : activeGpsTarget?.id === a.id ? 900 : 0;
      const bBoost =
        b.id === selectedPinId ? 1000 : activeGpsTarget?.id === b.id ? 900 : 0;
      return b.priority + bBoost - (a.priority + aBoost);
    });

    return sorted
      .map((pin) => {
        const { sx, sy } = worldToScreen(pin.x, pin.z);
        const onScreen = sx >= -60 && sx <= width + 60 && sy >= -60 && sy <= height + 60;
        if (!onScreen) return null;

        const isSelected = pin.id === selectedPinId;
        const isLockedGps = activeGpsTarget?.id === pin.id;
        const isFilteredMode = activeFilter !== 'ALL' || searchQuery.trim().length > 0;

        // Determine whether this pin should try to show a pill label at current zoom
        const minZoomForPin =
          pin.priority >= 88
            ? 0.08
            : pin.priority >= 78
              ? 0.14
              : pin.priority >= 60
                ? 0.24
                : 0.42;
        const wantsLabel = isSelected || isLockedGps || isFilteredMode || camera.zoom >= minZoomForPin;

        let showLabel = false;
        if (wantsLabel) {
          const approxW = Math.min(176, pin.shortLabel.length * 6.6 + 26);
          const approxH = 22;
          const box = {
            left: sx + 14,
            top: sy - approxH * 0.5,
            right: sx + 14 + approxW,
            bottom: sy + approxH * 0.5,
          };
          const overlaps = occupiedLabelBoxes.some(
            (b) =>
              !(
                box.right + 6 < b.left ||
                box.left - 6 > b.right ||
                box.bottom + 4 < b.top ||
                box.top - 4 > b.bottom
              )
          );
          if (!overlaps || isSelected || isLockedGps) {
            showLabel = true;
            occupiedLabelBoxes.push(box);
          }
        }

        // Hide very low-priority roadside icons when zoomed far out unless filtered
        if (
          !isSelected &&
          !isLockedGps &&
          !isFilteredMode &&
          pin.priority < 40 &&
          camera.zoom < 0.34
        ) {
          return null;
        }

        return {
          pin,
          sx,
          sy,
          isSelected,
          isLockedGps,
          showLabel,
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

  // Draw the dark-mode 2D Lagos map canvas (Lagoon, city blocks, roads, traffic, route, player arrow)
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

      // 1. Obsidian / Charcoal Map Background
      ctx.fillStyle = '#0E1117';
      ctx.fillRect(0, 0, w, h);

      // Subtle map coordinate grid
      const gridStepZ = camera.zoom < 0.2 ? 500 : camera.zoom < 0.5 ? 250 : 100;
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.055)';
      ctx.lineWidth = 1;
      const minVisZ = Math.floor((camera.centerZ - h / (2 * camera.zoom)) / gridStepZ) * gridStepZ;
      const maxVisZ = Math.ceil((camera.centerZ + h / (2 * camera.zoom)) / gridStepZ) * gridStepZ;
      for (let gz = minVisZ; gz <= maxVisZ; gz += gridStepZ) {
        const y = toScreen(0, gz).y;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }
      const gridStepX = 50;
      const minVisX = Math.floor((camera.centerX - w / (2 * camera.zoom * X_ASPECT_BOOST)) / gridStepX) * gridStepX;
      const maxVisX = Math.ceil((camera.centerX + w / (2 * camera.zoom * X_ASPECT_BOOST)) / gridStepX) * gridStepX;
      for (let gx = minVisX; gx <= maxVisX; gx += gridStepX) {
        const x = toScreen(gx, 0).x;
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      }

      // 2. Mainland & Island Dark-Slate Urban Landmass + City Blocks
      const mainlandBox = toBox(-280, -250, 32, 5440);
      ctx.fillStyle = '#141923';
      ctx.fillRect(mainlandBox.x, mainlandBox.y, mainlandBox.w, mainlandBox.h);
      // North of Lagoon (z < 1980 extends east too)
      const northEastBox = toBox(32, -250, 280, 1980);
      ctx.fillStyle = '#141923';
      ctx.fillRect(northEastBox.x, northEastBox.y, northEastBox.w, northEastBox.h);

      // Procedural Crisp Dark-Slate City Blocks on Mainland (visible at moderate/close zoom)
      const blockW = 28 * camera.zoom * X_ASPECT_BOOST;
      const blockH = 74 * camera.zoom;
      if (blockH > 6) {
        ctx.fillStyle = '#1A2230';
        ctx.strokeStyle = '#222C3D';
        ctx.lineWidth = 1;
        const startBZ = Math.max(-100, Math.floor((camera.centerZ - h / (2 * camera.zoom)) / 95) * 95);
        const endBZ = Math.min(5350, Math.ceil((camera.centerZ + h / (2 * camera.zoom)) / 95) * 95);
        for (let bz = startBZ; bz <= endBZ; bz += 95) {
          // West blocks (-X)
          [-52, -92, -132].forEach((bx, idx) => {
            if (Math.abs(bz - 1645) < 95 && bx < -35) return; // Airport runway clearing
            const p = toScreen(bx, bz);
            const bh = blockH * (idx % 2 === 0 ? 0.92 : 0.78);
            ctx.fillRect(p.x - blockW * 0.45, p.y - bh, blockW * 0.9, bh);
            ctx.strokeRect(p.x - blockW * 0.45, p.y - bh, blockW * 0.9, bh);
          });
          // East blocks (+X, only north of Lagoon z < 1920)
          if (bz < 1920) {
            [42, 80, 118].forEach((bx, idx) => {
              const p = toScreen(bx, bz);
              const bh = blockH * (idx % 2 === 0 ? 0.85 : 0.95);
              ctx.fillRect(p.x - blockW * 0.45, p.y - bh, blockW * 0.9, bh);
              ctx.strokeRect(p.x - blockW * 0.45, p.y - bh, blockW * 0.9, bh);
            });
          }
        }
      }

      // 3. Deep Blue Lagos Lagoon (#0B2545) + Atlantic Ocean + Makoko + Expanded Island Peninsula
      const lagBox = toBox(24, 1980, 520, 12000);
      ctx.fillStyle = '#0B2545';
      ctx.fillRect(lagBox.x, lagBox.y, lagBox.w, lagBox.h);

      // Southern Lagos Creek / Atlantic Harbour south of Mainland
      const southSeaBox = toBox(-320, 5440, 520, 12000);
      ctx.fillStyle = '#0B2545';
      ctx.fillRect(southSeaBox.x, southSeaBox.y, southSeaBox.w, southSeaBox.h);

      // Subtle shoreline border along Lagoon edge
      ctx.strokeStyle = '#1D4ED8';
      ctx.globalAlpha = 0.28;
      ctx.lineWidth = 2;
      ctx.beginPath();
      const sh1 = toScreen(24, -200);
      const sh2 = toScreen(24, 1980);
      const sh3 = toScreen(280, 1980);
      ctx.moveTo(sh2.x, sh2.y);
      ctx.lineTo(sh3.x, sh3.y);
      ctx.moveTo(sh2.x, sh2.y);
      const sh4 = toScreen(24, 5440);
      const sh5 = toScreen(-280, 5440);
      ctx.lineTo(sh4.x, sh4.y);
      ctx.lineTo(sh5.x, sh5.y);
      ctx.stroke();
      void sh1;
      ctx.globalAlpha = 1;

      // Water label "LAGOS LAGOON"
      const lagLabel = toScreen(148, 3600);
      if (lagLabel.x > 0 && lagLabel.x < w && lagLabel.y > 0 && lagLabel.y < h) {
        ctx.fillStyle = 'rgba(147, 197, 253, 0.22)';
        ctx.font = '800 13px "Plus Jakarta Sans", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('LAGOS LAGOON', lagLabel.x, lagLabel.y);
      }

      // Makoko Stilt Waterfront Village on Lagoon edge
      const mkBox = toBox(36, 3350, 68, 4500);
      ctx.fillStyle = 'rgba(180, 83, 9, 0.28)';
      ctx.strokeStyle = 'rgba(245, 158, 11, 0.35)';
      ctx.lineWidth = 1;
      ctx.fillRect(mkBox.x, mkBox.y, mkBox.w, mkBox.h);
      ctx.strokeRect(mkBox.x, mkBox.y, mkBox.w, mkBox.h);

      // Lagos Island, Marina, TBS & Victoria Island – Lekki – Ajah – Sangotedo – Epe Corridor Landmass
      const islBox = toBox(46, 5480, 224, 11700);
      ctx.fillStyle = '#182232';
      ctx.strokeStyle = 'rgba(52, 211, 153, 0.35)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      if (typeof ctx.roundRect === 'function') {
        ctx.roundRect(islBox.x, islBox.y, islBox.w, islBox.h, 14);
      } else {
        ctx.rect(islBox.x, islBox.y, islBox.w, islBox.h);
      }
      ctx.fill();
      ctx.stroke();

      // Five Cowrie Creek Water Pocket between Ikoyi & Lekki Phase 1 (spanned by Link Bridge)
      const creekBox = toBox(160, 6335, 360, 7535);
      ctx.fillStyle = '#082548';
      ctx.fillRect(creekBox.x, creekBox.y, creekBox.w, creekBox.h);
      if (camera.zoom >= 0.2) {
        const creekLbl = toScreen(232, 6720);
        ctx.fillStyle = 'rgba(125, 211, 252, 0.28)';
        ctx.font = '800 9px "Plus Jakarta Sans", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('FIVE COWRIE CREEK', creekLbl.x, creekLbl.y);
      }

      // Atlantic Ocean Beachfront Strips (4 Island Beaches along Victoria Island – Lekki coast)
      [
        [6660, 6900],
        [7110, 7330],
        [7910, 8140],
        [8410, 8640],
      ].forEach(([bz0, bz1]) => {
        const sandBox = toBox(132, bz0, 186, bz1);
        ctx.fillStyle = 'rgba(245, 208, 128, 0.28)';
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.55)';
        ctx.lineWidth = 1.1;
        ctx.fillRect(sandBox.x, sandBox.y, sandBox.w, sandBox.h);
        ctx.strokeRect(sandBox.x, sandBox.y, sandBox.w, sandBox.h);
      });

      // Bangote Refinery & Petrochemical Industrial Complex (Epe Industrial Corridor)
      const refBox = toBox(122, 11135, 184, 11385);
      ctx.fillStyle = 'rgba(249, 115, 22, 0.2)';
      ctx.strokeStyle = 'rgba(251, 146, 60, 0.6)';
      ctx.lineWidth = 1.3;
      ctx.fillRect(refBox.x, refBox.y, refBox.w, refBox.h);
      ctx.strokeRect(refBox.x, refBox.y, refBox.w, refBox.h);

      // Lufaso Park Wildlife Reserve & Hangout Sanctuary (Sangotedo, z = 10260..10640)
      const lufasoBox = toBox(112, 10260, 218, 10640);
      ctx.fillStyle = 'rgba(22, 163, 74, 0.24)';
      ctx.strokeStyle = 'rgba(74, 222, 128, 0.65)';
      ctx.lineWidth = 1.4;
      ctx.fillRect(lufasoBox.x, lufasoBox.y, lufasoBox.w, lufasoBox.h);
      ctx.strokeRect(lufasoBox.x, lufasoBox.y, lufasoBox.w, lufasoBox.h);
      const lufasoPond = toBox(162, 10310, 204, 10395);
      ctx.fillStyle = 'rgba(14, 116, 144, 0.48)';
      ctx.fillRect(lufasoPond.x, lufasoPond.y, lufasoPond.w, lufasoPond.h);

      // MMIA Airport Forecourt, Apron & Runway 09/27 (West -X)
      const runwayBox = toBox(-265, 280, -223, 2200);
      ctx.fillStyle = '#0F172A';
      ctx.strokeStyle = 'rgba(250, 204, 21, 0.35)';
      ctx.lineWidth = 1.2;
      ctx.fillRect(runwayBox.x, runwayBox.y, runwayBox.w, runwayBox.h);
      ctx.strokeRect(runwayBox.x, runwayBox.y, runwayBox.w, runwayBox.h);

      const rwBox = toBox(-220, 1480, -14, 1790);
      ctx.fillStyle = '#1E293B';
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.42)';
      ctx.lineWidth = 1.3;
      ctx.fillRect(rwBox.x, rwBox.y, rwBox.w, rwBox.h);
      ctx.strokeRect(rwBox.x, rwBox.y, rwBox.w, rwBox.h);

      const fountainPt = toScreen(-96, 1638);
      ctx.fillStyle = 'rgba(14, 165, 233, 0.55)';
      ctx.beginPath();
      ctx.arc(fountainPt.x, fountainPt.y, Math.max(3, 8.5 * camera.zoom), 0, Math.PI * 2);
      ctx.fill();

      // Kirikiri Yard (near z=0)
      const kkBox = toBox(16, -20, 34, 38);
      ctx.fillStyle = 'rgba(220, 38, 38, 0.2)';
      ctx.strokeStyle = 'rgba(248, 113, 113, 0.5)';
      ctx.fillRect(kkBox.x, kkBox.y, kkBox.w, kkBox.h);
      ctx.strokeRect(kkBox.x, kkBox.y, kkBox.w, kkBox.h);

      // Apapa Wharf & Tin Can Customs Port (West -X at z=4850)
      const portBox = toBox(-122, 4806, -16, 4894);
      ctx.fillStyle = 'rgba(6, 182, 212, 0.22)';
      ctx.strokeStyle = 'rgba(34, 211, 238, 0.55)';
      ctx.lineWidth = 1.4;
      ctx.fillRect(portBox.x, portBox.y, portBox.w, portBox.h);
      ctx.strokeRect(portBox.x, portBox.y, portBox.w, portBox.h);

      // CMS Bus Terminal, Red BRT Express Lane, Overpass & Ferry Jetty (z = 5745..5890)
      const cmsBrtBox = toBox(121, 5745, 126, 5890);
      ctx.fillStyle = 'rgba(139, 38, 53, 0.85)';
      ctx.fillRect(cmsBrtBox.x, cmsBrtBox.y, Math.max(3, cmsBrtBox.w), Math.max(8, cmsBrtBox.h));
      const cmsBayBox = toBox(158, 5782, 165, 5866);
      ctx.fillStyle = 'rgba(245, 184, 0, 0.72)';
      ctx.fillRect(cmsBayBox.x, cmsBayBox.y, Math.max(3, cmsBayBox.w), Math.max(8, cmsBayBox.h));
      const cmsJettyBox = toBox(102, 5755, 118, 5780);
      ctx.fillStyle = 'rgba(11, 44, 77, 0.78)';
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 1;
      ctx.fillRect(cmsJettyBox.x, cmsJettyBox.y, Math.max(6, cmsJettyBox.w), Math.max(5, cmsJettyBox.h));
      ctx.strokeRect(cmsJettyBox.x, cmsJettyBox.y, Math.max(6, cmsJettyBox.w), Math.max(5, cmsJettyBox.h));
      const cmsPassBox = toBox(117, 5793, 167, 5799);
      ctx.fillStyle = '#1B4980';
      ctx.fillRect(cmsPassBox.x, cmsPassBox.y, Math.max(8, cmsPassBox.w), Math.max(3, cmsPassBox.h));

      // Cathedral Church of Christ (CMS Marina) Gothic Landmark Footprint (East Marina z = 5846..5940)
      const cmsChurchBox = toBox(167, 5846, 212, 5940);
      ctx.fillStyle = 'rgba(74, 97, 116, 0.72)';
      ctx.strokeStyle = '#F2F5F8';
      ctx.lineWidth = 1.4;
      ctx.fillRect(cmsChurchBox.x, cmsChurchBox.y, cmsChurchBox.w, cmsChurchBox.h);
      ctx.strokeRect(cmsChurchBox.x, cmsChurchBox.y, cmsChurchBox.w, cmsChurchBox.h);
      if (camera.zoom >= 0.32) {
        const cmsLabel = toScreen(189, 5895);
        ctx.fillStyle = '#F2F5F8';
        ctx.font = '700 9px "Plus Jakarta Sans", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('⛪ CMS Cathedral', cmsLabel.x, cmsLabel.y + 3);
        const termLabel = toScreen(142, 5796);
        ctx.fillStyle = '#fde047';
        ctx.fillText('🚌 CMS Terminal', termLabel.x, termLabel.y - 6);
      }

      // Ajah <-> Ikorodu Lagoon Ferry Boat Crossing Line & Jetty Piers
      const ikoroduDockPt = toScreen(44, 2255);
      const ajahDockPt = toScreen(147, 9395);
      ctx.save();
      ctx.setLineDash([6, 6]);
      ctx.strokeStyle = 'rgba(34, 211, 238, 0.72)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(ikoroduDockPt.x, ikoroduDockPt.y);
      ctx.quadraticCurveTo(ikoroduDockPt.x + 120 * camera.zoom, (ikoroduDockPt.y + ajahDockPt.y) * 0.5, ajahDockPt.x, ajahDockPt.y);
      ctx.stroke();
      ctx.setLineDash([]);
      const ikoJettyBox = toBox(16, 2236, 56, 2274);
      const ajahJettyBox = toBox(115, 9376, 158, 9414);
      ctx.fillStyle = 'rgba(14, 116, 144, 0.75)';
      ctx.strokeStyle = '#22d3ee';
      ctx.lineWidth = 1.2;
      [ikoJettyBox, ajahJettyBox].forEach((jb) => {
        ctx.fillRect(jb.x, jb.y, Math.max(6, jb.w), Math.max(5, jb.h));
        ctx.strokeRect(jb.x, jb.y, Math.max(6, jb.w), Math.max(5, jb.h));
      });
      if (camera.zoom >= 0.25) {
        ctx.fillStyle = '#67e8f9';
        ctx.font = '700 9px "Plus Jakarta Sans", sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText('⛴️ Ikorodu Ferry', ikoroduDockPt.x + 8, ikoroduDockPt.y + 3);
        ctx.fillText('⛴️ Ajah Jetty', ajahDockPt.x + 8, ajahDockPt.y + 3);
      }
      ctx.restore();

      // 4. Small Street Districts (Grey Urban Backstreets from smallStreets.ts)
      SMALL_STREET_DISTRICTS.forEach((d) => {
        d.rects.forEach((r) => {
          const sb = toBox(r.minX, r.minZ, r.maxX, r.maxZ, 2, 2);
          ctx.fillStyle =
            r.kind === 'DEAD_END'
              ? 'rgba(239, 68, 68, 0.28)'
              : r.kind === 'EXIT'
                ? 'rgba(16, 185, 129, 0.25)'
                : '#2E394B';
          ctx.fillRect(sb.x, sb.y, sb.w, sb.h);
          ctx.strokeStyle = r.kind === 'DEAD_END' ? 'rgba(248, 113, 113, 0.45)' : '#475569';
          ctx.lineWidth = 1;
          ctx.strokeRect(sb.x, sb.y, sb.w, sb.h);
        });
      });

      // 5. Actual Game Road Network (Expressways in Amber/Gold, Major Roads in Clean Grey, Bridges over Water)
      LAGOS_ROAD_POLYLINES.forEach((road) => {
        if (road.points.length < 2) return;
        const pxWidth = Math.max(
          road.kind === 'MARKET_CORRIDOR' ? 3 : 6,
          road.widthMeters * camera.zoom * (road.kind === 'EXPRESSWAY' ? 0.65 : 0.45)
        );

        ctx.save();
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';

        // Road Casing / Glow
        ctx.beginPath();
        road.points.forEach((pt, i) => {
          const sp = toScreen(pt.x, pt.z);
          if (i === 0) ctx.moveTo(sp.x, sp.y);
          else ctx.lineTo(sp.x, sp.y);
        });
        if (road.id === 'lekki-ikoyi-link-bridge') {
          ctx.strokeStyle = 'rgba(34, 211, 238, 0.45)';
          ctx.lineWidth = pxWidth + 6;
          ctx.stroke();

          ctx.strokeStyle = '#0891B2';
          ctx.lineWidth = pxWidth + 2;
          ctx.stroke();

          ctx.strokeStyle = '#1E293B';
          ctx.lineWidth = pxWidth;
          ctx.stroke();

          ctx.strokeStyle = '#22D3EE';
          ctx.lineWidth = Math.max(1.8, pxWidth * 0.28);
          ctx.stroke();

          if (camera.zoom >= 0.24) {
            const apexScreen = toScreen(IKOYI_LINK_APEX.x, IKOYI_LINK_APEX.z);
            ctx.fillStyle = '#E0F2FE';
            ctx.font = '800 9px "Plus Jakarta Sans", sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText('🌉 IKOYI LINK BRIDGE', apexScreen.x - 12, apexScreen.y - 12);
          }
        } else if (road.kind === 'EXPRESSWAY' || road.kind === 'BRIDGE' || road.kind === 'RAMP') {
          ctx.strokeStyle = road.kind === 'BRIDGE' ? 'rgba(251, 191, 36, 0.35)' : 'rgba(245, 158, 11, 0.28)';
          ctx.lineWidth = pxWidth + 4;
          ctx.stroke();

          // Dark asphalt core
          ctx.strokeStyle = road.kind === 'BRIDGE' ? '#253145' : '#1E2634';
          ctx.lineWidth = pxWidth;
          ctx.stroke();

          // Crisp amber/gold expressway spine
          ctx.strokeStyle = road.kind === 'BRIDGE' ? '#FBBF24' : '#F59E0B';
          ctx.lineWidth = Math.max(1.8, pxWidth * 0.24);
          ctx.stroke();
        } else {
          // Major roads & spurs in clean grey lines
          ctx.strokeStyle = '#334155';
          ctx.lineWidth = pxWidth + 2;
          ctx.stroke();
          ctx.strokeStyle = road.kind === 'SPUR' ? '#94A3B8' : '#64748B';
          ctx.lineWidth = Math.max(1.6, pxWidth * 0.36);
          ctx.stroke();
        }
        ctx.restore();
      });

      // 6. Live Traffic Color Overlay (Green = clear, Yellow = slow, Red = heavy hold-up)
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
          ctx.globalAlpha = seg.level === 'HEAVY' ? 0.9 : 0.72;
          ctx.lineWidth = Math.max(2.5, Math.min(5, camera.zoom * 11));
          ctx.stroke();
          ctx.restore();
        });
      }

      // 7. District Watermark Labels (Mainland / Ikeja / Oshodi / Yaba / Island / Lekki / Ajah)
      const districtLabels = [
        { x: -75, z: 420, text: 'IKEJA / AGEGE' },
        { x: -75, z: 1850, text: 'OSHODI HUB' },
        { x: -75, z: 3650, text: 'YABA / SURULERE' },
        { x: 118, z: 5820, text: 'LAGOS ISLAND / TBS' },
        { x: 118, z: 6600, text: 'VICTORIA ISLAND' },
        { x: 118, z: 7750, text: 'LEKKI PHASE 1' },
        { x: 118, z: 8950, text: 'CHEVRON / AJAH' },
        { x: 145, z: 10450, text: 'SANGOTEDO • LUFASO' },
        { x: 122, z: 11380, text: 'EPE EXPRESSWAY' },
      ];
      ctx.fillStyle = 'rgba(203, 213, 225, 0.28)';
      ctx.font = '800 11px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      districtLabels.forEach((dl) => {
        const sp = toScreen(dl.x, dl.z);
        if (sp.x > -80 && sp.x < w + 80 && sp.y > -40 && sp.y < h + 40) {
          ctx.fillText(dl.text, sp.x, sp.y);
        }
      });

      // 8. Active Emerald/Cyan GPS Route Line from Player to Selected/Locked Pin
      if (activeRoute && activeRoute.points.length >= 2) {
        const dashOffset = -(timeMs * 0.03) % 24;
        ctx.save();
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';

        // Outer neon emerald glow
        ctx.beginPath();
        activeRoute.points.forEach((pt, idx) => {
          const sp = toScreen(pt.x, pt.z);
          if (idx === 0) ctx.moveTo(sp.x, sp.y);
          else ctx.lineTo(sp.x, sp.y);
        });
        ctx.strokeStyle = 'rgba(16, 185, 129, 0.42)';
        ctx.lineWidth = 10;
        ctx.stroke();

        // Bright cyan-emerald core line
        const grad = ctx.createLinearGradient(0, 0, w, h);
        grad.addColorStop(0, '#10B981');
        grad.addColorStop(1, '#22D3EE');
        ctx.strokeStyle = grad;
        ctx.lineWidth = 4.5;
        ctx.stroke();

        // Animated flow chevrons / dashes
        ctx.setLineDash([8, 16]);
        ctx.lineDashOffset = dashOffset;
        ctx.strokeStyle = '#ECFEFF';
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.restore();
      }

      // 9. Distinct Vehicle Marker (always drawn at vehicleX, vehicleZ when parked/separated or driving)
      if (showSeparateVehicleMarker) {
        const vScreen = toScreen(vehicleX, vehicleZ);
        ctx.save();
        ctx.translate(vScreen.x, vScreen.y);

        // Amber vehicle ring
        ctx.beginPath();
        ctx.arc(0, 0, 12, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(245, 158, 11, 0.25)';
        ctx.strokeStyle = '#FACC15';
        ctx.lineWidth = 2;
        ctx.fill();
        ctx.stroke();

        // Top-down vehicle body silhouette rotated by vehicle yaw
        ctx.save();
        ctx.rotate(-storeVehicleYaw);
        ctx.fillStyle = '#FACC15';
        ctx.strokeStyle = '#09090B';
        ctx.lineWidth = 1.6;
        ctx.fillRect(-5, -8, 10, 16);
        ctx.strokeRect(-5, -8, 10, 16);
        ctx.fillStyle = '#09090B';
        ctx.fillRect(-3.5, -6, 7, 3);
        ctx.restore();

        // Label badge "VEHICLE"
        ctx.fillStyle = '#09090B';
        ctx.fillRect(-24, 14, 48, 13);
        ctx.strokeStyle = '#FACC15';
        ctx.lineWidth = 1;
        ctx.strokeRect(-24, 14, 48, 13);
        ctx.fillStyle = '#FACC15';
        ctx.font = 'bold 8.5px monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('VEHICLE', 0, 20.5);
        ctx.restore();
      }

      // 10. Player Current GPS Position (Pulsing Navigation Arrow / Pedestrian Marker)
      const pScreen = toScreen(playerX, playerZ);
      const pulse = (Math.sin(timeMs * 0.005) + 1) * 0.5;
      ctx.save();
      ctx.translate(pScreen.x, pScreen.y);

      // Pulsing GPS Halo
      ctx.beginPath();
      ctx.arc(0, 0, 12 + pulse * 10, 0, Math.PI * 2);
      ctx.fillStyle = isPlayerOnFoot
        ? `rgba(16, 185, 129, ${0.34 - pulse * 0.24})`
        : `rgba(34, 211, 238, ${0.32 - pulse * 0.24})`;
      ctx.fill();

      ctx.beginPath();
      ctx.arc(0, 0, 10, 0, Math.PI * 2);
      ctx.fillStyle = isPlayerOnFoot ? 'rgba(16, 185, 129, 0.34)' : 'rgba(16, 185, 129, 0.28)';
      ctx.strokeStyle = isPlayerOnFoot ? '#34D399' : '#22D3EE';
      ctx.lineWidth = 2;
      ctx.fill();
      ctx.stroke();

      if (isPlayerOnFoot) {
        // Distinct Emerald Player Person Dot + Arrow
        ctx.rotate(-storeHeadingYaw);
        ctx.beginPath();
        ctx.moveTo(0, -8);
        ctx.lineTo(6, 6);
        ctx.lineTo(0, 3);
        ctx.lineTo(-6, 6);
        ctx.closePath();
        ctx.fillStyle = '#34D399';
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 1.6;
        ctx.fill();
        ctx.stroke();
        ctx.rotate(storeHeadingYaw);

        ctx.fillStyle = '#064E3B';
        ctx.fillRect(-16, -24, 32, 12);
        ctx.strokeStyle = '#34D399';
        ctx.lineWidth = 1;
        ctx.strokeRect(-16, -24, 32, 12);
        ctx.fillStyle = '#ECFDF5';
        ctx.font = 'bold 8.5px monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('YOU', 0, -18);
      } else {
        // Driving Arrow (Player inside Vehicle)
        ctx.rotate(-storeHeadingYaw);
        ctx.beginPath();
        ctx.moveTo(0, -9);
        ctx.lineTo(7, 7);
        ctx.lineTo(0, 3);
        ctx.lineTo(-7, 7);
        ctx.closePath();
        ctx.fillStyle = '#FACC15';
        ctx.strokeStyle = '#09090B';
        ctx.lineWidth = 1.8;
        ctx.fill();
        ctx.stroke();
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

  const focusPin = (pin: LagosMapPin) => {
    setSelectedPinId(pin.id);
    setShowListDrawer(false);
    setCamera((prev) => ({
      centerX: (playerX + pin.x) * 0.5,
      centerZ: pin.z,
      zoom: Math.max(prev.zoom, 0.35),
    }));
  };

  const handleSetGpsRoute = () => {
    if (!selectedPin) return;
    const badgeMeta = CATEGORY_BADGE_META[selectedPin.category];
    setActiveGpsTarget({
      id: selectedPin.id,
      uid: selectedPin.uid,
      name: selectedPin.name,
      district: selectedPin.district,
      category: selectedPin.category,
      x: selectedPin.x,
      z: selectedPin.z,
      estimatedFare: selectedPin.fareNaira,
    });
    void badgeMeta;
    onNavigateTo(selectedPin);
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
      centerX: Math.max(-240, Math.min(280, start.centerX + dx / (prev.zoom * X_ASPECT_BOOST))),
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

  const selectedRouteDist = selectedPin
    ? computeLagosRoutePath(playerX, playerZ, selectedPin.x, selectedPin.z).routeDistanceMeters
    : 0;
  const selectedEtaMin = Math.max(1, Math.round(selectedRouteDist / 450));
  const selectedMeta = selectedPin ? CATEGORY_BADGE_META[selectedPin.category] : null;
  const isSelectedAlreadyActive = Boolean(selectedPin && activeGpsTarget?.id === selectedPin.id);

  return (
    <div className="fixed inset-0 z-[90] bg-[#0E1117] text-stone-100 flex flex-col overflow-hidden select-none">
      {/* Top Bar: Title, Traffic Toggle, Wallet & Close */}
      <div className="bg-[#111620] border-b border-slate-800/90 px-3 sm:px-5 py-2.5 flex items-center justify-between gap-2 shrink-0 z-30">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-xl bg-amber-400/15 border border-amber-400/40 flex items-center justify-center shrink-0">
            <Navigation className="w-4 h-4 text-amber-400" />
          </div>
          <div className="min-w-0">
            <h2 className="text-sm sm:text-lg font-black font-['Bungee'] text-white tracking-wide truncate leading-none">
              Lagos Life Map
            </h2>
            <p className="text-[11px] font-mono text-slate-400 truncate mt-0.5">
              {activeGpsTarget
                ? `GPS Locked: ${activeGpsTarget.name}`
                : 'Tap any bus stop, park, fuel or mechanic to route'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setShowTraffic((v) => !v)}
            className={`px-2.5 py-1.5 rounded-full text-[11px] font-bold border flex items-center gap-1.5 transition-colors cursor-pointer ${
              showTraffic
                ? 'bg-emerald-500/15 border-emerald-400/45 text-emerald-300'
                : 'bg-slate-800/80 border-slate-700 text-slate-400'
            }`}
            title="Toggle Live Lagos Traffic Overlay"
          >
            <TrafficCone className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Traffic</span>
          </button>

          <div className="px-2.5 sm:px-3.5 py-1.5 bg-slate-900 rounded-full font-black text-emerald-400 text-xs sm:text-sm font-mono border border-slate-700/80 tabular-nums">
            ₦{(walletNaira || 0).toLocaleString()}
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 bg-rose-500/90 hover:bg-rose-500 rounded-full flex items-center justify-center text-white transition-colors cursor-pointer shadow-lg"
            aria-label="Close Lagos Life Map"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Quick Search & Category Filter Strip */}
      <div className="bg-[#141923] border-b border-slate-800/80 px-3 sm:px-5 py-2 flex flex-col sm:flex-row sm:items-center gap-2 shrink-0 z-30">
        <div className="flex items-center gap-2 flex-1 max-w-md">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                if (e.target.value.trim()) setShowListDrawer(true);
              }}
              placeholder="Search Oshodi, Ikeja, VI, Fuel, Mechanic..."
              className="w-full bg-[#0E1117] border border-slate-700/90 focus:border-emerald-400 rounded-xl pl-9 pr-8 py-1.5 text-xs sm:text-sm text-white placeholder:text-slate-500 outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
          <button
            type="button"
            onClick={() => setShowListDrawer((v) => !v)}
            className={`px-3 py-1.5 rounded-xl border text-xs font-bold flex items-center gap-1.5 shrink-0 transition-colors cursor-pointer ${
              showListDrawer
                ? 'bg-amber-400 text-stone-950 border-amber-300'
                : 'bg-[#0E1117] text-slate-200 border-slate-700 hover:border-slate-500'
            }`}
          >
            <List className="w-3.5 h-3.5" />
            <span>Stops ({listPins.length})</span>
          </button>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5 sm:pb-0">
          {FILTER_OPTIONS.map((opt) => {
            const active = activeFilter === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => setActiveFilter(opt.id)}
                className={`px-2.5 py-1 rounded-full text-xs font-bold border whitespace-nowrap flex items-center gap-1 transition-all cursor-pointer shrink-0 ${
                  active
                    ? 'bg-emerald-400 text-stone-950 border-emerald-300 shadow'
                    : 'bg-[#0E1117] text-slate-300 border-slate-700/80 hover:border-slate-500'
                }`}
              >
                <span>{opt.icon}</span>
                <span>{opt.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Interactive Full-Bleed Map Viewport */}
      <div
        ref={viewportRef}
        onWheel={handleWheel}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        className="flex-1 relative overflow-hidden bg-[#0E1117] cursor-grab active:cursor-grabbing touch-none"
      >
        <canvas ref={canvasRef} className="absolute inset-0 w-full h-full block" />

        {/* Dynamic World Pins + Smart Decluttered Pill Labels */}
        <div className="absolute inset-0 pointer-events-none z-10">
          {visiblePinsWithLayout.map(({ pin, sx, sy, isSelected, isLockedGps, showLabel }) => {
            const meta = CATEGORY_BADGE_META[pin.category];
            const sizeClass = isSelected || isLockedGps ? 'w-9 h-9 text-base' : 'w-7 h-7 text-xs';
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
                    setShowListDrawer(false);
                  }}
                  className="group relative flex items-center cursor-pointer focus:outline-none"
                >
                  <span
                    className={`${sizeClass} rounded-full flex items-center justify-center border-2 shadow-lg transition-transform group-hover:scale-110 ${
                      meta.pinBg
                    } ${meta.pinBorder} ${
                      isSelected
                        ? 'ring-4 ring-emerald-400 scale-110'
                        : isLockedGps
                          ? 'ring-4 ring-cyan-400'
                          : ''
                    }`}
                  >
                    {pin.icon}
                  </span>

                  {showLabel && (
                    <span
                      className={`ml-1.5 px-2 py-0.5 rounded-full text-[11px] font-bold whitespace-nowrap shadow-md border transition-colors ${
                        isSelected
                          ? 'bg-emerald-500 text-stone-950 border-emerald-200'
                          : isLockedGps
                            ? 'bg-cyan-400 text-stone-950 border-cyan-100'
                            : 'bg-[#0E1117]/92 text-slate-100 border-slate-700/90 group-hover:border-slate-400'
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

        {/* Traffic + Player/Vehicle Legend Pill (Top-Left inside canvas) */}
        <div className="absolute top-3 left-3 z-20 pointer-events-none flex flex-col gap-1.5">
          {showTraffic && (
            <div className="bg-[#0E1117]/95 border border-slate-800 rounded-xl px-2.5 py-1.5 flex items-center gap-2.5 text-[10px] font-mono text-slate-300 shadow-lg">
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block" /> Clear
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-yellow-400 inline-block" /> Slow
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-red-500 inline-block" /> Hold-Up
              </span>
            </div>
          )}
          <div className="bg-[#0E1117]/95 border border-slate-800 rounded-xl px-2.5 py-1 flex items-center gap-2.5 text-[10px] font-mono text-slate-300 shadow-lg">
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block" /> You
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2.5 h-2 rounded-xs bg-amber-400 inline-block" /> My Vehicle
            </span>
          </div>
        </div>

        {/* Right-Side Zoom & Recenter Controls */}
        <div
          onPointerDown={(e) => e.stopPropagation()}
          className="absolute right-3 top-3 z-20 flex flex-col gap-1.5"
        >
          <button
            type="button"
            onClick={() => adjustZoom(1.35)}
            className="w-10 h-10 rounded-xl bg-[#141923]/95 hover:bg-slate-800 border border-slate-700 text-white flex items-center justify-center shadow-lg cursor-pointer active:scale-95"
            title="Zoom In"
          >
            <Plus className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={() => adjustZoom(0.74)}
            className="w-10 h-10 rounded-xl bg-[#141923]/95 hover:bg-slate-800 border border-slate-700 text-white flex items-center justify-center shadow-lg cursor-pointer active:scale-95"
            title="Zoom Out"
          >
            <Minus className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={handleRecenter}
            className="w-10 h-10 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/50 text-emerald-300 flex items-center justify-center shadow-lg cursor-pointer active:scale-95"
            title="Recenter on Player GPS"
          >
            <Crosshair className="w-5 h-5" />
          </button>
          {showSeparateVehicleMarker && (
            <button
              type="button"
              onClick={() =>
                setCamera({
                  centerX: vehicleX + 12,
                  centerZ: Math.max(200, Math.min(9250, vehicleZ + 120)),
                  zoom: 0.42,
                })
              }
              className="w-10 h-10 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/60 text-amber-300 flex items-center justify-center shadow-lg cursor-pointer active:scale-95"
              title="Locate Parked Vehicle"
            >
              <Car className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Search / Filter Quick-Pick List Drawer */}
        {showListDrawer && (
          <div
            onPointerDown={(e) => e.stopPropagation()}
            className="absolute top-3 left-3 right-16 sm:right-auto sm:w-96 max-h-[60vh] z-30 bg-[#141923] border border-slate-700/90 rounded-2xl shadow-2xl flex flex-col overflow-hidden"
          >
            <div className="px-3.5 py-2.5 border-b border-slate-800 flex items-center justify-between">
              <span className="text-xs font-black uppercase tracking-wider text-slate-300">
                Lagos Stops & Landmarks ({listPins.length})
              </span>
              <button
                type="button"
                onClick={() => setShowListDrawer(false)}
                className="text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="overflow-y-auto divide-y divide-slate-800/80">
              {listPins.length === 0 ? (
                <div className="p-4 text-xs text-slate-400 text-center">
                  No matching stops or landmarks found.
                </div>
              ) : (
                listPins.map(({ pin, distMeters }) => {
                  const meta = CATEGORY_BADGE_META[pin.category];
                  return (
                    <button
                      key={pin.id}
                      type="button"
                      onClick={() => focusPin(pin)}
                      className={`w-full px-3.5 py-2.5 text-left flex items-center justify-between gap-2.5 hover:bg-slate-800/70 transition-colors cursor-pointer ${
                        selectedPinId === pin.id ? 'bg-emerald-500/15' : ''
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span
                          className={`w-8 h-8 rounded-full flex items-center justify-center text-sm shrink-0 border ${meta.pinBg} ${meta.pinBorder}`}
                        >
                          {pin.icon}
                        </span>
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-white truncate">{pin.name}</div>
                          <div className="text-[11px] text-slate-400 truncate">
                            {pin.district}
                            {pin.fareNaira ? ` · ₦${pin.fareNaira} fare` : ''}
                            {pin.fuelPricePerLiter ? ` · ₦${pin.fuelPricePerLiter}/L` : ''}
                          </div>
                        </div>
                      </div>
                      <span className="text-[11px] font-mono font-bold text-emerald-300 shrink-0 tabular-nums">
                        {formatDistanceLabel(distMeters)}
                      </span>
                    </button>
                  );
                })
              )}
            </div>
          </div>
        )}

        {/* Selected Destination Bottom Sheet */}
        {selectedPin && selectedMeta && (
          <div
            onPointerDown={(e) => e.stopPropagation()}
            className="absolute bottom-3 sm:bottom-5 inset-x-3 sm:inset-x-auto sm:left-1/2 sm:-translate-x-1/2 sm:w-full sm:max-w-2xl z-30 bg-[#141923] rounded-2xl border border-slate-700/90 p-3.5 sm:p-4 shadow-2xl flex flex-col gap-3"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3 min-w-0">
                <div
                  className={`w-11 h-11 sm:w-12 sm:h-12 rounded-2xl flex items-center justify-center text-2xl border-2 shrink-0 ${selectedMeta.pinBg} ${selectedMeta.pinBorder}`}
                >
                  {selectedPin.icon}
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span
                      className={`px-2 py-0.5 rounded-md text-[10px] font-bold border uppercase tracking-wide ${selectedMeta.badgeClass}`}
                    >
                      {selectedMeta.label}
                    </span>
                    <span className="text-[11px] font-mono text-slate-400">
                      {selectedPin.district}
                    </span>
                  </div>
                  <h3 className="text-sm sm:text-lg font-black text-white leading-tight mt-1">
                    {selectedPin.name}
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5 line-clamp-2">
                    {selectedPin.description}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSelectedPinId(null)}
                className="p-1.5 rounded-lg bg-slate-800/80 text-slate-400 hover:text-white shrink-0 cursor-pointer"
                aria-label="Dismiss destination card"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2.5 pt-2 border-t border-slate-800/90">
              <div className="flex flex-wrap items-center gap-3 text-xs font-mono">
                <div className="flex items-center gap-1 text-emerald-300 font-bold">
                  <MapPin className="w-3.5 h-3.5" />
                  <span>{formatDistanceLabel(selectedRouteDist)}</span>
                  <span className="text-slate-500">· ~{selectedEtaMin} min</span>
                </div>
                {selectedPin.fareNaira ? (
                  <div className="text-amber-300 font-bold">
                    Est. Fare: ₦{selectedPin.fareNaira.toLocaleString()}
                  </div>
                ) : selectedPin.fuelPricePerLiter ? (
                  <div className="text-orange-300 font-bold">
                    Fuel: ₦{selectedPin.fuelPricePerLiter.toLocaleString()}/L
                  </div>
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
                    className="px-3.5 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs rounded-xl border border-slate-600 cursor-pointer"
                  >
                    Clear Route
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleSetGpsRoute}
                  className="flex-1 sm:flex-initial px-5 py-2.5 bg-gradient-to-r from-emerald-400 to-cyan-400 hover:from-emerald-300 hover:to-cyan-300 text-stone-950 font-black font-['Bungee'] text-xs sm:text-sm rounded-xl shadow-lg active:scale-95 transition-transform flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Navigation className="w-4 h-4" />
                  <span>{isSelectedAlreadyActive ? 'Resume GPS Route' : 'Set GPS Route'}</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};