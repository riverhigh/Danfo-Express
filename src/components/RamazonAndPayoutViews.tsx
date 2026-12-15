import React, { useState } from 'react';
import {
  Anchor,
  Backpack,
  Bitcoin,
  Box,
  CheckCircle2,
  Clock,
  MapPin,
  Package,
  ShieldCheck,
  ShoppingBag,
  Truck,
  X,
} from 'lucide-react';
import {
  HomeStorageBox,
  InventoryItem,
  RamazonBuyerHubId,
  RamazonItemId,
  RamazonShipmentRecord,
  WireColePayoutTicket,
} from '../types/game';
import {
  RAMAZON_BUYER_HUBS,
  RAMAZON_CATALOG,
  RAMAZON_MONTHLY_DEAL_LIMIT,
  RAMAZON_OFFICE_SALE_COOLDOWN_DAYS,
  RAMAZON_PRODUCT_MAP,
  WIRE_COLE_TRANCHE_CAP_NGN,
  WIRE_COLE_TRANCHE_INTERVAL_DAYS,
  btcToUsd,
  getLiveUsdNgnRate,
  getRamazonBulkDiscountPercent,
  getRamazonBulkUnitUsd,
  getRamazonCustomsDutyNaira,
  getRamazonMonthKey,
  getRamazonOfficeResellNaira,
  getRamazonShippingDays,
  getRamazonTrunkCapacity,
  usdToBtc,
} from '../game/naijaVestAndUnderground';
import {
  BAG_MAX_ITEMS,
  RAMAZON_STORAGE_PREFIX,
  extractRamazonItemId,
  getBagTotalItems,
  getTotalHomeStorageFree,
  makeRamazonStorageId,
} from '../game/storageSystem';
import { DATA_BURN_RATES_MB } from '../game/digitalEcosystem';
import { BUS_PRESETS } from '../game/config';
import { soundEngine } from '../audio/soundEngine';
import { NoDataPromptBanner } from './PhoneEcosystemApps';

export interface WireColePayoutTrackerCardProps {
  tickets: WireColePayoutTicket[];
  dayNumber: number;
  compact?: boolean;
}

export const WireColePayoutTrackerCard: React.FC<WireColePayoutTrackerCardProps> = ({
  tickets,
  dayNumber,
  compact = false,
}) => {
  const activeTickets = tickets.filter((t) => t.status === 'ACTIVE');
  const completedTickets = tickets.filter((t) => t.status === 'COMPLETED').slice(0, compact ? 2 : 4);
  const totalEscrowRemaining = activeTickets.reduce(
    (sum, t) => sum + Math.max(0, t.remainingNaira),
    0
  );

  return (
    <div className="rounded-xl bg-slate-900/90 border border-amber-400/35 p-2.5 space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-1.5">
        <div className="flex items-center gap-1.5 text-[10.5px] font-black text-amber-300">
          <Clock className="w-3.5 h-3.5 shrink-0" />
          <span>WIRE COLE PAYOUT TRACKER (₦{(WIRE_COLE_TRANCHE_CAP_NGN / 1_000_000).toFixed(0)}M / {WIRE_COLE_TRANCHE_INTERVAL_DAYS} DAYS)</span>
        </div>
        {totalEscrowRemaining > 0 && (
          <span className="px-2 py-0.5 rounded bg-amber-500/20 border border-amber-400/40 text-[10px] font-mono font-black text-amber-200 tabular-nums">
            Pending: ₦{totalEscrowRemaining.toLocaleString()}
          </span>
        )}
      </div>

      {activeTickets.length === 0 && completedTickets.length === 0 ? (
        <div className="text-[10.5px] text-slate-400 leading-snug">
          Transfers above ₦{WIRE_COLE_TRANCHE_CAP_NGN.toLocaleString()} drip into your Dirty Vault in ₦2M tranches every {WIRE_COLE_TRANCHE_INTERVAL_DAYS} in-game days (wash via clean MyBiz businesses to clean Naira).
        </div>
      ) : (
        <div className="space-y-1.5">
          {activeTickets.map((t) => {
            const pct = Math.min(100, Math.round((t.paidNaira / Math.max(1, t.totalNaira)) * 100));
            const remaining = Math.max(0, t.remainingNaira);
            const totalTranches = Math.max(1, Math.ceil(t.totalNaira / WIRE_COLE_TRANCHE_CAP_NGN));
            const daysUntil = Math.max(0, t.nextPayoutDay - dayNumber);
            return (
              <div key={t.id} className="rounded-lg bg-slate-950 border border-slate-800 p-2 space-y-1">
                <div className="flex items-center justify-between gap-2 text-[10.5px] font-mono">
                  <span className="text-white font-bold">
                    ${t.grossUsd.toLocaleString()} OTC · {t.targetAccount} ({t.tranchesPaid}/{totalTranches} tranches)
                  </span>
                  <span className="text-amber-300 font-black">
                    {daysUntil === 0 ? 'Due Today' : `Next: Day ${t.nextPayoutDay} (${daysUntil}d)`}
                  </span>
                </div>
                <div className="h-1.5 rounded-full bg-slate-800 overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-amber-400 to-emerald-400" style={{ width: `${pct}%` }} />
                </div>
                <div className="flex items-center justify-between text-[10px] font-mono text-slate-400 tabular-nums">
                  <span>Paid: ₦{t.paidNaira.toLocaleString()}</span>
                  <span className="text-emerald-300">Left: ₦{remaining.toLocaleString()}</span>
                </div>
              </div>
            );
          })}
          {completedTickets.map((t) => (
            <div key={t.id} className="rounded-lg bg-emerald-950/30 border border-emerald-500/30 px-2 py-1 flex items-center justify-between text-[10px] font-mono text-emerald-200">
              <span className="flex items-center gap-1 truncate">
                <CheckCircle2 className="w-3 h-3 text-emerald-400 shrink-0" />
                <span>${t.grossUsd.toLocaleString()} OTC Settled ({t.targetAccount})</span>
              </span>
              <span className="font-black shrink-0">₦{t.totalNaira.toLocaleString()}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export interface RamazonStoreViewProps {
  hasInternet: boolean;
  dayNumber: number;
  selectedBusId?: string;
  laptopBtcBalance: number;
  usdtNairaPrice?: number;
  ramazonShipments: RamazonShipmentRecord[];
  ramazonCargoInventory: Partial<Record<RamazonItemId, number>>;
  ramazonMonthlySales: Record<string, number>;
  ramazonMonthlyDealsUsed?: number;
  bagInventory?: InventoryItem[];
  homeStorageBoxes?: HomeStorageBox[];
  onOrderItem?: (itemId: RamazonItemId, qty: number) => { ok: boolean; msg: string };
  onClaimShipment?: (shipmentId: string, destination?: 'VEHICLE' | 'BAG') => { ok: boolean; msg: string };
  onPinApapaPort?: () => void;
  onSendToHomeStorage?: (source: 'VEHICLE' | 'BAG', itemId: RamazonItemId, qty: number) => { ok: boolean; msg: string };
  onSendToOfficeStock?: (source: 'VEHICLE' | 'BAG', itemId: RamazonItemId, qty: number) => { ok: boolean; msg: string };
  onNavigateToBuyer?: (hubId: RamazonBuyerHubId) => void;
  onOpenDataTopUp?: () => void;
  hasImportLicense?: boolean;
  onBuyImportLicense?: (payFrom: 'BANK' | 'WALLET') => { ok: boolean; msg: string };
  compact?: boolean;
}

export const RamazonStoreView: React.FC<RamazonStoreViewProps> = ({
  hasInternet,
  dayNumber,
  selectedBusId = 'KEKE_NAPEP',
  laptopBtcBalance,
  usdtNairaPrice,
  ramazonShipments,
  ramazonCargoInventory,
  ramazonMonthlySales,
  ramazonMonthlyDealsUsed = 0,
  bagInventory = [],
  homeStorageBoxes = [],
  onOrderItem,
  onClaimShipment,
  onPinApapaPort,
  onSendToHomeStorage,
  onSendToOfficeStock,
  onNavigateToBuyer,
  onOpenDataTopUp,
  hasImportLicense = false,
  onBuyImportLicense,
  compact = false,
}) => {
  const [qtys, setQtys] = useState<Partial<Record<RamazonItemId, number>>>({});
  const [notice, setNotice] = useState<{ text: string; ok: boolean } | null>(null);

  const liveRate = getLiveUsdNgnRate(usdtNairaPrice);
  const trunkCapacity = getRamazonTrunkCapacity(selectedBusId);
  const usedTrunkUnits = (Object.values(ramazonCargoInventory) as Array<number | undefined>).reduce<number>(
    (sum, n) => sum + (Number(n) || 0),
    0
  );
  const freeTrunkSlots = Math.max(0, trunkCapacity - usedTrunkUnits);
  const usedBagSlots = getBagTotalItems(bagInventory);
  const freeBagSlots = Math.max(0, BAG_MAX_ITEMS - usedBagSlots);
  const bagRamazonItems = bagInventory
    .filter((i) => i.id.startsWith(RAMAZON_STORAGE_PREFIX) && i.quantity > 0)
    .map((i) => ({ itemId: extractRamazonItemId(i.id), qty: i.quantity }))
    .filter((entry): entry is { itemId: RamazonItemId; qty: number } => Boolean(entry.itemId));
  const freeHomeSlots = getTotalHomeStorageFree(homeStorageBoxes);

  const vehicleName = BUS_PRESETS[selectedBusId]?.name || selectedBusId;
  const monthKey = getRamazonMonthKey(dayNumber);
  const pendingShipments = ramazonShipments.filter((s) => s.claimedQty < s.qty);
  const btcUsdBalance = btcToUsd(laptopBtcBalance);
  const monthlyDealCapHit = ramazonMonthlyDealsUsed >= RAMAZON_MONTHLY_DEAL_LIMIT;

  if (!hasInternet) {
    return (
      <NoDataPromptBanner
        title="No Data — Top Up Bundle"
        description={`Ramazon Global Import (${DATA_BURN_RATES_MB.LAPTOP_FRAUD_AND_RAMAZON_PER_MIN} MB/min) requires an active data bundle or Fiber2 / Moonlink Wi-Fi.`}
        onTopUp={onOpenDataTopUp}
        topUpLabel="Top Up Data / Connect Wi-Fi"
      />
    );
  }

  return (
    <div className="space-y-3 text-white pb-4">
      {/* Header Wallet, Vehicle Trunk, Bag & Home Storage Status */}
      <div className="rounded-2xl bg-gradient-to-br from-amber-950/70 via-slate-950 to-cyan-950/60 border border-amber-400/40 p-3 space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-[10px] font-mono font-black uppercase tracking-wider text-amber-300 flex items-center gap-1">
              <ShoppingBag className="w-3.5 h-3.5" /> Ramazon Global Import · Bulk BTC Wholesale
            </div>
            <div className="text-xs sm:text-sm font-black text-white">
              Order Bulk (2wk / 2mo) → Clear Apapa Customs → Load Vehicle/Bag → NPC Bulk or Own Office Store
            </div>
          </div>
          <div className="text-right font-mono">
            <div className="text-xs font-black text-amber-300 tabular-nums">
              {laptopBtcBalance.toFixed(5)} BTC
            </div>
            <div className="text-[10px] text-emerald-300 font-bold tabular-nums">
              ≈ ${btcUsdBalance.toLocaleString()} available
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-white/10 text-[10.5px] font-mono">
          <span className="text-cyan-200 flex items-center gap-1">
            <Truck className="w-3.5 h-3.5 text-cyan-300" />
            Trunk ({vehicleName}): <strong>{usedTrunkUnits}/{trunkCapacity}</strong>
          </span>
          <span className="text-sky-200 flex items-center gap-1">
            <Backpack className="w-3.5 h-3.5 text-sky-300" />
            Bag: <strong>{usedBagSlots}/{BAG_MAX_ITEMS}</strong> ({freeBagSlots} free)
          </span>
          <span className="text-amber-200 flex items-center gap-1">
            <Box className="w-3.5 h-3.5 text-amber-300" />
            Home Box: <strong>{homeStorageBoxes.length > 0 ? `${freeHomeSlots} free` : 'None'}</strong>
          </span>
          <span className={monthlyDealCapHit ? 'text-rose-300 font-black' : 'text-amber-300 font-bold'}>
            Deals: {ramazonMonthlyDealsUsed}/{RAMAZON_MONTHLY_DEAL_LIMIT}/mo
          </span>
        </div>

        <div className="pt-1.5 border-t border-white/10 flex flex-wrap items-center justify-between gap-2 text-[10.5px]">
          {hasImportLicense ? (
            <span className="text-emerald-300 font-bold flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
              Agent Import License Active (-12% Ramazon USD · -12% Port Duty)
            </span>
          ) : (
            <>
              <span className="text-stone-300">
                Standard Retail Rate · Buy <strong className="text-amber-300">₦200M Import License</strong> for -12% Agent Price
              </span>
              {onBuyImportLicense && (
                <button
                  type="button"
                  onClick={() => {
                    const res = onBuyImportLicense('BANK');
                    setNotice({ text: res.msg, ok: res.ok });
                  }}
                  className="px-2.5 py-1 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-[10px] cursor-pointer shrink-0"
                >
                  Buy License (₦200M Bank)
                </button>
              )}
            </>
          )}
        </div>
      </div>

      {notice && (
        <div
          className={`rounded-xl px-3 py-2 text-xs font-bold border ${
            notice.ok
              ? 'bg-emerald-950/60 border-emerald-400/50 text-emerald-200'
              : 'bg-rose-950/70 border-rose-500/60 text-rose-200'
          }`}
        >
          {notice.text}
        </div>
      )}

      {/* Apapa Port Customs & Pickup Queue */}
      {pendingShipments.length > 0 && (
        <div className="rounded-2xl bg-slate-950 border border-cyan-500/40 p-3 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <div className="text-[10.5px] font-mono font-black uppercase text-cyan-300">
              ⚓ Ramazon Port Shipments ({pendingShipments.length})
            </div>
            {onPinApapaPort && (
              <button
                type="button"
                onClick={() => {
                  onPinApapaPort();
                  setNotice({ text: '📍 GPS pinned to Apapa Port Customs Wharf (5,270m)!', ok: true });
                }}
                className="px-2 py-1 rounded-lg bg-cyan-500/20 hover:bg-cyan-500/35 border border-cyan-400/40 text-cyan-200 text-[10px] font-mono font-bold flex items-center gap-1 cursor-pointer"
              >
                <Anchor className="w-3 h-3" /> Apapa Port GPS
              </button>
            )}
          </div>
          <div className="space-y-1.5">
            {pendingShipments.map((sh) => {
              const spec = RAMAZON_PRODUCT_MAP[sh.itemId];
              const remainingToClaim = sh.qty - sh.claimedQty;
              const arrived = dayNumber >= sh.arrivalDay;
              const daysLeft = Math.max(0, sh.arrivalDay - dayNumber);
              const dutyNaira =
                sh.customsDutyNaira ?? getRamazonCustomsDutyNaira(sh.totalUsdCost, liveRate);
              const cleared = Boolean(sh.portCleared);

              return (
                <div
                  key={sh.id}
                  className="rounded-xl bg-slate-900 border border-slate-800 p-2.5 space-y-2"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-xs font-black text-white">
                        {spec?.icon} {sh.itemName} × {remainingToClaim}
                      </div>
                      <div className="text-[10px] font-mono text-slate-400">
                        Ordered Day {sh.orderedDay} ·{' '}
                        {!arrived ? (
                          <span className="text-amber-300">In Transit: {daysLeft}d left (Arrives Day {sh.arrivalDay})</span>
                        ) : !cleared ? (
                          <span className="text-rose-300 font-bold">
                            DOCKED AT APAPA PORT · Customs Duty Due: ₦{dutyNaira.toLocaleString()}
                          </span>
                        ) : (
                          <span className="text-emerald-300 font-bold">
                            PORT CLEARED ✓ Pick up into Vehicle or Bag
                          </span>
                        )}
                      </div>
                    </div>

                    {!arrived ? (
                      <span className="px-2.5 py-1 rounded-xl bg-slate-800 text-slate-400 font-mono font-bold text-[10px]">
                        {daysLeft}d Wait
                      </span>
                    ) : !cleared ? (
                      onPinApapaPort && (
                        <button
                          type="button"
                          onClick={() => {
                            onPinApapaPort();
                            setNotice({
                              text: `⚓ Drive to Apapa Port Terminal (5,270m) to pay ₦${dutyNaira.toLocaleString()} Customs Duty and pick up your goods!`,
                              ok: true,
                            });
                          }}
                          className="px-3 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-[11px] flex items-center gap-1 cursor-pointer"
                        >
                          <Anchor className="w-3.5 h-3.5" />
                          <span>Clear at Port (₦{dutyNaira.toLocaleString()})</span>
                        </button>
                      )
                    ) : (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          disabled={freeTrunkSlots <= 0}
                          onClick={() => {
                            const res = onClaimShipment?.(sh.id, 'VEHICLE');
                            if (res) {
                              if (res.ok) soundEngine.playCoin();
                              setNotice({ text: res.msg, ok: res.ok });
                            }
                          }}
                          className="px-2.5 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:bg-slate-800 disabled:text-slate-500 text-slate-950 font-black text-[10.5px] cursor-pointer"
                        >
                          {freeTrunkSlots <= 0
                            ? 'Trunk Full'
                            : `Load Trunk (${Math.min(remainingToClaim, freeTrunkSlots)})`}
                        </button>
                        <button
                          type="button"
                          disabled={freeBagSlots <= 0}
                          onClick={() => {
                            const res = onClaimShipment?.(sh.id, 'BAG');
                            if (res) {
                              if (res.ok) soundEngine.playCoin();
                              setNotice({ text: res.msg, ok: res.ok });
                            }
                          }}
                          className="px-2.5 py-1.5 rounded-xl bg-sky-400 hover:bg-sky-300 disabled:bg-slate-800 disabled:text-slate-500 text-slate-950 font-black text-[10.5px] cursor-pointer"
                        >
                          {freeBagSlots <= 0
                            ? 'Bag Full'
                            : `Load Bag (${Math.min(remainingToClaim, freeBagSlots)})`}
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Loaded Cargo Inventory (Vehicle Trunk + Driver Bag) + Send to Home Storage + Buyer GPS */}
      {(usedTrunkUnits > 0 || bagRamazonItems.length > 0) && (
        <div className="rounded-2xl bg-emerald-950/30 border border-emerald-500/40 p-3 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="text-[10.5px] font-mono font-black uppercase text-emerald-300">
              🚗 Carried Cargo — Sell Bulk to NPC or Send to Home Storage (Own Office Store)
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {(Object.entries(ramazonCargoInventory) as Array<[RamazonItemId, number | undefined]>).map(([itemId, count]) => {
              const qty = Number(count) || 0;
              if (qty <= 0) return null;
              const spec = RAMAZON_PRODUCT_MAP[itemId];
              if (!spec) return null;
              const hub = RAMAZON_BUYER_HUBS[spec.buyerHubId];
              const soldThisMonth = ramazonMonthlySales[`${itemId}_${monthKey}`] || 0;
              const officePrice = getRamazonOfficeResellNaira(itemId);
              return (
                <div key={`trunk-${itemId}`} className="rounded-xl bg-slate-950/90 border border-slate-800 p-2.5 space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-xs font-black text-white truncate">
                        {spec.icon} {spec.name} × {qty} <span className="text-cyan-300 font-mono text-[10px]">(Trunk)</span>
                      </div>
                      <div className="text-[10px] text-emerald-300 font-mono">
                        NPC: ₦{spec.resellPriceNaira.toLocaleString()} ({soldThisMonth}/{spec.monthlyLimit}/mo) · Office: ₦{officePrice.toLocaleString()}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    {onSendToHomeStorage && (
                      <button
                        type="button"
                        onClick={() => {
                          const r = onSendToHomeStorage('VEHICLE', itemId, qty);
                          setNotice({ text: r.msg, ok: r.ok });
                        }}
                        className="flex-1 px-2 py-1.5 rounded-lg bg-amber-400/20 hover:bg-amber-400/35 border border-amber-400/40 text-amber-200 text-[10px] font-black cursor-pointer"
                      >
                        📦 → Home Box
                      </button>
                    )}
                    {onSendToOfficeStock && (
                      <button
                        type="button"
                        onClick={() => {
                          const r = onSendToOfficeStock('VEHICLE', itemId, qty);
                          setNotice({ text: r.msg, ok: r.ok });
                        }}
                        className="flex-1 px-2 py-1.5 rounded-lg bg-indigo-500/25 hover:bg-indigo-500/40 border border-indigo-400/40 text-indigo-200 text-[10px] font-black cursor-pointer"
                      >
                        🏢 → Office Stock
                      </button>
                    )}
                    {onNavigateToBuyer && (
                      <button
                        type="button"
                        onClick={() => {
                          onNavigateToBuyer(spec.buyerHubId);
                          setNotice({ text: `📍 GPS pinned to ${hub.name}! Drive there and tap Offload.`, ok: true });
                        }}
                        className="px-2.5 py-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-[10px] font-black flex items-center gap-1 cursor-pointer shrink-0"
                      >
                        <MapPin className="w-3 h-3" /> Buyer GPS
                      </button>
                    )}
                  </div>
                </div>
              );
            })}

            {bagRamazonItems.map(({ itemId, qty }) => {
              const spec = RAMAZON_PRODUCT_MAP[itemId];
              if (!spec) return null;
              const hub = RAMAZON_BUYER_HUBS[spec.buyerHubId];
              const soldThisMonth = ramazonMonthlySales[`${itemId}_${monthKey}`] || 0;
              const officePrice = getRamazonOfficeResellNaira(itemId);
              return (
                <div key={`bag-${itemId}`} className="rounded-xl bg-slate-950/90 border border-sky-500/35 p-2.5 space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-xs font-black text-white truncate">
                        {spec.icon} {spec.name} × {qty} <span className="text-sky-300 font-mono text-[10px]">(Driver Bag)</span>
                      </div>
                      <div className="text-[10px] text-emerald-300 font-mono">
                        NPC: ₦{spec.resellPriceNaira.toLocaleString()} ({soldThisMonth}/{spec.monthlyLimit}/mo) · Office: ₦{officePrice.toLocaleString()}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    {onSendToHomeStorage && (
                      <button
                        type="button"
                        onClick={() => {
                          const r = onSendToHomeStorage('BAG', itemId, qty);
                          setNotice({ text: r.msg, ok: r.ok });
                        }}
                        className="flex-1 px-2 py-1.5 rounded-lg bg-amber-400/20 hover:bg-amber-400/35 border border-amber-400/40 text-amber-200 text-[10px] font-black cursor-pointer"
                      >
                        📦 → Home Box
                      </button>
                    )}
                    {onSendToOfficeStock && (
                      <button
                        type="button"
                        onClick={() => {
                          const r = onSendToOfficeStock('BAG', itemId, qty);
                          setNotice({ text: r.msg, ok: r.ok });
                        }}
                        className="flex-1 px-2 py-1.5 rounded-lg bg-indigo-500/25 hover:bg-indigo-500/40 border border-indigo-400/40 text-indigo-200 text-[10px] font-black cursor-pointer"
                      >
                        🏢 → Office Stock
                      </button>
                    )}
                    {onNavigateToBuyer && (
                      <button
                        type="button"
                        onClick={() => {
                          onNavigateToBuyer(spec.buyerHubId);
                          setNotice({ text: `📍 GPS pinned to ${hub.name}!`, ok: true });
                        }}
                        className="px-2.5 py-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-[10px] font-black flex items-center gap-1 cursor-pointer shrink-0"
                      >
                        <MapPin className="w-3 h-3" /> Buyer GPS
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Ramazon Catalog with Bulk Tiered Pricing & 2-Week / 2-Month Shipping */}
      <div className={`grid gap-2.5 ${compact ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-2'}`}>
        {RAMAZON_CATALOG.map((item) => {
          const qty = Math.max(1, qtys[item.id] ?? 1);
          const stdUnitUsd = getRamazonBulkUnitUsd(item.id, qty, false);
          const unitUsd = getRamazonBulkUnitUsd(item.id, qty, hasImportLicense);
          const discountPct = getRamazonBulkDiscountPercent(item.id, qty, hasImportLicense);
          const shippingDays = getRamazonShippingDays(qty);
          const totalUsd = unitUsd * qty;
          const totalBtc = usdToBtc(totalUsd);
          const estDutyNaira = getRamazonCustomsDutyNaira(totalUsd, liveRate, hasImportLicense);
          const totalNpcNaira = item.resellPriceNaira * qty;
          const unitOfficePrice = getRamazonOfficeResellNaira(item.id);
          const tier10Usd = getRamazonBulkUnitUsd(item.id, 10, hasImportLicense);
          const tier50Usd = getRamazonBulkUnitUsd(item.id, 50, hasImportLicense);
          const soldThisMonth = ramazonMonthlySales[`${item.id}_${monthKey}`] || 0;
          const hub = RAMAZON_BUYER_HUBS[item.buyerHubId];
          const canAfford = btcUsdBalance + 0.5 >= totalUsd;

          return (
            <div
              key={item.id}
              className="rounded-2xl bg-slate-950 border border-slate-800 p-3 flex flex-col justify-between gap-2.5"
            >
              <div className="space-y-1">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-[10px] font-mono font-bold text-cyan-300 uppercase">
                      {item.category} · {hub.shortName}
                    </div>
                    <div className="text-xs sm:text-sm font-black text-white">
                      {item.icon} {item.name}
                    </div>
                  </div>
                  <span className="px-1.5 py-0.5 rounded bg-emerald-500/20 border border-emerald-400/40 text-[9.5px] font-mono font-black text-emerald-300 shrink-0">
                    -{item.traceCoolingPerUnit}% Trace
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 leading-snug">{item.description}</p>

                <div className="grid grid-cols-3 gap-1.5 pt-1 text-[10px] font-mono">
                  <div className="rounded-lg bg-slate-900 px-2 py-1">
                    <div className="text-[9px] text-slate-400">
                      {hasImportLicense ? 'Agent USD' : 'Unit BTC'}{' '}
                      {discountPct > 0 ? <span className="text-emerald-300">(-{discountPct}%)</span> : null}
                    </div>
                    <div className="text-amber-300 font-black tabular-nums">
                      ${unitUsd.toLocaleString()}/u{' '}
                      {hasImportLicense && stdUnitUsd > unitUsd && (
                        <span className="text-[9px] text-slate-500 line-through">${stdUnitUsd}</span>
                      )}
                    </div>
                  </div>
                  <div className="rounded-lg bg-slate-900 px-2 py-1">
                    <div className="text-[9px] text-slate-400">NPC Bulk</div>
                    <div className="text-emerald-300 font-black tabular-nums">₦{(item.resellPriceNaira / 1_000_000).toFixed(2)}M</div>
                  </div>
                  <div className="rounded-lg bg-slate-900 px-2 py-1">
                    <div className="text-[9px] text-slate-400">Own Office (1/2d)</div>
                    <div className="text-fuchsia-300 font-black tabular-nums">₦{(unitOfficePrice / 1_000_000).toFixed(2)}M</div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-1 text-[9.5px] font-mono text-slate-400 pt-0.5">
                  <span>
                    Bulk: 10+ @ <strong className="text-amber-300">${tier10Usd}</strong> · 50+ @ <strong className="text-emerald-300">${tier50Usd}</strong> (2mo)
                  </span>
                  <span>Quota: {soldThisMonth}/{item.monthlyLimit}/mo</span>
                </div>
                <div className="flex items-center justify-between text-[9.5px] font-mono text-cyan-300/90">
                  <span>ETA: {shippingDays >= 60 ? '2 Months (60d)' : '2 Weeks (14d)'}</span>
                  <span>Est. Port Duty: ₦{estDutyNaira.toLocaleString()}</span>
                </div>
              </div>

              <div className="space-y-2 pt-2 border-t border-slate-800/80">
                <div className="flex items-center justify-between gap-1.5">
                  <div className="flex items-center gap-1 flex-wrap">
                    {[1, 5, 10, 25, 50].map((presetQty) => (
                      <button
                        key={presetQty}
                        type="button"
                        onClick={() => setQtys((prev) => ({ ...prev, [item.id]: presetQty }))}
                        className={`px-2 py-1 rounded-lg text-[10px] font-mono font-bold cursor-pointer ${
                          qty === presetQty
                            ? 'bg-amber-400 text-slate-950'
                            : 'bg-slate-900 text-slate-300 border border-slate-700'
                        }`}
                      >
                        ×{presetQty}
                      </button>
                    ))}
                  </div>
                  {onNavigateToBuyer && (
                    <button
                      type="button"
                      onClick={() => {
                        onNavigateToBuyer(item.buyerHubId);
                        setNotice({ text: `📍 GPS pinned to ${hub.name}!`, ok: true });
                      }}
                      className="px-2 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 border border-cyan-500/40 text-cyan-300 text-[10px] font-mono font-bold cursor-pointer flex items-center gap-1 shrink-0"
                    >
                      <MapPin className="w-3 h-3" /> Buyer GPS
                    </button>
                  )}
                </div>

                <button
                  type="button"
                  disabled={!onOrderItem || !canAfford || monthlyDealCapHit}
                  onClick={() => {
                    if (!onOrderItem) return;
                    const res = onOrderItem(item.id, qty);
                    if (res.ok) soundEngine.playCoin();
                    setNotice({ text: res.msg, ok: res.ok });
                  }}
                  className="w-full py-2 rounded-xl bg-amber-400 hover:bg-amber-300 disabled:bg-slate-800 disabled:text-slate-500 text-slate-950 font-black text-[11px] flex items-center justify-center gap-1.5 cursor-pointer tabular-nums"
                >
                  <Bitcoin className="w-3.5 h-3.5" />
                  <span>
                    {monthlyDealCapHit
                      ? `MONTHLY LIMIT REACHED (${RAMAZON_MONTHLY_DEAL_LIMIT}/${RAMAZON_MONTHLY_DEAL_LIMIT})`
                      : canAfford
                        ? `BUY ×${qty} (${totalBtc.toFixed(4)} BTC / $${totalUsd.toLocaleString()}) · ${shippingDays >= 60 ? '2mo' : '2wk'} → +₦${totalNpcNaira.toLocaleString()}`
                        : `NEED $${totalUsd.toLocaleString()} BTC IN WALLET`}
                  </span>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      <div className="rounded-xl bg-slate-900/75 border border-slate-800 px-3 py-2 text-[10.5px] text-slate-400">
        💡 Tip: Send cleared Ramazon goods to a <strong className="text-amber-300">Home 3D Storage Box</strong> and sell through your leased <strong className="text-fuchsia-300">Own Office Store</strong> (1 sale every {RAMAZON_OFFICE_SALE_COOLDOWN_DAYS} days) for +32% higher payout!
      </div>
    </div>
  );
};

export interface RamazonOffloadModalProps {
  hubId: RamazonBuyerHubId | null;
  onClose: () => void;
  dayNumber: number;
  ramazonCargoInventory: Partial<Record<RamazonItemId, number>>;
  bagInventory?: InventoryItem[];
  ramazonMonthlySales: Record<string, number>;
  onSellRamazonCargo: (
    itemId: RamazonItemId,
    qty: number,
    targetAccount: 'BANK' | 'WALLET',
    source?: 'VEHICLE' | 'BAG' | 'AUTO'
  ) => { ok: boolean; earnedNaira: number; traceCooled: number; msg: string };
}

export const RamazonOffloadModal: React.FC<RamazonOffloadModalProps> = ({
  hubId,
  onClose,
  dayNumber,
  ramazonCargoInventory,
  bagInventory = [],
  ramazonMonthlySales,
  onSellRamazonCargo,
}) => {
  const [targetAccount, setTargetAccount] = useState<'BANK' | 'WALLET'>('BANK');
  const [notice, setNotice] = useState<{ text: string; ok: boolean } | null>(null);

  if (!hubId) return null;
  const hub = RAMAZON_BUYER_HUBS[hubId];
  const monthKey = getRamazonMonthKey(dayNumber);
  const matchingItems = RAMAZON_CATALOG.filter((item) => item.buyerHubId === hubId);

  return (
    <div
      onPointerDown={(e) => e.stopPropagation()}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-[130] bg-slate-950/85 backdrop-blur-sm flex items-center justify-center p-3 pointer-events-auto"
    >
      <div className="w-full max-w-lg max-h-[86dvh] bg-stone-900 border border-cyan-400/50 rounded-3xl shadow-2xl overflow-hidden flex flex-col">
        <div className="px-4 py-3 bg-stone-950 border-b border-stone-800 flex items-center justify-between gap-2">
          <div>
            <div className="text-[10px] font-mono font-bold uppercase text-cyan-300">
              💻 Wholesale Tech &amp; Gadget Buyer Hub
            </div>
            <h3 className="text-sm font-black text-white">{hub.name}</h3>
            <div className="text-[10.5px] text-stone-400">Dealer: {hub.npcDealerName}</div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-300 hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          <div className="flex items-center justify-between gap-2 rounded-xl bg-stone-950 border border-stone-800 px-3 py-2 text-xs">
            <span className="text-stone-300 flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              Receive Payout To:
            </span>
            <div className="flex gap-1 text-[10.5px] font-mono">
              <button
                type="button"
                onClick={() => setTargetAccount('BANK')}
                className={`px-2.5 py-1 rounded-lg font-black cursor-pointer ${
                  targetAccount === 'BANK' ? 'bg-sky-500 text-slate-950' : 'bg-stone-800 text-stone-300'
                }`}
              >
                Bank
              </button>
              <button
                type="button"
                onClick={() => setTargetAccount('WALLET')}
                className={`px-2.5 py-1 rounded-lg font-black cursor-pointer ${
                  targetAccount === 'WALLET' ? 'bg-amber-400 text-slate-950' : 'bg-stone-800 text-stone-300'
                }`}
              >
                Cash
              </button>
            </div>
          </div>

          {notice && (
            <div
              className={`rounded-xl px-3 py-2 text-xs font-bold border ${
                notice.ok
                  ? 'bg-emerald-950/60 border-emerald-400/50 text-emerald-200'
                  : 'bg-rose-950/70 border-rose-500/60 text-rose-200'
              }`}
            >
              {notice.text}
            </div>
          )}

          <div className="space-y-2.5">
            {matchingItems.map((item) => {
              const inTrunk = ramazonCargoInventory[item.id] || 0;
              const inBag = bagInventory.find((i) => i.id === makeRamazonStorageId(item.id))?.quantity || 0;
              const totalCarried = inTrunk + inBag;
              const soldThisMonth = ramazonMonthlySales[`${item.id}_${monthKey}`] || 0;
              const remainingMonthlyQuota = Math.max(0, item.monthlyLimit - soldThisMonth);
              const sellMaxNow = Math.min(totalCarried, remainingMonthlyQuota);

              return (
                <div
                  key={item.id}
                  className="rounded-2xl bg-stone-950 border border-stone-800 p-3 space-y-2"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="text-xs sm:text-sm font-black text-white">
                        {item.icon} {item.name}
                      </div>
                      <div className="text-[10.5px] font-mono text-emerald-300">
                        ₦{item.resellPriceNaira.toLocaleString()}/unit · -{item.traceCoolingPerUnit}% LFCC Trace/unit
                      </div>
                    </div>
                    <span className="px-2 py-0.5 rounded-lg bg-cyan-500/15 border border-cyan-400/40 text-[10px] font-mono font-bold text-cyan-200">
                      Trunk {inTrunk} · Bag {inBag}
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-[10px] font-mono text-stone-400">
                    <span>Monthly Limit: {soldThisMonth} / {item.monthlyLimit} sold</span>
                    <span>{remainingMonthlyQuota} quota left this month</span>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      disabled={sellMaxNow < 1}
                      onClick={() => {
                        const r = onSellRamazonCargo(item.id, 1, targetAccount, 'AUTO');
                        if (r.ok) soundEngine.playCoin();
                        setNotice({ text: r.msg, ok: r.ok });
                      }}
                      className="py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:bg-stone-800 disabled:text-stone-500 text-stone-950 font-black text-xs cursor-pointer"
                    >
                      Sell 1 (+₦{item.resellPriceNaira.toLocaleString()})
                    </button>
                    <button
                      type="button"
                      disabled={sellMaxNow < 1}
                      onClick={() => {
                        const r = onSellRamazonCargo(item.id, sellMaxNow, targetAccount, 'AUTO');
                        if (r.ok) soundEngine.playCoin();
                        setNotice({ text: r.msg, ok: r.ok });
                      }}
                      className="py-2 rounded-xl bg-cyan-400 hover:bg-cyan-300 disabled:bg-stone-800 disabled:text-stone-500 text-stone-950 font-black text-xs cursor-pointer"
                    >
                      {sellMaxNow > 0
                        ? `Sell All ${sellMaxNow} (+₦${(sellMaxNow * item.resellPriceNaira).toLocaleString()})`
                        : totalCarried === 0
                          ? 'None Carried'
                          : 'Monthly Cap Full'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="p-3 bg-stone-950 border-t border-stone-800 flex items-center justify-between gap-2 text-[11px] text-stone-400">
          <span className="flex items-center gap-1">
            <Package className="w-3.5 h-3.5 text-cyan-400" />
            Store at Home Box &amp; sell in Own Office Store (+32%)
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 rounded-xl bg-stone-800 hover:bg-stone-700 text-white font-bold cursor-pointer"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};

