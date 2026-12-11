import React, { useEffect, useState } from 'react';
import {
  X,
  Globe,
  ShieldAlert,
  ShieldCheck,
  Lock,
  Laptop,
  ZapOff,
  Store,
  Bitcoin,
  Briefcase,
  AlertTriangle,
  Wifi,
  Terminal,
  Zap,
  ArrowRightLeft,
  ShoppingBag,
  Wrench,
  Backpack,
} from 'lucide-react';
import {
  HomePowerSummary,
  LaptopPrivacyTier,
  OwnedBusinessRecord,
  OwnedExportBusinessRecord,
  OwnedPropertyRecord,
  RamazonBuyerHubId,
  RamazonItemId,
  RamazonShipmentRecord,
  RentedCommercialProperty,
  WireColePayoutTicket,
} from '../types/game';
import {
  RamazonStoreView,
  WireColePayoutTrackerCard,
} from './RamazonAndPayoutViews';
import {
  DARKWEB_LAPTOP_KITS,
  DarkwebMarketKit,
  LAPTOP_FRAUD_SCENARIOS,
  LAPTOP_PRIVACY_TIERS,
  LaptopFraudScenario,
  WIRE_COLE_FEE_RATE,
  WIRE_COLE_MILESTONE_USD,
  WIRE_COLE_MIN_CASHOUT_USD,
  btcToUsd,
  computeLegitCoverSummary,
  getLiveUsdNgnRate,
} from '../game/naijaVestAndUnderground';
import { soundEngine } from '../audio/soundEngine';
import {
  DATA_BURN_RATES_MB,
  HomeBroadbandState,
  isHomeBroadbandActive,
  MOBILE_CARRIERS,
  MobileCarrierId,
} from '../game/digitalEcosystem';
import { formatMbCompact, NoDataPromptBanner } from './PhoneEcosystemApps';

interface LaptopOSModalProps {
  isOpen: boolean;
  onClose: () => void;
  powerSummary: HomePowerSummary;
  laptopOwned: boolean;
  laptopBroken?: boolean;
  laptopHealth?: number;
  laptopInBag?: boolean;
  onToggleLaptopInBag?: () => { ok: boolean; msg: string };
  onOpenMyBizOnPhone?: () => void;
  laptopPrivacyTier: LaptopPrivacyTier;
  laptopBtcBalance: number;
  walletNaira: number;
  bankBalanceNaira: number;
  efccTraceMeter: number;
  ownedBusinesses?: OwnedBusinessRecord[];
  rentedCommercial?: RentedCommercialProperty[];
  ownedExportBusinesses?: OwnedExportBusinessRecord[];
  ownedProperties?: OwnedPropertyRecord[];
  ownedVehiclesCount: number;
  hiredFleetCount: number;
  hasSolar: boolean;
  isUberRegistered: boolean;
  alabaWholesaleRevenueTotal?: number;
  onBuyPrivacyUpgrade: (tier: 'VPN' | 'SOCKS5', payFrom: 'WALLET' | 'BANK') => boolean;
  onExecuteDarkwebKit: (kit: DarkwebMarketKit) => boolean;
  onMoveLaptopBtcToNaijaVest?: (btcAmount: number) => boolean;
  onOpenPhoneForNaijaVest?: () => void;
  homeBroadband?: HomeBroadbandState;
  mobileDataMb?: number;
  mobileCarrierId?: MobileCarrierId;
  dayNumber?: number;
  wireColeTotalUsdTraded?: number;
  muilox10kInviteUnlocked?: boolean;
  laptopFraudRunsCompleted?: number;
  usdtNairaPrice?: number;
  onCompleteFraudMiniGame?: (
    rewardUsd: number,
    baseTraceGain: number,
    scenarioTitle: string,
    opts?: { failed?: boolean; wearDamage?: number }
  ) => { ok: boolean; btcEarned: number; traceAdded: number; brokeLaptop?: boolean; laptopHealth?: number; msg: string };
  onWireColeCashout?: (
    usdAmount: number,
    targetAccount: 'BANK' | 'WALLET'
  ) => { ok: boolean; nairaNet: number; feeUsd: number; milestoneTriggered?: boolean; msg: string };
  wireColePayoutTickets?: WireColePayoutTicket[];
  selectedBusId?: string;
  ramazonShipments?: RamazonShipmentRecord[];
  ramazonCargoInventory?: Partial<Record<RamazonItemId, number>>;
  ramazonMonthlySales?: Record<string, number>;
  onOrderRamazonItem?: (itemId: RamazonItemId, qty: number) => { ok: boolean; msg: string };
  onClaimRamazonShipment?: (shipmentId: string) => { ok: boolean; msg: string };
  onNavigateToRamazonBuyer?: (hubId: RamazonBuyerHubId) => void;
  onConsumeOnlineData?: (mbCost: number, opts?: { silentZero?: boolean }) => { ok: boolean; error?: string };
  onOpenDataTopUp?: () => void;
}

type BrowserTab = 'FRAUD' | 'RAMAZON' | 'DARKWEB' | 'STORE' | 'COVER';

export const LaptopOSModal: React.FC<LaptopOSModalProps> = ({
  isOpen,
  onClose,
  powerSummary,
  laptopOwned,
  laptopBroken = false,
  laptopHealth = 100,
  laptopInBag = false,
  onToggleLaptopInBag,
  onOpenMyBizOnPhone,
  laptopPrivacyTier,
  laptopBtcBalance,
  walletNaira,
  bankBalanceNaira,
  efccTraceMeter,
  ownedBusinesses = [],
  rentedCommercial = [],
  ownedExportBusinesses = [],
  ownedProperties = [],
  ownedVehiclesCount,
  hiredFleetCount,
  hasSolar,
  isUberRegistered,
  alabaWholesaleRevenueTotal = 0,
  onBuyPrivacyUpgrade,
  onExecuteDarkwebKit,
  onMoveLaptopBtcToNaijaVest: _onMoveLaptopBtcToNaijaVest,
  onOpenPhoneForNaijaVest: _onOpenPhoneForNaijaVest,
  homeBroadband,
  mobileDataMb = 0,
  mobileCarrierId = 'NTM',
  dayNumber = 1,
  wireColeTotalUsdTraded = 0,
  muilox10kInviteUnlocked = false,
  laptopFraudRunsCompleted = 0,
  usdtNairaPrice,
  onCompleteFraudMiniGame,
  onWireColeCashout,
  wireColePayoutTickets = [],
  selectedBusId = 'KEKE_NAPEP',
  ramazonShipments = [],
  ramazonCargoInventory = {},
  ramazonMonthlySales = {},
  onOrderRamazonItem,
  onClaimRamazonShipment,
  onNavigateToRamazonBuyer,
  onConsumeOnlineData,
  onOpenDataTopUp,
}) => {
  const [browserOpen, setBrowserOpen] = useState<boolean>(true);
  const [browserTab, setBrowserTab] = useState<BrowserTab>('FRAUD');
  const [payFrom, setPayFrom] = useState<'BANK' | 'WALLET'>('BANK');
  const [feedback, setFeedback] = useState<{ text: string; kind: 'ok' | 'err' } | null>(null);

  // Interactive Social-Engineering / Spoof Timing Mini-Game State
  const [activeScenario, setActiveScenario] = useState<LaptopFraudScenario | null>(null);
  const [miniStage, setMiniStage] = useState<1 | 2 | 3>(1);
  const [suspicion, setSuspicion] = useState<number>(0);
  const [signalCursor, setSignalCursor] = useState<number>(15);
  const [signalDir, setSignalDir] = useState<1 | -1>(1);
  const [cashoutUsdInput, setCashoutUsdInput] = useState<string>('500');
  const [cashoutTarget, setCashoutTarget] = useState<'BANK' | 'WALLET'>('BANK');

  useEffect(() => {
    if (!isOpen || !activeScenario || laptopBroken) return;
    const timer = window.setInterval(() => {
      setSuspicion((prev) => {
        const step = laptopPrivacyTier === 'SOCKS5' ? 2.1 : 3.2;
        const next = Math.min(100, prev + step);
        if (next >= 100) {
          const failRes = onCompleteFraudMiniGame?.(0, 12, activeScenario.title, {
            failed: true,
            wearDamage: 36,
          });
          setFeedback({
            text:
              failRes?.msg ||
              `🚨 Target flagged "${activeScenario.title}" & overloaded your board! Zero BTC earned.`,
            kind: 'err',
          });
          setActiveScenario(null);
          return 0;
        }
        return next;
      });
      if (miniStage === 3) {
        setSignalCursor((prev) => {
          const speed = 13.0;
          let next = prev + signalDir * speed;
          if (next >= 98) {
            next = 98;
            setSignalDir(-1);
          } else if (next <= 2) {
            next = 2;
            setSignalDir(1);
          }
          return next;
        });
      }
    }, 120);
    return () => window.clearInterval(timer);
  }, [isOpen, activeScenario, miniStage, signalDir, laptopPrivacyTier, laptopBroken, onCompleteFraudMiniGame]);

  useEffect(() => {
    if (!isOpen || !laptopOwned || !powerSummary.effectivePowerOn || !browserOpen) return;
    if (browserTab === 'COVER') return;
    const homeWifi = isHomeBroadbandActive(homeBroadband, dayNumber, powerSummary.effectivePowerOn);
    if (!homeWifi && mobileDataMb <= 0) return;
    const timer = window.setInterval(() => {
      const perTickMb = DATA_BURN_RATES_MB.LAPTOP_FRAUD_AND_RAMAZON_PER_MIN * (2 / 60);
      const res = onConsumeOnlineData?.(perTickMb, { silentZero: true });
      if (res && !res.ok) {
        setActiveScenario(null);
        setFeedback({
          text: '📡 Out of Data (0 MB)! Online browser session paused — top up SIM data or activate Home Wi-Fi.',
          kind: 'err',
        });
      }
    }, 2000);
    return () => window.clearInterval(timer);
  }, [
    isOpen,
    laptopOwned,
    powerSummary.effectivePowerOn,
    browserOpen,
    browserTab,
    homeBroadband,
    dayNumber,
    mobileDataMb,
    onConsumeOnlineData,
  ]);

  if (!isOpen) return null;

  const powerOnline = powerSummary.effectivePowerOn;
  const cover = computeLegitCoverSummary({
    ownedBusinesses,
    rentedCommercial,
    ownedExportBusinesses,
    ownedProperties,
    ownedVehiclesCount,
    hiredFleetCount,
    hasSolar,
    isUberRegistered,
    alabaWholesaleRevenueTotal,
  });

  const activePrivacy = LAPTOP_PRIVACY_TIERS[laptopPrivacyTier];
  const hasDarkwebTunnel = laptopPrivacyTier === 'VPN' || laptopPrivacyTier === 'SOCKS5';
  const totalNairaAvailable = payFrom === 'BANK' ? bankBalanceNaira : walletNaira;
  const homeWifiOnline = isHomeBroadbandActive(homeBroadband, dayNumber, powerOnline);
  const hasInternet = homeWifiOnline || mobileDataMb > 0;
  const netLabel = homeWifiOnline
    ? `${homeBroadband?.provider === 'MOONLINK' ? 'Moonlink Dish' : 'Fiber2 Wi-Fi'} (${homeBroadband?.remainingGb.toFixed(0)}GB)`
    : mobileDataMb > 0
      ? `Hotspot ${MOBILE_CARRIERS[mobileCarrierId].name} (${formatMbCompact(mobileDataMb)})`
      : 'OFFLINE (0 MB)';

  const liveUsdNgnRate = getLiveUsdNgnRate(usdtNairaPrice);
  const laptopUsdValue = btcToUsd(laptopBtcBalance);
  const parsedCashoutUsd = Math.max(0, Math.round(Number(cashoutUsdInput) || 0));
  const otcFeeUsd = Math.round(parsedCashoutUsd * WIRE_COLE_FEE_RATE);
  const otcNetUsd = Math.max(0, parsedCashoutUsd - otcFeeUsd);
  const otcNairaPreview = Math.round(otcNetUsd * liveUsdNgnRate);
  const milestonePct = Math.min(100, Math.round((wireColeTotalUsdTraded / WIRE_COLE_MILESTONE_USD) * 100));

  const traceTone =
    efccTraceMeter >= 75
      ? 'text-rose-400 border-rose-500/60 bg-rose-950/60'
      : efccTraceMeter >= 40
        ? 'text-amber-300 border-amber-500/50 bg-amber-950/45'
        : 'text-emerald-300 border-emerald-500/40 bg-emerald-950/40';

  return (
    <div
      onPointerDown={(e) => e.stopPropagation()}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-[125] bg-slate-950/88 backdrop-blur-sm flex items-center justify-center p-2.5 sm:p-5 pointer-events-auto"
    >
      {/* Matte Laptop Chassis */}
      <div className="w-full max-w-4xl h-[90dvh] max-h-[760px] bg-slate-900 border-4 border-slate-700 rounded-3xl shadow-2xl flex flex-col overflow-hidden">
        {/* Top OS Bezel / Status Bar */}
        <div className="h-11 px-4 bg-slate-950 border-b border-slate-800 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <Laptop className="w-4 h-4 text-purple-400 shrink-0" />
            <span className="text-xs font-mono font-bold text-slate-200 truncate">
              EkoBook Pro · Indoor Workstation
            </span>
            <span
              className={`hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-md border text-[10px] font-mono tabular-nums ${
                powerOnline
                  ? 'border-emerald-500/40 bg-emerald-950/60 text-emerald-300'
                  : 'border-rose-500/50 bg-rose-950/60 text-rose-300'
              }`}
            >
              {powerSummary.powerSourceLabel}
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <span
              className={`px-2 py-0.5 rounded-md border text-[10px] font-mono font-bold tabular-nums ${
                laptopBroken
                  ? 'text-rose-300 border-rose-500/60 bg-rose-950/60'
                  : laptopHealth < 50
                  ? 'text-amber-300 border-amber-500/50 bg-amber-950/50'
                  : 'text-sky-300 border-sky-500/40 bg-sky-950/40'
              }`}
            >
              {laptopBroken ? 'BOARD FAULT' : `HW ${laptopHealth}%`}
            </span>
            <span className={`px-2 py-0.5 rounded-md border text-[10px] font-mono font-bold tabular-nums ${traceTone}`}>
              LFCC TRACE {efccTraceMeter}%
            </span>
            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-lg bg-slate-800 hover:bg-rose-600 text-slate-300 hover:text-white flex items-center justify-center cursor-pointer transition-colors"
              aria-label="Close Laptop"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Screen Body */}
        {!powerOnline ? (
          <div className="flex-1 bg-slate-950 flex flex-col items-center justify-center p-6 text-center space-y-4">
            <div className="w-16 h-16 rounded-2xl bg-rose-950/70 border border-rose-500/50 flex items-center justify-center">
              <ZapOff className="w-8 h-8 text-rose-400" />
            </div>
            <div className="max-w-md space-y-2">
              <h3 className="text-lg font-black text-white">No Power — Laptop Cannot Boot</h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                This workstation only runs inside your house while active power is online. Your current Band{' '}
                <strong className="text-amber-300">{powerSummary.band}</strong> feeder is in blackout and no Solar/Generator is supplying power.
              </p>
            </div>
            <div className="text-[11px] font-mono text-amber-300 bg-slate-900 border border-slate-800 px-4 py-2.5 rounded-xl">
              Turn ON your Home Generator, buy SolarFirst + Batteries, or wait for NEPA light!
            </div>
          </div>
        ) : !laptopOwned ? (
          <div className="flex-1 bg-slate-950 flex flex-col items-center justify-center p-6 text-center space-y-4">
            <div className="w-16 h-16 rounded-2xl bg-purple-950/70 border border-purple-500/50 flex items-center justify-center">
              <Lock className="w-8 h-8 text-purple-300" />
            </div>
            <div className="max-w-md space-y-2">
              <h3 className="text-lg font-black text-white">Laptop Not Connected / Confiscated</h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                Visit <strong className="text-purple-300">&ldquo;Wire&rdquo; Cole</strong> at Oniru Beach Cabanas, Club Muilox, or Oba&apos;s Lounge to purchase an underground laptop (₦220,000).
              </p>
            </div>
          </div>
        ) : laptopBroken ? (
          <div className="flex-1 bg-slate-950 flex flex-col items-center justify-center p-6 text-center space-y-4">
            <div className="w-16 h-16 rounded-2xl bg-rose-950/80 border-2 border-rose-500/60 flex items-center justify-center">
              <Wrench className="w-8 h-8 text-rose-400" />
            </div>
            <div className="max-w-md space-y-2">
              <h3 className="text-lg font-black text-rose-300">Motherboard Thermal Failure — Laptop Stopped Working</h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                Heavy spoof workloads and counter-intrusion spikes burned out your EkoBook board (Health 0%). Pack this laptop into your <strong className="text-amber-300">Bag</strong> and drive or walk to <strong className="text-amber-300">Computer Village (Otigba St, Ikeja)</strong> for hardware repair.
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-2.5">
              {onToggleLaptopInBag && (
                <button
                  type="button"
                  onClick={() => {
                    const res = onToggleLaptopInBag();
                    setFeedback({ text: res.msg, kind: res.ok ? 'ok' : 'err' });
                  }}
                  className={`px-4 py-2.5 rounded-xl font-black text-xs flex items-center gap-2 cursor-pointer ${
                    laptopInBag
                      ? 'bg-emerald-500/20 border border-emerald-400/60 text-emerald-200'
                      : 'bg-amber-400 hover:bg-amber-300 text-slate-950'
                  }`}
                >
                  <Backpack className="w-4 h-4" />
                  <span>
                    {laptopInBag
                      ? '✅ Packed in Bag — Head to Computer Village (Ikeja)'
                      : '🎒 Pack Broken Laptop into Bag'}
                  </span>
                </button>
              )}
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs cursor-pointer"
              >
                Close Laptop
              </button>
            </div>
            {feedback && (
              <div className="text-xs font-mono text-amber-300 bg-slate-900 border border-slate-700 px-3 py-2 rounded-xl">
                {feedback.text}
              </div>
            )}
          </div>
        ) : (
          /* Desktop Canvas */
          <div className="flex-1 bg-gradient-to-br from-slate-950 via-[#0f172a] to-slate-900 flex flex-col overflow-hidden">
            {/* Desktop Workspace Area */}
            <div className="flex-1 p-2.5 sm:p-4 flex flex-col overflow-hidden">
              {!browserOpen ? (
                /* Clean Minimal Desktop: ONLY Browser icon at first (plus unlocked privacy badge) */
                <div className="flex-1 flex flex-col justify-between p-4">
                  <div className="flex flex-wrap items-start gap-6">
                    <button
                      type="button"
                      onClick={() => setBrowserOpen(true)}
                      className="flex flex-col items-center gap-2 p-3 rounded-2xl bg-slate-900/70 hover:bg-slate-800 border border-slate-700/70 w-28 cursor-pointer transition"
                    >
                      <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-sky-500 to-indigo-600 flex items-center justify-center shadow-lg">
                        <Globe className="w-7 h-7 text-white" />
                      </div>
                      <span className="text-xs font-semibold text-white">EkoBrowse</span>
                    </button>
                  </div>

                  <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 text-[11px] font-mono text-slate-400 flex flex-wrap items-center justify-between gap-2">
                    <span>Desktop minimal mode · Open EkoBrowse to access Software Store &amp; .onion markets</span>
                    <span className="text-amber-300 tabular-nums">Wallet: {laptopBtcBalance.toFixed(5)} BTC</span>
                  </div>
                </div>
              ) : (
                /* EkoBrowse Window */
                <div className="flex-1 bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl flex flex-col overflow-hidden">
                  {/* Browser Top Bar */}
                  <div className="px-3 py-2 bg-slate-950 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2 shrink-0">
                    <div className="flex items-center gap-2 min-w-0 flex-1">
                      <Globe className="w-4 h-4 text-sky-400 shrink-0" />
                    <div className="flex-1 min-w-0 bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1 text-[11px] font-mono text-slate-300 truncate">
                        {browserTab === 'FRAUD'
                          ? 'http://spoof-ops.onion/wire-desk'
                          : browserTab === 'RAMAZON'
                            ? 'https://ramazon-btc.global/cargo'
                            : browserTab === 'STORE'
                              ? 'https://software.eko.ng/privacy-tools'
                              : browserTab === 'COVER'
                                ? 'https://ledger.eko.local/lfcc-audit-shield'
                                : 'http://lagos-node-v3.onion/market'}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          if (onOpenDataTopUp) {
                            onClose();
                            onOpenDataTopUp();
                          }
                        }}
                        title="Open SIM Data & Home Wi-Fi Top-Up"
                        className={`px-2 py-1 rounded-lg border text-[10px] font-mono font-bold flex items-center gap-1 cursor-pointer transition hover:brightness-110 ${
                          homeWifiOnline
                            ? 'bg-emerald-950/70 border-emerald-500/50 text-emerald-300'
                            : mobileDataMb > 0
                              ? 'bg-amber-950/70 border-amber-500/50 text-amber-300'
                              : 'bg-rose-950/80 border-rose-500 text-rose-300 animate-pulse'
                        }`}
                      >
                        <Wifi className="w-3 h-3" />
                        <span>{netLabel}</span>
                      </button>
                      <span
                        className={`px-2 py-1 rounded-lg border text-[10px] font-mono font-bold flex items-center gap-1 ${
                          laptopPrivacyTier === 'SOCKS5'
                            ? 'bg-emerald-950/70 border-emerald-500/50 text-emerald-300'
                            : laptopPrivacyTier === 'VPN'
                              ? 'bg-sky-950/70 border-sky-500/50 text-sky-300'
                              : 'bg-rose-950/80 border-rose-500 text-rose-300'
                        }`}
                      >
                        <span>
                          {laptopPrivacyTier === 'NONE'
                            ? 'EXPOSED IP'
                            : laptopPrivacyTier === 'VPN'
                              ? 'VPN (-45%)'
                              : 'SOCKS5 (-80%)'}
                        </span>
                      </span>
                      <button
                        type="button"
                        onClick={() => setBrowserOpen(false)}
                        className="px-2 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-[10px] font-mono text-slate-300 cursor-pointer"
                      >
                        Minimize
                      </button>
                    </div>
                  </div>

                  {/* Browser Navigation Tabs */}
                  <div className="grid grid-cols-5 bg-slate-950/60 border-b border-slate-800 text-[10px] sm:text-[11px] font-bold shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setFeedback(null);
                        setBrowserTab('FRAUD');
                      }}
                      className={`py-2.5 flex items-center justify-center gap-1 border-b-2 cursor-pointer ${
                        browserTab === 'FRAUD'
                          ? 'border-amber-400 text-amber-300 bg-slate-900'
                          : 'border-transparent text-slate-400 hover:text-white'
                      }`}
                    >
                      <Terminal className="w-3.5 h-3.5 text-amber-400" />
                      <span>Fraud Ops</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setFeedback(null);
                        setBrowserTab('RAMAZON');
                      }}
                      className={`py-2.5 flex items-center justify-center gap-1 border-b-2 cursor-pointer ${
                        browserTab === 'RAMAZON'
                          ? 'border-cyan-400 text-cyan-300 bg-slate-900'
                          : 'border-transparent text-slate-400 hover:text-white'
                      }`}
                    >
                      <ShoppingBag className="w-3.5 h-3.5 text-cyan-300" />
                      <span>Ramazon</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setFeedback(null);
                        setBrowserTab('DARKWEB');
                      }}
                      className={`py-2.5 flex items-center justify-center gap-1 border-b-2 cursor-pointer ${
                        browserTab === 'DARKWEB'
                          ? 'border-purple-400 text-purple-300 bg-slate-900'
                          : 'border-transparent text-slate-400 hover:text-white'
                      }`}
                    >
                      <Bitcoin className="w-3.5 h-3.5 text-purple-300" />
                      <span>.onion</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setFeedback(null);
                        setBrowserTab('STORE');
                      }}
                      className={`py-2.5 flex items-center justify-center gap-1 border-b-2 cursor-pointer ${
                        browserTab === 'STORE'
                          ? 'border-sky-400 text-sky-300 bg-slate-900'
                          : 'border-transparent text-slate-400 hover:text-white'
                      }`}
                    >
                      <Store className="w-3.5 h-3.5" />
                      <span>VPN/SOCKS5</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setFeedback(null);
                        setBrowserTab('COVER');
                      }}
                      className={`py-2.5 flex items-center justify-center gap-1 border-b-2 cursor-pointer ${
                        browserTab === 'COVER'
                          ? 'border-emerald-400 text-emerald-300 bg-slate-900'
                          : 'border-transparent text-slate-400 hover:text-white'
                      }`}
                    >
                      <Briefcase className="w-3.5 h-3.5" />
                      <span>Audit Shield</span>
                    </button>
                  </div>

                  {/* Browser Content Viewport */}
                  <div className="flex-1 overflow-y-auto p-3.5 sm:p-4 space-y-3.5">
                    {!hasInternet && browserTab !== 'COVER' && (
                      <NoDataPromptBanner
                        title="No Data — EkoBrowse Session Paused (2.5 MB/min)"
                        onTopUp={
                          onOpenDataTopUp
                            ? () => {
                                onClose();
                                onOpenDataTopUp();
                              }
                            : undefined
                        }
                      />
                    )}
                    {feedback && (
                      <div
                        className={`p-3 rounded-xl border text-xs font-medium ${
                          feedback.kind === 'ok'
                            ? 'bg-emerald-950/60 border-emerald-500/50 text-emerald-200'
                            : 'bg-rose-950/70 border-rose-500/60 text-rose-200'
                        }`}
                      >
                        {feedback.text}
                      </div>
                    )}

                    {/* TAB 0: LAPTOP FRAUD MINI-GAME (USD -> BTC) & WIRE COLE 10% OTC EXCHANGE */}
                    {browserTab === 'FRAUD' && (
                      <div className="space-y-3.5">
                        {/* Wallet + Wire Cole $10k Milestone Bar */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 space-y-1">
                            <div className="text-[10px] font-mono text-slate-400 uppercase">
                              Darkweb BTC Wallet ({laptopFraudRunsCompleted} runs done)
                            </div>
                            <div className="flex items-baseline justify-between gap-2">
                              <span className="text-base font-black font-mono text-amber-300 tabular-nums">
                                {laptopBtcBalance.toFixed(6)} BTC
                              </span>
                              <span className="text-xs font-mono font-bold text-emerald-400 tabular-nums">
                                ≈ ${laptopUsdValue.toLocaleString()}
                              </span>
                            </div>
                          </div>

                          <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 space-y-1.5">
                            <div className="flex items-center justify-between text-[10px] font-mono">
                              <span className="text-fuchsia-300 font-bold uppercase">
                                Wire Cole $10k VIP Milestone
                              </span>
                              <span className="text-white font-black tabular-nums">
                                ${Math.round(wireColeTotalUsdTraded).toLocaleString()} / $10,000
                              </span>
                            </div>
                            <div className="h-2 rounded-full bg-slate-900 border border-slate-800 overflow-hidden">
                              <div
                                className="h-full bg-gradient-to-r from-amber-400 to-fuchsia-500 transition-all"
                                style={{ width: `${milestonePct}%` }}
                              />
                            </div>
                            <div className="text-[10px] text-slate-400">
                              {muilox10kInviteUnlocked || wireColeTotalUsdTraded >= WIRE_COLE_MILESTONE_USD
                                ? '🍾 Unlocked! Pull up to Club Muilox VIP (7,435m) to celebrate or meet Rico.'
                                : `Cash out $${Math.max(0, WIRE_COLE_MILESTONE_USD - Math.round(wireColeTotalUsdTraded)).toLocaleString()} more via Wire Cole to unlock Club Muilox VIP invite.`}
                            </div>
                          </div>
                        </div>

                        {!hasDarkwebTunnel ? (
                          <div className="p-5 rounded-2xl bg-rose-950/75 border-2 border-rose-500 text-center space-y-3">
                            <ShieldAlert className="w-10 h-10 text-rose-400 mx-auto" />
                            <div className="text-sm font-black font-mono text-rose-200">
                              [VPN OR SOCKS5 REQUIRED FOR FRAUD OPS]
                            </div>
                            <p className="text-xs text-rose-100 max-w-md mx-auto">
                              Install <strong>Standard VPN (₦180k)</strong> for $150–$750 ops or <strong>Residential SOCKS5 Proxy (₦650k)</strong> for $550–$1,500 whale ops.
                            </p>
                            <button
                              type="button"
                              onClick={() => setBrowserTab('STORE')}
                              className="px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs cursor-pointer"
                            >
                              Open VPN / SOCKS5 Store
                            </button>
                          </div>
                        ) : !hasInternet ? (
                          <NoDataPromptBanner
                            title="No Data — Fraud Ops Server Offline"
                            onTopUp={
                              onOpenDataTopUp
                                ? () => {
                                    onClose();
                                    onOpenDataTopUp();
                                  }
                                : undefined
                            }
                          />
                        ) : activeScenario ? (
                          /* ACTIVE INTERACTIVE SPOOF & TIMING MINI-GAME */
                          <div className="p-4 rounded-2xl bg-slate-950 border-2 border-amber-400/70 space-y-3.5">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div>
                                <div className="text-[10px] font-mono text-amber-300 font-bold uppercase">
                                  Stage {miniStage} of 3 · Social-Engineering Spoof
                                </div>
                                <div className="text-sm font-black text-white">{activeScenario.title}</div>
                              </div>
                              <button
                                type="button"
                                onClick={() => setActiveScenario(null)}
                                className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-[10px] font-mono text-slate-300 cursor-pointer"
                              >
                                Abort Job
                              </button>
                            </div>

                            {/* Live Suspicion Bar */}
                            <div className="space-y-1">
                              <div className="flex items-center justify-between text-[11px] font-mono">
                                <span className="text-slate-300">Target Suspicion Meter</span>
                                <span
                                  className={`font-black tabular-nums ${
                                    suspicion >= 70 ? 'text-rose-400' : suspicion >= 40 ? 'text-amber-300' : 'text-emerald-300'
                                  }`}
                                >
                                  {Math.round(suspicion)}% / 100%
                                </span>
                              </div>
                              <div className="h-2.5 rounded-full bg-slate-900 border border-slate-800 overflow-hidden">
                                <div
                                  className={`h-full transition-all ${
                                    suspicion >= 70 ? 'bg-rose-500' : suspicion >= 40 ? 'bg-amber-400' : 'bg-emerald-400'
                                  }`}
                                  style={{ width: `${Math.min(100, suspicion)}%` }}
                                />
                              </div>
                            </div>

                            {miniStage === 1 && (
                              <div className="space-y-2">
                                <div className="text-xs text-slate-300">
                                  1. Match the cleanest spoofed email header for target domain{' '}
                                  <code className="px-1.5 py-0.5 rounded bg-slate-900 text-amber-300">
                                    {activeScenario.targetDomain}
                                  </code>
                                  :
                                </div>
                                <div className="space-y-1.5">
                                  {activeScenario.spoofOptions.map((opt, idx) => (
                                    <button
                                      key={idx}
                                      type="button"
                                      onClick={() => {
                                        if (opt.isCorrect) {
                                          soundEngine.playUpgradeChime();
                                          setMiniStage(2);
                                        } else {
                                          setSuspicion((s) => Math.min(100, s + 34));
                                          setFeedback({
                                            text: '⚠️ Obvious fake sender domain! Target suspicion jumped +34%. Pick the clean match fast.',
                                            kind: 'err',
                                          });
                                        }
                                      }}
                                      className="w-full text-left px-3 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-mono text-white cursor-pointer"
                                    >
                                      {opt.label}
                                    </button>
                                  ))}
                                </div>
                              </div>
                            )}

                            {miniStage === 2 && (
                              <div className="space-y-2">
                                <div className="text-xs font-semibold text-amber-200 bg-slate-900 border border-slate-800 p-2.5 rounded-xl">
                                  2. Target asks: {activeScenario.promptQuestion}
                                </div>
                                <div className="space-y-1.5">
                                  {activeScenario.replyOptions.map((opt, idx) => (
                                    <button
                                      key={idx}
                                      type="button"
                                      onClick={() => {
                                        if (opt.isCorrect) {
                                          soundEngine.playUpgradeChime();
                                          setSignalCursor(12);
                                          setSignalDir(1);
                                          setMiniStage(3);
                                        } else {
                                          setSuspicion((s) => Math.min(100, s + 34));
                                          setFeedback({
                                            text: '⚠️ That reply triggered a security red flag (+34% suspicion)! Pick the calm, professional response.',
                                            kind: 'err',
                                          });
                                        }
                                      }}
                                      className="w-full text-left px-3 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs text-white cursor-pointer"
                                    >
                                      {opt.label}
                                    </button>
                                  ))}
                                </div>
                              </div>
                            )}

                            {miniStage === 3 && (
                              <div className="space-y-3">
                                <div className="text-xs text-slate-300">
                                  3. Click <strong className="text-emerald-300">ROUTE PAYLOAD</strong> when the fast needle hits the tight{' '}
                                  <strong className="text-emerald-400">green 43%–57% window</strong>!
                                </div>
                                <div className="relative h-7 rounded-xl bg-slate-900 border border-slate-700 overflow-hidden">
                                  <div
                                    className="absolute inset-y-0 bg-emerald-500/40 border-x-2 border-emerald-400"
                                    style={{ left: '43%', width: '14%' }}
                                  />
                                  <div
                                    className="absolute top-0.5 bottom-0.5 w-2 rounded bg-amber-300 shadow-[0_0_10px_#fcd34d]"
                                    style={{ left: `calc(${signalCursor}% - 4px)` }}
                                  />
                                </div>
                                <button
                                  type="button"
                                  onClick={() => {
                                    if (signalCursor >= 43 && signalCursor <= 57) {
                                      const span = activeScenario.rewardUsdMax - activeScenario.rewardUsdMin;
                                      const rewardUsd = Math.round(
                                        activeScenario.rewardUsdMin + Math.random() * span
                                      );
                                      const res = onCompleteFraudMiniGame?.(
                                        rewardUsd,
                                        activeScenario.baseTraceGain,
                                        activeScenario.title,
                                        { failed: false, wearDamage: 12 }
                                      );
                                      setActiveScenario(null);
                                      if (res) {
                                        soundEngine.playCoin();
                                        setFeedback({ text: res.msg, kind: res.ok ? 'ok' : 'err' });
                                      }
                                    } else {
                                      setSuspicion((s) => Math.min(100, s + 28));
                                      setFeedback({
                                        text: '⚠️ Missed the tight timing window (+28% suspicion)! Hit 43%–57% cleanly.',
                                        kind: 'err',
                                      });
                                    }
                                  }}
                                  className="w-full py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                                >
                                  <Zap className="w-4 h-4" />
                                  <span>ROUTE PAYLOAD NOW</span>
                                </button>
                              </div>
                            )}
                          </div>
                        ) : (
                          /* SCENARIO SELECTOR GRID */
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                            {LAPTOP_FRAUD_SCENARIOS.map((sc) => {
                              const lockedSocks5 = sc.tierRequired === 'SOCKS5' && laptopPrivacyTier !== 'SOCKS5';
                              return (
                                <div
                                  key={sc.id}
                                  className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800 flex flex-col justify-between gap-2.5"
                                >
                                  <div className="space-y-1">
                                    <div className="flex items-center justify-between gap-2">
                                      <span
                                        className={`px-1.5 py-0.5 rounded text-[9px] font-mono font-black ${
                                          sc.tierRequired === 'SOCKS5'
                                            ? 'bg-emerald-500/20 text-emerald-300'
                                            : 'bg-sky-500/20 text-sky-300'
                                        }`}
                                      >
                                        {sc.tierRequired} TIER
                                      </span>
                                      <span className="text-xs font-mono font-black text-amber-300">
                                        ${sc.rewardUsdMin}–${sc.rewardUsdMax} BTC
                                      </span>
                                    </div>
                                    <div className="text-xs sm:text-sm font-black text-white">{sc.title}</div>
                                    <div className="text-[10px] font-mono text-slate-400 truncate">
                                      Target: {sc.targetDomain}
                                    </div>
                                  </div>
                                  <button
                                    type="button"
                                    disabled={lockedSocks5}
                                    onClick={() => {
                                      setFeedback(null);
                                      setActiveScenario(sc);
                                      setMiniStage(1);
                                      setSuspicion(8);
                                      setSignalCursor(15);
                                    }}
                                    className="w-full py-2 rounded-xl bg-amber-400 hover:bg-amber-300 disabled:bg-slate-800 disabled:text-slate-500 text-slate-950 font-black text-[11px] cursor-pointer"
                                  >
                                    {lockedSocks5 ? '🔒 REQUIRES SOCKS5 PROXY' : '▶ LAUNCH SPOOF OP'}
                                  </button>
                                </div>
                              );
                            })}
                          </div>
                        )}

                        {/* WIRE COLE 10% OTC BTC-TO-NAIRA EXCHANGE */}
                        <div className="p-3.5 rounded-2xl bg-slate-950 border border-purple-500/45 space-y-2.5">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <ArrowRightLeft className="w-4 h-4 text-purple-300 shrink-0" />
                              <div>
                                <div className="text-xs font-black text-white">
                                  Wire Cole OTC BTC ➔ Naira Desk (771-4092)
                                </div>
                                <div className="text-[10px] font-mono text-slate-400">
                                  Min ${WIRE_COLE_MIN_CASHOUT_USD} · 10% Vendor Fee · ₦2M / 3-Day Cap · Live Rate ₦{liveUsdNgnRate.toLocaleString()}/$
                                </div>
                              </div>
                            </div>
                            <div className="flex gap-1 bg-slate-900 p-1 rounded-lg border border-slate-800 text-[10px] font-mono">
                              <button
                                type="button"
                                onClick={() => setCashoutTarget('BANK')}
                                className={`px-2 py-1 rounded cursor-pointer ${
                                  cashoutTarget === 'BANK' ? 'bg-sky-500 text-slate-950 font-bold' : 'text-slate-400'
                                }`}
                              >
                                Bank
                              </button>
                              <button
                                type="button"
                                onClick={() => setCashoutTarget('WALLET')}
                                className={`px-2 py-1 rounded cursor-pointer ${
                                  cashoutTarget === 'WALLET' ? 'bg-amber-400 text-slate-950 font-bold' : 'text-slate-400'
                                }`}
                              >
                                Cash
                              </button>
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center gap-2">
                            <input
                              type="number"
                              min={WIRE_COLE_MIN_CASHOUT_USD}
                              step={50}
                              value={cashoutUsdInput}
                              onChange={(e) => setCashoutUsdInput(e.target.value)}
                              className="w-28 rounded-xl bg-slate-900 border border-slate-700 px-3 py-2 text-xs font-mono font-bold text-white"
                            />
                            {[500, 1000, 2500].map((preset) => (
                              <button
                                key={preset}
                                type="button"
                                onClick={() => setCashoutUsdInput(String(preset))}
                                className="px-2.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-[11px] font-mono font-bold text-amber-300 cursor-pointer"
                              >
                                ${preset.toLocaleString()}
                              </button>
                            ))}
                            <button
                              type="button"
                              onClick={() => setCashoutUsdInput(String(Math.floor(laptopUsdValue)))}
                              className="px-2.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-[11px] font-mono font-bold text-emerald-300 cursor-pointer"
                            >
                              MAX (${Math.floor(laptopUsdValue).toLocaleString()})
                            </button>
                          </div>

                          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono bg-slate-900 px-3 py-2 rounded-xl border border-slate-800">
                            <span className="text-slate-300">
                              ${parsedCashoutUsd.toLocaleString()} − 10% (${otcFeeUsd.toLocaleString()}) ={' '}
                              <strong className="text-white">${otcNetUsd.toLocaleString()} net</strong>
                            </span>
                            <span className="text-emerald-400 font-black">
                              ≈ ₦{otcNairaPreview.toLocaleString()}
                            </span>
                          </div>

                          <button
                            type="button"
                            disabled={
                              !hasInternet ||
                              !onWireColeCashout ||
                              parsedCashoutUsd < WIRE_COLE_MIN_CASHOUT_USD ||
                              laptopUsdValue + 0.5 < parsedCashoutUsd
                            }
                            onClick={() => {
                              if (!onWireColeCashout) return;
                              const res = onWireColeCashout(parsedCashoutUsd, cashoutTarget);
                              setFeedback({ text: res.msg, kind: res.ok ? 'ok' : 'err' });
                              if (res.ok) soundEngine.playCoin();
                            }}
                            className="w-full py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 disabled:bg-slate-800 disabled:text-slate-500 text-white font-black text-xs cursor-pointer"
                          >
                            {!hasInternet
                              ? 'OFFLINE — TOP UP DATA TO ACCESS OTC DESK'
                              : parsedCashoutUsd < WIRE_COLE_MIN_CASHOUT_USD
                                ? `MINIMUM CASHOUT IS $${WIRE_COLE_MIN_CASHOUT_USD} BTC`
                                : laptopUsdValue + 0.5 < parsedCashoutUsd
                                  ? `NEED $${parsedCashoutUsd.toLocaleString()} IN LAPTOP BTC WALLET`
                                  : `TRADE $${parsedCashoutUsd.toLocaleString()} BTC WITH WIRE COLE (+₦${otcNairaPreview.toLocaleString()})`}
                          </button>

                          <WireColePayoutTrackerCard
                            tickets={wireColePayoutTickets}
                            dayNumber={dayNumber}
                          />
                        </div>
                      </div>
                    )}

                    {/* TAB 0B: RAMAZON BTC IMPORT STOREFRONT */}
                    {browserTab === 'RAMAZON' && (
                      <RamazonStoreView
                        hasInternet={hasInternet}
                        dayNumber={dayNumber}
                        selectedBusId={selectedBusId}
                        laptopBtcBalance={laptopBtcBalance}
                        usdtNairaPrice={usdtNairaPrice}
                        ramazonShipments={ramazonShipments}
                        ramazonCargoInventory={ramazonCargoInventory}
                        ramazonMonthlySales={ramazonMonthlySales}
                        onOrderItem={onOrderRamazonItem}
                        onClaimShipment={onClaimRamazonShipment}
                        onNavigateToBuyer={(hubId) => {
                          onNavigateToRamazonBuyer?.(hubId);
                          onClose();
                        }}
                        onOpenDataTopUp={
                          onOpenDataTopUp
                            ? () => {
                                onClose();
                                onOpenDataTopUp();
                              }
                            : undefined
                        }
                      />
                    )}

                    {/* TAB 1: SOFTWARE STORE (VPN & SOCKS5) */}
                    {browserTab === 'STORE' && (
                      <div className="space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-950 border border-slate-800 rounded-xl p-3">
                          <div>
                            <div className="text-xs font-bold text-white">Network Privacy Store</div>
                            <div className="text-[11px] text-slate-400">
                              Active Layer: <strong className="text-sky-300">{activePrivacy.name}</strong>
                            </div>
                          </div>
                          <div className="flex items-center gap-1.5 bg-slate-900 p-1 rounded-lg border border-slate-800 text-[10px] font-mono">
                            <button
                              type="button"
                              onClick={() => setPayFrom('BANK')}
                              className={`px-2 py-1 rounded cursor-pointer tabular-nums ${
                                payFrom === 'BANK' ? 'bg-sky-500 text-slate-950 font-bold' : 'text-slate-400'
                              }`}
                            >
                              Bank ₦{bankBalanceNaira.toLocaleString()}
                            </button>
                            <button
                              type="button"
                              onClick={() => setPayFrom('WALLET')}
                              className={`px-2 py-1 rounded cursor-pointer tabular-nums ${
                                payFrom === 'WALLET' ? 'bg-amber-400 text-slate-950 font-bold' : 'text-slate-400'
                              }`}
                            >
                              Cash ₦{walletNaira.toLocaleString()}
                            </button>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          {(['VPN', 'SOCKS5'] as const).map((tierKey) => {
                            const spec = LAPTOP_PRIVACY_TIERS[tierKey];
                            const isOwned =
                              laptopPrivacyTier === tierKey ||
                              (tierKey === 'VPN' && laptopPrivacyTier === 'SOCKS5');
                            const isExactActive = laptopPrivacyTier === tierKey;
                            const canAfford = totalNairaAvailable >= spec.priceNaira;

                            return (
                              <div
                                key={tierKey}
                                className={`p-4 rounded-2xl border space-y-3 ${
                                  isExactActive
                                    ? 'bg-emerald-950/35 border-emerald-500/60'
                                    : 'bg-slate-950 border-slate-800'
                                }`}
                              >
                                <div className="flex items-start justify-between gap-2">
                                  <div>
                                    <div className="text-sm font-black text-white">{spec.name}</div>
                                    <div className="text-[11px] font-mono text-emerald-400 font-bold">
                                      -{spec.traceReductionPercent}% LFCC Digital Trace
                                    </div>
                                  </div>
                                  <span className="text-xs font-mono font-black text-amber-300 tabular-nums">
                                    ₦{spec.priceNaira.toLocaleString()}
                                  </span>
                                </div>
                                <p className="text-xs text-slate-300 leading-relaxed">{spec.description}</p>
                                <button
                                  type="button"
                                  disabled={isOwned || !canAfford}
                                  onClick={() => {
                                    const ok = onBuyPrivacyUpgrade(tierKey, payFrom);
                                    if (ok) {
                                      soundEngine.playUpgradeChime();
                                      setFeedback({
                                        text: `${spec.name} installed! Dark-web traffic now masked (-${spec.traceReductionPercent}% LFCC trace buildup).`,
                                        kind: 'ok',
                                      });
                                    } else {
                                      setFeedback({
                                        text: `Insufficient funds in ${payFrom} — need ₦${spec.priceNaira.toLocaleString()}.`,
                                        kind: 'err',
                                      });
                                    }
                                  }}
                                  className={`w-full py-2.5 rounded-xl font-black text-xs flex items-center justify-center gap-1.5 cursor-pointer transition ${
                                    isOwned
                                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 cursor-default'
                                      : canAfford
                                        ? 'bg-sky-500 hover:bg-sky-400 text-slate-950'
                                        : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                                  }`}
                                >
                                  <ShieldCheck className="w-4 h-4" />
                                  <span>
                                    {isExactActive
                                      ? 'ACTIVE ON WORKSTATION'
                                      : isOwned
                                        ? 'SUPERSEDED BY SOCKS5'
                                        : `INSTALL ${tierKey} · ₦${spec.priceNaira.toLocaleString()}`}
                                  </span>
                                </button>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {/* TAB 2: DARK WEB MARKETPLACE (.onion BTC-ONLY) */}
                    {browserTab === 'DARKWEB' && (
                      <div className="space-y-3">
                        {!hasDarkwebTunnel ? (
                          <div className="p-5 rounded-2xl bg-rose-950/75 border-2 border-rose-500 text-center space-y-3">
                            <ShieldAlert className="w-10 h-10 text-rose-400 mx-auto" />
                            <div className="text-sm sm:text-base font-black font-mono text-rose-200 tracking-wide">
                              [EXPOSED IP — LFCC TRACE RISK: 95%]
                            </div>
                            <p className="text-xs text-rose-100 max-w-lg mx-auto leading-relaxed">
                              Your bare EkoBrowse connection is exposing your Lagos residential IP! Attempting .onion dark-web transactions without a{' '}
                              <strong>Standard VPN (₦180k)</strong> or <strong>Residential SOCKS5 Proxy (₦650k)</strong> alerts LFCC cybercrime monitors instantly.
                            </p>
                            <button
                              type="button"
                              onClick={() => setBrowserTab('STORE')}
                              className="px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs cursor-pointer"
                            >
                              Open Software Store to Install VPN / SOCKS5
                            </button>
                          </div>
                        ) : (
                          <>
                            {/* Hacked BTC Laundering Channels Banner */}
                            <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex flex-wrap items-center justify-between gap-2">
                              <div className="space-y-0.5">
                                <div className="text-[11px] font-mono text-rose-300 font-bold">
                                  DIRECT 9JAVEST DEPOSIT BLOCKED · LAUNDER FIRST
                                </div>
                                <div className="text-xs text-slate-300 tabular-nums">
                                  Laptop Hacked BTC:{' '}
                                  <strong className="text-amber-300 font-mono">
                                    {laptopBtcBalance.toFixed(5)} BTC
                                  </strong>{' '}
                                  · Wash via Wire Cole, Ramazon, or CBC Store
                                </div>
                              </div>
                              <div className="flex flex-wrap items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => setBrowserTab('RAMAZON')}
                                  className="px-3 py-1.5 rounded-lg bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-400/50 text-cyan-200 text-[11px] font-bold cursor-pointer"
                                >
                                  Spend on Ramazon ➔
                                </button>
                                {onOpenMyBizOnPhone && (
                                  <button
                                    type="button"
                                    onClick={onOpenMyBizOnPhone}
                                    className="px-3 py-1.5 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/50 text-emerald-200 text-[11px] font-bold cursor-pointer"
                                  >
                                    Wash via MyBiz CBC Store ➔
                                  </button>
                                )}
                              </div>
                            </div>

                            {/* Darkweb Kits & Jobs Grid */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                              {DARKWEB_LAPTOP_KITS.map((kit) => {
                                const canPayBtc = laptopBtcBalance >= kit.btcCost;
                                const effectiveTraceAdd = Math.max(
                                  4,
                                  Math.round(kit.traceRiskBase * activePrivacy.traceMultiplier)
                                );
                                return (
                                  <div
                                    key={kit.id}
                                    className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800 flex flex-col justify-between gap-3"
                                  >
                                    <div className="space-y-1.5">
                                      <div className="flex items-center justify-between gap-2">
                                        <span className="text-[10px] font-mono font-bold text-purple-300">
                                          {kit.badge}
                                        </span>
                                        <span className="text-[10px] font-mono text-rose-300 tabular-nums">
                                          +{effectiveTraceAdd}% LFCC Trace
                                        </span>
                                      </div>
                                      <div className="text-xs sm:text-sm font-black text-white">
                                        {kit.title}
                                      </div>
                                      <p className="text-[11px] text-slate-400 leading-snug">
                                        {kit.description}
                                      </p>
                                    </div>

                                    <div className="space-y-2 pt-2 border-t border-slate-800/80">
                                      <div className="flex items-center justify-between text-[11px] font-mono">
                                        <span className="text-amber-300 font-bold tabular-nums">
                                          Cost: {kit.btcCost.toFixed(4)} BTC
                                        </span>
                                        <span className="text-emerald-400 font-bold tabular-nums">
                                          {kit.btcPayout > 0
                                            ? `+${kit.btcPayout.toFixed(4)} BTC`
                                            : 'Contraband Vehicle Drop'}
                                        </span>
                                      </div>
                                      <button
                                        type="button"
                                        disabled={!hasInternet || !canPayBtc}
                                        onClick={() => {
                                          const ok = onExecuteDarkwebKit(kit);
                                          if (ok) {
                                            soundEngine.playCoin();
                                            setFeedback({
                                              text:
                                                kit.btcPayout > 0
                                                  ? `Executed "${kit.title}"! +${kit.btcPayout.toFixed(4)} BTC credited to Laptop BTC Wallet (LFCC Trace +${effectiveTraceAdd}%).`
                                                  : `Executed "${kit.title}"! Hidden stash loaded into your active vehicle compartment.`,
                                              kind: 'ok',
                                            });
                                          } else {
                                            setFeedback({
                                              text: `Insufficient Laptop BTC! Run Fraud Ops to earn ${kit.btcCost.toFixed(4)} BTC first.`,
                                              kind: 'err',
                                            });
                                          }
                                        }}
                                        className="w-full py-2 rounded-xl bg-purple-600 hover:bg-purple-500 disabled:bg-slate-800 disabled:text-slate-500 text-white font-black text-[11px] cursor-pointer transition tabular-nums"
                                      >
                                        {!hasInternet
                                          ? 'OFFLINE — TOP UP DATA'
                                          : canPayBtc
                                            ? `PAY ${kit.btcCost.toFixed(4)} BTC & RUN`
                                            : 'NEED HACKED BTC'}
                                      </button>
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          </>
                        )}
                      </div>
                    )}

                    {/* TAB 3: LFCC AUDIT SHIELD & LEGIT BUSINESS COVER */}
                    {browserTab === 'COVER' && (
                      <div className="space-y-3">
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                          <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
                            <div className="text-[10px] font-mono text-slate-400 uppercase">Clean Bank Allowance</div>
                            <div className="text-base font-black font-mono text-amber-300 tabular-nums">
                              ₦{cover.dailyAuditAllowanceNaira.toLocaleString()}/day
                            </div>
                          </div>
                          <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
                            <div className="text-[10px] font-mono text-slate-400 uppercase">Legit Cover Rating</div>
                            <div className="text-base font-black font-mono text-emerald-400 tabular-nums">
                              {cover.legitCoverScore}/100 ({cover.sourcesCount} fronts)
                            </div>
                          </div>
                          <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
                            <div className="text-[10px] font-mono text-slate-400 uppercase">LFCC Trace Meter</div>
                            <div className="text-base font-black font-mono text-rose-400 tabular-nums">
                              {efccTraceMeter}% / 100%
                            </div>
                          </div>
                        </div>

                        <div className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800 space-y-2.5">
                          <div className="flex items-start gap-2">
                            <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                            <p className="text-xs text-slate-300 leading-relaxed">
                              {cover.summaryText} Large unexplained bank inflows above ₦{cover.dailyAuditAllowanceNaira.toLocaleString()}/day alert LFCC financial monitors. Grow Alaba Wholesale volume, OutDrive, Fleet rentals, rareBnB, Export ventures, and legit shops to raise your clean deposit ceiling and cool LFCC trace by -{cover.dailyTraceCooling}%/day.
                            </p>
                          </div>

                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1 text-[11px] font-mono">
                            <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-800">
                              <div className="text-[9px] text-slate-400">Alaba Wholesale</div>
                              <div className="text-emerald-300 font-black tabular-nums">
                                ₦{alabaWholesaleRevenueTotal.toLocaleString()}
                              </div>
                            </div>
                            <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-800">
                              <div className="text-[9px] text-slate-400">Owned Businesses</div>
                              <div className="text-white font-black tabular-nums">{ownedBusinesses.length}</div>
                            </div>
                            <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-800">
                              <div className="text-[9px] text-slate-400">Hired Fleet / OutDrive</div>
                              <div className="text-white font-black tabular-nums">
                                {hiredFleetCount} {isUberRegistered ? '+ OutDrive' : ''}
                              </div>
                            </div>
                            <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-800">
                              <div className="text-[9px] text-slate-400">Daily Trace Cooling</div>
                              <div className="text-sky-300 font-black tabular-nums">-{cover.dailyTraceCooling}%/day</div>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Bottom OS Taskbar */}
            <div className="h-11 px-3 bg-slate-950 border-t border-slate-800 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setBrowserOpen((b) => !b)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer ${
                    browserOpen ? 'bg-sky-500/20 text-sky-300 border border-sky-400/40' : 'bg-slate-800 text-slate-300'
                  }`}
                >
                  <Globe className="w-3.5 h-3.5" />
                  <span>EkoBrowse</span>
                </button>
              </div>
              <div className="text-[11px] font-mono text-slate-400 tabular-nums">
                Hacked BTC: {laptopBtcBalance.toFixed(5)} BTC · Audit Shield: {cover.legitCoverScore}/100
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
