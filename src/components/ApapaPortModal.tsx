import React from 'react';
import {
  Anchor,
  Backpack,
  Car,
  CheckCircle2,
  Clock,
  Coins,
  Navigation,
  Package,
  ShieldAlert,
  Ship,
  Truck,
  Warehouse,
  Wrench,
  X,
} from 'lucide-react';
import {
  AlabaGoodsId,
  BusModelId,
  DrugItemId,
  FreightShipTierId,
  FreightVoyageOrder,
  ImportOrderRecord,
  InventoryItem,
  OwnedFreightShip,
  PortStoredVehicle,
  RamazonItemId,
  RamazonShipmentRecord,
} from '../types/game';
import {
  APAPA_BULK_CARGO_TIERS,
  APAPA_PORT_TERMINAL,
  AUTO_PART_IMPORT_MAP,
  FREIGHT_SHIP_CATALOG,
  FREIGHT_SHIP_MAP,
  IMPORT_LICENSE_CONFIG,
  ISLAND_CAR_DEALERSHIP_CONFIG,
  REPAIR_PART_MAP,
} from '../game/economyData';
import { DEALERSHIP_VEHICLE_MAP, DEALERSHIP_VEHICLES } from '../game/dealershipData';
import {
  RAMAZON_PRODUCT_MAP,
  getLiveUsdNgnRate,
  getRamazonCustomsDutyNaira,
  getRamazonTrunkCapacity,
} from '../game/naijaVestAndUnderground';
import { BAG_MAX_ITEMS, getBagTotalItems } from '../game/storageSystem';
import { formatGameDate } from '../hooks/useGameSave';
import { soundEngine } from '../audio/soundEngine';

interface ApapaPortModalProps {
  isOpen: boolean;
  onClose: () => void;
  dayNumber: number;
  walletNaira: number;
  bankBalanceNaira: number;
  importOrders: ImportOrderRecord[];
  onClearImportOrder: (orderId: string, payFrom: 'WALLET' | 'BANK', expedite?: boolean) => boolean;
  portStoredVehicles?: PortStoredVehicle[];
  ownedAutoParts?: Record<string, number>;
  hasIslandDealership?: boolean;
  onDrivePortVehicle?: (portVehicleId: string) => { ok: boolean; msg: string };
  onTowPortVehicle?: (
    portVehicleId: string,
    destination: 'GARAGE' | 'MECHANIC' | 'ISLAND_DEALERSHIP',
    payFrom: 'WALLET' | 'BANK'
  ) => { ok: boolean; msg: string };
  onSellPortVehicle?: (
    portVehicleId: string,
    payoutTarget: 'BANK' | 'WALLET'
  ) => { ok: boolean; msg: string };
  selectedBusId?: string;
  ramazonShipments?: RamazonShipmentRecord[];
  ramazonCargoInventory?: Partial<Record<RamazonItemId, number>>;
  alabaCargoInventory?: Partial<Record<AlabaGoodsId, number>>;
  bagInventory?: InventoryItem[];
  drugInventory?: Partial<Record<DrugItemId, number>>;
  kushGrams?: number;
  usdtNairaPrice?: number;
  onClearRamazonAtPort?: (
    shipmentId: string,
    payFrom: 'WALLET' | 'BANK',
    expedite?: boolean
  ) => { ok: boolean; msg: string };
  onClaimRamazonShipment?: (
    shipmentId: string,
    destination?: 'VEHICLE' | 'BAG'
  ) => { ok: boolean; msg: string };
  hasImportLicense?: boolean;
  onBuyImportLicense?: (payFrom: 'BANK' | 'WALLET') => { ok: boolean; msg: string };
  ownedFreightShips?: OwnedFreightShip[];
  freightVoyages?: FreightVoyageOrder[];
  apapaFreightRevenueNaira?: number;
  apapaVoyagesCompleted?: number;
  onBuyFreightShip?: (
    tierId: FreightShipTierId,
    customName?: string,
    payFrom?: 'BANK' | 'WALLET'
  ) => { ok: boolean; msg: string };
  onLaunchFreightVoyage?: (params: {
    shipId: string;
    cargoType: 'BULK_CARS' | 'BULK_CARGO' | 'MEGA_CHARTER';
    containersUsed: number;
    targetVehicleIds?: BusModelId[];
    bulkCargoTierId?: string;
    payFrom: 'BANK' | 'WALLET';
  }) => { ok: boolean; msg: string };
  onClaimFreightVoyage?: (
    voyageId: string,
    carDisposition?: 'INSTANT_WHOLESALE' | 'PORT_YARD',
    payoutTarget?: 'BANK' | 'WALLET'
  ) => { ok: boolean; msg: string };
}

type PortTab = 'CUSTOMS_CLEAR' | 'PORT_YARD' | 'FREIGHT_INDUSTRY' | 'CARGO_HISTORY';

export const ApapaPortModal: React.FC<ApapaPortModalProps> = ({
  isOpen,
  onClose,
  dayNumber,
  walletNaira,
  bankBalanceNaira,
  importOrders,
  onClearImportOrder,
  portStoredVehicles = [],
  ownedAutoParts = {},
  hasIslandDealership = false,
  onDrivePortVehicle,
  onTowPortVehicle,
  onSellPortVehicle,
  selectedBusId = 'KEKE_NAPEP',
  ramazonShipments = [],
  ramazonCargoInventory = {},
  alabaCargoInventory = {},
  bagInventory = [],
  drugInventory = {},
  kushGrams = 0,
  usdtNairaPrice,
  onClearRamazonAtPort,
  onClaimRamazonShipment,
  hasImportLicense = false,
  onBuyImportLicense,
  ownedFreightShips = [],
  freightVoyages = [],
  apapaFreightRevenueNaira = 0,
  apapaVoyagesCompleted = 0,
  onBuyFreightShip,
  onLaunchFreightVoyage,
  onClaimFreightVoyage,
}) => {
  const [payFrom, setPayFrom] = React.useState<'WALLET' | 'BANK'>('BANK');
  const [activeTab, setActiveTab] = React.useState<PortTab>('CUSTOMS_CLEAR');
  const [ramazonNotice, setRamazonNotice] = React.useState<{ text: string; ok: boolean } | null>(null);
  const [customShipName, setCustomShipName] = React.useState<string>('');
  const [dispatchCargoTypeByShip, setDispatchCargoTypeByShip] = React.useState<
    Record<string, 'BULK_CARGO' | 'BULK_CARS' | 'MEGA_CHARTER'>
  >({});
  const [dispatchContainersByShip, setDispatchContainersByShip] = React.useState<Record<string, number>>({});
  const [dispatchBulkTierByShip, setDispatchBulkTierByShip] = React.useState<Record<string, string>>({});
  const [dispatchVehicleByShip, setDispatchVehicleByShip] = React.useState<Record<string, BusModelId>>({});

  if (!isOpen) return null;

  const pendingOrders = importOrders.filter((o) => !o.cleared);
  const clearedOrders = importOrders.filter((o) => o.cleared);
  const unclaimedRamazon = ramazonShipments.filter((s) => s.claimedQty < s.qty);
  const activeVoyages = freightVoyages.filter((v) => !v.claimed);
  const readyVoyages = activeVoyages.filter((v) => dayNumber >= v.arrivalDay);
  const bulkCarModels = React.useMemo(
    () =>
      DEALERSHIP_VEHICLES.filter((v) => v.price >= 5_000_000)
        .sort((a, b) => b.price - a.price)
        .slice(0, 24),
    []
  );
  const availFunds = payFrom === 'BANK' ? bankBalanceNaira : walletNaira;

  const ownedPartsEntries = Object.entries(ownedAutoParts).filter(([, qty]) => (Number(qty) || 0) > 0);
  const totalOwnedParts = ownedPartsEntries.reduce((s, [, qty]) => s + (Number(qty) || 0), 0);

  const liveRate = getLiveUsdNgnRate(usdtNairaPrice);
  const trunkCap = getRamazonTrunkCapacity(selectedBusId);
  const usedTrunk =
    (Object.values(ramazonCargoInventory) as Array<number | undefined>).reduce<number>(
      (s, n) => s + (Number(n) || 0),
      0
    ) +
    (Object.values(alabaCargoInventory) as Array<number | undefined>).reduce<number>(
      (s, n) => s + (Number(n) || 0),
      0
    );
  const freeTrunkSlots = Math.max(0, trunkCap - usedTrunk);
  const usedBag = getBagTotalItems(bagInventory, drugInventory, kushGrams);
  const freeBagSlots = Math.max(0, BAG_MAX_ITEMS - usedBag);

  return (
    <div
      onPointerDown={(e) => e.stopPropagation()}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-[95] bg-stone-950/90 flex items-center justify-center p-3 sm:p-5 pointer-events-auto"
    >
      <div className="w-full max-w-2xl max-h-[90dvh] flex flex-col bg-stone-900 border-2 border-cyan-400/75 rounded-3xl shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-stone-800 bg-gradient-to-r from-cyan-950/80 via-stone-900 to-stone-900 flex items-start justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-12 h-12 rounded-2xl bg-cyan-500/20 border border-cyan-400/60 flex items-center justify-center text-cyan-300 shrink-0">
              <Anchor className="w-6 h-6" />
            </div>
            <div className="min-w-0">
              <div className="text-[10px] font-mono font-black text-cyan-300 uppercase tracking-wider">
                {APAPA_PORT_TERMINAL.district} · {APAPA_PORT_TERMINAL.z}m Customs Wharf
              </div>
              <h2 className="text-base sm:text-lg font-black font-['Bungee'] text-white truncate">
                {APAPA_PORT_TERMINAL.name}
              </h2>
              <p className="text-[11px] text-stone-400 truncate">
                Clear cars &amp; parts, pick up from Port Storage Yard, drive/tow out, or sell on-site
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-200 cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Balance & Payment Method */}
        <div className="px-4 py-2.5 bg-stone-950/80 border-b border-stone-800 flex flex-wrap items-center justify-between gap-2 text-xs font-mono shrink-0">
          <div className="flex items-center gap-3">
            <span className="text-emerald-400 font-bold">💵 Cash: ₦{walletNaira.toLocaleString()}</span>
            <span className="text-sky-300 font-bold">🏦 Bank: ₦{bankBalanceNaira.toLocaleString()}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setPayFrom('BANK')}
              className={`px-2.5 py-1 rounded-lg border font-bold cursor-pointer ${
                payFrom === 'BANK'
                  ? 'bg-sky-400 border-sky-300 text-stone-950'
                  : 'bg-stone-900 border-stone-700 text-stone-300'
              }`}
            >
              Pay from Bank
            </button>
            <button
              type="button"
              onClick={() => setPayFrom('WALLET')}
              className={`px-2.5 py-1 rounded-lg border font-bold cursor-pointer ${
                payFrom === 'WALLET'
                  ? 'bg-emerald-400 border-emerald-300 text-stone-950'
                  : 'bg-stone-900 border-stone-700 text-stone-300'
              }`}
            >
              Pay Cash
            </button>
          </div>
        </div>

        {/* Sub-Tabs */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 p-2 bg-stone-900/90 border-b border-stone-800 text-[10.5px] font-black font-['Bungee'] shrink-0">
          <button
            type="button"
            onClick={() => setActiveTab('CUSTOMS_CLEAR')}
            className={`py-2 px-2 rounded-xl cursor-pointer transition flex items-center justify-center gap-1.5 ${
              activeTab === 'CUSTOMS_CLEAR'
                ? 'bg-cyan-400 text-stone-950'
                : 'bg-stone-950 text-stone-300 border border-stone-800 hover:border-stone-600'
            }`}
          >
            <Ship className="w-3.5 h-3.5 shrink-0" />
            <span>Customs ({pendingOrders.length + unclaimedRamazon.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('PORT_YARD')}
            className={`py-2 px-2 rounded-xl cursor-pointer transition flex items-center justify-center gap-1.5 ${
              activeTab === 'PORT_YARD'
                ? 'bg-amber-400 text-stone-950'
                : 'bg-stone-950 text-amber-300 border border-amber-500/40 hover:border-amber-400'
            }`}
          >
            <Warehouse className="w-3.5 h-3.5 shrink-0" />
            <span>Port Yard ({portStoredVehicles.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('FREIGHT_INDUSTRY')}
            className={`py-2 px-2 rounded-xl cursor-pointer transition flex items-center justify-center gap-1.5 ${
              activeTab === 'FREIGHT_INDUSTRY'
                ? 'bg-indigo-400 text-stone-950'
                : 'bg-stone-950 text-indigo-300 border border-indigo-500/45 hover:border-indigo-400'
            }`}
          >
            <Anchor className="w-3.5 h-3.5 shrink-0" />
            <span>Ships ({ownedFreightShips.length}){readyVoyages.length > 0 ? ` · ${readyVoyages.length}!` : ''}</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('CARGO_HISTORY')}
            className={`py-2 px-2 rounded-xl cursor-pointer transition flex items-center justify-center gap-1.5 ${
              activeTab === 'CARGO_HISTORY'
                ? 'bg-emerald-400 text-stone-950'
                : 'bg-stone-950 text-stone-300 border border-stone-800 hover:border-stone-600'
            }`}
          >
            <Wrench className="w-3.5 h-3.5 shrink-0" />
            <span>Parts ({totalOwnedParts}) &amp; Log</span>
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {ramazonNotice && (
            <div
              className={`rounded-xl px-3 py-2 text-xs font-bold border ${
                ramazonNotice.ok
                  ? 'bg-emerald-950/60 border-emerald-400/50 text-emerald-200'
                  : 'bg-rose-950/70 border-rose-500/60 text-rose-200'
              }`}
            >
              {ramazonNotice.text}
            </div>
          )}

          {/* TAB 1: CUSTOMS CLEARANCE */}
          {activeTab === 'CUSTOMS_CLEAR' && (
            <>
              <div className="p-3 rounded-2xl bg-stone-950 border border-cyan-500/40 flex flex-wrap items-center justify-between gap-2 text-xs">
                <div>
                  <div className="font-black text-cyan-300">
                    {hasImportLicense
                      ? 'Federal Import Agent License (-32% Agent) Active'
                      : `Federal Import Agent License (-32% Agent) · ₦${IMPORT_LICENSE_CONFIG.costNaira.toLocaleString()}`}
                  </div>
                  <div className="text-[11px] text-stone-400">
                    {hasImportLicense
                      ? '-32% Agent Price active on Cars, Goods, Ramazon USD & Port Clearing + Freight Ship Shipyard unlocked!'
                      : 'Unlock -32% Agent Price on Cars, Goods, Ramazon & Port Clearing + unlock buying your own Freight Ships!'}
                  </div>
                </div>
                {!hasImportLicense && onBuyImportLicense && (
                  <button
                    type="button"
                    disabled={availFunds < IMPORT_LICENSE_CONFIG.costNaira}
                    onClick={() => {
                      const res = onBuyImportLicense(payFrom);
                      setRamazonNotice({ text: res.msg, ok: res.ok });
                      if (res.ok) soundEngine.playUpgradeChime();
                    }}
                    className="px-3 py-1.5 rounded-xl bg-cyan-400 hover:bg-cyan-300 disabled:bg-stone-800 disabled:text-stone-500 text-stone-950 font-black text-[10px] shrink-0 cursor-pointer tabular-nums"
                  >
                    Buy License · ₦200M
                  </button>
                )}
              </div>

              {portStoredVehicles.length > 0 && (
                <div className="p-3 rounded-2xl bg-amber-950/35 border border-amber-400/50 flex items-center justify-between gap-2 text-xs">
                  <div className="text-amber-200">
                    <strong>{portStoredVehicles.length} cleared vehicle(s)</strong> parked in Apapa Port Storage Yard awaiting drive-out, tow, or port sale.
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveTab('PORT_YARD')}
                    className="px-3 py-1.5 rounded-lg bg-amber-400 text-stone-950 font-black text-[10px] font-['Bungee'] shrink-0 cursor-pointer"
                  >
                    OPEN YARD
                  </button>
                </div>
              )}

              {/* Ramazon Overseas Imports — Customs Duty & Pickup */}
              {unclaimedRamazon.length > 0 && (
                <div className="p-3.5 rounded-2xl bg-amber-950/25 border-2 border-amber-400/50 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="text-xs font-black font-['Bungee'] text-amber-300 flex items-center gap-1.5">
                      <Package className="w-4 h-4" />
                      <span>Ramazon Customs &amp; Cargo Pickup ({unclaimedRamazon.length})</span>
                    </div>
                    <div className="flex items-center gap-2 text-[10px] font-mono text-stone-300">
                      <span className="flex items-center gap-1">
                        <Truck className="w-3 h-3 text-cyan-300" />
                        Veh {freeTrunkSlots}/{trunkCap} free
                      </span>
                      <span className="flex items-center gap-1">
                        <Backpack className="w-3 h-3 text-sky-300" />
                        Bag {freeBagSlots}/{BAG_MAX_ITEMS} free
                      </span>
                    </div>
                  </div>

                  <div className="space-y-2">
                    {unclaimedRamazon.map((sh) => {
                      const spec = RAMAZON_PRODUCT_MAP[sh.itemId];
                      const remaining = Math.max(0, sh.qty - sh.claimedQty);
                      const arrived = dayNumber >= sh.arrivalDay;
                      const daysLeft = Math.max(0, sh.arrivalDay - dayNumber);
                      const dutyNaira =
                        sh.customsDutyNaira ?? getRamazonCustomsDutyNaira(sh.totalUsdCost, liveRate);
                      const cleared = Boolean(sh.portCleared);
                      const canAffordDuty = availFunds >= dutyNaira;

                      return (
                        <div
                          key={sh.id}
                          className={`p-3 rounded-xl border space-y-2 ${
                            cleared
                              ? 'bg-stone-950 border-emerald-400/60'
                              : arrived
                                ? 'bg-stone-950 border-amber-400/60'
                                : 'bg-stone-950/75 border-stone-800'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <div className="text-xs font-black text-white">
                                {spec?.icon} {sh.itemName} × {remaining}
                              </div>
                              <div className="text-[10px] font-mono text-stone-400">
                                Ordered {formatGameDate(sh.orderedDay, 'short')} ·{' '}
                                {!arrived ? (
                                  <span className="text-amber-300">
                                    At Sea: Arrives {formatGameDate(sh.arrivalDay, 'short')} ({daysLeft}d left)
                                  </span>
                                ) : !cleared ? (
                                  <span className="text-rose-300 font-bold">
                                    ⚓ Berthed — Customs Duty Unpaid
                                  </span>
                                ) : (
                                  <span className="text-emerald-300 font-bold">
                                    ✓ Port Cleared — Ready to load into Vehicle or Bag
                                  </span>
                                )}
                              </div>
                            </div>
                            <div className="text-right font-mono shrink-0">
                              <div className="text-[9.5px] text-stone-400">Customs Duty</div>
                              <div className={`text-xs font-black ${cleared ? 'text-emerald-300' : 'text-amber-300'}`}>
                                {cleared ? 'PAID ✓' : `₦${dutyNaira.toLocaleString()}`}
                              </div>
                            </div>
                          </div>

                          {arrived && !cleared && onClearRamazonAtPort && (
                            <button
                              type="button"
                              disabled={!canAffordDuty}
                              onClick={() => {
                                const res = onClearRamazonAtPort(sh.id, payFrom);
                                setRamazonNotice({ text: res.msg, ok: res.ok });
                              }}
                              className="w-full py-2 rounded-xl bg-amber-400 hover:bg-amber-300 disabled:bg-stone-800 disabled:text-stone-500 text-stone-950 font-black font-['Bungee'] text-[11px] cursor-pointer"
                            >
                              {canAffordDuty
                                ? `PAY CUSTOMS DUTY & CLEAR · ₦${dutyNaira.toLocaleString()}`
                                : `NEED ₦${dutyNaira.toLocaleString()} IN ${payFrom === 'BANK' ? 'BANK' : 'CASH'}`}
                            </button>
                          )}

                          {cleared && onClaimRamazonShipment && (
                            <div className="grid grid-cols-2 gap-2">
                              <button
                                type="button"
                                disabled={freeTrunkSlots <= 0}
                                onClick={() => {
                                  const res = onClaimRamazonShipment(sh.id, 'VEHICLE');
                                  if (res.ok) soundEngine.playCoin();
                                  setRamazonNotice({ text: res.msg, ok: res.ok });
                                }}
                                className="py-2 px-2 rounded-xl bg-emerald-400 hover:bg-emerald-300 disabled:bg-stone-800 disabled:text-stone-500 text-stone-950 font-black text-[11px] cursor-pointer"
                              >
                                {freeTrunkSlots <= 0
                                  ? 'Vehicle Trunk Full'
                                  : `Load Vehicle (${Math.min(remaining, freeTrunkSlots)})`}
                              </button>
                              <button
                                type="button"
                                disabled={freeBagSlots <= 0}
                                onClick={() => {
                                  const res = onClaimRamazonShipment(sh.id, 'BAG');
                                  if (res.ok) soundEngine.playCoin();
                                  setRamazonNotice({ text: res.msg, ok: res.ok });
                                }}
                                className="py-2 px-2 rounded-xl bg-sky-400 hover:bg-sky-300 disabled:bg-stone-800 disabled:text-stone-500 text-stone-950 font-black text-[11px] cursor-pointer"
                              >
                                {freeBagSlots <= 0
                                  ? 'Driver Bag Full'
                                  : `Load Bag (${Math.min(remaining, freeBagSlots)})`}
                              </button>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {pendingOrders.length === 0 && unclaimedRamazon.length === 0 ? (
                <div className="p-6 rounded-2xl bg-stone-950 border border-stone-800 text-center space-y-2">
                  <Ship className="w-10 h-10 text-cyan-400/70 mx-auto" />
                  <div className="text-sm font-black text-white">No Pending Customs Clearances</div>
                  <p className="text-xs text-stone-400 max-w-md mx-auto leading-relaxed">
                    Open the <strong className="text-cyan-300">Car Import</strong> or <strong className="text-amber-300">Ramazon</strong> app on your Phone/Laptop to ship cars, missing accident parts, engines, or wholesale containers to Apapa Wharf!
                  </p>
                </div>
              ) : (
                pendingOrders.map((order) => {
                  const arrived = dayNumber >= order.arrivalDay;
                  const expediteFee = arrived ? 0 : 25000;
                  const totalDue = order.clearingFeeNaira + expediteFee;
                  const canAfford = availFunds >= totalDue;
                  const spec = order.vehicleId ? DEALERSHIP_VEHICLE_MAP[order.vehicleId] : undefined;
                  const partSpec = order.partId ? AUTO_PART_IMPORT_MAP[order.partId] : undefined;

                  return (
                    <div
                      key={order.id}
                      className={`p-4 rounded-2xl border-2 space-y-2.5 ${
                        arrived
                          ? 'bg-stone-950 border-emerald-400/70'
                          : 'bg-stone-950/75 border-amber-400/50'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="w-10 h-10 rounded-xl bg-stone-900 border border-stone-700 flex items-center justify-center shrink-0">
                            {order.kind === 'VEHICLE' ? (
                              <Car className="w-5 h-5 text-amber-300" />
                            ) : order.kind === 'ENGINE' || order.kind === 'PART' ? (
                              <Wrench className="w-5 h-5 text-sky-400" />
                            ) : (
                              <Package className="w-5 h-5 text-emerald-400" />
                            )}
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className="text-xs font-black text-white truncate">{order.title}</span>
                              {order.kind === 'PART' && partSpec && (
                                <span className="px-1.5 py-0.5 rounded bg-sky-500/20 border border-sky-400/50 text-[9px] font-mono font-black text-sky-300">
                                  AUTO PART ×{order.partQty ?? 1}
                                </span>
                              )}
                              {order.isAccidented && (
                                <span className="px-1.5 py-0.5 rounded bg-rose-500/20 border border-rose-400/50 text-[9px] font-mono font-black text-rose-300">
                                  ACCIDENTED SALVAGE
                                </span>
                              )}
                              {spec?.importOnly && (
                                <span className="px-1.5 py-0.5 rounded bg-cyan-500/20 border border-cyan-400/50 text-[9px] font-mono font-black text-cyan-300">
                                  IMPORT EXCLUSIVE
                                </span>
                              )}
                              {order.forResale && (
                                <span className="px-1.5 py-0.5 rounded bg-emerald-500/20 border border-emerald-400/50 text-[9px] font-mono font-black text-emerald-300">
                                  FOR RESALE STOCK
                                </span>
                              )}
                            </div>
                            <div className="text-[10px] font-mono text-stone-400">
                              Ordered {formatGameDate(order.orderedDay, 'short')} ·{' '}
                              {arrived ? (
                                <span className="text-emerald-400 font-bold">⚓ BERTHED AT WHARF</span>
                              ) : (
                                <span className="text-amber-300">
                                  🚢 Arrives {formatGameDate(order.arrivalDay, 'short')} ({order.arrivalDay - dayNumber}d left)
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

                        <div className="text-right shrink-0 font-mono">
                          <div className="text-[10px] text-stone-400">Customs Duty</div>
                          <div className="text-xs font-black text-amber-300">
                            ₦{order.clearingFeeNaira.toLocaleString()}
                          </div>
                        </div>
                      </div>

                      {order.kind === 'VEHICLE' && (
                        <div className="p-2 rounded-xl bg-cyan-950/35 border border-cyan-500/30 text-[10px] text-cyan-200">
                          Cleared vehicles are parked in the <strong>Apapa Port Yard</strong> until you drive them out, tow them to Garage/Mechanic/Dealership, or sell at port.
                        </div>
                      )}

                      {order.isAccidented && order.damagedParts && order.damagedParts.length > 0 && (
                        <div className="p-2 rounded-xl bg-rose-950/35 border border-rose-500/30 text-[10px] text-rose-200 flex items-start gap-1.5">
                          <ShieldAlert className="w-3.5 h-3.5 text-rose-400 shrink-0 mt-0.5" />
                          <span>
                            Missing / damaged parts task:{' '}
                            <strong>
                              {order.damagedParts
                                .map((pid) => AUTO_PART_IMPORT_MAP[pid]?.name || REPAIR_PART_MAP[pid]?.name || pid)
                                .join(', ')}
                            </strong>
                          </span>
                        </div>
                      )}

                      {order.kind === 'GOODS' && order.expectedProfitNaira && (
                        <div className="p-2 rounded-xl bg-emerald-950/35 border border-emerald-500/30 text-[11px] font-mono flex items-center justify-between">
                          <span className="text-emerald-200">Wholesale Buyer Payout on Clearance:</span>
                          <span className="font-black text-emerald-400">
                            +₦{order.expectedProfitNaira.toLocaleString()}
                          </span>
                        </div>
                      )}

                      <div className="flex items-center justify-between gap-2 pt-1">
                        {!arrived && (
                          <span className="text-[10px] font-mono text-amber-300 flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            Express Fast-Track adds ₦25,000
                          </span>
                        )}
                        <button
                          type="button"
                          disabled={!canAfford}
                          onClick={() => {
                            const ok = onClearImportOrder(order.id, payFrom, !arrived);
                            if (ok) {
                              soundEngine.playUpgradeChime();
                              if (order.kind === 'VEHICLE') {
                                setRamazonNotice({
                                  text: `${order.title} cleared customs and is now parked in Apapa Port Storage Yard!`,
                                  ok: true,
                                });
                                setActiveTab('PORT_YARD');
                              } else if (order.kind === 'PART') {
                                setRamazonNotice({
                                  text: `Picked up ${order.title} from customs! Deliver car + parts to a Mechanic for 1-week restoration.`,
                                  ok: true,
                                });
                              }
                            }
                          }}
                          className={`ml-auto px-4 py-2 rounded-xl font-black font-['Bungee'] text-[11px] cursor-pointer ${
                            canAfford
                              ? arrived
                                ? 'bg-emerald-400 hover:bg-emerald-300 text-stone-950'
                                : 'bg-amber-400 hover:bg-amber-300 text-stone-950'
                              : 'bg-stone-800 text-stone-500 cursor-not-allowed'
                          }`}
                        >
                          {arrived
                            ? `CLEAR & PICK UP · ₦${order.clearingFeeNaira.toLocaleString()}`
                            : `FAST-TRACK & CLEAR · ₦${totalDue.toLocaleString()}`}
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </>
          )}

          {/* TAB 2: PORT STORAGE YARD (CLEARED IMPORTED CARS WAITING FOR DRIVE/TOW/SALE) */}
          {activeTab === 'PORT_YARD' && (
            <div className="space-y-3">
              <div className="p-3 rounded-2xl bg-cyan-950/35 border border-cyan-500/40 text-xs text-cyan-100 leading-relaxed">
                <strong>Apapa Port Storage Yard:</strong> Every cleared vehicle stays parked here until you <strong>Drive Away</strong>, <strong>Tow</strong> to your Garage / Mechanic (for 1-week restoration) / Island Dealership Lot, or <strong>Sell directly at Port</strong>.
              </div>

              {portStoredVehicles.length === 0 ? (
                <div className="p-6 rounded-2xl bg-stone-950 border border-stone-800 text-center space-y-2">
                  <Warehouse className="w-10 h-10 text-amber-400/60 mx-auto" />
                  <div className="text-sm font-black text-white">Port Storage Yard Empty</div>
                  <p className="text-xs text-stone-400 max-w-md mx-auto">
                    Import cars via Phone → Car Import and clear them in the Customs tab. Cleared vehicles will be stored right here.
                  </p>
                </div>
              ) : (
                portStoredVehicles.map((pv) => {
                  const spec = DEALERSHIP_VEHICLE_MAP[pv.vehicleId];
                  const missingEngine = pv.isAccidented && pv.damagedParts.includes('ENGINE_BLOCK');
                  const hasSalvageIssues = pv.isAccidented && pv.damagedParts.length > 0;
                  const landedCost = pv.costPaidNaira + pv.clearingFeeNaira;
                  const portResalePrice = hasSalvageIssues
                    ? Math.round(landedCost * 1.05)
                    : Math.round((spec?.price || landedCost) * 1.08);
                  const profitEst = portResalePrice - landedCost;

                  return (
                    <div
                      key={pv.id}
                      className={`p-4 rounded-2xl border-2 space-y-3 ${
                        hasSalvageIssues
                          ? 'bg-stone-950 border-rose-500/60'
                          : 'bg-stone-950 border-emerald-500/60'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="text-sm font-black text-white font-['Bungee'] truncate">
                              {pv.title || spec?.name || pv.vehicleId}
                            </span>
                            <span
                              className={`px-1.5 py-0.5 rounded text-[9px] font-mono font-black ${
                                hasSalvageIssues
                                  ? 'bg-rose-500/20 border border-rose-400/50 text-rose-300'
                                  : 'bg-emerald-500/20 border border-emerald-400/50 text-emerald-300'
                              }`}
                            >
                              {hasSalvageIssues ? 'ACCIDENTED SALVAGE' : 'CLEAN CLEARED'}
                            </span>
                          </div>
                          <div className="text-[10.5px] font-mono text-stone-300 mt-1 flex flex-wrap gap-x-3 gap-y-0.5">
                            <span>Odometer: <strong className="text-amber-300">{pv.mileageKm.toLocaleString()} km</strong></span>
                            <span>Speed: <strong>{spec?.speed ?? 120} km/h</strong></span>
                            <span>Seats: <strong>{spec?.capacity ?? 4}</strong></span>
                            <span>{spec?.hasAC !== false ? '❄️ AC' : 'No AC'}</span>
                            <span>Cleared Day {pv.clearedDay}</span>
                          </div>
                        </div>

                        <div className="text-right font-mono shrink-0">
                          <div className="text-[9.5px] text-stone-400">Port Resale Value</div>
                          <div className="text-sm font-black text-emerald-400 tabular-nums">
                            ₦{portResalePrice.toLocaleString()}
                          </div>
                          <div className={`text-[10px] font-bold ${profitEst >= 0 ? 'text-cyan-300' : 'text-rose-400'}`}>
                            {profitEst >= 0 ? `+₦${profitEst.toLocaleString()}` : `-₦${Math.abs(profitEst).toLocaleString()}`}
                          </div>
                        </div>
                      </div>

                      {hasSalvageIssues && (
                        <div className="p-2.5 rounded-xl bg-rose-950/40 border border-rose-500/35 text-[10.5px] text-rose-200 space-y-1">
                          <div className="font-bold flex items-center gap-1.5">
                            <ShieldAlert className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                            <span>Repair Task — Missing / Damaged Parts ({pv.damagedParts.length}):</span>
                          </div>
                          <div className="text-rose-100">
                            {pv.damagedParts
                              .map((pid) => AUTO_PART_IMPORT_MAP[pid]?.name || REPAIR_PART_MAP[pid]?.name || pid)
                              .join(' · ')}
                          </div>
                          <div className="text-[10px] text-amber-200">
                            {missingEngine
                              ? 'Cannot drive without an Engine Block — tow to Mechanic after buying/importing missing parts!'
                              : 'Tow to Mechanic (₦55,000) with your parts for 1-week full restoration, or drive carefully.'}
                          </div>
                        </div>
                      )}

                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                        {onDrivePortVehicle && (
                          <button
                            type="button"
                            disabled={missingEngine}
                            onClick={() => {
                              const res = onDrivePortVehicle(pv.id);
                              setRamazonNotice({ text: res.msg, ok: res.ok });
                              if (res.ok) {
                                soundEngine.playUpgradeChime();
                                onClose();
                              }
                            }}
                            className="py-2 px-2 rounded-xl bg-emerald-400 hover:bg-emerald-300 disabled:bg-stone-800 disabled:text-stone-500 text-stone-950 font-black text-[10px] flex items-center justify-center gap-1 cursor-pointer"
                          >
                            <Navigation className="w-3.5 h-3.5 shrink-0" />
                            <span>{missingEngine ? 'No Engine' : 'Drive Away'}</span>
                          </button>
                        )}

                        {onTowPortVehicle && (
                          <>
                            <button
                              type="button"
                              disabled={availFunds < ISLAND_CAR_DEALERSHIP_CONFIG.towToMechanicFeeNaira}
                              onClick={() => {
                                const res = onTowPortVehicle(pv.id, 'MECHANIC', payFrom);
                                setRamazonNotice({ text: res.msg, ok: res.ok });
                                if (res.ok) soundEngine.playUpgradeChime();
                              }}
                              className="py-2 px-2 rounded-xl bg-sky-400 hover:bg-sky-300 disabled:bg-stone-800 disabled:text-stone-500 text-stone-950 font-black text-[10px] flex items-center justify-center gap-1 cursor-pointer"
                            >
                              <Wrench className="w-3.5 h-3.5 shrink-0" />
                              <span>Tow Mech (₦{(ISLAND_CAR_DEALERSHIP_CONFIG.towToMechanicFeeNaira / 1000).toFixed(0)}k)</span>
                            </button>

                            <button
                              type="button"
                              disabled={availFunds < ISLAND_CAR_DEALERSHIP_CONFIG.towToGarageFeeNaira}
                              onClick={() => {
                                const res = onTowPortVehicle(pv.id, 'GARAGE', payFrom);
                                setRamazonNotice({ text: res.msg, ok: res.ok });
                                if (res.ok) soundEngine.playUpgradeChime();
                              }}
                              className="py-2 px-2 rounded-xl bg-amber-400 hover:bg-amber-300 disabled:bg-stone-800 disabled:text-stone-500 text-stone-950 font-black text-[10px] flex items-center justify-center gap-1 cursor-pointer"
                            >
                              <Truck className="w-3.5 h-3.5 shrink-0" />
                              <span>Tow Garage (₦{(ISLAND_CAR_DEALERSHIP_CONFIG.towToGarageFeeNaira / 1000).toFixed(0)}k)</span>
                            </button>
                          </>
                        )}

                        {onSellPortVehicle && (
                          <button
                            type="button"
                            onClick={() => {
                              const res = onSellPortVehicle(pv.id, payFrom);
                              setRamazonNotice({ text: res.msg, ok: res.ok });
                              if (res.ok) soundEngine.playCoin();
                            }}
                            className="py-2 px-2 rounded-xl bg-purple-400 hover:bg-purple-300 text-stone-950 font-black text-[10px] flex items-center justify-center gap-1 cursor-pointer"
                          >
                            <Coins className="w-3.5 h-3.5 shrink-0" />
                            <span>Sell @ Port · ₦{(portResalePrice / 1_000_000).toFixed(1)}M</span>
                          </button>
                        )}
                      </div>

                      {hasIslandDealership && onTowPortVehicle && (
                        <button
                          type="button"
                          disabled={availFunds < ISLAND_CAR_DEALERSHIP_CONFIG.towToDealershipFeeNaira}
                          onClick={() => {
                            const res = onTowPortVehicle(pv.id, 'ISLAND_DEALERSHIP', payFrom);
                            setRamazonNotice({ text: res.msg, ok: res.ok });
                            if (res.ok) soundEngine.playUpgradeChime();
                          }}
                          className="w-full py-2 rounded-xl bg-indigo-500/25 hover:bg-indigo-500/40 border border-indigo-400/50 disabled:opacity-40 text-indigo-200 font-black text-[10px] font-['Bungee'] cursor-pointer"
                        >
                          🏝️ TOW TO ISLAND CAR DEALERSHIP LOT (₦{ISLAND_CAR_DEALERSHIP_CONFIG.towToDealershipFeeNaira.toLocaleString()})
                        </button>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          )}

          {/* TAB 3: APAPA FREIGHT SHIPS & BIG-MONEY MARITIME INDUSTRY */}
          {activeTab === 'FREIGHT_INDUSTRY' && (
            <div className="space-y-4">
              {/* Industry Empire Banner */}
              <div className="p-4 rounded-2xl bg-gradient-to-br from-indigo-950/75 via-stone-950 to-cyan-950/50 border border-indigo-400/55 space-y-2">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="text-[10px] font-mono font-black text-indigo-300 uppercase">
                      Apapa Deep-Water Terminal · Private Shipping Line
                    </div>
                    <h3 className="text-sm font-black font-['Bungee'] text-white">
                      🚢 OWN FREIGHT SHIPS &amp; CONTAINER INDUSTRY
                    </h3>
                    <p className="text-[11px] text-stone-300 mt-0.5">
                      Run your own 10, 20, or 30-container vessels! Ship bulk car fleets, industrial containers &amp; West African freight charters with <strong className="text-emerald-300">₦0 Port/Clearing Fees</strong>.
                    </p>
                  </div>
                  <div className="text-right font-mono bg-black/45 px-3 py-1.5 rounded-xl border border-indigo-500/40 shrink-0">
                    <div className="text-[9.5px] text-stone-400">Lifetime Freight Revenue</div>
                    <div className="text-sm font-black text-emerald-400 tabular-nums">
                      ₦{apapaFreightRevenueNaira.toLocaleString()}
                    </div>
                    <div className="text-[9.5px] text-cyan-300">{apapaVoyagesCompleted} voyages settled</div>
                  </div>
                </div>
              </div>

              {!hasImportLicense ? (
                <div className="p-4 rounded-2xl bg-amber-950/35 border-2 border-amber-400/50 space-y-2.5">
                  <div className="text-xs font-black font-['Bungee'] text-amber-300">
                    🔒 FEDERAL IMPORT AGENT LICENSE (-32%) REQUIRED
                  </div>
                  <p className="text-xs text-stone-300 leading-relaxed">
                    Obtain the <strong>₦200,000,000 Federal Import Agent License (-32% Agent)</strong> first to unlock private Freight Ship commissioning at Apapa Port.
                  </p>
                  {onBuyImportLicense && (
                    <button
                      type="button"
                      disabled={availFunds < IMPORT_LICENSE_CONFIG.costNaira}
                      onClick={() => {
                        const res = onBuyImportLicense(payFrom);
                        setRamazonNotice({ text: res.msg, ok: res.ok });
                        if (res.ok) soundEngine.playUpgradeChime();
                      }}
                      className="px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 disabled:bg-stone-800 disabled:text-stone-500 text-stone-950 font-black text-xs font-['Bungee'] cursor-pointer"
                    >
                      BUY -32% IMPORT LICENSE · ₦200M
                    </button>
                  )}
                </div>
              ) : (
                <>
                  {/* Active / Docked Voyages */}
                  {activeVoyages.length > 0 && (
                    <div className="space-y-2">
                      <div className="text-xs font-black font-['Bungee'] text-emerald-300">
                        ⚓ ACTIVE &amp; DOCKED VOYAGES ({activeVoyages.length})
                      </div>
                      {activeVoyages.map((v) => {
                        const docked = dayNumber >= v.arrivalDay;
                        const netEst = v.expectedRevenueNaira - v.cargoCostNaira - v.portFeePaidNaira;
                        return (
                          <div
                            key={v.id}
                            className={`p-3.5 rounded-2xl border-2 space-y-2.5 ${
                              docked
                                ? 'bg-emerald-950/35 border-emerald-400/70'
                                : 'bg-stone-950 border-amber-400/45'
                            }`}
                          >
                            <div className="flex items-start justify-between gap-2">
                              <div>
                                <div className="flex items-center gap-1.5 flex-wrap">
                                  <span className="text-xs font-black text-white">{v.shipName}</span>
                                  <span className="px-1.5 py-0.5 rounded bg-cyan-500/20 text-cyan-300 text-[9px] font-mono font-bold">
                                    {v.containersUsed} CONTAINERS
                                  </span>
                                  <span className="px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 text-[9px] font-mono font-bold">
                                    ₦0 PORT FEE
                                  </span>
                                </div>
                                <div className="text-[11px] font-bold text-amber-200 mt-0.5">{v.title}</div>
                                <div className="text-[10px] font-mono text-stone-400">
                                  Dispatched Day {v.dispatchedDay} ·{' '}
                                  {docked ? (
                                    <span className="text-emerald-300 font-bold">⚓ DOCKED AT APAPA QUAY</span>
                                  ) : (
                                    <span className="text-amber-300">At Sea · Docks Day {v.arrivalDay}</span>
                                  )}
                                </div>
                              </div>
                              <div className="text-right font-mono shrink-0">
                                <div className="text-[9.5px] text-stone-400">Gross Settlement</div>
                                <div className="text-sm font-black text-emerald-400 tabular-nums">
                                  ₦{v.expectedRevenueNaira.toLocaleString()}
                                </div>
                                <div className="text-[10px] text-cyan-300 font-bold">
                                  Net +₦{netEst.toLocaleString()}
                                </div>
                              </div>
                            </div>

                            {docked && onClaimFreightVoyage && (
                              <div className="flex flex-wrap gap-2">
                                <button
                                  type="button"
                                  onClick={() => {
                                    const res = onClaimFreightVoyage(v.id, 'INSTANT_WHOLESALE', payFrom);
                                    setRamazonNotice({ text: res.msg, ok: res.ok });
                                    if (res.ok) soundEngine.playUpgradeChime();
                                  }}
                                  className="flex-1 py-2 px-3 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-stone-950 font-black text-[10.5px] font-['Bungee'] cursor-pointer"
                                >
                                  SETTLE WHOLESALE TO {payFrom} · +₦{(v.expectedRevenueNaira / 1_000_000).toFixed(1)}M
                                </button>
                                {v.cargoType === 'BULK_CARS' && (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      const res = onClaimFreightVoyage(v.id, 'PORT_YARD', payFrom);
                                      setRamazonNotice({ text: res.msg, ok: res.ok });
                                      if (res.ok) {
                                        soundEngine.playUpgradeChime();
                                        setActiveTab('PORT_YARD');
                                      }
                                    }}
                                    className="py-2 px-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-stone-950 font-black text-[10.5px] font-['Bungee'] cursor-pointer"
                                  >
                                    OFFLOAD {v.containersUsed} CARS TO PORT YARD
                                  </button>
                                )}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {/* Owned Freight Fleet & Dispatch Controls */}
                  {ownedFreightShips.length > 0 && (
                    <div className="space-y-3">
                      <div className="text-xs font-black font-['Bungee'] text-indigo-300">
                        🚢 YOUR APAPA FREIGHT FLEET ({ownedFreightShips.length})
                      </div>
                      {ownedFreightShips.map((ship) => {
                        const spec = FREIGHT_SHIP_MAP[ship.tierId];
                        const isBusy = activeVoyages.some((v) => v.shipId === ship.id);
                        const cargoMode = dispatchCargoTypeByShip[ship.id] || 'BULK_CARGO';
                        const containers = Math.max(
                          1,
                          Math.min(
                            ship.containerCapacity,
                            dispatchContainersByShip[ship.id] ?? ship.containerCapacity
                          )
                        );
                        const tierId = dispatchBulkTierByShip[ship.id] || APAPA_BULK_CARGO_TIERS[0].id;
                        const tier =
                          APAPA_BULK_CARGO_TIERS.find((t) => t.id === tierId) || APAPA_BULK_CARGO_TIERS[0];
                        const pickedVehId =
                          dispatchVehicleByShip[ship.id] || bulkCarModels[0]?.id || 'PRADO_2018';
                        const pickedVehSpec = DEALERSHIP_VEHICLE_MAP[pickedVehId];

                        let estCost = 0;
                        let estRev = 0;
                        if (cargoMode === 'BULK_CARGO') {
                          estCost = tier.costPerContainerNaira * containers;
                          estRev = tier.revenuePerContainerNaira * containers;
                        } else if (cargoMode === 'BULK_CARS') {
                          const unitRetail = pickedVehSpec?.price || 8_000_000;
                          estCost = Math.round((unitRetail * 0.42) / 10_000) * 10_000 * containers;
                          estRev = Math.round((unitRetail * 1.18) / 10_000) * 10_000 * containers;
                        } else {
                          const perC = Math.round((spec?.charterPayoutNaira || 48_000_000) / ship.containerCapacity);
                          estCost = containers * 1_500_000;
                          estRev = perC * containers;
                        }
                        const canDispatch = !isBusy && availFunds >= estCost;

                        return (
                          <div
                            key={ship.id}
                            className="p-4 rounded-2xl bg-stone-950 border border-indigo-400/50 space-y-3"
                          >
                            <div className="flex flex-wrap items-start justify-between gap-2">
                              <div>
                                <div className="flex items-center gap-2 flex-wrap">
                                  <span className="text-lg">{spec?.icon || '🚢'}</span>
                                  <span className="text-sm font-black font-['Bungee'] text-white">
                                    {ship.shipName}
                                  </span>
                                  <span className="px-2 py-0.5 rounded bg-indigo-500/25 text-indigo-200 text-[9.5px] font-mono font-bold">
                                    {ship.containerCapacity} CONTAINERS
                                  </span>
                                  <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 text-[9.5px] font-mono font-bold">
                                    ₦0 CLEARING FEE
                                  </span>
                                </div>
                                <div className="text-[10.5px] font-mono text-stone-400 mt-0.5">
                                  Voyages: <strong className="text-white">{ship.totalVoyages}</strong> · Hauled:{' '}
                                  <strong className="text-cyan-300">{ship.totalContainersHauled}c</strong> · Lifetime Net:{' '}
                                  <strong className="text-emerald-300">₦{ship.totalProfitNaira.toLocaleString()}</strong>
                                </div>
                              </div>
                            </div>

                            {isBusy ? (
                              <div className="p-2.5 rounded-xl bg-amber-950/40 border border-amber-500/35 text-xs text-amber-200 font-mono text-center">
                                🌊 Currently assigned to an active voyage above. Claim upon docking to re-dispatch!
                              </div>
                            ) : onLaunchFreightVoyage ? (
                              <div className="space-y-2.5 pt-2 border-t border-stone-800">
                                <div className="grid grid-cols-3 gap-1.5 text-[10px] font-bold">
                                  {(
                                    [
                                      { id: 'BULK_CARGO', label: '📦 Industrial Containers' },
                                      { id: 'BULK_CARS', label: '🚘 Container Cars' },
                                      { id: 'MEGA_CHARTER', label: '🌍 Freight Charter' },
                                    ] as const
                                  ).map((m) => (
                                    <button
                                      key={m.id}
                                      type="button"
                                      onClick={() =>
                                        setDispatchCargoTypeByShip((prev) => ({ ...prev, [ship.id]: m.id }))
                                      }
                                      className={`py-1.5 px-2 rounded-lg border cursor-pointer ${
                                        cargoMode === m.id
                                          ? 'bg-indigo-400 border-indigo-300 text-stone-950'
                                          : 'bg-stone-900 border-stone-800 text-stone-300'
                                      }`}
                                    >
                                      {m.label}
                                    </button>
                                  ))}
                                </div>

                                <div className="flex flex-wrap items-center gap-2 text-xs">
                                  <label className="text-[10.5px] font-mono text-stone-300">
                                    Containers (1–{ship.containerCapacity}):
                                  </label>
                                  <input
                                    type="range"
                                    min={1}
                                    max={ship.containerCapacity}
                                    value={containers}
                                    onChange={(e) =>
                                      setDispatchContainersByShip((prev) => ({
                                        ...prev,
                                        [ship.id]: Number(e.target.value),
                                      }))
                                    }
                                    className="flex-1 accent-indigo-400"
                                  />
                                  <span className="px-2 py-0.5 rounded bg-stone-900 border border-stone-700 font-mono font-black text-indigo-300">
                                    {containers}/{ship.containerCapacity}c
                                  </span>
                                </div>

                                {cargoMode === 'BULK_CARGO' && (
                                  <select
                                    value={tierId}
                                    onChange={(e) =>
                                      setDispatchBulkTierByShip((prev) => ({ ...prev, [ship.id]: e.target.value }))
                                    }
                                    className="w-full px-3 py-2 rounded-xl bg-stone-900 border border-stone-700 text-white text-xs font-bold"
                                  >
                                    {APAPA_BULK_CARGO_TIERS.map((t) => (
                                      <option key={t.id} value={t.id}>
                                        {t.icon} {t.title} — Cost ₦{(t.costPerContainerNaira / 1_000_000).toFixed(1)}M/c → Payout ₦{(t.revenuePerContainerNaira / 1_000_000).toFixed(1)}M/c
                                      </option>
                                    ))}
                                  </select>
                                )}

                                {cargoMode === 'BULK_CARS' && (
                                  <select
                                    value={pickedVehId}
                                    onChange={(e) =>
                                      setDispatchVehicleByShip((prev) => ({
                                        ...prev,
                                        [ship.id]: e.target.value as BusModelId,
                                      }))
                                    }
                                    className="w-full px-3 py-2 rounded-xl bg-stone-900 border border-stone-700 text-white text-xs font-bold"
                                  >
                                    {bulkCarModels.map((v) => (
                                      <option key={v.id} value={v.id}>
                                        {v.name} (Wholesale ₦{Math.round((v.price * 0.42) / 10_000) / 100}M/unit · Sell/Offload)
                                      </option>
                                    ))}
                                  </select>
                                )}

                                <div className="flex flex-wrap items-center justify-between gap-2 p-2.5 rounded-xl bg-stone-900 border border-stone-800 text-[11px] font-mono">
                                  <div>
                                    <span className="text-stone-400">Dispatch Cost: </span>
                                    <strong className="text-amber-300">₦{estCost.toLocaleString()}</strong>
                                    <span className="text-emerald-300 ml-2">(₦0 Port Fee)</span>
                                  </div>
                                  <div>
                                    <span className="text-stone-400">Return: </span>
                                    <strong className="text-emerald-400">
                                      ₦{estRev.toLocaleString()} (+₦{(estRev - estCost).toLocaleString()} net)
                                    </strong>
                                  </div>
                                </div>

                                <button
                                  type="button"
                                  disabled={!canDispatch}
                                  onClick={() => {
                                    const res = onLaunchFreightVoyage({
                                      shipId: ship.id,
                                      cargoType: cargoMode,
                                      containersUsed: containers,
                                      targetVehicleIds: cargoMode === 'BULK_CARS' ? [pickedVehId] : undefined,
                                      bulkCargoTierId: cargoMode === 'BULK_CARGO' ? tierId : undefined,
                                      payFrom,
                                    });
                                    setRamazonNotice({ text: res.msg, ok: res.ok });
                                    if (res.ok) soundEngine.playUpgradeChime();
                                  }}
                                  className="w-full py-2.5 rounded-xl bg-indigo-400 hover:bg-indigo-300 disabled:bg-stone-800 disabled:text-stone-500 text-stone-950 font-black text-xs font-['Bungee'] cursor-pointer"
                                >
                                  {canDispatch
                                    ? `DISPATCH ${containers} CONTAINERS (1-DAY VOYAGE)`
                                    : `NEED ₦${estCost.toLocaleString()} IN ${payFrom}`}
                                </button>
                              </div>
                            ) : null}
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {/* Freight Shipyard Purchase Catalog */}
                  <div className="space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="text-xs font-black font-['Bungee'] text-amber-300">
                        🏗️ APAPA SHIPYARD — BUY FREIGHT VESSEL
                      </div>
                      <input
                        type="text"
                        value={customShipName}
                        onChange={(e) => setCustomShipName(e.target.value)}
                        placeholder="Optional vessel name (e.g. MV Lagos Star)"
                        className="px-2.5 py-1 rounded-lg bg-stone-950 border border-stone-700 text-white text-[11px] w-60"
                      />
                    </div>
                    <div className="grid grid-cols-1 gap-2.5">
                      {FREIGHT_SHIP_CATALOG.map((ship) => {
                        const canBuy = availFunds >= ship.priceNaira;
                        return (
                          <div
                            key={ship.tierId}
                            className="p-3.5 rounded-2xl bg-stone-950 border border-stone-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                          >
                            <div className="min-w-0 space-y-1">
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="text-2xl">{ship.icon}</span>
                                <span className="text-xs font-black font-['Bungee'] text-white">
                                  {ship.name}
                                </span>
                                <span className="px-1.5 py-0.5 rounded bg-cyan-500/20 text-cyan-300 text-[9px] font-mono font-bold">
                                  {ship.containerCapacity} CONTAINERS
                                </span>
                                <span className="px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 text-[9px] font-mono font-bold">
                                  ₦0 PORT FEES
                                </span>
                              </div>
                              <p className="text-[11px] text-stone-400 leading-relaxed">{ship.description}</p>
                            </div>
                            {onBuyFreightShip && (
                              <button
                                type="button"
                                disabled={!canBuy}
                                onClick={() => {
                                  const res = onBuyFreightShip(ship.tierId, customShipName, payFrom);
                                  setRamazonNotice({ text: res.msg, ok: res.ok });
                                  if (res.ok) {
                                    setCustomShipName('');
                                    soundEngine.playUpgradeChime();
                                  }
                                }}
                                className="px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 disabled:bg-stone-800 disabled:text-stone-500 text-stone-950 font-black text-xs font-['Bungee'] shrink-0 cursor-pointer tabular-nums"
                              >
                                {ship.priceNaira >= 1_000_000_000
                                  ? `BUY · ₦${(ship.priceNaira / 1_000_000_000).toFixed(0)}B`
                                  : `BUY · ₦${(ship.priceNaira / 1_000_000).toFixed(0)}M`}
                              </button>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </>
              )}
            </div>
          )}

          {/* TAB 4: PICKED-UP PARTS & CLEARANCE LOG */}
          {activeTab === 'CARGO_HISTORY' && (
            <div className="space-y-4">
              <div className="p-3.5 rounded-2xl bg-stone-950 border border-stone-800 space-y-2">
                <div className="text-xs font-black font-['Bungee'] text-sky-300 flex items-center gap-1.5">
                  <Wrench className="w-4 h-4" />
                  <span>Your Auto Parts Crate ({totalOwnedParts} parts)</span>
                </div>
                {ownedPartsEntries.length === 0 ? (
                  <p className="text-xs text-stone-400">
                    No spare parts in inventory yet. Import parts via Phone → Car Import (Parts tab) and clear them here, or buy locally at the Mechanic workshop.
                  </p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {ownedPartsEntries.map(([partId, qty]) => {
                      const p = AUTO_PART_IMPORT_MAP[partId];
                      return (
                        <div
                          key={partId}
                          className="p-2.5 rounded-xl bg-stone-900 border border-stone-800 flex items-center justify-between text-xs"
                        >
                          <span className="font-bold text-white truncate">
                            {p?.icon || '🔩'} {p?.name || partId}
                          </span>
                          <span className="px-2 py-0.5 rounded bg-sky-500/20 text-sky-300 font-mono font-black shrink-0">
                            ×{qty}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {clearedOrders.length > 0 && (
                <div className="space-y-1.5">
                  <div className="text-[10px] font-mono font-bold text-stone-400 uppercase">
                    Cleared Customs Manifest ({clearedOrders.length})
                  </div>
                  {clearedOrders.slice(0, 12).map((c) => (
                    <div
                      key={c.id}
                      className="px-3 py-2 rounded-xl bg-stone-950/70 border border-stone-800 flex items-center justify-between text-xs"
                    >
                      <span className="text-stone-300 flex items-center gap-1.5 truncate">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                        <span className="truncate">{c.title}</span>
                      </span>
                      <span className="text-[10px] font-mono text-emerald-400 shrink-0">CLEARED ✓</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
