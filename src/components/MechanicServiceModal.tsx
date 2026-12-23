import React, { useEffect, useRef, useState } from 'react';
import {
  Check,
  Palette,
  Shield,
  Smile,
  Sparkles,
  Thermometer,
  Wrench,
  X,
} from 'lucide-react';
import { soundEngine } from '../audio/soundEngine';
import { getDynamicRepairKitPrice, getTieredRepairCost, REPAIR_KIT_PRICE_NAIRA, REPAIR_KIT_REPAIR_PERCENT } from '../game/config';
import {
  DEALERSHIP_VEHICLE_MAP,
  isBusVehicleId,
  isThreeWheelerId,
  AC_COMPRESSOR_FAIL_THRESHOLD,
  getAcCompressorReplacementPrice,
} from '../game/dealershipData';
import { AUTO_PART_IMPORT_MAP, REPAIR_PART_MAP } from '../game/economyData';
import {
  VEHICLE_HIDDEN_STORAGE_PRICE_NAIRA,
  VEHICLE_STORAGE_MAX_ITEMS,
} from '../game/storageSystem';
import {
  AccidentRepairTask,
  BusUpgrades,
  MechanicRepairJob,
  PortStoredVehicle,
  VehicleMaintenanceState,
} from '../types/game';

interface MechanicServiceModalProps {
  workshop: {
    id: string;
    name: string;
    specialty: string;
    mechanicName?: string;
  };
  busId?: string;
  busName?: string;
  bodyColorHex?: string;
  stripeColorHex?: string;
  engineHeat: number;
  busComfort: number;
  busCondition?: number;
  upgrades: BusUpgrades;
  walletNaira: number;
  repairKitCount?: number;
  dayNumber?: number;
  maintenance?: VehicleMaintenanceState;
  isOpen: boolean;
  onClose: () => void;
  onBuyRepairKit?: (quantity: number, costNaira: number) => void;
  onRepairAccidentPart?: (partId: string, costNaira: number) => void;
  onRepairAC?: (costNaira: number, mode?: 'RECHARGE' | 'REPLACE_COMPRESSOR') => void;
  onMonthlyService?: (costNaira: number) => void;
  onReplaceEngine?: (costNaira: number) => void;
  hasHiddenStorageInstalled?: boolean;
  vehicleStorageUsed?: number;
  onInstallHiddenStorage?: () => { ok: boolean; msg: string };
  streetHeat?: number;
  onResprayVehicleClearHeat?: (payFrom?: 'WALLET' | 'BANK') => { ok: boolean; msg: string };
  bankBalanceNaira?: number;
  ownedAutoParts?: Record<string, number>;
  accidentRepairTasks?: AccidentRepairTask[];
  mechanicRepairJobs?: MechanicRepairJob[];
  portStoredVehicles?: PortStoredVehicle[];
  hasIslandDealership?: boolean;
  onBuyAutoPartLocal?: (partId: string, payFrom: 'WALLET' | 'BANK') => { ok: boolean; msg: string };
  onStartMechanicWeekRepair?: (taskId: string, payFrom: 'WALLET' | 'BANK') => { ok: boolean; msg: string };
  onClaimMechanicVehicle?: (
    jobId: string,
    destination: 'EQUIP' | 'GARAGE' | 'ISLAND_DEALERSHIP'
  ) => { ok: boolean; msg: string };
  onServiceApplied: (params: {
    newHeat?: number;
    newComfort?: number;
    newCondition?: number;
    newUpgrades?: Partial<BusUpgrades>;
    newBodyColorHex?: string;
    newStripeColorHex?: string;
    costNaira: number;
    serviceName: string;
  }) => void;
  isStoryMechanicIntro?: boolean;
  onCompleteStoryMechanicIntro?: () => void;
}

const BODY_PAINTS = [
  { name: 'Lagos Yellow', hex: '#facc15' },
  { name: 'Molue Amber', hex: '#f59e0b' },
  { name: 'Emerald Lagos', hex: '#16a34a' },
  { name: 'BRT Sky Blue', hex: '#0284c7' },
  { name: 'Fire Crimson', hex: '#dc2626' },
  { name: 'Royal Purple', hex: '#7c3aed' },
  { name: 'Midnight Matte', hex: '#27272a' },
  { name: 'Pearl White', hex: '#f8fafc' },
];

const STRIPE_COLORS = [
  { name: 'Matte Black', hex: '#111317' },
  { name: 'Racing White', hex: '#f8fafc' },
  { name: 'Danfo Gold', hex: '#facc15' },
  { name: 'Crimson Stripe', hex: '#dc2626' },
  { name: 'Emerald Green', hex: '#15803d' },
  { name: 'Electric Blue', hex: '#2563eb' },
];

const BODY_PAINT_COST = 1500;
const STRIPE_PAINT_COST = 800;

export const MechanicServiceModal: React.FC<MechanicServiceModalProps> = ({
  workshop,
  busId = 'KEKE_NAPEP',
  busName = 'Vehicle',
  bodyColorHex = '#facc15',
  stripeColorHex = '#111317',
  engineHeat,
  busComfort,
  busCondition = 75,
  upgrades,
  walletNaira,
  repairKitCount = 0,
  dayNumber = 1,
  maintenance,
  isOpen,
  onClose,
  onBuyRepairKit,
  onRepairAccidentPart,
  onRepairAC,
  onMonthlyService,
  onReplaceEngine,
  hasHiddenStorageInstalled = false,
  vehicleStorageUsed = 0,
  onInstallHiddenStorage,
  streetHeat = 0,
  onResprayVehicleClearHeat,
  bankBalanceNaira = 0,
  ownedAutoParts = {},
  accidentRepairTasks = [],
  mechanicRepairJobs = [],
  hasIslandDealership = false,
  onBuyAutoPartLocal,
  onStartMechanicWeekRepair,
  onClaimMechanicVehicle,
  onServiceApplied,
  isStoryMechanicIntro = false,
  onCompleteStoryMechanicIntro,
}) => {
  const [activeTab, setActiveTab] = useState<'REPAIRS' | 'BODYWORK'>('REPAIRS');
  const [partPayFrom, setPartPayFrom] = useState<'WALLET' | 'BANK'>('WALLET');
  const [activeMessage, setActiveMessage] = useState<string | null>(null);
  const [isServicing, setIsServicing] = useState<boolean>(false);
  const [draftBodyColor, setDraftBodyColor] = useState<string>(bodyColorHex || '#facc15');
  const [draftStripeColor, setDraftStripeColor] = useState<string>(stripeColorHex || '#111317');
  const serviceTimerRef = useRef<number | null>(null);
  const isMountedRef = useRef<boolean>(true);
  const isOpenRef = useRef<boolean>(isOpen);
  isOpenRef.current = isOpen;

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      if (serviceTimerRef.current !== null) {
        window.clearTimeout(serviceTimerRef.current);
        serviceTimerRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (!isOpen && serviceTimerRef.current !== null) {
      window.clearTimeout(serviceTimerRef.current);
      serviceTimerRef.current = null;
      setIsServicing(false);
    }
    if (isOpen) {
      setDraftBodyColor(bodyColorHex || '#facc15');
      setDraftStripeColor(stripeColorHex || '#111317');
      setIsServicing(false);
    }
  }, [isOpen, bodyColorHex, stripeColorHex]);

  if (!isOpen) return null;

  const safeUpgrades: BusUpgrades = {
    dualRadiatorFan: Boolean(upgrades?.dualRadiatorFan),
    offroadSuspension: Boolean(upgrades?.offroadSuspension),
    roofMegaSpeakers: Boolean(upgrades?.roofMegaSpeakers),
    heavyBullBar: Boolean(upgrades?.heavyBullBar),
    customUnderglow: Boolean(upgrades?.customUnderglow),
    musicalHorn: Boolean(upgrades?.musicalHorn),
  };
  const safeEngineHeat = Number.isFinite(engineHeat) ? Math.max(0, engineHeat) : 25;
  const safeBusComfort = Number.isFinite(busComfort) ? Math.max(0, Math.min(100, busComfort)) : 80;
  const safeWalletNaira = Number.isFinite(walletNaira) ? Math.max(0, walletNaira) : 0;
  const activeVehiclePriceNaira = DEALERSHIP_VEHICLE_MAP[busId]?.priceNaira || 0;
  const dynamicRepairKitPrice = getDynamicRepairKitPrice(activeVehiclePriceNaira, dayNumber || 1);
  const tieredFullRepairCost = getTieredRepairCost(activeVehiclePriceNaira, Math.max(5, 100 - (busCondition ?? 100)));
  void REPAIR_KIT_PRICE_NAIRA;
  void tieredFullRepairCost;
  const safeDayNumber = Number.isFinite(dayNumber) ? Math.max(1, dayNumber) : 1;
  const safeRepairKitCount = Number.isFinite(repairKitCount) ? Math.max(0, repairKitCount) : 0;

  const vehSpec = DEALERSHIP_VEHICLE_MAP[busId];
  const maxCondition = Math.max(
    100,
    Number.isFinite(vehSpec?.maxDurability) ? Number(vehSpec!.maxDurability) : 100
  );
  const rawCondition = Number.isFinite(busCondition) ? Math.max(0, busCondition) : maxCondition;
  const safeCondition = Math.min(maxCondition, rawCondition);
  const conditionPct = Math.max(
    0,
    Math.min(100, Math.round((safeCondition / maxCondition) * 100))
  );
  const fullRepairCost = Math.max(400, Math.round((100 - conditionPct) * 10));

  const isKeke = isThreeWheelerId(busId);
  const isCar = !isKeke && !isBusVehicleId(busId);
  const bodyColorChanged = draftBodyColor.toLowerCase() !== (bodyColorHex || '#facc15').toLowerCase();
  const stripeColorChanged = draftStripeColor.toLowerCase() !== (stripeColorHex || '#111317').toLowerCase();

  const handleApplyService = (
    name: string,
    cost: number,
    action: () => {
      newHeat?: number;
      newComfort?: number;
      newCondition?: number;
      newUpgrades?: Partial<BusUpgrades>;
      newBodyColorHex?: string;
      newStripeColorHex?: string;
    }
  ) => {
    const safeCost = Number.isFinite(cost) ? Math.max(0, Math.round(cost)) : 0;
    if (safeWalletNaira < safeCost || isServicing) return;

    setIsServicing(true);
    try {
      soundEngine.playCoin();
    } catch {}

    if (serviceTimerRef.current !== null) {
      window.clearTimeout(serviceTimerRef.current);
    }
    serviceTimerRef.current = window.setTimeout(() => {
      serviceTimerRef.current = null;
      if (!isMountedRef.current || !isOpenRef.current) return;
      try {
        try {
          soundEngine.playCoin();
        } catch {}
        const updates = action() || {};
        onServiceApplied({
          ...updates,
          costNaira: safeCost,
          serviceName: name,
        });
        if (isStoryMechanicIntro) {
          onCompleteStoryMechanicIntro?.();
        }
        setActiveMessage(`“Sharp! ${name} complete! Your ${busName} dey shine and sound sweet!”`);
      } catch (err) {
        console.error('Mechanic service failed safely:', err);
        setActiveMessage('“E be like say spanner slip small — try tap that repair again.”');
      } finally {
        if (isMountedRef.current) {
          setIsServicing(false);
        }
      }
    }, 650);
  };

  const previewBodyColor = (activeTab === 'BODYWORK' ? draftBodyColor : bodyColorHex) || '#facc15';
  const previewStripeColor = (activeTab === 'BODYWORK' ? draftStripeColor : stripeColorHex) || '#111317';
  const engineHealth = Number.isFinite(maintenance?.engineHealth)
    ? Math.max(0, Math.min(100, Number(maintenance!.engineHealth)))
    : 100;
  const lastServicedDay = Number.isFinite(maintenance?.lastServicedDay)
    ? Number(maintenance!.lastServicedDay)
    : 1;
  const daysSinceService = Math.max(0, safeDayNumber - lastServicedDay);
  const serviceOverdue = daysSinceService >= 180;
  const mileageKm = Number.isFinite(maintenance?.mileageKm)
    ? Math.max(0, Number(maintenance!.mileageKm))
    : 0;
  const isEngineKnocked = Boolean(maintenance?.engineKnocked);
  const hasFactoryAC = vehSpec?.hasAC !== false;
  const acWorking = maintenance?.acWorking !== false;
  const damagedParts = Array.isArray(maintenance?.damagedParts)
    ? maintenance!.damagedParts.filter((p): p is string => typeof p === 'string' && p.length > 0)
    : [];
  const engineReplaceCost = Number.isFinite(vehSpec?.enginePriceNaira)
    ? Number(vehSpec!.enginePriceNaira)
    : 350000;
  const engineInLocalStock = vehSpec?.engineLocalStock !== false;
  const isSmoking = conditionPct <= 30 || safeEngineHeat > 82 || engineHealth <= 20 || isEngineKnocked;

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-3 sm:p-4 bg-black/85 pointer-events-auto">
      <div className="relative w-full max-w-lg bg-stone-950 border border-sky-400/70 rounded-2xl p-4 sm:p-5 shadow-[0_24px_60px_rgba(0,0,0,0.95)] flex flex-col text-stone-100 font-sans max-h-[92vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-stone-800">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-11 h-11 rounded-xl bg-sky-500/15 border border-sky-400/40 flex items-center justify-center shrink-0">
              <Wrench className="w-5 h-5 text-sky-400" />
            </div>
            <div className="min-w-0">
              <h3 className="text-sm sm:text-base font-black font-['Bungee'] text-sky-400 truncate">
                {workshop.name}
              </h3>
              <p className="text-[10px] font-mono text-stone-400 truncate">
                {workshop.mechanicName ? `${workshop.mechanicName} · ${workshop.specialty}` : workshop.specialty}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-stone-800 hover:bg-stone-700 active:scale-95 text-stone-300 flex items-center justify-center border border-stone-700 transition cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Story Mission Day-1 Free Keke Inspection */}
        {isStoryMechanicIntro && (
          <div className="mt-3 p-3 rounded-xl bg-amber-500/15 border-2 border-amber-400/70 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
            <div>
              <div className="text-[11px] font-['Bungee'] text-amber-300">
                🔧 STORY MISSION · BROTHER CHINEDU REFERRAL
              </div>
              <p className="text-[11px] text-amber-100/90 mt-0.5 leading-snug">
                Complete Baba Suwe&apos;s free Day-1 Keke inspection (or apply any repair) before heading to KonOil Fuel Station.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                try { soundEngine.playUpgradeChime(); } catch {}
                // One-time reward: 1 free first-time repair + 1 free repair kit
                onServiceApplied({ newCondition: 100, newHeat: 30, costNaira: 0, serviceName: 'Free First-Time Story Repair' });
                onBuyRepairKit?.(1, 0);
                setActiveMessage('“Keke repaired FREE + 1 Free Repair Kit in your bag! Next stop: Park Chairman / KonOil Fuel Station!”');
                onCompleteStoryMechanicIntro?.();
              }}
              className="min-h-[40px] px-3.5 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-stone-950 font-['Bungee'] text-[11px] shrink-0 cursor-pointer shadow"
            >
              COMPLETE FREE CHECKUP
            </button>
          </div>
        )}

        {/* Hydraulic Lift Bay Visual Scene */}
        <div className="mt-3 relative rounded-2xl bg-gradient-to-b from-slate-900 via-stone-900 to-stone-950 border border-stone-800 p-3 overflow-hidden">
          <div className="flex items-center justify-between text-[10px] font-mono mb-1.5">
            <span className="text-sky-300 font-bold tracking-wider uppercase">
              BAY 01 • LIFTS &amp; ODOMETER: {mileageKm.toFixed(1)} KM
            </span>
            <span className="text-amber-300 font-bold truncate max-w-[160px]">{busName}</span>
          </div>

          <svg viewBox="0 0 380 128" className="w-full h-28 sm:h-32 block">
            <defs>
              <linearGradient id="mechBayGlow" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.22" />
                <stop offset="100%" stopColor="#0c0a09" stopOpacity="0" />
              </linearGradient>
              <linearGradient id="mechFloor" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#292524" />
                <stop offset="100%" stopColor="#09090b" />
              </linearGradient>
            </defs>

            {/* Concrete Bay Wall & LED Light Cone */}
            <rect x="0" y="0" width="380" height="106" fill="#0f172a" opacity="0.55" />
            <polygon points="90,14 290,14 345,108 35,108" fill="url(#mechBayGlow)" />

            {/* Overhead Shop LED Fixture */}
            <rect x="86" y="7" width="208" height="7" rx="3" fill="#334155" stroke="#475569" strokeWidth="1" />
            <rect x="94" y="10" width="192" height="4" rx="2" fill="#e0f2fe" />

            {/* Workshop Floor & Safety Hazard Strip */}
            <rect x="0" y="106" width="380" height="22" fill="url(#mechFloor)" />
            <rect x="34" y="106" width="312" height="3" fill="#facc15" opacity="0.5" />

            {/* Red Rolling Tool Chest (Left) & Air Compressor (Right) */}
            <rect x="12" y="66" width="32" height="40" rx="2" fill="#991b1b" stroke="#450a0a" strokeWidth="1.5" />
            <line x1="15" y1="75" x2="41" y2="75" stroke="#fca5a5" strokeWidth="1.5" opacity="0.5" />
            <line x1="15" y1="84" x2="41" y2="84" stroke="#fca5a5" strokeWidth="1.5" opacity="0.5" />
            <line x1="15" y1="93" x2="41" y2="93" stroke="#fca5a5" strokeWidth="1.5" opacity="0.5" />

            <rect x="336" y="70" width="28" height="36" rx="6" fill="#0284c7" stroke="#0c4a6e" strokeWidth="1.5" />
            <rect x="342" y="58" width="16" height="12" rx="2" fill="#334155" />

            {/* 2-Post Hydraulic Lift Columns */}
            <rect x="70" y="18" width="11" height="88" rx="1.5" fill="#1d4ed8" stroke="#1e3a8a" strokeWidth="1.5" />
            <rect x="64" y="102" width="23" height="5" rx="1" fill="#475569" />
            <rect x="299" y="18" width="11" height="88" rx="1.5" fill="#1d4ed8" stroke="#1e3a8a" strokeWidth="1.5" />
            <rect x="293" y="102" width="23" height="5" rx="1" fill="#475569" />

            {/* Hydraulic Lift Arms */}
            <rect x="81" y="84" width="44" height="5" rx="1.5" fill="#eab308" />
            <rect x="255" y="84" width="44" height="5" rx="1.5" fill="#eab308" />

            {/* Engine Smoke Puffs when damaged or overheating */}
            {isSmoking && (
              <g opacity="0.55">
                <circle cx="256" cy="40" r="7" fill="#a8a29e" />
                <circle cx="268" cy="30" r="10" fill="#d6d3d1" />
                <circle cx="282" cy="22" r="8" fill="#78716c" />
              </g>
            )}

            {/* Active Vehicle Mounted on Hydraulic Lift */}
            <g transform="translate(118, 22)">
              {isKeke ? (
                <g>
                  <path d="M22 20 C30 8, 102 8, 114 22 L112 27 L22 27 Z" fill="#1c1917" stroke="#09090b" strokeWidth="2" />
                  <line x1="26" y1="25" x2="26" y2="50" stroke="#18181b" strokeWidth="3" />
                  <line x1="74" y1="23" x2="74" y2="50" stroke="#18181b" strokeWidth="2.5" />
                  <line x1="110" y1="23" x2="104" y2="48" stroke="#18181b" strokeWidth="3" />
                  <rect x="20" y="36" width="56" height="22" rx="4" fill={previewBodyColor} stroke="#09090b" strokeWidth="2" />
                  <path d="M74 42 L112 38 L118 56 L74 58 Z" fill={previewBodyColor} stroke="#09090b" strokeWidth="2" />
                  <rect x="21" y="43" width="54" height="3.5" fill={previewStripeColor} />
                  <rect x="21" y="49" width="54" height="3.5" fill={previewStripeColor} />
                  <line x1="103" y1="25" x2="112" y2="39" stroke="#93c5fd" strokeWidth="3" />
                  {safeUpgrades.roofMegaSpeakers && <rect x="30" y="8" width="16" height="5" rx="1.5" fill="#e2e8f0" />}
                  {safeUpgrades.heavyBullBar && <rect x="116" y="46" width="5" height="11" rx="1.5" fill="#e2e8f0" />}
                  {safeUpgrades.customUnderglow && <rect x="28" y="62" width="84" height="3.5" rx="1.5" fill="#f59e0b" />}
                  <circle cx="38" cy="59" r="9" fill="#18181b" stroke="#e2e8f0" strokeWidth="2.5" />
                  <circle cx="38" cy="59" r="3.5" fill="#e2e8f0" />
                  <circle cx="108" cy="59" r="9" fill="#18181b" stroke="#e2e8f0" strokeWidth="2.5" />
                  <circle cx="108" cy="59" r="3.5" fill="#e2e8f0" />
                </g>
              ) : isCar ? (
                <g>
                  <path d="M14 38 L34 22 L92 22 L116 36 L130 40 L130 56 L12 56 Z" fill={previewBodyColor} stroke="#09090b" strokeWidth="2" />
                  <rect x="38" y="26" width="48" height="12" rx="2" fill="#93c5fd" opacity="0.85" />
                  <rect x="14" y="44" width="114" height="4" fill={previewStripeColor} />
                  {safeUpgrades.roofMegaSpeakers && <rect x="52" y="16" width="20" height="5" rx="1.5" fill="#e2e8f0" />}
                  {safeUpgrades.heavyBullBar && <rect x="128" y="42" width="5" height="13" rx="1.5" fill="#e2e8f0" />}
                  {safeUpgrades.customUnderglow && <rect x="20" y="62" width="100" height="3.5" rx="1.5" fill="#f59e0b" />}
                  <circle cx="34" cy="58" r="10" fill="#18181b" stroke="#e2e8f0" strokeWidth="2.5" />
                  <circle cx="34" cy="58" r="4" fill="#94a3b8" />
                  <circle cx="106" cy="58" r="10" fill="#18181b" stroke="#e2e8f0" strokeWidth="2.5" />
                  <circle cx="106" cy="58" r="4" fill="#94a3b8" />
                </g>
              ) : (
                <g>
                  <rect x="10" y="16" width="122" height="43" rx="7" fill={previewBodyColor} stroke="#09090b" strokeWidth="2" />
                  <rect x="22" y="10" width="84" height="5" rx="2" fill="#64748b" />
                  <rect x="18" y="21" width="24" height="13" rx="2" fill="#93c5fd" opacity="0.85" />
                  <rect x="46" y="21" width="24" height="13" rx="2" fill="#93c5fd" opacity="0.85" />
                  <rect x="74" y="21" width="24" height="13" rx="2" fill="#93c5fd" opacity="0.85" />
                  <rect x="102" y="21" width="22" height="13" rx="2" fill="#93c5fd" opacity="0.85" />
                  <rect x="10" y="38" width="122" height="4" fill={previewStripeColor} />
                  <rect x="10" y="45" width="122" height="4" fill={previewStripeColor} />
                  {safeUpgrades.roofMegaSpeakers && <rect x="92" y="4" width="16" height="6" rx="1.5" fill="#e2e8f0" />}
                  {safeUpgrades.heavyBullBar && <rect x="130" y="37" width="5" height="19" rx="1.5" fill="#e2e8f0" />}
                  {safeUpgrades.customUnderglow && <rect x="20" y="64" width="102" height="3.5" rx="1.5" fill="#f59e0b" />}
                  <circle cx="34" cy="60" r="10" fill="#18181b" stroke="#e2e8f0" strokeWidth="2.5" />
                  <circle cx="34" cy="60" r="4" fill="#94a3b8" />
                  <circle cx="106" cy="60" r="10" fill="#18181b" stroke="#e2e8f0" strokeWidth="2.5" />
                  <circle cx="106" cy="60" r="4" fill="#94a3b8" />
                </g>
              )}
            </g>
          </svg>

          {/* Mechanic Note Strip */}
          <div className="mt-1.5 pt-2 border-t border-stone-800/80 flex items-center gap-2.5 text-[11px]">
            <span className="text-lg shrink-0">👨🏾‍🔧</span>
            <p className="text-stone-300 leading-snug">
              <strong className="text-sky-300 font-mono">
                {workshop.mechanicName || 'Chief Mechanic'}:{' '}
              </strong>
              {activeMessage || '“Engine tune, respray, bull-bar or neon underglow — we run am clean!”'}
            </p>
          </div>
        </div>

        {/* Vehicle Condition Diagnostics */}
        <div className="mt-3 grid grid-cols-4 gap-1.5 p-2.5 bg-stone-900 border border-stone-800 rounded-xl text-center font-mono">
          <div className="p-1">
            <span className="text-[9px] text-stone-400 flex items-center justify-center gap-1">
              <Thermometer className="w-3 h-3 text-sky-400" />
              HEAT
            </span>
            <span
              className={`text-sm font-black tabular-nums ${
                safeEngineHeat > 80 ? 'text-rose-400' : safeEngineHeat > 50 ? 'text-amber-400' : 'text-sky-300'
              }`}
            >
              {safeEngineHeat.toFixed(0)}°C
            </span>
            <span className="text-[8px] text-stone-500 block">
              {safeEngineHeat > 80 ? 'OVERHEAT' : 'NOMINAL'}
            </span>
          </div>

          <div className="p-1 border-l border-stone-800">
            <span className="text-[9px] text-stone-400 flex items-center justify-center gap-1">
              <Wrench className="w-3 h-3 text-emerald-400" />
              HEALTH
            </span>
            <span
              className={`text-sm font-black tabular-nums ${
                conditionPct <= 30 ? 'text-rose-400' : conditionPct < 65 ? 'text-amber-400' : 'text-emerald-400'
              }`}
            >
              {conditionPct}%
            </span>
            <span className="text-[8px] text-stone-500 block">
              {conditionPct <= 30 ? 'CRITICAL' : 'CHASSIS OK'}
            </span>
          </div>

          <div className="p-1 border-x border-stone-800">
            <span className="text-[9px] text-stone-400 flex items-center justify-center gap-1">
              <Smile className="w-3 h-3 text-emerald-400" />
              COMFORT
            </span>
            <span className="text-sm font-black text-emerald-400 tabular-nums">
              {safeBusComfort.toFixed(0)}%
            </span>
            <span className="text-[8px] text-stone-500 block">
              {safeBusComfort < 40 ? 'ROUGH' : 'SMOOTH'}
            </span>
          </div>

          <div className="p-1">
            <span className="text-[9px] text-stone-400 flex items-center justify-center gap-1">
              <Shield className="w-3 h-3 text-amber-400" />
              CASH
            </span>
            <span className="text-sm font-black text-amber-400 tabular-nums">
              ₦{safeWalletNaira.toLocaleString()}
            </span>
            <span className="text-[8px] text-stone-500 block">WALLET</span>
          </div>
        </div>

        {/* Workshop Section Tabs */}
        <div className="mt-3 grid grid-cols-2 gap-2 p-1 bg-stone-900 border border-stone-800 rounded-xl">
          <button
            type="button"
            onClick={() => setActiveTab('REPAIRS')}
            className={`py-2 px-3 rounded-lg text-[11px] font-black font-['Bungee'] flex items-center justify-center gap-1.5 transition whitespace-nowrap cursor-pointer ${
              activeTab === 'REPAIRS'
                ? 'bg-sky-500 text-stone-950 shadow'
                : 'text-stone-400 hover:text-stone-200'
            }`}
          >
            <Wrench className="w-3.5 h-3.5" />
            <span>REPAIRS &amp; ENGINE</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('BODYWORK')}
            className={`py-2 px-3 rounded-lg text-[11px] font-black font-['Bungee'] flex items-center justify-center gap-1.5 transition whitespace-nowrap cursor-pointer ${
              activeTab === 'BODYWORK'
                ? 'bg-amber-400 text-stone-950 shadow'
                : 'text-stone-400 hover:text-stone-200'
            }`}
          >
            <Palette className="w-3.5 h-3.5" />
            <span>CUSTOM BODYWORK</span>
          </button>
        </div>

        {activeTab === 'REPAIRS' ? (
          <div className="mt-3 flex flex-col gap-2">
            {/* Engine Knocked Out Alert & Replacement */}
            {isEngineKnocked && (
              <div className="p-3.5 bg-rose-950/70 border-2 border-rose-500 rounded-xl space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <div className="text-xs font-black font-['Bungee'] text-rose-300">
                      💥 ENGINE KNOCKED OUT ({Math.round(engineHealth)}%)
                    </div>
                    <div className="text-[11px] text-rose-200 mt-0.5">
                      {engineInLocalStock
                        ? 'Your engine block seized due to missed 6-month servicing. Install a fresh engine here!'
                        : 'Rare import engine is OUT OF STOCK in Ladipo! Order a Replacement Engine via the Car Import app on your Phone & clear at Apapa Port.'}
                    </div>
                  </div>
                </div>
                {engineInLocalStock ? (
                  <button
                    type="button"
                    disabled={safeWalletNaira < engineReplaceCost || isServicing || !onReplaceEngine}
                    onClick={() => {
                      if (!onReplaceEngine || safeWalletNaira < engineReplaceCost || isServicing) return;
                      try { soundEngine.playUpgradeChime(); } catch {}
                      onReplaceEngine(engineReplaceCost);
                      setActiveMessage(`“Brand new engine dropped in cleanly! Remember to service every 6 months (180 days)!”`);
                    }}
                    className="w-full py-2 px-3 bg-rose-500 hover:bg-rose-400 disabled:opacity-35 text-white font-black text-xs font-['Bungee'] rounded-lg cursor-pointer"
                  >
                    ₦{engineReplaceCost.toLocaleString()} • DROP IN NEW ENGINE
                  </button>
                ) : (
                  <div className="p-2 rounded-lg bg-stone-950 border border-cyan-400/40 text-cyan-300 text-[10px] font-mono font-bold text-center">
                    🚢 IMPORT REQUIRED: Phone → Car Import App → Replacement Engine → Apapa Wharf
                  </div>
                )}
              </div>
            )}

            {/* 6-Month (180-Day) Engine Service */}
            <div
              className={`p-3 rounded-xl border flex items-center justify-between gap-3 ${
                serviceOverdue || engineHealth < 65
                  ? 'bg-amber-950/40 border-amber-400/70'
                  : 'bg-stone-900/90 border-stone-800'
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-9 h-9 rounded-lg bg-amber-500/20 text-amber-300 border border-amber-400/40 flex items-center justify-center text-lg shrink-0">
                  🛢️
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-bold text-white flex items-center gap-1.5 flex-wrap">
                    <span>6-Month Engine Oil &amp; Filter Service</span>
                    <span
                      className={`px-1.5 py-0.5 rounded text-[9px] font-mono font-black ${
                        serviceOverdue
                          ? 'bg-rose-500/20 text-rose-300 border border-rose-400/40'
                          : 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/40'
                      }`}
                    >
                      Engine {Math.round(engineHealth)}% · {daysSinceService}d / 180d
                    </span>
                  </div>
                  <div className="text-[10px] text-stone-400">
                    Service every 6 months (180 days) so engine health stays strong and never knocks out! Odometer: {mileageKm.toFixed(1)} km.
                  </div>
                </div>
              </div>
              <button
                type="button"
                disabled={isEngineKnocked || safeWalletNaira < 6500 || isServicing || !onMonthlyService || (engineHealth >= 98 && daysSinceService < 15)}
                onClick={() => {
                  if (!onMonthlyService || safeWalletNaira < 6500 || isServicing) return;
                  try { soundEngine.playUpgradeChime(); } catch {}
                  onMonthlyService(6500);
                  setActiveMessage(`“Full synthetic oil & plug service done! Engine health restored for the next 6 months (180 days)!”`);
                }}
                className="py-1.5 px-3 bg-amber-400 hover:bg-amber-300 disabled:opacity-35 text-stone-950 font-black text-[10px] font-['Bungee'] rounded-lg shrink-0 cursor-pointer"
              >
                {engineHealth >= 98 && daysSinceService < 15 ? 'SERVICED' : '₦6,500 • SERVICE'}
              </button>
            </div>

            {/* Accidented Car Tasks & 1-Week Restoration Bay */}
            {(accidentRepairTasks.some((t) => t.status !== 'COMPLETED') ||
              mechanicRepairJobs.length > 0) && (
              <div className="p-3 bg-gradient-to-b from-rose-950/45 to-stone-900 border border-rose-500/50 rounded-xl space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="text-xs font-black font-['Bungee'] text-rose-300">
                    🛠️ ACCIDENT RESTORATION &amp; 1-WEEK BAY
                  </div>
                  <div className="flex items-center gap-1 text-[9.5px] font-mono">
                    <button
                      type="button"
                      onClick={() => setPartPayFrom('WALLET')}
                      className={`px-2 py-0.5 rounded cursor-pointer ${
                        partPayFrom === 'WALLET'
                          ? 'bg-emerald-400 text-stone-950 font-black'
                          : 'bg-stone-800 text-stone-300'
                      }`}
                    >
                      Cash ₦{safeWalletNaira.toLocaleString()}
                    </button>
                    <button
                      type="button"
                      onClick={() => setPartPayFrom('BANK')}
                      className={`px-2 py-0.5 rounded cursor-pointer ${
                        partPayFrom === 'BANK'
                          ? 'bg-sky-400 text-stone-950 font-black'
                          : 'bg-stone-800 text-stone-300'
                      }`}
                    >
                      Bank ₦{bankBalanceNaira.toLocaleString()}
                    </button>
                  </div>
                </div>

                {/* Active 7-Day Mechanic Jobs */}
                {mechanicRepairJobs.map((job) => {
                  const daysLeft = Math.max(0, job.readyDay - safeDayNumber);
                  return (
                    <div
                      key={job.id}
                      className={`p-2.5 rounded-xl border space-y-2 ${
                        job.completed
                          ? 'bg-emerald-950/45 border-emerald-400/60'
                          : 'bg-stone-950 border-amber-400/50'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="min-w-0">
                          <div className="text-xs font-black text-white truncate">
                            {job.vehicleName}
                          </div>
                          <div className="text-[10px] font-mono text-stone-300">
                            {job.completed
                              ? '✅ 1-Week Restoration Complete · Mechanic DM Sent!'
                              : `⏳ In Restoration Bay · Ready Day ${job.readyDay} (${daysLeft}d left · DM when done)`}
                          </div>
                        </div>
                        <span
                          className={`px-2 py-0.5 rounded text-[9px] font-mono font-black shrink-0 ${
                            job.completed
                              ? 'bg-emerald-400 text-stone-950'
                              : 'bg-amber-400/20 text-amber-300 border border-amber-400/40'
                          }`}
                        >
                          {job.completed ? 'READY' : `${daysLeft}D LEFT`}
                        </span>
                      </div>

                      {job.completed && onClaimMechanicVehicle && (
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              const res = onClaimMechanicVehicle(job.id, 'EQUIP');
                              setActiveMessage(res.msg);
                              if (res.ok) soundEngine.playUpgradeChime();
                            }}
                            className="py-1.5 px-2 rounded-lg bg-emerald-400 hover:bg-emerald-300 text-stone-950 font-black text-[10px] cursor-pointer"
                          >
                            Drive Restored Car
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              const res = onClaimMechanicVehicle(job.id, 'GARAGE');
                              setActiveMessage(res.msg);
                              if (res.ok) soundEngine.playUpgradeChime();
                            }}
                            className="py-1.5 px-2 rounded-lg bg-sky-400 hover:bg-sky-300 text-stone-950 font-black text-[10px] cursor-pointer"
                          >
                            Send to Garage
                          </button>
                          {hasIslandDealership && (
                            <button
                              type="button"
                              onClick={() => {
                                const res = onClaimMechanicVehicle(job.id, 'ISLAND_DEALERSHIP');
                                setActiveMessage(res.msg);
                                if (res.ok) soundEngine.playUpgradeChime();
                              }}
                              className="py-1.5 px-2 rounded-lg bg-amber-400 hover:bg-amber-300 text-stone-950 font-black text-[10px] cursor-pointer col-span-2 sm:col-span-1"
                            >
                              Send to Island Lot
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}

                {/* Active Repair Tasks Requiring Missing Parts */}
                {accidentRepairTasks
                  .filter((t) => t.status === 'AWAITING_PARTS' || t.status === 'AT_MECHANIC')
                  .map((task) => {
                    const missingCounts: Record<string, number> = {};
                    task.missingParts.forEach((pid) => {
                      missingCounts[pid] = (missingCounts[pid] || 0) + 1;
                    });
                    const allPartsReady = Object.entries(missingCounts).every(
                      ([pid, need]) => (ownedAutoParts[pid] || 0) >= need
                    );
                    const laborFee = 45000;
                    const availFunds = partPayFrom === 'BANK' ? bankBalanceNaira : safeWalletNaira;

                    return (
                      <div
                        key={task.id}
                        className="p-2.5 rounded-xl bg-stone-950 border border-stone-800 space-y-2"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className="text-xs font-black text-white">{task.vehicleName}</div>
                            <div className="text-[10px] font-mono text-stone-400">
                              Task: Collect missing parts (buy locally or import via Phone → Apapa Port) &amp; deliver for 7-day rebuild.
                            </div>
                          </div>
                          <span className="px-1.5 py-0.5 rounded bg-rose-500/20 text-rose-300 text-[9px] font-mono font-black shrink-0">
                            {task.location === 'PORT_YARD' ? 'AT PORT' : 'SALVAGE TASK'}
                          </span>
                        </div>

                        <div className="space-y-1.5">
                          {task.missingParts.map((partId, idx) => {
                            const partMeta = AUTO_PART_IMPORT_MAP[partId] || REPAIR_PART_MAP[partId];
                            const ownedQty = ownedAutoParts[partId] || 0;
                            const hasPart = ownedQty > 0;
                            const localCost =
                              AUTO_PART_IMPORT_MAP[partId]?.localPriceNaira ??
                              REPAIR_PART_MAP[partId]?.priceNaira ??
                              150000;
                            return (
                              <div
                                key={`${task.id}-${partId}-${idx}`}
                                className="p-2 rounded-lg bg-stone-900 border border-stone-800 flex items-center justify-between gap-2"
                              >
                                <div className="flex items-center gap-2 min-w-0">
                                  <span className="text-base shrink-0">{partMeta?.icon || '🔩'}</span>
                                  <div className="min-w-0">
                                    <div className="text-[11px] font-bold text-white truncate">
                                      {partMeta?.name || partId}
                                    </div>
                                    <div className="text-[9.5px] font-mono text-stone-400">
                                      {hasPart ? (
                                        <span className="text-emerald-300 font-bold">
                                          ✓ In Crate (×{ownedQty})
                                        </span>
                                      ) : (
                                        <span className="text-amber-300">
                                          Missing · Buy here or import at Port
                                        </span>
                                      )}
                                    </div>
                                  </div>
                                </div>
                                {!hasPart && onBuyAutoPartLocal && (
                                  <button
                                    type="button"
                                    disabled={availFunds < localCost || isServicing}
                                    onClick={() => {
                                      const res = onBuyAutoPartLocal(partId, partPayFrom);
                                      setActiveMessage(res.msg);
                                      if (res.ok) soundEngine.playUpgradeChime();
                                    }}
                                    className="px-2.5 py-1 rounded-lg bg-amber-400 hover:bg-amber-300 disabled:bg-stone-800 disabled:text-stone-500 text-stone-950 font-black text-[9.5px] font-['Bungee'] shrink-0 cursor-pointer"
                                  >
                                    ₦{localCost.toLocaleString()} · BUY
                                  </button>
                                )}
                              </div>
                            );
                          })}
                        </div>

                        {onStartMechanicWeekRepair && (
                          <button
                            type="button"
                            disabled={!allPartsReady || availFunds < laborFee || isServicing}
                            onClick={() => {
                              const res = onStartMechanicWeekRepair(task.id, partPayFrom);
                              setActiveMessage(res.msg);
                              if (res.ok) soundEngine.playUpgradeChime();
                            }}
                            className="w-full py-2 rounded-lg bg-sky-400 hover:bg-sky-300 disabled:bg-stone-800 disabled:text-stone-500 text-stone-950 font-black text-[10px] font-['Bungee'] cursor-pointer"
                          >
                            {!allPartsReady
                              ? 'BUY OR IMPORT ALL MISSING PARTS FIRST'
                              : `DELIVER CAR & PARTS FOR 1-WEEK FIX · ₦${laborFee.toLocaleString()} LABOR`}
                          </button>
                        )}
                      </div>
                    );
                  })}
              </div>
            )}

            {/* Legacy Salvage Quick-Fix Parts (for active equipped car without task record) */}
            {damagedParts.length > 0 &&
              !accidentRepairTasks.some((t) => t.vehicleId === busId && t.status !== 'COMPLETED') && (
              <div className="p-3 bg-rose-950/35 border border-rose-500/50 rounded-xl space-y-2">
                <div className="text-xs font-black font-['Bungee'] text-rose-300">
                  🚧 ACCIDENT SALVAGE PARTS ({damagedParts.length} DAMAGED)
                </div>
                <p className="text-[10px] text-stone-300">
                  Replace every damaged part below to restore full driving performance &amp; qualify for OutDrive!
                </p>
                <div className="space-y-1.5">
                  {damagedParts.map((partId) => {
                    const part = REPAIR_PART_MAP[partId];
                    const partCost = part?.priceNaira ?? 150000;
                    return (
                      <div
                        key={partId}
                        className="p-2 rounded-lg bg-stone-950/90 border border-stone-800 flex items-center justify-between gap-2"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="text-base shrink-0">{part?.icon || '🔩'}</span>
                          <div className="min-w-0">
                            <div className="text-[11px] font-bold text-white truncate">{part?.name || partId}</div>
                            <div className="text-[9.5px] text-stone-400 truncate">{part?.desc || 'Salvage component'}</div>
                          </div>
                        </div>
                        <button
                          type="button"
                          disabled={safeWalletNaira < partCost || isServicing || !onRepairAccidentPart}
                          onClick={() => {
                            if (!onRepairAccidentPart || safeWalletNaira < partCost || isServicing) return;
                            try { soundEngine.playUpgradeChime(); } catch {}
                            onRepairAccidentPart(partId, partCost);
                            setActiveMessage(`“Installed fresh ${part?.name || partId}! Vehicle looking clean!”`);
                          }}
                          className="px-2.5 py-1 rounded-lg bg-rose-500 hover:bg-rose-400 disabled:opacity-35 text-white font-black text-[9.5px] font-['Bungee'] shrink-0 cursor-pointer"
                        >
                          ₦{partCost.toLocaleString()} • FIX
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Car AC Compressor & Gas Refill */}
            {hasFactoryAC && (() => {
              const isLadipoWorkshop = workshop.id === 'mech-1' || /ladipo/i.test(workshop.name);
              const compHealth = Math.round(maintenance?.acCompressorHealth ?? (acWorking ? 100 : 0));
              const isBlown = !acWorking || compHealth <= AC_COMPRESSOR_FAIL_THRESHOLD;
              const newCompPrice = getAcCompressorReplacementPrice(busId);
              return (
                <div className={`p-3 bg-stone-900/90 border rounded-xl space-y-2 ${isBlown ? 'border-rose-500/60' : 'border-sky-500/40'}`}>
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className={`w-9 h-9 rounded-lg border flex items-center justify-center text-lg shrink-0 ${isBlown ? 'bg-rose-500/20 text-rose-300 border-rose-400/50' : 'bg-sky-500/20 text-sky-300 border-sky-400/40'}`}>
                        ❄️
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-white flex items-center gap-1.5 flex-wrap">
                          <span>AC Compressor</span>
                          <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded ${
                            isBlown
                              ? 'bg-rose-500/20 text-rose-300'
                              : compHealth < 55
                              ? 'bg-amber-500/20 text-amber-300'
                              : 'bg-emerald-500/20 text-emerald-300'
                          }`}>
                            {compHealth}%
                          </span>
                        </div>
                        <div className="text-[10px] text-stone-400">
                          {isBlown
                            ? isLadipoWorkshop
                              ? 'Blown compressor — install a brand-new Ladipo OEM unit (100%).'
                              : 'Compressor blown! Buy a new AC Compressor at Ladipo Auto Market (1210m).'
                            : 'Working AC is required for OutDrive & OutDrive X trips.'}
                        </div>
                      </div>
                    </div>
                    {isBlown ? (
                      <button
                        type="button"
                        disabled={!isLadipoWorkshop || safeWalletNaira < newCompPrice || isServicing || !onRepairAC}
                        onClick={() => {
                          if (!isLadipoWorkshop || !onRepairAC || safeWalletNaira < newCompPrice || isServicing) return;
                          try { soundEngine.playUpgradeChime(); } catch {}
                          onRepairAC(newCompPrice, 'REPLACE_COMPRESSOR');
                          setActiveMessage(`“Brand-new Ladipo AC compressor fitted! 100% ice cold for OutDrive!”`);
                        }}
                        className={`py-1.5 px-3 font-black text-[10px] font-['Bungee'] rounded-lg shrink-0 ${
                          isLadipoWorkshop
                            ? 'bg-sky-400 hover:bg-sky-300 disabled:opacity-35 text-stone-950 cursor-pointer'
                            : 'bg-stone-800 text-rose-300 border border-rose-500/40 cursor-not-allowed'
                        }`}
                      >
                        {isLadipoWorkshop
                          ? `₦${newCompPrice.toLocaleString()} • NEW COMP`
                          : 'LADIPO ONLY'}
                      </button>
                    ) : (
                      <div className="flex items-center gap-1.5 shrink-0">
                        {isLadipoWorkshop && compHealth < 90 && (
                          <button
                            type="button"
                            disabled={safeWalletNaira < newCompPrice || isServicing || !onRepairAC}
                            onClick={() => {
                              if (!onRepairAC || safeWalletNaira < newCompPrice || isServicing) return;
                              try { soundEngine.playUpgradeChime(); } catch {}
                              onRepairAC(newCompPrice, 'REPLACE_COMPRESSOR');
                              setActiveMessage(`“Fresh Ladipo AC compressor installed at 100% health!”`);
                            }}
                            className="py-1.5 px-2.5 bg-sky-400 hover:bg-sky-300 disabled:opacity-35 text-stone-950 font-black text-[10px] font-['Bungee'] rounded-lg cursor-pointer"
                          >
                            ₦{newCompPrice.toLocaleString()} • NEW
                          </button>
                        )}
                        <button
                          type="button"
                          disabled={compHealth >= 88 || safeWalletNaira < 18000 || isServicing || !onRepairAC}
                          onClick={() => {
                            if (!onRepairAC || safeWalletNaira < 18000 || isServicing) return;
                            try { soundEngine.playUpgradeChime(); } catch {}
                            onRepairAC(18000, 'RECHARGE');
                            setActiveMessage(`“AC gas topped up! Cabin cooling restored!”`);
                          }}
                          className="py-1.5 px-3 bg-sky-400 hover:bg-sky-300 disabled:opacity-35 text-stone-950 font-black text-[10px] font-['Bungee'] rounded-lg cursor-pointer"
                        >
                          {compHealth >= 88 ? 'AC CHILLING ✓' : '₦18,000 • REFILL'}
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })()}

            {/* Engine & Bodywork Repair */}
            <div className="p-3 bg-stone-900/90 border border-rose-500/40 rounded-xl flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-lg bg-rose-500/20 text-rose-300 border border-rose-400/40 flex items-center justify-center text-lg shrink-0">
                  🔧
                </div>
                <div>
                  <div className="text-xs font-bold text-white">Engine &amp; Bodywork Repair (100% Health)</div>
                  <div className="text-[10px] text-stone-400">
                    Fixes accident dents, clears engine smoke, restores 100% health
                  </div>
                </div>
              </div>
              <button
                type="button"
                disabled={safeWalletNaira < fullRepairCost || conditionPct >= 99 || isServicing}
                onClick={() => {
                  handleApplyService('Engine & Bodywork Repair', fullRepairCost, () => ({
                    newCondition: maxCondition,
                    newHeat: Math.min(safeEngineHeat, 30),
                  }));
                }}
                className="py-1.5 px-3 bg-rose-500 hover:bg-rose-400 active:scale-95 disabled:opacity-30 disabled:cursor-not-allowed text-white font-black text-[10px] font-['Bungee'] rounded-lg shrink-0 shadow transition cursor-pointer tabular-nums"
              >
                {conditionPct >= 99
                  ? '100% HEALTHY'
                  : `₦${fullRepairCost.toLocaleString()} • REPAIR`}
              </button>
            </div>

            {/* Portable Roadside Repair Kit (+10% only) */}
            <div className="p-3 bg-stone-900/90 border border-amber-400/40 rounded-xl flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-lg bg-amber-500/20 text-amber-300 border border-amber-400/40 flex items-center justify-center text-lg shrink-0">
                  🧰
                </div>
                <div>
                  <div className="text-xs font-bold text-white flex items-center gap-1.5 flex-wrap">
                    <span>Roadside Repair Kit (+{REPAIR_KIT_REPAIR_PERCENT}% Health)</span>
                    {safeRepairKitCount > 0 && (
                      <span className="px-1.5 py-0.5 rounded bg-amber-400/20 border border-amber-400/40 text-amber-300 text-[9px] font-mono font-black">
                        IN BAG: {safeRepairKitCount}
                      </span>
                    )}
                  </div>
                  <div className="text-[10px] text-stone-400">
                    Carry in your bag for road emergencies — each kit only repairs {REPAIR_KIT_REPAIR_PERCENT}% health
                  </div>
                </div>
              </div>
              <button
                type="button"
                disabled={safeWalletNaira < dynamicRepairKitPrice || isServicing || !onBuyRepairKit}
                onClick={() => {
                  if (safeWalletNaira < dynamicRepairKitPrice || isServicing || !onBuyRepairKit) return;
                  try { soundEngine.playCoin(); } catch {}
                  onBuyRepairKit(1, dynamicRepairKitPrice);
                  setActiveMessage(
                    `“Sharp! 1 Roadside Repair Kit inside your bag (+1 kit). Remember, each kit only patches +${REPAIR_KIT_REPAIR_PERCENT}% health!”`
                  );
                }}
                className="py-1.5 px-3 bg-amber-400 hover:bg-amber-300 active:scale-95 disabled:opacity-30 disabled:cursor-not-allowed text-stone-950 font-black text-[10px] font-['Bungee'] rounded-lg shrink-0 shadow transition cursor-pointer tabular-nums"
              >
                ₦{dynamicRepairKitPrice.toLocaleString()} • BUY KIT
              </button>
            </div>

            {/* Radiator & Coolant Flush */}
            <div className="p-3 bg-stone-900/70 border border-stone-800 rounded-xl flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-lg bg-sky-500/20 text-sky-300 border border-sky-400/30 flex items-center justify-center text-lg shrink-0">
                  ❄️
                </div>
                <div>
                  <div className="text-xs font-bold text-white">Radiator Flush &amp; Pipe Seal</div>
                  <div className="text-[10px] text-stone-400">
                    Cools engine to 15°C, clears airlocks and boiling water
                  </div>
                </div>
              </div>
              <button
                type="button"
                disabled={safeWalletNaira < 350 || safeEngineHeat <= 20 || isServicing}
                onClick={() =>
                  handleApplyService('Radiator Flush', 350, () => ({
                    newHeat: 15,
                  }))
                }
                className="py-1.5 px-3 bg-sky-500 hover:bg-sky-400 active:scale-95 disabled:opacity-30 disabled:cursor-not-allowed text-stone-950 font-black text-[10px] font-['Bungee'] rounded-lg shrink-0 shadow transition cursor-pointer"
              >
                {safeEngineHeat <= 20 ? 'ALREADY COOL' : '₦350 • FLUSH'}
              </button>
            </div>

            {/* Chassis & Suspension Overhaul */}
            <div className="p-3 bg-stone-900/70 border border-stone-800 rounded-xl flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-lg bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 flex items-center justify-center text-lg shrink-0">
                  🛞
                </div>
                <div>
                  <div className="text-xs font-bold text-white">Full Suspension &amp; Shocks Tune</div>
                  <div className="text-[10px] text-stone-400">
                    Restores comfort to 100% and fixes wheel alignment
                  </div>
                </div>
              </div>
              <button
                type="button"
                disabled={safeWalletNaira < 650 || safeBusComfort >= 98 || isServicing}
                onClick={() =>
                  handleApplyService('Suspension Overhaul', 650, () => ({
                    newComfort: 100,
                    newCondition: maxCondition,
                  }))
                }
                className="py-1.5 px-3 bg-emerald-400 hover:bg-emerald-300 active:scale-95 disabled:opacity-30 disabled:cursor-not-allowed text-stone-950 font-black text-[10px] font-['Bungee'] rounded-lg shrink-0 shadow transition cursor-pointer"
              >
                {safeBusComfort >= 98 ? '100% SMOOTH' : '₦650 • OVERHAUL'}
              </button>
            </div>

            {/* Dual Radiator High-Flow Fan */}
            <div className="p-3 bg-stone-900/70 border border-stone-800 rounded-xl flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-lg bg-cyan-500/20 text-cyan-300 border border-cyan-400/30 flex items-center justify-center text-lg shrink-0">
                  💨
                </div>
                <div>
                  <div className="text-xs font-bold text-white">Dual Radiator High-Flow Fan</div>
                  <div className="text-[10px] text-stone-400">
                    Doubles continuous cooling speed while stuck in traffic
                  </div>
                </div>
              </div>
              <button
                type="button"
                disabled={safeUpgrades.dualRadiatorFan || safeWalletNaira < 1000 || isServicing}
                onClick={() =>
                  handleApplyService('Dual Radiator Fan', 1000, () => ({
                    newUpgrades: { dualRadiatorFan: true },
                    newHeat: 15,
                  }))
                }
                className="py-1.5 px-3 bg-cyan-400 hover:bg-cyan-300 active:scale-95 disabled:opacity-30 disabled:cursor-not-allowed text-stone-950 font-black text-[10px] font-['Bungee'] rounded-lg shrink-0 shadow transition cursor-pointer"
              >
                {safeUpgrades.dualRadiatorFan ? 'INSTALLED' : '₦1,000 • TUNE'}
              </button>
            </div>

            {/* Offroad Reinforced Suspension */}
            <div className="p-3 bg-stone-900/70 border border-stone-800 rounded-xl flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-lg bg-teal-500/20 text-teal-300 border border-teal-400/30 flex items-center justify-center text-lg shrink-0">
                  🔩
                </div>
                <div>
                  <div className="text-xs font-bold text-white">Heavy-Duty Reinforced Shocks</div>
                  <div className="text-[10px] text-stone-400">
                    Cuts pothole damage and stabilizes rough Lagos roads
                  </div>
                </div>
              </div>
              <button
                type="button"
                disabled={safeUpgrades.offroadSuspension || safeWalletNaira < 2000 || isServicing}
                onClick={() =>
                  handleApplyService('Reinforced Shocks', 2000, () => ({
                    newUpgrades: { offroadSuspension: true },
                    newComfort: 100,
                  }))
                }
                className="py-1.5 px-3 bg-teal-400 hover:bg-teal-300 active:scale-95 disabled:opacity-30 disabled:cursor-not-allowed text-stone-950 font-black text-[10px] font-['Bungee'] rounded-lg shrink-0 shadow transition cursor-pointer"
              >
                {safeUpgrades.offroadSuspension ? 'INSTALLED' : '₦2,000 • FIT'}
              </button>
            </div>
          </div>
        ) : (
          <div className="mt-3 flex flex-col gap-3">
            <div className="px-3 py-2 bg-stone-900/90 border border-amber-500/30 rounded-xl flex items-center justify-between gap-2 text-[11px]">
              <span className="text-amber-300 font-mono font-bold uppercase">Live Lift Preview Active</span>
              <span className="text-stone-400 truncate">Pick spray colors below to preview above</span>
            </div>

            {onResprayVehicleClearHeat && (
              <div className="p-3 bg-rose-950/30 border border-rose-500/45 rounded-xl flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="text-xs font-bold text-white flex items-center gap-1.5">
                    <span>Fresh Respray &amp; Plate Refresh (-25 Street Heat)</span>
                    <span className="text-[10px] font-mono text-rose-300 tabular-nums">
                      Heat: {Math.round(streetHeat)}%
                    </span>
                  </div>
                  <div className="text-[10px] text-stone-300 mt-0.5">
                    Shakes road patrol lookout on {busName} once per day.
                  </div>
                </div>
                <button
                  type="button"
                  disabled={streetHeat <= 0 || safeWalletNaira < 18000 || isServicing}
                  onClick={() => {
                    const res = onResprayVehicleClearHeat('WALLET');
                    setActiveMessage(res.msg);
                  }}
                  className="py-2 px-3 bg-rose-500 hover:bg-rose-400 disabled:opacity-35 disabled:cursor-not-allowed text-white font-black text-[10px] rounded-lg shrink-0 cursor-pointer tabular-nums"
                >
                  ₦18,000 · -25 HEAT
                </button>
              </div>
            )}

            {/* Body Paint Spray */}
            <div className="p-3 bg-stone-900/75 border border-stone-800 rounded-xl space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <div className="text-xs font-bold text-white flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                    <span>Full Body Oven Respray</span>
                  </div>
                  <div className="text-[10px] text-stone-400">
                    Pick a custom coat, then spray your 3D body panels
                  </div>
                </div>
                <button
                  type="button"
                  disabled={!bodyColorChanged || safeWalletNaira < BODY_PAINT_COST || isServicing}
                  onClick={() => {
                    const chosen = BODY_PAINTS.find((p) => p.hex === draftBodyColor)?.name || 'Custom Spray';
                    handleApplyService(`${chosen} Body Spray`, BODY_PAINT_COST, () => ({
                      newBodyColorHex: draftBodyColor,
                    }));
                  }}
                  className="py-1.5 px-3 bg-amber-400 hover:bg-amber-300 active:scale-95 disabled:opacity-30 disabled:cursor-not-allowed text-stone-950 font-black text-[10px] font-['Bungee'] rounded-lg shrink-0 shadow transition cursor-pointer"
                >
                  {!bodyColorChanged ? 'APPLIED' : `₦${BODY_PAINT_COST.toLocaleString()} • SPRAY`}
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {BODY_PAINTS.map((p) => {
                  const isActive = draftBodyColor.toLowerCase() === p.hex.toLowerCase();
                  const isLight = p.hex === '#facc15' || p.hex === '#f8fafc';
                  return (
                    <button
                      key={p.hex}
                      type="button"
                      onClick={() => setDraftBodyColor(p.hex)}
                      title={p.name}
                      className={`w-8 h-8 rounded-lg border-2 flex items-center justify-center transition-transform cursor-pointer ${
                        isActive ? 'border-white scale-110 shadow-lg' : 'border-stone-700 hover:scale-105'
                      }`}
                      style={{ backgroundColor: p.hex }}
                    >
                      {isActive && <Check className={`w-4 h-4 ${isLight ? 'text-stone-950' : 'text-white'}`} />}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Side Stripe Trim Paint */}
            <div className="p-3 bg-stone-900/75 border border-stone-800 rounded-xl space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <div className="text-xs font-bold text-white">Side Racing Stripe Trim</div>
                  <div className="text-[10px] text-stone-400">
                    Custom double-stripe livery along the doors and nose
                  </div>
                </div>
                <button
                  type="button"
                  disabled={!stripeColorChanged || safeWalletNaira < STRIPE_PAINT_COST || isServicing}
                  onClick={() => {
                    const chosen = STRIPE_COLORS.find((s) => s.hex === draftStripeColor)?.name || 'Stripe Trim';
                    handleApplyService(`${chosen} Stripes`, STRIPE_PAINT_COST, () => ({
                      newStripeColorHex: draftStripeColor,
                    }));
                  }}
                  className="py-1.5 px-3 bg-sky-400 hover:bg-sky-300 active:scale-95 disabled:opacity-30 disabled:cursor-not-allowed text-stone-950 font-black text-[10px] font-['Bungee'] rounded-lg shrink-0 shadow transition cursor-pointer"
                >
                  {!stripeColorChanged ? 'APPLIED' : `₦${STRIPE_PAINT_COST.toLocaleString()} • TRIM`}
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {STRIPE_COLORS.map((s) => {
                  const isActive = draftStripeColor.toLowerCase() === s.hex.toLowerCase();
                  const isLight = s.hex === '#facc15' || s.hex === '#f8fafc';
                  return (
                    <button
                      key={s.hex}
                      type="button"
                      onClick={() => setDraftStripeColor(s.hex)}
                      title={s.name}
                      className={`w-8 h-8 rounded-lg border-2 flex items-center justify-center transition-transform cursor-pointer ${
                        isActive ? 'border-amber-400 scale-110 shadow-lg' : 'border-stone-700 hover:scale-105'
                      }`}
                      style={{ backgroundColor: s.hex }}
                    >
                      {isActive && <Check className={`w-4 h-4 ${isLight ? 'text-stone-950' : 'text-white'}`} />}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 3D Bolt-on Bodywork Parts */}
            <div className="p-3 bg-stone-900/70 border border-stone-800 rounded-xl flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-lg bg-amber-500/20 text-amber-300 border border-amber-400/30 flex items-center justify-center text-lg shrink-0">
                  🛡️
                </div>
                <div>
                  <div className="text-xs font-bold text-white">Heavy Front Steel Bull-Bar</div>
                  <div className="text-[10px] text-stone-400">
                    Mounts chrome bull-bar armor on your 3D front bumper
                  </div>
                </div>
              </div>
              <button
                type="button"
                disabled={safeUpgrades.heavyBullBar || safeWalletNaira < 1200 || isServicing}
                onClick={() =>
                  handleApplyService('Heavy Steel Bull-Bar', 1200, () => ({
                    newUpgrades: { heavyBullBar: true },
                  }))
                }
                className="py-1.5 px-3 bg-amber-400 hover:bg-amber-300 active:scale-95 disabled:opacity-30 disabled:cursor-not-allowed text-stone-950 font-black text-[10px] font-['Bungee'] rounded-lg shrink-0 shadow transition cursor-pointer"
              >
                {safeUpgrades.heavyBullBar ? 'INSTALLED' : '₦1,200 • WELD'}
              </button>
            </div>

            <div className="p-3 bg-stone-900/70 border border-stone-800 rounded-xl flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-lg bg-amber-500/20 text-amber-300 border border-amber-400/30 flex items-center justify-center text-lg shrink-0">
                  ✨
                </div>
                <div>
                  <div className="text-xs font-bold text-white">Lagos Neon Underglow Kit</div>
                  <div className="text-[10px] text-stone-400">
                    Installs glowing golden-amber underbody neon strips in 3D
                  </div>
                </div>
              </div>
              <button
                type="button"
                disabled={safeUpgrades.customUnderglow || safeWalletNaira < 1800 || isServicing}
                onClick={() =>
                  handleApplyService('Lagos Neon Underglow', 1800, () => ({
                    newUpgrades: { customUnderglow: true },
                  }))
                }
                className="py-1.5 px-3 bg-amber-400 hover:bg-amber-300 active:scale-95 disabled:opacity-30 disabled:cursor-not-allowed text-stone-950 font-black text-[10px] font-['Bungee'] rounded-lg shrink-0 shadow transition cursor-pointer"
              >
                {safeUpgrades.customUnderglow ? 'INSTALLED' : '₦1,800 • FIT'}
              </button>
            </div>

            <div className="p-3 bg-stone-900/70 border border-stone-800 rounded-xl flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-lg bg-purple-500/20 text-purple-300 border border-purple-400/30 flex items-center justify-center text-lg shrink-0">
                  🔊
                </div>
                <div>
                  <div className="text-xs font-bold text-white">Roof Mega-Speakers Sound Blast</div>
                  <div className="text-[10px] text-stone-400">
                    Mounts twin 3D chrome horn speakers on roof/canopy
                  </div>
                </div>
              </div>
              <button
                type="button"
                disabled={safeUpgrades.roofMegaSpeakers || safeWalletNaira < 1500 || isServicing}
                onClick={() =>
                  handleApplyService('Roof Mega-Speakers', 1500, () => ({
                    newUpgrades: { roofMegaSpeakers: true },
                  }))
                }
                className="py-1.5 px-3 bg-purple-400 hover:bg-purple-300 active:scale-95 disabled:opacity-30 disabled:cursor-not-allowed text-stone-950 font-black text-[10px] font-['Bungee'] rounded-lg shrink-0 shadow transition cursor-pointer"
              >
                {safeUpgrades.roofMegaSpeakers ? 'INSTALLED' : '₦1,500 • MOUNT'}
              </button>
            </div>

            <div className="p-3 bg-stone-900/70 border border-stone-800 rounded-xl flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-lg bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 flex items-center justify-center text-lg shrink-0">
                  🎺
                </div>
                <div>
                  <div className="text-xs font-bold text-white">Musical 3-Tone Air Horn</div>
                  <div className="text-[10px] text-stone-400">
                    Upgrades horn to classic melodic Lagos street blast
                  </div>
                </div>
              </div>
              <button
                type="button"
                disabled={safeUpgrades.musicalHorn || safeWalletNaira < 1200 || isServicing}
                onClick={() =>
                  handleApplyService('Musical 3-Tone Horn', 1200, () => ({
                    newUpgrades: { musicalHorn: true },
                  }))
                }
                className="py-1.5 px-3 bg-emerald-400 hover:bg-emerald-300 active:scale-95 disabled:opacity-30 disabled:cursor-not-allowed text-stone-950 font-black text-[10px] font-['Bungee'] rounded-lg shrink-0 shadow transition cursor-pointer"
              >
                {safeUpgrades.musicalHorn ? 'INSTALLED' : '₦1,200 • FIT'}
              </button>
            </div>

            {/* Hidden Storage Compartment (Max 10 items) */}
            <div className="p-3 bg-stone-900/90 border border-emerald-500/40 rounded-xl flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-lg bg-emerald-500/20 text-emerald-300 border border-emerald-400/40 flex items-center justify-center text-lg shrink-0">
                  🕶️
                </div>
                <div>
                  <div className="text-xs font-bold text-white flex items-center gap-1.5 flex-wrap">
                    <span>Hidden Storage Compartment (Max {VEHICLE_STORAGE_MAX_ITEMS} Items)</span>
                    {hasHiddenStorageInstalled && (
                      <span className="px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 text-[9px] font-mono">
                        {vehicleStorageUsed}/{VEHICLE_STORAGE_MAX_ITEMS} USED
                      </span>
                    )}
                  </div>
                  <div className="text-[10px] text-stone-400">
                    Welds a secret false-floor stash inside {busName} (10 items · shields contraband at checkpoints)
                  </div>
                </div>
              </div>
              <button
                type="button"
                disabled={
                  hasHiddenStorageInstalled ||
                  safeWalletNaira < VEHICLE_HIDDEN_STORAGE_PRICE_NAIRA ||
                  isServicing ||
                  !onInstallHiddenStorage
                }
                onClick={() => {
                  if (!onInstallHiddenStorage || hasHiddenStorageInstalled || isServicing) return;
                  const res = onInstallHiddenStorage();
                  if (res.ok) {
                    try { soundEngine.playUpgradeChime(); } catch {}
                  }
                  setActiveMessage(`“${res.msg}”`);
                }}
                className="py-1.5 px-3 bg-emerald-400 hover:bg-emerald-300 active:scale-95 disabled:opacity-35 disabled:cursor-not-allowed text-stone-950 font-black text-[10px] font-['Bungee'] rounded-lg shrink-0 shadow transition cursor-pointer tabular-nums"
              >
                {hasHiddenStorageInstalled
                  ? 'INSTALLED ✓'
                  : `₦${VEHICLE_HIDDEN_STORAGE_PRICE_NAIRA.toLocaleString()} • WELD`}
              </button>
            </div>
          </div>
        )}

        {/* Footer Walk Back Button */}
        <div className="mt-4 pt-3 border-t border-stone-800 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="w-full py-2.5 bg-stone-800 hover:bg-stone-700 active:scale-95 text-stone-200 font-black text-xs font-['Bungee'] rounded-xl transition shadow flex items-center justify-center gap-2 cursor-pointer"
          >
            <span>WALK BACK TO {busName.toUpperCase()}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
