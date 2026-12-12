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
  DrugItemId,
  ImportOrderRecord,
  InventoryItem,
  PortStoredVehicle,
  RamazonItemId,
  RamazonShipmentRecord,
} from '../types/game';
import {
  APAPA_PORT_TERMINAL,
  AUTO_PART_IMPORT_MAP,
  IMPORT_LICENSE_CONFIG,
  ISLAND_CAR_DEALERSHIP_CONFIG,
  REPAIR_PART_MAP,
} from '../game/economyData';
import { DEALERSHIP_VEHICLE_MAP } from '../game/dealershipData';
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
}

type PortTab = 'CUSTOMS_CLEAR' | 'PORT_YARD' | 'CARGO_HISTORY';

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
}) => {
  const [payFrom, setPayFrom] = React.useState<'WALLET' | 'BANK'>('BANK');
  const [activeTab, setActiveTab] = React.useState<PortTab>('CUSTOMS_CLEAR');
  const [ramazonNotice, setRamazonNotice] = React.useState<{ text: string; ok: boolean } | null>(null);

  if (!isOpen) return null;

  const pendingOrders = importOrders.filter((o) => !o.cleared);
  const clearedOrders = importOrders.filter((o) => o.cleared);
  const unclaimedRamazon = ramazonShipments.filter((s) => s.claimedQty < s.qty);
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
        <div className="grid grid-cols-3 gap-1.5 p-2 bg-stone-900/90 border-b border-stone-800 text-[11px] font-black font-['Bungee'] shrink-0">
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
                      ? 'Federal Import Agent License Active'
                      : `Federal Import Agent License · ₦${IMPORT_LICENSE_CONFIG.costNaira.toLocaleString()}`}
                  </div>
                  <div className="text-[11px] text-stone-400">
                    {hasImportLicense
                      ? 'Agent wholesale pricing active on Cars (-25%), Goods (-28%), Ramazon (-25% USD), and Port Clearing (-35%).'
                      : 'Unlock Agent Price on Cars, Goods, Ramazon, and 35% off Apapa Port clearing fees.'}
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

          {/* TAB 3: PICKED-UP PARTS & CLEARANCE LOG */}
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
