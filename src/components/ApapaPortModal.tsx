import React from 'react';
import { Anchor, Backpack, Car, CheckCircle2, Clock, Package, ShieldAlert, Ship, Truck, Wrench, X } from 'lucide-react';
import {
  AlabaGoodsId,
  DrugItemId,
  ImportOrderRecord,
  InventoryItem,
  RamazonItemId,
  RamazonShipmentRecord,
} from '../types/game';
import { APAPA_PORT_TERMINAL, REPAIR_PART_MAP } from '../game/economyData';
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
}

export const ApapaPortModal: React.FC<ApapaPortModalProps> = ({
  isOpen,
  onClose,
  dayNumber,
  walletNaira,
  bankBalanceNaira,
  importOrders,
  onClearImportOrder,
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
}) => {
  const [payFrom, setPayFrom] = React.useState<'WALLET' | 'BANK'>('BANK');
  const [ramazonNotice, setRamazonNotice] = React.useState<{ text: string; ok: boolean } | null>(null);

  if (!isOpen) return null;

  const pendingOrders = importOrders.filter((o) => !o.cleared);
  const clearedOrders = importOrders.filter((o) => o.cleared);
  const unclaimedRamazon = ramazonShipments.filter((s) => s.claimedQty < s.qty);
  const availFunds = payFrom === 'BANK' ? bankBalanceNaira : walletNaira;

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
                Clear imported cars, containers, engines &amp; Ramazon cargo into Vehicle or Bag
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
        <div className="px-4 py-3 bg-stone-950/80 border-b border-stone-800 flex flex-wrap items-center justify-between gap-2 text-xs font-mono shrink-0">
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

        {/* Manifest List */}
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
                Open the <strong className="text-cyan-300">Car Import</strong> or <strong className="text-amber-300">Ramazon</strong> app on your Phone/Laptop to ship Tokunbo cars, container goods, engines, or overseas bulk cargo to Apapa Wharf!
              </p>
            </div>
          ) : (
            pendingOrders.map((order) => {
              const arrived = dayNumber >= order.arrivalDay;
              const expediteFee = arrived ? 0 : 25000;
              const totalDue = order.clearingFeeNaira + expediteFee;
              const canAfford = availFunds >= totalDue;
              const spec = order.vehicleId ? DEALERSHIP_VEHICLE_MAP[order.vehicleId] : undefined;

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
                        ) : order.kind === 'ENGINE' ? (
                          <Wrench className="w-5 h-5 text-sky-400" />
                        ) : (
                          <Package className="w-5 h-5 text-emerald-400" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="text-xs font-black text-white truncate">{order.title}</span>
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

                  {order.isAccidented && order.damagedParts && order.damagedParts.length > 0 && (
                    <div className="p-2 rounded-xl bg-rose-950/35 border border-rose-500/30 text-[10px] text-rose-200 flex items-start gap-1.5">
                      <ShieldAlert className="w-3.5 h-3.5 text-rose-400 shrink-0 mt-0.5" />
                      <span>
                        Needs Mechanic repairs after clearing:{' '}
                        <strong>
                          {order.damagedParts.map((pid) => REPAIR_PART_MAP[pid]?.name || pid).join(', ')}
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
                        if (ok) soundEngine.playUpgradeChime();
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
                        ? `CLEAR CUSTOMS · ₦${order.clearingFeeNaira.toLocaleString()}`
                        : `FAST-TRACK & CLEAR · ₦${totalDue.toLocaleString()}`}
                    </button>
                  </div>
                </div>
              );
            })
          )}

          {clearedOrders.length > 0 && (
            <div className="pt-2 space-y-1.5">
              <div className="text-[10px] font-mono font-bold text-stone-400 uppercase">
                Recently Cleared ({clearedOrders.length})
              </div>
              {clearedOrders.slice(0, 5).map((c) => (
                <div
                  key={c.id}
                  className="px-3 py-2 rounded-xl bg-stone-950/60 border border-stone-800 flex items-center justify-between text-xs"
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
      </div>
    </div>
  );
};

