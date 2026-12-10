import React from 'react';
import { X, Sparkles, Music, Beer, Utensils, Bath, Users, ShieldCheck, Flame, Download, CheckCircle2, Laptop } from 'lucide-react';
import { CrimePathChoice, GameState, SupplierErrandState, WireIntroStatus } from '../types/game';
import { WIRE_NPC_INFO } from '../game/naijaVestAndUnderground';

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
  onBuyLaptop?: (payFrom?: 'WALLET' | 'BANK') => boolean;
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
}) => {
  if (!isOpen) return null;

  const isMuilox = loungeName.toLowerCase().includes('muilox');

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
                  Wire raises his glass: &ldquo;I respect clean hustle, Boss. Enjoy NaijaVest stocks, OutDrive, and zero EFCC headache!&rdquo;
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
              <div className="space-y-2">
                {laptopOwned ? (
                  <div className="text-[11px] font-mono text-purple-200">
                    ✓ Laptop delivered to your apartment desk! Open it indoors while NEPA, Generator, or Solar power is ON.
                  </div>
                ) : (
                  <>
                    <p className="text-[11px] text-purple-100 leading-snug">
                      Wire slides a matte black case across the table: &ldquo;Put am on your Desk &amp; Chair Set inside your apartment when NEPA, Gen, or Solar dey on. Start with EkoBrowse — install VPN or SOCKS5 before touching .onion links!&rdquo;
                    </p>
                    {!hasDeskAndChair && (
                      <div className="px-2.5 py-1.5 rounded-xl bg-amber-950/60 border border-amber-400/50 text-[11px] text-amber-200 font-semibold">
                        🪑 Desk &amp; Chair Set required first: Buy it in your house Room Furniture shop before buying this laptop.
                      </div>
                    )}
                    <button
                      type="button"
                      disabled={!hasDeskAndChair || !onBuyLaptop || (walletNaira + bankBalanceNaira) < WIRE_NPC_INFO.laptopPriceNaira}
                      onClick={() => onBuyLaptop?.(bankBalanceNaira >= WIRE_NPC_INFO.laptopPriceNaira ? 'BANK' : 'WALLET')}
                      className="w-full py-2 rounded-xl bg-purple-500 hover:bg-purple-400 disabled:bg-stone-800 disabled:text-stone-500 text-white font-black text-[11px] font-['Bungee'] flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Laptop className="w-3.5 h-3.5" />
                      <span>
                        {!hasDeskAndChair
                          ? 'BUY DESK & CHAIR SET AT HOME FIRST'
                          : `BUY UNDERGROUND LAPTOP (₦${WIRE_NPC_INFO.laptopPriceNaira.toLocaleString()})`}
                      </span>
                    </button>
                  </>
                )}
              </div>
            )}
          </div>

          {isMuilox && (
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
                    LAW-ABIDING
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
                    Rico leans over the counter: &ldquo;Boss, you look sharp. You can stay strictly clean on the road — OR if you want quiet street runs, I got a trusted supplier friend and a darkweb client list. Your choice.&rdquo;
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={onChooseLawAbiding}
                      className="px-3 py-2 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/50 text-emerald-200 font-black text-[11px] flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                      <span>Live By The Law</span>
                    </button>
                    <button
                      type="button"
                      onClick={onAskBartenderForSupplier}
                      className="px-3 py-2 rounded-xl bg-rose-600/80 hover:bg-rose-500 border border-rose-300/60 text-white font-black text-[11px] flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Flame className="w-3.5 h-3.5 shrink-0" />
                      <span>Meet Drug Supplier</span>
                    </button>
                  </div>
                </>
              )}

              {crimeChoice === 'LAW_ABIDING' && (
                <div className="space-y-2">
                  <p className="text-[11px] text-emerald-200/90 leading-snug">
                    Rico nods: &ldquo;Respect, Captain. Clean hustle pays peace of mind. Enjoy the VIP drinks and Afrobeats!&rdquo;
                  </p>
                  {onAskBartenderForSupplier && (
                    <button
                      type="button"
                      onClick={onAskBartenderForSupplier}
                      className="px-2.5 py-1.5 rounded-lg bg-stone-900 hover:bg-stone-800 border border-stone-700 text-[10px] font-mono text-stone-400 hover:text-rose-300 cursor-pointer"
                    >
                      Changed mind? Ask Rico about the Supplier
                    </button>
                  )}
                </div>
              )}

              {crimeChoice === 'CRIMINAL' && (
                <div className="space-y-2">
                  {supplierUnlocked && supplierTrust < 50 && (
                    <div className="p-2.5 rounded-xl bg-amber-950/50 border border-amber-400/40 text-[11px] text-amber-100 leading-snug">
                      <div className="font-black text-amber-300 mb-0.5">
                        📦 Errand Mission Active · {supplierErrand?.stopName || 'Check Phone Contacts'}
                      </div>
                      Rico: &ldquo;I sent Alhaji Musa&apos;s number to your Phone Contacts. Deliver that package to{' '}
                      <strong>{supplierErrand?.stopName || 'the assigned bus stop'}</strong> first so he trusts you!&rdquo;
                    </div>
                  )}

                  {supplierTrust >= 50 && !darkwebDownloaded && (
                    <div className="p-2.5 rounded-xl bg-fuchsia-900/40 border border-fuchsia-400/60 space-y-2">
                      <p className="text-[11px] text-fuchsia-100 leading-snug">
                        Rico smiles: &ldquo;Musa told me you delivered clean! Here is the private invite link to the <strong>EkoDarkNet</strong> buyer app — download it to see live customers, and text Musa in Contacts to order stock.&rdquo;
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
                      <span>Supplier Contact &amp; Darkweb App active on your Phone!</span>
                    </div>
                  )}
                </div>
              )}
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
