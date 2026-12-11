import React from 'react';
import {
  CalendarClock,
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
  ExportPayoutTicket,
  ExportShipmentRecord,
  OwnedExportBusinessRecord,
} from '../types/game';
import {
  EXPORT_BUSINESS_CATALOG,
  EXPORT_MAX_MONTHLY_SHIPMENTS,
  EXPORT_MIN_LICENSE_NGN,
  EXPORT_WEEKLY_PAYOUT_NGN,
  NAHCO_EXPORT_TERMINAL,
} from '../game/economyData';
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
  exportPayoutTickets?: ExportPayoutTicket[];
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
  exportPayoutTickets = [],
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
  const monthlyPassiveTotal = ownedExportBusinesses.reduce(
    (sum, b) => sum + (b.monthlyPassiveNaira ?? (b.dailyPassiveNaira || 0) * 30),
    0
  );

  const curMonthIdx = Math.floor((Math.max(1, dayNumber) - 1) / 30);
  const shipmentsThisMonth = exportShipments.filter(
    (s) => Math.floor((Math.max(1, s.dispatchedDay || 1) - 1) / 30) === curMonthIdx
  ).length;
  const monthlyCapReached = shipmentsThisMonth >= EXPORT_MAX_MONTHLY_SHIPMENTS;
  const activeWeeklyTickets = exportPayoutTickets.filter((t) => t.status === 'ACTIVE' && t.remainingNaira > 0);
  const totalEscrowReceivable = activeWeeklyTickets.reduce((sum, t) => sum + t.remainingNaira, 0);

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
                Nacho Bus Stop Air-Freight Terminal · Max {EXPORT_MAX_MONTHLY_SHIPMENTS} flights/month · Settled ₦{EXPORT_WEEKLY_PAYOUT_NGN.toLocaleString()}/week
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-200 cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Wealth & Funding Bar */}
        <div className="px-4 sm:px-5 py-3 bg-stone-950/80 border-b border-stone-800 flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono">
            <div className="px-2.5 py-1 rounded-xl bg-stone-900 border border-stone-700">
              <span className="text-stone-400">Net Worth: </span>
              <span className="text-amber-300 font-black tabular-nums">
                ₦{Math.round(playerNetWorthNaira).toLocaleString()}
              </span>
            </div>
            <div className="px-2.5 py-1 rounded-xl bg-stone-900 border border-stone-700">
              <span className="text-stone-400">Monthly Quota: </span>
              <span className={`font-black tabular-nums ${monthlyCapReached ? 'text-rose-400' : 'text-sky-300'}`}>
                {shipmentsThisMonth}/{EXPORT_MAX_MONTHLY_SHIPMENTS} flights
              </span>
            </div>
            <div className="px-2.5 py-1 rounded-xl bg-stone-900 border border-stone-700">
              <span className="text-stone-400">Monthly Yield: </span>
              <span className="text-emerald-400 font-black tabular-nums">
                +₦{monthlyPassiveTotal.toLocaleString()}/mo
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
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
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="px-4 sm:px-5 pt-3 bg-stone-900 flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setActiveTab('OPERATIONS')}
            className={`min-h-[42px] px-3.5 py-2 rounded-xl font-mono text-xs font-black border cursor-pointer flex items-center gap-1.5 ${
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
            className={`min-h-[42px] px-3.5 py-2 rounded-xl font-mono text-xs font-black border cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'SETUP'
                ? 'bg-amber-400 text-stone-950 border-amber-200'
                : 'bg-stone-950 text-stone-300 border-stone-800 hover:bg-stone-800'
            }`}
          >
            <Globe className="w-3.5 h-3.5" />
            <span>Export Licenses ({EXPORT_BUSINESS_CATALOG.length})</span>
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
          {activeTab === 'OPERATIONS' ? (
            <>
              {/* Active Weekly Remittance Schedule */}
              {activeWeeklyTickets.length > 0 && (
                <div className="rounded-2xl bg-stone-950 border border-emerald-500/45 p-3.5 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="text-[11px] font-mono font-black uppercase tracking-wider text-emerald-300 flex items-center gap-1.5">
                      <CalendarClock className="w-4 h-4" />
                      <span>Active Weekly Remittances (₦{EXPORT_WEEKLY_PAYOUT_NGN.toLocaleString()}/7 Days)</span>
                    </div>
                    <span className="text-[11px] font-mono font-black text-amber-300 tabular-nums">
                      Pending: ₦{totalEscrowReceivable.toLocaleString()}
                    </span>
                  </div>
                  <div className="space-y-2">
                    {activeWeeklyTickets.map((t) => {
                      const pct = Math.min(100, Math.round((t.paidNaira / Math.max(1, t.totalNaira)) * 100));
                      const daysUntil = Math.max(0, t.nextPayoutDay - dayNumber);
                      return (
                        <div key={t.id} className="rounded-xl bg-stone-900 border border-stone-800 p-2.5 space-y-1.5">
                          <div className="flex items-center justify-between gap-2 text-xs font-mono">
                            <span className="text-white font-bold truncate">{t.title}</span>
                            <span className="text-emerald-300 font-black shrink-0 tabular-nums">
                              Next ₦{Math.min(t.weeklyAmountNaira, t.remainingNaira).toLocaleString()} in {daysUntil}d
                            </span>
                          </div>
                          <div className="h-1.5 rounded-full bg-stone-800 overflow-hidden">
                            <div
                              className="h-full bg-gradient-to-r from-amber-400 to-emerald-400"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                          <div className="flex items-center justify-between text-[10px] font-mono text-stone-400 tabular-nums">
                            <span>Week #{t.weeksPaid} · Paid ₦{t.paidNaira.toLocaleString()}</span>
                            <span className="text-amber-300">Remaining: ₦{t.remainingNaira.toLocaleString()}</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Active Shipments Abroad */}
              {activeShipments.length > 0 && (
                <div className="space-y-2">
                  <div className="text-[11px] font-mono font-black uppercase tracking-wider text-sky-300 flex items-center gap-1.5">
                    <PlaneTakeoff className="w-3.5 h-3.5" />
                    <span>Air-Cargo Shipments En Route / Ready to Start Weekly Payout</span>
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
                            Destination: {s.targetMarket} · Contract:{' '}
                            <span className="text-emerald-400 font-bold tabular-nums">
                              ₦{s.payoutNaira.toLocaleString()}
                            </span>{' '}
                            (₦{EXPORT_WEEKLY_PAYOUT_NGN.toLocaleString()}/wk)
                          </div>
                          <div className="text-[10px] font-mono mt-0.5 flex items-center gap-1">
                            {isArrived ? (
                              <span className="text-emerald-300 font-bold flex items-center gap-1">
                                <CheckCircle2 className="w-3 h-3" /> Buyer confirmed! Start ₦{EXPORT_WEEKLY_PAYOUT_NGN.toLocaleString()}/wk remittance now.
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
                            className="min-h-[42px] px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-stone-950 font-black font-mono text-xs cursor-pointer shrink-0 tabular-nums"
                          >
                            START ₦{EXPORT_WEEKLY_PAYOUT_NGN.toLocaleString()}/WK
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
                  <div className="text-sm font-black text-white">No Export Licenses Registered Yet</div>
                  <p className="text-xs text-stone-400 max-w-md mx-auto">
                    NAHCO International Air-Cargo export licenses start at{' '}
                    <strong className="text-amber-300">₦{EXPORT_MIN_LICENSE_NGN.toLocaleString()}</strong>. Max{' '}
                    <strong>{EXPORT_MAX_MONTHLY_SHIPMENTS} shipments/month</strong>, settled at{' '}
                    <strong>₦{EXPORT_WEEKLY_PAYOUT_NGN.toLocaleString()}/week</strong> until complete.
                  </p>
                  <button
                    type="button"
                    onClick={() => setActiveTab('SETUP')}
                    className="mt-2 min-h-[42px] px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-stone-950 font-black font-mono text-xs cursor-pointer"
                  >
                    BROWSE EXPORT LICENSES
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="text-[11px] font-mono font-black uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
                      <TrendingUp className="w-3.5 h-3.5" />
                      <span>Your Active NAHCO Export Companies</span>
                    </div>
                    <span className="text-[10.5px] font-mono text-stone-400">
                      Monthly Quota: {shipmentsThisMonth}/{EXPORT_MAX_MONTHLY_SHIPMENTS}
                    </span>
                  </div>
                  {ownedExportBusinesses.map((owned) => {
                    const catalog = EXPORT_BUSINESS_CATALOG.find((c) => c.id === owned.businessId);
                    if (!catalog) return null;
                    const canAffordCargo = availFunds >= catalog.shipmentCostNaira;
                    const canDispatch = canAffordCargo && !monthlyCapReached;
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
                          <div className="text-[11px] font-mono text-emerald-300 tabular-nums">
                            Standing orders: +₦
                            {(owned.monthlyPassiveNaira ?? (owned.dailyPassiveNaira || 0) * 30).toLocaleString()}/mo (30d) · Dispatched:{' '}
                            {owned.totalShipments} batches
                          </div>
                        </div>

                        <div className="flex flex-col items-stretch sm:items-end gap-1.5 shrink-0">
                          <button
                            type="button"
                            disabled={!canDispatch}
                            onClick={() => {
                              if (onDispatchShipment(catalog.id, payFrom)) {
                                soundEngine.playCoin();
                              }
                            }}
                            className={`min-h-[42px] px-4 py-2 rounded-xl font-mono font-black text-xs cursor-pointer tabular-nums ${
                              canDispatch
                                ? 'bg-amber-400 hover:bg-amber-300 text-stone-950'
                                : 'bg-stone-800 text-stone-500 cursor-not-allowed'
                            }`}
                          >
                            {monthlyCapReached
                              ? `MONTHLY LIMIT (${shipmentsThisMonth}/${EXPORT_MAX_MONTHLY_SHIPMENTS})`
                              : `SHIP CARGO (₦${catalog.shipmentCostNaira.toLocaleString()})`}
                          </button>
                          <div className="text-[10px] font-mono text-emerald-400 text-right tabular-nums">
                            Contract ₦{catalog.shipmentRevenueNaira.toLocaleString()} (+₦{netProfit.toLocaleString()} net · ₦300k/wk)
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {completedShipments.length > 0 && (
                <div className="pt-2 border-t border-stone-800 text-[11px] font-mono text-stone-400">
                  Dispatched &amp; Cleared Shipments: {completedShipments.length} · Total Contract Value:{' '}
                  <span className="text-emerald-400 font-bold tabular-nums">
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
                NAHCO Export Licensing: Minimum export license is ₦{EXPORT_MIN_LICENSE_NGN.toLocaleString()}. Max {EXPORT_MAX_MONTHLY_SHIPMENTS} flights per 30-day month; overseas contracts remit ₦{EXPORT_WEEKLY_PAYOUT_NGN.toLocaleString()} weekly to your bank until settled.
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
                      <div className="flex flex-wrap gap-3 text-[11px] font-mono pt-1 tabular-nums">
                        <span className="text-sky-300">Abroad: {item.targetMarket}</span>
                        <span className="text-emerald-400">
                          +₦{(item.monthlyPassiveNaira ?? item.dailyPassiveNaira * 30).toLocaleString()}/mo passive
                        </span>
                        <span className="text-amber-300">
                          Contract: ₦{item.shipmentRevenueNaira.toLocaleString()} (₦300k/wk)
                        </span>
                      </div>
                      {!meetsWorth && !isOwned && (
                        <div className="text-[11px] font-mono text-rose-400 flex items-center gap-1 pt-0.5 tabular-nums">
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
                          className="min-h-[42px] px-4 py-2 rounded-xl bg-emerald-500/20 border border-emerald-400/50 text-emerald-300 font-mono font-black text-xs cursor-pointer"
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
                          className={`min-h-[42px] px-4 py-2.5 rounded-xl font-mono font-black text-xs cursor-pointer tabular-nums ${
                            unlockedAndAffordable
                              ? 'bg-amber-400 hover:bg-amber-300 text-stone-950'
                              : 'bg-stone-800 text-stone-500 cursor-not-allowed'
                          }`}
                        >
                          LICENSE ₦{item.setupCostNaira.toLocaleString()}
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
