import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  X,
  Star,
  ShoppingCart,
  CheckCircle2,
  Zap,
  Users,
  TrendingUp,
  Coins,
  Ship,
  Snowflake,
  Fuel,
} from 'lucide-react';
import { soundEngine } from '../audio/soundEngine';
import {
  DEALERSHIP_SHOWROOMS,
  DEALERSHIP_VEHICLES,
  DEALERSHIP_VEHICLE_MAP,
  DealershipId,
  DealershipVehicleSpec,
  NpcPurchaseRecord,
  getVehicleTankCapacityGallons,
  getVehicleTankCapacityLiters,
  getAcCompressorReplacementPrice,
  AC_COMPRESSOR_FAIL_THRESHOLD,
  computeVehicleResaleValuation,
  computeImportedUnitResaleValuation,
} from '../game/dealershipData';
import { HiredBusContract, ImportedResaleVehicleUnit, VehicleMaintenanceState } from '../types/game';

export const VEHICLES = DEALERSHIP_VEHICLES;

const StarRating = ({ count }: { count: number }) => (
  <div className="flex items-center gap-0.5">
    {[1, 2, 3, 4, 5].map((i) => (
      <Star
        key={i}
        className={`w-3 h-3 ${i <= count ? 'text-amber-400 fill-amber-400' : 'text-stone-700'}`}
      />
    ))}
  </div>
);

interface DealershipProps {
  isOpen: boolean;
  onClose: () => void;
  walletNaira: number;
  bankBalanceNaira?: number;
  streetCred: number;
  ownedVehicles: string[];
  selectedBusId?: string;
  initialDealershipId?: DealershipId;
  npcPurchases?: NpcPurchaseRecord[];
  vehicleMaintenance?: Record<string, VehicleMaintenanceState>;
  hiredContracts?: HiredBusContract[];
  importedResaleUnits?: ImportedResaleVehicleUnit[];
  onPurchase: (vehicle: { id: string; name: string; price: number }) => void;
  onSellVehicle?: (vehicleId: string, payoutTarget: 'BANK' | 'WALLET') => boolean;
  onSellImportedVehicle?: (unitId: string, payoutTarget?: 'BANK' | 'WALLET') => boolean;
  onEquipVehicle?: (vehicleId: string) => void;
  onBuyAcCompressorAtLadipo?: (vehicleId?: string) => boolean;
}

const DEALER_GRADIENTS: Record<DealershipId, string> = {
  LADIPO: 'from-amber-900/70 to-stone-950',
  SUPERCARS: 'from-rose-950/80 to-stone-950',
  HEAVY_TRUCKS: 'from-orange-950/80 to-stone-950',
  PICKUPS: 'from-emerald-950/80 to-stone-950',
  ELECTRIC: 'from-cyan-950/80 to-stone-950',
};

const VEHICLE_ICONS: Record<DealershipVehicleSpec['category'], string> = {
  KEKE: '🛺',
  DANFO: '🚌',
  CAR: '🚘',
  SUV: '🚙',
  SUPERCAR: '🏎️',
  HEAVY: '🚛',
  PICKUP: '🛻',
  ELECTRIC: '⚡',
};

export const Dealership: React.FC<DealershipProps> = ({
  isOpen,
  onClose,
  walletNaira,
  bankBalanceNaira = 0,
  ownedVehicles,
  selectedBusId,
  initialDealershipId = 'LADIPO',
  npcPurchases = [],
  vehicleMaintenance = {},
  hiredContracts = [],
  importedResaleUnits = [],
  onPurchase,
  onSellVehicle,
  onSellImportedVehicle,
  onEquipVehicle,
  onBuyAcCompressorAtLadipo,
}) => {
  const [activeDealershipId, setActiveDealershipId] = useState<DealershipId>(initialDealershipId);
  const [showNpcFeed, setShowNpcFeed] = useState(false);
  const [showResellTab, setShowResellTab] = useState(false);
  const [selectedVehicle, setSelectedVehicle] = useState<DealershipVehicleSpec | null>(null);
  const [showPurchaseAnim, setShowPurchaseAnim] = useState(false);
  const [purchasedVehicleName, setPurchasedVehicleName] = useState('');
  const [purchasedVehicleIcon, setPurchasedVehicleIcon] = useState('🚘');
  const purchaseTimerRef = useRef<number | null>(null);
  const totalAvailableFunds = walletNaira + bankBalanceNaira;

  useEffect(() => {
    if (isOpen && initialDealershipId) {
      setActiveDealershipId(initialDealershipId);
      setSelectedVehicle(null);
      setShowNpcFeed(false);
      setShowResellTab(false);
    }
  }, [isOpen, initialDealershipId]);

  useEffect(() => {
    if (!isOpen && purchaseTimerRef.current !== null) {
      window.clearTimeout(purchaseTimerRef.current);
      purchaseTimerRef.current = null;
      setShowPurchaseAnim(false);
    }
  }, [isOpen]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  useEffect(() => {
    return () => {
      if (purchaseTimerRef.current !== null) {
        window.clearTimeout(purchaseTimerRef.current);
        purchaseTimerRef.current = null;
      }
    };
  }, []);

  const activeShowroom = useMemo(
    () => DEALERSHIP_SHOWROOMS.find((d) => d.id === activeDealershipId) || DEALERSHIP_SHOWROOMS[0],
    [activeDealershipId]
  );

  const showroomVehicles = useMemo(
    () => DEALERSHIP_VEHICLES.filter((v) => v.dealershipId === activeDealershipId),
    [activeDealershipId]
  );

  if (!isOpen) return null;

  const handleBuy = (vehicle: DealershipVehicleSpec) => {
    if (totalAvailableFunds < vehicle.price) return;
    soundEngine.playUpgradeChime();
    setPurchasedVehicleName(vehicle.name);
    setPurchasedVehicleIcon(VEHICLE_ICONS[vehicle.category] || '🚘');
    onPurchase({ id: vehicle.id, name: vehicle.name, price: vehicle.price });
    setShowPurchaseAnim(true);
    if (purchaseTimerRef.current !== null) {
      window.clearTimeout(purchaseTimerRef.current);
    }
    purchaseTimerRef.current = window.setTimeout(() => {
      purchaseTimerRef.current = null;
      setShowPurchaseAnim(false);
      setSelectedVehicle(null);
    }, 1700);
  };

  return (
    <div
      className="fixed inset-0 z-[85] bg-black/94 flex flex-col overflow-hidden"
      onClick={onClose}
    >
      <div
        className="w-full h-full max-w-5xl mx-auto bg-stone-950 border-x border-stone-800 flex flex-col overflow-hidden relative"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Showroom Banner */}
        <div
          className={`relative px-4 py-4 bg-gradient-to-b ${DEALER_GRADIENTS[activeDealershipId]} border-b border-stone-800 shrink-0`}
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-12 h-12 rounded-2xl bg-black/40 border border-white/15 flex items-center justify-center text-3xl shrink-0">
                {activeShowroom.icon}
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-[10px] font-mono font-black px-2 py-0.5 rounded bg-amber-400 text-stone-950 uppercase">
                    {activeShowroom.badgeText}
                  </span>
                  <span className="text-[11px] font-mono text-stone-300 truncate">
                    📍 {activeShowroom.locationName}
                  </span>
                </div>
                <h1 className="font-black text-base sm:text-xl text-white font-['Bungee'] truncate mt-0.5">
                  {activeShowroom.name}
                </h1>
                <p className="text-xs text-stone-300 truncate">{activeShowroom.tagline}</p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <div className="hidden sm:block text-right font-mono bg-black/40 px-3 py-1.5 rounded-xl border border-stone-700/80">
                <div className="text-[10px] text-stone-400">Cash + Bank</div>
                <div className="text-xs font-black text-emerald-400 tabular-nums">
                  ₦{totalAvailableFunds.toLocaleString()}
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="p-2 rounded-xl bg-stone-800 hover:bg-stone-700 border border-stone-700 text-stone-200 cursor-pointer"
                aria-label="Leave Dealership"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>

        {/* 5 Dealerships Selector + Resell Fleet + NPC Buyers Tab */}
        <div className="flex items-center gap-1.5 px-3 py-2.5 bg-stone-900/90 border-b border-stone-800 overflow-x-auto no-scrollbar shrink-0">
          {DEALERSHIP_SHOWROOMS.map((d) => {
            const active = !showNpcFeed && !showResellTab && activeDealershipId === d.id;
            return (
              <button
                key={d.id}
                type="button"
                onClick={() => {
                  setShowNpcFeed(false);
                  setShowResellTab(false);
                  setActiveDealershipId(d.id);
                  setSelectedVehicle(null);
                }}
                className={`px-3 py-2 rounded-xl text-xs font-black flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-all ${
                  active
                    ? 'bg-amber-400 text-stone-950 shadow'
                    : 'bg-stone-950 text-stone-300 border border-stone-800 hover:border-stone-600'
                }`}
              >
                <span>{d.icon}</span>
                <span>{d.shortName}</span>
              </button>
            );
          })}

          {(onSellVehicle || onSellImportedVehicle) && (
            <button
              type="button"
              onClick={() => {
                setShowResellTab(true);
                setShowNpcFeed(false);
                setSelectedVehicle(null);
              }}
              className={`px-3 py-2 rounded-xl text-xs font-black flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-all ${
                showResellTab
                  ? 'bg-cyan-400 text-stone-950 shadow'
                  : 'bg-stone-950 text-cyan-300 border border-cyan-500/40 hover:border-cyan-400'
              }`}
            >
              <Coins className="w-3.5 h-3.5" />
              <span>Resell / Flip ({ownedVehicles.length + importedResaleUnits.length})</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              setShowNpcFeed(true);
              setShowResellTab(false);
              setSelectedVehicle(null);
            }}
            className={`px-3 py-2 rounded-xl text-xs font-black flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-all ${
              showNpcFeed
                ? 'bg-emerald-400 text-stone-950 shadow'
                : 'bg-stone-950 text-emerald-300 border border-emerald-500/40 hover:border-emerald-400'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            <span>NPC Buyers ({npcPurchases.length})</span>
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-3 sm:p-4 space-y-3">
          {showResellTab && (onSellVehicle || onSellImportedVehicle) ? (
            <div className="space-y-4">
              {/* Imported Resale Stock Section (Profit Flips) */}
              <div className="space-y-2.5">
                <div className="p-3.5 rounded-2xl bg-emerald-950/35 border border-emerald-500/45 flex items-center gap-3">
                  <Ship className="w-5 h-5 text-emerald-300 shrink-0" />
                  <div className="text-xs text-stone-200 leading-relaxed">
                    <strong className="text-emerald-300">Imported Resale Units (Dealer Profit Flips):</strong> Import even car models you already own via <strong className="text-white">Phone → Car Import</strong> and clear at Apapa Wharf to resell here for <strong className="text-emerald-300">+18%–24% profit</strong>!
                  </div>
                </div>
                {importedResaleUnits.length === 0 ? (
                  <div className="p-3 rounded-xl bg-stone-900/70 border border-stone-800 text-[11px] font-mono text-stone-400 text-center">
                    No cleared Imported Resale Units in stock yet. Order duplicate/resale cars in Car Import to flip for profit!
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {importedResaleUnits.map((unit) => {
                      const spec = DEALERSHIP_VEHICLE_MAP[unit.vehicleId];
                      const val = computeImportedUnitResaleValuation({
                        vehicleId: unit.vehicleId,
                        costPaidNaira: unit.costPaidNaira,
                        clearingFeeNaira: unit.clearingFeeNaira,
                        isAccidented: unit.isAccidented,
                        damagedParts: unit.damagedParts,
                      });
                      const vIcon = spec ? VEHICLE_ICONS[spec.category] : '🚢';
                      return (
                        <div
                          key={unit.id}
                          className="rounded-2xl border border-emerald-500/50 bg-stone-900/95 p-3.5 space-y-2.5"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex items-center gap-2.5 min-w-0">
                              <span className="text-3xl shrink-0">{vIcon}</span>
                              <div className="min-w-0">
                                <div className="flex items-center gap-1.5 flex-wrap">
                                  <span className="font-black text-white text-xs font-['Bungee'] truncate">
                                    {unit.title || spec?.name || unit.vehicleId}
                                  </span>
                                  <span className="text-[9px] font-mono font-black px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-400/40">
                                    {val.conditionTag}
                                  </span>
                                </div>
                                <div className="text-[10px] font-mono text-stone-400 mt-0.5">
                                  Landed Cost: <strong className="text-stone-200">₦{val.totalInvestedNaira.toLocaleString()}</strong> · Cleared Day {unit.clearedDay}
                                </div>
                              </div>
                            </div>
                            <div className="text-right shrink-0 font-mono">
                              <div className="text-sm font-black text-emerald-400 tabular-nums">
                                ₦{val.resalePriceNaira.toLocaleString()}
                              </div>
                              <div className={`text-[10px] font-bold tabular-nums ${val.estimatedProfitNaira >= 0 ? 'text-cyan-300' : 'text-rose-400'}`}>
                                {val.estimatedProfitNaira >= 0
                                  ? `+₦${val.estimatedProfitNaira.toLocaleString()} profit`
                                  : `-₦${Math.abs(val.estimatedProfitNaira).toLocaleString()} loss`}
                              </div>
                            </div>
                          </div>
                          {onSellImportedVehicle && (
                            <div className="grid grid-cols-2 gap-2">
                              <button
                                type="button"
                                onClick={() => {
                                  if (onSellImportedVehicle(unit.id, 'BANK')) {
                                    soundEngine.playCoin();
                                  }
                                }}
                                className="py-2 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-stone-950 font-black text-[10px] font-['Bungee'] cursor-pointer"
                              >
                                FLIP TO BANK
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  if (onSellImportedVehicle(unit.id, 'WALLET')) {
                                    soundEngine.playCoin();
                                  }
                                }}
                                className="py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-stone-950 font-black text-[10px] font-['Bungee'] cursor-pointer"
                              >
                                FLIP FOR CASH
                              </button>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {onSellVehicle && (
                <>
                  <div className="p-3.5 rounded-2xl bg-cyan-950/35 border border-cyan-500/40 flex items-center gap-3">
                    <Coins className="w-5 h-5 text-cyan-300 shrink-0" />
                    <div className="text-xs text-stone-200 leading-relaxed">
                      <strong className="text-amber-300">Personal Garage Resale (-30% Depreciation Loss):</strong> Selling your own used vehicle pays <strong className="text-rose-300">70% of value (-30% loss)</strong>. Use <strong className="text-emerald-300">Car Import</strong> for profit flips instead!
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {ownedVehicles.map((vid) => {
                  const spec = DEALERSHIP_VEHICLE_MAP[vid];
                  const maint = vehicleMaintenance[vid];
                  const isRented = hiredContracts.some((c) => c.vehicleId === vid);
                  const val = computeVehicleResaleValuation(vid, maint, {
                    isRentedOut: isRented,
                    totalOwnedCount: ownedVehicles.length,
                  });
                  const vIcon = spec ? VEHICLE_ICONS[spec.category] : '🚘';
                  const profit = val.estimatedProfitNaira;
                  return (
                    <div
                      key={vid}
                      className="rounded-2xl border border-stone-800 bg-stone-900/90 p-3.5 space-y-2.5"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span className="text-3xl shrink-0">{vIcon}</span>
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className="font-black text-white text-xs font-['Bungee'] truncate">
                                {spec?.name || vid}
                              </span>
                              <span
                                className={`text-[9px] font-mono font-black px-1.5 py-0.5 rounded ${
                                  val.conditionTag === 'RESTORED FLIP' || val.conditionTag === 'MINT FLIP'
                                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/40'
                                    : val.conditionTag === 'CLEAN USED'
                                      ? 'bg-sky-500/20 text-sky-300 border border-sky-400/40'
                                      : 'bg-rose-500/20 text-rose-300 border border-rose-400/40'
                                }`}
                              >
                                {val.conditionTag}
                              </span>
                            </div>
                            <div className="text-[10px] font-mono text-stone-400 mt-0.5">
                              Odometer: <strong className="text-amber-300">{val.mileageKm.toFixed(1)} km</strong> · Engine {Math.round(maint?.engineHealth ?? 100)}%
                            </div>
                          </div>
                        </div>
                        <div className="text-right shrink-0 font-mono">
                          <div className="text-sm font-black text-emerald-400 tabular-nums">
                            ₦{val.resalePriceNaira.toLocaleString()}
                          </div>
                          <div className={`text-[10px] font-bold tabular-nums ${profit >= 0 ? 'text-cyan-300' : 'text-rose-400'}`}>
                            {profit >= 0 ? `+₦${profit.toLocaleString()} profit` : `-₦${Math.abs(profit).toLocaleString()} loss`}
                          </div>
                        </div>
                      </div>
                      {maint?.isAccidented && (
                        <div className="text-[10px] text-rose-300 bg-rose-950/50 border border-rose-500/30 rounded-lg px-2.5 py-1.5">
                          🚧 Unrepaired accidented car — fix damaged parts at Mechanic first to unlock full flip profit!
                        </div>
                      )}
                      {val.blockedReason ? (
                        <div className="text-[10px] font-mono text-stone-400 bg-stone-950 rounded-lg px-2.5 py-1.5 text-center">
                          🔒 {val.blockedReason}
                        </div>
                      ) : (
                        <div className="grid grid-cols-2 gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              if (onSellVehicle(vid, 'BANK')) {
                                soundEngine.playCoin();
                              }
                            }}
                            className="py-2 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-stone-950 font-black text-[10px] font-['Bungee'] cursor-pointer"
                          >
                            SELL TO BANK
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              if (onSellVehicle(vid, 'WALLET')) {
                                soundEngine.playCoin();
                              }
                            }}
                            className="py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-stone-950 font-black text-[10px] font-['Bungee'] cursor-pointer"
                          >
                            SELL FOR CASH
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
                  </div>
                </>
              )}
            </div>
          ) : showNpcFeed ? (
            <div className="space-y-3">
              <div className="p-3.5 rounded-2xl bg-emerald-950/30 border border-emerald-500/40 flex items-center gap-3">
                <TrendingUp className="w-5 h-5 text-emerald-400 shrink-0" />
                <div className="text-xs text-stone-200 leading-relaxed">
                  <strong className="text-emerald-300">Live Lagos Auto Market:</strong> Both you and Lagos NPCs can buy from any of the 5 dealerships. Watch which exotics, Milux trucks, tippers, and EVs NPCs pick up and drive on the streets!
                </div>
              </div>

              {npcPurchases.length === 0 ? (
                <div className="p-6 text-center bg-stone-900/70 border border-stone-800 rounded-2xl text-xs text-stone-400">
                  Lagos buyers are browsing showrooms right now — check back shortly as deals close across VI, Berger, Apapa &amp; Ladipo!
                </div>
              ) : (
                npcPurchases.map((rec) => (
                  <div
                    key={rec.id}
                    className="p-3.5 rounded-2xl bg-stone-900 border border-stone-800 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-sm font-black text-white">{rec.buyerName}</span>
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-stone-800 text-stone-300">
                          {rec.buyerRole}
                        </span>
                      </div>
                      <div className="text-xs text-amber-300 font-bold mt-1">
                        Purchased {rec.vehicleName} · {rec.dealershipName}
                      </div>
                      <div className="text-[11px] text-stone-400 font-mono mt-0.5">
                        Day {rec.dayNumber} · {rec.timeDisplay}
                      </div>
                    </div>
                    <div className="text-right shrink-0 font-mono">
                      <div className="text-xs font-black text-emerald-400 tabular-nums">
                        ₦{rec.pricePaid.toLocaleString()}
                      </div>
                      <div className="text-[10px] text-stone-500">SOLD TO NPC</div>
                    </div>
                  </div>
                ))
              )}
            </div>
          ) : (
            <div className="space-y-3">
              {activeDealershipId === 'LADIPO' && onBuyAcCompressorAtLadipo && (() => {
                const acOwnedIds = ownedVehicles.filter((id) => DEALERSHIP_VEHICLE_MAP[id]?.hasAC !== false);
                const priorityId =
                  (selectedBusId && DEALERSHIP_VEHICLE_MAP[selectedBusId]?.hasAC !== false ? selectedBusId : acOwnedIds[0]) ||
                  selectedBusId ||
                  'COROLLA_2007';
                const targetSpec = DEALERSHIP_VEHICLE_MAP[priorityId];
                const maint = vehicleMaintenance[priorityId];
                const compHealth = Math.round(maint?.acCompressorHealth ?? (maint?.acWorking === false ? 0 : 100));
                const isBlown = maint?.acWorking === false || compHealth <= AC_COMPRESSOR_FAIL_THRESHOLD;
                const price = getAcCompressorReplacementPrice(priorityId);
                const canAffordComp = totalAvailableFunds >= price;
                return (
                  <div className="p-3.5 rounded-2xl bg-gradient-to-r from-sky-950/70 to-stone-900 border border-sky-400/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <Snowflake className="w-4 h-4 text-sky-300 shrink-0" />
                        <span className="text-xs font-black font-['Bungee'] text-sky-300">
                          LADIPO AC COMPRESSOR SPARES
                        </span>
                        <span
                          className={`text-[10px] font-mono font-black px-2 py-0.5 rounded ${
                            isBlown
                              ? 'bg-rose-500/25 text-rose-300 border border-rose-400/50'
                              : compHealth < 60
                              ? 'bg-amber-500/25 text-amber-200 border border-amber-400/40'
                              : 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/40'
                          }`}
                        >
                          {targetSpec?.name || priorityId}: {compHealth}%
                        </span>
                      </div>
                      <p className="text-[11px] text-stone-300 mt-1">
                        {isBlown
                          ? 'Compressor is blown! Replace it with a brand-new OEM AC Compressor to restore cabin cooling.'
                          : compHealth < 95
                          ? 'Keep an eye on your compressor wear — swap in a brand-new Ladipo compressor anytime.'
                          : 'Your active vehicle AC compressor is in top condition (100%).'}
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={!canAffordComp || (compHealth >= 98 && !isBlown)}
                      onClick={() => {
                        if (onBuyAcCompressorAtLadipo(priorityId)) {
                          soundEngine.playUpgradeChime();
                        }
                      }}
                      className="px-3.5 py-2 rounded-xl bg-sky-400 hover:bg-sky-300 disabled:bg-stone-800 disabled:text-stone-500 text-stone-950 font-black text-[11px] font-['Bungee'] shrink-0 cursor-pointer"
                    >
                      {compHealth >= 98 && !isBlown
                        ? 'AC 100% READY'
                        : `BUY NEW · ₦${price.toLocaleString()}`}
                    </button>
                  </div>
                );
              })()}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {showroomVehicles.map((vehicle) => {
                const isOwned = ownedVehicles.includes(vehicle.id);
                const isEquipped = selectedBusId === vehicle.id;
                const canAfford = totalAvailableFunds >= vehicle.price;
                const isSelected = selectedVehicle?.id === vehicle.id;
                const icon = VEHICLE_ICONS[vehicle.category] || '🚘';
                const handleStars = Math.max(1, Math.min(5, Math.round(vehicle.handling * 5)));
                const effStars = vehicle.isElectric
                  ? 5
                  : vehicle.category === 'HEAVY'
                    ? 2
                    : vehicle.category === 'SUPERCAR'
                      ? 2
                      : 4;

                return (
                  <div
                    key={vehicle.id}
                    onClick={() => setSelectedVehicle(isSelected ? null : vehicle)}
                    className={`rounded-2xl border-2 overflow-hidden transition-all cursor-pointer ${
                      isEquipped
                        ? 'border-amber-400 bg-stone-900 shadow-lg shadow-amber-400/15'
                        : isOwned
                          ? 'border-emerald-500/60 bg-stone-900/90'
                          : isSelected
                            ? 'border-amber-400 bg-stone-900 shadow-lg shadow-amber-400/10'
                            : 'border-stone-800 bg-stone-900/70 hover:border-stone-600'
                    }`}
                  >
                    <div className="p-4 flex items-center gap-3.5">
                      <span className="text-4xl sm:text-5xl shrink-0">{icon}</span>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <h3 className="font-black text-white text-sm font-['Bungee'] truncate">
                            {vehicle.name}
                          </h3>
                          {vehicle.year && (
                            <span className="text-[9px] font-mono font-bold px-1.5 py-0.5 rounded bg-stone-800 border border-stone-700 text-stone-300">
                              {vehicle.year}
                            </span>
                          )}
                          <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-amber-500/20 border border-amber-400/40 text-amber-300">
                            {vehicle.tag}
                          </span>
                          {vehicle.importOnly && (
                            <span className="text-[9px] font-mono font-black px-1.5 py-0.5 rounded bg-cyan-500/20 border border-cyan-400/50 text-cyan-300 flex items-center gap-0.5">
                              <Ship className="w-2.5 h-2.5" /> IMPORT ONLY
                            </span>
                          )}
                          {vehicle.outDriveTier === 'OUTDRIVE_X' && (
                            <span className="text-[9px] font-mono font-black px-1.5 py-0.5 rounded bg-purple-500/20 border border-purple-400/50 text-purple-300">
                              OUTDRIVE X
                            </span>
                          )}
                          {vehicle.isElectric && (
                            <span className="text-[9px] font-bold px-1.5 py-0.5 bg-cyan-500/20 border border-cyan-400/40 text-cyan-300 rounded flex items-center gap-0.5">
                              <Zap className="w-2.5 h-2.5" /> EV · SOLAR GEN
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-3 mt-1 flex-wrap">
                          <span className="font-mono font-black text-sm text-amber-400 tabular-nums">
                            {vehicle.importOnly
                              ? `Import ~₦${(vehicle.importPriceNaira || vehicle.price).toLocaleString()}`
                              : vehicle.price === 0
                                ? 'FREE STARTER'
                                : `₦${vehicle.price.toLocaleString()}`}
                          </span>
                          <span className="text-[10px] font-mono text-emerald-400 flex items-center gap-1">
                            <Coins className="w-3 h-3" />
                            Rent: ₦{vehicle.weeklyRentalRate.toLocaleString()}/wk
                          </span>
                        </div>
                        <div className="flex items-center gap-2.5 mt-1 text-[10px] font-mono text-stone-400 flex-wrap">
                          <span className="flex items-center gap-1">
                            <Snowflake className={`w-3 h-3 ${vehicle.hasAC !== false ? 'text-sky-400' : 'text-stone-600'}`} />
                            {vehicle.hasAC !== false ? 'Factory AC' : 'No AC'}
                          </span>
                          <span className="flex items-center gap-1">
                            {vehicle.isElectric ? (
                              <>
                                <Zap className="w-3 h-3 text-cyan-400" />
                                <span className="text-cyan-300">
                                  {vehicle.fuelCapacityLiters || 85} kWh Battery · Solar Gen
                                </span>
                              </>
                            ) : (
                              <>
                                <Fuel className="w-3 h-3 text-amber-400" />
                                <span className="text-amber-300 font-bold">
                                  {getVehicleTankCapacityGallons(vehicle.id).toFixed(1)} gal ({getVehicleTankCapacityLiters(vehicle.id)}L)
                                </span>
                                <span>· {vehicle.fuelLitersPer100km ?? 11} L/100km</span>
                              </>
                            )}
                          </span>
                        </div>
                        <div className="text-[11px] text-stone-400 mt-1 line-clamp-1">{vehicle.desc}</div>
                      </div>
                      {isOwned && (
                        <div className={`flex items-center gap-1 text-[10px] font-black shrink-0 ${isEquipped ? 'text-amber-300' : 'text-emerald-400'}`}>
                          <CheckCircle2 className="w-3.5 h-3.5" /> {isEquipped ? 'EQUIPPED' : 'OWNED'}
                        </div>
                      )}
                    </div>

                    {isSelected && (
                      <div className="bg-stone-950 p-3.5 space-y-3 border-t border-stone-800">
                        <p className="text-xs text-stone-300 leading-relaxed">{vehicle.desc}</p>
                        <div className="grid grid-cols-4 gap-2 text-[10px]">
                          <div className="bg-stone-900 rounded-lg p-2 text-center">
                            <div className="text-stone-400 mb-0.5">Top Speed</div>
                            <div className="font-bold text-white">{vehicle.speed} km/h</div>
                          </div>
                          <div className="bg-stone-900 rounded-lg p-2 text-center">
                            <div className="text-stone-400 mb-0.5">Seats</div>
                            <div className="font-bold text-white">{vehicle.capacity}</div>
                          </div>
                          <div className="bg-stone-900 rounded-lg p-2 text-center">
                            <div className="text-stone-400 mb-0.5">Handling</div>
                            <div className="flex justify-center">
                              <StarRating count={handleStars} />
                            </div>
                          </div>
                          <div className="bg-stone-900 rounded-lg p-2 text-center">
                            <div className="text-stone-400 mb-0.5">Economy</div>
                            <div className="flex justify-center">
                              <StarRating count={effStars} />
                            </div>
                          </div>
                        </div>

                        {isOwned ? (
                          <div className="space-y-2">
                            <div className="w-full py-2 rounded-xl bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 text-xs font-bold text-center">
                              {isEquipped
                                ? '✅ Currently Equipped — Ready to Drive!'
                                : `✅ In your Garage — Rent Out for ₦${vehicle.weeklyRentalRate.toLocaleString()}/week!`}
                            </div>
                            {!isEquipped && onEquipVehicle && (
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  soundEngine.playUpgradeChime();
                                  onEquipVehicle(vehicle.id);
                                  onClose();
                                }}
                                className="w-full py-2.5 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-stone-950 font-black text-xs font-['Bungee'] flex items-center justify-center gap-2 transition-all active:scale-95 cursor-pointer"
                              >
                                <CheckCircle2 className="w-4 h-4" />
                                <span>EQUIP &amp; DRIVE NOW</span>
                              </button>
                            )}
                          </div>
                        ) : vehicle.importOnly ? (
                          <div className="w-full p-3 rounded-xl bg-cyan-950/50 border border-cyan-400/50 text-cyan-200 text-xs text-center space-y-1">
                            <div className="font-black font-['Bungee'] text-cyan-300 text-[11px] flex items-center justify-center gap-1.5">
                              <Ship className="w-4 h-4" /> IMPORT ONLY VEHICLE
                            </div>
                            <p className="text-[11px] text-stone-300">
                              Not sold in local showrooms. Open the <strong>Car Import</strong> app on your Phone to ship clean or accidented salvage &amp; clear at Apapa Wharf!
                            </p>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleBuy(vehicle);
                            }}
                            disabled={!canAfford}
                            className={`w-full py-3 rounded-xl font-black text-xs sm:text-sm font-['Bungee'] flex items-center justify-center gap-2 transition-all cursor-pointer ${
                              !canAfford
                                ? 'bg-stone-800 text-stone-500 cursor-not-allowed'
                                : 'bg-amber-400 hover:bg-amber-300 text-stone-950 active:scale-95'
                            }`}
                          >
                            <ShoppingCart className="w-4 h-4" />
                            {!canAfford
                              ? `Need ₦${(vehicle.price - totalAvailableFunds).toLocaleString()} more`
                              : `BUY NOW — ₦${vehicle.price.toLocaleString()}`}
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
              </div>
            </div>
          )}
        </div>

        {/* Sticky Exit Bar */}
        <div className="p-3 bg-stone-900 border-t border-stone-800 flex items-center justify-between gap-3 shrink-0">
          <div className="text-xs font-mono text-stone-400">
            Owned Fleet: <strong className="text-white">{ownedVehicles.length}</strong> vehicles · Funds:{' '}
            <strong className="text-emerald-400">₦{totalAvailableFunds.toLocaleString()}</strong>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-stone-800 hover:bg-stone-700 border border-stone-700 text-white font-bold text-xs cursor-pointer"
          >
            🚪 Leave Dealership
          </button>
        </div>

        {/* Purchase celebration overlay */}
        {showPurchaseAnim && (
          <div className="absolute inset-0 bg-black/85 flex items-center justify-center z-50">
            <div className="text-center space-y-3 p-6">
              <div className="text-7xl animate-bounce">{purchasedVehicleIcon}</div>
              <h2 className="text-2xl font-black text-amber-400 font-['Bungee']">KEYS IN HAND!</h2>
              <p className="text-stone-200 text-sm">{purchasedVehicleName} added to your Lagos fleet!</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
