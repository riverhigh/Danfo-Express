import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  Building2,
  Coins,
  CheckCircle2,
  Fuel,
  Handshake,
  Landmark,
  Megaphone,
  Ship,
  ShoppingCart,
  Snowflake,
  Star,
  TrendingUp,
  Users,
  X,
  Zap,
} from 'lucide-react';
import { soundEngine } from '../audio/soundEngine';
import { DealershipShowroom3D } from './DealershipShowroom3D';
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
  computeNpcDealershipOffers,
  getIslandLotAskingPriceBounds,
} from '../game/dealershipData';
import {
  DEALERSHIP_UPSELL_OPTIONS,
  IMPORT_LICENSE_CONFIG,
  ISLAND_CAR_DEALERSHIP_CONFIG,
  WEEKLY_BUSINESS_AD_PACKAGES,
} from '../game/economyData';
import {
  BusinessAdTargetType,
  BusinessWeeklyAdCampaign,
  HiredBusContract,
  ImportedResaleVehicleUnit,
  IslandDealershipState,
  OfficeNpcEmployeeRecord,
  PortStoredVehicle,
  VehicleMaintenanceState,
} from '../types/game';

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
  dayNumber?: number;
  streetCred: number;
  ownedVehicles: string[];
  selectedBusId?: string;
  initialDealershipId?: DealershipId;
  npcPurchases?: NpcPurchaseRecord[];
  vehicleMaintenance?: Record<string, VehicleMaintenanceState>;
  hiredContracts?: HiredBusContract[];
  importedResaleUnits?: ImportedResaleVehicleUnit[];
  portStoredVehicles?: PortStoredVehicle[];
  islandDealership?: IslandDealershipState;
  businessWeeklyAds?: BusinessWeeklyAdCampaign[];
  officeEmployees?: OfficeNpcEmployeeRecord[];
  onPurchase: (vehicle: {
    id: string;
    name: string;
    price: number;
    isAccidented?: boolean;
    damagedParts?: string[];
  }) => void;
  onSellVehicle?: (vehicleId: string, payoutTarget: 'BANK' | 'WALLET') => boolean;
  onSellImportedVehicle?: (unitId: string, payoutTarget?: 'BANK' | 'WALLET') => boolean;
  onSellPortVehicle?: (
    portVehicleId: string,
    payoutTarget: 'BANK' | 'WALLET'
  ) => { ok: boolean; msg: string };
  onEquipVehicle?: (vehicleId: string) => void;
  onBuyAcCompressorAtLadipo?: (vehicleId?: string) => boolean;
  onAcquireIslandDealership?: (
    mode: 'BUY' | 'RENT',
    payFrom: 'BANK' | 'WALLET'
  ) => { ok: boolean; msg: string };
  onStockIslandDealership?: (
    sourceType: 'PORT' | 'IMPORTED_UNIT' | 'OWNED',
    sourceId: string,
    askingPriceNaira?: number
  ) => { ok: boolean; msg: string };
  onUpdateLotAskingPrice?: (lotId: string, nextPriceNaira: number) => void;
  onSellLotVehicle?: (
    lotId: string,
    payoutTarget: 'COMPANY_BANK' | 'BANK' | 'WALLET'
  ) => { ok: boolean; msg: string };
  onWithdrawDealershipBank?: (amountNaira: number) => { ok: boolean; msg: string };
  onNegotiateNpcOrder?: (
    orderId: string,
    action: 'COUNTER_5' | 'COUNTER_10' | 'TOGGLE_UPSELL' | 'ACCEPT' | 'REJECT' | 'DELIVER',
    upsellId?: string
  ) => { ok: boolean; msg: string };
  hasImportLicense?: boolean;
  onBuyImportLicense?: (payFrom: 'BANK' | 'WALLET') => { ok: boolean; msg: string };
  onLaunchBusinessWeeklyAd?: (
    businessId: string,
    businessName: string,
    businessType: BusinessAdTargetType,
    packageId: string,
    payFrom: 'BANK' | 'WALLET'
  ) => { ok: boolean; msg: string };
  onOfferToNpcDealer?: (
    vehicleId: string,
    dealershipId: DealershipId,
    agreedPriceNaira: number,
    payoutTarget?: 'BANK' | 'WALLET'
  ) => { ok: boolean; msg: string };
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
  dayNumber = 1,
  ownedVehicles,
  selectedBusId,
  initialDealershipId = 'LADIPO',
  npcPurchases = [],
  vehicleMaintenance = {},
  hiredContracts = [],
  importedResaleUnits = [],
  portStoredVehicles = [],
  islandDealership,
  businessWeeklyAds = [],
  officeEmployees = [],
  onPurchase,
  onSellVehicle,
  onSellImportedVehicle,
  onSellPortVehicle,
  onEquipVehicle,
  onBuyAcCompressorAtLadipo,
  onAcquireIslandDealership,
  onStockIslandDealership,
  onUpdateLotAskingPrice,
  onSellLotVehicle,
  onWithdrawDealershipBank,
  onNegotiateNpcOrder,
  hasImportLicense = false,
  onBuyImportLicense,
  onLaunchBusinessWeeklyAd,
  onOfferToNpcDealer,
}) => {
  const hasNpcStaff = officeEmployees.length > 0;
  const [activeDealershipId, setActiveDealershipId] = useState<DealershipId>(initialDealershipId);
  const [show3DShowroom, setShow3DShowroom] = useState<boolean>(true);
  const [showNpcFeed, setShowNpcFeed] = useState(false);
  const [showResellTab, setShowResellTab] = useState(false);
  const [showIslandDealerTab, setShowIslandDealerTab] = useState(false);
  const [islandPayFrom, setIslandPayFrom] = useState<'BANK' | 'WALLET'>('BANK');
  const [customPriceInputs, setCustomPriceInputs] = useState<Record<string, string>>({});
  const [dealerNotice, setDealerNotice] = useState<{ ok: boolean; msg: string } | null>(null);
  const [selectedVehicle, setSelectedVehicle] = useState<DealershipVehicleSpec | null>(null);
  const [showPurchaseAnim, setShowPurchaseAnim] = useState(false);
  const [purchasedVehicleName, setPurchasedVehicleName] = useState('');
  const [purchasedVehicleIcon, setPurchasedVehicleIcon] = useState('🚘');
  const [offerVehicleId, setOfferVehicleId] = useState<string>('');
  const [negotiatedDealerBids, setNegotiatedDealerBids] = useState<Record<string, boolean>>({});
  const [offerPayoutTarget, setOfferPayoutTarget] = useState<'BANK' | 'WALLET'>('BANK');
  const purchaseTimerRef = useRef<number | null>(null);
  const totalAvailableFunds = walletNaira + bankBalanceNaira;

  useEffect(() => {
    const offerable = ownedVehicles.filter(
      (vid) => !hiredContracts.some((c) => c.vehicleId === vid)
    );
    if (!offerVehicleId || !offerable.includes(offerVehicleId)) {
      setOfferVehicleId(offerable[0] || ownedVehicles[0] || '');
    }
  }, [ownedVehicles, hiredContracts, offerVehicleId]);

  useEffect(() => {
    if (isOpen && initialDealershipId) {
      setActiveDealershipId(initialDealershipId);
      setSelectedVehicle(null);
      setShowNpcFeed(false);
      setShowResellTab(false);
      setShowIslandDealerTab(false);
      setDealerNotice(null);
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

  const handleBuy = (vehicle: DealershipVehicleSpec, asAccidented: boolean = false) => {
    const buyPrice = asAccidented
      ? vehicle.accidentedPriceNaira || Math.max(250_000, Math.round((vehicle.price * 0.48) / 25000) * 25000)
      : vehicle.price;
    if (totalAvailableFunds < buyPrice) return;
    soundEngine.playUpgradeChime();
    setPurchasedVehicleName(asAccidented ? `${vehicle.name} (Accidented Salvage)` : vehicle.name);
    setPurchasedVehicleIcon(VEHICLE_ICONS[vehicle.category] || '🚘');
    onPurchase({
      id: vehicle.id,
      name: vehicle.name,
      price: buyPrice,
      isAccidented: asAccidented,
      damagedParts: asAccidented
        ? vehicle.requiredRepairParts || ['ENGINE_BLOCK', 'RADIATOR', 'BUMPER_FRAME']
        : undefined,
    });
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

  if (show3DShowroom) {
    const stageVehicles = DEALERSHIP_VEHICLES.filter((v) => v.dealershipId === activeDealershipId);
    return (
      <DealershipShowroom3D
        showroomTitle={activeShowroom.name}
        vehicles={stageVehicles.length > 0 ? stageVehicles : DEALERSHIP_VEHICLES}
        ownedVehicles={ownedVehicles}
        selectedBusId={selectedBusId}
        walletNaira={walletNaira}
        bankBalanceNaira={bankBalanceNaira}
        onSelectCatalogView={() => setShow3DShowroom(false)}
        onClose={onClose}
        onPurchase={(v) => handleBuy(v, false)}
        onEquip={onEquipVehicle}
      />
    );
  }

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
                <div className="flex items-center gap-2 flex-wrap">
                  <h1 className="font-black text-base sm:text-xl text-white font-['Bungee'] truncate mt-0.5">
                    {activeShowroom.name}
                  </h1>
                  <button
                    type="button"
                    onClick={() => setShow3DShowroom(true)}
                    className="px-2.5 py-1 rounded-lg bg-amber-400 hover:bg-amber-300 text-stone-950 text-[10px] font-black cursor-pointer"
                  >
                    3D Rotating Showroom
                  </button>
                </div>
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

        {/* 5 Dealerships Selector + My Island Dealer + Resell Fleet + NPC Buyers Tab */}
        <div className="flex items-center gap-1.5 px-3 py-2.5 bg-stone-900/90 border-b border-stone-800 overflow-x-auto no-scrollbar shrink-0">
          {DEALERSHIP_SHOWROOMS.map((d) => {
            const active =
              !showNpcFeed && !showResellTab && !showIslandDealerTab && activeDealershipId === d.id;
            return (
              <button
                key={d.id}
                type="button"
                onClick={() => {
                  setShowNpcFeed(false);
                  setShowResellTab(false);
                  setShowIslandDealerTab(false);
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

          <button
            type="button"
            onClick={() => {
              setShowIslandDealerTab(true);
              setShowResellTab(false);
              setShowNpcFeed(false);
              setSelectedVehicle(null);
            }}
            className={`px-3 py-2 rounded-xl text-xs font-black flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-all ${
              showIslandDealerTab
                ? 'bg-indigo-400 text-stone-950 shadow'
                : 'bg-stone-950 text-indigo-300 border border-indigo-500/45 hover:border-indigo-400'
            }`}
          >
            <Building2 className="w-3.5 h-3.5" />
            <span>
              My Island Dealer
              {islandDealership && islandDealership.ownership !== 'NONE'
                ? ` (${islandDealership.lotStock.length})`
                : ''}
            </span>
          </button>

          {(onSellVehicle || onSellImportedVehicle) && (
            <button
              type="button"
              onClick={() => {
                setShowResellTab(true);
                setShowIslandDealerTab(false);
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
              setShowIslandDealerTab(false);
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
          {showIslandDealerTab ? (() => {
            const dealer = islandDealership;
            const isOwnedOrRented = dealer && dealer.ownership !== 'NONE';
            const availFund = islandPayFrom === 'BANK' ? bankBalanceNaira : walletNaira;
            const activeDealerAds = businessWeeklyAds.filter(
              (a) => a.businessType === 'ISLAND_DEALERSHIP' && dayNumber < a.expiresDay
            );
            const totalAdBoostPct = activeDealerAds.reduce((s, a) => s + a.salesBoostPercent, 0);

            return (
              <div className="space-y-4">
                {dealerNotice && (
                  <div
                    className={`p-3 rounded-xl border text-xs font-bold ${
                      dealerNotice.ok
                        ? 'bg-emerald-950/60 border-emerald-500/50 text-emerald-200'
                        : 'bg-rose-950/60 border-rose-500/50 text-rose-200'
                    }`}
                  >
                    {dealerNotice.msg}
                  </div>
                )}

                {!isOwnedOrRented ? (
                  <div className="p-5 rounded-2xl bg-gradient-to-br from-indigo-950/70 via-stone-900 to-stone-950 border border-indigo-400/50 space-y-4">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <span className="px-2 py-0.5 rounded bg-indigo-500/25 border border-indigo-400/40 text-indigo-200 text-[10px] font-mono font-black">
                          VICTORIA ISLAND · {ISLAND_CAR_DEALERSHIP_CONFIG.district}
                        </span>
                        <h3 className="text-lg font-black font-['Bungee'] text-white mt-1">
                          {ISLAND_CAR_DEALERSHIP_CONFIG.defaultName}
                        </h3>
                        <p className="text-xs text-stone-300 mt-0.5">
                          Open your own Island showroom! Sell bought or imported cars (with mileage, specs &amp; custom pricing), manage Port inventory, and negotiate high-spender NPC import contracts with 1-month delivery.
                        </p>
                      </div>
                      <div className="flex items-center gap-1 text-xs font-mono">
                        <button
                          type="button"
                          onClick={() => setIslandPayFrom('BANK')}
                          className={`px-2.5 py-1 rounded-lg font-bold cursor-pointer ${
                            islandPayFrom === 'BANK'
                              ? 'bg-sky-400 text-stone-950'
                              : 'bg-stone-800 text-stone-300'
                          }`}
                        >
                          Bank: ₦{bankBalanceNaira.toLocaleString()}
                        </button>
                        <button
                          type="button"
                          onClick={() => setIslandPayFrom('WALLET')}
                          className={`px-2.5 py-1 rounded-lg font-bold cursor-pointer ${
                            islandPayFrom === 'WALLET'
                              ? 'bg-emerald-400 text-stone-950'
                              : 'bg-stone-800 text-stone-300'
                          }`}
                        >
                          Cash: ₦{walletNaira.toLocaleString()}
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="p-4 rounded-xl bg-stone-950 border border-amber-400/50 space-y-2">
                        <div className="text-xs font-mono font-bold text-amber-300">OUTRIGHT LOT OWNERSHIP</div>
                        <div className="text-xl font-black font-mono text-white">
                          ₦{ISLAND_CAR_DEALERSHIP_CONFIG.buyPriceNaira.toLocaleString()}
                        </div>
                        <p className="text-[11px] text-stone-400">
                          Buy the Victoria Island dealership lot permanently. Zero monthly rent forever + high prestige cover.
                        </p>
                        <button
                          type="button"
                          disabled={
                            !onAcquireIslandDealership ||
                            availFund < ISLAND_CAR_DEALERSHIP_CONFIG.buyPriceNaira
                          }
                          onClick={() => {
                            if (!onAcquireIslandDealership) return;
                            const res = onAcquireIslandDealership('BUY', islandPayFrom);
                            setDealerNotice(res);
                            if (res.ok) soundEngine.playUpgradeChime();
                          }}
                          className="w-full py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 disabled:bg-stone-800 disabled:text-stone-500 text-stone-950 font-black text-xs font-['Bungee'] cursor-pointer"
                        >
                          BUY LOT · ₦300M
                        </button>
                      </div>

                      <div className="p-4 rounded-xl bg-stone-950 border border-sky-400/50 space-y-2">
                        <div className="text-xs font-mono font-bold text-sky-300">MONTHLY SHOWROOM LEASE</div>
                        <div className="text-xl font-black font-mono text-white">
                          ₦{ISLAND_CAR_DEALERSHIP_CONFIG.monthlyRentNaira.toLocaleString()} / 30d
                        </div>
                        <p className="text-[11px] text-stone-400">
                          Start immediately for ₦3M/month rent (auto-billed every 30 days). Full showroom, company account &amp; VIP orders.
                        </p>
                        <button
                          type="button"
                          disabled={
                            !onAcquireIslandDealership ||
                            availFund < ISLAND_CAR_DEALERSHIP_CONFIG.monthlyRentNaira
                          }
                          onClick={() => {
                            if (!onAcquireIslandDealership) return;
                            const res = onAcquireIslandDealership('RENT', islandPayFrom);
                            setDealerNotice(res);
                            if (res.ok) soundEngine.playUpgradeChime();
                          }}
                          className="w-full py-2.5 rounded-xl bg-sky-400 hover:bg-sky-300 disabled:bg-stone-800 disabled:text-stone-500 text-stone-950 font-black text-xs font-['Bungee'] cursor-pointer"
                        >
                          RENT LOT · ₦3M/MO
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <>
                    {/* Dealership Header & Company Bank Account */}
                    <div className="p-4 rounded-2xl bg-gradient-to-r from-indigo-950/70 via-stone-900 to-emerald-950/50 border border-indigo-400/50 space-y-3">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="px-2 py-0.5 rounded bg-indigo-400 text-stone-950 text-[10px] font-mono font-black">
                              {dealer.ownership === 'OWNED'
                                ? 'OWNED ISLAND LOT (₦300M)'
                                : `RENTED ₦3M/MO · DUE DAY ${dealer.nextRentDueDay}`}
                            </span>
                            {totalAdBoostPct > 0 && (
                              <span className="px-2 py-0.5 rounded bg-amber-400/20 border border-amber-400/50 text-amber-300 text-[10px] font-mono font-bold flex items-center gap-1">
                                <Megaphone className="w-3 h-3" /> +{totalAdBoostPct}% Ad Traffic Active
                              </span>
                            )}
                          </div>
                          <h3 className="text-base font-black font-['Bungee'] text-white mt-1">
                            {dealer.name} · {dealer.companyBankAccountNumber}
                          </h3>
                          <div className="text-[11px] font-mono text-stone-300">
                            Sales Completed: <strong>{dealer.totalSalesCount}</strong> · Lifetime Revenue:{' '}
                            <strong className="text-emerald-300">₦{dealer.totalRevenueNaira.toLocaleString()}</strong>
                          </div>
                        </div>

                        <div className="text-right font-mono bg-black/40 px-3 py-2 rounded-xl border border-emerald-500/40">
                          <div className="text-[10px] text-stone-400 flex items-center justify-end gap-1">
                            <Landmark className="w-3 h-3 text-emerald-400" />
                            <span>Company Bank Account</span>
                          </div>
                          <div className="text-base font-black text-emerald-300 tabular-nums">
                            ₦{dealer.companyBankBalanceNaira.toLocaleString()}
                          </div>
                          {onWithdrawDealershipBank && dealer.companyBankBalanceNaira > 0 && (
                            <button
                              type="button"
                              onClick={() => {
                                const res = onWithdrawDealershipBank(dealer.companyBankBalanceNaira);
                                setDealerNotice(res);
                                if (res.ok) soundEngine.playCoin();
                              }}
                              className="mt-1 px-2 py-0.5 rounded bg-emerald-400 hover:bg-emerald-300 text-stone-950 text-[10px] font-black cursor-pointer"
                            >
                              Withdraw All to Personal Bank
                            </button>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Federal Import Agent License (₦200M) */}
                    <div
                      className={`p-3.5 rounded-2xl border flex flex-wrap items-center justify-between gap-3 ${
                        hasImportLicense
                          ? 'bg-emerald-950/35 border-emerald-400/50'
                          : 'bg-amber-950/30 border-amber-400/45'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-black font-['Bungee'] text-amber-300 flex items-center gap-1.5">
                          <Ship className="w-4 h-4 shrink-0" />
                          <span>
                            {IMPORT_LICENSE_CONFIG.title} ·{' '}
                            {hasImportLicense
                              ? 'ACTIVE (AGENT PRICING UNLOCKED)'
                              : '₦200,000,000'}
                          </span>
                        </div>
                        <div className="text-[11px] text-stone-300 mt-0.5">
                          {hasImportLicense
                            ? '-12% Agent Price ACTIVE on Cars, Goods Containers, Ramazon USD & Apapa Clearing.'
                            : 'Unlock -12% Agent Price on Cars, Goods, Parts, Ramazon & Apapa Port Customs Clearing.'}
                        </div>
                      </div>
                      {!hasImportLicense && onBuyImportLicense && (
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            disabled={availFund < IMPORT_LICENSE_CONFIG.costNaira}
                            onClick={() => {
                              const res = onBuyImportLicense(islandPayFrom);
                              setDealerNotice(res);
                              if (res.ok) soundEngine.playUpgradeChime();
                            }}
                            className="px-3 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 disabled:bg-stone-800 disabled:text-stone-500 text-stone-950 font-black text-[10px] font-['Bungee'] cursor-pointer"
                          >
                            BUY LICENSE · ₦200M ({islandPayFrom})
                          </button>
                        </div>
                      )}
                    </div>

                    {/* Stock Vehicles onto Lot (From Owned Fleet, Imported Resale, or Apapa Port) */}
                    {onStockIslandDealership && (
                      <div className="p-3.5 rounded-2xl bg-stone-900/90 border border-stone-800 space-y-2.5">
                        <div className="text-xs font-black font-['Bungee'] text-cyan-300">
                          🚘 STOCK VEHICLES INTO SHOWROOM LOT (BOUGHT OR IMPORTED)
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {portStoredVehicles.map((pv) => (
                            <button
                              key={pv.id}
                              type="button"
                              onClick={() => {
                                const res = onStockIslandDealership('PORT', pv.id);
                                setDealerNotice(res);
                                if (res.ok) soundEngine.playUpgradeChime();
                              }}
                              className="px-2.5 py-1.5 rounded-xl bg-cyan-950/60 hover:bg-cyan-900/70 border border-cyan-500/40 text-left text-[11px] cursor-pointer"
                            >
                              <div className="font-bold text-white">⚓ {pv.title}</div>
                              <div className="text-[9.5px] font-mono text-cyan-300">
                                Port Yard · {pv.mileageKm.toLocaleString()} km · Move to Lot
                              </div>
                            </button>
                          ))}
                          {importedResaleUnits.map((u) => (
                            <button
                              key={u.id}
                              type="button"
                              onClick={() => {
                                const res = onStockIslandDealership('IMPORTED_UNIT', u.id);
                                setDealerNotice(res);
                                if (res.ok) soundEngine.playUpgradeChime();
                              }}
                              className="px-2.5 py-1.5 rounded-xl bg-emerald-950/60 hover:bg-emerald-900/70 border border-emerald-500/40 text-left text-[11px] cursor-pointer"
                            >
                              <div className="font-bold text-white">🚢 {u.title}</div>
                              <div className="text-[9.5px] font-mono text-emerald-300">
                                Imported Stock · Move to Lot
                              </div>
                            </button>
                          ))}
                          {ownedVehicles
                            .filter((vid) => vid !== selectedBusId && ownedVehicles.length > 1)
                            .map((vid) => {
                              const spec = DEALERSHIP_VEHICLE_MAP[vid];
                              const km = vehicleMaintenance[vid]?.mileageKm ?? 0;
                              return (
                                <button
                                  key={vid}
                                  type="button"
                                  onClick={() => {
                                    const res = onStockIslandDealership('OWNED', vid);
                                    setDealerNotice(res);
                                    if (res.ok) soundEngine.playUpgradeChime();
                                  }}
                                  className="px-2.5 py-1.5 rounded-xl bg-stone-950 hover:bg-stone-800 border border-stone-700 text-left text-[11px] cursor-pointer"
                                >
                                  <div className="font-bold text-white">🔑 {spec?.name || vid}</div>
                                  <div className="text-[9.5px] font-mono text-amber-300">
                                    Garage · {km.toFixed(0)} km · Move to Lot
                                  </div>
                                </button>
                              );
                            })}
                        </div>
                        {portStoredVehicles.length === 0 &&
                          importedResaleUnits.length === 0 &&
                          ownedVehicles.length <= 1 && (
                            <div className="text-[11px] text-stone-400">
                              Buy cars from local showrooms or clear imports at Apapa Port to display &amp; price them here!
                            </div>
                          )}
                      </div>
                    )}

                    {/* Showroom Inventory with Mileage, Specs & Pricing */}
                    <div className="space-y-2.5">
                      <div className="text-xs font-black font-['Bungee'] text-amber-300">
                        🏷️ SHOWROOM FLOOR INVENTORY ({dealer.lotStock.length})
                      </div>
                      {!hasNpcStaff && (
                        <div className="p-3 rounded-xl bg-amber-950/50 border border-amber-400/50 text-xs font-bold text-amber-200">
                          🔒 Only your hired NPC staff can sell cars! Hire at least 1 NPC in Phone → MyBiz → HR first.
                        </div>
                      )}
                      {dealer.lotStock.length === 0 ? (
                        <div className="p-4 rounded-xl bg-stone-900/60 border border-stone-800 text-xs text-stone-400 text-center">
                          Your Island showroom floor is empty. Stock bought or imported cars above!
                        </div>
                      ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          {dealer.lotStock.map((car) => {
                            const spec = DEALERSHIP_VEHICLE_MAP[car.vehicleId];
                            const priceBounds = getIslandLotAskingPriceBounds(
                              car.vehicleId,
                              car.conditionLabel,
                              car.costBasisNaira
                            );
                            const clampedAsking = Math.min(
                              priceBounds.maxNaira,
                              Math.max(priceBounds.minNaira, car.askingPriceNaira)
                            );
                            const estProfit = clampedAsking - car.costBasisNaira;
                            return (
                              <div
                                key={car.id}
                                className="p-3.5 rounded-2xl bg-stone-900 border border-indigo-400/35 space-y-2.5"
                              >
                                <div className="flex items-start justify-between gap-2">
                                  <div className="min-w-0">
                                    <div className="flex items-center gap-1.5 flex-wrap">
                                      <span className="text-xs font-black text-white font-['Bungee'] truncate">
                                        {car.title}
                                      </span>
                                      <span className="px-1.5 py-0.5 rounded bg-stone-800 text-[9px] font-mono text-amber-300">
                                        {car.source === 'IMPORTED' ? 'IMPORTED' : 'BOUGHT'}
                                      </span>
                                      <span
                                        className={`px-1.5 py-0.5 rounded text-[9px] font-mono font-bold ${
                                          car.conditionLabel === 'ACCIDENTED'
                                            ? 'bg-rose-500/20 text-rose-300'
                                            : 'bg-emerald-500/20 text-emerald-300'
                                        }`}
                                      >
                                        {car.conditionLabel}
                                      </span>
                                    </div>
                                    <div className="text-[10.5px] font-mono text-stone-300 mt-1 flex flex-wrap gap-x-2.5">
                                      <span>📏 {car.mileageKm.toLocaleString()} km</span>
                                      <span>⚡ {spec?.speed ?? 120} km/h</span>
                                      <span>💺 {spec?.capacity ?? 4} seats</span>
                                      <span>{spec?.hasAC !== false ? '❄️ AC' : 'No AC'}</span>
                                    </div>
                                    <div className="text-[10px] font-mono text-stone-400 mt-0.5">
                                      Cost Basis: ₦{car.costBasisNaira.toLocaleString()} · Net{' '}
                                      <span className={estProfit >= 0 ? 'text-emerald-300' : 'text-rose-300'}>
                                        {estProfit >= 0 ? '+' : '-'}₦{Math.abs(estProfit).toLocaleString()}
                                      </span>
                                    </div>
                                  </div>

                                  <div className="text-right font-mono shrink-0">
                                    <div className="text-[9px] text-stone-400">Asking Price</div>
                                    <div className="text-sm font-black text-emerald-400 tabular-nums">
                                      ₦{clampedAsking.toLocaleString()}
                                    </div>
                                  </div>
                                </div>

                                {onUpdateLotAskingPrice && (
                                  <div className="space-y-1.5">
                                    <div className="flex items-center gap-1.5 text-[10px] font-mono flex-wrap">
                                      <span className="text-stone-400">Adjust Price:</span>
                                      {([-0.1, -0.05, 0.05, 0.1] as const).map((pct) => (
                                        <button
                                          key={pct}
                                          type="button"
                                          onClick={() => {
                                            const nextP = Math.min(
                                              priceBounds.maxNaira,
                                              Math.max(
                                                priceBounds.minNaira,
                                                Math.round(clampedAsking * (1 + pct))
                                              )
                                            );
                                            onUpdateLotAskingPrice(car.id, nextP);
                                            setCustomPriceInputs((prev) => ({ ...prev, [car.id]: String(nextP) }));
                                          }}
                                          className="px-2 py-0.5 rounded bg-stone-950 hover:bg-stone-800 border border-stone-700 text-stone-200 cursor-pointer"
                                        >
                                          {pct > 0 ? `+${pct * 100}%` : `${pct * 100}%`}
                                        </button>
                                      ))}
                                    </div>
                                    <div className="flex items-center gap-1.5 text-[10px] font-mono flex-wrap">
                                      <span className="text-stone-400 shrink-0">Custom ₦:</span>
                                      <input
                                        type="number"
                                        min={priceBounds.minNaira}
                                        max={priceBounds.maxNaira}
                                        step={50000}
                                        value={customPriceInputs[car.id] ?? String(clampedAsking)}
                                        onChange={(e) =>
                                          setCustomPriceInputs((prev) => ({ ...prev, [car.id]: e.target.value }))
                                        }
                                        className="w-32 px-2 py-1 rounded bg-stone-950 border border-stone-700 text-white font-mono text-[11px]"
                                      />
                                      <button
                                        type="button"
                                        onClick={() => {
                                          const raw = Number(customPriceInputs[car.id] ?? clampedAsking);
                                          if (!Number.isFinite(raw)) return;
                                          const clean = Math.min(
                                            priceBounds.maxNaira,
                                            Math.max(priceBounds.minNaira, Math.round(raw))
                                          );
                                          onUpdateLotAskingPrice(car.id, clean);
                                          setCustomPriceInputs((prev) => ({ ...prev, [car.id]: String(clean) }));
                                          setDealerNotice({
                                            ok: true,
                                            msg: `Updated ${car.title} asking price to ₦${clean.toLocaleString()} (Fair market cap: ₦${priceBounds.maxNaira.toLocaleString()}).`,
                                          });
                                        }}
                                        className="px-2.5 py-1 rounded bg-indigo-500 hover:bg-indigo-400 text-white font-bold cursor-pointer"
                                      >
                                        Set Price
                                      </button>
                                      <span className="text-[9.5px] text-stone-400">
                                        Max ₦{priceBounds.maxNaira.toLocaleString()}
                                      </span>
                                    </div>
                                  </div>
                                )}

                                {onSellLotVehicle && (
                                  <div className="grid grid-cols-2 gap-2">
                                    <button
                                      type="button"
                                      disabled={!hasNpcStaff}
                                      onClick={() => {
                                        const res = onSellLotVehicle(car.id, 'COMPANY_BANK');
                                        setDealerNotice(res);
                                        if (res.ok) soundEngine.playCoin();
                                      }}
                                      className="py-2 rounded-xl bg-emerald-400 hover:bg-emerald-300 disabled:bg-stone-800 disabled:text-stone-500 text-stone-950 font-black text-[10px] font-['Bungee'] cursor-pointer"
                                    >
                                      {hasNpcStaff ? 'NPC SELL (CORP ACCT)' : 'HIRE NPC TO SELL'}
                                    </button>
                                    <button
                                      type="button"
                                      disabled={!hasNpcStaff}
                                      onClick={() => {
                                        const res = onSellLotVehicle(car.id, 'BANK');
                                        setDealerNotice(res);
                                        if (res.ok) soundEngine.playCoin();
                                      }}
                                      className="py-2 rounded-xl bg-sky-400 hover:bg-sky-300 disabled:bg-stone-800 disabled:text-stone-500 text-stone-950 font-black text-[10px] font-['Bungee'] cursor-pointer"
                                    >
                                      {hasNpcStaff ? 'NPC SELL TO BANK' : 'HIRE NPC TO SELL'}
                                    </button>
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>

                    {/* Sell Directly at Apapa Port Shortcut */}
                    {portStoredVehicles.length > 0 && onSellPortVehicle && (
                      <div className="p-3.5 rounded-2xl bg-stone-900/70 border border-stone-800 space-y-2">
                        <div className="text-xs font-black font-['Bungee'] text-purple-300">
                          ⚓ PORT WHARF DIRECT LIQUIDATION ({portStoredVehicles.length})
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {portStoredVehicles.map((pv) => {
                            const portVal = computeImportedUnitResaleValuation({
                              vehicleId: pv.vehicleId,
                              costPaidNaira: pv.costPaidNaira,
                              clearingFeeNaira: pv.clearingFeeNaira,
                              isAccidented: pv.isAccidented,
                              damagedParts: pv.damagedParts,
                            });
                            return (
                              <div
                                key={pv.id}
                                className="p-2.5 rounded-xl bg-stone-950 border border-stone-800 flex items-center justify-between gap-2 text-xs"
                              >
                                <div className="min-w-0">
                                  <div className="font-bold text-white truncate">{pv.title}</div>
                                  <div className="text-[10px] font-mono text-stone-400">
                                    {pv.mileageKm.toLocaleString()} km · Est. ₦{portVal.resalePriceNaira.toLocaleString()}
                                  </div>
                                </div>
                                <button
                                  type="button"
                                  disabled={!hasNpcStaff}
                                  onClick={() => {
                                    const res = onSellPortVehicle(pv.id, islandPayFrom);
                                    setDealerNotice(res);
                                    if (res.ok) soundEngine.playCoin();
                                  }}
                                  className="px-2.5 py-1.5 rounded-lg bg-purple-400 hover:bg-purple-300 disabled:bg-stone-800 disabled:text-stone-500 text-stone-950 font-black text-[10px] shrink-0 cursor-pointer"
                                >
                                  {hasNpcStaff ? `NPC Sell @ Port · ₦${(portVal.resalePriceNaira / 1_000_000).toFixed(1)}M` : 'Hire NPC to Sell'}
                                </button>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {/* Walk-In NPC Import Orders (Ads & Luck Only · Monthly Expiry) */}
                    <div className="space-y-2.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="text-xs font-black font-['Bungee'] text-emerald-300 flex items-center gap-1.5">
                          <Handshake className="w-4 h-4" />
                          <span>VIP NPC IMPORT ORDERS (ADS &amp; LUCK · MONTHLY EXPIRY)</span>
                        </div>
                      </div>

                      {dealer.npcImportOrders.length === 0 ? (
                        <div className="p-4 rounded-xl bg-stone-900/60 border border-stone-800 text-xs text-stone-400 text-center">
                          No walk-in import inquiries yet. Run Radio/Influencer weekly ads below — VIP buyers arrive purely from ads &amp; luck!
                        </div>
                      ) : (
                        dealer.npcImportOrders.map((ord) => {
                          const totalUpsells = ord.upsells.reduce((s, u) => s + u.priceNaira, 0);
                          const totalAgreed = ord.currentOfferNaira + totalUpsells;
                          const daysLeft = Math.max(0, ord.deadlineDay - dayNumber);
                          const hasMatchingDelivery =
                            dealer.lotStock.some((c) => c.vehicleId === ord.vehicleId && c.conditionLabel !== 'ACCIDENTED') ||
                            portStoredVehicles.some((p) => p.vehicleId === ord.vehicleId && !p.isAccidented) ||
                            importedResaleUnits.some((u) => u.vehicleId === ord.vehicleId && !u.isAccidented) ||
                            (ownedVehicles.includes(ord.vehicleId) && !vehicleMaintenance[ord.vehicleId]?.isAccidented);

                          return (
                            <div
                              key={ord.id}
                              className={`p-3.5 rounded-2xl border space-y-2.5 ${
                                ord.status === 'ACTIVE_CONTRACT'
                                  ? 'bg-emerald-950/35 border-emerald-400/60'
                                  : ord.status === 'COMPLETED'
                                    ? 'bg-stone-900/60 border-emerald-500/30 opacity-75'
                                    : ord.status === 'WALKED_AWAY' || ord.status === 'FAILED_OVERDUE' || ord.status === 'EXPIRED'
                                      ? 'bg-rose-950/25 border-rose-500/30 opacity-70'
                                      : 'bg-stone-900 border-amber-400/50'
                              }`}
                            >
                              <div className="flex items-start justify-between gap-2">
                                <div className="min-w-0">
                                  <div className="flex items-center gap-1.5 flex-wrap">
                                    <span className="text-xs font-black text-white">
                                      {ord.buyerName}
                                    </span>
                                    {ord.isHighSpender && (
                                      <span className="px-1.5 py-0.5 rounded bg-amber-400/20 border border-amber-400/50 text-amber-300 text-[9px] font-mono font-black">
                                        VIP HIGH SPENDER
                                      </span>
                                    )}
                                    <span className="px-1.5 py-0.5 rounded bg-stone-800 text-stone-300 text-[9px] font-mono">
                                      {ord.buyerRole}
                                    </span>
                                  </div>
                                  <div className="text-xs text-cyan-300 font-bold mt-0.5">
                                    Wants Imported: {ord.vehicleName} (Not currently stocked)
                                  </div>
                                </div>

                                <div className="text-right font-mono shrink-0">
                                  <div className="text-[9.5px] text-stone-400">Deal Total</div>
                                  <div className="text-sm font-black text-emerald-400 tabular-nums">
                                    ₦{totalAgreed.toLocaleString()}
                                  </div>
                                </div>
                              </div>

                              {ord.status === 'NEGOTIATING' && onNegotiateNpcOrder && (
                                <>
                                  <div className="space-y-1">
                                    <div className="flex justify-between text-[10px] font-mono">
                                      <span className="text-stone-400">
                                        Buyer Patience (pushing too far makes them walk away!)
                                      </span>
                                      <span
                                        className={`font-bold ${
                                          ord.patience <= 30
                                            ? 'text-rose-400'
                                            : ord.patience <= 60
                                              ? 'text-amber-300'
                                              : 'text-emerald-300'
                                        }`}
                                      >
                                        {ord.patience}%
                                      </span>
                                    </div>
                                    <div className="h-2 rounded-full bg-stone-950 overflow-hidden">
                                      <div
                                        className={`h-full transition-all ${
                                          ord.patience <= 30
                                            ? 'bg-rose-500'
                                            : ord.patience <= 60
                                              ? 'bg-amber-400'
                                              : 'bg-emerald-400'
                                        }`}
                                        style={{ width: `${Math.max(0, Math.min(100, ord.patience))}%` }}
                                      />
                                    </div>
                                  </div>

                                  <div className="space-y-1.5">
                                    <div className="text-[10px] font-mono text-stone-400">
                                      Upsell Packages (to a point):
                                    </div>
                                    <div className="grid grid-cols-2 gap-1.5">
                                      {DEALERSHIP_UPSELL_OPTIONS.map((up) => {
                                        const added = ord.upsells.some((x) => x.id === up.id);
                                        return (
                                          <button
                                            key={up.id}
                                            type="button"
                                            onClick={() => {
                                              const res = onNegotiateNpcOrder(ord.id, 'TOGGLE_UPSELL', up.id);
                                              setDealerNotice(res);
                                              if (res.ok) soundEngine.playCoin();
                                            }}
                                            className={`px-2 py-1.5 rounded-lg border text-left text-[10px] cursor-pointer ${
                                              added
                                                ? 'bg-amber-400/20 border-amber-400 text-amber-200 font-bold'
                                                : 'bg-stone-950 border-stone-800 text-stone-300 hover:border-stone-600'
                                            }`}
                                          >
                                            {added ? '✓ ' : '+ '}
                                            {up.label} (+₦{(up.priceNaira / 1_000_000).toFixed(2)}M)
                                          </button>
                                        );
                                      })}
                                    </div>
                                  </div>

                                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                                    <button
                                      type="button"
                                      onClick={() => {
                                        const res = onNegotiateNpcOrder(ord.id, 'COUNTER_5');
                                        setDealerNotice(res);
                                      }}
                                      className="py-1.5 px-2 rounded-lg bg-sky-500/20 hover:bg-sky-500/35 border border-sky-400/50 text-sky-200 font-bold text-[10px] cursor-pointer"
                                    >
                                      Counter +5%
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        const res = onNegotiateNpcOrder(ord.id, 'COUNTER_10');
                                        setDealerNotice(res);
                                      }}
                                      className="py-1.5 px-2 rounded-lg bg-amber-500/20 hover:bg-amber-500/35 border border-amber-400/50 text-amber-200 font-bold text-[10px] cursor-pointer"
                                    >
                                      Push +10%
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        const res = onNegotiateNpcOrder(ord.id, 'ACCEPT');
                                        setDealerNotice(res);
                                        if (res.ok) soundEngine.playUpgradeChime();
                                      }}
                                      className="py-1.5 px-2 rounded-lg bg-emerald-400 hover:bg-emerald-300 text-stone-950 font-black text-[10px] cursor-pointer"
                                    >
                                      Accept &amp; Get Paid
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        const res = onNegotiateNpcOrder(ord.id, 'REJECT');
                                        setDealerNotice(res);
                                      }}
                                      className="py-1.5 px-2 rounded-lg bg-stone-800 hover:bg-stone-700 text-stone-300 font-bold text-[10px] cursor-pointer"
                                    >
                                      Decline
                                    </button>
                                  </div>
                                </>
                              )}

                              {ord.status === 'ACTIVE_CONTRACT' && onNegotiateNpcOrder && (
                                <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-white/10">
                                  <div className="text-[11px] font-mono text-emerald-200">
                                    ✓ ₦{ord.paidToCompanyAccountNaira.toLocaleString()} credited to Company Account · Deliver by Day {ord.deadlineDay} ({daysLeft}d left)
                                  </div>
                                  <button
                                    type="button"
                                    disabled={!hasMatchingDelivery}
                                    onClick={() => {
                                      const res = onNegotiateNpcOrder(ord.id, 'DELIVER');
                                      setDealerNotice(res);
                                      if (res.ok) soundEngine.playUpgradeChime();
                                    }}
                                    className="px-3 py-1.5 rounded-lg bg-emerald-400 hover:bg-emerald-300 disabled:bg-stone-800 disabled:text-stone-500 text-stone-950 font-black text-[10px] font-['Bungee'] cursor-pointer"
                                  >
                                    {hasMatchingDelivery
                                      ? 'DELIVER CAR TO BUYER ✓'
                                      : `IMPORT ${ord.vehicleName.toUpperCase()} FIRST`}
                                  </button>
                                </div>
                              )}

                              {(ord.status === 'COMPLETED' ||
                                ord.status === 'WALKED_AWAY' ||
                                ord.status === 'FAILED_OVERDUE' ||
                                ord.status === 'EXPIRED') && (
                                <div className="text-[10.5px] font-mono text-stone-300">
                                  {ord.status === 'COMPLETED'
                                    ? '✅ Delivered & Settled cleanly.'
                                    : ord.status === 'WALKED_AWAY'
                                      ? '🚶 Pushed past tolerance — buyer walked away.'
                                      : ord.status === 'EXPIRED'
                                        ? '⌛ Old monthly order expired.'
                                        : '⚠️ Missed 1-month delivery deadline — penalty debited.'}
                                </div>
                              )}
                            </div>
                          );
                        })
                      )}
                    </div>

                    {/* Weekly Showroom Ads (7-Day Radio & Influencer Campaigns) */}
                    {onLaunchBusinessWeeklyAd && (
                      <div className="p-3.5 rounded-2xl bg-stone-900/90 border border-amber-500/35 space-y-2.5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="text-xs font-black font-['Bungee'] text-amber-300 flex items-center gap-1.5">
                            <Megaphone className="w-4 h-4" />
                            <span>WEEKLY SHOWROOM ADS (7-DAY RADIO &amp; INFLUENCER BOOST)</span>
                          </div>
                          <div className="flex items-center gap-1 text-[10px] font-mono">
                            <button
                              type="button"
                              onClick={() => setIslandPayFrom('BANK')}
                              className={`px-2 py-0.5 rounded font-bold cursor-pointer ${
                                islandPayFrom === 'BANK'
                                  ? 'bg-sky-400 text-stone-950'
                                  : 'bg-stone-800 text-stone-300'
                              }`}
                            >
                              Pay Bank
                            </button>
                            <button
                              type="button"
                              onClick={() => setIslandPayFrom('WALLET')}
                              className={`px-2 py-0.5 rounded font-bold cursor-pointer ${
                                islandPayFrom === 'WALLET'
                                  ? 'bg-emerald-400 text-stone-950'
                                  : 'bg-stone-800 text-stone-300'
                              }`}
                            >
                              Pay Cash
                            </button>
                          </div>
                        </div>

                        {activeDealerAds.length > 0 && (
                          <div className="flex flex-wrap gap-1.5">
                            {activeDealerAds.map((ad) => (
                              <span
                                key={ad.id}
                                className="px-2 py-1 rounded-lg bg-emerald-500/20 border border-emerald-400/45 text-emerald-200 text-[10px] font-mono font-bold"
                              >
                                ✓ {ad.channel}: {ad.packageName} (+{ad.salesBoostPercent}% · {Math.max(1, ad.expiresDay - dayNumber)}d left)
                              </span>
                            ))}
                          </div>
                        )}

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {WEEKLY_BUSINESS_AD_PACKAGES.map((pkg) => {
                            const channelActive = activeDealerAds.some((a) => a.channel === pkg.channel);
                            const canAfford = availFund >= pkg.weeklyCostNaira;
                            return (
                              <div
                                key={pkg.id}
                                className="p-2.5 rounded-xl bg-stone-950 border border-stone-800 flex items-center justify-between gap-2"
                              >
                                <div className="min-w-0">
                                  <div className="text-[11px] font-bold text-white truncate">
                                    {pkg.channel === 'RADIO' ? '📻' : '🤳'} {pkg.name}
                                  </div>
                                  <div className="text-[10px] text-stone-400 truncate">
                                    +{pkg.salesBoostPercent}% sales · +₦{pkg.dailyRevenueBonusNaira.toLocaleString()}/d
                                  </div>
                                </div>
                                <button
                                  type="button"
                                  disabled={channelActive || !canAfford}
                                  onClick={() => {
                                    const res = onLaunchBusinessWeeklyAd(
                                      'island_dealership',
                                      dealer.name,
                                      'ISLAND_DEALERSHIP',
                                      pkg.id,
                                      islandPayFrom
                                    );
                                    setDealerNotice(res);
                                    if (res.ok) soundEngine.playUpgradeChime();
                                  }}
                                  className="px-2.5 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 disabled:bg-stone-800 disabled:text-stone-500 text-stone-950 font-black text-[10px] shrink-0 cursor-pointer"
                                >
                                  {channelActive ? 'Active' : `₦${(pkg.weeklyCostNaira / 1000).toFixed(0)}k / 7d`}
                                </button>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </>
                )}
              </div>
            );
          })() : showResellTab && (onSellVehicle || onSellImportedVehicle) ? (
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
                                disabled={!hasNpcStaff}
                                onClick={() => {
                                  if (onSellImportedVehicle(unit.id, 'BANK')) {
                                    soundEngine.playCoin();
                                  }
                                }}
                                className="py-2 rounded-xl bg-emerald-400 hover:bg-emerald-300 disabled:bg-stone-800 disabled:text-stone-500 text-stone-950 font-black text-[10px] font-['Bungee'] cursor-pointer"
                              >
                                {hasNpcStaff ? 'NPC FLIP TO BANK' : 'HIRE NPC TO SELL'}
                              </button>
                              <button
                                type="button"
                                disabled={!hasNpcStaff}
                                onClick={() => {
                                  if (onSellImportedVehicle(unit.id, 'WALLET')) {
                                    soundEngine.playCoin();
                                  }
                                }}
                                className="py-2 rounded-xl bg-amber-400 hover:bg-amber-300 disabled:bg-stone-800 disabled:text-stone-500 text-stone-950 font-black text-[10px] font-['Bungee'] cursor-pointer"
                              >
                                {hasNpcStaff ? 'NPC FLIP FOR CASH' : 'HIRE NPC TO SELL'}
                              </button>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {dealerNotice && (
                <div
                  className={`p-3 rounded-xl border text-xs font-bold ${
                    dealerNotice.ok
                      ? 'bg-emerald-950/60 border-emerald-500/50 text-emerald-200'
                      : 'bg-rose-950/60 border-rose-500/50 text-rose-200'
                  }`}
                >
                  {dealerNotice.msg}
                </div>
              )}

              {/* Offer Owned Cars to All 5 NPC Dealerships */}
              {onOfferToNpcDealer && ownedVehicles.length > 1 && (
                <div className="p-4 rounded-2xl bg-gradient-to-br from-amber-950/45 via-stone-900 to-stone-950 border border-amber-400/50 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <div className="text-xs font-black font-['Bungee'] text-amber-300 flex items-center gap-1.5">
                        <Handshake className="w-4 h-4" />
                        <span>OFFER CAR TO 5 NPC DEALERSHIPS (PROFIT BIDS)</span>
                      </div>
                      <p className="text-[11px] text-stone-300 mt-0.5">
                        Pitch any car in your garage (bought, imported, or restored salvage) to all 5 Lagos dealerships. Specialty dealers pay +9% to +15% extra + negotiate higher!
                      </p>
                    </div>
                    <div className="flex items-center gap-1 text-[10px] font-mono">
                      <button
                        type="button"
                        onClick={() => setOfferPayoutTarget('BANK')}
                        className={`px-2.5 py-1 rounded-lg font-bold cursor-pointer ${
                          offerPayoutTarget === 'BANK'
                            ? 'bg-sky-400 text-stone-950'
                            : 'bg-stone-800 text-stone-300'
                        }`}
                      >
                        Payout: Bank
                      </button>
                      <button
                        type="button"
                        onClick={() => setOfferPayoutTarget('WALLET')}
                        className={`px-2.5 py-1 rounded-lg font-bold cursor-pointer ${
                          offerPayoutTarget === 'WALLET'
                            ? 'bg-emerald-400 text-stone-950'
                            : 'bg-stone-800 text-stone-300'
                        }`}
                      >
                        Payout: Cash
                      </button>
                    </div>
                  </div>

                  {/* Select Car to Pitch */}
                  <div className="flex flex-wrap gap-1.5">
                    {ownedVehicles.map((vid) => {
                      const spec = DEALERSHIP_VEHICLE_MAP[vid];
                      const isRented = hiredContracts.some((c) => c.vehicleId === vid);
                      const isSel = offerVehicleId === vid;
                      return (
                        <button
                          key={vid}
                          type="button"
                          disabled={isRented}
                          onClick={() => setOfferVehicleId(vid)}
                          className={`px-2.5 py-1.5 rounded-xl border text-[11px] font-bold cursor-pointer transition ${
                            isRented
                              ? 'bg-stone-950 border-stone-800 text-stone-600 cursor-not-allowed'
                              : isSel
                              ? 'bg-amber-400 border-amber-300 text-stone-950'
                              : 'bg-stone-950 border-stone-700 text-stone-200 hover:border-amber-400/60'
                          }`}
                        >
                          {spec ? VEHICLE_ICONS[spec.category] : '🚘'} {spec?.name || vid}
                          {isRented ? ' (Rented)' : ''}
                        </button>
                      );
                    })}
                  </div>

                  {offerVehicleId && (() => {
                    const targetMaint = vehicleMaintenance[offerVehicleId];
                    const quotes = computeNpcDealershipOffers(offerVehicleId, targetMaint);
                    const invested =
                      targetMaint?.acquiredCostNaira ??
                      DEALERSHIP_VEHICLE_MAP[offerVehicleId]?.price ??
                      0;
                    return (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                        {quotes.map((q) => {
                          const negKey = `${offerVehicleId}:${q.dealershipId}`;
                          const isNegotiated = Boolean(negotiatedDealerBids[negKey]);
                          const activePrice = isNegotiated ? q.maxNegotiatedPriceNaira : q.offerPriceNaira;
                          const netProfit = activePrice - invested;
                          return (
                            <div
                              key={q.dealershipId}
                              className={`p-3 rounded-xl border space-y-2 ${
                                q.isSpecialtyMatch
                                  ? 'bg-emerald-950/35 border-emerald-400/50'
                                  : 'bg-stone-950 border-stone-800'
                              }`}
                            >
                              <div className="flex items-start justify-between gap-2">
                                <div className="min-w-0">
                                  <div className="flex items-center gap-1.5 flex-wrap">
                                    <span>{q.icon}</span>
                                    <span className="text-xs font-black text-white truncate">
                                      {q.shortName}
                                    </span>
                                    <span
                                      className={`px-1.5 py-0.5 rounded text-[9px] font-mono font-bold ${
                                        q.isSpecialtyMatch
                                          ? 'bg-emerald-400/20 text-emerald-300'
                                          : 'bg-stone-800 text-stone-300'
                                      }`}
                                    >
                                      {q.specialtyBadge}
                                    </span>
                                  </div>
                                  <p className="text-[10px] text-stone-400 mt-0.5 italic">{q.quoteText}</p>
                                </div>
                                <div className="text-right font-mono shrink-0">
                                  <div className="text-sm font-black text-emerald-400 tabular-nums">
                                    ₦{activePrice.toLocaleString()}
                                  </div>
                                  <div
                                    className={`text-[10px] font-bold tabular-nums ${
                                      netProfit >= 0 ? 'text-cyan-300' : 'text-rose-400'
                                    }`}
                                  >
                                    {netProfit >= 0
                                      ? `+₦${netProfit.toLocaleString()} profit`
                                      : `-₦${Math.abs(netProfit).toLocaleString()} vs cost`}
                                  </div>
                                </div>
                              </div>
                              <div className="grid grid-cols-2 gap-1.5">
                                <button
                                  type="button"
                                  disabled={isNegotiated}
                                  onClick={() => {
                                    soundEngine.playCoin();
                                    setNegotiatedDealerBids((prev) => ({ ...prev, [negKey]: true }));
                                  }}
                                  className="py-1.5 rounded-lg bg-sky-500/20 hover:bg-sky-500/35 disabled:bg-stone-900 disabled:text-stone-500 border border-sky-400/40 text-sky-200 font-bold text-[10px] cursor-pointer"
                                >
                                  {isNegotiated
                                    ? '✓ Counter Accepted'
                                    : `Negotiate → ₦${q.maxNegotiatedPriceNaira.toLocaleString()}`}
                                </button>
                                <button
                                  type="button"
                                  disabled={!hasNpcStaff}
                                  onClick={() => {
                                    const res = onOfferToNpcDealer(
                                      offerVehicleId,
                                      q.dealershipId,
                                      activePrice,
                                      offerPayoutTarget
                                    );
                                    setDealerNotice(res);
                                    if (res.ok) soundEngine.playUpgradeChime();
                                  }}
                                  className="py-1.5 rounded-lg bg-emerald-400 hover:bg-emerald-300 disabled:bg-stone-800 disabled:text-stone-500 text-stone-950 font-black text-[10px] font-['Bungee'] cursor-pointer"
                                >
                                  {hasNpcStaff ? `NPC SELL TO ${q.shortName.toUpperCase()}` : 'HIRE NPC TO SELL'}
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    );
                  })()}
                </div>
              )}

              {onSellVehicle && (
                <>
                  {!hasNpcStaff && (
                    <div className="p-3 rounded-xl bg-amber-950/50 border border-amber-400/50 text-xs font-bold text-amber-200">
                      🔒 Only your hired NPC staff can sell cars! Hire an NPC in Phone → MyBiz → HR first.
                    </div>
                  )}
                  <div className="p-3.5 rounded-2xl bg-cyan-950/35 border border-cyan-500/40 flex items-center gap-3">
                    <Coins className="w-5 h-5 text-cyan-300 shrink-0" />
                    <div className="text-xs text-stone-200 leading-relaxed">
                      <strong className="text-emerald-300">Profitable Garage &amp; Salvage Flips:</strong> Clean low-mileage rides (<strong className="text-emerald-300">MINT FLIP +12%</strong>) and repaired accidented cars (<strong className="text-amber-300">RESTORED FLIP +22%</strong>) sell at a profit — or pitch directly to the 5 NPC Dealerships above for even higher specialty offers!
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
                      ) : !hasNpcStaff ? (
                        <div className="text-[10px] font-mono text-amber-300 bg-amber-950/40 border border-amber-500/30 rounded-lg px-2.5 py-1.5 text-center">
                          🔒 Hire NPC Staff in MyBiz → HR to sell cars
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
                            NPC SELL TO BANK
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
                            NPC SELL FOR CASH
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
              {dealerNotice && (
                <div
                  className={`p-3 rounded-xl border text-xs font-bold ${
                    dealerNotice.ok
                      ? 'bg-emerald-950/60 border-emerald-500/50 text-emerald-200'
                      : 'bg-rose-950/60 border-rose-500/50 text-rose-200'
                  }`}
                >
                  {dealerNotice.msg}
                </div>
              )}

              {/* Direct Offer to Current NPC Dealership Counter */}
              {onOfferToNpcDealer && ownedVehicles.length > 1 && (() => {
                const sellableIds = ownedVehicles.filter(
                  (vid) => !hiredContracts.some((c) => c.vehicleId === vid)
                );
                if (sellableIds.length === 0) return null;
                const activeVid = sellableIds.includes(offerVehicleId) ? offerVehicleId : sellableIds[0];
                const quotes = computeNpcDealershipOffers(activeVid, vehicleMaintenance[activeVid]);
                const thisQuote = quotes.find((q) => q.dealershipId === activeDealershipId) || quotes[0];
                if (!thisQuote) return null;
                const negKey = `${activeVid}:${thisQuote.dealershipId}`;
                const isNegotiated = Boolean(negotiatedDealerBids[negKey]);
                const bidPrice = isNegotiated ? thisQuote.maxNegotiatedPriceNaira : thisQuote.offerPriceNaira;
                const spec = DEALERSHIP_VEHICLE_MAP[activeVid];
                return (
                  <div className="p-3.5 rounded-2xl bg-gradient-to-r from-amber-950/50 to-stone-900 border border-amber-400/45 flex flex-col md:flex-row md:items-center justify-between gap-3">
                    <div className="min-w-0 space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <Handshake className="w-4 h-4 text-amber-300 shrink-0" />
                        <span className="text-xs font-black font-['Bungee'] text-amber-300">
                          OFFER YOUR CAR TO {activeShowroom.shortName.toUpperCase()}
                        </span>
                        <span className="px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 text-[9px] font-mono font-bold">
                          {thisQuote.specialtyBadge}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 flex-wrap text-[11px]">
                        <select
                          value={activeVid}
                          onChange={(e) => setOfferVehicleId(e.target.value)}
                          className="px-2 py-1 rounded-lg bg-stone-950 border border-stone-700 text-white font-bold text-xs"
                        >
                          {sellableIds.map((vid) => (
                            <option key={vid} value={vid}>
                              {DEALERSHIP_VEHICLE_MAP[vid]?.name || vid}
                            </option>
                          ))}
                        </select>
                        <span className="text-stone-300 font-mono">
                          Bid: <strong className="text-emerald-300">₦{bidPrice.toLocaleString()}</strong>
                          {spec?.price ? ` (Retail ₦${spec.price.toLocaleString()})` : ''}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0 flex-wrap">
                      <button
                        type="button"
                        disabled={isNegotiated}
                        onClick={() => {
                          soundEngine.playCoin();
                          setNegotiatedDealerBids((prev) => ({ ...prev, [negKey]: true }));
                        }}
                        className="px-2.5 py-2 rounded-xl bg-sky-500/20 hover:bg-sky-500/35 disabled:bg-stone-800 disabled:text-stone-500 border border-sky-400/40 text-sky-200 font-bold text-[10px] cursor-pointer"
                      >
                        {isNegotiated ? 'Negotiated ✓' : `Counter ₦${thisQuote.maxNegotiatedPriceNaira.toLocaleString()}`}
                      </button>
                      <button
                        type="button"
                        disabled={!hasNpcStaff}
                        onClick={() => {
                          const res = onOfferToNpcDealer(activeVid, activeDealershipId, bidPrice, 'BANK');
                          setDealerNotice(res);
                          if (res.ok) soundEngine.playUpgradeChime();
                        }}
                        className="px-3.5 py-2 rounded-xl bg-emerald-400 hover:bg-emerald-300 disabled:bg-stone-800 disabled:text-stone-500 text-stone-950 font-black text-[10px] font-['Bungee'] cursor-pointer"
                      >
                        {hasNpcStaff ? `NPC SELL · ₦${(bidPrice / 1_000_000).toFixed(2)}M` : 'HIRE NPC TO SELL'}
                      </button>
                    </div>
                  </div>
                );
              })()}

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
                          <div className="space-y-2">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleBuy(vehicle, false);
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
                                : `BUY CLEAN — ₦${vehicle.price.toLocaleString()}`}
                            </button>
                            {(() => {
                              const salvagePrice =
                                vehicle.accidentedPriceNaira ||
                                Math.max(250_000, Math.round((vehicle.price * 0.48) / 25000) * 25000);
                              const canAffordSalvage = totalAvailableFunds >= salvagePrice;
                              const reqParts = vehicle.requiredRepairParts || [
                                'ENGINE_BLOCK',
                                'RADIATOR',
                                'BUMPER_FRAME',
                              ];
                              return (
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleBuy(vehicle, true);
                                  }}
                                  disabled={!canAffordSalvage}
                                  className={`w-full py-2.5 px-3 rounded-xl font-black text-[11px] font-['Bungee'] flex flex-col items-center justify-center gap-0.5 transition-all cursor-pointer border ${
                                    !canAffordSalvage
                                      ? 'bg-stone-900 border-stone-800 text-stone-500 cursor-not-allowed'
                                      : 'bg-rose-950/60 hover:bg-rose-900/70 border-rose-500/50 text-rose-200 active:scale-95'
                                  }`}
                                >
                                  <span>
                                    🚧 BUY ACCIDENTED SALVAGE — ₦{salvagePrice.toLocaleString()}
                                  </span>
                                  <span className="text-[9.5px] font-mono font-normal text-rose-300">
                                    Task: Missing {reqParts.join(', ')} (buy or import &amp; 1-wk mechanic fix)
                                  </span>
                                </button>
                              );
                            })()}
                          </div>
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
