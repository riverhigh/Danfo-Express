import React, { useMemo, useState } from 'react';
import {
  ArrowRightLeft,
  CheckCircle2,
  MapPin,
  Package,
  ShieldCheck,
  Store,
  Truck,
  X,
} from 'lucide-react';
import { AlabaGoodsId, AlabaWholesaleHubId, RamazonItemId } from '../types/game';
import {
  ALABA_WHOLESALE_BUYER_HUBS,
  ALABA_WHOLESALE_CATALOG,
  ALABA_WHOLESALE_PRODUCT_MAP,
  getRamazonTrunkCapacity,
} from '../game/naijaVestAndUnderground';
import { BUS_PRESETS } from '../game/config';
import { ELECTRONICS_CATALOG } from '../game/furnitureCatalog';
import { soundEngine } from '../audio/soundEngine';

interface AlabaMarketModalProps {
  isOpen: boolean;
  onClose: () => void;
  activeBuyerHubId: AlabaWholesaleHubId | null;
  selectedBusId: string;
  walletNaira: number;
  bankBalanceNaira: number;
  ramazonCargoInventory: Partial<Record<RamazonItemId, number>>;
  alabaCargoInventory: Partial<Record<AlabaGoodsId, number>>;
  alabaWholesaleRevenueTotal?: number;
  alabaWholesaleTripsCompleted?: number;
  onBuyAlabaGoodsToVehicle: (
    itemId: AlabaGoodsId,
    qty: number,
    payFrom: 'WALLET' | 'BANK',
    pinDestination?: boolean
  ) => { ok: boolean; msg: string };
  onSellAlabaCargoAtHub: (
    itemId: AlabaGoodsId,
    qty: number,
    targetAccount: 'BANK' | 'WALLET'
  ) => { ok: boolean; earnedNaira: number; msg: string };
  onNavigateToAlabaBuyer: (hubId: AlabaWholesaleHubId) => void;
  onSendAlabaToHomeStorage?: (itemId: AlabaGoodsId, qty: number) => { ok: boolean; msg: string };
  alabaHomeElectronicsCargo?: string[];
  ownedFurniture?: string[];
  onBuyAlabaHomeElectronic?: (
    itemId: string,
    payFrom: 'WALLET' | 'BANK'
  ) => { ok: boolean; msg: string };
}

export const AlabaMarketModal: React.FC<AlabaMarketModalProps> = ({
  isOpen,
  onClose,
  activeBuyerHubId,
  selectedBusId,
  walletNaira,
  bankBalanceNaira,
  ramazonCargoInventory,
  alabaCargoInventory,
  alabaWholesaleRevenueTotal = 0,
  alabaWholesaleTripsCompleted = 0,
  onBuyAlabaGoodsToVehicle,
  onSellAlabaCargoAtHub,
  onNavigateToAlabaBuyer,
  onSendAlabaToHomeStorage,
  alabaHomeElectronicsCargo = [],
  ownedFurniture = [],
  onBuyAlabaHomeElectronic,
}) => {
  const [categoryFilter, setCategoryFilter] = useState<'ALL' | 'HOME_ELECTRONICS' | 'SOLAR' | 'FURNITURE' | 'ELECTRONICS'>('ALL');
  const [payFrom, setPayFrom] = useState<'WALLET' | 'BANK'>('WALLET');
  const [targetAccount, setTargetAccount] = useState<'BANK' | 'WALLET'>('BANK');
  const [qtys, setQtys] = useState<Partial<Record<AlabaGoodsId, number>>>({});
  const [notice, setNotice] = useState<{ text: string; ok: boolean } | null>(null);

  const trunkCapacity = getRamazonTrunkCapacity(selectedBusId);
  const ramazonUsed = useMemo(
    () =>
      (Object.values(ramazonCargoInventory || {}) as Array<number | undefined>).reduce<number>(
        (sum, n) => sum + (Number(n) || 0),
        0
      ),
    [ramazonCargoInventory]
  );
  const alabaUsed = useMemo(
    () =>
      (Object.values(alabaCargoInventory || {}) as Array<number | undefined>).reduce<number>(
        (sum, n) => sum + (Number(n) || 0),
        0
      ),
    [alabaCargoInventory]
  );
  const totalUsed = ramazonUsed + alabaUsed;
  const freeTrunkSlots = Math.max(0, trunkCapacity - totalUsed);
  const vehicleName = BUS_PRESETS[selectedBusId]?.name || selectedBusId;

  if (!isOpen) return null;

  const isBuyerMode = Boolean(activeBuyerHubId);
  const activeBuyerHub = activeBuyerHubId ? ALABA_WHOLESALE_BUYER_HUBS[activeBuyerHubId] : null;
  const availPay = payFrom === 'BANK' ? bankBalanceNaira : walletNaira;

  const filteredCatalog =
    categoryFilter === 'ALL'
      ? ALABA_WHOLESALE_CATALOG
      : categoryFilter === 'HOME_ELECTRONICS'
      ? []
      : ALABA_WHOLESALE_CATALOG.filter((item) => item.category === categoryFilter);

  const loadedEntries = (Object.entries(alabaCargoInventory || {}) as Array<[AlabaGoodsId, number | undefined]>)
    .map(([id, count]) => ({
      spec: ALABA_WHOLESALE_PRODUCT_MAP[id],
      qty: Number(count) || 0,
    }))
    .filter((entry) => Boolean(entry.spec) && entry.qty > 0);

  const matchingBuyerCatalog = activeBuyerHubId
    ? ALABA_WHOLESALE_CATALOG.filter((item) => item.buyerHubId === activeBuyerHubId)
    : [];

  return (
    <div
      onPointerDown={(e) => e.stopPropagation()}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-[130] bg-stone-950/88 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5 pointer-events-auto"
    >
      <div className="w-full max-w-3xl max-h-[90dvh] bg-stone-900 border-2 border-amber-400/70 rounded-3xl shadow-2xl overflow-hidden flex flex-col">
        {/* Header */}
        <div className="p-4 sm:p-5 bg-gradient-to-r from-amber-950/75 via-stone-900 to-emerald-950/50 border-b border-stone-800 flex items-start justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-12 h-12 rounded-2xl bg-amber-400/20 border border-amber-400/60 flex items-center justify-center text-amber-300 shrink-0">
              <Store className="w-6 h-6" />
            </div>
            <div className="min-w-0">
              <div className="text-[10px] font-mono font-black uppercase tracking-wider text-amber-300">
                {isBuyerMode && activeBuyerHub
                  ? `${activeBuyerHub.district} · Wholesale Receiving Dock`
                  : 'Alaba International Market · Wholesale Solar, Furniture & Audio'}
              </div>
              <h2 className="text-base sm:text-lg font-black font-['Bungee'] text-white truncate">
                {isBuyerMode && activeBuyerHub ? activeBuyerHub.name : 'ALABA WHOLESALE MARKET'}
              </h2>
              <p className="text-[11px] text-stone-400 truncate">
                {isBuyerMode && activeBuyerHub
                  ? `Dealer: ${activeBuyerHub.buyerDealerName} — Offload Alaba cargo for clean wholesale margins`
                  : 'Buy bulk solar panels, furniture & sound gear, load into your vehicle, and haul to Lagos wholesale depots'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] min-w-[44px] rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-200 flex items-center justify-center cursor-pointer shrink-0"
            aria-label="Close Alaba Market"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Status Bar: Trunk Capacity & Balance */}
        <div className="px-4 sm:px-5 py-3 bg-stone-950/85 border-b border-stone-800 flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div className="flex flex-wrap items-center gap-2.5 text-[11px] font-mono">
            <div className="px-2.5 py-1.5 rounded-xl bg-stone-900 border border-stone-700 flex items-center gap-1.5">
              <Truck className="w-3.5 h-3.5 text-amber-300" />
              <span className="text-stone-300">{vehicleName}:</span>
              <span className="text-amber-300 font-black tabular-nums">
                {totalUsed}/{trunkCapacity} slots
              </span>
              <span className="text-emerald-300 font-bold tabular-nums">({freeTrunkSlots} free)</span>
            </div>
            <div className="px-2.5 py-1.5 rounded-xl bg-stone-900 border border-stone-700 flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              <span className="text-stone-400">Clean Volume:</span>
              <span className="text-emerald-300 font-black tabular-nums">
                ₦{alabaWholesaleRevenueTotal.toLocaleString()} ({alabaWholesaleTripsCompleted} trips)
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {isBuyerMode ? (
              <>
                <span className="text-[10.5px] font-mono text-stone-400">Receive to:</span>
                <button
                  type="button"
                  onClick={() => setTargetAccount('BANK')}
                  className={`min-h-[38px] px-3 py-1.5 rounded-xl font-mono text-[11px] font-bold border cursor-pointer ${
                    targetAccount === 'BANK'
                      ? 'bg-emerald-500 text-stone-950 border-emerald-300'
                      : 'bg-stone-800 text-stone-300 border-stone-700'
                  }`}
                >
                  Bank (₦{bankBalanceNaira.toLocaleString()})
                </button>
                <button
                  type="button"
                  onClick={() => setTargetAccount('WALLET')}
                  className={`min-h-[38px] px-3 py-1.5 rounded-xl font-mono text-[11px] font-bold border cursor-pointer ${
                    targetAccount === 'WALLET'
                      ? 'bg-amber-400 text-stone-950 border-amber-200'
                      : 'bg-stone-800 text-stone-300 border-stone-700'
                  }`}
                >
                  Cash (₦{walletNaira.toLocaleString()})
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => setPayFrom('WALLET')}
                  className={`min-h-[38px] px-3 py-1.5 rounded-xl font-mono text-[11px] font-bold border cursor-pointer ${
                    payFrom === 'WALLET'
                      ? 'bg-amber-400 text-stone-950 border-amber-200'
                      : 'bg-stone-800 text-stone-300 border-stone-700'
                  }`}
                >
                  Cash (₦{walletNaira.toLocaleString()})
                </button>
                <button
                  type="button"
                  onClick={() => setPayFrom('BANK')}
                  className={`min-h-[38px] px-3 py-1.5 rounded-xl font-mono text-[11px] font-bold border cursor-pointer ${
                    payFrom === 'BANK'
                      ? 'bg-emerald-500 text-stone-950 border-emerald-300'
                      : 'bg-stone-800 text-stone-300 border-stone-700'
                  }`}
                >
                  Bank (₦{bankBalanceNaira.toLocaleString()})
                </button>
              </>
            )}
          </div>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
          {notice && (
            <div
              className={`rounded-2xl px-3.5 py-2.5 text-xs font-bold border flex items-center gap-2 ${
                notice.ok
                  ? 'bg-emerald-950/60 border-emerald-400/50 text-emerald-200'
                  : 'bg-rose-950/70 border-rose-500/60 text-rose-200'
              }`}
            >
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{notice.text}</span>
            </div>
          )}

          {/* Buyer Hub Offload Mode */}
          {isBuyerMode && activeBuyerHub && (
            <div className="space-y-3">
              <div className="p-3 rounded-2xl bg-emerald-950/35 border border-emerald-500/45 text-xs text-emerald-100 leading-snug">
                Wholesale sales here generate clean business receipts that boost your <strong>LFCC Legit Cover</strong> and cool audit trace.
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {matchingBuyerCatalog.map((item) => {
                  const held = alabaCargoInventory[item.id] || 0;
                  const totalValue = held * item.wholesalePriceNaira;
                  return (
                    <div
                      key={item.id}
                      className="rounded-2xl bg-stone-950 border border-stone-800 p-3.5 space-y-2.5 flex flex-col justify-between"
                    >
                      <div className="space-y-1">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className="text-[10px] font-mono font-bold text-amber-300 uppercase">
                              {item.category}
                            </div>
                            <div className="text-sm font-black text-white">
                              {item.icon} {item.name}
                            </div>
                          </div>
                          <span className="px-2 py-0.5 rounded bg-stone-900 border border-stone-700 text-[10px] font-mono font-bold text-cyan-300 tabular-nums shrink-0">
                            In Trunk: {held}
                          </span>
                        </div>
                        <p className="text-[11px] text-stone-400 leading-snug">{item.description}</p>
                        <div className="text-xs font-mono text-emerald-300 font-black tabular-nums">
                          Buyer Rate: ₦{item.wholesalePriceNaira.toLocaleString()}/unit
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-2 pt-2 border-t border-stone-800">
                        <button
                          type="button"
                          disabled={held < 1}
                          onClick={() => {
                            const r = onSellAlabaCargoAtHub(item.id, 1, targetAccount);
                            if (r.ok) soundEngine.playCoin();
                            setNotice({ text: r.msg, ok: r.ok });
                          }}
                          className="min-h-[44px] py-2 px-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:bg-stone-800 disabled:text-stone-500 text-stone-950 font-black text-xs cursor-pointer tabular-nums"
                        >
                          Sell 1 (+₦{item.wholesalePriceNaira.toLocaleString()})
                        </button>
                        <button
                          type="button"
                          disabled={held < 1}
                          onClick={() => {
                            const r = onSellAlabaCargoAtHub(item.id, held, targetAccount);
                            if (r.ok) soundEngine.playCoin();
                            setNotice({ text: r.msg, ok: r.ok });
                          }}
                          className="min-h-[44px] py-2 px-3 rounded-xl bg-amber-400 hover:bg-amber-300 disabled:bg-stone-800 disabled:text-stone-500 text-stone-950 font-black text-xs cursor-pointer tabular-nums"
                        >
                          {held > 0 ? `Sell All ${held} (+₦${totalValue.toLocaleString()})` : 'Trunk Empty'}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Current Loaded Alaba Cargo & GPS Pins */}
          {loadedEntries.length > 0 && (
            <div className="rounded-2xl bg-emerald-950/25 border border-emerald-500/40 p-3.5 space-y-2.5">
              <div className="text-[11px] font-mono font-black uppercase text-emerald-300 flex items-center gap-1.5">
                <Package className="w-4 h-4" />
                <span>Loaded Alaba Cargo in Vehicle ({alabaUsed} units)</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {loadedEntries.map(({ spec, qty }) => {
                  const hub = ALABA_WHOLESALE_BUYER_HUBS[spec.buyerHubId];
                  const isAtThisHub = activeBuyerHubId === spec.buyerHubId;
                  return (
                    <div
                      key={spec.id}
                      className="rounded-xl bg-stone-950 border border-stone-800 p-2.5 flex items-center justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-black text-white truncate">
                          {spec.icon} {spec.name} × {qty}
                        </div>
                        <div className="text-[10.5px] font-mono text-emerald-300 tabular-nums">
                          Sell at {hub.shortName} · ₦{(qty * spec.wholesalePriceNaira).toLocaleString()}
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        {onSendAlabaToHomeStorage && (
                          <button
                            type="button"
                            onClick={() => {
                              const r = onSendAlabaToHomeStorage(spec.id, 1);
                              if (r.ok) soundEngine.playCoin();
                              setNotice({ text: r.msg, ok: r.ok });
                            }}
                            className="min-h-[38px] px-2.5 py-1.5 rounded-lg bg-indigo-500/25 hover:bg-indigo-500/40 border border-indigo-400/50 text-indigo-200 font-bold text-[10.5px] cursor-pointer shrink-0"
                            title="Store 1 unit in Home 3D Storage to see & use at home"
                          >
                            🏠 Keep 1
                          </button>
                        )}
                        {isAtThisHub ? (
                          <button
                            type="button"
                            onClick={() => {
                              const r = onSellAlabaCargoAtHub(spec.id, qty, targetAccount);
                              if (r.ok) soundEngine.playCoin();
                              setNotice({ text: r.msg, ok: r.ok });
                            }}
                            className="min-h-[38px] px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-stone-950 font-black text-[11px] cursor-pointer shrink-0"
                          >
                            Sell All
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              onNavigateToAlabaBuyer(spec.buyerHubId);
                              setNotice({
                                text: `📍 GPS set to ${hub.name}! Drive there and offload cargo.`,
                                ok: true,
                              });
                            }}
                            className="min-h-[38px] px-3 py-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-stone-950 font-black text-[11px] flex items-center gap-1 cursor-pointer shrink-0"
                          >
                            <MapPin className="w-3.5 h-3.5" />
                            <span>GPS</span>
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Alaba Wholesale Storefront (shown when parked at Alaba Market) */}
          {!isBuyerMode && (
            <>
              {alabaHomeElectronicsCargo.length > 0 && (
                <div className="rounded-2xl bg-indigo-950/45 border border-indigo-400/50 p-3 text-xs text-indigo-100 flex items-center justify-between gap-2">
                  <span>
                    🏠 <strong>{alabaHomeElectronicsCargo.length}</strong> home electronic{alabaHomeElectronicsCargo.length === 1 ? '' : 's'} loaded in your trunk — drive home &amp; open Furniture to unload and place!
                  </span>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  {(['ALL', 'HOME_ELECTRONICS', 'SOLAR', 'FURNITURE', 'ELECTRONICS'] as const).map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setCategoryFilter(cat)}
                      className={`min-h-[38px] px-3 py-1.5 rounded-xl font-mono text-[11px] font-black border cursor-pointer ${
                        categoryFilter === cat
                          ? 'bg-amber-400 text-stone-950 border-amber-200'
                          : 'bg-stone-950 text-stone-300 border-stone-800 hover:bg-stone-800'
                      }`}
                    >
                      {cat === 'ALL'
                        ? 'All Stock'
                        : cat === 'HOME_ELECTRONICS'
                        ? `🏠 Home Electronics (${ELECTRONICS_CATALOG.length})`
                        : cat === 'SOLAR'
                        ? '☀️ Solar'
                        : cat === 'FURNITURE'
                        ? '🛋️ Furniture'
                        : '🔊 Audio & Gen'}
                    </button>
                  ))}
                </div>
                <div className="text-[10.5px] font-mono text-stone-400">
                  {categoryFilter === 'HOME_ELECTRONICS'
                    ? 'Wholesale Alaba price — load in trunk & drive home to unload!'
                    : 'Tip: Bigger vehicles (Danfo 45, Pickup 32, Truck 70) haul larger wholesale loads!'}
                </div>
              </div>

              {categoryFilter === 'HOME_ELECTRONICS' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {ELECTRONICS_CATALOG.map((el) => {
                    const alreadyOwned = ownedFurniture.includes(el.id);
                    const inTrunk = alabaHomeElectronicsCargo.includes(el.id);
                    const canAffordEl = availPay >= el.priceNaira;
                    return (
                      <div
                        key={el.id}
                        className="rounded-2xl bg-stone-950 border border-stone-800 p-3.5 flex flex-col justify-between gap-2.5"
                      >
                        <div className="space-y-1">
                          <div className="flex items-start justify-between gap-2">
                            <div className="text-sm font-black text-white">{el.name}</div>
                            {el.wattageUnits ? (
                              <span className="px-1.5 py-0.5 rounded bg-amber-400/15 border border-amber-400/30 text-[10px] font-mono text-amber-300 shrink-0">
                                ⚡ {el.wattageUnits}u/d
                              </span>
                            ) : null}
                          </div>
                          <p className="text-[11px] text-stone-400 leading-snug">{el.perk}</p>
                          <div className="text-xs font-mono font-black text-emerald-300 tabular-nums">
                            Alaba Pickup: ₦{el.priceNaira.toLocaleString()}
                          </div>
                        </div>
                        {alreadyOwned ? (
                          <span className="min-h-[40px] px-3 py-2 rounded-xl bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 text-xs font-black flex items-center justify-center">
                            ✅ Already at Home
                          </span>
                        ) : inTrunk ? (
                          <span className="min-h-[40px] px-3 py-2 rounded-xl bg-indigo-500/25 border border-indigo-400/50 text-indigo-200 text-xs font-black flex items-center justify-center">
                            🚗 In Trunk — Bring Home
                          </span>
                        ) : (
                          <button
                            type="button"
                            disabled={!canAffordEl || !onBuyAlabaHomeElectronic}
                            onClick={() => {
                              const r = onBuyAlabaHomeElectronic?.(el.id, payFrom);
                              if (r) {
                                if (r.ok) soundEngine.playCoin();
                                setNotice({ text: r.msg, ok: r.ok });
                              }
                            }}
                            className="w-full min-h-[40px] py-2 px-3 rounded-xl bg-amber-400 hover:bg-amber-300 disabled:bg-stone-800 disabled:text-stone-500 text-stone-950 font-black text-xs cursor-pointer tabular-nums"
                          >
                            {canAffordEl
                              ? `Pick Up & Load Trunk (₦${el.priceNaira.toLocaleString()})`
                              : `Need ₦${el.priceNaira.toLocaleString()} (${payFrom})`}
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {filteredCatalog.map((item) => {
                  const qty = Math.max(1, qtys[item.id] ?? 1);
                  const totalCost = item.buyPriceNaira * qty;
                  const totalResell = item.wholesalePriceNaira * qty;
                  const netProfit = totalResell - totalCost;
                  const hub = ALABA_WHOLESALE_BUYER_HUBS[item.buyerHubId];
                  const fitsTrunk = freeTrunkSlots >= qty;
                  const canAfford = availPay >= totalCost;
                  const canLoad = fitsTrunk && canAfford;

                  return (
                    <div
                      key={item.id}
                      className="rounded-2xl bg-stone-950 border border-stone-800 p-3.5 flex flex-col justify-between gap-3"
                    >
                      <div className="space-y-1.5">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <div className="text-[10px] font-mono font-bold text-amber-300 uppercase">
                              {item.category} → {hub.shortName}
                            </div>
                            <div className="text-sm font-black text-white">
                              {item.icon} {item.name}
                            </div>
                          </div>
                          <span className="px-2 py-0.5 rounded bg-emerald-500/15 border border-emerald-400/40 text-[10px] font-mono font-black text-emerald-300 tabular-nums shrink-0">
                            +₦{(item.wholesalePriceNaira - item.buyPriceNaira).toLocaleString()}/u
                          </span>
                        </div>
                        <p className="text-[11px] text-stone-400 leading-snug">{item.description}</p>
                        <div className="grid grid-cols-2 gap-2 pt-1 text-[11px] font-mono">
                          <div className="rounded-lg bg-stone-900 px-2.5 py-1.5">
                            <div className="text-[9px] text-stone-400">Alaba Cost</div>
                            <div className="text-amber-300 font-black tabular-nums">
                              ₦{item.buyPriceNaira.toLocaleString()}/u
                            </div>
                          </div>
                          <div className="rounded-lg bg-stone-900 px-2.5 py-1.5">
                            <div className="text-[9px] text-stone-400">Wholesale Sell</div>
                            <div className="text-emerald-300 font-black tabular-nums">
                              ₦{item.wholesalePriceNaira.toLocaleString()}/u
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="space-y-2 pt-2 border-t border-stone-800/80">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-1">
                            {[1, 2, 5, 10].map((presetQty) => (
                              <button
                                key={presetQty}
                                type="button"
                                onClick={() => setQtys((prev) => ({ ...prev, [item.id]: presetQty }))}
                                className={`min-h-[34px] px-2.5 py-1 rounded-lg text-[10.5px] font-mono font-bold cursor-pointer ${
                                  qty === presetQty
                                    ? 'bg-amber-400 text-stone-950'
                                    : 'bg-stone-900 text-stone-300 border border-stone-700'
                                }`}
                              >
                                ×{presetQty}
                              </button>
                            ))}
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              onNavigateToAlabaBuyer(item.buyerHubId);
                              setNotice({ text: `📍 GPS pinned to ${hub.name}`, ok: true });
                            }}
                            className="min-h-[34px] px-2.5 py-1 rounded-lg bg-stone-900 hover:bg-stone-800 border border-cyan-500/40 text-cyan-300 text-[10.5px] font-mono font-bold flex items-center gap-1 cursor-pointer"
                          >
                            <MapPin className="w-3 h-3" />
                            <span>Buyer GPS</span>
                          </button>
                        </div>

                        <button
                          type="button"
                          disabled={!canLoad}
                          onClick={() => {
                            const res = onBuyAlabaGoodsToVehicle(item.id, qty, payFrom, true);
                            setNotice({ text: res.msg, ok: res.ok });
                          }}
                          className="w-full min-h-[44px] py-2.5 px-3 rounded-xl bg-amber-400 hover:bg-amber-300 disabled:bg-stone-800 disabled:text-stone-500 text-stone-950 font-black text-xs flex items-center justify-center gap-2 cursor-pointer tabular-nums"
                        >
                          <ArrowRightLeft className="w-4 h-4 shrink-0" />
                          <span>
                            {!fitsTrunk
                              ? `NEED ${qty} TRUNK SLOTS (${freeTrunkSlots} FREE)`
                              : !canAfford
                              ? `NEED ₦${totalCost.toLocaleString()} (${payFrom})`
                              : `LOAD ×${qty} (₦${totalCost.toLocaleString()}) → +₦${netProfit.toLocaleString()} NET`}
                          </span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
