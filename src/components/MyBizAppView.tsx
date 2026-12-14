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

  const navItems: Array<{ id: MyBizTab; label: string; icon: React.FC<{ className?: string }> }> = [
    { id: 'CBC', label: 'Companies', icon: Building2 },
    { id: 'STORE', label: 'Store', icon: Store },
    { id: 'OFFICES', label: 'Offices', icon: MapPin },
    { id: 'HR', label: 'Staff', icon: Users },
    { id: 'ADS', label: 'Ads', icon: Megaphone },
    { id: 'TAX', label: 'Tax', icon: Receipt },
  ];

  return (
    <div className="flex flex-col h-full bg-slate-50 text-slate-900">
      {/* Clean Bright Header + 3x2 Easy Nav */}
      <div className="px-3.5 pt-3 pb-3 bg-white border-b border-slate-200 space-y-2.5 shrink-0">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
              <Briefcase className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <div className="text-sm font-black text-slate-900 truncate">MyBiz Portal</div>
              <div className="text-[10.5px] text-slate-500 truncate">
                Bank: ₦{bankBalanceNaira.toLocaleString()} · Cash: ₦{walletNaira.toLocaleString()}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <span className="px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-[10px] font-bold text-emerald-700">
              {cbcCompanies.length}/{MAX_CBC_COMPANIES} Biz
            </span>
            <span className="px-2 py-0.5 rounded-full bg-sky-50 border border-sky-200 text-[10px] font-bold text-sky-700">
              {leasedOffices.length}/5 Off
            </span>
          </div>
        </div>

        {/* Clean 3x2 Tab Grid */}
        <div className="grid grid-cols-3 gap-1.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`py-2 px-2 rounded-xl text-[11px] font-bold flex items-center justify-center gap-1.5 transition cursor-pointer ${
                  active
                    ? 'bg-emerald-500 text-white shadow-xs'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Status Toast */}
      {statusMsg && (
        <div
          className={`mx-3 mt-2.5 px-3 py-2 rounded-xl text-[11px] font-semibold border flex items-center justify-between gap-2 shrink-0 ${
            statusMsg.ok
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-rose-50 border-rose-200 text-rose-700'
          }`}
        >
          <span>{statusMsg.text}</span>
          <button
            type="button"
            onClick={() => setStatusMsg(null)}
            className="text-xs opacity-70 hover:opacity-100 cursor-pointer"
          >
            ✕
          </button>
        </div>
      )}

      {/* Body */}
      <div className="flex-1 overflow-y-auto p-3.5 space-y-3">
        {/* TAB 1: COMPANIES */}
        {tab === 'CBC' && (
          <>
            {/* Registered Companies List */}
            <div className="space-y-2">
              <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                Your Businesses ({cbcCompanies.length}/{MAX_CBC_COMPANIES})
              </div>
              {cbcCompanies.length === 0 ? (
                <div className="rounded-2xl bg-white border border-dashed border-slate-300 p-4 text-center text-xs text-slate-500">
                  No businesses registered yet. Register one below to open a corporate bank account and store.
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
                      className="rounded-2xl bg-white border border-slate-200 p-3.5 space-y-2.5 shadow-xs"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="text-xs font-black text-slate-900 flex items-center gap-1.5">
                            <span>{comp.category === 'PHONES_GADGETS' ? '📱' : '🛋️'}</span>
                            <span>{comp.name}</span>
                          </div>
                          <div className="text-[10.5px] text-slate-500">
                            {comp.rcNumber} ·{' '}
                            {comp.category === 'PHONES_GADGETS' ? 'Phones & Gadgets' : 'Furniture'}
                          </div>
                        </div>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            comp.hasCompanyBankAccount
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : 'bg-orange-50 text-orange-700 border border-orange-200'
                          }`}
                        >
                          {comp.hasCompanyBankAccount ? 'Bank Active' : 'No Corp Bank'}
                        </span>
                      </div>

                      <div className="grid grid-cols-3 gap-2 text-[10.5px] bg-slate-50 border border-slate-100 rounded-xl p-2.5">
                        <div>
                          <div className="text-slate-500 text-[9.5px]">Corp Balance</div>
                          <div className="font-bold text-emerald-700">
                            ₦{(comp.companyBankBalanceNaira ?? 0).toLocaleString()}
                          </div>
                        </div>
                        <div>
                          <div className="text-slate-500 text-[9.5px]">Washed</div>
                          <div className="font-bold text-orange-600">
                            ${(comp.totalWashedBtcUsd ?? 0).toLocaleString()}
                          </div>
                        </div>
                        <div>
                          <div className="text-slate-500 text-[9.5px]">Office</div>
                          <div className="font-bold text-sky-700 truncate">
                            {assignedOffice ? `${assignedOffice.shortName} (${staffCount})` : 'None'}
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        {!comp.hasCompanyBankAccount ? (
                          <button
                            type="button"
                            onClick={() => showResult(onRequestCompanyBankAccount(comp.id, payFrom))}
                            className="flex-1 py-2 px-3 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-[11px] font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                          >
                            <Landmark className="w-3.5 h-3.5" />
                            Open Corp Account (₦{COMPANY_BANK_ACCOUNT_FEE_NAIRA.toLocaleString()})
                          </button>
                        ) : (
                          <>
                            <div className="text-[10.5px] text-slate-500 font-semibold">
                              Acct: {comp.companyBankAccountNumber}
                            </div>
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedCompanyId(comp.id);
                                setTab('STORE');
                              }}
                              className="ml-auto px-3 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white text-[11px] font-bold cursor-pointer"
                            >
                              Open Store ➔
                            </button>
                          </>
                        )}
                      </div>

                      {leasedOffices.length > 0 && (
                        <div className="flex items-center gap-2 pt-2 border-t border-slate-100">
                          <span className="text-[10.5px] text-slate-500 shrink-0">Office:</span>
                          <select
                            value={comp.assignedOfficeId || ''}
                            onChange={(e) =>
                              showResult(
                                onAssignCompanyOffice(comp.id, e.target.value || null)
                              )
                            }
                            className="flex-1 bg-slate-50 border border-slate-200 rounded-lg px-2 py-1 text-[11px] text-slate-800"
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

            {/* Register New CBC Business Card */}
            <div className="rounded-2xl bg-white border border-slate-200 p-3.5 space-y-2.5 shadow-xs">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-black text-slate-900">
                  Register New Company
                </h4>
                <span className="text-[10.5px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                  ₦{CBC_REGISTRATION_FEE_NAIRA.toLocaleString()}
                </span>
              </div>
              <form onSubmit={handleCreateCompany} className="space-y-2.5">
                <input
                  type="text"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="Business name (e.g. Eko Gadgets Ltd)"
                  maxLength={36}
                  className="w-full rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-emerald-500"
                />
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setNewCategory('PHONES_GADGETS')}
                    className={`p-2.5 rounded-xl border text-left transition cursor-pointer ${
                      newCategory === 'PHONES_GADGETS'
                        ? 'bg-emerald-50 border-emerald-400 text-emerald-900'
                        : 'bg-slate-50 border-slate-200 text-slate-600'
                    }`}
                  >
                    <div className="text-xs font-bold">📱 Phones &amp; Tech</div>
                    <div className="text-[10px] opacity-80">Gadgets &amp; laptops</div>
                  </button>
                  <button
                    type="button"
                    onClick={() => setNewCategory('FURNITURE')}
                    className={`p-2.5 rounded-xl border text-left transition cursor-pointer ${
                      newCategory === 'FURNITURE'
                        ? 'bg-orange-50 border-orange-400 text-orange-900'
                        : 'bg-slate-50 border-slate-200 text-slate-600'
                    }`}
                  >
                    <div className="text-xs font-bold">🛋️ Furniture</div>
                    <div className="text-[10px] opacity-80">Sofas, beds &amp; desks</div>
                  </button>
                </div>

                <div className="flex items-center justify-between gap-2 text-[10.5px]">
                  <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl">
                    <button
                      type="button"
                      onClick={() => setPayFrom('BANK')}
                      className={`px-2.5 py-1 rounded-lg font-bold cursor-pointer ${
                        payFrom === 'BANK' ? 'bg-sky-500 text-white' : 'text-slate-600'
                      }`}
                    >
                      Bank
                    </button>
                    <button
                      type="button"
                      onClick={() => setPayFrom('WALLET')}
                      className={`px-2.5 py-1 rounded-lg font-bold cursor-pointer ${
                        payFrom === 'WALLET' ? 'bg-emerald-500 text-white' : 'text-slate-600'
                      }`}
                    >
                      Cash
                    </button>
                  </div>
                  <button
                    type="submit"
                    disabled={cbcCompanies.length >= MAX_CBC_COMPANIES}
                    className="px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 disabled:bg-slate-200 disabled:text-slate-400 text-white font-bold flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Register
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
                <div className="rounded-2xl bg-orange-50/70 border border-orange-200 p-3.5 space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="text-xs font-black text-slate-900 flex items-center gap-1.5">
                        <Fuel className="w-3.5 h-3.5 text-orange-500 shrink-0" />
                        <span>Rikano 400kVA Generator</span>
                      </div>
                      <div className="text-[10.5px] text-slate-600 mt-0.5">
                        +18% commercial revenue when running
                      </div>
                    </div>
                    {bizGenOwned && (
                      <span
                        className={`px-2 py-0.5 rounded-full text-[9.5px] font-bold shrink-0 ${
                          isRunning
                            ? 'bg-emerald-100 text-emerald-700'
                            : 'bg-white text-slate-600 border border-slate-200'
                        }`}
                      >
                        {isRunning ? 'RUNNING +18%' : 'OFF'}
                      </span>
                    )}
                  </div>

                  {bizGenOwned ? (
                    <>
                      <div className="grid grid-cols-3 gap-2 text-[10.5px] bg-white rounded-xl border border-orange-100 p-2.5">
                        <div>
                          <div className="text-slate-500 text-[9.5px]">Diesel</div>
                          <div className="font-bold text-orange-600">
                            {genFuel.toFixed(0)}/{genCap}L
                          </div>
                        </div>
                        <div>
                          <div className="text-slate-500 text-[9.5px]">Health</div>
                          <div className={`font-bold ${genHealth <= 25 ? 'text-rose-600' : 'text-emerald-700'}`}>
                            {genHealth}%
                          </div>
                        </div>
                        <div>
                          <div className="text-slate-500 text-[9.5px]">Service</div>
                          <div className={`font-bold ${svcStatus?.isDue ? 'text-rose-600' : 'text-sky-700'}`}>
                            {svcStatus?.isDue ? 'DUE NOW' : `${svcStatus?.daysUntilService ?? 60}d left`}
                          </div>
                        </div>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {onToggleBusinessGenerator && (
                          <button
                            type="button"
                            onClick={() => showResult(onToggleBusinessGenerator())}
                            className={`flex-1 py-1.5 px-2.5 rounded-xl text-[10.5px] font-bold flex items-center justify-center gap-1 cursor-pointer ${
                              businessGenerator?.isOn
                                ? 'bg-rose-100 text-rose-700 border border-rose-200'
                                : 'bg-emerald-500 text-white'
                            }`}
                          >
                            <Power className="w-3 h-3" />
                            <span>{businessGenerator?.isOn ? 'Turn OFF' : 'Start Gen'}</span>
                          </button>
                        )}
                        {onServiceBusinessGenerator && (
                          <button
                            type="button"
                            onClick={() => showResult(onServiceBusinessGenerator(payFrom))}
                            className="py-1.5 px-2.5 rounded-xl bg-white border border-orange-200 text-orange-700 text-[10.5px] font-bold flex items-center gap-1 cursor-pointer"
                          >
                            <Wrench className="w-3 h-3" />
                            <span>₦{(RIKANO_400_SERVICE_COST / 1000).toFixed(0)}k</span>
                          </button>
                        )}
                        {onOpenPumpApp && (
                          <button
                            type="button"
                            onClick={onOpenPumpApp}
                            className="py-1.5 px-2.5 rounded-xl bg-sky-500 text-white text-[10.5px] font-bold cursor-pointer"
                          >
                            Order Diesel
                          </button>
                        )}
                      </div>
                    </>
                  ) : (
                    onBuyBusinessGenerator && (
                      <div className="space-y-2">
                        <div className="grid grid-cols-3 gap-1.5">
                          {RIKANO_BUSINESS_400_TANK_OPTIONS.map((opt) => (
                            <button
                              key={opt.capacityLiters}
                              type="button"
                              onClick={() => setSelectedRikanoTank(opt.capacityLiters)}
                              className={`p-2 rounded-xl border text-left cursor-pointer ${
                                selectedRikanoTank === opt.capacityLiters
                                  ? 'bg-orange-500 border-orange-500 text-white'
                                  : 'bg-white border-slate-200 text-slate-700'
                              }`}
                            >
                              <div className="text-[10.5px] font-bold">{opt.capacityLiters}L</div>
                              <div className="text-[9.5px] opacity-90">
                                ₦{(opt.priceNaira / 1_000_000).toFixed(2).replace(/\.00$/, '')}M
                              </div>
                            </button>
                          ))}
                        </div>
                        <button
                          type="button"
                          onClick={() => showResult(onBuyBusinessGenerator(selectedRikanoTank, payFrom))}
                          className="w-full py-2 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-[11px] font-bold cursor-pointer"
                        >
                          Install {RIKANO_BUSINESS_400_SPEC.shortName} ({selectedRikanoTank}L) · ₦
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
          </>
        )}

        {/* TAB 2: STORE */}
        {tab === 'STORE' && (
          <>
            {cbcCompanies.length === 0 ? (
              <div className="rounded-2xl bg-white border border-slate-200 p-5 text-center space-y-2.5">
                <p className="text-xs text-slate-600">Register a company first to manage wholesale stock.</p>
                <button
                  type="button"
                  onClick={() => setTab('CBC')}
                  className="px-4 py-2 rounded-xl bg-emerald-500 text-white text-xs font-bold cursor-pointer"
                >
                  Go to Companies
                </button>
              </div>
            ) : (
              <>
                <select
                  value={activeCompany?.id || ''}
                  onChange={(e) => setSelectedCompanyId(e.target.value)}
                  className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2.5 text-xs font-bold text-slate-900 shadow-xs"
                >
                  {cbcCompanies.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.category === 'PHONES_GADGETS' ? 'Phones & Tech' : 'Furniture'})
                    </option>
                  ))}
                </select>

                {activeCompany && !activeCompany.hasCompanyBankAccount ? (
                  <div className="rounded-2xl bg-orange-50 border border-orange-200 p-4 space-y-2.5">
                    <div className="text-xs font-black text-orange-800">
                      Company Bank Account Needed
                    </div>
                    <p className="text-[11px] text-orange-700">
                      Open a corporate bank account for {activeCompany.name} to order stock.
                    </p>
                    <button
                      type="button"
                      onClick={() =>
                        showResult(onRequestCompanyBankAccount(activeCompany.id, payFrom))
                      }
                      className="w-full py-2.5 rounded-xl bg-orange-500 text-white text-xs font-bold cursor-pointer"
                    >
                      Open Corp Account (₦{COMPANY_BANK_ACCOUNT_FEE_NAIRA.toLocaleString()})
                    </button>
                  </div>
                ) : (
                  activeCompany && (
                    <>
                      {/* Corporate Account Card */}
                      <div className="rounded-2xl bg-sky-50 border border-sky-200 p-3.5 space-y-2.5">
                        <div className="flex items-center justify-between gap-2">
                          <div>
                            <div className="text-[10px] text-sky-700 font-semibold">
                              Corp Account · {activeCompany.companyBankAccountNumber}
                            </div>
                            <div className="text-base font-black text-slate-900">
                              ₦{(activeCompany.companyBankBalanceNaira ?? 0).toLocaleString()}
                            </div>
                          </div>
                          {(laptopBtcBalance > 0 || dirtyFundsNaira > 0) && (
                            <div className="text-right">
                              <div className="text-[10px] text-orange-600 flex items-center justify-end gap-1 font-bold">
                                <Bitcoin className="w-3 h-3" /> ${laptopBtcUsd.toFixed(0)} BTC
                              </div>
                              <div className="text-[10px] text-slate-600">
                                Dirty: ₦{dirtyFundsNaira.toLocaleString()}
                              </div>
                            </div>
                          )}
                        </div>

                        <div className="flex items-center gap-1.5">
                          <input
                            type="number"
                            min={1000}
                            step={10000}
                            value={withdrawInput}
                            onChange={(e) => setWithdrawInput(e.target.value)}
                            className="w-24 bg-white border border-sky-200 rounded-xl px-2.5 py-1.5 text-xs text-slate-900"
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
                                  : { ok: false, msg: 'Unavailable.' }
                              )
                            }
                            className="flex-1 py-1.5 px-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white text-[10.5px] font-bold flex items-center justify-center gap-1 cursor-pointer"
                          >
                            <ArrowUpRight className="w-3 h-3" />
                            +Bank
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
                                  : { ok: false, msg: 'Unavailable.' }
                              )
                            }
                            className="py-1.5 px-2.5 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-[10.5px] font-bold cursor-pointer"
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
                          className="w-full py-2 rounded-xl bg-sky-500 hover:bg-sky-600 text-white text-[11px] font-bold flex items-center justify-center gap-1 cursor-pointer"
                        >
                          <ArrowDownLeft className="w-3.5 h-3.5" />
                          Withdraw to Personal Bank
                        </button>
                      </div>

                      {/* Operations Banner */}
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
                          <div className="space-y-2.5">
                            <div
                              className={`rounded-2xl border p-3 text-[11px] space-y-2 ${
                                canOperateSales
                                  ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                                  : 'bg-orange-50 border-orange-200 text-orange-900'
                              }`}
                            >
                              <div className="flex items-center justify-between font-bold gap-2">
                                <span>
                                  {canOperateSales
                                    ? `✓ ${staffCount} Staff Active (${monthlyCleanCap} clean + ${monthlyWashCap} wash/mo)`
                                    : '⚠️ Link Office & Hire Staff to Sell'}
                                </span>
                                <span className="shrink-0 font-bold">
                                  {totalStockUnits}/{CBC_STORE_MAX_CAPACITY}
                                </span>
                              </div>
                              <div className="w-full h-1.5 rounded-full bg-white overflow-hidden">
                                <div
                                  className={`h-full transition-all ${
                                    totalStockUnits >= CBC_STORE_MAX_CAPACITY ? 'bg-rose-500' : 'bg-emerald-500'
                                  }`}
                                  style={{
                                    width: `${Math.min(100, Math.round((totalStockUnits / CBC_STORE_MAX_CAPACITY) * 100))}%`,
                                  }}
                                />
                              </div>
                              {washesUsed > 0 && (
                                <div className="text-[10px] opacity-80">Washed this month: {washesUsed}</div>
                              )}
                              {!canOperateSales && (
                                <div className="flex gap-1.5">
                                  {!hasOffice && (
                                    <button
                                      type="button"
                                      onClick={() => setTab(leasedOffices.length === 0 ? 'OFFICES' : 'CBC')}
                                      className="px-2.5 py-1 rounded-lg bg-orange-500 text-white font-bold text-[10.5px] cursor-pointer"
                                    >
                                      {leasedOffices.length === 0 ? 'Rent Office' : 'Link Office'}
                                    </button>
                                  )}
                                  {staffCount === 0 && (
                                    <button
                                      type="button"
                                      onClick={() => setTab('HR')}
                                      className="px-2.5 py-1 rounded-lg bg-sky-500 text-white font-bold text-[10.5px] cursor-pointer"
                                    >
                                      Hire Staff
                                    </button>
                                  )}
                                </div>
                              )}
                            </div>

                            {/* Wholesale Order Catalog */}
                            <div className="space-y-2">
                              <div className="flex items-center justify-between">
                                <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                                  Wholesale Stock
                                </div>
                                <span className="text-[10.5px] text-slate-500">
                                  Space: {remainingStoreCapacity}/{CBC_STORE_MAX_CAPACITY}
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
                                    className="rounded-2xl bg-white border border-slate-200 p-3 space-y-2 shadow-xs"
                                  >
                                    <div className="flex items-start justify-between gap-2">
                                      <div>
                                        <div className="text-xs font-black text-slate-900">
                                          {item.icon} {item.name}
                                        </div>
                                        <div className="text-[10.5px] text-slate-500">{item.description}</div>
                                      </div>
                                      <span className="px-2 py-0.5 rounded-full bg-sky-50 border border-sky-200 text-[10px] font-bold text-sky-700 shrink-0">
                                        Stock: {stockQty}
                                      </span>
                                    </div>

                                    <div className="flex items-center justify-between text-[10.5px] text-slate-600">
                                      <span>Cost: ₦{item.wholesaleNaira.toLocaleString()}</span>
                                      <span className="text-emerald-700 font-bold">
                                        Sell: ₦{item.retailNaira.toLocaleString()}
                                      </span>
                                      <span className="text-orange-600 font-semibold">
                                        Wash: ${item.washCapacityUsd}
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
                                            className={`px-2 py-1 rounded-lg text-[10px] font-bold cursor-pointer ${
                                              orderQty === preset
                                                ? 'bg-emerald-500 text-white'
                                                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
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
                                        className="w-12 bg-slate-50 border border-slate-200 rounded-lg px-1.5 py-1 text-[11px] text-slate-900 text-center"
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
                                        className="flex-1 py-1.5 px-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 disabled:bg-slate-200 disabled:text-slate-400 text-[10.5px] font-bold text-white cursor-pointer"
                                      >
                                        {remainingStoreCapacity < CBC_ORDER_MIN_QTY
                                          ? 'Full'
                                          : !fitsStore
                                            ? `${remainingStoreCapacity} max`
                                            : corpBal < orderCost
                                              ? `Need ₦${(orderCost / 1000).toFixed(0)}k`
                                              : `Order ₦${orderCost.toLocaleString()}`}
                                      </button>
                                    </div>
                                    {stockQty > 0 && onResellStoreStock && (
                                      <div className="flex items-center gap-1.5 pt-1.5 border-t border-slate-100">
                                        <button
                                          type="button"
                                          disabled={!canOperateSales}
                                          onClick={() =>
                                            showResult(onResellStoreStock(activeCompany.id, item.id, 1, false))
                                          }
                                          className="flex-1 py-1.5 px-2 rounded-xl bg-sky-50 hover:bg-sky-100 disabled:opacity-40 border border-sky-200 text-sky-700 text-[10.5px] font-bold cursor-pointer"
                                        >
                                          Sell 1× (+₦{item.retailNaira.toLocaleString()})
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
                                          className="flex-1 py-1.5 px-2 rounded-xl bg-orange-50 hover:bg-orange-100 disabled:opacity-40 border border-orange-200 text-orange-700 text-[10.5px] font-bold cursor-pointer"
                                        >
                                          Wash 1× (${item.washCapacityUsd})
                                        </button>
                                      </div>
                                    )}
                                  </div>
                                );
                              })}
                            </div>

                            {/* Own Office Storefront: Sell Stored Ramazon Stock */}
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
                                <div className="rounded-2xl bg-orange-50/70 border border-orange-200 p-3.5 space-y-2">
                                  <div className="flex items-center justify-between gap-2">
                                    <div>
                                      <div className="text-[11px] font-black text-slate-900">
                                        📦 Office Retail · Ramazon Cargo (+32%)
                                      </div>
                                      <div className="text-[10px] text-slate-600">
                                        Sell Ramazon items stored in Home Boxes (1 sale / 2 days).
                                      </div>
                                    </div>
                                    <span
                                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${
                                        cooldownLeft > 0
                                          ? 'bg-orange-100 text-orange-700'
                                          : 'bg-emerald-100 text-emerald-700'
                                      }`}
                                    >
                                      {cooldownLeft > 0 ? `Wait ${cooldownLeft}d` : 'Ready'}
                                    </span>
                                  </div>
                                  {storedRamazonRows.length === 0 ? (
                                    <div className="text-[10.5px] text-slate-500">
                                      No Ramazon items in Home Storage Boxes yet.
                                    </div>
                                  ) : (
                                    <div className="space-y-1.5">
                                      {storedRamazonRows.map((row) => {
                                        const officeUnitNgn = getRamazonOfficeResellNaira(row.itemId);
                                        return (
                                          <div
                                            key={`${row.boxId}-${row.itemId}`}
                                            className="p-2.5 rounded-xl bg-white border border-orange-100 flex items-center justify-between gap-2"
                                          >
                                            <div className="min-w-0">
                                              <div className="text-xs font-bold text-slate-900 truncate">
                                                {row.spec.icon} {row.spec.name} ×{row.qty}
                                              </div>
                                              <div className="text-[10px] text-emerald-700 font-semibold">
                                                ₦{officeUnitNgn.toLocaleString()}/u · {row.boxLabel}
                                              </div>
                                            </div>
                                            <div className="flex items-center gap-1 shrink-0">
                                              <button
                                                type="button"
                                                disabled={!onSellRamazonAtOwnOffice || !canOperateSales || cooldownLeft > 0}
                                                onClick={() => {
                                                  if (!onSellRamazonAtOwnOffice) return;
                                                  showResult(
                                                    onSellRamazonAtOwnOffice(
                                                      activeCompany.id,
                                                      row.boxId,
                                                      row.itemId,
                                                      1
                                                    )
                                                  );
                                                }}
                                                className="px-2.5 py-1 rounded-lg bg-sky-500 hover:bg-sky-600 disabled:bg-slate-200 disabled:text-slate-400 text-white font-bold text-[10px] cursor-pointer"
                                              >
                                                Sell ×1
                                              </button>
                                              {row.qty > 1 && (
                                                <button
                                                  type="button"
                                                  disabled={!onSellRamazonAtOwnOffice || !canOperateSales || cooldownLeft > 0}
                                                  onClick={() => {
                                                    if (!onSellRamazonAtOwnOffice) return;
                                                    showResult(
                                                      onSellRamazonAtOwnOffice(
                                                        activeCompany.id,
                                                        row.boxId,
                                                        row.itemId,
                                                        row.qty
                                                      )
                                                    );
                                                  }}
                                                  className="px-2.5 py-1 rounded-lg bg-emerald-500 hover:bg-emerald-600 disabled:bg-slate-200 disabled:text-slate-400 text-white font-bold text-[10px] cursor-pointer"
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

        {/* TAB 3: OFFICES */}
        {tab === 'OFFICES' && (
          <>
            <div className="flex items-center justify-between gap-2">
              <div className="text-[11px] font-bold text-slate-600">
                Office Spaces (5)
              </div>
              <div className="flex gap-1">
                {(['ALL', 'ISLAND', 'MAINLAND'] as const).map((f) => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => setOfficeCorridorFilter(f)}
                    className={`px-2.5 py-1 rounded-lg text-[10.5px] font-bold cursor-pointer ${
                      officeCorridorFilter === f
                        ? 'bg-emerald-500 text-white'
                        : 'bg-white border border-slate-200 text-slate-600'
                    }`}
                  >
                    {f === 'ALL' ? 'All' : f === 'ISLAND' ? `Island (${islandOffices.length})` : `Mainland (${mainlandOffices.length})`}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2.5">
              {OFFICE_SPACES_FOR_RENT.filter(
                (o) => officeCorridorFilter === 'ALL' || o.corridor === officeCorridorFilter
              ).map((office) => {
                const leased = leasedOffices.find((l) => l.officeId === office.id);
                const staffHere = officeEmployees.filter((e) => e.officeId === office.id);
                return (
                  <div
                    key={office.id}
                    className="rounded-2xl bg-white border border-slate-200 p-3.5 space-y-2 shadow-xs"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="text-xs font-black text-slate-900 flex items-center gap-1.5">
                          <span>{office.corridor === 'ISLAND' ? '🏝️' : '🏙️'}</span>
                          <span>{office.name}</span>
                        </div>
                        <div className="text-[10.5px] text-slate-500">{office.district}</div>
                      </div>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          leased
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : 'bg-orange-50 text-orange-700 border border-orange-200'
                        }`}
                      >
                        {leased ? 'Leased' : `₦${office.monthlyRentNaira.toLocaleString()}/mo`}
                      </span>
                    </div>

                    <p className="text-[10.5px] text-slate-600">{office.description}</p>

                    <div className="flex items-center justify-between text-[10.5px] text-slate-500 pt-1">
                      <span>
                        Desks: {staffHere.length}/{office.deskCapacity}
                      </span>
                      <div className="flex items-center gap-1.5">
                        {onPinMapLandmark && (
                          <button
                            type="button"
                            onClick={() => onPinMapLandmark(office.id)}
                            className="px-2.5 py-1 rounded-lg bg-sky-50 hover:bg-sky-100 border border-sky-200 text-sky-700 font-bold flex items-center gap-1 cursor-pointer"
                          >
                            <MapPin className="w-3 h-3" />
                            GPS
                          </button>
                        )}
                        {!leased ? (
                          <button
                            type="button"
                            onClick={() => showResult(onLeaseOfficeSpace(office.id, payFrom))}
                            className="px-3 py-1 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-white font-bold cursor-pointer"
                          >
                            Rent
                          </button>
                        ) : (
                          <>
                            {onEnterOffice2D && (
                              <button
                                type="button"
                                onClick={() => onEnterOffice2D(office.id)}
                                className="px-2.5 py-1 rounded-lg bg-orange-500 hover:bg-orange-600 text-white font-bold cursor-pointer"
                              >
                                Walk In
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedOfficeId(office.id);
                                setTab('HR');
                              }}
                              className="px-2.5 py-1 rounded-lg bg-sky-500 hover:bg-sky-600 text-white font-bold flex items-center gap-1 cursor-pointer"
                            >
                              <CheckCircle2 className="w-3 h-3" />
                              Staff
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

        {/* TAB 4: STAFF */}
        {tab === 'HR' && (
          <>
            {leasedOffices.length === 0 ? (
              <div className="rounded-2xl bg-white border border-slate-200 p-5 text-center space-y-2.5">
                <p className="text-xs text-slate-600">
                  Rent an office first before hiring staff.
                </p>
                <button
                  type="button"
                  onClick={() => setTab('OFFICES')}
                  className="px-4 py-2 rounded-xl bg-emerald-500 text-white text-xs font-bold cursor-pointer"
                >
                  Browse Offices
                </button>
              </div>
            ) : (
              <>
                <div className="rounded-2xl bg-white border border-slate-200 p-3 space-y-2 shadow-xs">
                  <div className="text-[10.5px] font-bold text-slate-500 uppercase">
                    Assign To Office &amp; Company
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <select
                      value={selectedOfficeId}
                      onChange={(e) => setSelectedOfficeId(e.target.value)}
                      className="bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1.5 text-[11px] text-slate-900"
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
                      className="bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1.5 text-[11px] text-slate-900"
                    >
                      <option value="">No Company</option>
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
                  <div className="text-[11px] font-bold text-emerald-700 uppercase tracking-wider">
                    Hired Staff ({officeEmployees.length})
                  </div>
                  {officeEmployees.length === 0 ? (
                    <div className="text-xs text-slate-500 bg-white border border-slate-200 rounded-2xl p-3.5">
                      No staff hired yet. Hire staff below to automate store sales.
                    </div>
                  ) : (
                    officeEmployees.map((emp) => {
                      const office = OFFICE_SPACES_FOR_RENT.find((o) => o.id === emp.officeId);
                      const comp = cbcCompanies.find((c) => c.id === emp.companyId);
                      return (
                        <div
                          key={emp.id}
                          className="rounded-2xl bg-white border border-emerald-200 p-3 flex items-center justify-between gap-2 shadow-xs"
                        >
                          <div className="min-w-0">
                            <div className="text-xs font-black text-slate-900 truncate">
                              {emp.avatar} {emp.name} · {emp.role}
                            </div>
                            <div className="text-[10px] text-slate-500 truncate">
                              📍 {office?.shortName || emp.officeId} · 🏢 {comp?.name || 'Unassigned'}
                            </div>
                            <div className="text-[10.5px] text-emerald-700 font-semibold">
                              +₦{emp.dailyRevenueBoostNaira.toLocaleString()}/d · Pay ₦
                              {emp.dailySalaryNaira.toLocaleString()}/d
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => showResult(onManageOfficeNpc(emp.id, 'FIRE'))}
                            className="p-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 shrink-0 cursor-pointer"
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
                  <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                    Available Talent
                  </div>
                  {ALL_WORKER_CANDIDATES.map((cand) => {
                    const alreadyHired = officeEmployees.some((e) => e.candidateId === cand.id);
                    return (
                      <div
                        key={cand.id}
                        className="rounded-2xl bg-white border border-slate-200 p-3 space-y-1.5 shadow-xs"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className="text-xs font-black text-slate-900">
                              {cand.avatar} {cand.name}
                            </div>
                            <div className="text-[10.5px] text-sky-700 font-semibold">{cand.role}</div>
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
                            className="px-3 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 disabled:bg-slate-200 disabled:text-slate-400 text-white text-[10.5px] font-bold cursor-pointer"
                          >
                            {alreadyHired ? 'Hired' : 'Hire'}
                          </button>
                        </div>
                        <p className="text-[10.5px] text-slate-600">{cand.bio}</p>
                        <div className="text-[10px] text-slate-600 flex items-center justify-between pt-0.5">
                          <span>Pay: ₦{cand.dailySalaryNaira.toLocaleString()}/d</span>
                          <span className="text-emerald-700 font-bold">
                            +₦{cand.dailyRevenueBoostNaira.toLocaleString()}/sale
                          </span>
                          <span className="text-orange-600 font-semibold">+${cand.dailyWashBonusUsd} wash</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </>
            )}
          </>
        )}

        {/* TAB 5: ADS */}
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
              <div className="rounded-2xl bg-orange-50 border border-orange-200 p-3.5 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="text-xs font-black text-slate-900 flex items-center gap-1.5">
                    <Megaphone className="w-4 h-4 text-orange-500" />
                    <span>7-Day Business Ads</span>
                  </div>
                  <div className="flex items-center gap-1 bg-white p-0.5 rounded-lg border border-orange-200 text-[10px]">
                    <button
                      type="button"
                      onClick={() => setPayFrom('BANK')}
                      className={`px-2 py-0.5 rounded font-bold cursor-pointer ${
                        payFrom === 'BANK' ? 'bg-sky-500 text-white' : 'text-slate-600'
                      }`}
                    >
                      Bank
                    </button>
                    <button
                      type="button"
                      onClick={() => setPayFrom('WALLET')}
                      className={`px-2 py-0.5 rounded font-bold cursor-pointer ${
                        payFrom === 'WALLET' ? 'bg-emerald-500 text-white' : 'text-slate-600'
                      }`}
                    >
                      Cash
                    </button>
                  </div>
                </div>
                <p className="text-[10.5px] text-slate-600">
                  Run weekly Radio or Influencer promos to boost business sales.
                </p>
              </div>

              {activeCampaigns.length > 0 && (
                <div className="space-y-1.5">
                  <div className="text-[10.5px] font-bold text-emerald-700 uppercase">
                    Active Ads ({activeCampaigns.length})
                  </div>
                  {activeCampaigns.map((camp) => {
                    const daysLeft = Math.max(0, camp.expiresDay - dayNumber);
                    return (
                      <div
                        key={camp.id}
                        className="rounded-2xl bg-emerald-50 border border-emerald-200 p-3 flex items-center justify-between gap-2"
                      >
                        <div className="min-w-0">
                          <div className="text-xs font-black text-slate-900 truncate">
                            {camp.channel === 'RADIO' ? '📻' : '🤳'} {camp.businessName} · {camp.packageName}
                          </div>
                          <div className="text-[10px] text-emerald-700 font-semibold">
                            +{camp.salesBoostPercent}% Lift · +₦{camp.dailyRevenueBonusNaira.toLocaleString()}/d
                          </div>
                        </div>
                        <span className="px-2 py-0.5 rounded-full bg-white text-emerald-700 text-[10px] font-bold shrink-0">
                          {daysLeft}d left
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}

              {allOwnedBusinesses.length === 0 ? (
                <div className="rounded-2xl bg-white border border-slate-200 p-4 text-center text-xs text-slate-500">
                  Own or lease a business first to run ads.
                </div>
              ) : (
                <>
                  <select
                    value={targetBiz?.id || ''}
                    onChange={(e) => setSelectedAdBizId(e.target.value)}
                    className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-900"
                  >
                    {allOwnedBusinesses.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.name} ({b.badge})
                      </option>
                    ))}
                  </select>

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
                          className="rounded-2xl bg-white border border-slate-200 p-3 space-y-2 shadow-xs"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <div className="flex items-center gap-1.5 flex-wrap">
                                {pkg.channel === 'RADIO' ? (
                                  <Radio className="w-3.5 h-3.5 text-sky-500 shrink-0" />
                                ) : (
                                  <Sparkles className="w-3.5 h-3.5 text-orange-500 shrink-0" />
                                )}
                                <span className="text-xs font-black text-slate-900">{pkg.name}</span>
                              </div>
                              <p className="text-[10.5px] text-slate-500 mt-0.5">{pkg.description}</p>
                            </div>
                            <div className="text-right shrink-0">
                              <div className="text-xs font-black text-orange-600">
                                ₦{pkg.weeklyCostNaira.toLocaleString()}
                              </div>
                              <div className="text-[10px] text-emerald-700 font-bold">
                                +{pkg.salesBoostPercent}%
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center justify-between gap-2 text-[10.5px] text-slate-600">
                            <span>+₦{pkg.dailyRevenueBonusNaira.toLocaleString()}/day</span>
                            <button
                              type="button"
                              disabled={!targetBiz || alreadyActive || !canAfford || !onLaunchBusinessWeeklyAd}
                              onClick={() => {
                                if (!targetBiz || !onLaunchBusinessWeeklyAd) return;
                                showResult(
                                  onLaunchBusinessWeeklyAd(
                                    targetBiz.id,
                                    targetBiz.name,
                                    targetBiz.type,
                                    pkg.id,
                                    payFrom
                                  )
                                );
                              }}
                              className="px-3 py-1.5 rounded-xl bg-orange-500 hover:bg-orange-600 disabled:bg-slate-200 disabled:text-slate-400 text-white font-bold cursor-pointer"
                            >
                              {alreadyActive
                                ? 'Active ✓'
                                : !canAfford
                                  ? 'Low Funds'
                                  : 'Launch 7d Ad'}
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

        {/* TAB 6: TAX */}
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
              <div className="rounded-2xl bg-sky-50 border border-sky-200 p-3.5 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="text-xs font-black text-slate-900 flex items-center gap-1.5">
                    <Receipt className="w-4 h-4 text-sky-600" />
                    <span>Annual Business Tax</span>
                  </div>
                  <span className="text-[10.5px] text-sky-700 font-bold">
                    Year {currentYear}
                  </span>
                </div>
                <p className="text-[10.5px] text-slate-600">
                  {(BUSINESS_ANNUAL_TAX_RATE * 100).toFixed(1)}% of annual revenue (₦{BUSINESS_ANNUAL_TAX_MIN_NAIRA.toLocaleString()} min). File on time to avoid penalties.
                </p>
                <div className="flex flex-wrap items-center gap-1.5 text-[10.5px]">
                  <button
                    type="button"
                    onClick={() => setTaxPayFrom('BANK')}
                    className={`px-2.5 py-1 rounded-lg font-bold cursor-pointer ${
                      taxPayFrom === 'BANK'
                        ? 'bg-sky-500 text-white'
                        : 'bg-white border border-slate-200 text-slate-700'
                    }`}
                  >
                    Personal Bank (₦{bankBalanceNaira.toLocaleString()})
                  </button>
                  {corpPayCompanies.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setTaxPayFrom('COMPANY_BANK')}
                      className={`px-2.5 py-1 rounded-lg font-bold cursor-pointer ${
                        taxPayFrom === 'COMPANY_BANK'
                          ? 'bg-emerald-500 text-white'
                          : 'bg-white border border-slate-200 text-slate-700'
                      }`}
                    >
                      Company Bank
                    </button>
                  )}
                  {taxPayFrom === 'COMPANY_BANK' && corpPayCompanies.length > 0 && (
                    <select
                      value={selectedTaxCompany?.id || ''}
                      onChange={(e) => setTaxCompanyId(e.target.value)}
                      className="flex-1 bg-white border border-slate-200 rounded-lg px-2 py-1 text-[10.5px] text-slate-900"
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
                <div className="rounded-2xl bg-white border border-slate-200 p-4 text-center text-xs text-slate-500">
                  Register or acquire a business first to file taxes.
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
                        className={`rounded-2xl border p-3.5 space-y-2 shadow-xs ${
                          isFiled
                            ? 'bg-emerald-50 border-emerald-200'
                            : isOverdue
                              ? 'bg-rose-50 border-rose-200'
                              : 'bg-white border-slate-200'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div>
                            <div className="text-xs font-black text-slate-900">
                              FY {yr} Return
                            </div>
                            <div className="text-[10.5px] text-slate-500">
                              Revenue: ₦{rev.toLocaleString()}
                            </div>
                          </div>
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              isFiled
                                ? 'bg-emerald-100 text-emerald-700'
                                : isOverdue
                                  ? 'bg-rose-100 text-rose-700'
                                  : 'bg-orange-100 text-orange-700'
                            }`}
                          >
                            {isFiled
                              ? `FILED ✓ (Day ${rec?.filedDay ?? ''})`
                              : isOverdue
                                ? 'OVERDUE'
                                : 'OPEN'}
                          </span>
                        </div>

                        <div className="flex items-center justify-between text-[11px] bg-white/80 rounded-xl border border-slate-200/70 p-2.5">
                          <div>
                            <span className="text-slate-500">
                              {isFiled ? 'Paid:' : 'Due:'}{' '}
                            </span>
                            <span className="font-black text-slate-900">
                              ₦{(isFiled ? rec?.taxPaidNaira ?? totalTaxDue : totalTaxDue).toLocaleString()}
                            </span>
                            {penalty > 0 && !isFiled && (
                              <span className="ml-1.5 text-[10px] text-rose-600 font-semibold">
                                (+₦{penalty.toLocaleString()} fee)
                              </span>
                            )}
                          </div>
                          {!isFiled && (
                            <button
                              type="button"
                              disabled={!onFileBusinessTax}
                              onClick={() => {
                                if (!onFileBusinessTax) return;
                                showResult(
                                  onFileBusinessTax(
                                    yr,
                                    taxPayFrom,
                                    taxPayFrom === 'COMPANY_BANK' ? selectedTaxCompany?.id : undefined
                                  )
                                );
                              }}
                              className="px-3 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-[10.5px] cursor-pointer"
                            >
                              File &amp; Pay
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
