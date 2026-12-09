import React, { useState } from 'react';
import { Briefcase, Building2, Check, Home, MapPin, ShieldCheck, Store, TrendingUp, Wallet, X } from 'lucide-react';
import {
  APARTMENTS_2004_UNITS,
  HOUSE_TIERS,
  HOUSING_AGENCY_FEE_NAIRA,
  HOUSING_AGENCY_LOCATION,
  PLAYER_HOUSE_LOCATIONS,
  getParkingSlotsForHouse,
} from '../game/config';
import { AGENCY_BUSINESS_LISTINGS, AGENCY_RENTAL_LISTINGS } from '../game/economyData';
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
  ownedBusinesses?: OwnedBusinessRecord[];
  rentedCommercial?: RentedCommercialProperty[];
  onBuyBusiness?: (bizId: string, payFrom: 'WALLET' | 'BANK') => boolean;
  onRentCommercial?: (propId: string, payFrom: 'WALLET' | 'BANK') => boolean;
}

export const HousingAgencyModal: React.FC<HousingAgencyModalProps> = ({
  isOpen,
  onClose,
  currentHomeTierIndex,
  apartmentUnitType = '1BED',
  ownedProperties = [],
  activePropertyId,
  walletNaira,
  bankBalanceNaira,
  onRentHouse,
  onBuyOrRentProperty,
  onMoveIntoProperty,
  ownedBusinesses = [],
  rentedCommercial = [],
  onBuyBusiness,
  onRentCommercial,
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
  const totalDailyIncome =
    ownedBusinesses.reduce((sum, b) => sum + b.dailyIncomeNaira, 0) +
    rentedCommercial.reduce((sum, r) => sum + r.dailyIncomeNaira, 0);

  return (
    <div
      onPointerDown={(e) => e.stopPropagation()}
      className="fixed inset-0 z-[95] bg-stone-950/92 flex items-center justify-center p-4 pointer-events-auto"
    >
      <div className="w-full max-w-lg bg-stone-900 border-2 border-amber-400/80 rounded-3xl p-5 shadow-2xl space-y-3.5 max-h-[90vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-11 h-11 rounded-2xl bg-amber-400/15 border border-amber-400/50 flex items-center justify-center text-amber-300 shrink-0">
              <Building2 className="w-6 h-6" />
            </div>
            <div className="min-w-0">
              <div className="text-[10px] font-mono font-black text-amber-400 uppercase tracking-wider truncate">
                {HOUSING_AGENCY_LOCATION.locationName} ({HOUSING_AGENCY_LOCATION.z}m)
              </div>
              <h3 className="text-base font-black font-['Bungee'] text-white leading-tight truncate">
                {HOUSING_AGENCY_LOCATION.name}
              </h3>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-300 hover:text-white cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Agency Tabs */}
        <div className="grid grid-cols-3 gap-1.5 bg-stone-950 p-1 rounded-2xl border border-stone-800 shrink-0 text-[10px] font-['Bungee']">
          <button
            type="button"
            onClick={() => {
              setActiveTab('HOMES');
              setFeedback(null);
            }}
            className={`py-2 px-2 rounded-xl flex items-center justify-center gap-1 cursor-pointer transition ${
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
            className={`py-2 px-2 rounded-xl flex items-center justify-center gap-1 cursor-pointer transition ${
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
            className={`py-2 px-2 rounded-xl flex items-center justify-center gap-1 cursor-pointer transition ${
              activeTab === 'COMMERCIAL'
                ? 'bg-sky-400 text-stone-950'
                : 'text-stone-400 hover:text-white'
            }`}
          >
            <Store className="w-3.5 h-3.5" />
            <span>Shops/Offices</span>
          </button>
        </div>

        {/* Portfolio Summary Strip */}
        {(ownedBusinesses.length > 0 || rentedCommercial.length > 0) && (
          <div className="px-3 py-2 rounded-xl bg-emerald-950/35 border border-emerald-500/40 flex items-center justify-between text-xs font-mono shrink-0">
            <span className="text-emerald-200 flex items-center gap-1.5">
              <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />
              {ownedBusinesses.length} Biz · {rentedCommercial.length} Leases
            </span>
            <span className="font-black text-emerald-400">
              +₦{totalDailyIncome.toLocaleString()}/day passive
            </span>
          </div>
        )}

        {/* Payment Method */}
        <div className="p-3 rounded-2xl bg-stone-950/90 border border-stone-800 space-y-2 shrink-0">
          {activeTab === 'HOMES' && (
            <div className="flex items-center justify-between text-[11px] font-mono">
              <span className="text-stone-400">Relocation Agency Fee (Rent):</span>
              <span className="font-black text-amber-300">₦{HOUSING_AGENCY_FEE_NAIRA.toLocaleString()} + 1st Month</span>
            </div>
          )}
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setPayFrom('WALLET')}
              className={`p-2 rounded-xl border text-left font-mono transition cursor-pointer ${
                payFrom === 'WALLET'
                  ? 'bg-emerald-500/15 border-emerald-400 text-white'
                  : 'bg-stone-900 border-stone-800 text-stone-400 hover:text-white'
              }`}
            >
              <div className="flex items-center gap-1 text-[10px] uppercase">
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
              className={`p-2 rounded-xl border text-left font-mono transition cursor-pointer ${
                payFrom === 'BANK'
                  ? 'bg-sky-500/15 border-sky-400 text-white'
                  : 'bg-stone-900 border-stone-800 text-stone-400 hover:text-white'
              }`}
            >
              <div className="flex items-center gap-1 text-[10px] uppercase">
                <Building2 className="w-3 h-3 text-sky-400" />
                <span>Bank Transfer</span>
              </div>
              <div className="text-xs font-black text-sky-300 tabular-nums mt-0.5">
                ₦{bankBalanceNaira.toLocaleString()}
              </div>
            </button>
          </div>
        </div>

        {feedback && (
          <div className="px-3 py-2 rounded-xl bg-rose-950/70 border border-rose-500/50 text-rose-200 text-xs font-mono shrink-0">
            {feedback}
          </div>
        )}

        {/* Tab Bodies */}
        <div className="flex-1 overflow-y-auto space-y-2.5 pr-1">
          {activeTab === 'HOMES' && (
            <>
              <div className="p-3 rounded-2xl bg-stone-950 border border-emerald-500/35 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-[9px] font-mono font-black text-emerald-400 uppercase">
                    Current Active Residence
                  </div>
                  <div className="text-xs font-bold text-white truncate">{currentLoc.title}</div>
                  <div className="text-[10px] font-mono text-stone-400 truncate">
                    {currentLoc.locationName} · {currentLoc.z}m ({currentLoc.areaGroup})
                  </div>
                </div>
                <span className="px-2 py-1 rounded-lg bg-emerald-500/20 text-emerald-300 text-[10px] font-mono font-black shrink-0">
                  LIVE IN
                </span>
              </div>

              {/* Island / Mainland Filter Pills */}
              <div className="grid grid-cols-3 gap-1.5 bg-stone-950 p-1 rounded-xl border border-stone-800 text-[10px] font-mono font-bold">
                {(['ALL', 'ISLAND', 'MAINLAND'] as const).map((area) => (
                  <button
                    key={area}
                    type="button"
                    onClick={() => setAreaFilter(area)}
                    className={`py-1.5 rounded-lg cursor-pointer transition ${
                      areaFilter === area ? 'bg-amber-400 text-stone-950' : 'text-stone-400 hover:text-white'
                    }`}
                  >
                    {area === 'ALL' ? 'All Lagos (6 Estates)' : area === 'ISLAND' ? '🏝️ Island / 2004' : '🚌 Mainland'}
                  </button>
                ))}
              </div>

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

                return (
                  <div
                    key={loc.houseId}
                    className={`p-3 rounded-2xl border space-y-2.5 ${
                      isCurrent
                        ? 'bg-emerald-950/35 border-emerald-400/60'
                        : is2004
                          ? 'bg-rose-950/20 border-rose-500/45'
                          : 'bg-stone-950 border-stone-800'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <Home className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                          <span className="text-xs font-black text-white">{loc.title}</span>
                          <span
                            className={`text-[9px] font-mono px-1.5 py-0.5 rounded font-bold ${
                              loc.areaGroup === 'ISLAND'
                                ? 'bg-cyan-500/20 text-cyan-300'
                                : 'bg-stone-800 text-stone-300'
                            }`}
                          >
                            {loc.areaGroup}
                          </span>
                        </div>
                        <div className="flex items-center gap-1 text-[10px] font-mono text-stone-400 mt-0.5">
                          <MapPin className="w-3 h-3 text-amber-400/80 shrink-0" />
                          <span className="truncate">
                            {loc.locationName} · {loc.z}m
                          </span>
                        </div>
                      </div>
                      <div className="text-right font-mono shrink-0">
                        <div className="text-[9px] text-stone-400 uppercase">Monthly Rent</div>
                        <div className="text-xs font-black text-amber-300">
                          ₦{monthlyRent.toLocaleString()}/mo
                        </div>
                        {salePrice > 0 && (
                          <div className="text-[9px] text-emerald-300">
                            Buy: ₦{(salePrice / 1_000_000).toFixed(0)}M
                          </div>
                        )}
                      </div>
                    </div>

                    {/* 2004 Apartments Unit Tier Selector (1-Bed to 4-Bed Maisonette) */}
                    {is2004 && (
                      <div className="space-y-1.5 bg-stone-900/90 p-2 rounded-xl border border-stone-800">
                        <div className="text-[9px] font-mono font-bold text-rose-300 uppercase">
                          Select 2004 Apartments Floorplan (14-Floor Towers · Outside Lekki Toll Gate):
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
                          <div className="text-[10px] text-stone-300 flex items-center justify-between pt-0.5 font-mono">
                            <span>{unitSpec.yearlyRangeLabel} · Sale ₦{(unitSpec.salePriceNaira / 1_000_000).toFixed(0)}M</span>
                            <span className="text-rose-300 font-bold">rareBnB: ₦{unitSpec.rareBnbNightlyRateNaira.toLocaleString()}/n</span>
                          </div>
                        )}
                      </div>
                    )}

                    <div className="flex items-center flex-wrap gap-1.5 text-[9.5px] font-mono">
                      <span className="px-2 py-0.5 rounded bg-stone-900 border border-stone-800 text-stone-300 flex items-center gap-1">
                        <ShieldCheck className="w-3 h-3 text-emerald-400" />
                        Comfort {tier?.comfortRating ?? 85}%
                      </span>
                      {freeParking > 0 && (
                        <span className="px-2 py-0.5 rounded bg-emerald-500/15 border border-emerald-400/40 text-emerald-300 font-bold">
                          🅿️ {freeParking} FREE PARKING{freeParking > 1 ? 'S' : ''}
                        </span>
                      )}
                      {loc.tierIndex >= 2 && (
                        <span className="px-2 py-0.5 rounded bg-rose-500/15 border border-rose-400/40 text-rose-300 font-bold">
                          🛏️ rareBnB Ready
                        </span>
                      )}
                    </div>

                    <div className="flex items-center justify-end gap-2 pt-1 border-t border-stone-800/80 flex-wrap">
                      {matchingProp && !isCurrent && onMoveIntoProperty && (
                        <button
                          type="button"
                          onClick={() => {
                            onMoveIntoProperty(matchingProp.id);
                            onClose();
                          }}
                          className="px-2.5 py-1.5 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-stone-950 font-['Bungee'] text-[10px] cursor-pointer"
                        >
                          🏠 LIVE INSIDE
                        </button>
                      )}
                      {isCurrent ? (
                        <span className="px-2.5 py-1 rounded-lg bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 text-[10px] font-mono font-black flex items-center gap-1">
                          <Check className="w-3 h-3" />
                          LIVING HERE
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
                            className={`px-2.5 py-1.5 rounded-xl font-['Bungee'] text-[9.5px] transition shrink-0 ${
                              (onBuyOrRentProperty ? activeBalance >= rentMoveCost : canPayAgencyFee)
                                ? 'bg-amber-400 hover:bg-amber-300 text-stone-950 cursor-pointer active:scale-95'
                                : 'bg-stone-800 text-stone-500 cursor-not-allowed'
                            }`}
                          >
                            RENT MONTHLY (₦{monthlyRent.toLocaleString()})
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
                              className={`px-2.5 py-1.5 rounded-xl font-['Bungee'] text-[9.5px] transition shrink-0 ${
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
                    </div>
                  </div>
                );
              })}
            </>
          )}

          {activeTab === 'BUSINESSES' && (
            <>
              <div className="p-2.5 rounded-xl bg-stone-950 border border-emerald-500/30 text-[11px] text-stone-300">
                Buy outright Lagos businesses — daily net profit deposits straight into your bank every morning rollover.
              </div>
              {AGENCY_BUSINESS_LISTINGS.map((biz) => {
                const isOwned = ownedBusinesses.some((b) => b.id === biz.id);
                const canAfford = activeBalance >= biz.purchasePriceNaira;
                return (
                  <div
                    key={biz.id}
                    className={`p-3.5 rounded-2xl border space-y-2 ${
                      isOwned ? 'bg-emerald-950/30 border-emerald-400/60' : 'bg-stone-950 border-stone-800'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-start gap-2.5 min-w-0">
                        <span className="text-2xl shrink-0">{biz.icon}</span>
                        <div className="min-w-0">
                          <div className="text-xs font-black text-white truncate">{biz.name}</div>
                          <div className="text-[10px] font-mono text-stone-400 truncate">📍 {biz.location}</div>
                          <div className="text-[11px] text-stone-300 mt-1 leading-snug">{biz.description}</div>
                        </div>
                      </div>
                      <div className="text-right font-mono shrink-0">
                        <div className="text-[9px] text-stone-400">Daily Profit</div>
                        <div className="text-xs font-black text-emerald-400">
                          +₦{biz.dailyIncomeNaira.toLocaleString()}/d
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t border-stone-800/80">
                      <span className="text-xs font-mono font-black text-amber-300">
                        Price: ₦{biz.purchasePriceNaira.toLocaleString()}
                      </span>
                      {isOwned ? (
                        <span className="px-2.5 py-1 rounded-lg bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 text-[10px] font-mono font-black">
                          OWNED ✓
                        </span>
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
                          className={`px-3 py-1.5 rounded-xl font-['Bungee'] text-[10px] ${
                            canAfford && onBuyBusiness
                              ? 'bg-emerald-400 hover:bg-emerald-300 text-stone-950 cursor-pointer'
                              : 'bg-stone-800 text-stone-500 cursor-not-allowed'
                          }`}
                        >
                          BUY BUSINESS
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </>
          )}

          {activeTab === 'COMMERCIAL' && (
            <>
              <div className="p-2.5 rounded-xl bg-stone-950 border border-sky-500/30 text-[11px] text-stone-300">
                Lease shops &amp; serviced offices on a 30-day cycle and collect daily sublet &amp; trading profit.
              </div>
              {AGENCY_RENTAL_LISTINGS.map((prop) => {
                const isRented = rentedCommercial.some((r) => r.id === prop.id);
                const canAfford = activeBalance >= prop.monthlyRentNaira;
                return (
                  <div
                    key={prop.id}
                    className={`p-3.5 rounded-2xl border space-y-2 ${
                      isRented ? 'bg-sky-950/30 border-sky-400/60' : 'bg-stone-950 border-stone-800'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-start gap-2.5 min-w-0">
                        <span className="text-2xl shrink-0">{prop.icon}</span>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="text-xs font-black text-white truncate">{prop.name}</span>
                            <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-sky-500/20 text-sky-300 font-bold">
                              {prop.kind}
                            </span>
                          </div>
                          <div className="text-[10px] font-mono text-stone-400 truncate">📍 {prop.location}</div>
                          <div className="text-[11px] text-stone-300 mt-1 leading-snug">{prop.description}</div>
                        </div>
                      </div>
                      <div className="text-right font-mono shrink-0">
                        <div className="text-[9px] text-stone-400">Daily Return</div>
                        <div className="text-xs font-black text-emerald-400">
                          +₦{prop.dailyIncomeNaira.toLocaleString()}/d
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t border-stone-800/80">
                      <span className="text-xs font-mono font-black text-sky-300">
                        Rent: ₦{prop.monthlyRentNaira.toLocaleString()}/mo
                      </span>
                      {isRented ? (
                        <span className="px-2.5 py-1 rounded-lg bg-sky-500/20 border border-sky-400/40 text-sky-300 text-[10px] font-mono font-black">
                          ACTIVE LEASE ✓
                        </span>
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
                          className={`px-3 py-1.5 rounded-xl font-['Bungee'] text-[10px] ${
                            canAfford && onRentCommercial
                              ? 'bg-sky-400 hover:bg-sky-300 text-stone-950 cursor-pointer'
                              : 'bg-stone-800 text-stone-500 cursor-not-allowed'
                          }`}
                        >
                          LEASE NOW
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

