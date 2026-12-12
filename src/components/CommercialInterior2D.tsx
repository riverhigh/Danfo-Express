import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Building2,
  CheckCircle2,
  Cpu,
  DoorOpen,
  Droplets,
  Lock,
  ShoppingBag,
  Smartphone,
  Store,
  Unlock,
  Users,
  Utensils,
  Wrench,
  X,
} from 'lucide-react';
import {
  CbcCompanyRecord,
  HomeStorageBox,
  LeasedOfficeRecord,
  OfficeNpcEmployeeRecord,
  OfficeSpaceSpec,
  OwnedBusinessRecord,
  RamazonItemId,
  RentedCommercialProperty,
  RoadsideShop,
  RoadsideShopItem,
} from '../types/game';
import {
  CBC_MONTHLY_WASH_LIMIT,
  CBC_STORE_CATALOG,
  PHONE_ROOT_COST_NAIRA,
} from '../game/economyData';
import {
  RAMAZON_CATALOG,
  RAMAZON_OFFICE_SALE_COOLDOWN_DAYS,
  btcToUsd,
  getRamazonMonthKey,
  getRamazonOfficeResellNaira,
} from '../game/naijaVestAndUnderground';
import { extractRamazonItemId } from '../game/storageSystem';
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

interface CommercialInterior2DProps {
  target: CommercialInteriorTarget | null;
  walletNaira: number;
  bankBalanceNaira: number;
  playerName: string;
  playerGender?: 'MALE' | 'FEMALE';
  hygienePercent?: number;
  dayNumber?: number;
  laptopBtcBalance?: number;
  businessMonthlyWashes?: Record<string, { monthKey: number; count: number }>;
  ownedBusinesses?: OwnedBusinessRecord[];
  rentedCommercial?: RentedCommercialProperty[];
  onClose: () => void;
  // Store callbacks
  onBuyShopItem: (item: RoadsideShopItem, consumeImmediately?: boolean) => void;
  onWashHandsFree?: () => void;
  // Tech Hub / Phone Root & Laptop Repair callbacks
  phoneRooted?: boolean;
  onRootPhone?: (payFrom: 'WALLET' | 'BANK') => { ok: boolean; msg: string };
  laptopOwned?: boolean;
  laptopBroken?: boolean;
  onOpenLaptopRepair?: () => void;
  // Office & Business callbacks
  leasedOffices?: LeasedOfficeRecord[];
  officeEmployees?: OfficeNpcEmployeeRecord[];
  cbcCompanies?: CbcCompanyRecord[];
  onLeaseOffice?: (officeId: string, payFrom: 'WALLET' | 'BANK') => { ok: boolean; msg: string };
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
}

interface FloorStation {
  id: string;
  label: string;
  sublabel: string;
  icon: string;
  x: number; // percentage 10..90
  y: number; // percentage 15..88
  role:
    | 'EXIT'
    | 'CATALOG'
    | 'DINING'
    | 'CHECKOUT'
    | 'WASH'
    | 'ROOT_DESK'
    | 'LAPTOP_DESK'
    | 'EXEC_DESK'
    | 'STAFF_DESK'
    | 'SALES_COUNTER';
  deskIdx?: number;
  staff?: OfficeNpcEmployeeRecord | null;
}

export const CommercialInterior2D: React.FC<CommercialInterior2DProps> = ({
  target,
  walletNaira,
  bankBalanceNaira,
  playerName,
  playerGender = 'MALE',
  hygienePercent = 100,
  dayNumber = 1,
  laptopBtcBalance = 0,
  businessMonthlyWashes = {},
  ownedBusinesses = [],
  rentedCommercial = [],
  onClose,
  onBuyShopItem,
  onWashHandsFree,
  phoneRooted = false,
  onRootPhone,
  laptopOwned = false,
  laptopBroken = false,
  onOpenLaptopRepair,
  leasedOffices = [],
  officeEmployees = [],
  cbcCompanies = [],
  onLeaseOffice,
  onBuyWholesaleStoreStock,
  onResellStoreStock,
  onRunAgencyBusinessSale,
  onOpenMyBiz,
  homeStorageBoxes = [],
  lastRamazonOfficeSaleDay = 0,
  onSellRamazonAtOwnOffice,
}) => {
  const [avatarPos, setAvatarPos] = useState<{ x: number; y: number }>({ x: 50, y: 80 });
  const [selectedStationId, setSelectedStationId] = useState<string>('main-catalog');
  const [payFrom, setPayFrom] = useState<'WALLET' | 'BANK'>('BANK');
  const [feedback, setFeedback] = useState<string | null>(null);
  const [filterCategory, setFilterCategory] = useState<'ALL' | 'EDIBLE' | 'BAG_GEAR'>('ALL');
  const targetPosRef = useRef<{ x: number; y: number } | null>(null);
  const keysHeldRef = useRef<Set<string>>(new Set());

  const isStore = target?.kind === 'STORE';
  const shop = target?.kind === 'STORE' ? target.shop : null;
  const office = target?.kind === 'OFFICE' ? target.office : null;
  const biz = target?.kind === 'BUSINESS' ? target.biz : null;

  const isBokuaa = Boolean(shop && shop.brand === 'BOKUAA');
  const isYokoya = Boolean(shop && (shop.brand === 'YOKOYA' || shop.category === 'BUKKA'));
  const isTechHub = Boolean(shop && shop.category === 'TECH');
  const isAutoParts = Boolean(shop && shop.category === 'AUTO_PARTS');

  const currentLease = useMemo(
    () => (office ? leasedOffices.find((l) => l.officeId === office.id) || null : null),
    [office, leasedOffices]
  );

  const staffAtOffice = useMemo(
    () => (office ? officeEmployees.filter((e) => e.officeId === office.id) : []),
    [office, officeEmployees]
  );

  const companiesAtOffice = useMemo(
    () => (office ? cbcCompanies.filter((c) => c.assignedOfficeId === office.id) : []),
    [office, cbcCompanies]
  );

  const stations = useMemo<FloorStation[]>(() => {
    if (shop) {
      if (isBokuaa) {
        return [
          {
            id: 'main-catalog',
            label: 'Grocery & Drinks Aisles',
            sublabel: 'Fresh packs, snacks & crates',
            icon: '🛒',
            x: 26,
            y: 34,
            role: 'CATALOG',
          },
          {
            id: 'aisle-supplies',
            label: 'Household & Essentials Rack',
            sublabel: 'Provisions & power banks',
            icon: '📦',
            x: 72,
            y: 34,
            role: 'CATALOG',
          },
          {
            id: 'checkout-till',
            label: 'Express POS Checkout',
            sublabel: 'Cash or Bank card accepted',
            icon: '💳',
            x: 76,
            y: 72,
            role: 'CHECKOUT',
          },
          {
            id: 'exit-door',
            label: 'Automatic Glass Exit',
            sublabel: 'Step back out to car park',
            icon: '🚪',
            x: 50,
            y: 88,
            role: 'EXIT',
          },
        ];
      }
      if (isYokoya) {
        return [
          {
            id: 'main-catalog',
            label: 'Mama Put Hot Pots Counter',
            sublabel: 'Amala, Pounded Yam, Eba & Soup',
            icon: '🍲',
            x: 25,
            y: 28,
            role: 'CATALOG',
          },
          {
            id: 'dining-tables',
            label: 'Swallow Dining Hall',
            sublabel: 'Sit inside & eat piping hot',
            icon: '🪑',
            x: 72,
            y: 38,
            role: 'DINING',
          },
          {
            id: 'wash-basin',
            label: 'Wash-Hand Tap & Soap',
            sublabel: 'Free hygiene refresh (+15%)',
            icon: '🧼',
            x: 22,
            y: 68,
            role: 'WASH',
          },
          {
            id: 'exit-door',
            label: 'Bukka Veranda Exit',
            sublabel: 'Return to street / vehicle',
            icon: '🚪',
            x: 50,
            y: 88,
            role: 'EXIT',
          },
        ];
      }
      if (isTechHub) {
        return [
          {
            id: 'main-catalog',
            label: 'Gadgets & Power Banks Display',
            sublabel: 'Chargers, AirPods & shades',
            icon: '📱',
            x: 24,
            y: 32,
            role: 'CATALOG',
          },
          {
            id: 'root-desk',
            label: 'Phone Root & APK Bench',
            sublabel: phoneRooted ? 'Device Rooted · Ready' : 'Install EkoRoot SuperUser',
            icon: '🛠️',
            x: 74,
            y: 32,
            role: 'ROOT_DESK',
          },
          {
            id: 'laptop-desk',
            label: 'Laptop Clinic Counter',
            sublabel: laptopOwned ? (laptopBroken ? 'Needs screen/board fix' : 'Diagnostics & tune-up') : 'Wire laptop repair desk',
            icon: '💻',
            x: 76,
            y: 66,
            role: 'LAPTOP_DESK',
          },
          {
            id: 'exit-door',
            label: 'Plaza Entrance',
            sublabel: 'Step out to Ikeja strip',
            icon: '🚪',
            x: 50,
            y: 88,
            role: 'EXIT',
          },
        ];
      }
      if (isAutoParts) {
        return [
          {
            id: 'main-catalog',
            label: 'Spares & AC Compressors Shelf',
            sublabel: 'Ladipo parts, coolant & plugs',
            icon: '🔧',
            x: 28,
            y: 34,
            role: 'CATALOG',
          },
          {
            id: 'checkout-till',
            label: 'Nitro & Brake Fluid Counter',
            sublabel: 'Instant parts pickup',
            icon: '⚡',
            x: 74,
            y: 38,
            role: 'CATALOG',
          },
          {
            id: 'exit-door',
            label: 'Garage Shutter Door',
            sublabel: 'Back to your vehicle',
            icon: '🚪',
            x: 50,
            y: 88,
            role: 'EXIT',
          },
        ];
      }
      return [
        {
          id: 'main-catalog',
          label: 'Market Stalls & Shelves',
          sublabel: 'Groceries, snacks & supplies',
          icon: '🏪',
          x: 28,
          y: 34,
          role: 'CATALOG',
        },
        {
          id: 'dining-tables',
          label: 'Food Court Seating',
          sublabel: 'Dine inside or pack bag',
          icon: '🍽️',
          x: 74,
          y: 38,
          role: 'DINING',
        },
        {
          id: 'exit-door',
          label: 'Store Entrance',
          sublabel: 'Step outside',
          icon: '🚪',
          x: 50,
          y: 88,
          role: 'EXIT',
        },
      ];
    }

    if (office) {
      const deskCap = Math.max(2, Math.min(5, office.deskCapacity || 3));
      const deskCoords = [
        { x: 20, y: 34 },
        { x: 42, y: 34 },
        { x: 20, y: 60 },
        { x: 42, y: 60 },
        { x: 64, y: 60 },
      ];
      const list: FloorStation[] = [
        {
          id: 'exec-desk',
          label: currentLease ? 'Executive CEO Desk' : 'Leasing & Reception Desk',
          sublabel: currentLease ? 'Leased · Active HQ Floor' : `Rent ₦${office.monthlyRentNaira.toLocaleString()}/mo`,
          icon: '💼',
          x: 76,
          y: 28,
          role: 'EXEC_DESK',
        },
      ];
      if (currentLease && companiesAtOffice.length > 0) {
        list.push({
          id: 'sales-counter',
          label: 'Client Sales & Wash Counter',
          sublabel:
            staffAtOffice.length > 0
              ? `${staffAtOffice.length} NPC(s) ready for sales & BTC wash`
              : 'Hire NPC staff to run sales',
          icon: '💸',
          x: 76,
          y: 56,
          role: 'SALES_COUNTER',
        });
      }
      for (let i = 0; i < deskCap; i++) {
        const emp = staffAtOffice[i] || null;
        const pos = deskCoords[i] || { x: 30, y: 50 };
        list.push({
          id: `staff-desk-${i}`,
          label: emp ? emp.name : `Workstation #${i + 1}`,
          sublabel: emp ? `${emp.role} · Executes sales & washes` : 'Empty desk (hire in MyBiz)',
          icon: emp ? emp.avatar : '🖥️',
          x: pos.x,
          y: pos.y,
          role: 'STAFF_DESK',
          deskIdx: i,
          staff: emp,
        });
      }
      list.push({
        id: 'exit-door',
        label: 'Glass Lobby Exit',
        sublabel: 'Step out to street',
        icon: '🚪',
        x: 50,
        y: 88,
        role: 'EXIT',
      });
      return list;
    }

    if (biz) {
      const hasOfficeAndStaff = leasedOffices.length > 0 && officeEmployees.length > 0;
      const list: FloorStation[] = [
        {
          id: 'sales-counter',
          label: 'Sales & BTC Wash Counter',
          sublabel: hasOfficeAndStaff
            ? `${officeEmployees[0].name} ready · Profit after sale`
            : 'Rent Office + Hire NPC Staff first',
          icon: '💸',
          x: 74,
          y: 30,
          role: 'SALES_COUNTER',
        },
        {
          id: 'main-catalog',
          label: 'Dispatch & Operations Desk',
          sublabel: `${biz.location} · Margin & Wash Quota`,
          icon: biz.icon || '🏪',
          x: 26,
          y: 30,
          role: 'CATALOG',
        },
      ];
      const staffCoords = [
        { x: 24, y: 58 },
        { x: 50, y: 58 },
        { x: 76, y: 58 },
      ];
      for (let i = 0; i < 3; i++) {
        const emp = officeEmployees[i] || null;
        const pos = staffCoords[i];
        list.push({
          id: `staff-desk-${i}`,
          label: emp ? emp.name : `NPC Desk #${i + 1}`,
          sublabel: emp ? `${emp.role} · Active Clerk` : 'Unstaffed (hire in MyBiz)',
          icon: emp ? emp.avatar : '🪑',
          x: pos.x,
          y: pos.y,
          role: 'STAFF_DESK',
          deskIdx: i,
          staff: emp,
        });
      }
      list.push({
        id: 'exit-door',
        label: 'Shopfront Exit',
        sublabel: 'Step back outside',
        icon: '🚪',
        x: 50,
        y: 88,
        role: 'EXIT',
      });
      return list;
    }

    return [];
  }, [
    shop,
    office,
    biz,
    isBokuaa,
    isYokoya,
    isTechHub,
    isAutoParts,
    phoneRooted,
    laptopOwned,
    laptopBroken,
    currentLease,
    staffAtOffice,
    companiesAtOffice.length,
    leasedOffices.length,
    officeEmployees,
  ]);

  useEffect(() => {
    if (!target) return;
    setAvatarPos({ x: 50, y: 78 });
    targetPosRef.current = null;
    setFeedback(null);
    setFilterCategory('ALL');
    setSelectedStationId(
      target.kind === 'STORE' ? 'main-catalog' : target.kind === 'BUSINESS' ? 'sales-counter' : 'exec-desk'
    );
  }, [target]);

  // Smooth WASD / Arrow / Click-to-walk 2D avatar movement loop
  useEffect(() => {
    if (!target) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (k === 'escape') {
        onClose();
        return;
      }
      if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) {
        e.preventDefault();
        keysHeldRef.current.add(k);
        targetPosRef.current = null;
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      keysHeldRef.current.delete(e.key.toLowerCase());
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);

    let rafId = 0;
    let lastTs = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.008, (now - lastTs) / 1000));
      lastTs = now;
      const held = keysHeldRef.current;
      let dx = 0;
      let dy = 0;
      if (held.has('a') || held.has('arrowleft')) dx -= 1;
      if (held.has('d') || held.has('arrowright')) dx += 1;
      if (held.has('w') || held.has('arrowup')) dy -= 1;
      if (held.has('s') || held.has('arrowdown')) dy += 1;

      if (dx !== 0 || dy !== 0) {
        const len = Math.hypot(dx, dy) || 1;
        const speed = 38;
        setAvatarPos((prev) => ({
          x: Math.max(8, Math.min(92, prev.x + (dx / len) * speed * dt)),
          y: Math.max(14, Math.min(90, prev.y + (dy / len) * speed * dt)),
        }));
      } else if (targetPosRef.current) {
        const tp = targetPosRef.current;
        setAvatarPos((prev) => {
          const rx = tp.x - prev.x;
          const ry = tp.y - prev.y;
          const dist = Math.hypot(rx, ry);
          if (dist < 1.2) {
            targetPosRef.current = null;
            return { x: tp.x, y: tp.y };
          }
          const step = Math.min(dist, 46 * dt);
          return {
            x: prev.x + (rx / dist) * step,
            y: prev.y + (ry / dist) * step,
          };
        });
      }
      rafId = window.requestAnimationFrame(tick);
    };
    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      keysHeldRef.current.clear();
      window.cancelAnimationFrame(rafId);
    };
  }, [target, onClose]);

  // Auto-select station when avatar walks within proximity
  useEffect(() => {
    if (!target || stations.length === 0) return;
    let closest: FloorStation | null = null;
    let minDist = 14;
    for (const s of stations) {
      if (s.role === 'EXIT') continue;
      const d = Math.hypot(avatarPos.x - s.x, avatarPos.y - s.y);
      if (d < minDist) {
        minDist = d;
        closest = s;
      }
    }
    if (closest && closest.id !== selectedStationId) {
      setSelectedStationId(closest.id);
    }
  }, [avatarPos, stations, target, selectedStationId]);

  const shopItems = useMemo(() => {
    const raw = shop?.items || [];
    if (filterCategory === 'EDIBLE') {
      return raw.filter((i) => i.category === 'MEAL' || i.category === 'GROCERY');
    }
    if (filterCategory === 'BAG_GEAR') {
      return raw.filter((i) => i.category === 'GEAR' || i.category === 'SPARE_PART' || (i.packQuantity ?? 1) > 1);
    }
    return raw;
  }, [shop, filterCategory]);

  if (!target) return null;

  const selectedStation = stations.find((s) => s.id === selectedStationId) || stations[0];
  const totalFunds = walletNaira + bankBalanceNaira;
  const currentMonthKey = getRamazonMonthKey(dayNumber);
  const laptopBtcUsd = btcToUsd(laptopBtcBalance);

  const moveAvatarToward = (x: number, y: number, station?: FloorStation) => {
    targetPosRef.current = { x, y };
    if (station) {
      if (station.role === 'EXIT') {
        onClose();
        return;
      }
      setSelectedStationId(station.id);
    }
  };

  const nudgeStep = (dx: number, dy: number) => {
    targetPosRef.current = null;
    setAvatarPos((prev) => ({
      x: Math.max(8, Math.min(92, prev.x + dx)),
      y: Math.max(14, Math.min(90, prev.y + dy)),
    }));
  };

  const headerTheme = isBokuaa
    ? 'from-blue-950 via-blue-900 to-stone-950 border-yellow-400'
    : isYokoya
    ? 'from-orange-950 via-amber-950 to-stone-950 border-orange-400'
    : isTechHub
    ? 'from-cyan-950 via-slate-950 to-stone-950 border-cyan-400'
    : isAutoParts
    ? 'from-rose-950 via-stone-950 to-stone-950 border-rose-400'
    : office
    ? 'from-indigo-950 via-slate-950 to-stone-950 border-indigo-400'
    : biz
    ? 'from-emerald-950 via-slate-950 to-stone-950 border-emerald-400'
    : 'from-amber-950 via-stone-950 to-stone-950 border-amber-400';

  const floorGridClass = isBokuaa
    ? 'bg-gradient-to-br from-slate-900 via-blue-950/60 to-slate-950 border-blue-500/40'
    : isYokoya
    ? 'bg-gradient-to-br from-stone-900 via-orange-950/55 to-stone-950 border-orange-500/40'
    : isTechHub
    ? 'bg-gradient-to-br from-slate-950 via-cyan-950/45 to-slate-900 border-cyan-500/40'
    : office
    ? 'bg-gradient-to-br from-slate-900 via-indigo-950/55 to-slate-950 border-indigo-500/40'
    : biz
    ? 'bg-gradient-to-br from-slate-900 via-emerald-950/50 to-slate-950 border-emerald-500/40'
    : 'bg-gradient-to-br from-stone-900 via-amber-950/40 to-stone-950 border-amber-500/40';

  const titleText = shop ? shop.name : office ? office.name : biz ? biz.name : 'Interior';
  const subtitleText = shop
    ? `${shop.locationName} · 2D Walk-In Interior`
    : office
    ? `${office.district} · ${office.deskCapacity}-Desk Commercial Suite`
    : biz
    ? `${biz.location} · 2D Walkable Business Floorplan`
    : '';

  return (
    <div
      onPointerDown={(e) => e.stopPropagation()}
      className="fixed inset-0 z-[96] bg-stone-950/95 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4 pointer-events-auto"
    >
      <div
        className={`w-full max-w-5xl max-h-[94dvh] flex flex-col overflow-hidden rounded-3xl border-2 bg-gradient-to-b ${headerTheme} shadow-2xl`}
      >
        {/* Top Bar */}
        <div className="px-4 py-3 border-b border-white/10 flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-2xl bg-white/10 border border-white/20 flex items-center justify-center text-xl shrink-0">
              {isBokuaa ? '🛒' : isYokoya ? '🍲' : isTechHub ? '💻' : isAutoParts ? '🔧' : office ? '🏢' : biz ? biz.icon || '🏪' : '🏪'}
            </div>
            <div className="min-w-0">
              <div className="text-[10px] font-mono font-black uppercase tracking-wider text-amber-300 truncate">
                {isBokuaa
                  ? 'BOKUAA 2D SUPERMARKET FLOORPLAN'
                  : isYokoya
                  ? 'YOKOYA BUKKA 2D DINING HALL'
                  : isTechHub
                  ? 'COMPUTER VILLAGE 2D TECH HUB'
                  : isAutoParts
                  ? 'LADIPO AUTO SPARES BAY'
                  : office
                  ? `${office.corridor} OFFICE SUITE · ${currentLease ? 'LEASED BY YOU' : 'AVAILABLE FOR LEASE'}`
                  : biz
                  ? `${biz.kind === 'OWNED_BIZ' ? 'OWNED BUSINESS' : 'COMMERCIAL SHOP'} · 2D FLOORPLAN`
                  : 'LAGOS STORE 2D INTERIOR'}
              </div>
              <h2 className="text-sm sm:text-base font-black font-['Bungee'] text-white truncate">{titleText}</h2>
              <div className="text-[10px] text-stone-300 truncate">{subtitleText}</div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="px-2.5 py-1.5 rounded-xl bg-stone-950/80 border border-white/10 text-[10px] font-mono">
              <span className="text-stone-400">Cash </span>
              <span className="font-black text-emerald-400">₦{walletNaira.toLocaleString()}</span>
              <span className="mx-1.5 text-stone-600">|</span>
              <span className="text-stone-400">Bank </span>
              <span className="font-black text-sky-400">₦{bankBalanceNaira.toLocaleString()}</span>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="px-3 py-1.5 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-100 text-xs font-bold flex items-center gap-1.5 cursor-pointer border border-white/10"
            >
              <DoorOpen className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Exit</span>
            </button>
          </div>
        </div>

        {/* Main 2-Column Body: Walkable 2D Floorplan + Active Station Panel */}
        <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-12 overflow-hidden">
          {/* Left: Walkable 2D Architectural Room */}
          <div className="lg:col-span-6 p-3 flex flex-col gap-2 min-h-[260px] lg:min-h-0 border-b lg:border-b-0 lg:border-r border-white/10">
            <div className="flex items-center justify-between text-[10px] font-mono text-stone-300">
              <span>🚶 Walk with WASD / Arrows or tap floor &amp; stations</span>
              <span className="text-amber-300 font-bold">{selectedStation?.label}</span>
            </div>

            <div
              onClick={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                const clickX = Math.max(10, Math.min(90, ((e.clientX - rect.left) / rect.width) * 100));
                const clickY = Math.max(16, Math.min(88, ((e.clientY - rect.top) / rect.height) * 100));
                moveAvatarToward(clickX, clickY);
              }}
              className={`relative flex-1 min-h-[220px] rounded-2xl border-2 overflow-hidden cursor-crosshair select-none ${floorGridClass}`}
            >
              {/* Subtle 2D floor tiles grid */}
              <div className="absolute inset-0 opacity-20 bg-[linear-gradient(to_right,#ffffff22_1px,transparent_1px),linear-gradient(to_bottom,#ffffff22_1px,transparent_1px)] bg-[size:28px_28px]" />

              {/* Decorative interior walls / shelves / tables */}
              {isBokuaa && (
                <>
                  <div className="absolute left-[14%] top-[18%] w-[26%] h-[8%] rounded-md bg-blue-500/30 border border-yellow-400/50 text-[8px] font-mono text-yellow-200 flex items-center justify-center">
                    AISLE 1 · FOODS
                  </div>
                  <div className="absolute left-[58%] top-[18%] w-[28%] h-[8%] rounded-md bg-blue-500/30 border border-yellow-400/50 text-[8px] font-mono text-yellow-200 flex items-center justify-center">
                    AISLE 2 · GEAR &amp; PACKS
                  </div>
                </>
              )}
              {isYokoya && (
                <>
                  <div className="absolute left-[10%] top-[14%] w-[34%] h-[9%] rounded-md bg-orange-600/35 border border-orange-300/50 text-[8px] font-mono text-orange-100 flex items-center justify-center">
                    STEAMING POTS KITCHEN
                  </div>
                  <div className="absolute right-[12%] top-[52%] w-[28%] h-[14%] rounded-xl bg-amber-900/35 border border-amber-400/40 text-[8px] font-mono text-amber-200 flex items-center justify-center">
                    SWALLOW TABLES
                  </div>
                </>
              )}
              {office && (
                <div className="absolute left-[6%] top-[12%] right-[6%] h-[8%] rounded-lg bg-indigo-500/15 border border-indigo-400/30 text-[8px] font-mono text-indigo-200 flex items-center justify-between px-3">
                  <span>{office.shortName.toUpperCase()} FLOORPLAN</span>
                  <span>{staffAtOffice.length}/{office.deskCapacity} DESKS STAFFED</span>
                </div>
              )}
              {biz && (
                <div className="absolute left-[6%] top-[12%] right-[6%] h-[8%] rounded-lg bg-emerald-500/15 border border-emerald-400/30 text-[8px] font-mono text-emerald-200 flex items-center justify-between px-3">
                  <span>{biz.name.toUpperCase()} FLOORPLAN</span>
                  <span>{officeEmployees.length} NPC STAFF · {leasedOffices.length} OFFICE(S)</span>
                </div>
              )}

              {/* Interactive Stations */}
              {stations.map((st) => {
                const isSelected = selectedStationId === st.id;
                const dist = Math.hypot(avatarPos.x - st.x, avatarPos.y - st.y);
                const isNear = dist < 16;
                return (
                  <button
                    key={st.id}
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      soundEngine.playCoin();
                      moveAvatarToward(st.x, st.y, st);
                    }}
                    style={{ left: `${st.x}%`, top: `${st.y}%` }}
                    className={`absolute -translate-x-1/2 -translate-y-1/2 px-2.5 py-1.5 rounded-xl border transition-all cursor-pointer flex items-center gap-1.5 max-w-[44%] shadow-lg ${
                      st.role === 'EXIT'
                        ? 'bg-rose-950/90 border-rose-400/70 text-rose-100 hover:bg-rose-900'
                        : isSelected
                        ? 'bg-amber-400 text-stone-950 border-white scale-105 ring-2 ring-amber-300/60'
                        : isNear
                        ? 'bg-emerald-900/90 text-emerald-100 border-emerald-400'
                        : 'bg-stone-900/90 text-stone-100 border-white/25 hover:border-amber-300'
                    }`}
                  >
                    <span className="text-sm shrink-0">{st.icon}</span>
                    <div className="text-left min-w-0">
                      <div className="text-[10px] font-black leading-tight truncate">{st.label}</div>
                      <div className={`text-[8px] font-mono truncate ${isSelected ? 'text-stone-800' : 'text-stone-400'}`}>
                        {st.sublabel}
                      </div>
                    </div>
                  </button>
                );
              })}

              {/* Walkable Player Avatar */}
              <div
                style={{ left: `${avatarPos.x}%`, top: `${avatarPos.y}%` }}
                className="absolute -translate-x-1/2 -translate-y-1/2 pointer-events-none transition-[left,top] duration-75"
              >
                <div className="w-8 h-8 rounded-full bg-emerald-400 border-2 border-white shadow-xl flex items-center justify-center text-base">
                  {playerGender === 'FEMALE' ? '👩🏾' : '🧑🏾'}
                </div>
                <div className="mt-0.5 px-1.5 py-0.2 rounded bg-stone-950/90 border border-emerald-400/50 text-[8px] font-mono font-bold text-emerald-300 text-center whitespace-nowrap">
                  {playerName.split(' ')[0] || 'You'}
                </div>
              </div>
            </div>

            {/* Touch / Mouse Walk Controls + Quick Station Bar */}
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => nudgeStep(-8, 0)}
                  className="p-2 rounded-lg bg-stone-900 hover:bg-stone-800 border border-white/15 text-stone-200 cursor-pointer"
                  aria-label="Walk left"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => nudgeStep(0, -8)}
                  className="p-2 rounded-lg bg-stone-900 hover:bg-stone-800 border border-white/15 text-stone-200 cursor-pointer"
                  aria-label="Walk up"
                >
                  <ArrowUp className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => nudgeStep(0, 8)}
                  className="p-2 rounded-lg bg-stone-900 hover:bg-stone-800 border border-white/15 text-stone-200 cursor-pointer"
                  aria-label="Walk down"
                >
                  <ArrowDown className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => nudgeStep(8, 0)}
                  className="p-2 rounded-lg bg-stone-900 hover:bg-stone-800 border border-white/15 text-stone-200 cursor-pointer"
                  aria-label="Walk right"
                >
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
              {feedback && (
                <div className="flex-1 text-right text-[10px] font-mono text-emerald-300 truncate">
                  {feedback}
                </div>
              )}
            </div>
          </div>

          {/* Right: Interactive Counter / Dining / Tech Bench / Office Panel */}
          <div className="lg:col-span-6 p-3 flex flex-col gap-2.5 overflow-y-auto min-h-0 bg-stone-950/75">
            {isStore && shop && (
              <>
                {/* Special Station Actions (Wash Hands / Root Phone / Laptop Repair) */}
                {selectedStation?.role === 'WASH' && (
                  <div className="p-3.5 rounded-2xl bg-sky-950/60 border border-sky-400/50 space-y-2.5">
                    <div className="flex items-center gap-2 text-sky-300 font-black text-xs">
                      <Droplets className="w-4 h-4" />
                      <span>Yokoya Customer Wash-Hand Basin</span>
                    </div>
                    <p className="text-[11px] text-stone-300">
                      Wash your hands with warm soap and water before digging into hot Amala or Pounded Yam. Current Hygiene: <span className="text-sky-300 font-bold">{Math.round(hygienePercent)}%</span>.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        onWashHandsFree?.();
                        setFeedback('🧼 Washed hands clean at Yokoya basin (+15 Hygiene)!');
                      }}
                      className="w-full py-2 rounded-xl bg-sky-400 hover:bg-sky-300 text-stone-950 font-black text-xs cursor-pointer"
                    >
                      🧼 Wash Hands Free (+15 Hygiene)
                    </button>
                  </div>
                )}

                {selectedStation?.role === 'ROOT_DESK' && (
                  <div className="p-3.5 rounded-2xl bg-cyan-950/60 border border-cyan-400/60 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 text-cyan-300 font-black text-xs">
                        <Cpu className="w-4 h-4" />
                        <span>Computer Village · Phone Rooting Bench</span>
                      </div>
                      <span
                        className={`px-2 py-0.5 rounded-md text-[9.5px] font-mono font-black flex items-center gap-1 ${
                          phoneRooted
                            ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/40'
                            : 'bg-amber-500/20 text-amber-300 border border-amber-400/40'
                        }`}
                      >
                        {phoneRooted ? <Unlock className="w-3 h-3" /> : <Lock className="w-3 h-3" />}
                        {phoneRooted ? 'ROOTED' : 'STOCK OS'}
                      </span>
                    </div>
                    <p className="text-[11px] text-stone-300 leading-relaxed">
                      Flash <span className="text-cyan-300 font-bold">EkoRoot SuperUser APK</span> onto your phone to unlock sideloading for <span className="text-purple-300 font-bold">EkoDarkNet</span>, street buyer hotspots, and underground deals.
                    </p>
                    <div className="flex items-center gap-2 text-[10px] font-mono">
                      <button
                        type="button"
                        onClick={() => setPayFrom('WALLET')}
                        className={`flex-1 py-1.5 rounded-lg border cursor-pointer ${
                          payFrom === 'WALLET'
                            ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300 font-bold'
                            : 'bg-stone-900 border-stone-700 text-stone-400'
                        }`}
                      >
                        Cash (₦{walletNaira.toLocaleString()})
                      </button>
                      <button
                        type="button"
                        onClick={() => setPayFrom('BANK')}
                        className={`flex-1 py-1.5 rounded-lg border cursor-pointer ${
                          payFrom === 'BANK'
                            ? 'bg-sky-500/20 border-sky-400 text-sky-300 font-bold'
                            : 'bg-stone-900 border-stone-700 text-stone-400'
                        }`}
                      >
                        Bank POS (₦{bankBalanceNaira.toLocaleString()})
                      </button>
                    </div>
                    {phoneRooted ? (
                      <div className="p-2.5 rounded-xl bg-emerald-500/15 border border-emerald-400/40 text-emerald-200 text-xs font-mono flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 shrink-0" />
                        <span>Phone already rooted! Open Phone → Underground / App Drawer to install EkoDarkNet.</span>
                      </div>
                    ) : (
                      <button
                        type="button"
                        disabled={!onRootPhone}
                        onClick={() => {
                          if (!onRootPhone) return;
                          const res = onRootPhone(payFrom);
                          setFeedback(res.msg);
                        }}
                        className="w-full py-2.5 rounded-xl bg-cyan-400 hover:bg-cyan-300 text-stone-950 font-black text-xs cursor-pointer flex items-center justify-center gap-2"
                      >
                        <Smartphone className="w-4 h-4" />
                        <span>Root Phone Now (₦{PHONE_ROOT_COST_NAIRA.toLocaleString()})</span>
                      </button>
                    )}
                  </div>
                )}

                {selectedStation?.role === 'LAPTOP_DESK' && (
                  <div className="p-3.5 rounded-2xl bg-indigo-950/55 border border-indigo-400/50 space-y-2.5">
                    <div className="flex items-center gap-2 text-indigo-300 font-black text-xs">
                      <Wrench className="w-4 h-4" />
                      <span>Hardware Training, Parts &amp; Repair Clinic</span>
                    </div>
                    <p className="text-[11px] text-stone-300">
                      Learn Phone Repair (₦800k) or Laptop Repair (₦1.9M), buy DIY toolkits, replacement batteries/screens/ports, or an EyePed Pro Tablet, and fix damaged phones or laptops.
                    </p>
                    {onOpenLaptopRepair && (
                      <button
                        type="button"
                        onClick={() => {
                          onOpenLaptopRepair();
                        }}
                        className="w-full py-2 rounded-xl bg-indigo-400 hover:bg-indigo-300 text-stone-950 font-black text-xs cursor-pointer"
                      >
                        🔧 Open Repair, Training &amp; Parts Desk
                      </button>
                    )}
                  </div>
                )}

                {/* Catalog Header & Filter */}
                <div className="flex items-center justify-between gap-2 pt-1">
                  <div className="flex items-center gap-1.5 text-xs font-black text-white">
                    {isYokoya ? <Utensils className="w-4 h-4 text-orange-400" /> : <ShoppingBag className="w-4 h-4 text-amber-400" />}
                    <span>{isYokoya ? 'Swallow Menu (Eat Inside or Pack Bag)' : 'Store Shelves & Checkout'}</span>
                  </div>
                  <div className="flex items-center gap-1 text-[10px] font-mono">
                    {(['ALL', 'EDIBLE', 'BAG_GEAR'] as const).map((tab) => (
                      <button
                        key={tab}
                        type="button"
                        onClick={() => setFilterCategory(tab)}
                        className={`px-2 py-1 rounded-lg border cursor-pointer ${
                          filterCategory === tab
                            ? 'bg-amber-400 text-stone-950 border-amber-300 font-black'
                            : 'bg-stone-900 text-stone-300 border-stone-700'
                        }`}
                      >
                        {tab === 'ALL' ? 'All' : tab === 'EDIBLE' ? 'Food' : 'Gear/Bulk'}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Item List */}
                <div className="space-y-2 overflow-y-auto pr-0.5 flex-1 min-h-0">
                  {shopItems.map((item) => {
                    const canAfford = totalFunds >= item.price;
                    const packQty = item.packQuantity ?? 1;
                    const isMultiPack = packQty > 1;
                    const isEdible = !isMultiPack && (item.category === 'MEAL' || item.category === 'GROCERY');
                    return (
                      <div
                        key={item.id}
                        className="p-2.5 rounded-2xl bg-stone-900/90 border border-stone-800 flex flex-col gap-2"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2 min-w-0">
                            <span className="text-xl shrink-0">{item.icon || '🛍️'}</span>
                            <div className="min-w-0">
                              <div className="text-xs font-bold text-white truncate">{item.name}</div>
                              <div className="text-[10px] text-stone-400 line-clamp-1">{item.description}</div>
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
                                setFeedback(
                                  item.id === 'item-ac-compressor'
                                    ? `❄️ Installed ${item.name}!`
                                    : `${item.icon} Enjoyed ${item.name} inside!`
                                );
                              }}
                              className={`flex-1 py-1.5 px-2.5 rounded-xl font-mono font-black text-[10.5px] cursor-pointer ${
                                canAfford
                                  ? isYokoya
                                    ? 'bg-orange-400 hover:bg-orange-300 text-stone-950'
                                    : isBokuaa
                                    ? 'bg-yellow-400 hover:bg-yellow-300 text-blue-950'
                                    : 'bg-emerald-400 hover:bg-emerald-300 text-stone-950'
                                  : 'bg-stone-800 text-stone-500 cursor-not-allowed'
                              }`}
                            >
                              {item.id === 'item-ac-compressor'
                                ? '❄️ BUY & INSTALL'
                                : isYokoya || selectedStation?.role === 'DINING'
                                ? '🍽️ DINE IN & EAT'
                                : 'EAT / DRINK NOW'}
                            </button>
                          )}
                          <button
                            type="button"
                            disabled={!canAfford}
                            onClick={() => {
                              onBuyShopItem(item, false);
                              setFeedback(`🛍️ Added ${item.name} to bag!`);
                            }}
                            className={`flex-1 py-1.5 px-2.5 rounded-xl font-mono font-bold text-[10.5px] cursor-pointer ${
                              canAfford
                                ? 'bg-stone-800 hover:bg-stone-700 text-white border border-stone-700'
                                : 'bg-stone-900 text-stone-600 cursor-not-allowed'
                            }`}
                          >
                            {isMultiPack ? `PACK ${packQty} PCS TO BAG` : isYokoya ? 'PACK TAKEAWAY' : 'SAVE TO BAG'}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </>
            )}

            {office && (
              <div className="space-y-3">
                <div className="p-3.5 rounded-2xl bg-indigo-950/60 border border-indigo-400/50 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-indigo-300 font-black text-xs">
                      <Building2 className="w-4 h-4" />
                      <span>{selectedStation?.label || office.name}</span>
                    </div>
                    <span
                      className={`px-2 py-0.5 rounded-md text-[9.5px] font-mono font-black ${
                        currentLease
                          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/40'
                          : 'bg-amber-500/20 text-amber-300 border border-amber-400/40'
                      }`}
                    >
                      {currentLease ? 'LEASED' : `₦${office.monthlyRentNaira.toLocaleString()}/MO`}
                    </span>
                  </div>
                  <p className="text-[11px] text-stone-300">{office.description}</p>

                  {selectedStation?.role === 'STAFF_DESK' && (
                    <div className="p-2.5 rounded-xl bg-stone-900/90 border border-white/10 text-xs">
                      {selectedStation.staff ? (
                        <div className="flex items-center justify-between gap-2">
                          <div>
                            <div className="font-bold text-white">
                              {selectedStation.staff.avatar} {selectedStation.staff.name}
                            </div>
                            <div className="text-[10px] text-stone-400">
                              {selectedStation.staff.role} · Salary ₦{selectedStation.staff.dailySalaryNaira.toLocaleString()}/d · Boost +₦{selectedStation.staff.dailyRevenueBoostNaira.toLocaleString()}/d
                            </div>
                          </div>
                          <span className="text-emerald-300 font-mono text-[10px] font-bold">
                            Morale {selectedStation.staff.morale}%
                          </span>
                        </div>
                      ) : (
                        <div className="text-stone-400 text-[11px]">
                          This workstation is open. Open <span className="text-indigo-300 font-bold">MyBiz</span> to hire NPC specialists for this branch.
                        </div>
                      )}
                    </div>
                  )}

                  {!currentLease ? (
                    <div className="space-y-2 pt-1">
                      <div className="flex items-center gap-2 text-[10px] font-mono">
                        <button
                          type="button"
                          onClick={() => setPayFrom('BANK')}
                          className={`flex-1 py-1.5 rounded-lg border cursor-pointer ${
                            payFrom === 'BANK'
                              ? 'bg-sky-500/20 border-sky-400 text-sky-300 font-bold'
                              : 'bg-stone-900 border-stone-700 text-stone-400'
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
                              : 'bg-stone-900 border-stone-700 text-stone-400'
                          }`}
                        >
                          Cash (₦{walletNaira.toLocaleString()})
                        </button>
                      </div>
                      <button
                        type="button"
                        disabled={!onLeaseOffice}
                        onClick={() => {
                          if (!onLeaseOffice) return;
                          const res = onLeaseOffice(office.id, payFrom);
                          setFeedback(res.msg);
                        }}
                        className="w-full py-2.5 rounded-xl bg-indigo-400 hover:bg-indigo-300 text-stone-950 font-black text-xs cursor-pointer"
                      >
                        🏢 Lease Office Suite (₦{office.monthlyRentNaira.toLocaleString()}/mo)
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-2 pt-1">
                      <div className="grid grid-cols-2 gap-2 text-[10.5px] font-mono">
                        <div className="p-2 rounded-xl bg-stone-900/90 border border-white/10">
                          <div className="text-stone-400">Next Rent Due</div>
                          <div className="font-bold text-amber-300">Day {currentLease.nextRentDueDay}</div>
                        </div>
                        <div className="p-2 rounded-xl bg-stone-900/90 border border-white/10">
                          <div className="text-stone-400">Assigned Staff</div>
                          <div className="font-bold text-emerald-300">
                            {staffAtOffice.length} / {office.deskCapacity} Desks
                          </div>
                        </div>
                      </div>
                      {companiesAtOffice.length > 0 && (
                        <div className="p-2.5 rounded-xl bg-stone-900/90 border border-emerald-500/30 text-[11px] space-y-2">
                          <div className="font-bold text-emerald-300">Registered Branch HQ &amp; NPC Sales Desk</div>
                          {companiesAtOffice.map((c) => {
                            const washRec = c.washMonthKey === currentMonthKey ? c.monthlyWashCount || 0 : 0;
                            const hasBranchStaff = staffAtOffice.length > 0;
                            const prod =
                              CBC_STORE_CATALOG.find((p) => p.category === c.category) || CBC_STORE_CATALOG[0];
                            const stockHeld = prod ? c.storeInventory?.[prod.id] || 0 : 0;
                            return (
                              <div key={c.id} className="p-2 rounded-lg bg-stone-950 border border-white/10 space-y-1.5">
                                <div className="flex items-center justify-between">
                                  <span className="font-bold text-white">{c.name}</span>
                                  <span className="font-mono text-[10px] text-amber-300">
                                    Wash: {washRec}/{CBC_MONTHLY_WASH_LIMIT}/mo · Bank ₦{c.companyBankBalanceNaira.toLocaleString()}
                                  </span>
                                </div>
                                {prod && (
                                  <div className="text-[10px] text-stone-300 flex items-center justify-between">
                                    <span>{prod.icon} {prod.name} (In stock: {stockHeld})</span>
                                    <span className="font-mono text-emerald-300">
                                      Buy ₦{prod.wholesaleNaira.toLocaleString()} → Sell ₦{prod.retailNaira.toLocaleString()}
                                    </span>
                                  </div>
                                )}
                                <div className="grid grid-cols-3 gap-1.5">
                                  <button
                                    type="button"
                                    disabled={!prod || !onBuyWholesaleStoreStock}
                                    onClick={() => {
                                      if (!prod || !onBuyWholesaleStoreStock) return;
                                      const res = onBuyWholesaleStoreStock(c.id, prod.id, 1, 'PERSONAL_BANK');
                                      setFeedback(res.msg);
                                    }}
                                    className="py-1.5 px-2 rounded-lg bg-sky-500/20 hover:bg-sky-500/35 border border-sky-400/40 text-sky-200 text-[10px] font-bold cursor-pointer"
                                  >
                                    +Stock (1)
                                  </button>
                                  <button
                                    type="button"
                                    disabled={!prod || !onResellStoreStock || !hasBranchStaff || stockHeld <= 0}
                                    onClick={() => {
                                      if (!prod || !onResellStoreStock) return;
                                      const res = onResellStoreStock(c.id, prod.id, 1, false);
                                      setFeedback(res.msg);
                                    }}
                                    className="py-1.5 px-2 rounded-lg bg-emerald-500/25 hover:bg-emerald-500/40 disabled:opacity-40 border border-emerald-400/50 text-emerald-200 text-[10px] font-bold cursor-pointer"
                                  >
                                    Sell Clean
                                  </button>
                                  <button
                                    type="button"
                                    disabled={
                                      !prod ||
                                      !onResellStoreStock ||
                                      !hasBranchStaff ||
                                      stockHeld <= 0 ||
                                      washRec >= CBC_MONTHLY_WASH_LIMIT ||
                                      laptopBtcUsd < 20
                                    }
                                    onClick={() => {
                                      if (!prod || !onResellStoreStock) return;
                                      const res = onResellStoreStock(c.id, prod.id, 1, true);
                                      setFeedback(res.msg);
                                    }}
                                    className="py-1.5 px-2 rounded-lg bg-purple-500/25 hover:bg-purple-500/40 disabled:opacity-40 border border-purple-400/50 text-purple-200 text-[10px] font-bold cursor-pointer"
                                  >
                                    Wash BTC
                                  </button>
                                </div>
                              </div>
                            );
                          })}
                          {(() => {
                            const storedRows = homeStorageBoxes.flatMap((box) =>
                              box.items
                                .map((entry) => {
                                  const itemId = extractRamazonItemId(entry.id);
                                  const spec = itemId ? RAMAZON_CATALOG.find((r) => r.id === itemId) : undefined;
                                  if (!itemId || !spec || entry.quantity <= 0) return null;
                                  return { boxId: box.id, itemId, spec, qty: entry.quantity };
                                })
                                .filter((r): r is NonNullable<typeof r> => Boolean(r))
                            );
                            if (storedRows.length === 0) return null;
                            const firstComp = companiesAtOffice[0];
                            const hasStaff = staffAtOffice.length > 0;
                            const cooldownLeft =
                              lastRamazonOfficeSaleDay > 0
                                ? Math.max(
                                    0,
                                    RAMAZON_OFFICE_SALE_COOLDOWN_DAYS - (dayNumber - lastRamazonOfficeSaleDay)
                                  )
                                : 0;
                            return (
                              <div className="p-2 rounded-lg bg-cyan-950/35 border border-cyan-500/35 space-y-1.5">
                                <div className="flex items-center justify-between text-[10px]">
                                  <span className="font-bold text-cyan-300">
                                    📦 Stored Ramazon Office Resale (+32%)
                                  </span>
                                  <span className="font-mono text-amber-300">
                                    {cooldownLeft > 0 ? `Cooldown ${cooldownLeft}d` : '1 sale / 2d ready'}
                                  </span>
                                </div>
                                {storedRows.map((row) => (
                                  <div
                                    key={`${row.boxId}-${row.itemId}`}
                                    className="flex items-center justify-between gap-2 text-[10px] bg-stone-950 px-2 py-1.5 rounded border border-white/10"
                                  >
                                    <span className="text-white truncate">
                                      {row.spec.icon} {row.spec.name} ×{row.qty} · ₦
                                      {getRamazonOfficeResellNaira(row.itemId).toLocaleString()}/u
                                    </span>
                                    <button
                                      type="button"
                                      disabled={!onSellRamazonAtOwnOffice || !hasStaff || cooldownLeft > 0}
                                      onClick={() => {
                                        if (!onSellRamazonAtOwnOffice || !firstComp) return;
                                        const res = onSellRamazonAtOwnOffice(
                                          firstComp.id,
                                          row.boxId,
                                          row.itemId,
                                          row.qty
                                        );
                                        setFeedback(res.msg);
                                      }}
                                      className="px-2 py-1 rounded bg-cyan-500 hover:bg-cyan-400 disabled:bg-stone-800 disabled:text-stone-500 text-slate-950 font-black cursor-pointer shrink-0"
                                    >
                                      Sell ×{row.qty}
                                    </button>
                                  </div>
                                ))}
                              </div>
                            );
                          })()}
                        </div>
                      )}
                    </div>
                  )}

                  {onOpenMyBiz && (
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onOpenMyBiz();
                      }}
                      className="w-full py-2 rounded-xl bg-stone-800 hover:bg-stone-700 text-indigo-200 font-bold text-xs cursor-pointer border border-indigo-400/30 flex items-center justify-center gap-2"
                    >
                      <Users className="w-3.5 h-3.5" />
                      <span>Open MyBiz HQ &amp; Hire Staff</span>
                    </button>
                  )}
                </div>

                <div className="p-3 rounded-2xl bg-stone-900/80 border border-white/10 space-y-1.5">
                  <div className="text-[11px] font-black text-stone-200 flex items-center gap-1.5">
                    <Store className="w-3.5 h-3.5 text-indigo-300" />
                    <span>Floor Directory ({office.deskCapacity} Desks)</span>
                  </div>
                  {staffAtOffice.length === 0 ? (
                    <div className="text-[11px] text-stone-400">
                      No staff stationed on this floor yet. Lease this space and hire specialists inside MyBiz so NPCs can run sales &amp; BTC washes.
                    </div>
                  ) : (
                    staffAtOffice.map((emp) => (
                      <div key={emp.id} className="flex items-center justify-between text-[11px] text-stone-200 py-1 border-b border-white/5 last:border-0">
                        <span>
                          {emp.avatar} {emp.name} ({emp.role})
                        </span>
                        <span className="font-mono text-emerald-300">Active Clerk · Sales Ready</span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}

            {biz && (() => {
              const hasOffice = leasedOffices.length > 0;
              const hasStaff = officeEmployees.length > 0;
              const opsReady = hasOffice && hasStaff;
              const washTracker = businessMonthlyWashes[biz.id];
              const usedWashes =
                washTracker && washTracker.monthKey === currentMonthKey ? washTracker.count : 0;
              const washCapHit = usedWashes >= CBC_MONTHLY_WASH_LIMIT;
              const isOwnedHere = ownedBusinesses.some((b) => b.id === biz.id);
              const isRentedHere = rentedCommercial.some((r) => r.id === biz.id);
              return (
                <div className="space-y-3">
                  <div className="p-3.5 rounded-2xl bg-emerald-950/55 border border-emerald-400/50 space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 text-emerald-300 font-black text-xs">
                        <Building2 className="w-4 h-4" />
                        <span>{selectedStation?.label || biz.name}</span>
                      </div>
                      <span className="px-2 py-0.5 rounded-md text-[9.5px] font-mono font-black bg-emerald-500/20 text-emerald-200 border border-emerald-400/40">
                        {isOwnedHere ? 'OWNED' : isRentedHere ? 'LEASED' : 'PREMISES'}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-[10.5px] font-mono">
                      <div className="p-2 rounded-xl bg-stone-900/90 border border-white/10">
                        <div className="text-stone-400">Est. Profit Per Sale</div>
                        <div className="font-black text-emerald-300">+₦{biz.dailyIncomeNaira.toLocaleString()}</div>
                      </div>
                      <div className="p-2 rounded-xl bg-stone-900/90 border border-white/10">
                        <div className="text-stone-400">Monthly BTC Washes</div>
                        <div className={`font-black ${washCapHit ? 'text-rose-300' : 'text-purple-300'}`}>
                          {usedWashes} / {CBC_MONTHLY_WASH_LIMIT} this mo
                        </div>
                      </div>
                    </div>

                    {!opsReady ? (
                      <div className="p-3 rounded-xl bg-amber-950/60 border border-amber-400/50 text-amber-200 text-xs space-y-1">
                        <div className="font-black">⚠️ Office &amp; NPC Staff Required Before Gains</div>
                        <p className="text-[11px] text-amber-100/90 leading-snug">
                          Rent an office ({leasedOffices.length}/1 leased) and hire NPC staff ({officeEmployees.length}/1 hired) in MyBiz first. NPCs execute customer sales &amp; BTC fund washing — profit is earned only after an executed sale.
                        </p>
                      </div>
                    ) : (
                      <div className="p-2.5 rounded-xl bg-stone-900/90 border border-emerald-400/35 text-[11px] text-emerald-200">
                        ✅ Lead Clerk <strong className="text-white">{officeEmployees[0].name}</strong> ({officeEmployees[0].role}) is staffed on-floor and ready to close sales &amp; process washes.
                      </div>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                      <button
                        type="button"
                        disabled={!opsReady || !onRunAgencyBusinessSale}
                        onClick={() => {
                          if (!onRunAgencyBusinessSale) return;
                          const res = onRunAgencyBusinessSale(biz.id, biz.name, biz.dailyIncomeNaira, false);
                          setFeedback(res.msg);
                        }}
                        className="py-2.5 px-3 rounded-xl bg-emerald-400 hover:bg-emerald-300 disabled:bg-stone-800 disabled:text-stone-500 text-stone-950 font-black text-xs cursor-pointer"
                      >
                        💸 Run Customer Sale (+₦{biz.dailyIncomeNaira.toLocaleString()})
                      </button>
                      <button
                        type="button"
                        disabled={!opsReady || washCapHit || laptopBtcUsd < 20 || !onRunAgencyBusinessSale}
                        onClick={() => {
                          if (!onRunAgencyBusinessSale) return;
                          const res = onRunAgencyBusinessSale(biz.id, biz.name, biz.dailyIncomeNaira, true);
                          setFeedback(res.msg);
                        }}
                        className="py-2.5 px-3 rounded-xl bg-purple-600 hover:bg-purple-500 disabled:bg-stone-800 disabled:text-stone-500 text-white font-black text-xs cursor-pointer"
                      >
                        {washCapHit
                          ? `🧼 Wash Cap Hit (${CBC_MONTHLY_WASH_LIMIT}/${CBC_MONTHLY_WASH_LIMIT})`
                          : `🧼 NPC Wash BTC (${usedWashes}/${CBC_MONTHLY_WASH_LIMIT})`}
                      </button>
                    </div>

                    <div className="text-[10px] font-mono text-stone-400 flex items-center justify-between">
                      <span>Laptop Stolen BTC Wallet: ${laptopBtcUsd.toLocaleString()}</span>
                      <span>No passive daily drip — profit only after sale</span>
                    </div>

                    {onOpenMyBiz && (
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onOpenMyBiz();
                        }}
                        className="w-full py-2 rounded-xl bg-stone-800 hover:bg-stone-700 text-emerald-200 font-bold text-xs cursor-pointer border border-emerald-400/30 flex items-center justify-center gap-2"
                      >
                        <Users className="w-3.5 h-3.5" />
                        <span>Manage Offices &amp; NPC Staff in MyBiz</span>
                      </button>
                    )}
                  </div>

                  <div className="p-3 rounded-2xl bg-stone-900/80 border border-white/10 space-y-1.5">
                    <div className="text-[11px] font-black text-stone-200 flex items-center gap-1.5">
                      <Users className="w-3.5 h-3.5 text-emerald-300" />
                      <span>Assigned NPC Operations Team ({officeEmployees.length})</span>
                    </div>
                    {officeEmployees.length === 0 ? (
                      <div className="text-[11px] text-stone-400">
                        No NPC staff hired yet. Open MyBiz → Offices &amp; HR to rent an office and hire clerks.
                      </div>
                    ) : (
                      officeEmployees.map((emp) => (
                        <div key={emp.id} className="flex items-center justify-between text-[11px] text-stone-200 py-1 border-b border-white/5 last:border-0">
                          <span>
                            {emp.avatar} {emp.name} ({emp.role})
                          </span>
                          <span className="font-mono text-emerald-300">Executes Sales &amp; BTC Wash</span>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              );
            })()}
          </div>
        </div>
      </div>
    </div>
  );
};
