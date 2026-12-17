import React, { useState } from 'react';
import { Briefcase, Building2, Check, Home, Lock, MapPin, ShieldCheck, Store, TrendingUp, Wallet, X } from 'lucide-react';
import {
  APARTMENTS_2004_UNITS,
  HOUSE_TIERS,
  HOUSING_AGENCY_FEE_NAIRA,
  HOUSING_AGENCY_LOCATION,
  PLAYER_HOUSE_LOCATIONS,
  getParkingSlotsForHouse,
} from '../game/config';
import { AGENCY_BUSINESS_LISTINGS, AGENCY_RENTAL_LISTINGS, getRareBnbBillingMode } from '../game/economyData';
import {
  ApartmentUnitType,
  HouseTierId,
  OwnedBusinessRecord,
  OwnedPropertyRecord,
  RentedCommercialProperty,
} from '../types/game';

interface HousingAgencyModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentHomeTierIndex: number;
  apartmentUnitType?: ApartmentUnitType;
  ownedProperties?: OwnedPropertyRecord[];
  activePropertyId?: string;
  ikoyiUnlocked?: boolean;
  walletNaira: number;
  bankBalanceNaira: number;
  onRentHouse: (houseId: string, payFrom: 'WALLET' | 'BANK') => boolean;
  onBuyOrRentProperty?: (opts: {
    houseId: HouseTierId;
    unitType?: ApartmentUnitType;
    tenure: 'RENTED' | 'OWNED';
    payFrom: 'WALLET' | 'BANK';
  }) => boolean;
  onMoveIntoProperty?: (propertyId: string) => void;
  onSellProperty?: (propertyId: string) => boolean;
  ownedBusinesses?: OwnedBusinessRecord[];
  rentedCommercial?: RentedCommercialProperty[];
  onBuyBusiness?: (bizId: string, payFrom: 'WALLET' | 'BANK') => boolean;
  onRentCommercial?: (propId: string, payFrom: 'WALLET' | 'BANK') => boolean;
  onEnterBusiness2D?: (biz: {
    id: string;
    name: string;
    location: string;
    icon: string;
    kind: 'OWNED_BIZ' | 'COMMERCIAL';
    dailyIncomeNaira: number;
  }) => void;
}

const PropertyElevationArt: React.FC<{
  kind: 'STARTER' | 'BUNGALOW' | 'FLAT' | 'MANSION' | 'TOWERS_2004' | 'DUPLEX' | 'BIZ' | 'COMMERCIAL';
  accent?: string;
}> = ({ kind, accent = '#f59e0b' }) => {
  return (
    <svg
      viewBox="0 0 180 88"
      className="w-full h-24 rounded-xl bg-gradient-to-b from-slate-900 via-[#152042] to-slate-950 border border-white/10 shrink-0"
      aria-hidden="true"
    >
      {/* Horizon & lawn/pavement */}
      <rect x="0" y="68" width="180" height="20" fill="#1e293b" />
      <rect x="0" y="66" width="180" height="3" fill="#334155" />
      <circle cx="154" cy="18" r="7" fill={accent} opacity="0.22" />
      <circle cx="154" cy="18" r="4" fill="#fef08a" opacity="0.85" />

      {kind === 'STARTER' && (
        <g>
          <rect x="52" y="34" width="76" height="34" rx="2" fill="#94a3b8" />
          <polygon points="46,36 90,16 134,36" fill="#7f1d1d" />
          <rect x="82" y="46" width="16" height="22" fill="#451a03" />
          <rect x="60" y="44" width="14" height="12" fill="#fef08a" opacity="0.85" />
          <rect x="106" y="44" width="14" height="12" fill="#38bdf8" opacity="0.7" />
        </g>
      )}

      {kind === 'BUNGALOW' && (
        <g>
          <rect x="36" y="34" width="108" height="34" rx="2" fill="#e2e8f0" />
          <polygon points="30,35 90,14 150,35" fill="#1e3a8a" />
          <rect x="80" y="44" width="20" height="24" fill="#78350f" />
          <rect x="46" y="42" width="22" height="14" fill="#bae6fd" />
          <rect x="112" y="42" width="22" height="14" fill="#fef08a" />
          <rect x="36" y="62" width="108" height="6" fill="#475569" />
        </g>
      )}

      {kind === 'FLAT' && (
        <g>
          <rect x="38" y="20" width="104" height="48" rx="2" fill="#cbd5e1" />
          <rect x="34" y="17" width="112" height="5" fill={accent} />
          <rect x="34" y="41" width="112" height="3" fill="#475569" />
          <rect x="48" y="24" width="18" height="12" fill="#fef08a" />
          <rect x="81" y="24" width="18" height="12" fill="#bae6fd" />
          <rect x="114" y="24" width="18" height="12" fill="#fef08a" />
          <rect x="48" y="48" width="18" height="12" fill="#bae6fd" />
          <rect x="81" y="46" width="18" height="22" fill="#5c2b10" />
          <rect x="114" y="48" width="18" height="12" fill="#fef08a" />
        </g>
      )}

      {kind === 'MANSION' && (
        <g>
          <rect x="24" y="20" width="132" height="48" rx="2" fill="#f8fafc" />
          <polygon points="18,21 90,6 162,21" fill="#334155" />
          <rect x="74" y="38" width="32" height="30" fill="#1e293b" />
          <rect x="79" y="44" width="22" height="24" fill="#78350f" />
          <rect x="72" y="24" width="36" height="4" fill="#38bdf8" opacity="0.8" />
          {[34, 52, 114, 132].map((wx) => (
            <g key={wx}>
              <rect x={wx} y="26" width="12" height="12" fill="#fef08a" />
              <rect x={wx} y="46" width="12" height="12" fill="#bae6fd" />
            </g>
          ))}
        </g>
      )}

      {kind === 'TOWERS_2004' && (
        <g>
          <rect x="34" y="10" width="44" height="58" rx="2" fill="#e11d48" />
          <rect x="102" y="10" width="44" height="58" rx="2" fill="#be123c" />
          <rect x="78" y="48" width="24" height="20" fill="#334155" />
          {[16, 26, 36, 46].map((wy) => (
            <g key={wy}>
              <rect x="40" y={wy} width="12" height="6" fill="#fef08a" />
              <rect x="58" y={wy} width="12" height="6" fill="#bae6fd" />
              <rect x="108" y={wy} width="12" height="6" fill="#bae6fd" />
              <rect x="126" y={wy} width="12" height="6" fill="#fef08a" />
            </g>
          ))}
        </g>
      )}

      {kind === 'DUPLEX' && (
        <g>
          <rect x="28" y="22" width="70" height="46" fill="#f1f5f9" />
          <rect x="98" y="30" width="54" height="38" fill="#cbd5e1" />
          <rect x="24" y="18" width="78" height="5" fill="#0ea5e9" />
          <rect x="96" y="27" width="60" height="4" fill="#0284c7" />
          <rect x="36" y="28" width="24" height="14" fill="#bae6fd" />
          <rect x="66" y="28" width="24" height="14" fill="#fef08a" />
          <rect x="36" y="46" width="20" height="22" fill="#334155" />
          <rect x="108" y="42" width="34" height="26" fill="#1e293b" />
        </g>
      )}

      {(kind === 'BIZ' || kind === 'COMMERCIAL') && (
        <g>
          <rect x="32" y="22" width="116" height="46" rx="2" fill="#334155" />
          <rect x="28" y="18" width="124" height="12" rx="2" fill={accent} />
          <rect x="42" y="38" width="38" height="30" fill="#bae6fd" opacity="0.85" />
          <rect x="92" y="38" width="44" height="30" fill="#fef08a" opacity="0.8" />
          <rect x="82" y="38" width="6" height="30" fill="#1e293b" />
        </g>
      )}
    </svg>
  );
};

export const HousingAgencyModal: React.FC<HousingAgencyModalProps> = ({
  isOpen,
  onClose,
  currentHomeTierIndex,
  apartmentUnitType = '1BED',
  ownedProperties = [],
  activePropertyId,
  ikoyiUnlocked = false,
  walletNaira,
  bankBalanceNaira,
  onRentHouse,
  onBuyOrRentProperty,
  onMoveIntoProperty,
  onSellProperty,
  ownedBusinesses = [],
  rentedCommercial = [],
  onBuyBusiness,
  onRentCommercial,
  onEnterBusiness2D,
}) => {
  const [activeTab, setActiveTab] = useState<'HOMES' | 'BUSINESSES' | 'COMMERCIAL'>('HOMES');
  const [areaFilter, setAreaFilter] = useState<'ALL' | 'ISLAND' | 'MAINLAND'>('ALL');
  const [selected2004Unit, setSelected2004Unit] = useState<ApartmentUnitType>(apartmentUnitType || '1BED');
  const [payFrom, setPayFrom] = useState<'WALLET' | 'BANK'>(
    bankBalanceNaira >= HOUSING_AGENCY_FEE_NAIRA ? 'BANK' : 'WALLET'
  );
  const [feedback, setFeedback] = useState<string | null>(null);

  if (!isOpen) return null;

  const currentLoc = PLAYER_HOUSE_LOCATIONS[currentHomeTierIndex] || PLAYER_HOUSE_LOCATIONS[0];
  const activeBalance = payFrom === 'BANK' ? bankBalanceNaira : walletNaira;
  const canPayAgencyFee = activeBalance >= HOUSING_AGENCY_FEE_NAIRA;
  const totalMonthlyIncome =
    ownedBusinesses.reduce((sum, b) => sum + (b.monthlyIncomeNaira ?? b.dailyIncomeNaira * 30), 0) +
    rentedCommercial.reduce((sum, r) => sum + (r.monthlyIncomeNaira ?? r.dailyIncomeNaira * 30), 0);

  const getHouseArtKind = (houseId: string) => {
    if (houseId === 'APARTMENTS_2004') return 'TOWERS_2004' as const;
    if (houseId.includes('LEKKI')) return 'DUPLEX' as const;
    if (houseId.includes('IKOYI')) return 'MANSION' as const;
    if (houseId.includes('SURULERE')) return 'FLAT' as const;
    if (houseId.includes('GBAGADA')) return 'BUNGALOW' as const;
    return 'STARTER' as const;
  };

  return (
    <div
      onPointerDown={(e) => e.stopPropagation()}
      className="fixed inset-0 z-[95] bg-stone-950/92 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5 pointer-events-auto"
    >
      <div className="w-full max-w-3xl bg-stone-900 border border-amber-400/60 rounded-3xl p-4 sm:p-6 shadow-2xl space-y-4 max-h-[92vh] flex flex-col overflow-hidden">
        {/* Centered Header */}
        <div className="grid grid-cols-[2.5rem_1fr_2.5rem] items-center gap-2 shrink-0">
          <div className="w-10 h-10 rounded-2xl bg-amber-400/15 border border-amber-400/45 flex items-center justify-center text-amber-300">
            <Building2 className="w-5 h-5" />
          </div>
          <div className="text-center min-w-0">
            <div className="text-[10px] font-mono font-black text-amber-400 uppercase tracking-wider truncate">
              {HOUSING_AGENCY_LOCATION.locationName} · {HOUSING_AGENCY_LOCATION.z}m
            </div>
            <h3 className="text-base sm:text-lg font-black font-['Bungee'] text-white leading-tight truncate">
              {HOUSING_AGENCY_LOCATION.name}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-10 h-10 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-300 hover:text-white flex items-center justify-center cursor-pointer"
            aria-label="Close Housing Agency"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Centered Agency Navigation Tabs */}
        <div className="max-w-md w-full mx-auto grid grid-cols-3 gap-1.5 bg-stone-950 p-1 rounded-2xl border border-stone-800 shrink-0 text-[10.5px] font-['Bungee']">
          <button
            type="button"
            onClick={() => {
              setActiveTab('HOMES');
              setFeedback(null);
            }}
            className={`py-2 px-2 rounded-xl flex items-center justify-center gap-1.5 cursor-pointer transition ${
              activeTab === 'HOMES'
                ? 'bg-amber-400 text-stone-950'
                : 'text-stone-400 hover:text-white'
            }`}
          >
            <Home className="w-3.5 h-3.5" />
            <span>Homes</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveTab('BUSINESSES');
              setFeedback(null);
            }}
            className={`py-2 px-2 rounded-xl flex items-center justify-center gap-1.5 cursor-pointer transition ${
              activeTab === 'BUSINESSES'
                ? 'bg-emerald-400 text-stone-950'
                : 'text-stone-400 hover:text-white'
            }`}
          >
            <Briefcase className="w-3.5 h-3.5" />
            <span>Buy Biz</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveTab('COMMERCIAL');
              setFeedback(null);
            }}
            className={`py-2 px-2 rounded-xl flex items-center justify-center gap-1.5 cursor-pointer transition ${
              activeTab === 'COMMERCIAL'
                ? 'bg-sky-400 text-stone-950'
                : 'text-stone-400 hover:text-white'
            }`}
          >
            <Store className="w-3.5 h-3.5" />
            <span>Shops &amp; Offices</span>
          </button>
        </div>

        {/* Centered Payment Method & Active Portfolio Strip */}
        <div className="max-w-xl w-full mx-auto space-y-2 shrink-0">
          {(ownedBusinesses.length > 0 || rentedCommercial.length > 0) && (
            <div className="px-3.5 py-2 rounded-xl bg-emerald-950/35 border border-emerald-500/40 flex items-center justify-center gap-3 text-xs font-mono text-center">
              <span className="text-emerald-200 flex items-center gap-1.5">
                <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />
                {ownedBusinesses.length} Businesses · {rentedCommercial.length} Leases
              </span>
              <span className="text-stone-500">|</span>
              <span className="font-black text-emerald-400 tabular-nums">
                +₦{totalMonthlyIncome.toLocaleString()}/mo (30d cycle)
              </span>
            </div>
          )}

          <div className="p-3 rounded-2xl bg-stone-950/90 border border-stone-800 space-y-2">
            {activeTab === 'HOMES' && (
              <div className="text-center text-[11px] font-mono text-stone-300">
                Relocation Agency Fee:{' '}
                <strong className="text-amber-300 tabular-nums">
                  ₦{HOUSING_AGENCY_FEE_NAIRA.toLocaleString()} + 1st Month Rent
                </strong>
              </div>
            )}
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setPayFrom('WALLET')}
                className={`p-2 rounded-xl border text-center font-mono transition cursor-pointer ${
                  payFrom === 'WALLET'
                    ? 'bg-emerald-500/15 border-emerald-400 text-white'
                    : 'bg-stone-900 border-stone-800 text-stone-400 hover:text-white'
                }`}
              >
                <div className="flex items-center justify-center gap-1 text-[10px] uppercase">
                  <Wallet className="w-3 h-3 text-emerald-400" />
                  <span>Pocket Cash</span>
                </div>
                <div className="text-xs font-black text-emerald-300 tabular-nums mt-0.5">
                  ₦{walletNaira.toLocaleString()}
                </div>
              </button>
              <button
                type="button"
                onClick={() => setPayFrom('BANK')}
                className={`p-2 rounded-xl border text-center font-mono transition cursor-pointer ${
                  payFrom === 'BANK'
                    ? 'bg-sky-500/15 border-sky-400 text-white'
                    : 'bg-stone-900 border-stone-800 text-stone-400 hover:text-white'
                }`}
              >
                <div className="flex items-center justify-center gap-1 text-[10px] uppercase">
                  <Building2 className="w-3 h-3 text-sky-400" />
                  <span>Bank Transfer</span>
                </div>
                <div className="text-xs font-black text-sky-300 tabular-nums mt-0.5">
                  ₦{bankBalanceNaira.toLocaleString()}
                </div>
              </button>
            </div>
          </div>
        </div>

        {feedback && (
          <div className="max-w-xl w-full mx-auto px-3 py-2 rounded-xl bg-rose-950/70 border border-rose-500/50 text-rose-200 text-xs font-mono text-center shrink-0">
            {feedback}
          </div>
        )}

        {/* Tab Bodies */}
        <div className="flex-1 overflow-y-auto space-y-3 pr-1">
          {activeTab === 'HOMES' && (
            <>
              <div className="max-w-xl mx-auto p-3 rounded-2xl bg-stone-950 border border-emerald-500/40 text-center space-y-0.5">
                <div className="text-[10px] font-mono font-black text-emerald-400 uppercase tracking-wider">
                  Current Active Residence
                </div>
                <div className="text-sm font-black text-white">{currentLoc.title}</div>
                <div className="text-[11px] font-mono text-stone-400">
                  {currentLoc.locationName} · {currentLoc.z}m · {currentLoc.areaGroup}
                </div>
              </div>

              {/* Centered Island / Mainland Filter */}
              <div className="max-w-md mx-auto grid grid-cols-3 gap-1.5 bg-stone-950 p-1 rounded-xl border border-stone-800 text-[10.5px] font-mono font-bold">
                {(['ALL', 'ISLAND', 'MAINLAND'] as const).map((area) => (
                  <button
                    key={area}
                    type="button"
                    onClick={() => setAreaFilter(area)}
                    className={`py-1.5 rounded-lg cursor-pointer transition ${
                      areaFilter === area ? 'bg-amber-400 text-stone-950' : 'text-stone-400 hover:text-white'
                    }`}
                  >
                    {area === 'ALL' ? 'All Lagos (6)' : area === 'ISLAND' ? 'Island / 2004' : 'Mainland'}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {PLAYER_HOUSE_LOCATIONS.filter((l) => areaFilter === 'ALL' || l.areaGroup === areaFilter).map((loc) => {
                  const tier = HOUSE_TIERS.find((t) => t.id === loc.houseId) || HOUSE_TIERS[loc.tierIndex];
                  const is2004 = loc.houseId === 'APARTMENTS_2004';
                  const unitSpec = is2004
                    ? APARTMENTS_2004_UNITS.find((u) => u.unitType === selected2004Unit) || APARTMENTS_2004_UNITS[0]
                    : null;
                  const monthlyRent = unitSpec ? unitSpec.monthlyRentNaira : (tier?.rentCost || 10000);
                  const salePrice = unitSpec ? unitSpec.salePriceNaira : (tier?.purchaseCost || 0);
                  const freeParking = getParkingSlotsForHouse(
                    loc.houseId,
                    is2004 ? selected2004Unit : undefined
                  );
                  const matchingProp = ownedProperties.find(
                    (p) =>
                      p.houseId === loc.houseId &&
                      (!is2004 || p.unitType === selected2004Unit)
                  );
                  const isCurrent =
                    loc.tierIndex === currentHomeTierIndex &&
                    (!is2004 || apartmentUnitType === selected2004Unit || matchingProp?.id === activePropertyId);
                  const rentMoveCost = loc.tierIndex === 0 ? 0 : HOUSING_AGENCY_FEE_NAIRA + monthlyRent;
                  const artKind = getHouseArtKind(loc.houseId);
                  const isIkoyiLocked = loc.houseId === 'IKOYI_DUPLEX' && !ikoyiUnlocked;

                  return (
                    <div
                      key={loc.houseId}
                      className={`p-3.5 rounded-2xl border flex flex-col justify-between gap-3 ${
                        isCurrent
                          ? 'bg-emerald-950/30 border-emerald-400/65'
                          : isIkoyiLocked
                            ? 'bg-stone-950/80 border-amber-500/35'
                            : is2004
                              ? 'bg-rose-950/20 border-rose-500/45'
                              : 'bg-stone-950 border-stone-800'
                      }`}
                    >
                      <div className="space-y-2.5">
                        <PropertyElevationArt kind={artKind} accent={is2004 ? '#f43f5e' : '#f59e0b'} />

                        <div className="text-center space-y-0.5">
                          <div className="text-[10px] font-mono uppercase tracking-wider text-amber-300">
                            {loc.areaGroup} · {loc.z}m
                          </div>
                          <h4 className="text-sm font-black text-white">{loc.title}</h4>
                          <div className="text-[11px] font-mono text-stone-400 flex items-center justify-center gap-1">
                            <MapPin className="w-3 h-3 text-amber-400/80 shrink-0" />
                            <span className="truncate">{loc.locationName}</span>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-2 text-center bg-stone-900/90 border border-stone-800 rounded-xl p-2 font-mono">
                          <div>
                            <div className="text-[9px] text-stone-400 uppercase">Monthly Rent</div>
                            <div className="text-xs font-black text-amber-300 tabular-nums">
                              ₦{monthlyRent.toLocaleString()}/mo
                            </div>
                          </div>
                          <div>
                            <div className="text-[9px] text-stone-400 uppercase">Outright Buy</div>
                            <div className="text-xs font-black text-emerald-300 tabular-nums">
                              {salePrice > 0 ? `₦${(salePrice / 1_000_000).toFixed(0)}M` : 'Rent Only'}
                            </div>
                          </div>
                        </div>

                        {is2004 && (
                          <div className="space-y-1.5 bg-stone-900/90 p-2 rounded-xl border border-stone-800 text-center">
                            <div className="text-[9px] font-mono font-bold text-rose-300 uppercase">
                              2004 Towers Unit Size
                            </div>
                            <div className="grid grid-cols-4 gap-1">
                              {APARTMENTS_2004_UNITS.map((u) => (
                                <button
                                  key={u.unitType}
                                  type="button"
                                  onClick={() => setSelected2004Unit(u.unitType)}
                                  className={`py-1.5 px-1 rounded-lg text-[9.5px] font-mono font-bold border cursor-pointer transition ${
                                    selected2004Unit === u.unitType
                                      ? 'bg-rose-500 border-rose-300 text-white'
                                      : 'bg-stone-950 border-stone-800 text-stone-300 hover:border-stone-600'
                                  }`}
                                >
                                  <div>{u.unitType}</div>
                                  <div className="text-[8px] opacity-85">₦{(u.monthlyRentNaira / 1_000_000).toFixed(2)}M</div>
                                </button>
                              ))}
                            </div>
                            {unitSpec && (
                              <div className="text-[10px] text-stone-300 font-mono">
                                {unitSpec.yearlyRangeLabel} · rareBnB ₦{unitSpec.rareBnbNightlyRateNaira.toLocaleString()}/nt
                              </div>
                            )}
                          </div>
                        )}

                        <div className="text-center text-[10.5px] font-mono text-stone-300 pt-0.5">
                          <span className="inline-flex items-center gap-1 text-emerald-300">
                            <ShieldCheck className="w-3 h-3" />
                            Comfort {tier?.comfortRating ?? 85}%
                          </span>
                          {freeParking > 0 && <span> · {freeParking} Free Parking</span>}
                          {loc.tierIndex >= 2 && (
                            <span className="text-rose-300">
                              {' '}
                              · rareBnB:{' '}
                              {getRareBnbBillingMode(loc.houseId, is2004 ? selected2004Unit : undefined) === 'MONTHLY'
                                ? 'MONTHLY'
                                : 'PER NIGHT'}
                            </span>
                          )}
                        </div>
                      </div>

                      {isIkoyiLocked && (
                        <div className="px-2.5 py-2 rounded-xl bg-amber-500/10 border border-amber-400/40 text-amber-200 text-[10px] font-mono flex items-center justify-center gap-1.5 text-center">
                          <Lock className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                          <span>IKOYI LOCKED · Meet Alhaji Bangote at Bangote Refinery (11,260m)</span>
                        </div>
                      )}

                      <div className="flex items-center justify-center gap-2 pt-2.5 border-t border-stone-800/80 flex-wrap">
                        {isIkoyiLocked ? (
                          <span className="px-3 py-1.5 rounded-xl bg-stone-900 border border-amber-500/35 text-amber-300 text-[10px] font-mono font-black flex items-center gap-1.5">
                            <Lock className="w-3 h-3" />
                            Locked · Meet Bangote
                          </span>
                        ) : (
                          <>
                            {matchingProp && !isCurrent && onMoveIntoProperty && (
                              <button
                                type="button"
                                onClick={() => {
                                  onMoveIntoProperty(matchingProp.id);
                                  onClose();
                                }}
                                className="px-3 py-1.5 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-stone-950 font-['Bungee'] text-[10px] cursor-pointer"
                              >
                                Live Inside
                              </button>
                            )}
                            {matchingProp && matchingProp.tenure === 'OWNED' && !isCurrent && onSellProperty && (
                              <button
                                type="button"
                                onClick={() => {
                                  setFeedback(null);
                                  onSellProperty(matchingProp.id);
                                }}
                                className="px-3 py-1.5 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 border border-rose-400/60 text-rose-300 font-['Bungee'] text-[9.5px] cursor-pointer"
                              >
                                SELL HOUSE (-30% LOSS) · ₦
                                {Math.round((matchingProp.purchasePriceNaira || salePrice) * 0.7).toLocaleString()}
                              </button>
                            )}
                            {isCurrent ? (
                              <span className="px-3 py-1.5 rounded-xl bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 text-[10px] font-mono font-black flex items-center gap-1">
                                <Check className="w-3 h-3" />
                                CURRENTLY LIVING HERE
                              </span>
                            ) : (
                              <>
                                <button
                                  type="button"
                                  disabled={onBuyOrRentProperty ? activeBalance < rentMoveCost : !canPayAgencyFee}
                                  onClick={() => {
                                    setFeedback(null);
                                    const ok = onBuyOrRentProperty
                                      ? onBuyOrRentProperty({
                                          houseId: loc.houseId,
                                          unitType: is2004 ? selected2004Unit : undefined,
                                          tenure: 'RENTED',
                                          payFrom,
                                        })
                                      : onRentHouse(loc.houseId, payFrom);
                                    if (ok) {
                                      onClose();
                                    } else {
                                      setFeedback(
                                        `Need ₦${rentMoveCost.toLocaleString()} (Agency fee + 1st Month Rent) in ${
                                          payFrom === 'BANK' ? 'Bank Account' : 'Pocket Cash'
                                        }!`
                                      );
                                    }
                                  }}
                                  className={`px-3 py-1.5 rounded-xl font-['Bungee'] text-[9.5px] transition shrink-0 ${
                                    (onBuyOrRentProperty ? activeBalance >= rentMoveCost : canPayAgencyFee)
                                      ? 'bg-amber-400 hover:bg-amber-300 text-stone-950 cursor-pointer active:scale-95'
                                      : 'bg-stone-800 text-stone-500 cursor-not-allowed'
                                  }`}
                                >
                                  RENT ₦{monthlyRent.toLocaleString()}
                                </button>

                                {salePrice > 0 && onBuyOrRentProperty && !(matchingProp?.tenure === 'OWNED') && (
                                  <button
                                    type="button"
                                    disabled={activeBalance < salePrice}
                                    onClick={() => {
                                      setFeedback(null);
                                      const ok = onBuyOrRentProperty({
                                        houseId: loc.houseId,
                                        unitType: is2004 ? selected2004Unit : undefined,
                                        tenure: 'OWNED',
                                        payFrom,
                                      });
                                      if (ok) {
                                        onClose();
                                      } else {
                                        setFeedback(
                                          `Need ₦${salePrice.toLocaleString()} in ${
                                            payFrom === 'BANK' ? 'Bank Account' : 'Pocket Cash'
                                          } to buy outright!`
                                        );
                                      }
                                    }}
                                    className={`px-3 py-1.5 rounded-xl font-['Bungee'] text-[9.5px] transition shrink-0 ${
                                      activeBalance >= salePrice
                                        ? 'bg-emerald-400 hover:bg-emerald-300 text-stone-950 cursor-pointer active:scale-95'
                                        : 'bg-stone-800 text-stone-500 cursor-not-allowed'
                                    }`}
                                  >
                                    BUY ₦{(salePrice / 1_000_000).toFixed(0)}M
                                  </button>
                                )}
                              </>
                            )}
                          </>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}

          {activeTab === 'BUSINESSES' && (
            <>
              <div className="max-w-xl mx-auto p-2.5 rounded-xl bg-stone-950 border border-emerald-500/30 text-center text-[11px] text-stone-300">
                Buy Lagos businesses outright — rent an office &amp; hire NPC staff, then walk inside to run sales &amp; earn profit per sale (no passive payouts).
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {AGENCY_BUSINESS_LISTINGS.map((biz) => {
                  const isOwned = ownedBusinesses.some((b) => b.id === biz.id);
                  const canAfford = activeBalance >= biz.purchasePriceNaira;
                  const monthlyBizIncome = biz.monthlyIncomeNaira ?? biz.dailyIncomeNaira * 30;
                  return (
                    <div
                      key={biz.id}
                      className={`p-3.5 rounded-2xl border flex flex-col justify-between gap-3 ${
                        isOwned ? 'bg-emerald-950/30 border-emerald-400/60' : 'bg-stone-950 border-stone-800'
                      }`}
                    >
                      <div className="space-y-2.5 text-center">
                        <PropertyElevationArt kind="BIZ" accent="#10b981" />
                        <div>
                          <div className="text-sm font-black text-white">{biz.icon} {biz.name}</div>
                          <div className="text-[10.5px] font-mono text-stone-400 mt-0.5">{biz.location}</div>
                          <p className="text-[11px] text-stone-300 mt-1.5 leading-snug">{biz.description}</p>
                        </div>
                        <div className="grid grid-cols-2 gap-2 bg-stone-900 rounded-xl p-2 font-mono tabular-nums">
                          <div>
                            <div className="text-[9px] text-stone-400 uppercase">Purchase Price</div>
                            <div className="text-xs font-black text-amber-300">₦{biz.purchasePriceNaira.toLocaleString()}</div>
                          </div>
                          <div>
                            <div className="text-[9px] text-stone-400 uppercase">Est. Sale Profit</div>
                            <div className="text-xs font-black text-emerald-400">+₦{Math.round(Math.max(20_000, biz.dailyIncomeNaira * 0.7)).toLocaleString()}/sale</div>
                          </div>
                        </div>
                        <div className="text-[9.5px] font-mono text-amber-300/90">
                          Requires Office + NPC Staff · 5 BTC washes/mo max
                        </div>
                      </div>

                      <div className="flex items-center justify-center gap-2 pt-2 border-t border-stone-800/80">
                        {isOwned ? (
                          <>
                            <span className="px-2.5 py-1.5 rounded-xl bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 text-[10px] font-mono font-black">
                              OWNED ✓
                            </span>
                            {onEnterBusiness2D && (
                              <button
                                type="button"
                                onClick={() =>
                                  onEnterBusiness2D({
                                    id: biz.id,
                                    name: biz.name,
                                    location: biz.location,
                                    icon: biz.icon,
                                    kind: 'OWNED_BIZ',
                                    dailyIncomeNaira: biz.dailyIncomeNaira,
                                  })
                                }
                                className="flex-1 py-1.5 px-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-stone-950 font-['Bungee'] text-[10px] cursor-pointer"
                              >
                                🚶 Walk Inside 2D
                              </button>
                            )}
                          </>
                        ) : (
                          <button
                            type="button"
                            disabled={!canAfford || !onBuyBusiness}
                            onClick={() => {
                              setFeedback(null);
                              if (!onBuyBusiness) return;
                              const ok = onBuyBusiness(biz.id, payFrom);
                              if (!ok) {
                                setFeedback(`Need ₦${biz.purchasePriceNaira.toLocaleString()} in ${payFrom === 'BANK' ? 'Bank' : 'Cash'}!`);
                              }
                            }}
                            className={`w-full py-2 rounded-xl font-['Bungee'] text-[10px] ${
                              canAfford && onBuyBusiness
                                ? 'bg-emerald-400 hover:bg-emerald-300 text-stone-950 cursor-pointer'
                                : 'bg-stone-800 text-stone-500 cursor-not-allowed'
                            }`}
                          >
                            BUY BUSINESS · ₦{biz.purchasePriceNaira.toLocaleString()}
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}

          {activeTab === 'COMMERCIAL' && (
            <>
              <div className="max-w-xl mx-auto p-2.5 rounded-xl bg-stone-950 border border-sky-500/30 text-center text-[11px] text-stone-300">
                Lease shops &amp; commercial suites (30-day cycle) — pair with an office &amp; NPC staff, then walk inside to execute sales &amp; wash funds.
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {AGENCY_RENTAL_LISTINGS.map((prop) => {
                  const isRented = rentedCommercial.some((r) => r.id === prop.id);
                  const canAfford = activeBalance >= prop.monthlyRentNaira;
                  const monthlyCommIncome = prop.monthlyIncomeNaira ?? prop.dailyIncomeNaira * 30;
                  return (
                    <div
                      key={prop.id}
                      className={`p-3.5 rounded-2xl border flex flex-col justify-between gap-3 ${
                        isRented ? 'bg-sky-950/30 border-sky-400/60' : 'bg-stone-950 border-stone-800'
                      }`}
                    >
                      <div className="space-y-2.5 text-center">
                        <PropertyElevationArt kind="COMMERCIAL" accent="#38bdf8" />
                        <div>
                          <div className="text-[10px] font-mono font-bold text-sky-300 uppercase">{prop.kind}</div>
                          <div className="text-sm font-black text-white mt-0.5">{prop.icon} {prop.name}</div>
                          <div className="text-[10.5px] font-mono text-stone-400">{prop.location}</div>
                          <p className="text-[11px] text-stone-300 mt-1.5 leading-snug">{prop.description}</p>
                        </div>
                        <div className="grid grid-cols-2 gap-2 bg-stone-900 rounded-xl p-2 font-mono tabular-nums">
                          <div>
                            <div className="text-[9px] text-stone-400 uppercase">Monthly Rent</div>
                            <div className="text-xs font-black text-sky-300">₦{prop.monthlyRentNaira.toLocaleString()}/mo</div>
                          </div>
                          <div>
                            <div className="text-[9px] text-stone-400 uppercase">Est. Sale Profit</div>
                            <div className="text-xs font-black text-emerald-400">+₦{Math.round(Math.max(20_000, prop.dailyIncomeNaira * 0.7)).toLocaleString()}/sale</div>
                          </div>
                        </div>
                        <div className="text-[9.5px] font-mono text-amber-300/90">
                          Requires Office + NPC Staff · 5 BTC washes/mo max
                        </div>
                      </div>

                      <div className="flex items-center justify-center gap-2 pt-2 border-t border-stone-800/80">
                        {isRented ? (
                          <>
                            <span className="px-2.5 py-1.5 rounded-xl bg-sky-500/20 border border-sky-400/40 text-sky-300 text-[10px] font-mono font-black">
                              ACTIVE LEASE ✓
                            </span>
                            {onEnterBusiness2D && (
                              <button
                                type="button"
                                onClick={() =>
                                  onEnterBusiness2D({
                                    id: prop.id,
                                    name: prop.name,
                                    location: prop.location,
                                    icon: prop.icon,
                                    kind: 'COMMERCIAL',
                                    dailyIncomeNaira: prop.dailyIncomeNaira,
                                  })
                                }
                                className="flex-1 py-1.5 px-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-stone-950 font-['Bungee'] text-[10px] cursor-pointer"
                              >
                                🚶 Walk Inside 2D
                              </button>
                            )}
                          </>
                        ) : (
                          <button
                            type="button"
                            disabled={!canAfford || !onRentCommercial}
                            onClick={() => {
                              setFeedback(null);
                              if (!onRentCommercial) return;
                              const ok = onRentCommercial(prop.id, payFrom);
                              if (!ok) {
                                setFeedback(`Need ₦${prop.monthlyRentNaira.toLocaleString()} in ${payFrom === 'BANK' ? 'Bank' : 'Cash'}!`);
                              }
                            }}
                            className={`w-full py-2 rounded-xl font-['Bungee'] text-[10px] ${
                              canAfford && onRentCommercial
                                ? 'bg-sky-400 hover:bg-sky-300 text-stone-950 cursor-pointer'
                                : 'bg-stone-800 text-stone-500 cursor-not-allowed'
                            }`}
                          >
                            LEASE NOW · ₦{prop.monthlyRentNaira.toLocaleString()}
                          </button>
                        )}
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

