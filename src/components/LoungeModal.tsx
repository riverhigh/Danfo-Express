import React, { useState, useMemo } from 'react';
import { NAIJA_RICH_LIST_BILLIONAIRES } from '../game/config';

import { X, Sparkles, Music, Beer, Utensils, Bath, Users, ShieldCheck, Flame, Download, CheckCircle2, Laptop, Wine, MessageCircle } from 'lucide-react';

import {
  CrimePathChoice,
  CryptoPaymentSource,
  CryptoSymbol,
  GameState,
  LaptopTier,
  NaijaVestPortfolio,
  SupplierErrandState,
  WireIntroStatus,
} from '../types/game';

import {
  HACKED_RIG_DAILY_LIMIT,
  HACKED_RIG_MONTHLY_LIMIT,
  HACKED_RIG_PRICE_USD,
  MARKET_ASSET_MAP,
  MUILOX_LOUNGE_NPCS,
  MUILOX_VIP_TABLES,
  MuiloxLoungeNpc,
  MuiloxVipTableSpec,
  NAIJAVEST_CRYPTO,
  WIRE_COLE_HACKED_RIG_MILESTONE_USD,
  WIRE_COLE_MILESTONE_USD,
  WIRE_NPC_INFO,
  btcToUsd,
  getLiveUsdNgnRate,
} from '../game/naijaVestAndUnderground';

export interface LoungeMenuItem {
  id: string;
  category: 'PALM_WINE' | 'BEER' | 'GRILL' | 'RESTROOM';
  name: string;
  subtitle: string;
  icon: string;
  priceNaira: number;
  effects: {
    fun?: number;
    social?: number;
    hunger?: number;
    energy?: number;
    hygiene?: number;
    bladder?: number;
    setBladderTo?: number;
  };
  effectSummary: string;
}

export const LOUNGE_MENU_ITEMS: LoungeMenuItem[] = [
  {
    id: 'lounge-calabash-palmwine',
    category: 'PALM_WINE',
    name: 'Fresh Palm Wine (Nsukka Calabash)',
    subtitle: 'Sweet white tapped morning palm wine served ice-cold in a clay calabash',
    icon: '🥥',
    priceNaira: 1200,
    effects: { fun: 34, social: 24, energy: 10, bladder: -14 },
    effectSummary: '+34 Fun · +24 Social · +10 Energy · -14 Bladder',
  },
  {
    id: 'lounge-keg-palmwine',
    category: 'PALM_WINE',
    name: '2L Palm Wine Keg & Crew Cups',
    subtitle: 'Share fresh frothing palm wine with fellow Danfo & Keke drivers on the deck',
    icon: '🍶',
    priceNaira: 2400,
    effects: { fun: 55, social: 42, energy: 16, bladder: -20 },
    effectSummary: '+55 Fun · +42 Social · +16 Energy · -20 Bladder',
  },
  {
    id: 'lounge-star-lager',
    category: 'BEER',
    name: 'Ice-Cold Star / Gulder Lager',
    subtitle: 'Frosted green bottle straight from the deep freezer crate',
    icon: '🍺',
    priceNaira: 1000,
    effects: { fun: 30, social: 20, bladder: -15 },
    effectSummary: '+30 Fun · +20 Social · -15 Bladder',
  },
  {
    id: 'lounge-trophy-bucket',
    category: 'BEER',
    name: 'Chilled Stout & Trophy Bucket (2x)',
    subtitle: 'Two dark stouts & golden lagers in an ice bucket with lounge gist',
    icon: '🍻',
    priceNaira: 1900,
    effects: { fun: 48, social: 36, bladder: -22 },
    effectSummary: '+48 Fun · +36 Social · -22 Bladder',
  },
  {
    id: 'lounge-chapman',
    category: 'BEER',
    name: 'Lagos Chapman / Chilled Maltina',
    subtitle: 'Zero-alcohol fruity Chapman with cucumber & ice — sharp driver clarity',
    icon: '🍹',
    priceNaira: 850,
    effects: { fun: 22, social: 18, energy: 22, bladder: -8 },
    effectSummary: '+22 Fun · +18 Social · +22 Energy · -8 Bladder',
  },
  {
    id: 'lounge-peppersoup',
    category: 'GRILL',
    name: 'Spicy Goat Meat Pepper Soup',
    subtitle: 'Steaming clay bowl with scent leaf & ehuru spice — clears fatigue fast',
    icon: '🍲',
    priceNaira: 1800,
    effects: { hunger: 44, energy: 28, fun: 16 },
    effectSummary: '+44 Hunger · +28 Energy · +16 Fun',
  },
  {
    id: 'lounge-suya-platter',
    category: 'GRILL',
    name: 'Night Lounge Beef Suya & Roasted Yam',
    subtitle: 'Smoky charcoal suya strips with yaji pepper & sliced onions',
    icon: '🥩',
    priceNaira: 1500,
    effects: { hunger: 50, energy: 18, fun: 15 },
    effectSummary: '+50 Hunger · +18 Energy · +15 Fun',
  },
];

interface LoungeModalProps {
  isOpen: boolean;
  loungeName: string;
  walletNaira: number;
  needs: GameState['needs'];
  onOrderItem: (item: LoungeMenuItem) => void;
  onUseRestroom: () => void;
  onHangoutFree: () => void;
  onClose: () => void;
  crimeChoice?: CrimePathChoice;
  supplierUnlocked?: boolean;
  supplierTrust?: number;
  supplierErrand?: SupplierErrandState | null;
  darkwebUnlocked?: boolean;
  darkwebDownloaded?: boolean;
  onChooseLawAbiding?: () => void;
  onAskBartenderForSupplier?: () => void;
  onDownloadDarkweb?: () => void;
  wireStatus?: WireIntroStatus;
  laptopOwned?: boolean;
  hasDeskAndChair?: boolean;
  bankBalanceNaira?: number;
  homeTierIndex?: number;
  onAcceptWire?: () => void;
  onDeclineWire?: () => void;
  onBuyLaptop?: (cryptoSource?: CryptoPaymentSource) => boolean;
  onBuyHackedPcRig?: (
    cryptoSource: CryptoPaymentSource,
    qty: number
  ) => { ok: boolean; msg: string };
  laptopTier?: LaptopTier;
  hackedRigReserveCount?: number;
  wireCole100kRigUnlocked?: boolean;
  wireColeHackedRigMonthlyCount?: number;
  wireColeHackedRigDailyCount?: number;
  naijaVest?: NaijaVestPortfolio;
  laptopBtcBalance?: number;
  usdtNairaPrice?: number;
  wireColeTotalUsdTraded?: number;
  muilox10kInviteUnlocked?: boolean;
  onOrderMuiloxVipTable?: (table: MuiloxVipTableSpec) => boolean;
  onTalkMuiloxNpc?: (npc: MuiloxLoungeNpc) => void;
  onMeetMuiloxForbeesCeleb?: (celebName: string, celebTitle: string) => void;
  streetHeat?: number;
  onClearHeatAtLounge?: () => { ok: boolean; msg: string };
}

export const LoungeModal: React.FC<LoungeModalProps> = ({
  isOpen,
  loungeName,
  walletNaira,
  needs,
  onOrderItem,
  onUseRestroom,
  onHangoutFree,
  onClose,
  crimeChoice = 'UNDECIDED',
  supplierUnlocked = false,
  supplierTrust = 0,
  supplierErrand = null,
  darkwebUnlocked = false,
  darkwebDownloaded = false,
  onChooseLawAbiding,
  onAskBartenderForSupplier,
  onDownloadDarkweb,
  wireStatus = 'UNMET',
  laptopOwned = false,
  hasDeskAndChair = false,
  bankBalanceNaira = 0,
  homeTierIndex = 0,
  onAcceptWire,
  onDeclineWire,
  onBuyLaptop,
  onBuyHackedPcRig,
  laptopTier = 'STANDARD',
  hackedRigReserveCount = 0,
  wireCole100kRigUnlocked = false,
  wireColeHackedRigMonthlyCount = 0,
  wireColeHackedRigDailyCount = 0,
  naijaVest,
  laptopBtcBalance = 0,
  usdtNairaPrice,
  wireColeTotalUsdTraded = 0,
  muilox10kInviteUnlocked = false,
  onOrderMuiloxVipTable,
  onTalkMuiloxNpc,
  onMeetMuiloxForbeesCeleb,
  streetHeat = 0,
  onClearHeatAtLounge,
}) => {
  const [muiloxSocialFeed, setMuiloxSocialFeed] = useState<string | null>(null);
  const [selectedCryptoSource, setSelectedCryptoSource] = useState<CryptoPaymentSource>('USDT');
  const [rigBuyQty, setRigBuyQty] = useState<number>(1);
  const [wireNotice, setWireNotice] = useState<{ ok: boolean; text: string } | null>(null);

  if (!isOpen) return null;

  const usdNgnRate = getLiveUsdNgnRate(naijaVest?.marketPricesNaira?.USDT ?? usdtNairaPrice);
  const getCryptoSourceUsd = (src: CryptoPaymentSource): number => {
    if (src === 'LAPTOP_BTC') return btcToUsd(laptopBtcBalance);
    const units = naijaVest?.cryptoHoldings?.[src] || 0;
    const priceNgn = naijaVest?.marketPricesNaira?.[src] || MARKET_ASSET_MAP[src]?.basePriceNaira || 0;
    return (units * priceNgn) / Math.max(1, usdNgnRate);
  };
  const starterUsdCost = Math.round((WIRE_NPC_INFO.laptopPriceNaira / Math.max(1, usdNgnRate)) * 100) / 100;
  const rigUnlocked = wireCole100kRigUnlocked || wireColeTotalUsdTraded >= WIRE_COLE_HACKED_RIG_MILESTONE_USD;
  const selectedSourceUsd = getCryptoSourceUsd(selectedCryptoSource);

  const isMuilox = loungeName.toLowerCase().includes('muilox');
  const hasWire10kInvite = muilox10kInviteUnlocked || wireColeTotalUsdTraded >= WIRE_COLE_MILESTONE_USD;

  const statPill = (label: string, val: number) => {
    const pct = Math.max(0, Math.min(100, Math.round(val)));
    const tone =
      pct <= 22
        ? 'text-rose-400 border-rose-500/50 bg-rose-950/50'
        : pct <= 50
        ? 'text-amber-300 border-amber-500/40 bg-amber-950/40'
        : 'text-emerald-300 border-emerald-500/40 bg-emerald-950/40';
    return (
      <div key={label} className={`px-2 py-1 rounded-xl border text-center ${tone}`}>
        <div className="text-[9px] font-mono uppercase tracking-wider opacity-85">{label}</div>
        <div className="text-xs font-black tabular-nums">{pct}%</div>
      </div>
    );
  };

  return (
    <div
      onPointerDown={(e) => e.stopPropagation()}
      className="fixed inset-0 z-[95] bg-stone-950/92 flex items-center justify-center p-3 sm:p-4 pointer-events-auto"
    >
      <div
        className={`w-full max-w-md bg-stone-900 border-2 rounded-3xl p-4 sm:p-5 shadow-2xl space-y-3.5 max-h-[90vh] flex flex-col ${
          isMuilox ? 'border-fuchsia-500/80 shadow-fuchsia-950/60' : 'border-amber-500/70'
        }`}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div
              className={`w-11 h-11 rounded-2xl border flex items-center justify-center text-2xl shrink-0 ${
                isMuilox
                  ? 'bg-fuchsia-500/20 border-fuchsia-400/60'
                  : 'bg-amber-500/20 border-amber-400/60'
              }`}
            >
              {isMuilox ? '🪩' : '🌴'}
            </div>
            <div className="min-w-0">
              <div
                className={`text-[10px] font-mono font-bold uppercase tracking-wider truncate ${
                  isMuilox ? 'text-fuchsia-300' : 'text-amber-400'
                }`}
              >
                {isMuilox
                  ? 'Victoria Island / Lekki Toll Gate VIP Nightclub'
                  : '3D Roadside Palm Wine & Beer Spot'}
              </div>
              <h3 className="text-base font-black font-['Bungee'] text-white leading-tight truncate">
                {loungeName}
              </h3>
              <div className="text-[11px] text-stone-400 truncate">
                {isMuilox
                  ? 'Afrobeats DJ, VIP bottles, grill & Island nightlife'
                  : 'Chill out, drink fresh palm wine & recharge vibes'}
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-300 hover:text-white cursor-pointer shrink-0"
            aria-label="Close Lounge"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Wallet & Live Needs Row */}
        <div className="space-y-2 shrink-0">
          <div className="flex items-center justify-between text-xs font-mono bg-stone-950/85 px-3 py-2 rounded-xl border border-stone-800">
            <span className="text-stone-400">Pocket Cash</span>
            <span className="font-black text-emerald-400 tabular-nums">
              ₦{walletNaira.toLocaleString()}
            </span>
          </div>
          <div className="grid grid-cols-6 gap-1">
            {statPill('Fun', needs.fun)}
            {statPill('Social', needs.social)}
            {statPill('Hunger', needs.hunger)}
            {statPill('Energy', needs.energy)}
            {statPill('Bladder', needs.bladder)}
            {statPill('Hygiene', needs.hygiene)}
          </div>
        </div>

        {/* Quick Social & Restroom Actions */}
        <div className="grid grid-cols-2 gap-2 shrink-0">
          <button
            type="button"
            onClick={onHangoutFree}
            className="px-3 py-2.5 rounded-2xl bg-violet-500/20 hover:bg-violet-500/30 border border-violet-400/50 text-left transition active:scale-95 cursor-pointer"
          >
            <div className="flex items-center gap-1.5 text-xs font-black text-violet-200">
              <Music className="w-3.5 h-3.5 text-violet-300 shrink-0" />
              <span>Vibe &amp; Gist</span>
            </div>
            <div className="text-[10px] font-mono text-violet-300/90 mt-0.5">
              FREE · +18 Fun · +22 Social
            </div>
          </button>

          <button
            type="button"
            onClick={onUseRestroom}
            className="px-3 py-2.5 rounded-2xl bg-sky-500/20 hover:bg-sky-500/30 border border-sky-400/50 text-left transition active:scale-95 cursor-pointer"
          >
            <div className="flex items-center gap-1.5 text-xs font-black text-sky-200">
              <Bath className="w-3.5 h-3.5 text-sky-300 shrink-0" />
              <span>Lounge Restroom</span>
            </div>
            <div className="text-[10px] font-mono text-sky-300/90 mt-0.5">
              FREE · 100% Bladder · +12 Hygiene
            </div>
          </button>
        </div>

        {/* Discreet Street Heat Cooling */}
        {onClearHeatAtLounge && (
          <div className="p-2.5 rounded-2xl bg-stone-950 border border-rose-500/40 flex items-center justify-between gap-2.5 shrink-0">
            <div className="min-w-0">
              <div className="text-[11px] font-black text-rose-200 flex items-center gap-1.5">
                <Flame className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                <span>Settle Street Scouts (-20 Heat)</span>
                <span className="font-mono text-[10px] text-stone-400 tabular-nums">
                  Heat: {Math.round(streetHeat)}%
                </span>
              </div>
              <div className="text-[10px] text-stone-400 truncate">
                Pay area insiders to cool patrol lookouts around your name.
              </div>
            </div>
            <button
              type="button"
              disabled={streetHeat <= 0 || walletNaira < 15000}
              onClick={() => {
                const res = onClearHeatAtLounge();
                setMuiloxSocialFeed(res.msg);
              }}
              className="px-2.5 py-2 rounded-xl bg-rose-500 hover:bg-rose-400 disabled:bg-stone-800 disabled:text-stone-500 text-white font-mono font-black text-[10px] shrink-0 cursor-pointer tabular-nums"
            >
              ₦15,000
            </button>
          </div>
        )}

        {/* Bar & Grill Menu (+ "Wire" Cole + Bartender Rico inside Club Muilox) */}
        <div className="flex-1 min-h-0 overflow-y-auto space-y-2 pr-0.5">
          {/* "Wire" Cole (HK / Wire) Optional Underground Tech Gatekeeper */}
          <div className="p-3.5 rounded-2xl bg-gradient-to-br from-purple-950/75 via-stone-950 to-stone-950 border border-purple-400/50 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <span className="text-2xl shrink-0">{WIRE_NPC_INFO.avatar}</span>
                <div className="min-w-0">
                  <div className="text-[10px] font-mono font-black text-purple-300 uppercase">
                    HK / Wire · VIP Booth Regular
                  </div>
                  <div className="text-xs font-black text-white truncate">
                    {WIRE_NPC_INFO.name}
                  </div>
                </div>
              </div>
              {wireStatus === 'ACCEPTED' && (
                <span className="px-2 py-0.5 rounded bg-purple-500/25 text-purple-200 text-[9px] font-mono font-bold shrink-0">
                  {laptopOwned ? 'LAPTOP ACTIVE' : 'TECH UNLOCKED'}
                </span>
              )}
              {wireStatus === 'DECLINED' && (
                <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 text-[9px] font-mono font-bold shrink-0">
                  100% LEGIT
                </span>
              )}
            </div>

            {wireStatus === 'UNMET' && (
              <>
                {(homeTierIndex >= 1 || bankBalanceNaira >= WIRE_NPC_INFO.minBankCashRequired || walletNaira >= WIRE_NPC_INFO.minBankCashRequired) ? (
                  <>
                    <p className="text-[11px] text-stone-200 leading-snug">
                      Wire taps his titanium watch: &ldquo;Oga mi, you don get footing for Lagos. You fit run strictly clean biz (Danfo, OutDrive, Solar, NaijaVest stocks) — or if you wan wire up an indoor <strong>Darkweb Laptop</strong> with VPN/SOCKS5 &amp; BTC payouts, I fit set you up.&rdquo;
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => onDeclineWire?.()}
                        className="px-3 py-2 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/50 text-emerald-200 font-black text-[11px] flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                        <span>I dey do my legit hustle</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onAcceptWire?.()}
                        className="px-3 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 border border-purple-300/60 text-white font-black text-[11px] flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <Laptop className="w-3.5 h-3.5 shrink-0" />
                        <span>Unlock Laptop &amp; Tech</span>
                      </button>
                    </div>
                  </>
                ) : (
                  <p className="text-[11px] text-stone-400 leading-snug">
                    Wire glances at your keys: &ldquo;Build at least ₦{WIRE_NPC_INFO.minBankCashRequired.toLocaleString()} cash or upgrade your apartment first, then come talk if you ever want underground tech.&rdquo;
                  </p>
                )}
              </>
            )}

            {wireStatus === 'DECLINED' && (
              <div className="space-y-2">
                <p className="text-[11px] text-emerald-200/90 leading-snug">
                  Wire raises his glass: &ldquo;I respect clean hustle, Boss. Enjoy 9ja Stocks, OutDrive, and zero LFCC headache!&rdquo;
                </p>
                {onAcceptWire && (
                  <button
                    type="button"
                    onClick={onAcceptWire}
                    className="px-2.5 py-1.5 rounded-lg bg-stone-900 hover:bg-stone-800 border border-stone-700 text-[10px] font-mono text-stone-400 hover:text-purple-300 cursor-pointer"
                  >
                    Changed mind? Unlock Wire&apos;s Laptop Setup
                  </button>
                )}
              </div>
            )}

            {wireStatus === 'ACCEPTED' && (
              <div className="space-y-2.5">
                {/* Crypto-Only Payment Selector for Wire Cole Hardware */}
                <div className="p-2.5 rounded-xl bg-stone-950/90 border border-purple-500/35 space-y-1.5">
                  <div className="flex items-center justify-between text-[10px] font-mono">
                    <span className="font-bold text-purple-300 uppercase">Wire Cole Crypto-Only Wallet</span>
                    <span className="text-amber-300 font-bold tabular-nums">
                      Bal: ${selectedSourceUsd.toFixed(2)}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {(['LAPTOP_BTC', ...NAIJAVEST_CRYPTO.map((c) => c.id as CryptoSymbol)] as CryptoPaymentSource[]).map(
                      (src) => {
                        const balUsd = getCryptoSourceUsd(src);
                        const label = src === 'LAPTOP_BTC' ? 'PC BTC' : src;
                        const active = selectedCryptoSource === src;
                        return (
                          <button
                            key={src}
                            type="button"
                            onClick={() => setSelectedCryptoSource(src)}
                            className={`px-2 py-1 rounded-lg text-[10px] font-mono font-bold border cursor-pointer transition ${
                              active
                                ? 'bg-purple-500 text-white border-purple-300'
                                : balUsd > 0
                                  ? 'bg-stone-900 text-emerald-300 border-emerald-500/35 hover:border-emerald-400'
                                  : 'bg-stone-900 text-stone-500 border-stone-800 hover:text-stone-300'
                            }`}
                          >
                            {label} ${Math.floor(balUsd).toLocaleString()}
                          </button>
                        );
                      }
                    )}
                  </div>
                </div>

                {laptopOwned ? (
                  <div className="text-[11px] font-mono text-purple-200">
                    ✓ {laptopTier === 'HACKED_RIG' ? 'Hacked PC Rig' : 'Starter Laptop'} active on apartment desk! Open indoors with power ON.
                  </div>
                ) : (
                  <>
                    <p className="text-[11px] text-purple-100 leading-snug">
                      Wire slides a matte black case across the table: &ldquo;No Naira cash or bank transfer — strictly crypto (~${starterUsdCost.toLocaleString()}). Starter EkoBook pays $50–$220 per op.&rdquo;
                    </p>
                    {!hasDeskAndChair && (
                      <div className="px-2.5 py-1.5 rounded-xl bg-amber-950/60 border border-amber-400/50 text-[11px] text-amber-200 font-semibold">
                        🪑 Desk &amp; Chair Set required first: Buy it in your house Room Furniture shop before buying this laptop.
                      </div>
                    )}
                    <button
                      type="button"
                      disabled={!hasDeskAndChair || !onBuyLaptop || selectedSourceUsd + 0.5 < starterUsdCost}
                      onClick={() => {
                        const ok = onBuyLaptop?.(selectedCryptoSource);
                        setWireNotice({
                          ok: Boolean(ok),
                          text: ok
                            ? `Starter EkoBook purchased with ${selectedCryptoSource === 'LAPTOP_BTC' ? 'PC BTC' : selectedCryptoSource}!`
                            : `Need ~$${starterUsdCost.toLocaleString()} in ${selectedCryptoSource === 'LAPTOP_BTC' ? 'Laptop BTC' : selectedCryptoSource} (Crypto only).`,
                        });
                      }}
                      className="w-full py-2 rounded-xl bg-purple-500 hover:bg-purple-400 disabled:bg-stone-800 disabled:text-stone-500 text-white font-black text-[11px] font-['Bungee'] flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Laptop className="w-3.5 h-3.5" />
                      <span>
                        {!hasDeskAndChair
                          ? 'BUY DESK & CHAIR SET AT HOME FIRST'
                          : `BUY STARTER LAPTOP (~$${starterUsdCost.toLocaleString()} CRYPTO · ₦${WIRE_NPC_INFO.laptopPriceNaira.toLocaleString()})`}
                      </span>
                    </button>
                  </>
                )}

                {/* $100k Milestone Hacked PC Rig Panel */}
                <div className="p-2.5 rounded-xl bg-gradient-to-br from-fuchsia-950/60 to-stone-950 border border-fuchsia-500/40 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-black text-fuchsia-300">
                      ⚡ HACKED PC RIG (${HACKED_RIG_PRICE_USD.toLocaleString()} CRYPTO)
                    </span>
                    {hackedRigReserveCount > 0 && (
                      <span className="px-1.5 py-0.5 rounded bg-emerald-500/20 border border-emerald-400/40 text-[10px] font-mono text-emerald-300">
                        Reserve: {hackedRigReserveCount}
                      </span>
                    )}
                  </div>
                  <div className="text-[10px] text-stone-300 leading-snug">
                    Unlocked at $100k Wire Cole OTC · Does $180–$750 ops · Lasts 20–40 months · Heavy internet data &amp; electricity load.
                  </div>
                  {!rigUnlocked ? (
                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-[10px] font-mono text-amber-300">
                        <span>$100k OTC Milestone</span>
                        <span>
                          ${Math.round(wireColeTotalUsdTraded).toLocaleString()} / $
                          {WIRE_COLE_HACKED_RIG_MILESTONE_USD.toLocaleString()}
                        </span>
                      </div>
                      <div className="h-1.5 rounded-full bg-stone-900 overflow-hidden">
                        <div
                          className="h-full bg-fuchsia-400 transition-all"
                          style={{
                            width: `${Math.min(
                              100,
                              Math.round((wireColeTotalUsdTraded / WIRE_COLE_HACKED_RIG_MILESTONE_USD) * 100)
                            )}%`,
                          }}
                        />
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between text-[10px] font-mono text-stone-300">
                        <span>
                          Limits: {wireColeHackedRigDailyCount}/{HACKED_RIG_DAILY_LIMIT} today ·{' '}
                          {wireColeHackedRigMonthlyCount}/{HACKED_RIG_MONTHLY_LIMIT}/mo
                        </span>
                        <div className="flex items-center gap-1">
                          {[1, 2, 3].map((q) => (
                            <button
                              key={q}
                              type="button"
                              onClick={() => setRigBuyQty(q)}
                              className={`px-2 py-0.5 rounded text-[10px] font-bold cursor-pointer ${
                                rigBuyQty === q
                                  ? 'bg-fuchsia-500 text-white'
                                  : 'bg-stone-900 text-stone-400 border border-stone-700'
                              }`}
                            >
                              ×{q}
                            </button>
                          ))}
                        </div>
                      </div>
                      <button
                        type="button"
                        disabled={
                          !hasDeskAndChair ||
                          !onBuyHackedPcRig ||
                          selectedSourceUsd + 0.5 < HACKED_RIG_PRICE_USD * rigBuyQty ||
                          wireColeHackedRigDailyCount + rigBuyQty > HACKED_RIG_DAILY_LIMIT ||
                          wireColeHackedRigMonthlyCount + rigBuyQty > HACKED_RIG_MONTHLY_LIMIT
                        }
                        onClick={() => {
                          if (!onBuyHackedPcRig) return;
                          const res = onBuyHackedPcRig(selectedCryptoSource, rigBuyQty);
                          setWireNotice({ ok: res.ok, text: res.msg });
                        }}
                        className="w-full py-2 rounded-xl bg-fuchsia-600 hover:bg-fuchsia-500 disabled:bg-stone-800 disabled:text-stone-500 text-white font-black text-[11px] cursor-pointer"
                      >
                        BUY {rigBuyQty} HACKED RIG{rigBuyQty > 1 ? 'S' : ''} ($
                        {(HACKED_RIG_PRICE_USD * rigBuyQty).toLocaleString()} CRYPTO)
                      </button>
                    </div>
                  )}
                </div>

                {wireNotice && (
                  <div
                    className={`px-2.5 py-1.5 rounded-lg text-[10px] font-mono border ${
                      wireNotice.ok
                        ? 'bg-emerald-950/60 border-emerald-500/40 text-emerald-200'
                        : 'bg-rose-950/60 border-rose-500/40 text-rose-200'
                    }`}
                  >
                    {wireNotice.text}
                  </div>
                )}
              </div>
            )}
          </div>

          {isMuilox && (
            <div className="space-y-2.5">
              {hasWire10kInvite && (
                <div className="p-3 rounded-2xl bg-gradient-to-r from-fuchsia-950/90 via-purple-950/80 to-amber-950/60 border border-amber-400/60 space-y-1">
                  <div className="text-[10px] font-mono font-black text-amber-300 uppercase">
                    🍾 WIRE COLE $10,000 BTC VIP INVITE
                  </div>
                  <p className="text-[11px] text-amber-100 leading-snug">
                    Wire Cole toasted your table: &ldquo;Oga don cross ${Math.round(wireColeTotalUsdTraded).toLocaleString()} OTC! Bottles on deck — enjoy Muilox VIP or talk to Rico if you want bigger runs.&rdquo;
                  </p>
                </div>
              )}

              {/* Muilox VIP Tables & Bottle Service (Social Hotspot for all players) */}
              <div className="p-3.5 rounded-2xl bg-stone-950 border border-fuchsia-500/40 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Wine className="w-4 h-4 text-fuchsia-300 shrink-0" />
                    <div>
                      <div className="text-[10px] font-mono font-black text-fuchsia-300 uppercase">
                        VIP Tables &amp; Island Social Hotspot
                      </div>
                      <div className="text-xs font-black text-white">Celebrate, Network &amp; Reset Stress</div>
                    </div>
                  </div>
                </div>

                {muiloxSocialFeed && (
                  <div className="px-2.5 py-2 rounded-xl bg-fuchsia-950/60 border border-fuchsia-400/50 text-[11px] text-fuchsia-100">
                    {muiloxSocialFeed}
                  </div>
                )}

                <div className="space-y-1.5">
                  {MUILOX_VIP_TABLES.map((tbl) => {
                    const canAfford = walletNaira >= tbl.priceNaira;
                    return (
                      <div
                        key={tbl.id}
                        className="p-2.5 rounded-xl bg-stone-900 border border-stone-800 flex items-center justify-between gap-2"
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="px-1.5 py-0.5 rounded bg-fuchsia-500/20 text-fuchsia-300 text-[9px] font-mono font-black">
                              {tbl.badge}
                            </span>
                            <span className="text-xs font-bold text-white truncate">{tbl.name}</span>
                          </div>
                          <div className="text-[10px] text-stone-400 mt-0.5">{tbl.description}</div>
                          <div className="text-[9.5px] font-mono text-emerald-300 mt-0.5">
                            +{tbl.funGain} Fun · +{tbl.socialGain} Social · +{tbl.energyGain} Energy · +{tbl.streetCredGain} Cred · -20 Heat
                          </div>
                        </div>
                        <button
                          type="button"
                          disabled={!canAfford || !onOrderMuiloxVipTable}
                          onClick={() => {
                            const ok = onOrderMuiloxVipTable?.(tbl);
                            if (ok) {
                              setMuiloxSocialFeed(`🥂 Reserved ${tbl.name}! Vibes & Lagos clout boosted.`);
                            }
                          }}
                          className={`px-2.5 py-2 rounded-xl font-mono font-black text-[11px] shrink-0 cursor-pointer ${
                            canAfford
                              ? 'bg-fuchsia-500 hover:bg-fuchsia-400 text-white'
                              : 'bg-stone-800 text-stone-500 cursor-not-allowed'
                          }`}
                        >
                          ₦{tbl.priceNaira.toLocaleString()}
                        </button>
                      </div>
                    );
                  })}
                </div>

                <div className="pt-1 border-t border-stone-800/80 space-y-1.5">
                  <div className="text-[10px] font-mono font-bold text-stone-400 uppercase">
                    Lounge Guests &amp; Regulars (Free Social Boost)
                  </div>
                  <div className="grid grid-cols-1 gap-1.5">
                    {MUILOX_LOUNGE_NPCS.map((npc) => (
                      <div
                        key={npc.id}
                        className="px-2.5 py-2 rounded-xl bg-stone-900/90 border border-stone-800 flex items-center justify-between gap-2"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="text-xl shrink-0">{npc.avatar}</span>
                          <div className="min-w-0">
                            <div className="text-xs font-bold text-white truncate">{npc.name}</div>
                            <div className="text-[10px] text-stone-400 truncate">
                              {npc.role} · +{npc.funGain} Fun / +{npc.socialGain} Social
                            </div>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            onTalkMuiloxNpc?.(npc);
                            setMuiloxSocialFeed(`${npc.avatar} ${npc.name}: ${npc.greeting}`);
                          }}
                          className="px-2.5 py-1.5 rounded-lg bg-violet-500/25 hover:bg-violet-500/40 border border-violet-400/50 text-violet-200 text-[10px] font-black flex items-center gap-1 shrink-0 cursor-pointer"
                        >
                          <MessageCircle className="w-3 h-3" />
                          <span>Chat</span>
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

                <div className="pt-2 border-t border-stone-800/80 space-y-1.5">
                  <div className="text-[10px] font-mono font-bold text-amber-300 uppercase">
                    👑 Forbees Nigeria VIPs Spotted Tonight
                  </div>
                  <div className="grid grid-cols-1 gap-1.5">
                    {(() => {
                      const seed = (needs?.fun ?? 50) + (isOpen ? 7 : 0);
                      const pool = NAIJA_RICH_LIST_BILLIONAIRES;
                      const first = pool[Math.abs(Math.floor(seed)) % pool.length];
                      const second = pool[(Math.abs(Math.floor(seed)) + 3) % pool.length];
                      return [first, second].map((celeb) => (
                        <div
                          key={celeb.id}
                          className="px-2.5 py-2 rounded-xl bg-amber-950/35 border border-amber-500/40 flex items-center justify-between gap-2"
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <span className="text-xl shrink-0">{celeb.avatar}</span>
                            <div className="min-w-0">
                              <div className="text-xs font-bold text-amber-200 truncate">
                                #{celeb.rank} {celeb.name}
                              </div>
                              <div className="text-[10px] text-amber-300/80 truncate">
                                {celeb.title} · {celeb.sector}
                              </div>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              onMeetMuiloxForbeesCeleb?.(celeb.name, celeb.title);
                              setMuiloxSocialFeed(`${celeb.avatar} ${celeb.name}: "Good seeing you in Muilox VIP. Keep building your Lagos empire!"`);
                            }}
                            className="px-2.5 py-1.5 rounded-lg bg-amber-500/25 hover:bg-amber-500/40 border border-amber-400/60 text-amber-200 text-[10px] font-black flex items-center gap-1 shrink-0 cursor-pointer"
                          >
                            <Sparkles className="w-3 h-3" />
                            <span>Network</span>
                          </button>
                        </div>
                      ));
                    })()}
                  </div>
                </div>

              {/* Bartender Rico Optional Street Contraband Branch */}
              <div className="p-3.5 rounded-2xl bg-gradient-to-br from-fuchsia-950/75 via-stone-950 to-stone-950 border-2 border-fuchsia-400/55 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="text-2xl shrink-0">🍸</span>
                    <div className="min-w-0">
                      <div className="text-[10px] font-mono font-black text-fuchsia-300 uppercase">
                        VIP Bartender · Rico
                      </div>
                      <div className="text-xs font-black text-white truncate">
                        Club Muilox Backroom Connection
                      </div>
                    </div>
                  </div>
                  {crimeChoice === 'LAW_ABIDING' && (
                    <span className="px-2 py-0.5 rounded bg-emerald-500/20 border border-emerald-400/40 text-[9px] font-mono font-black text-emerald-300 shrink-0">
                      CLEAN / LAPTOP ONLY
                    </span>
                  )}
                  {crimeChoice === 'CRIMINAL' && (
                    <span className="px-2 py-0.5 rounded bg-rose-500/20 border border-rose-400/40 text-[9px] font-mono font-black text-rose-300 shrink-0">
                      TRUST {supplierTrust}%
                    </span>
                  )}
                </div>

                {crimeChoice === 'UNDECIDED' && (
                  <>
                    <p className="text-[11px] text-stone-200 leading-snug">
                      Rico leans over the counter: &ldquo;Wire says you move sharp. You can stay strictly on clean transport &amp; laptop work with zero NDLAE street heat — OR drive a sealed test pickup from Oshodi Market to unlock my Street Supplier.&rdquo;
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={onChooseLawAbiding}
                        className="px-3 py-2 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/50 text-emerald-200 font-black text-[11px] flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                        <span>Decline (Zero NDLAE Heat)</span>
                      </button>
                      <button
                        type="button"
                        onClick={onAskBartenderForSupplier}
                        className="px-3 py-2 rounded-xl bg-rose-600/80 hover:bg-rose-500 border border-rose-300/60 text-white font-black text-[11px] flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <Flame className="w-3.5 h-3.5 shrink-0" />
                        <span>Accept Oshodi Test Run</span>
                      </button>
                    </div>
                  </>
                )}

                {crimeChoice === 'LAW_ABIDING' && (
                  <div className="space-y-2">
                    <p className="text-[11px] text-emerald-200/90 leading-snug">
                      Rico nods: &ldquo;Smart move, Captain. Keep stacking clean transport &amp; crypto OTC with zero NDLAE heat. Enjoy the VIP lounge!&rdquo;
                    </p>
                    {onAskBartenderForSupplier && (
                      <button
                        type="button"
                        onClick={onAskBartenderForSupplier}
                        className="px-2.5 py-1.5 rounded-lg bg-stone-900 hover:bg-stone-800 border border-stone-700 text-[10px] font-mono text-stone-400 hover:text-rose-300 cursor-pointer"
                      >
                        Changed mind? Take Oshodi Test Run for Supplier
                      </button>
                    )}
                  </div>
                )}

                {crimeChoice === 'CRIMINAL' && (
                  <div className="space-y-2">
                    {supplierUnlocked && supplierTrust < 50 && (
                      <div className="p-2.5 rounded-xl bg-amber-950/50 border border-amber-400/40 text-[11px] text-amber-100 leading-snug">
                        <div className="font-black text-amber-300 mb-0.5">
                          {supplierErrand?.phase === 'PICKUP_OSHODI'
                            ? '📦 Step 1: Pick Up Sealed Package in Oshodi (1940m)'
                            : `📦 Step 2: Deliver to ${supplierErrand?.stopName || 'Drop Stop'}`}
                        </div>
                        {supplierErrand?.phase === 'PICKUP_OSHODI'
                          ? 'Head to Oshodi Market Alley (1940m) — drive yourself, ride AI transit, or hail OutDrive — to pick up the sealed package.'
                          : `Rico: "You picked up the Oshodi package! Now deliver it cleanly to ${supplierErrand?.stopName || 'the assigned bus stop'} to unlock Alhaji Musa."`}
                      </div>
                    )}

                    {supplierTrust >= 50 && !darkwebDownloaded && (
                      <div className="p-2.5 rounded-xl bg-fuchsia-900/40 border border-fuchsia-400/60 space-y-2">
                        <p className="text-[11px] text-fuchsia-100 leading-snug">
                          Rico smiles: &ldquo;Musa told me you delivered clean! Alhaji Musa is unlocked in Contacts for Monthly Oshodi Runs &amp; Bulk Kush — plus download <strong>EkoDarkNet</strong> below!&rdquo;
                        </p>
                        {darkwebUnlocked && onDownloadDarkweb && (
                          <button
                            type="button"
                            onClick={onDownloadDarkweb}
                            className="w-full py-2 rounded-xl bg-gradient-to-r from-fuchsia-500 to-rose-500 hover:from-fuchsia-400 hover:to-rose-400 text-white font-black text-[11px] font-['Bungee'] flex items-center justify-center gap-1.5 cursor-pointer"
                          >
                            <Download className="w-3.5 h-3.5" />
                            <span>DOWNLOAD DARKWEB APP ON PHONE</span>
                          </button>
                        )}
                      </div>
                    )}

                    {darkwebDownloaded && (
                      <div className="flex items-center gap-1.5 text-[11px] font-mono text-emerald-300">
                        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                        <span>Alhaji Musa (Oshodi Runs &amp; Bulk Kush) + Darkweb App active on Phone!</span>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}
          {LOUNGE_MENU_ITEMS.map((item) => {
            const canAfford = walletNaira >= item.priceNaira;
            const categoryBadge =
              item.category === 'PALM_WINE'
                ? { icon: <Sparkles className="w-3 h-3" />, label: 'PALM WINE', cls: 'text-amber-300 bg-amber-500/15 border-amber-400/30' }
                : item.category === 'BEER'
                ? { icon: <Beer className="w-3 h-3" />, label: 'CHILLED BAR', cls: 'text-emerald-300 bg-emerald-500/15 border-emerald-400/30' }
                : { icon: <Utensils className="w-3 h-3" />, label: 'GRILL', cls: 'text-orange-300 bg-orange-500/15 border-orange-400/30' };

            return (
              <div
                key={item.id}
                className="p-3 rounded-2xl bg-stone-950 border border-stone-800 hover:border-amber-500/40 transition flex items-center justify-between gap-2.5"
              >
                <div className="flex items-start gap-2.5 min-w-0">
                  <span className="text-2xl shrink-0 mt-0.5">{item.icon}</span>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md border text-[9px] font-mono font-bold ${categoryBadge.cls}`}>
                        {categoryBadge.icon}
                        {categoryBadge.label}
                      </span>
                    </div>
                    <div className="text-xs font-bold text-white mt-0.5 leading-snug">{item.name}</div>
                    <div className="text-[10px] text-stone-400 leading-tight mt-0.5">{item.subtitle}</div>
                    <div className="text-[10px] font-mono text-amber-300 mt-1">{item.effectSummary}</div>
                  </div>
                </div>
                <button
                  type="button"
                  disabled={!canAfford}
                  onClick={() => onOrderItem(item)}
                  className={`px-3 py-2 rounded-xl font-mono font-black text-xs shrink-0 tabular-nums transition-all cursor-pointer ${
                    canAfford
                      ? 'bg-amber-400 hover:bg-amber-300 text-stone-950 active:scale-95 shadow-lg'
                      : 'bg-stone-800 text-stone-500 cursor-not-allowed'
                  }`}
                >
                  ₦{item.priceNaira.toLocaleString()}
                </button>
              </div>
            );
          })}
        </div>

        {/* Footer tip */}
        <div className="text-[10px] text-stone-400 font-mono flex items-center justify-between pt-1 border-t border-stone-800 shrink-0">
          <span className="flex items-center gap-1">
            <Users className={`w-3 h-3 ${isMuilox ? 'text-fuchsia-400' : 'text-amber-400'}`} />
            <span>{isMuilox ? 'Lekki Toll Gate (7,435m) · VIP Club' : '435m Left Deck · Drive responsibly!'}</span>
          </span>
          <button
            type="button"
            onClick={onClose}
            className="text-amber-300 hover:text-amber-200 font-bold cursor-pointer"
          >
            Back to Street
          </button>
        </div>
      </div>
    </div>
  );
};
