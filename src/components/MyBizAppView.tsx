import React, { useMemo, useState } from 'react';
import {
  Building2,
  Landmark,
  Megaphone,
  Radio,
  Sparkles,
  Store,
  Users,
  MapPin,
  Plus,
  CheckCircle2,
  ArrowDownLeft,
  ArrowUpRight,
  Bitcoin,
  Briefcase,
  Receipt,
  Trash2,
  Fuel,
  Wrench,
  Power,
} from 'lucide-react';
import {
  BusinessAdTargetType,
  BusinessGeneratorState,
  BusinessTaxYearRecord,
  BusinessWeeklyAdCampaign,
  CbcBusinessCategory,
  CbcCompanyRecord,
  HomeStorageBox,
  IslandDealershipState,
  LeasedOfficeRecord,
  OfficeNpcEmployeeRecord,
  OwnedBusinessRecord,
  OwnedExportBusinessRecord,
  RamazonItemId,
  RentedCommercialProperty,
  RikanoTankCapacityLiters,
} from '../types/game';
import {
  ALL_WORKER_CANDIDATES,
  BUSINESS_ANNUAL_TAX_MIN_NAIRA,
  BUSINESS_ANNUAL_TAX_RATE,
  CBC_MONTHLY_WASH_LIMIT,
  CBC_ORDER_MAX_QTY,
  CBC_ORDER_MIN_QTY,
  CBC_REGISTRATION_FEE_NAIRA,
  CBC_STORE_CATALOG,
  CBC_STORE_MAX_CAPACITY,
  COMPANY_BANK_ACCOUNT_FEE_NAIRA,
  MAX_CBC_COMPANIES,
  NPC_MONTHLY_CLEAN_SALES_PER_EMPLOYEE,
  NPC_MONTHLY_DIRTY_WASH_PER_EMPLOYEE,
  OFFICE_SPACES_FOR_RENT,
  WEEKLY_BUSINESS_AD_PACKAGES,
  getGameYearFromDay,
} from '../game/economyData';
import {
  RIKANO_400_SERVICE_COST,
  RIKANO_BUSINESS_400_SPEC,
  RIKANO_BUSINESS_400_TANK_OPTIONS,
  computeRikanoServiceStatus,
} from '../game/config';
import {
  RAMAZON_CATALOG,
  RAMAZON_OFFICE_SALE_COOLDOWN_DAYS,
  btcToUsd,
  getRamazonMonthKey,
  getRamazonOfficeResellNaira,
} from '../game/naijaVestAndUnderground';
import { extractRamazonItemId } from '../game/storageSystem';

interface MyBizAppViewProps {
  walletNaira: number;
  bankBalanceNaira: number;
  laptopBtcBalance: number;
  dirtyFundsNaira?: number;
  cbcCompanies: CbcCompanyRecord[];
  leasedOffices: LeasedOfficeRecord[];
  officeEmployees: OfficeNpcEmployeeRecord[];
  onRegisterCbcCompany: (
    name: string,
    category: CbcBusinessCategory,
    payFrom: 'BANK' | 'WALLET'
  ) => { ok: boolean; msg: string };
  onRequestCompanyBankAccount: (
    companyId: string,
    payFrom: 'BANK' | 'WALLET'
  ) => { ok: boolean; msg: string };
  onBuyWholesaleStoreStock: (
    companyId: string,
    productId: string,
    qty: number,
    payFrom: 'PERSONAL_BANK' | 'COMPANY_BANK' | 'WALLET'
  ) => { ok: boolean; msg: string };
  onResellStoreStock?: (
    companyId: string,
    productId: string,
    qty: number,
    useStolenBtcWash: boolean
  ) => { ok: boolean; msg: string };
  onDepositCompanyBank?: (
    companyId: string,
    amountNaira: number,
    fromAccount: 'BANK' | 'WALLET'
  ) => { ok: boolean; msg: string };
  onWithdrawCompanyBank: (companyId: string, amountNaira: number) => { ok: boolean; msg: string };
  businessTaxRecords?: Record<string, BusinessTaxYearRecord>;
  onFileBusinessTax?: (
    year: number,
    payFrom: 'BANK' | 'COMPANY_BANK',
    companyId?: string
  ) => { ok: boolean; msg: string };
  onLeaseOfficeSpace: (
    officeId: string,
    payFrom: 'BANK' | 'WALLET'
  ) => { ok: boolean; msg: string };
  onAssignCompanyOffice: (companyId: string, officeId: string | null) => { ok: boolean; msg: string };
  onHireOfficeNpc: (
    candidateId: string,
    officeId: string,
    companyId: string | null
  ) => { ok: boolean; msg: string };
  onManageOfficeNpc: (
    employeeId: string,
    action: 'FIRE' | 'ASSIGN',
    officeId?: string,
    companyId?: string | null
  ) => { ok: boolean; msg: string };
  onPinMapLandmark?: (landmarkId: string) => void;
  dayNumber?: number;
  onEnterOffice2D?: (officeId: string) => void;
  homeStorageBoxes?: HomeStorageBox[];
  lastRamazonOfficeSaleDay?: number;
  onSellRamazonAtOwnOffice?: (
    companyId: string,
    boxId: string,
    itemId: RamazonItemId,
    qty: number
  ) => { ok: boolean; earnedNaira: number; msg: string };
  ownedBusinesses?: OwnedBusinessRecord[];
  rentedCommercial?: RentedCommercialProperty[];
  ownedExportBusinesses?: OwnedExportBusinessRecord[];
  islandDealership?: IslandDealershipState;
  businessWeeklyAds?: BusinessWeeklyAdCampaign[];
  onLaunchBusinessWeeklyAd?: (
    businessId: string,
    businessName: string,
    businessType: BusinessAdTargetType,
    packageId: string,
    payFrom: 'BANK' | 'WALLET'
  ) => { ok: boolean; msg: string };
  businessGenerator?: BusinessGeneratorState;
  onBuyBusinessGenerator?: (
    tankLiters?: RikanoTankCapacityLiters,
    payFrom?: 'WALLET' | 'BANK'
  ) => { ok: boolean; msg: string };
  onToggleBusinessGenerator?: () => { ok: boolean; msg: string };
  onServiceBusinessGenerator?: (payFrom?: 'WALLET' | 'BANK') => { ok: boolean; msg: string };
  onOpenPumpApp?: () => void;
}

type MyBizTab = 'CBC' | 'STORE' | 'OFFICES' | 'HR' | 'ADS' | 'TAX';

export const MyBizAppView: React.FC<MyBizAppViewProps> = ({
  walletNaira,
  bankBalanceNaira,
  laptopBtcBalance,
  dirtyFundsNaira = 0,
  cbcCompanies,
  leasedOffices,
  officeEmployees,
  onRegisterCbcCompany,
  onRequestCompanyBankAccount,
  onBuyWholesaleStoreStock,
  onResellStoreStock,
  onDepositCompanyBank,
  onWithdrawCompanyBank,
  businessTaxRecords = {},
  onFileBusinessTax,
  onLeaseOfficeSpace,
  onAssignCompanyOffice,
  onHireOfficeNpc,
  onManageOfficeNpc,
  onPinMapLandmark,
  dayNumber = 1,
  onEnterOffice2D,
  homeStorageBoxes = [],
  lastRamazonOfficeSaleDay = 0,
  onSellRamazonAtOwnOffice,
  ownedBusinesses = [],
  rentedCommercial = [],
  ownedExportBusinesses = [],
  islandDealership,
  businessWeeklyAds = [],
  onLaunchBusinessWeeklyAd,
  businessGenerator,
  onBuyBusinessGenerator,
  onToggleBusinessGenerator,
  onServiceBusinessGenerator,
  onOpenPumpApp,
}) => {
  const [tab, setTab] = useState<MyBizTab>('CBC');
  const [selectedRikanoTank, setSelectedRikanoTank] = useState<RikanoTankCapacityLiters>(200);
  const [newName, setNewName] = useState('');
  const [newCategory, setNewCategory] = useState<CbcBusinessCategory>('PHONES_GADGETS');
  const [payFrom, setPayFrom] = useState<'BANK' | 'WALLET'>('BANK');
  const [selectedAdBizId, setSelectedAdBizId] = useState<string>('');
  const [selectedCompanyId, setSelectedCompanyId] = useState<string>(cbcCompanies[0]?.id || '');
  const [selectedOfficeId, setSelectedOfficeId] = useState<string>(
    leasedOffices[0]?.officeId || OFFICE_SPACES_FOR_RENT[0].id
  );
  const [officeCorridorFilter, setOfficeCorridorFilter] = useState<'ALL' | 'ISLAND' | 'MAINLAND'>('ALL');
  const [statusMsg, setStatusMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [withdrawInput, setWithdrawInput] = useState<string>('100000');
  const [orderQtyByProduct, setOrderQtyByProduct] = useState<Record<string, number>>({});
  const [taxPayFrom, setTaxPayFrom] = useState<'BANK' | 'COMPANY_BANK'>('BANK');
  const [taxCompanyId, setTaxCompanyId] = useState<string>(cbcCompanies[0]?.id || '');

  const activeCompany = useMemo(
    () => cbcCompanies.find((c) => c.id === selectedCompanyId) || cbcCompanies[0] || null,
    [cbcCompanies, selectedCompanyId]
  );

  const laptopBtcUsd = btcToUsd(laptopBtcBalance);
  const islandOffices = OFFICE_SPACES_FOR_RENT.filter((o) => o.corridor === 'ISLAND');
  const mainlandOffices = OFFICE_SPACES_FOR_RENT.filter((o) => o.corridor === 'MAINLAND');

  const showResult = (res: { ok: boolean; msg: string }) => {
    setStatusMsg({ ok: res.ok, text: res.msg });
  };

  const handleCreateCompany = (e: React.FormEvent) => {
    e.preventDefault();
    const res = onRegisterCbcCompany(newName, newCategory, payFrom);
    showResult(res);
    if (res.ok) {
      setNewName('');
    }
  };

  return (
    <div className="flex flex-col h-full bg-slate-950 text-white">
      {/* Header */}
      <div className="px-3.5 pt-3 pb-2.5 bg-gradient-to-r from-indigo-950 via-slate-900 to-emerald-950 border-b border-white/10">
        <div className="flex items-center justify-between gap-2">
          <div>
            <div className="flex items-center gap-1.5">
              <Briefcase className="w-4 h-4 text-emerald-400" />
              <span className="text-sm font-black tracking-tight text-white">MyBiz Nigeria</span>
            </div>
            <p className="text-[10px] text-slate-300 mt-0.5">
              CBC Registry · Corporate Accounts · Retail & BTC Wash · Office HR
            </p>
          </div>
          <div className="text-right">
            <div className="text-[10px] font-bold text-emerald-300">
              CBC: {cbcCompanies.length}/{MAX_CBC_COMPANIES}
            </div>
            <div className="text-[10px] text-amber-300 font-semibold">
              Offices: {leasedOffices.length}/5
            </div>
          </div>
        </div>

        {/* Sub-nav */}
        <div className="grid grid-cols-6 gap-1 mt-2.5">
          {(
            [
              { id: 'CBC', label: 'CBC', icon: Building2 },
              { id: 'STORE', label: 'Store', icon: Store },
              { id: 'OFFICES', label: 'Offices', icon: MapPin },
              { id: 'HR', label: 'HR', icon: Users },
              { id: 'ADS', label: 'Ads', icon: Megaphone },
              { id: 'TAX', label: 'Tax', icon: Receipt },
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`py-1.5 px-1 rounded-lg text-[10px] font-bold flex items-center justify-center gap-1 transition-all cursor-pointer ${
                  active
                    ? 'bg-emerald-500 text-slate-950 shadow-sm'
                    : 'bg-slate-800/80 text-slate-300 hover:bg-slate-800'
                }`}
              >
                <Icon className="w-3 h-3 shrink-0" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Status Toast */}
      {statusMsg && (
        <div
          className={`mx-3 mt-2 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold border flex items-center justify-between gap-2 ${
            statusMsg.ok
              ? 'bg-emerald-950/70 border-emerald-500/40 text-emerald-200'
              : 'bg-rose-950/70 border-rose-500/40 text-rose-200'
          }`}
        >
          <span>{statusMsg.text}</span>
          <button
            type="button"
            onClick={() => setStatusMsg(null)}
            className="text-[10px] opacity-75 hover:opacity-100"
          >
            ✕
          </button>
        </div>
      )}

      {/* Body */}
      <div className="flex-1 overflow-y-auto p-3 space-y-3">
        {/* TAB 1: CBC COMPANY REGISTRATION */}
        {tab === 'CBC' && (
          <>
            <div className="rounded-xl bg-slate-900 border border-white/10 p-3 space-y-2.5">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-black text-emerald-300 uppercase tracking-wider">
                  Register CBC Business ({cbcCompanies.length}/{MAX_CBC_COMPANIES} Max)
                </h4>
                <span className="text-[10px] font-bold text-slate-300">
                  Fee: ₦{CBC_REGISTRATION_FEE_NAIRA.toLocaleString()}
                </span>
              </div>
              <form onSubmit={handleCreateCompany} className="space-y-2">
                <input
                  type="text"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="Company name (e.g. Eko Gadgets Ltd)"
                  maxLength={36}
                  className="w-full rounded-lg bg-slate-950 border border-slate-700 px-2.5 py-2 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-emerald-400"
                />
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={() => setNewCategory('PHONES_GADGETS')}
                    className={`p-2 rounded-lg border text-left transition ${
                      newCategory === 'PHONES_GADGETS'
                        ? 'bg-emerald-500/15 border-emerald-400 text-white'
                        : 'bg-slate-950 border-slate-800 text-slate-400'
                    }`}
                  >
                    <div className="text-xs font-bold">📱 Phones & Gadgets</div>
                    <div className="text-[10px] opacity-80">Resell phones, laptops, consoles</div>
                  </button>
                  <button
                    type="button"
                    onClick={() => setNewCategory('FURNITURE')}
                    className={`p-2 rounded-lg border text-left transition ${
                      newCategory === 'FURNITURE'
                        ? 'bg-amber-500/15 border-amber-400 text-white'
                        : 'bg-slate-950 border-slate-800 text-slate-400'
                    }`}
                  >
                    <div className="text-xs font-bold">🛋️ Furniture Store</div>
                    <div className="text-[10px] opacity-80">Resell sofas, beds, desks, dining</div>
                  </button>
                </div>

                <div className="flex items-center justify-between gap-2 text-[10px]">
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => setPayFrom('BANK')}
                      className={`px-2 py-1 rounded font-bold ${
                        payFrom === 'BANK'
                          ? 'bg-indigo-500 text-white'
                          : 'bg-slate-800 text-slate-300'
                      }`}
                    >
                      Bank (₦{bankBalanceNaira.toLocaleString()})
                    </button>
                    <button
                      type="button"
                      onClick={() => setPayFrom('WALLET')}
                      className={`px-2 py-1 rounded font-bold ${
                        payFrom === 'WALLET'
                          ? 'bg-emerald-500 text-slate-950'
                          : 'bg-slate-800 text-slate-300'
                      }`}
                    >
                      Cash (₦{walletNaira.toLocaleString()})
                    </button>
                  </div>
                  <button
                    type="submit"
                    disabled={cbcCompanies.length >= MAX_CBC_COMPANIES}
                    className="px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 disabled:bg-slate-700 disabled:text-slate-400 text-slate-950 font-black flex items-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Register CBC
                  </button>
                </div>
              </form>
            </div>

            {/* Rikano 400kVA Business Diesel Generator Card */}
            {(() => {
              const bizGenOwned = Boolean(businessGenerator?.owned);
              const svcStatus = bizGenOwned
                ? computeRikanoServiceStatus(dayNumber, businessGenerator?.lastServiceDay)
                : null;
              const genCap = businessGenerator?.tankCapacityLiters || 200;
              const genFuel = businessGenerator?.fuelLiters || 0;
              const genHealth = Math.round(businessGenerator?.health ?? 100);
              const isRunning = Boolean(bizGenOwned && businessGenerator?.isOn && genFuel > 0.05 && genHealth > 10);
              return (
                <div className="rounded-xl bg-gradient-to-br from-amber-950/50 via-slate-900 to-slate-950 border border-amber-400/35 p-3 space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="text-xs font-black text-amber-300 flex items-center gap-1.5">
                        <Fuel className="w-3.5 h-3.5 shrink-0" />
                        <span>Rikano Lister 400kVA Business Gen</span>
                      </div>
                      <div className="text-[10px] text-slate-300 mt-0.5">
                        Industrial diesel plant (+18% commercial sales revenue · Service every 2 months / 60 days)
                      </div>
                    </div>
                    {bizGenOwned && (
                      <span
                        className={`px-2 py-0.5 rounded text-[9.5px] font-mono font-black shrink-0 ${
                          isRunning
                            ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/40'
                            : 'bg-slate-800 text-slate-300 border border-white/10'
                        }`}
                      >
                        {isRunning ? 'RUNNING +18%' : 'OFF'}
                      </span>
                    )}
                  </div>

                  {bizGenOwned ? (
                    <>
                      <div className="grid grid-cols-3 gap-1.5 text-[10px] font-mono bg-slate-950/75 rounded-lg p-2">
                        <div>
                          <div className="text-slate-400">Diesel Tank</div>
                          <div className="font-bold text-amber-300">
                            {genFuel.toFixed(0)}/{genCap}L
                          </div>
                        </div>
                        <div>
                          <div className="text-slate-400">Engine HP</div>
                          <div className={`font-bold ${genHealth <= 25 ? 'text-rose-400' : 'text-emerald-300'}`}>
                            {genHealth}%
                          </div>
                        </div>
                        <div>
                          <div className="text-slate-400">2-Mo Service</div>
                          <div className={`font-bold ${svcStatus?.isDue ? 'text-rose-400' : 'text-sky-300'}`}>
                            {svcStatus?.isDue ? 'DUE NOW!' : `${svcStatus?.daysUntilService ?? 60}d left`}
                          </div>
                        </div>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {onToggleBusinessGenerator && (
                          <button
                            type="button"
                            onClick={() => showResult(onToggleBusinessGenerator())}
                            className={`flex-1 py-1.5 px-2.5 rounded-lg text-[10.5px] font-black flex items-center justify-center gap-1 cursor-pointer ${
                              businessGenerator?.isOn
                                ? 'bg-rose-500/25 hover:bg-rose-500/35 border border-rose-400/45 text-rose-200'
                                : 'bg-emerald-400 hover:bg-emerald-300 text-slate-950'
                            }`}
                          >
                            <Power className="w-3 h-3" />
                            <span>{businessGenerator?.isOn ? 'Shut Down' : 'Start 400kVA'}</span>
                          </button>
                        )}
                        {onServiceBusinessGenerator && (
                          <button
                            type="button"
                            onClick={() => showResult(onServiceBusinessGenerator(payFrom))}
                            className="py-1.5 px-2.5 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/45 text-amber-200 text-[10.5px] font-black flex items-center gap-1 cursor-pointer"
                          >
                            <Wrench className="w-3 h-3" />
                            <span>Service (₦{(RIKANO_400_SERVICE_COST / 1000).toFixed(0)}k)</span>
                          </button>
                        )}
                        {onOpenPumpApp && (
                          <button
                            type="button"
                            onClick={onOpenPumpApp}
                            className="py-1.5 px-2.5 rounded-lg bg-sky-500/20 hover:bg-sky-500/30 border border-sky-400/45 text-sky-200 text-[10.5px] font-black cursor-pointer"
                          >
                            🛢️ Order Diesel
                          </button>
                        )}
                      </div>
                    </>
                  ) : (
                    onBuyBusinessGenerator && (
                      <div className="space-y-1.5 pt-1">
                        <div className="grid grid-cols-3 gap-1.5">
                          {RIKANO_BUSINESS_400_TANK_OPTIONS.map((opt) => (
                            <button
                              key={opt.capacityLiters}
                              type="button"
                              onClick={() => setSelectedRikanoTank(opt.capacityLiters)}
                              className={`p-1.5 rounded-lg border text-left cursor-pointer ${
                                selectedRikanoTank === opt.capacityLiters
                                  ? 'bg-amber-400/20 border-amber-400 text-white'
                                  : 'bg-slate-950 border-white/10 text-slate-300'
                              }`}
                            >
                              <div className="text-[10.5px] font-black">{opt.capacityLiters}L Tank</div>
                              <div className="text-[9.5px] font-mono text-amber-300">
                                ₦{(opt.priceNaira / 1_000_000).toFixed(2).replace(/\.00$/, '')}M
                              </div>
                            </button>
                          ))}
                        </div>
                        <button
                          type="button"
                          onClick={() => showResult(onBuyBusinessGenerator(selectedRikanoTank, payFrom))}
                          className="w-full py-2 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 text-[11px] font-black cursor-pointer"
                        >
                          Install {RIKANO_BUSINESS_400_SPEC.shortName} ({selectedRikanoTank}L Tank) · ₦
                          {(
                            RIKANO_BUSINESS_400_TANK_OPTIONS.find((t) => t.capacityLiters === selectedRikanoTank)
                              ?.priceNaira || RIKANO_BUSINESS_400_SPEC.basePriceNaira
                          ).toLocaleString()}
                        </button>
                      </div>
                    )
                  )}
                </div>
              );
            })()}

            {/* Registered Companies List */}
            <div className="space-y-2">
              <div className="text-[11px] font-bold text-slate-300 uppercase tracking-wider">
                Your Registered CBC Companies
              </div>
              {cbcCompanies.length === 0 ? (
                <div className="rounded-xl bg-slate-900/60 border border-dashed border-slate-700 p-4 text-center text-xs text-slate-400">
                  No CBC businesses registered yet. Register up to {MAX_CBC_COMPANIES} companies above to request company bank accounts and open retail stores.
                </div>
              ) : (
                cbcCompanies.map((comp) => {
                  const assignedOffice = OFFICE_SPACES_FOR_RENT.find(
                    (o) => o.id === comp.assignedOfficeId
                  );
                  const staffCount = officeEmployees.filter((e) => e.companyId === comp.id).length;
                  return (
                    <div
                      key={comp.id}
                      className="rounded-xl bg-slate-900 border border-white/10 p-3 space-y-2"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="text-xs font-black text-white flex items-center gap-1.5">
                            <span>{comp.category === 'PHONES_GADGETS' ? '📱' : '🛋️'}</span>
                            <span>{comp.name}</span>
                          </div>
                          <div className="text-[10px] text-slate-400">
                            {comp.rcNumber} ·{' '}
                            {comp.category === 'PHONES_GADGETS' ? 'Phones & Gadgets' : 'Furniture'}
                          </div>
                        </div>
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            comp.hasCompanyBankAccount
                              ? 'bg-emerald-500/20 text-emerald-300'
                              : 'bg-amber-500/20 text-amber-300'
                          }`}
                        >
                          {comp.hasCompanyBankAccount ? 'Bank Active' : 'No Corp Bank'}
                        </span>
                      </div>

                      <div className="grid grid-cols-3 gap-1.5 text-[10px] bg-slate-950/70 rounded-lg p-2">
                        <div>
                          <div className="text-slate-400">Corp Balance</div>
                          <div className="font-black text-emerald-300">
                            ₦{(comp.companyBankBalanceNaira ?? 0).toLocaleString()}
                          </div>
                        </div>
                        <div>
                          <div className="text-slate-400">Washed BTC</div>
                          <div className="font-bold text-amber-300">
                            ${(comp.totalWashedBtcUsd ?? 0).toLocaleString()}
                          </div>
                        </div>
                        <div>
                          <div className="text-slate-400">Office / HR</div>
                          <div className="font-bold text-sky-300 truncate">
                            {assignedOffice ? `${assignedOffice.shortName} (${staffCount})` : 'Unassigned'}
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5">
                        {!comp.hasCompanyBankAccount ? (
                          <button
                            type="button"
                            onClick={() => showResult(onRequestCompanyBankAccount(comp.id, payFrom))}
                            className="flex-1 py-1.5 px-2.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-[11px] font-black flex items-center justify-center gap-1"
                          >
                            <Landmark className="w-3.5 h-3.5" />
                            Request Company Account (₦{COMPANY_BANK_ACCOUNT_FEE_NAIRA.toLocaleString()})
                          </button>
                        ) : (
                          <>
                            <div className="text-[10px] text-slate-300 font-mono">
                              Acct: {comp.companyBankAccountNumber}
                            </div>
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedCompanyId(comp.id);
                                setTab('STORE');
                              }}
                              className="ml-auto px-2.5 py-1 rounded-lg bg-emerald-500 text-slate-950 text-[10px] font-black"
                            >
                              Manage Store ➔
                            </button>
                          </>
                        )}
                      </div>

                      {leasedOffices.length > 0 && (
                        <div className="flex items-center gap-2 pt-1 border-t border-white/5">
                          <span className="text-[10px] text-slate-400">Office Branch:</span>
                          <select
                            value={comp.assignedOfficeId || ''}
                            onChange={(e) =>
                              showResult(
                                onAssignCompanyOffice(comp.id, e.target.value || null)
                              )
                            }
                            className="flex-1 bg-slate-950 border border-slate-700 rounded px-2 py-1 text-[10px] text-white"
                          >
                            <option value="">No Office Linked</option>
                            {leasedOffices.map((o) => (
                              <option key={o.officeId} value={o.officeId}>
                                {o.name} ({o.corridor})
                              </option>
                            ))}
                          </select>
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </>
        )}

        {/* TAB 2: STORE WHOLESALE, RESALE & BTC WASHING */}
        {tab === 'STORE' && (
          <>
            {cbcCompanies.length === 0 ? (
              <div className="rounded-xl bg-slate-900 border border-white/10 p-4 text-center space-y-2">
                <p className="text-xs text-slate-300">Register a CBC company first to open a store.</p>
                <button
                  type="button"
                  onClick={() => setTab('CBC')}
                  className="px-3 py-1.5 rounded-lg bg-emerald-500 text-slate-950 text-xs font-black"
                >
                  Go to CBC Registry
                </button>
              </div>
            ) : (
              <>
                {/* Company Selector */}
                <div className="flex items-center gap-2">
                  <select
                    value={activeCompany?.id || ''}
                    onChange={(e) => setSelectedCompanyId(e.target.value)}
                    className="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-2 text-xs font-bold text-white"
                  >
                    {cbcCompanies.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name} ({c.category === 'PHONES_GADGETS' ? 'Phones/Gadgets' : 'Furniture'})
                      </option>
                    ))}
                  </select>
                </div>

                {activeCompany && !activeCompany.hasCompanyBankAccount ? (
                  <div className="rounded-xl bg-amber-950/40 border border-amber-500/30 p-3 space-y-2">
                    <div className="text-xs font-bold text-amber-300">
                      Company Bank Account Required
                    </div>
                    <p className="text-[11px] text-slate-300">
                      Before stocking or washing stolen Laptop BTC through {activeCompany.name}, request its official corporate bank account.
                    </p>
                    <button
                      type="button"
                      onClick={() =>
                        showResult(onRequestCompanyBankAccount(activeCompany.id, payFrom))
                      }
                      className="w-full py-2 rounded-lg bg-amber-500 text-slate-950 text-xs font-black"
                    >
                      Request Company Account (₦{COMPANY_BANK_ACCOUNT_FEE_NAIRA.toLocaleString()})
                    </button>
                  </div>
                ) : (
                  activeCompany && (
                    <>
                      {/* Corporate Account Inject / Withdraw & BTC Wash Balance Card */}
                      <div className="rounded-xl bg-gradient-to-br from-slate-900 to-indigo-950/80 border border-indigo-400/20 p-3 space-y-2">
                        <div className="flex items-center justify-between">
                          <div>
                            <div className="text-[10px] text-slate-400">
                              {activeCompany.companyBankAccountNumber} · Company Account (Orders Debit Only Here)
                            </div>
                            <div className="text-base font-black text-emerald-300">
                              ₦{(activeCompany.companyBankBalanceNaira ?? 0).toLocaleString()}
                            </div>
                          </div>
                          <div className="text-right space-y-0.5">
                            <div className="text-[10px] text-amber-300 flex items-center justify-end gap-1 font-bold">
                              <Bitcoin className="w-3 h-3" /> Stolen BTC &amp; Dirty Vault
                            </div>
                            <div className="text-xs font-black text-white">
                              ${laptopBtcUsd.toFixed(0)} ({laptopBtcBalance.toFixed(4)} BTC)
                            </div>
                            <div className="text-[10px] font-mono font-bold text-amber-200">
                              Dirty Vault: ₦{dirtyFundsNaira.toLocaleString()}
                            </div>
                          </div>
                        </div>

                        <div className="space-y-1.5 pt-1.5 border-t border-white/10">
                          <div className="flex items-center gap-1.5">
                            <input
                              type="number"
                              min={1000}
                              step={10000}
                              value={withdrawInput}
                              onChange={(e) => setWithdrawInput(e.target.value)}
                              className="w-28 bg-slate-950 border border-slate-700 rounded px-2 py-1 text-xs text-white"
                            />
                            <button
                              type="button"
                              onClick={() =>
                                showResult(
                                  onDepositCompanyBank
                                    ? onDepositCompanyBank(
                                        activeCompany.id,
                                        Number(withdrawInput) || 0,
                                        'BANK'
                                      )
                                    : { ok: false, msg: 'Company deposit unavailable.' }
                                )
                              }
                              className="flex-1 py-1.5 px-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-[10px] font-black flex items-center justify-center gap-1"
                            >
                              <ArrowUpRight className="w-3 h-3" />
                              Inject (Bank)
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                showResult(
                                  onDepositCompanyBank
                                    ? onDepositCompanyBank(
                                        activeCompany.id,
                                        Number(withdrawInput) || 0,
                                        'WALLET'
                                      )
                                    : { ok: false, msg: 'Company deposit unavailable.' }
                                )
                              }
                              className="py-1.5 px-2 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 text-[10px] font-black"
                            >
                              +Cash
                            </button>
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              showResult(
                                onWithdrawCompanyBank(
                                  activeCompany.id,
                                  Number(withdrawInput) || 0
                                )
                              )
                            }
                            className="w-full py-1.5 px-2 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 text-[11px] font-black flex items-center justify-center gap-1"
                          >
                            <ArrowDownLeft className="w-3.5 h-3.5" />
                            Withdraw to Personal 9jaBank
                          </button>
                        </div>
                      </div>

                      {/* Office, NPC & Automated Monthly Wash Banner + 100-Item Storage Cap */}
                      {(() => {
                        const hasOffice = Boolean(
                          activeCompany.assignedOfficeId &&
                            leasedOffices.some((o) => o.officeId === activeCompany.assignedOfficeId)
                        );
                        const staffCount = officeEmployees.filter((e) => e.companyId === activeCompany.id).length;
                        const totalStockUnits = Object.values(activeCompany.storeInventory || {}).reduce(
                          (s, n) => s + (n || 0),
                          0
                        );
                        const remainingStoreCapacity = Math.max(0, CBC_STORE_MAX_CAPACITY - totalStockUnits);
                        const curMonth = getRamazonMonthKey(dayNumber);
                        const washesUsed =
                          activeCompany.washMonthKey === curMonth
                            ? activeCompany.monthlyWashCount ?? 0
                            : 0;
                        const canOperateSales = hasOffice && staffCount > 0;
                        const monthlyCleanCap = staffCount * NPC_MONTHLY_CLEAN_SALES_PER_EMPLOYEE;
                        const monthlyWashCap = staffCount * NPC_MONTHLY_DIRTY_WASH_PER_EMPLOYEE;
                        return (
                          <div className="space-y-2">
                            <div
                              className={`rounded-xl border p-2.5 text-[10.5px] space-y-1.5 ${
                                canOperateSales
                                  ? 'bg-emerald-950/35 border-emerald-500/35 text-emerald-200'
                                  : 'bg-amber-950/45 border-amber-500/45 text-amber-200'
                              }`}
                            >
                              <div className="flex items-center justify-between font-bold gap-2">
                                <span>
                                  {canOperateSales
                                    ? `✓ ${staffCount} NPC Staff Auto-Operating Monthly`
                                    : '⚠️ Assign Office & Hire NPC Staff for Monthly Auto-Sales'}
                                </span>
                                <span className="text-sky-300 font-mono shrink-0">
                                  Store Cap: {totalStockUnits}/{CBC_STORE_MAX_CAPACITY}
                                </span>
                              </div>
                              <div className="w-full h-1.5 rounded-full bg-slate-900 overflow-hidden">
                                <div
                                  className={`h-full transition-all ${
                                    totalStockUnits >= CBC_STORE_MAX_CAPACITY ? 'bg-rose-400' : 'bg-sky-400'
                                  }`}
                                  style={{
                                    width: `${Math.min(100, Math.round((totalStockUnits / CBC_STORE_MAX_CAPACITY) * 100))}%`,
                                  }}
                                />
                              </div>
                              <div className="text-[10px] opacity-90 leading-relaxed">
                                Clean-capital stock is the ONLY way to wash your Dirty Vault &amp; Stolen BTC. NPCs settle up to <strong>{NPC_MONTHLY_CLEAN_SALES_PER_EMPLOYEE} clean</strong> &amp; wash up to <strong>{NPC_MONTHLY_DIRTY_WASH_PER_EMPLOYEE} dirty</strong> items/mo per staff ({monthlyCleanCap} clean + {monthlyWashCap} dirty/mo with {staffCount} staff · Washed so far: {washesUsed}).
                              </div>
                              {!canOperateSales && (
                                <div className="flex gap-1.5 pt-1">
                                  {!hasOffice && (
                                    <button
                                      type="button"
                                      onClick={() => setTab(leasedOffices.length === 0 ? 'OFFICES' : 'CBC')}
                                      className="px-2 py-1 rounded bg-amber-400 text-slate-950 font-black text-[10px]"
                                    >
                                      {leasedOffices.length === 0 ? 'Rent Office' : 'Link Office in CBC'}
                                    </button>
                                  )}
                                  {staffCount === 0 && (
                                    <button
                                      type="button"
                                      onClick={() => setTab('HR')}
                                      className="px-2 py-1 rounded bg-indigo-500 text-white font-black text-[10px]"
                                    >
                                      Hire NPC Staff
                                    </button>
                                  )}
                                </div>
                              )}
                            </div>

                            {/* Wholesale Order Catalog (Min 20 - Max 100, Company Bank Only, 100-item Store Cap) */}
                            <div className="space-y-2">
                              <div className="flex items-center justify-between">
                                <div className="text-[11px] font-bold text-slate-300 uppercase tracking-wider">
                                  {activeCompany.category === 'PHONES_GADGETS'
                                    ? '📱 Order Phones / Gadgets to Store'
                                    : '🛋️ Order Furniture to Store'}
                                </div>
                                <span className="text-[10px] text-slate-400 font-mono">
                                  Free Space: {remainingStoreCapacity}/{CBC_STORE_MAX_CAPACITY}
                                </span>
                              </div>
                              {CBC_STORE_CATALOG.filter(
                                (item) => item.category === activeCompany.category
                              ).map((item) => {
                                const stockQty = activeCompany.storeInventory?.[item.id] ?? 0;
                                const rawQty = orderQtyByProduct[item.id] ?? CBC_ORDER_MIN_QTY;
                                const orderQty = Math.max(
                                  CBC_ORDER_MIN_QTY,
                                  Math.min(CBC_ORDER_MAX_QTY, Math.round(rawQty))
                                );
                                const orderCost = item.wholesaleNaira * orderQty;
                                const corpBal = activeCompany.companyBankBalanceNaira ?? 0;
                                const fitsStore = orderQty <= remainingStoreCapacity;
                                const canOrder =
                                  remainingStoreCapacity >= CBC_ORDER_MIN_QTY &&
                                  fitsStore &&
                                  corpBal >= orderCost;
                                return (
                                  <div
                                    key={item.id}
                                    className="rounded-xl bg-slate-900 border border-white/10 p-2.5 space-y-2"
                                  >
                                    <div className="flex items-start justify-between gap-2">
                                      <div>
                                        <div className="text-xs font-black text-white">
                                          {item.icon} {item.name}
                                        </div>
                                        <div className="text-[10px] text-slate-400">{item.description}</div>
                                      </div>
                                      <span className="px-2 py-0.5 rounded bg-slate-800 text-[10px] font-bold text-sky-300 shrink-0">
                                        In Store: {stockQty}
                                      </span>
                                    </div>

                                    <div className="flex items-center justify-between text-[10px] text-slate-300">
                                      <span>Unit Cost: ₦{item.wholesaleNaira.toLocaleString()}</span>
                                      <span className="text-emerald-300 font-bold">
                                        Retail: ₦{item.retailNaira.toLocaleString()}
                                      </span>
                                      <span className="text-amber-300">
                                        Wash Cap: ${item.washCapacityUsd}
                                      </span>
                                    </div>

                                    <div className="flex items-center gap-1.5">
                                      <div className="flex items-center gap-1">
                                        {[20, 50, 100].map((preset) => (
                                          <button
                                            key={preset}
                                            type="button"
                                            onClick={() =>
                                              setOrderQtyByProduct((prev) => ({
                                                ...prev,
                                                [item.id]: preset,
                                              }))
                                            }
                                            className={`px-1.5 py-1 rounded text-[10px] font-mono font-bold ${
                                              orderQty === preset
                                                ? 'bg-emerald-500 text-slate-950'
                                                : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                                            }`}
                                          >
                                            {preset}
                                          </button>
                                        ))}
                                      </div>
                                      <input
                                        type="number"
                                        min={CBC_ORDER_MIN_QTY}
                                        max={CBC_ORDER_MAX_QTY}
                                        value={orderQty}
                                        onChange={(e) =>
                                          setOrderQtyByProduct((prev) => ({
                                            ...prev,
                                            [item.id]: Number(e.target.value) || CBC_ORDER_MIN_QTY,
                                          }))
                                        }
                                        className="w-14 bg-slate-950 border border-slate-700 rounded px-1.5 py-1 text-[11px] font-mono text-white text-center"
                                      />
                                      <button
                                        type="button"
                                        disabled={!canOrder}
                                        onClick={() =>
                                          showResult(
                                            onBuyWholesaleStoreStock(
                                              activeCompany.id,
                                              item.id,
                                              orderQty,
                                              'COMPANY_BANK'
                                            )
                                          )
                                        }
                                        className="flex-1 py-1.5 px-2 rounded bg-emerald-500 hover:bg-emerald-400 disabled:bg-slate-800 disabled:text-slate-500 text-[10px] font-black text-slate-950"
                                      >
                                        {remainingStoreCapacity < CBC_ORDER_MIN_QTY
                                          ? `Store Full (${totalStockUnits}/${CBC_STORE_MAX_CAPACITY})`
                                          : !fitsStore
                                            ? `Only ${remainingStoreCapacity} space left`
                                            : corpBal < orderCost
                                              ? `Need ₦${orderCost.toLocaleString()} Corp Bank`
                                              : `Order ${orderQty} (₦${orderCost.toLocaleString()})`}
                                      </button>
                                    </div>
                                    {stockQty > 0 && onResellStoreStock && (
                                      <div className="flex items-center gap-1.5 pt-1 border-t border-white/10">
                                        <button
                                          type="button"
                                          disabled={!canOperateSales}
                                          onClick={() =>
                                            showResult(onResellStoreStock(activeCompany.id, item.id, 1, false))
                                          }
                                          className="flex-1 py-1 px-2 rounded bg-sky-500/20 hover:bg-sky-500/30 disabled:opacity-40 border border-sky-400/40 text-sky-200 text-[10px] font-bold cursor-pointer"
                                        >
                                          Sell Clean 1× (+₦{item.retailNaira.toLocaleString()})
                                        </button>
                                        <button
                                          type="button"
                                          disabled={
                                            !canOperateSales ||
                                            (dirtyFundsNaira <= 0 && laptopBtcBalance <= 0)
                                          }
                                          onClick={() =>
                                            showResult(onResellStoreStock(activeCompany.id, item.id, 1, true))
                                          }
                                          className="flex-1 py-1 px-2 rounded bg-amber-500/20 hover:bg-amber-500/30 disabled:opacity-40 border border-amber-400/40 text-amber-200 text-[10px] font-bold cursor-pointer"
                                        >
                                          Wash &amp; Sell 1× (${item.washCapacityUsd})
                                        </button>
                                      </div>
                                    )}
                                  </div>
                                );
                              })}
                            </div>

                            {/* Own Office Storefront: Sell Stored Ramazon Stock (+32% Retail, 1 sale every 2 days) */}
                            {(() => {
                              const storedRamazonRows = homeStorageBoxes.flatMap((box) =>
                                box.items
                                  .map((entry) => {
                                    const itemId = extractRamazonItemId(entry.id);
                                    const spec = itemId ? RAMAZON_CATALOG.find((r) => r.id === itemId) : undefined;
                                    if (!itemId || !spec || entry.quantity <= 0) return null;
                                    return { boxId: box.id, boxLabel: box.label, itemId, spec, qty: entry.quantity };
                                  })
                                  .filter((r): r is NonNullable<typeof r> => Boolean(r))
                              );
                              const cooldownLeft =
                                lastRamazonOfficeSaleDay > 0
                                  ? Math.max(0, RAMAZON_OFFICE_SALE_COOLDOWN_DAYS - (dayNumber - lastRamazonOfficeSaleDay))
                                  : 0;
                              return (
                                <div className="rounded-xl bg-gradient-to-br from-cyan-950/50 to-slate-900 border border-cyan-500/35 p-3 space-y-2">
                                  <div className="flex items-center justify-between gap-2">
                                    <div>
                                      <div className="text-[11px] font-black text-cyan-300 uppercase">
                                        📦 Own Office Store · Ramazon Stock (+32%)
                                      </div>
                                      <div className="text-[10px] text-slate-300">
                                        Sell Ramazon cargo stored in your Home Storage Boxes for higher retail profit. Max 1 sale every 2 days.
                                      </div>
                                    </div>
                                    <span
                                      className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold shrink-0 ${
                                        cooldownLeft > 0
                                          ? 'bg-amber-500/20 text-amber-300'
                                          : 'bg-emerald-500/20 text-emerald-300'
                                      }`}
                                    >
                                      {cooldownLeft > 0 ? `Wait ${cooldownLeft}d` : 'Ready'}
                                    </span>
                                  </div>
                                  {storedRamazonRows.length === 0 ? (
                                    <div className="text-[10px] text-slate-400">
                                      No Ramazon items in Home Storage Boxes yet. Clear orders at Apapa Port and move them into a Home Storage Box first.
                                    </div>
                                  ) : (
                                    <div className="space-y-1.5">
                                      {storedRamazonRows.map((row) => {
                                        const officeUnitNgn = getRamazonOfficeResellNaira(row.itemId);
                                        return (
                                          <div
                                            key={`${row.boxId}-${row.itemId}`}
                                            className="p-2 rounded-lg bg-slate-950 border border-white/10 flex items-center justify-between gap-2"
                                          >
                                            <div className="min-w-0">
                                              <div className="text-xs font-bold text-white truncate">
                                                {row.spec.icon} {row.spec.name} ×{row.qty}
                                              </div>
                                              <div className="text-[10px] text-cyan-300 font-mono">
                                                ₦{officeUnitNgn.toLocaleString()}/u · {row.boxLabel}
                                              </div>
                                            </div>
                                            <div className="flex items-center gap-1 shrink-0">
                                              <button
                                                type="button"
                                                disabled={!onSellRamazonAtOwnOffice || !canOperateSales || cooldownLeft > 0}
                                                onClick={() => {
                                                  if (!onSellRamazonAtOwnOffice) return;
                                                  const res = onSellRamazonAtOwnOffice(
                                                    activeCompany.id,
                                                    row.boxId,
                                                    row.itemId,
                                                    1
                                                  );
                                                  showResult(res);
                                                }}
                                                className="px-2 py-1 rounded bg-cyan-500 hover:bg-cyan-400 disabled:bg-slate-800 disabled:text-slate-500 text-slate-950 font-black text-[10px] cursor-pointer"
                                              >
                                                Sell ×1
                                              </button>
                                              {row.qty > 1 && (
                                                <button
                                                  type="button"
                                                  disabled={!onSellRamazonAtOwnOffice || !canOperateSales || cooldownLeft > 0}
                                                  onClick={() => {
                                                    if (!onSellRamazonAtOwnOffice) return;
                                                    const res = onSellRamazonAtOwnOffice(
                                                      activeCompany.id,
                                                      row.boxId,
                                                      row.itemId,
                                                      row.qty
                                                    );
                                                    showResult(res);
                                                  }}
                                                  className="px-2 py-1 rounded bg-emerald-500 hover:bg-emerald-400 disabled:bg-slate-800 disabled:text-slate-500 text-slate-950 font-black text-[10px] cursor-pointer"
                                                >
                                                  All ({row.qty})
                                                </button>
                                              )}
                                            </div>
                                          </div>
                                        );
                                      })}
                                    </div>
                                  )}
                                </div>
                              );
                            })()}
                          </div>
                        );
                      })()}
                    </>
                  )
                )}
              </>
            )}
          </>
        )}

        {/* TAB 3: 5 OFFICE SPACES FOR RENT (3 ISLAND + 2 MAINLAND) */}
        {tab === 'OFFICES' && (
          <>
            <div className="flex items-center justify-between gap-2">
              <div className="text-[11px] font-bold text-slate-300">
                3 Island · 2 Mainland Spaces
              </div>
              <div className="flex gap-1">
                {(['ALL', 'ISLAND', 'MAINLAND'] as const).map((f) => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => setOfficeCorridorFilter(f)}
                    className={`px-2 py-1 rounded text-[10px] font-bold ${
                      officeCorridorFilter === f
                        ? 'bg-emerald-500 text-slate-950'
                        : 'bg-slate-800 text-slate-300'
                    }`}
                  >
                    {f === 'ALL' ? 'All (5)' : f === 'ISLAND' ? `Island (${islandOffices.length})` : `Mainland (${mainlandOffices.length})`}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              {OFFICE_SPACES_FOR_RENT.filter(
                (o) => officeCorridorFilter === 'ALL' || o.corridor === officeCorridorFilter
              ).map((office) => {
                const leased = leasedOffices.find((l) => l.officeId === office.id);
                const staffHere = officeEmployees.filter((e) => e.officeId === office.id);
                return (
                  <div
                    key={office.id}
                    className="rounded-xl bg-slate-900 border border-white/10 p-3 space-y-2"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="text-xs font-black text-white flex items-center gap-1.5">
                          <span>{office.corridor === 'ISLAND' ? '🏝️' : '🏙️'}</span>
                          <span>{office.name}</span>
                        </div>
                        <div className="text-[10px] text-slate-400">{office.district}</div>
                      </div>
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          leased
                            ? 'bg-emerald-500/20 text-emerald-300'
                            : 'bg-slate-800 text-amber-300'
                        }`}
                      >
                        {leased ? 'Leased' : `₦${office.monthlyRentNaira.toLocaleString()}/mo`}
                      </span>
                    </div>

                    <p className="text-[10px] text-slate-300">{office.description}</p>

                    <div className="flex items-center justify-between text-[10px] text-slate-400">
                      <span>
                        Desks: {staffHere.length}/{office.deskCapacity} occupied
                      </span>
                      <div className="flex items-center gap-1.5">
                        {onPinMapLandmark && (
                          <button
                            type="button"
                            onClick={() => onPinMapLandmark(office.id)}
                            className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-sky-300 font-bold flex items-center gap-1"
                          >
                            <MapPin className="w-3 h-3" />
                            GPS Pin
                          </button>
                        )}
                        {!leased ? (
                          <button
                            type="button"
                            onClick={() => showResult(onLeaseOfficeSpace(office.id, payFrom))}
                            className="px-2.5 py-1 rounded bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black"
                          >
                            Rent Office
                          </button>
                        ) : (
                          <>
                            {onEnterOffice2D && (
                              <button
                                type="button"
                                onClick={() => onEnterOffice2D(office.id)}
                                className="px-2.5 py-1 rounded bg-amber-400 hover:bg-amber-300 text-slate-950 font-black"
                              >
                                🚶 Walk Inside
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedOfficeId(office.id);
                                setTab('HR');
                              }}
                              className="px-2.5 py-1 rounded bg-indigo-500 text-white font-black flex items-center gap-1"
                            >
                              <CheckCircle2 className="w-3 h-3" />
                              Hire Staff ➔
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}

        {/* TAB 4: NPC HR MANAGEMENT */}
        {tab === 'HR' && (
          <>
            {leasedOffices.length === 0 ? (
              <div className="rounded-xl bg-slate-900 border border-white/10 p-4 text-center space-y-2">
                <p className="text-xs text-slate-300">
                  Lease at least one Island or Mainland office before hiring NPC staff.
                </p>
                <button
                  type="button"
                  onClick={() => setTab('OFFICES')}
                  className="px-3 py-1.5 rounded-lg bg-emerald-500 text-slate-950 text-xs font-black"
                >
                  Browse 5 Office Spaces
                </button>
              </div>
            ) : (
              <>
                <div className="rounded-xl bg-slate-900 border border-white/10 p-2.5 space-y-2">
                  <div className="text-[10px] font-bold text-slate-400 uppercase">
                    Target Office & Company Assignment
                  </div>
                  <div className="grid grid-cols-2 gap-1.5">
                    <select
                      value={selectedOfficeId}
                      onChange={(e) => setSelectedOfficeId(e.target.value)}
                      className="bg-slate-950 border border-slate-700 rounded px-2 py-1.5 text-[11px] text-white"
                    >
                      {leasedOffices.map((o) => {
                        const used = officeEmployees.filter((e) => e.officeId === o.officeId).length;
                        return (
                          <option key={o.officeId} value={o.officeId}>
                            {o.name} ({used}/{o.deskCapacity})
                          </option>
                        );
                      })}
                    </select>
                    <select
                      value={activeCompany?.id || ''}
                      onChange={(e) => setSelectedCompanyId(e.target.value)}
                      className="bg-slate-950 border border-slate-700 rounded px-2 py-1.5 text-[11px] text-white"
                    >
                      <option value="">No Company Linked</option>
                      {cbcCompanies.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Hired Staff Roster */}
                <div className="space-y-2">
                  <div className="text-[11px] font-bold text-emerald-300 uppercase tracking-wider">
                    Active Office Employees ({officeEmployees.length})
                  </div>
                  {officeEmployees.length === 0 ? (
                    <div className="text-xs text-slate-400 bg-slate-900/50 rounded-lg p-3">
                      No staff hired yet. Hire NPC specialists below so your business can execute sales &amp; wash stolen BTC (profit only after sale).
                    </div>
                  ) : (
                    officeEmployees.map((emp) => {
                      const office = OFFICE_SPACES_FOR_RENT.find((o) => o.id === emp.officeId);
                      const comp = cbcCompanies.find((c) => c.id === emp.companyId);
                      return (
                        <div
                          key={emp.id}
                          className="rounded-xl bg-slate-900 border border-emerald-500/20 p-2.5 flex items-center justify-between gap-2"
                        >
                          <div className="min-w-0">
                            <div className="text-xs font-black text-white truncate">
                              {emp.avatar} {emp.name} · {emp.role}
                            </div>
                            <div className="text-[10px] text-slate-400 truncate">
                              📍 {office?.shortName || emp.officeId} · 🏢 {comp?.name || 'Unassigned'}
                            </div>
                            <div className="text-[10px] text-emerald-300">
                              +₦{emp.dailyRevenueBoostNaira.toLocaleString()}/day · Salary ₦
                              {emp.dailySalaryNaira.toLocaleString()}/day · +${emp.dailyWashBonusUsd} wash cap
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => showResult(onManageOfficeNpc(emp.id, 'FIRE'))}
                            className="p-1.5 rounded-lg bg-rose-950 hover:bg-rose-900 text-rose-300 shrink-0"
                            title="Dismiss Employee"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      );
                    })
                  )}
                </div>

                {/* Hireable Lagos Talent */}
                <div className="space-y-2">
                  <div className="text-[11px] font-bold text-slate-300 uppercase tracking-wider">
                    Recruit Lagos Professionals (Verified Talent)
                  </div>
                  {ALL_WORKER_CANDIDATES.map((cand) => {
                    const alreadyHired = officeEmployees.some((e) => e.candidateId === cand.id);
                    return (
                      <div
                        key={cand.id}
                        className="rounded-xl bg-slate-900 border border-white/10 p-2.5 space-y-1.5"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className="text-xs font-black text-white">
                              {cand.avatar} {cand.name}
                            </div>
                            <div className="text-[10px] text-sky-300 font-semibold">{cand.role}</div>
                          </div>
                          <button
                            type="button"
                            disabled={alreadyHired}
                            onClick={() =>
                              showResult(
                                onHireOfficeNpc(
                                  cand.id,
                                  selectedOfficeId || leasedOffices[0].officeId,
                                  activeCompany?.id || null
                                )
                              )
                            }
                            className="px-2.5 py-1 rounded-lg bg-emerald-500 hover:bg-emerald-400 disabled:bg-slate-800 disabled:text-slate-500 text-slate-950 text-[10px] font-black"
                          >
                            {alreadyHired ? 'Hired' : 'Hire NPC'}
                          </button>
                        </div>
                        <p className="text-[10px] text-slate-400">{cand.bio}</p>
                        <div className="text-[10px] text-slate-300 flex items-center justify-between">
                          <span>Pay: ₦{cand.dailySalaryNaira.toLocaleString()}/day</span>
                          <span className="text-emerald-300 font-bold">
                            Sale Skill: +₦{cand.dailyRevenueBoostNaira.toLocaleString()}/sale
                          </span>
                          <span className="text-amber-300">+${cand.dailyWashBonusUsd} wash</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </>
            )}
          </>
        )}

        {/* TAB 5: WEEKLY BUSINESS ADS (RADIO & INFLUENCERS) */}
        {tab === 'ADS' && (() => {
          const allOwnedBusinesses: Array<{
            id: string;
            name: string;
            type: BusinessAdTargetType;
            badge: string;
          }> = [
            ...(islandDealership && islandDealership.ownership !== 'NONE'
              ? [
                  {
                    id: 'island_dealership',
                    name: islandDealership.name,
                    type: 'ISLAND_DEALERSHIP' as const,
                    badge: 'Island Auto Dealer',
                  },
                ]
              : []),
            ...cbcCompanies.map((c) => ({
              id: c.id,
              name: c.name,
              type: 'CBC_STORE' as const,
              badge: 'CBC Store',
            })),
            ...ownedBusinesses.map((b) => ({
              id: b.id,
              name: b.name,
              type: 'AGENCY_BIZ' as const,
              badge: 'Agency Business',
            })),
            ...rentedCommercial.map((r) => ({
              id: r.id,
              name: r.name,
              type: 'COMMERCIAL_RENTAL' as const,
              badge: 'Commercial Space',
            })),
            ...ownedExportBusinesses.map((ex) => ({
              id: ex.businessId,
              name: ex.name,
              type: 'EXPORT_BIZ' as const,
              badge: 'NAHCO Export',
            })),
          ];

          const targetBiz =
            allOwnedBusinesses.find((b) => b.id === selectedAdBizId) || allOwnedBusinesses[0] || null;
          const activeCampaigns = businessWeeklyAds.filter((a) => dayNumber < a.expiresDay);
          const availFunds = payFrom === 'BANK' ? bankBalanceNaira : walletNaira;

          return (
            <div className="space-y-3">
              <div className="rounded-xl bg-gradient-to-r from-amber-950/60 to-fuchsia-950/60 border border-amber-400/35 p-3 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="text-xs font-black text-amber-300 flex items-center gap-1.5">
                    <Megaphone className="w-4 h-4" />
                    <span>Weekly Business Promotions (7-Day Runs)</span>
                  </div>
                  <div className="flex items-center gap-1 text-[10px]">
                    <button
                      type="button"
                      onClick={() => setPayFrom('BANK')}
                      className={`px-2 py-0.5 rounded font-bold cursor-pointer ${
                        payFrom === 'BANK' ? 'bg-indigo-500 text-white' : 'bg-slate-800 text-slate-300'
                      }`}
                    >
                      Bank
                    </button>
                    <button
                      type="button"
                      onClick={() => setPayFrom('WALLET')}
                      className={`px-2 py-0.5 rounded font-bold cursor-pointer ${
                        payFrom === 'WALLET' ? 'bg-emerald-500 text-slate-950' : 'bg-slate-800 text-slate-300'
                      }`}
                    >
                      Cash
                    </button>
                  </div>
                </div>
                <p className="text-[10.5px] text-slate-300 leading-relaxed">
                  Book weekly <strong className="text-sky-300">Radio jingles</strong> or <strong className="text-fuchsia-300">Influencer shoutouts</strong> per business to boost daily sales, payouts, and Island Dealership VIP orders.
                </p>
              </div>

              {activeCampaigns.length > 0 && (
                <div className="space-y-1.5">
                  <div className="text-[10px] font-bold text-emerald-300 uppercase tracking-wider">
                    Live Weekly Campaigns ({activeCampaigns.length})
                  </div>
                  {activeCampaigns.map((camp) => {
                    const daysLeft = Math.max(0, camp.expiresDay - dayNumber);
                    return (
                      <div
                        key={camp.id}
                        className="rounded-xl bg-emerald-950/35 border border-emerald-500/40 p-2.5 flex items-center justify-between gap-2"
                      >
                        <div className="min-w-0">
                          <div className="text-xs font-black text-white truncate">
                            {camp.channel === 'RADIO' ? '📻' : '🤳'} {camp.businessName} · {camp.packageName}
                          </div>
                          <div className="text-[10px] text-emerald-300 font-mono">
                            +{camp.salesBoostPercent}% Sales Lift · +₦{camp.dailyRevenueBonusNaira.toLocaleString()}/day
                          </div>
                        </div>
                        <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-200 text-[10px] font-mono font-bold shrink-0">
                          {daysLeft}d left
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}

              {allOwnedBusinesses.length === 0 ? (
                <div className="rounded-xl bg-slate-900 border border-white/10 p-4 text-center text-xs text-slate-400">
                  Own or lease a CBC Company, Agency Business, Commercial Shop, Export Brand, or Island Car Dealership first to launch weekly ads!
                </div>
              ) : (
                <>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase">
                      Select Business to Promote
                    </label>
                    <select
                      value={targetBiz?.id || ''}
                      onChange={(e) => setSelectedAdBizId(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-2 text-xs font-bold text-white"
                    >
                      {allOwnedBusinesses.map((b) => (
                        <option key={b.id} value={b.id}>
                          {b.name} ({b.badge})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-2">
                    {WEEKLY_BUSINESS_AD_PACKAGES.map((pkg) => {
                      const alreadyActive = Boolean(
                        targetBiz &&
                          activeCampaigns.some(
                            (a) => a.businessId === targetBiz.id && a.channel === pkg.channel
                          )
                      );
                      const canAfford = availFunds >= pkg.weeklyCostNaira;
                      return (
                        <div
                          key={pkg.id}
                          className="rounded-xl bg-slate-900 border border-white/10 p-3 space-y-2"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <div className="flex items-center gap-1.5 flex-wrap">
                                {pkg.channel === 'RADIO' ? (
                                  <Radio className="w-3.5 h-3.5 text-sky-300 shrink-0" />
                                ) : (
                                  <Sparkles className="w-3.5 h-3.5 text-fuchsia-300 shrink-0" />
                                )}
                                <span className="text-xs font-black text-white">{pkg.name}</span>
                                <span
                                  className={`px-1.5 py-0.5 rounded text-[9px] font-mono font-bold ${
                                    pkg.channel === 'RADIO'
                                      ? 'bg-sky-500/20 text-sky-300'
                                      : 'bg-fuchsia-500/20 text-fuchsia-300'
                                  }`}
                                >
                                  {pkg.channel} · 7D
                                </span>
                              </div>
                              <p className="text-[10px] text-slate-400 mt-0.5">{pkg.description}</p>
                            </div>
                            <div className="text-right font-mono shrink-0">
                              <div className="text-xs font-black text-amber-300">
                                ₦{pkg.weeklyCostNaira.toLocaleString()}
                              </div>
                              <div className="text-[9.5px] text-emerald-300">
                                +{pkg.salesBoostPercent}% boost
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center justify-between gap-2 text-[10px] font-mono text-slate-300">
                            <span>Daily Lift: +₦{pkg.dailyRevenueBonusNaira.toLocaleString()}/day</span>
                            <button
                              type="button"
                              disabled={!targetBiz || alreadyActive || !canAfford || !onLaunchBusinessWeeklyAd}
                              onClick={() => {
                                if (!targetBiz || !onLaunchBusinessWeeklyAd) return;
                                const res = onLaunchBusinessWeeklyAd(
                                  targetBiz.id,
                                  targetBiz.name,
                                  targetBiz.type,
                                  pkg.id,
                                  payFrom
                                );
                                showResult(res);
                              }}
                              className="px-3 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 disabled:bg-slate-800 disabled:text-slate-500 text-slate-950 font-black cursor-pointer"
                            >
                              {alreadyActive
                                ? `${pkg.channel} Active ✓`
                                : !canAfford
                                  ? 'Insufficient Funds'
                                  : `Launch 7d Ad`}
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </>
              )}
            </div>
          );
        })()}
        {/* TAB 6: ANNUAL BUSINESS TAX FILING (LIRS / FIRS) */}
        {tab === 'TAX' && (() => {
          const currentYear = getGameYearFromDay(dayNumber);
          const hasAnyBiz =
            cbcCompanies.length > 0 ||
            ownedBusinesses.length > 0 ||
            rentedCommercial.length > 0 ||
            ownedExportBusinesses.length > 0 ||
            Boolean(islandDealership && islandDealership.ownership !== 'NONE');

          const yearKeys = new Set<number>();
          Object.keys(businessTaxRecords || {}).forEach((k) => {
            const parsed = Number(k);
            if (Number.isFinite(parsed) && parsed >= 2004) yearKeys.add(parsed);
          });
          if (hasAnyBiz) yearKeys.add(currentYear);
          const sortedYears = Array.from(yearKeys).sort((a, b) => b - a);
          const corpPayCompanies = cbcCompanies.filter((c) => c.hasCompanyBankAccount);
          const selectedTaxCompany =
            corpPayCompanies.find((c) => c.id === taxCompanyId) || corpPayCompanies[0] || null;

          return (
            <div className="space-y-3">
              <div className="rounded-xl bg-gradient-to-r from-indigo-950/70 to-emerald-950/60 border border-indigo-400/35 p-3 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="text-xs font-black text-emerald-300 flex items-center gap-1.5">
                    <Receipt className="w-4 h-4" />
                    <span>Annual Business Tax (FIRS / LIRS)</span>
                  </div>
                  <span className="text-[10px] font-mono text-amber-300 font-bold">
                    Tax Year {currentYear}
                  </span>
                </div>
                <p className="text-[10.5px] text-slate-300 leading-relaxed">
                  Every business year ({(BUSINESS_ANNUAL_TAX_RATE * 100).toFixed(1)}% of annual revenue, ₦{BUSINESS_ANNUAL_TAX_MIN_NAIRA.toLocaleString()} min), file and remit your annual business tax. Unfiled prior-year returns after Jan 15 incur +25% penalty &amp; LFCC scrutiny.
                </p>
                <div className="flex flex-wrap items-center gap-1.5 pt-1 text-[10px]">
                  <button
                    type="button"
                    onClick={() => setTaxPayFrom('BANK')}
                    className={`px-2 py-1 rounded font-bold ${
                      taxPayFrom === 'BANK'
                        ? 'bg-indigo-500 text-white'
                        : 'bg-slate-800 text-slate-300'
                    }`}
                  >
                    Personal Bank (₦{bankBalanceNaira.toLocaleString()})
                  </button>
                  {corpPayCompanies.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setTaxPayFrom('COMPANY_BANK')}
                      className={`px-2 py-1 rounded font-bold ${
                        taxPayFrom === 'COMPANY_BANK'
                          ? 'bg-emerald-500 text-slate-950'
                          : 'bg-slate-800 text-slate-300'
                      }`}
                    >
                      Company Bank
                    </button>
                  )}
                  {taxPayFrom === 'COMPANY_BANK' && corpPayCompanies.length > 0 && (
                    <select
                      value={selectedTaxCompany?.id || ''}
                      onChange={(e) => setTaxCompanyId(e.target.value)}
                      className="flex-1 bg-slate-950 border border-slate-700 rounded px-2 py-1 text-[10px] text-white"
                    >
                      {corpPayCompanies.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name} (₦{(c.companyBankBalanceNaira ?? 0).toLocaleString()})
                        </option>
                      ))}
                    </select>
                  )}
                </div>
              </div>

              {sortedYears.length === 0 ? (
                <div className="rounded-xl bg-slate-900 border border-white/10 p-4 text-center text-xs text-slate-400">
                  Register a CBC company or acquire a business to begin annual tax filing.
                </div>
              ) : (
                <div className="space-y-2">
                  {sortedYears.map((yr) => {
                    const rec = businessTaxRecords[String(yr)];
                    const rev = rec?.revenueNaira ?? 0;
                    const baseTax = Math.max(
                      hasAnyBiz || rev > 0 ? BUSINESS_ANNUAL_TAX_MIN_NAIRA : 0,
                      Math.round(rev * BUSINESS_ANNUAL_TAX_RATE)
                    );
                    const penalty = rec?.penaltyNaira ?? 0;
                    const totalTaxDue = baseTax + penalty;
                    const isFiled = Boolean(rec?.filed);
                    const isOverdue = !isFiled && yr < currentYear;
                    return (
                      <div
                        key={yr}
                        className={`rounded-xl border p-3 space-y-2 ${
                          isFiled
                            ? 'bg-emerald-950/25 border-emerald-500/35'
                            : isOverdue
                              ? 'bg-rose-950/40 border-rose-500/50'
                              : 'bg-slate-900 border-white/10'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div>
                            <div className="text-xs font-black text-white">
                              FY {yr} Annual Business Return
                            </div>
                            <div className="text-[10px] text-slate-400">
                              Reported Business Revenue: ₦{rev.toLocaleString()}
                            </div>
                          </div>
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${
                              isFiled
                                ? 'bg-emerald-500/20 text-emerald-300'
                                : isOverdue
                                  ? 'bg-rose-500/20 text-rose-300'
                                  : 'bg-amber-500/20 text-amber-300'
                            }`}
                          >
                            {isFiled
                              ? `FILED ✓ (Day ${rec?.filedDay ?? ''})`
                              : isOverdue
                                ? 'OVERDUE'
                                : 'OPEN'}
                          </span>
                        </div>

                        <div className="flex items-center justify-between text-[11px] bg-slate-950/70 rounded-lg p-2">
                          <div>
                            <span className="text-slate-400">
                              {isFiled ? 'Tax Paid:' : 'Total Tax Due:'}{' '}
                            </span>
                            <span className="font-black text-amber-300">
                              ₦{(isFiled ? rec?.taxPaidNaira ?? totalTaxDue : totalTaxDue).toLocaleString()}
                            </span>
                            {penalty > 0 && !isFiled && (
                              <span className="ml-1.5 text-[10px] text-rose-300">
                                (incl. ₦{penalty.toLocaleString()} penalty)
                              </span>
                            )}
                          </div>
                          {!isFiled && (
                            <button
                              type="button"
                              disabled={!onFileBusinessTax}
                              onClick={() => {
                                if (!onFileBusinessTax) return;
                                const res = onFileBusinessTax(
                                  yr,
                                  taxPayFrom,
                                  taxPayFrom === 'COMPANY_BANK' ? selectedTaxCompany?.id : undefined
                                );
                                showResult(res);
                              }}
                              className="px-3 py-1 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-[10px]"
                            >
                              File &amp; Pay {yr} Tax
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })()}
      </div>
    </div>
  );
};
