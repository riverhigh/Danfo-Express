import React from 'react';
import {
  CheckCircle2,
  Clock,
  Globe,
  Lock,
  PackageCheck,
  PlaneTakeoff,
  TrendingUp,
  X,
} from 'lucide-react';
import {
  ExportBusinessCatalogItem,
  ExportShipmentRecord,
  OwnedExportBusinessRecord,
} from '../types/game';
import { EXPORT_BUSINESS_CATALOG, NAHCO_EXPORT_TERMINAL } from '../game/economyData';
import { formatGameDate } from '../hooks/useGameSave';
import { soundEngine } from '../audio/soundEngine';

interface NachoExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  dayNumber: number;
  walletNaira: number;
  bankBalanceNaira: number;
  playerNetWorthNaira: number;
  ownedExportBusinesses: OwnedExportBusinessRecord[];
  exportShipments: ExportShipmentRecord[];
  onStartExportBusiness: (item: ExportBusinessCatalogItem, payFrom: 'WALLET' | 'BANK') => boolean;
  onDispatchShipment: (businessId: string, payFrom: 'WALLET' | 'BANK') => boolean;
  onCollectShipmentPayout: (shipmentId: string) => boolean;
}

export const NachoExportModal: React.FC<NachoExportModalProps> = ({
  isOpen,
  onClose,
  dayNumber,
  walletNaira,
  bankBalanceNaira,
  playerNetWorthNaira,
  ownedExportBusinesses,
  exportShipments,
  onStartExportBusiness,
  onDispatchShipment,
  onCollectShipmentPayout,
}) => {
  const [payFrom, setPayFrom] = React.useState<'WALLET' | 'BANK'>('BANK');
  const [activeTab, setActiveTab] = React.useState<'OPERATIONS' | 'SETUP'>('OPERATIONS');

  if (!isOpen) return null;

  const availFunds = payFrom === 'BANK' ? bankBalanceNaira : walletNaira;
  const ownedMap = new Map(ownedExportBusinesses.map((b) => [b.businessId, b]));
  const activeShipments = exportShipments.filter((s) => !s.collected);
  const completedShipments = exportShipments.filter((s) => s.collected);
  const dailyPassiveTotal = ownedExportBusinesses.reduce((sum, b) => sum + b.dailyPassiveNaira, 0);

  return (
    <div
      onPointerDown={(e) => e.stopPropagation()}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-[95] bg-stone-950/90 flex items-center justify-center p-3 sm:p-5 pointer-events-auto"
    >
      <div className="w-full max-w-3xl max-h-[90dvh] flex flex-col bg-stone-900 border-2 border-amber-400/75 rounded-3xl shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-stone-800 bg-gradient-to-r from-amber-950/70 via-stone-900 to-stone-900 flex items-start justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-12 h-12 rounded-2xl bg-amber-400/20 border border-amber-400/60 flex items-center justify-center text-amber-300 shrink-0">
              <PlaneTakeoff className="w-6 h-6" />
            </div>
            <div className="min-w-0">
              <div className="text-[10px] font-mono font-black text-amber-300 uppercase tracking-wider">
                {NAHCO_EXPORT_TERMINAL.district}
              </div>
              <h2 className="text-base sm:text-lg font-black font-['Bungee'] text-white truncate">
                NAHCO INTERNATIONAL EXPORT HUB
              </h2>
              <p className="text-[11px] text-stone-400 truncate">
                Nacho Bus Stop Air-Freight Terminal · Launch high-capital export companies &amp; sell abroad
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

        {/* Wealth & Funding Bar */}
        <div className="px-4 sm:px-5 py-3 bg-stone-950/80 border-b border-stone-800 flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div className="flex flex-wrap items-center gap-3 text-[11px] font-mono">
            <div className="px-2.5 py-1 rounded-xl bg-stone-900 border border-stone-700">
              <span className="text-stone-400">Net Worth: </span>
              <span className="text-amber-300 font-black tabular-nums">
                ₦{Math.round(playerNetWorthNaira).toLocaleString()}
              </span>
            </div>
            <div className="px-2.5 py-1 rounded-xl bg-stone-900 border border-stone-700">
              <span className="text-stone-400">Daily Export Yield: </span>
              <span className="text-emerald-400 font-black tabular-nums">
                +₦{dailyPassiveTotal.toLocaleString()}/day
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setPayFrom('BANK')}
              className={`px-3 py-1.5 rounded-xl font-mono text-[11px] font-bold border cursor-pointer ${
                payFrom === 'BANK'
                  ? 'bg-emerald-500 text-stone-950 border-emerald-300'
                  : 'bg-stone-800 text-stone-300 border-stone-700'
              }`}
            >
              Bank (₦{bankBalanceNaira.toLocaleString()})
            </button>
            <button
              type="button"
              onClick={() => setPayFrom('WALLET')}
              className={`px-3 py-1.5 rounded-xl font-mono text-[11px] font-bold border cursor-pointer ${
                payFrom === 'WALLET'
                  ? 'bg-amber-400 text-stone-950 border-amber-200'
                  : 'bg-stone-800 text-stone-300 border-stone-700'
              }`}
            >
              Cash (₦{walletNaira.toLocaleString()})
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="px-4 sm:px-5 pt-3 bg-stone-900 flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setActiveTab('OPERATIONS')}
            className={`px-3.5 py-2 rounded-xl font-mono text-xs font-black border cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'OPERATIONS'
                ? 'bg-amber-400 text-stone-950 border-amber-200'
                : 'bg-stone-950 text-stone-300 border-stone-800 hover:bg-stone-800'
            }`}
          >
            <PackageCheck className="w-3.5 h-3.5" />
            <span>Export Desk ({ownedExportBusinesses.length})</span>
            {activeShipments.some((s) => dayNumber >= s.arrivalDay) && (
              <span className="ml-1 px-1.5 py-0.5 rounded bg-emerald-500 text-stone-950 text-[10px]">
                READY
              </span>
            )}
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('SETUP')}
            className={`px-3.5 py-2 rounded-xl font-mono text-xs font-black border cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'SETUP'
                ? 'bg-amber-400 text-stone-950 border-amber-200'
                : 'bg-stone-950 text-stone-300 border-stone-800 hover:bg-stone-800'
            }`}
          >
            <Globe className="w-3.5 h-3.5" />
            <span>Start Export Company ({EXPORT_BUSINESS_CATALOG.length})</span>
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
          {activeTab === 'OPERATIONS' ? (
            <>
              {/* Active Shipments Abroad */}
              {activeShipments.length > 0 && (
                <div className="space-y-2">
                  <div className="text-[11px] font-mono font-black uppercase tracking-wider text-sky-300 flex items-center gap-1.5">
                    <PlaneTakeoff className="w-3.5 h-3.5" />
                    <span>Air-Cargo Shipments En Route / Ready for Buyer Settlement</span>
                  </div>
                  {activeShipments.map((s) => {
                    const isArrived = dayNumber >= s.arrivalDay;
                    const daysLeft = Math.max(0, s.arrivalDay - dayNumber);
                    return (
                      <div
                        key={s.id}
                        className={`p-3 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                          isArrived
                            ? 'bg-emerald-950/40 border-emerald-400/70'
                            : 'bg-stone-950 border-stone-800'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="text-xs sm:text-sm font-bold text-white truncate">{s.title}</div>
                          <div className="text-[11px] font-mono text-stone-400">
                            Destination: {s.targetMarket} · Payout:{' '}
                            <span className="text-emerald-400 font-bold">
                              ₦{s.payoutNaira.toLocaleString()}
                            </span>
                          </div>
                          <div className="text-[10px] font-mono mt-0.5 flex items-center gap-1">
                            {isArrived ? (
                              <span className="text-emerald-300 font-bold flex items-center gap-1">
                                <CheckCircle2 className="w-3 h-3" /> Buyer wire cleared! Collect payout now.
                              </span>
                            ) : (
                              <span className="text-amber-300 flex items-center gap-1">
                                <Clock className="w-3 h-3" /> In transit ({daysLeft}d · Arrives{' '}
                                {formatGameDate(s.arrivalDay, 'short')})
                              </span>
                            )}
                          </div>
                        </div>

                        {isArrived ? (
                          <button
                            type="button"
                            onClick={() => {
                              if (onCollectShipmentPayout(s.id)) {
                                soundEngine.playCoin();
                              }
                            }}
                            className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-stone-950 font-black font-mono text-xs cursor-pointer shrink-0"
                          >
                            COLLECT ₦{s.payoutNaira.toLocaleString()}
                          </button>
                        ) : (
                          <span className="px-3 py-1.5 rounded-xl bg-stone-900 border border-stone-700 text-stone-400 font-mono text-[11px] shrink-0">
                            CLEARING CUSTOMS ABROAD
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Owned Export Businesses */}
              {ownedExportBusinesses.length === 0 ? (
                <div className="p-6 rounded-2xl bg-stone-950 border border-stone-800 text-center space-y-2">
                  <div className="text-3xl">🛫</div>
                  <div className="text-sm font-black text-white">No Export Companies Registered Yet</div>
                  <p className="text-xs text-stone-400 max-w-md mx-auto">
                    NAHCO International Air-Cargo exports require serious capital (₦15M–₦350M+ setup &amp; high net worth). Build your fortune driving, trading, or importing at Apapa, then switch to the{' '}
                    <span className="text-amber-300 font-bold">Start Export Company</span> tab!
                  </p>
                  <button
                    type="button"
                    onClick={() => setActiveTab('SETUP')}
                    className="mt-2 px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-stone-950 font-black font-mono text-xs cursor-pointer"
                  >
                    BROWSE EXPORT VENTURES
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="text-[11px] font-mono font-black uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
                    <TrendingUp className="w-3.5 h-3.5" />
                    <span>Your Active NAHCO Export Companies</span>
                  </div>
                  {ownedExportBusinesses.map((owned) => {
                    const catalog = EXPORT_BUSINESS_CATALOG.find((c) => c.id === owned.businessId);
                    if (!catalog) return null;
                    const canAffordCargo = availFunds >= catalog.shipmentCostNaira;
                    const netProfit = catalog.shipmentRevenueNaira - catalog.shipmentCostNaira;

                    return (
                      <div
                        key={owned.businessId}
                        className="p-4 rounded-2xl bg-stone-950 border border-amber-500/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div className="space-y-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="text-xl">{catalog.icon}</span>
                            <span className="font-bold text-sm text-white truncate">{catalog.name}</span>
                          </div>
                          <div className="text-[11px] font-mono text-stone-400">
                            Buyers: <span className="text-sky-300">{catalog.targetMarket}</span> · Transit:{' '}
                            {catalog.transitDays}d
                          </div>
                          <div className="text-[11px] font-mono text-emerald-300">
                            Daily standing orders: +₦{owned.dailyPassiveNaira.toLocaleString()}/day · Dispatched:{' '}
                            {owned.totalShipments} batches
                          </div>
                        </div>

                        <div className="flex flex-col items-stretch sm:items-end gap-1.5 shrink-0">
                          <button
                            type="button"
                            disabled={!canAffordCargo}
                            onClick={() => {
                              if (onDispatchShipment(catalog.id, payFrom)) {
                                soundEngine.playCoin();
                              }
                            }}
                            className={`px-4 py-2 rounded-xl font-mono font-black text-xs cursor-pointer ${
                              canAffordCargo
                                ? 'bg-amber-400 hover:bg-amber-300 text-stone-950'
                                : 'bg-stone-800 text-stone-500 cursor-not-allowed'
                            }`}
                          >
                            SHIP CARGO (₦{catalog.shipmentCostNaira.toLocaleString()})
                          </button>
                          <div className="text-[10px] font-mono text-emerald-400 text-right">
                            Gross ₦{catalog.shipmentRevenueNaira.toLocaleString()} (+₦{netProfit.toLocaleString()} net)
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {completedShipments.length > 0 && (
                <div className="pt-2 border-t border-stone-800 text-[11px] font-mono text-stone-400">
                  Completed Export Batches: {completedShipments.length} · Total Export Revenue:{' '}
                  <span className="text-emerald-400 font-bold">
                    ₦
                    {completedShipments
                      .reduce((sum, s) => sum + s.payoutNaira, 0)
                      .toLocaleString()}
                  </span>
                </div>
              )}
            </>
          ) : (
            <div className="space-y-3">
              <div className="p-3 rounded-2xl bg-amber-950/30 border border-amber-500/40 text-xs text-amber-200 font-mono">
                Export Setup Requirement: You must be wealthy enough (minimum Net Worth + Setup Capital) to obtain NAHCO Aviance Customs export clearance and overseas buyer contracts.
              </div>

              {EXPORT_BUSINESS_CATALOG.map((item) => {
                const isOwned = ownedMap.has(item.id);
                const meetsWorth = playerNetWorthNaira >= item.minNetWorthNaira;
                const canAfford = availFunds >= item.setupCostNaira;
                const unlockedAndAffordable = !isOwned && meetsWorth && canAfford;

                return (
                  <div
                    key={item.id}
                    className={`p-4 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                      isOwned
                        ? 'bg-emerald-950/30 border-emerald-500/50'
                        : meetsWorth
                        ? 'bg-stone-950 border-stone-700'
                        : 'bg-stone-950/60 border-stone-800 opacity-85'
                    }`}
                  >
                    <div className="space-y-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-xl">{item.icon}</span>
                        <span className="font-bold text-sm text-white">{item.name}</span>
                        {isOwned && (
                          <span className="px-2 py-0.5 rounded bg-emerald-500 text-stone-950 font-mono font-black text-[10px]">
                            OWNED
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-stone-400">{item.description}</p>
                      <div className="flex flex-wrap gap-3 text-[11px] font-mono pt-1">
                        <span className="text-sky-300">Abroad: {item.targetMarket}</span>
                        <span className="text-emerald-400">
                          +₦{item.dailyPassiveNaira.toLocaleString()}/day passive
                        </span>
                        <span className="text-amber-300">
                          Per Flight: ₦{item.shipmentRevenueNaira.toLocaleString()} payout
                        </span>
                      </div>
                      {!meetsWorth && !isOwned && (
                        <div className="text-[11px] font-mono text-rose-400 flex items-center gap-1 pt-0.5">
                          <Lock className="w-3 h-3" />
                          Requires ₦{item.minNetWorthNaira.toLocaleString()} Net Worth to qualify
                        </div>
                      )}
                    </div>

                    <div className="shrink-0 flex flex-col items-stretch sm:items-end gap-1">
                      {isOwned ? (
                        <button
                          type="button"
                          onClick={() => setActiveTab('OPERATIONS')}
                          className="px-4 py-2 rounded-xl bg-emerald-500/20 border border-emerald-400/50 text-emerald-300 font-mono font-black text-xs cursor-pointer"
                        >
                          MANAGE EXPORTS
                        </button>
                      ) : (
                        <button
                          type="button"
                          disabled={!unlockedAndAffordable}
                          onClick={() => {
                            if (onStartExportBusiness(item, payFrom)) {
                              soundEngine.playUpgradeChime();
                              setActiveTab('OPERATIONS');
                            }
                          }}
                          className={`px-4 py-2.5 rounded-xl font-mono font-black text-xs cursor-pointer ${
                            unlockedAndAffordable
                              ? 'bg-amber-400 hover:bg-amber-300 text-stone-950'
                              : 'bg-stone-800 text-stone-500 cursor-not-allowed'
                          }`}
                        >
                          SETUP ₦{item.setupCostNaira.toLocaleString()}
                        </button>
                      )}
                      {!isOwned && meetsWorth && !canAfford && (
                        <span className="text-[10px] font-mono text-amber-400 text-right">
                          Insufficient {payFrom === 'BANK' ? 'Bank' : 'Cash'} balance
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
