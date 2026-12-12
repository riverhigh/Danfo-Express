import React, { useEffect, useState } from 'react';
import {
  X,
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
  Eraser,
  Cpu,
} from 'lucide-react';
import {
  HomePowerSummary,
  LaptopPrivacyTier,
  LaptopSoftwareId,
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
  PC_SOFTWARE_CATALOG,
  TRACE_SCRUB_COOLDOWN_DAYS,
  TRACE_SCRUB_COST_NAIRA,
  TRACE_SCRUB_REDUCTION,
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
  ownedLaptopSoftware?: LaptopSoftwareId[];
  lastTraceScrubDay?: number;
  onBuyLaptopSoftware?: (
    softwareId: LaptopSoftwareId,
    payFrom: 'WALLET' | 'BANK'
  ) => { ok: boolean; msg: string };
  onScrubLaptopTrace?: (payFrom: 'WALLET' | 'BANK') => { ok: boolean; msg: string };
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
    opts?: { failed?: boolean; wearDamage?: number; streetHeatGain?: number }
  ) => {
    ok: boolean;
    btcEarned: number;
    traceAdded: number;
    brokeLaptop?: boolean;
    laptopHealth?: number;
    msg: string;
  };
  onWireColeCashout?: (
    usdAmount: number,
    targetAccount: 'BANK' | 'WALLET'
  ) => { ok: boolean; nairaNet: number; feeUsd: number; milestoneTriggered?: boolean; msg: string };
  wireColePayoutTickets?: WireColePayoutTicket[];
  selectedBusId?: string;
  ramazonShipments?: RamazonShipmentRecord[];
  ramazonCargoInventory?: Partial<Record<RamazonItemId, number>>;
  ramazonMonthlySales?: Record<string, number>;
  ramazonMonthlyDealsUsed?: number;
  wireColeMonthlyDealsUsed?: number;
  weeklyFraudHacksUsed?: number;
  onStartFraudTry?: () => { ok: boolean; msg: string };
  onOrderRamazonItem?: (itemId: RamazonItemId, qty: number) => { ok: boolean; msg: string };
  onClaimRamazonShipment?: (shipmentId: string) => { ok: boolean; msg: string };
  onNavigateToRamazonBuyer?: (hubId: RamazonBuyerHubId) => void;
  onConsumeOnlineData?: (mbCost: number, opts?: { silentZero?: boolean }) => { ok: boolean; error?: string };
  onOpenDataTopUp?: () => void;
}

type DesktopSection = 'FRAUD' | 'STORE' | 'DARKWEB' | 'RAMAZON' | 'COVER';
type RiskFilter = 'ALL' | 'LOW' | 'HIGH' | 'SYNDICATE';

const RISK_STYLE_MAP: Record<LaptopFraudScenario['riskLabel'], string> = {
  LOW: 'bg-sky-500/15 text-sky-300 border-sky-500/30',
  GUARDED: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
  ELEVATED: 'bg-amber-500/15 text-amber-300 border-amber-500/35',
  HIGH: 'bg-orange-500/15 text-orange-300 border-orange-500/35',
  EXTREME: 'bg-rose-500/15 text-rose-300 border-rose-500/40',
  SYNDICATE: 'bg-fuchsia-500/20 text-fuchsia-300 border-fuchsia-500/45',
};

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
  ownedLaptopSoftware = [],
  lastTraceScrubDay = 0,
  onBuyLaptopSoftware,
  onScrubLaptopTrace,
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
  ramazonMonthlyDealsUsed = 0,
  wireColeMonthlyDealsUsed = 0,
  weeklyFraudHacksUsed = 0,
  onStartFraudTry,
  onOrderRamazonItem,
  onClaimRamazonShipment,
  onNavigateToRamazonBuyer,
  onConsumeOnlineData,
  onOpenDataTopUp,
}) => {
  const [section, setSection] = useState<DesktopSection>('FRAUD');
  const [riskFilter, setRiskFilter] = useState<RiskFilter>('ALL');
  const [payFrom, setPayFrom] = useState<'BANK' | 'WALLET'>('BANK');
  const [feedback, setFeedback] = useState<{ text: string; kind: 'ok' | 'err' } | null>(null);

  const [activeScenario, setActiveScenario] = useState<LaptopFraudScenario | null>(null);
  const [miniStage, setMiniStage] = useState<1 | 2 | 3>(1);
  const [suspicion, setSuspicion] = useState<number>(0);
  const [signalCursor, setSignalCursor] = useState<number>(15);
  const [signalDir, setSignalDir] = useState<1 | -1>(1);
  const [cashoutUsdInput, setCashoutUsdInput] = useState<string>('500');
  const [cashoutTarget, setCashoutTarget] = useState<'BANK' | 'WALLET'>('BANK');

  const softwareSet = new Set<LaptopSoftwareId>(ownedLaptopSoftware);
  if (laptopPrivacyTier === 'VPN') softwareSet.add('VPN');
  if (laptopPrivacyTier === 'SOCKS5') {
    softwareSet.add('VPN');
    softwareSet.add('SOCKS5');
  }

  const hasFraudOS = softwareSet.has('FRAUD_OS');
  const hasSpoofRelay = softwareSet.has('SPOOF_RELAY');
  const hasTraceScrubber = softwareSet.has('TRACE_SCRUBBER');

  useEffect(() => {
    if (!isOpen || !activeScenario || laptopBroken) return;
    const timer = window.setInterval(() => {
      setSuspicion((prev) => {
        const baseStep = laptopPrivacyTier === 'SOCKS5' ? 1.9 : 2.9;
        const relayMult = hasSpoofRelay ? 0.7 : 1.0;
        const step = baseStep * activeScenario.suspicionMultiplier * relayMult;
        const next = Math.min(100, prev + step);
        if (next >= 100) {
          const failRes = onCompleteFraudMiniGame?.(
            0,
            activeScenario.baseTraceGain,
            activeScenario.title,
            {
              failed: true,
              wearDamage: Math.min(45, activeScenario.wearDamage + 12),
              streetHeatGain: Math.max(2, Math.round(activeScenario.streetHeatGain * 0.6)),
            }
          );
          setFeedback({
            text:
              failRes?.msg ||
              `Target flagged "${activeScenario.title}" and overloaded your board. Zero BTC earned.`,
            kind: 'err',
          });
          setActiveScenario(null);
          return 0;
        }
        return next;
      });
      if (miniStage === 3) {
        setSignalCursor((prev) => {
          const speed = 11.5 + activeScenario.riskLevel * 1.1;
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
  }, [
    isOpen,
    activeScenario,
    miniStage,
    signalDir,
    laptopPrivacyTier,
    laptopBroken,
    hasSpoofRelay,
    onCompleteFraudMiniGame,
  ]);

  useEffect(() => {
    if (!isOpen || !laptopOwned || !powerSummary.effectivePowerOn) return;
    if (section === 'COVER' || section === 'STORE') return;
    const homeWifi = isHomeBroadbandActive(homeBroadband, dayNumber, powerSummary.effectivePowerOn);
    if (!homeWifi && mobileDataMb <= 0) return;
    const timer = window.setInterval(() => {
      const perTickMb = DATA_BURN_RATES_MB.LAPTOP_FRAUD_AND_RAMAZON_PER_MIN * (2 / 60);
      const res = onConsumeOnlineData?.(perTickMb, { silentZero: true });
      if (res && !res.ok) {
        setActiveScenario(null);
        setFeedback({
          text: 'Out of Data (0 MB). Online workstation session paused — top up SIM data or activate Home Wi-Fi.',
          kind: 'err',
        });
      }
    }, 2000);
    return () => window.clearInterval(timer);
  }, [
    isOpen,
    laptopOwned,
    powerSummary.effectivePowerOn,
    section,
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
    ? `${homeBroadband?.provider === 'MOONLINK' ? 'Moonlink Dish' : 'Fiber2 Wi-Fi'} (${homeBroadband?.remainingGb.toFixed(0)} GB)`
    : mobileDataMb > 0
      ? `${MOBILE_CARRIERS[mobileCarrierId].name} (${formatMbCompact(mobileDataMb)})`
      : 'OFFLINE (0 MB)';

  const liveUsdNgnRate = getLiveUsdNgnRate(usdtNairaPrice);
  const laptopUsdValue = btcToUsd(laptopBtcBalance);
  const parsedCashoutUsd = Math.max(0, Math.round(Number(cashoutUsdInput) || 0));
  const otcFeeUsd = Math.round(parsedCashoutUsd * WIRE_COLE_FEE_RATE);
  const otcNetUsd = Math.max(0, parsedCashoutUsd - otcFeeUsd);
  const otcNairaPreview = Math.round(otcNetUsd * liveUsdNgnRate);
  const milestonePct = Math.min(100, Math.round((wireColeTotalUsdTraded / WIRE_COLE_MILESTONE_USD) * 100));

  const scrubCooldownLeft = Math.max(0, TRACE_SCRUB_COOLDOWN_DAYS - (dayNumber - lastTraceScrubDay));
  const canScrubNow =
    hasTraceScrubber &&
    efccTraceMeter > 0 &&
    scrubCooldownLeft <= 0 &&
    totalNairaAvailable >= TRACE_SCRUB_COST_NAIRA;

  const filteredScenarios = LAPTOP_FRAUD_SCENARIOS.filter((sc) => {
    if (riskFilter === 'LOW') return sc.riskLevel <= 2;
    if (riskFilter === 'HIGH') return sc.riskLevel === 3 || sc.riskLevel === 4;
    if (riskFilter === 'SYNDICATE') return sc.riskLevel >= 5;
    return true;
  });

  const navItems: Array<{
    id: DesktopSection;
    label: string;
    subtitle: string;
    icon: React.ReactNode;
  }> = [
    {
      id: 'FRAUD',
      label: 'Fraud OS',
      subtitle: hasFraudOS ? 'Tiers 1–6 active' : 'Tiers 1–2',
      icon: <Terminal className="w-4 h-4" />,
    },
    {
      id: 'STORE',
      label: 'Software Market',
      subtitle: `${softwareSet.size}/${PC_SOFTWARE_CATALOG.length} installed`,
      icon: <Store className="w-4 h-4" />,
    },
    {
      id: 'DARKWEB',
      label: '.onion Market',
      subtitle: hasDarkwebTunnel ? 'Tunnel encrypted' : 'VPN required',
      icon: <Bitcoin className="w-4 h-4" />,
    },
    {
      id: 'RAMAZON',
      label: 'Ramazon BTC',
      subtitle: 'Hardware cargo',
      icon: <ShoppingBag className="w-4 h-4" />,
    },
    {
      id: 'COVER',
      label: 'Audit Shield',
      subtitle: `Cover ${cover.legitCoverScore}/100`,
      icon: <Briefcase className="w-4 h-4" />,
    },
  ];

  const handleInstallSoftware = (softId: LaptopSoftwareId) => {
    if (onBuyLaptopSoftware) {
      const res = onBuyLaptopSoftware(softId, payFrom);
      setFeedback({ text: res.msg, kind: res.ok ? 'ok' : 'err' });
      if (res.ok) soundEngine.playUpgradeChime();
      return;
    }
    if (softId === 'VPN' || softId === 'SOCKS5') {
      const ok = onBuyPrivacyUpgrade(softId, payFrom);
      if (ok) {
        soundEngine.playUpgradeChime();
        setFeedback({
          text: `${LAPTOP_PRIVACY_TIERS[softId].name} installed on your workstation.`,
          kind: 'ok',
        });
      } else {
        setFeedback({ text: `Insufficient funds in ${payFrom}.`, kind: 'err' });
      }
    }
  };

  return (
    <div
      onPointerDown={(e) => e.stopPropagation()}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-[125] bg-slate-950/90 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4 pointer-events-auto"
    >
      {/* Widescreen Landscape Workstation */}
      <div className="w-[96vw] max-w-[1260px] h-[88dvh] max-h-[780px] bg-slate-950 border border-slate-800 rounded-2xl shadow-2xl flex flex-col overflow-hidden">
        {/* Top Desktop Bar */}
        <header className="h-12 px-4 bg-slate-950 border-b border-slate-800 flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-7 h-7 rounded-lg bg-slate-900 border border-slate-700 flex items-center justify-center shrink-0">
              <Laptop className="w-4 h-4 text-sky-400" />
            </div>
            <div className="min-w-0">
              <div className="text-xs font-bold text-white truncate">EkoBook Pro Workstation</div>
              <div className="text-[11px] text-slate-400 truncate">
                {powerSummary.powerSourceLabel} · {hasDarkwebTunnel ? activePrivacy.name : 'Unprotected IP'}
              </div>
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
              className={`hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[11px] font-medium cursor-pointer transition ${
                homeWifiOnline
                  ? 'border-emerald-500/35 bg-emerald-500/10 text-emerald-300'
                  : mobileDataMb > 0
                    ? 'border-slate-700 bg-slate-900 text-slate-200'
                    : 'border-rose-500/50 bg-rose-500/15 text-rose-300'
              }`}
            >
              <Wifi className="w-3.5 h-3.5" />
              <span className="tabular-nums">{netLabel}</span>
            </button>

            <span
              className={`px-2.5 py-1 rounded-lg border text-[11px] font-mono tabular-nums ${
                laptopBroken
                  ? 'border-rose-500/50 bg-rose-500/10 text-rose-300'
                  : laptopHealth < 50
                    ? 'border-amber-500/40 bg-amber-500/10 text-amber-300'
                    : 'border-slate-800 bg-slate-900 text-slate-300'
              }`}
            >
              HW {laptopBroken ? 'FAULT' : `${laptopHealth}%`}
            </span>

            <span
              className={`px-2.5 py-1 rounded-lg border text-[11px] font-mono tabular-nums ${
                efccTraceMeter >= 75
                  ? 'border-rose-500/50 bg-rose-500/10 text-rose-300'
                  : efccTraceMeter >= 40
                    ? 'border-amber-500/40 bg-amber-500/10 text-amber-300'
                    : 'border-slate-800 bg-slate-900 text-emerald-300'
              }`}
            >
              Trace {efccTraceMeter}%
            </span>

            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-lg bg-slate-900 hover:bg-rose-600 border border-slate-800 text-slate-300 hover:text-white flex items-center justify-center cursor-pointer transition-colors"
              aria-label="Close Workstation"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </header>

        {/* Workstation Body */}
        {!powerOnline ? (
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center space-y-4">
            <div className="w-14 h-14 rounded-2xl bg-rose-500/10 border border-rose-500/40 flex items-center justify-center">
              <ZapOff className="w-7 h-7 text-rose-400" />
            </div>
            <div className="max-w-md space-y-1.5">
              <h3 className="text-lg font-bold text-white">No Power — Workstation Offline</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Band <strong className="text-amber-300">{powerSummary.band}</strong> is in blackout and no Generator or Solar inverter is supplying power.
              </p>
            </div>
          </div>
        ) : !laptopOwned ? (
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center space-y-4">
            <div className="w-14 h-14 rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-center">
              <Lock className="w-7 h-7 text-slate-300" />
            </div>
            <div className="max-w-md space-y-1.5">
              <h3 className="text-lg font-bold text-white">Workstation Not Connected</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Meet <strong className="text-slate-200">&ldquo;Wire&rdquo; Cole</strong> at Oniru Beach Cabanas or a Lounge to purchase an underground laptop (₦220,000).
              </p>
            </div>
          </div>
        ) : laptopBroken ? (
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center space-y-4">
            <div className="w-14 h-14 rounded-2xl bg-rose-500/10 border border-rose-500/40 flex items-center justify-center">
              <Wrench className="w-7 h-7 text-rose-400" />
            </div>
            <div className="max-w-md space-y-1.5">
              <h3 className="text-lg font-bold text-rose-300">Motherboard Thermal Fault (0%)</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Pack this laptop into your Bag and take it to Computer Village (Otigba St, Ikeja) for board repair.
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
                  className={`px-4 py-2.5 rounded-xl font-bold text-xs flex items-center gap-2 cursor-pointer ${
                    laptopInBag
                      ? 'bg-emerald-500/15 border border-emerald-500/40 text-emerald-300'
                      : 'bg-amber-400 hover:bg-amber-300 text-slate-950'
                  }`}
                >
                  <Backpack className="w-4 h-4" />
                  <span>{laptopInBag ? 'Packed in Bag — Visit Computer Village' : 'Pack Laptop into Bag'}</span>
                </button>
              )}
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        ) : (
          /* Clean Landscape 2-Pane OS Shell */
          <div className="flex-1 flex min-h-0 overflow-hidden">
            {/* Left Desktop Sidebar */}
            <aside className="w-48 sm:w-56 shrink-0 bg-slate-950 border-r border-slate-800 flex flex-col justify-between p-3 gap-3">
              <nav className="space-y-1">
                {navItems.map((item) => {
                  const active = section === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setFeedback(null);
                        setSection(item.id);
                      }}
                      className={`w-full px-3 py-2.5 rounded-xl text-left flex items-center gap-2.5 transition-colors cursor-pointer ${
                        active
                          ? 'bg-slate-900 border border-slate-700 text-white'
                          : 'border border-transparent text-slate-400 hover:bg-slate-900/60 hover:text-slate-200'
                      }`}
                    >
                      <span className={active ? 'text-sky-400 shrink-0' : 'text-slate-500 shrink-0'}>
                        {item.icon}
                      </span>
                      <div className="min-w-0">
                        <div className="text-xs font-semibold truncate">{item.label}</div>
                        <div className="text-[10px] text-slate-500 truncate">{item.subtitle}</div>
                      </div>
                    </button>
                  );
                })}
              </nav>

              {/* Cold Wallet Summary */}
              <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 space-y-2">
                <div className="text-[10px] font-medium uppercase tracking-wider text-slate-400">
                  Cold BTC Wallet
                </div>
                <div>
                  <div className="text-sm font-bold font-mono text-amber-300 tabular-nums">
                    {laptopBtcBalance.toFixed(5)} BTC
                  </div>
                  <div className="text-xs font-mono text-emerald-400 tabular-nums">
                    ≈ ${laptopUsdValue.toLocaleString()}
                  </div>
                </div>
                <div className="pt-2 border-t border-slate-800 text-[11px] text-slate-400 flex items-center justify-between">
                  <span>Cover Score</span>
                  <span className="font-mono text-slate-200 tabular-nums">{cover.legitCoverScore}/100</span>
                </div>
              </div>
            </aside>

            {/* Right Main Landscape Viewport */}
            <main className="flex-1 overflow-y-auto bg-slate-900/45 p-4 sm:p-5 space-y-4">
              {!hasInternet && section !== 'COVER' && section !== 'STORE' && (
                <NoDataPromptBanner
                  title={`No Data — Online Workstation Session Paused (${DATA_BURN_RATES_MB.LAPTOP_FRAUD_AND_RAMAZON_PER_MIN} MB/min)`}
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
                  className={`px-3.5 py-2.5 rounded-xl border text-xs font-medium ${
                    feedback.kind === 'ok'
                      ? 'bg-emerald-950/60 border-emerald-500/40 text-emerald-200'
                      : 'bg-rose-950/65 border-rose-500/45 text-rose-200'
                  }`}
                >
                  {feedback.text}
                </div>
              )}

              {/* ── SECTION 1: FRAUD OS WORKSPACE ── */}
              {section === 'FRAUD' && (
                <div className="space-y-4">
                  {/* Top Summary Strip */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800">
                      <div className="text-[11px] text-slate-400">Active Network Stack</div>
                      <div className="mt-1 text-sm font-bold text-white truncate">
                        {activePrivacy.name}
                      </div>
                      <div className="mt-0.5 text-[11px] text-slate-400">
                        {hasFraudOS ? 'Fraud OS v4 Installed' : 'Base Shell'} ·{' '}
                        {hasSpoofRelay ? 'Relay +15% Yield' : 'Standard Mailer'}
                      </div>
                    </div>

                    <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800">
                      <div className="text-[11px] text-slate-400">Weekly Hacks (7 GB/try)</div>
                      <div className={`mt-1 text-sm font-bold font-mono tabular-nums ${weeklyFraudHacksUsed >= 2 ? 'text-rose-400' : 'text-white'}`}>
                        {weeklyFraudHacksUsed}/2 this week · {laptopFraudRunsCompleted} runs
                      </div>
                      <div className="mt-0.5 text-[11px] text-slate-400">
                        Max 2 hacks/week · 7 GB data per launch
                      </div>
                    </div>

                    <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 space-y-1.5">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="text-slate-400">Wire Cole VIP Milestone</span>
                        <span className="font-mono font-bold text-white tabular-nums">
                          ${Math.round(wireColeTotalUsdTraded).toLocaleString()} / $10,000
                        </span>
                      </div>
                      <div className="h-2 rounded-full bg-slate-900 overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-amber-400 to-fuchsia-500 transition-all"
                          style={{ width: `${milestonePct}%` }}
                        />
                      </div>
                      <div className="text-[11px] text-slate-400 truncate">
                        {muilox10kInviteUnlocked || wireColeTotalUsdTraded >= WIRE_COLE_MILESTONE_USD
                          ? 'Club Muilox VIP unlocked (7,435m)'
                          : `$${Math.max(0, WIRE_COLE_MILESTONE_USD - Math.round(wireColeTotalUsdTraded)).toLocaleString()} left for VIP invite`}
                      </div>
                    </div>
                  </div>

                  {!hasDarkwebTunnel ? (
                    <div className="p-6 rounded-2xl bg-slate-950 border border-rose-500/40 text-center space-y-3">
                      <ShieldAlert className="w-9 h-9 text-rose-400 mx-auto" />
                      <div className="text-sm font-bold text-white">
                        VPN or SOCKS5 Proxy Required for Fraud OS
                      </div>
                      <p className="text-xs text-slate-400 max-w-md mx-auto">
                        Open Software Market to install WireGuard VPN (₦180,000), Residential SOCKS5 (₦650,000), and Fraud OS v4 (₦320,000).
                      </p>
                      <button
                        type="button"
                        onClick={() => setSection('STORE')}
                        className="px-4 py-2 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-xs cursor-pointer"
                      >
                        Go to Software Market
                      </button>
                    </div>
                  ) : (
                    /* 2-Column Landscape Desk: Operations Left · OTC Exchange Right */
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
                      {/* Left: Fraud Ops Catalog or Active Spoof Console */}
                      <div className="lg:col-span-7 space-y-3">
                        {activeScenario ? (
                          <div className="p-4 rounded-2xl bg-slate-950 border border-amber-400/60 space-y-4">
                            <div className="flex items-start justify-between gap-3">
                              <div>
                                <div className="text-[11px] font-mono text-amber-300">
                                  Stage {miniStage} of 3 · Risk {activeScenario.riskLevel}/6 ({activeScenario.riskLabel})
                                </div>
                                <div className="text-base font-bold text-white mt-0.5">{activeScenario.title}</div>
                              </div>
                              <button
                                type="button"
                                onClick={() => setActiveScenario(null)}
                                className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs text-slate-300 cursor-pointer"
                              >
                                Abort
                              </button>
                            </div>

                            <div className="space-y-1.5">
                              <div className="flex items-center justify-between text-xs font-mono">
                                <span className="text-slate-400">Target Suspicion</span>
                                <span
                                  className={`font-bold tabular-nums ${
                                    suspicion >= 70
                                      ? 'text-rose-400'
                                      : suspicion >= 40
                                        ? 'text-amber-300'
                                        : 'text-emerald-300'
                                  }`}
                                >
                                  {Math.round(suspicion)}% / 100%
                                </span>
                              </div>
                              <div className="h-2.5 rounded-full bg-slate-900 overflow-hidden">
                                <div
                                  className={`h-full transition-all ${
                                    suspicion >= 70
                                      ? 'bg-rose-500'
                                      : suspicion >= 40
                                        ? 'bg-amber-400'
                                        : 'bg-emerald-400'
                                  }`}
                                  style={{ width: `${Math.min(100, suspicion)}%` }}
                                />
                              </div>
                            </div>

                            {miniStage === 1 && (
                              <div className="space-y-2">
                                <div className="text-xs text-slate-300">
                                  1. Select the cleanest domain spoof for{' '}
                                  <code className="px-1.5 py-0.5 rounded bg-slate-900 text-amber-300">
                                    {activeScenario.targetDomain}
                                  </code>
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
                                            text: 'Fake sender domain flagged — target suspicion jumped +34%.',
                                            kind: 'err',
                                          });
                                        }
                                      }}
                                      className="w-full text-left px-3 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-xs font-mono text-white cursor-pointer"
                                    >
                                      {opt.label}
                                    </button>
                                  ))}
                                </div>
                              </div>
                            )}

                            {miniStage === 2 && (
                              <div className="space-y-2">
                                <div className="text-xs text-amber-200 bg-slate-900 border border-slate-800 p-3 rounded-xl">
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
                                            text: 'Reply raised an audit red flag (+34% suspicion).',
                                            kind: 'err',
                                          });
                                        }
                                      }}
                                      className="w-full text-left px-3 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-xs text-white cursor-pointer"
                                    >
                                      {opt.label}
                                    </button>
                                  ))}
                                </div>
                              </div>
                            )}

                            {miniStage === 3 && (() => {
                              const halfW = activeScenario.timingWindowHalfWidth;
                              const winMin = 50 - halfW;
                              const winMax = 50 + halfW;
                              return (
                                <div className="space-y-3">
                                  <div className="text-xs text-slate-300">
                                    3. Click <strong className="text-emerald-300">Route Payload</strong> inside the green{' '}
                                    <strong className="text-emerald-400 tabular-nums">
                                      {winMin}%–{winMax}%
                                    </strong>{' '}
                                    timing window.
                                  </div>
                                  <div className="relative h-7 rounded-xl bg-slate-900 border border-slate-800 overflow-hidden">
                                    <div
                                      className="absolute inset-y-0 bg-emerald-500/35 border-x-2 border-emerald-400"
                                      style={{ left: `${winMin}%`, width: `${halfW * 2}%` }}
                                    />
                                    <div
                                      className="absolute top-0.5 bottom-0.5 w-2 rounded bg-amber-300 shadow-[0_0_10px_#fcd34d]"
                                      style={{ left: `calc(${signalCursor}% - 4px)` }}
                                    />
                                  </div>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      if (signalCursor >= winMin && signalCursor <= winMax) {
                                        const span = activeScenario.rewardUsdMax - activeScenario.rewardUsdMin;
                                        const baseUsd = activeScenario.rewardUsdMin + Math.random() * span;
                                        const rewardUsd = Math.round(baseUsd * (hasSpoofRelay ? 1.15 : 1.0));
                                        const res = onCompleteFraudMiniGame?.(
                                          rewardUsd,
                                          activeScenario.baseTraceGain,
                                          activeScenario.title,
                                          {
                                            failed: false,
                                            wearDamage: activeScenario.wearDamage,
                                            streetHeatGain: activeScenario.streetHeatGain,
                                          }
                                        );
                                        setActiveScenario(null);
                                        if (res) {
                                          soundEngine.playCoin();
                                          setFeedback({ text: res.msg, kind: res.ok ? 'ok' : 'err' });
                                        }
                                      } else {
                                        setSuspicion((s) => Math.min(100, s + 28));
                                        setFeedback({
                                          text: `Missed the ${winMin}%–${winMax}% window (+28% suspicion).`,
                                          kind: 'err',
                                        });
                                      }
                                    }}
                                    className="w-full py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                                  >
                                    <Zap className="w-4 h-4" />
                                    <span>Route Payload Now</span>
                                  </button>
                                </div>
                              );
                            })()}
                          </div>
                        ) : (
                          <>
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div className="text-xs font-semibold text-slate-200">
                                Fraud OS Operations ({filteredScenarios.length})
                              </div>
                              <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-lg border border-slate-800 text-[11px]">
                                {(
                                  [
                                    { id: 'ALL', label: 'All' },
                                    { id: 'LOW', label: 'Low 1–2' },
                                    { id: 'HIGH', label: 'High 3–4' },
                                    { id: 'SYNDICATE', label: 'Extreme 5–6' },
                                  ] as const
                                ).map((f) => (
                                  <button
                                    key={f.id}
                                    type="button"
                                    onClick={() => setRiskFilter(f.id)}
                                    className={`px-2.5 py-1 rounded-md cursor-pointer transition ${
                                      riskFilter === f.id
                                        ? 'bg-slate-800 text-white font-semibold'
                                        : 'text-slate-400 hover:text-slate-200'
                                    }`}
                                  >
                                    {f.label}
                                  </button>
                                ))}
                              </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                              {filteredScenarios.map((sc) => {
                                const lockedSocks5 = sc.tierRequired === 'SOCKS5' && laptopPrivacyTier !== 'SOCKS5';
                                const lockedOs = Boolean(sc.requiresFraudOS && !hasFraudOS);
                                const isLocked = lockedSocks5 || lockedOs;
                                const lockLabel = lockedOs
                                  ? 'Requires Fraud OS v4'
                                  : lockedSocks5
                                    ? 'Requires SOCKS5 Proxy'
                                    : null;
                                const maxDisplay = Math.round(sc.rewardUsdMax * (hasSpoofRelay ? 1.15 : 1));
                                const minDisplay = Math.round(sc.rewardUsdMin * (hasSpoofRelay ? 1.15 : 1));

                                return (
                                  <div
                                    key={sc.id}
                                    className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 flex flex-col justify-between gap-3"
                                  >
                                    <div className="space-y-1.5">
                                      <div className="flex items-center justify-between gap-2">
                                        <span
                                          className={`px-2 py-0.5 rounded border text-[10px] font-mono font-semibold ${RISK_STYLE_MAP[sc.riskLabel]}`}
                                        >
                                          Risk {sc.riskLevel}/6 · {sc.riskLabel}
                                        </span>
                                        <span className="text-xs font-mono font-bold text-amber-300 tabular-nums">
                                          ${minDisplay.toLocaleString()}–${maxDisplay.toLocaleString()}
                                        </span>
                                      </div>

                                      <div className="text-sm font-bold text-white leading-snug">{sc.title}</div>
                                      <div className="text-[11px] text-slate-400 tabular-nums">
                                        {sc.tierRequired} · +{Math.round(sc.baseTraceGain * activePrivacy.traceMultiplier)}% trace · +{sc.streetHeatGain} heat · -{sc.wearDamage}% HW
                                      </div>
                                    </div>

                                    {isLocked ? (
                                      <button
                                        type="button"
                                        onClick={() => setSection('STORE')}
                                        className="w-full py-2 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 font-semibold text-xs cursor-pointer"
                                      >
                                        Unlock in Store ({lockLabel})
                                      </button>
                                    ) : (
                                      <button
                                        type="button"
                                        disabled={!hasInternet || weeklyFraudHacksUsed >= 2}
                                        onClick={() => {
                                          setFeedback(null);
                                          if (onStartFraudTry) {
                                            const startRes = onStartFraudTry();
                                            if (!startRes.ok) {
                                              setFeedback({ text: startRes.msg, kind: 'err' });
                                              return;
                                            }
                                            setFeedback({ text: startRes.msg, kind: 'ok' });
                                          }
                                          setActiveScenario(sc);
                                          setMiniStage(1);
                                          setSuspicion(6);
                                          setSignalCursor(15);
                                        }}
                                        className="w-full py-2 rounded-lg bg-amber-400 hover:bg-amber-300 disabled:bg-slate-800 disabled:text-slate-500 text-slate-950 font-bold text-xs cursor-pointer"
                                      >
                                        {weeklyFraudHacksUsed >= 2
                                          ? 'Weekly Hack Cap Reached (2/2)'
                                          : 'Launch Spoof Op (-7 GB)'}
                                      </button>
                                    )}
                                  </div>
                                );
                              })}
                            </div>
                          </>
                        )}
                      </div>

                      {/* Right: Wire Cole OTC Cashout Desk */}
                      <div className="lg:col-span-5 p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-3">
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <ArrowRightLeft className="w-4 h-4 text-purple-300 shrink-0" />
                            <div>
                              <div className="text-xs font-bold text-white">Wire Cole OTC Exchange</div>
                              <div className="text-[11px] text-slate-400 tabular-nums">
                                10% fee · ₦{liveUsdNgnRate.toLocaleString()}/$ · Deals {wireColeMonthlyDealsUsed}/20/mo
                              </div>
                            </div>
                          </div>
                          <div className="flex gap-1 bg-slate-900 p-1 rounded-lg border border-slate-800 text-[11px]">
                            <button
                              type="button"
                              onClick={() => setCashoutTarget('BANK')}
                              className={`px-2 py-0.5 rounded cursor-pointer ${
                                cashoutTarget === 'BANK' ? 'bg-sky-500 text-slate-950 font-semibold' : 'text-slate-400'
                              }`}
                            >
                              Bank
                            </button>
                            <button
                              type="button"
                              onClick={() => setCashoutTarget('WALLET')}
                              className={`px-2 py-0.5 rounded cursor-pointer ${
                                cashoutTarget === 'WALLET'
                                  ? 'bg-amber-400 text-slate-950 font-semibold'
                                  : 'text-slate-400'
                              }`}
                            >
                              Cash
                            </button>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-1.5">
                          <input
                            type="number"
                            min={WIRE_COLE_MIN_CASHOUT_USD}
                            step={50}
                            value={cashoutUsdInput}
                            onChange={(e) => setCashoutUsdInput(e.target.value)}
                            className="w-24 rounded-lg bg-slate-900 border border-slate-700 px-2.5 py-1.5 text-xs font-mono font-bold text-white tabular-nums"
                          />
                          {[500, 1500, 4000].map((preset) => (
                            <button
                              key={preset}
                              type="button"
                              onClick={() => setCashoutUsdInput(String(preset))}
                              className="px-2 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 text-[11px] font-mono text-slate-200 cursor-pointer tabular-nums"
                            >
                              ${preset.toLocaleString()}
                            </button>
                          ))}
                          <button
                            type="button"
                            onClick={() => setCashoutUsdInput(String(Math.floor(laptopUsdValue)))}
                            className="px-2 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 text-[11px] font-mono text-emerald-300 cursor-pointer tabular-nums"
                          >
                            Max
                          </button>
                        </div>

                        <div className="flex items-center justify-between text-xs font-mono bg-slate-900 px-3 py-2 rounded-lg border border-slate-800 tabular-nums">
                          <span className="text-slate-400">
                            Net ${otcNetUsd.toLocaleString()}
                          </span>
                          <span className="text-emerald-400 font-bold">
                            ₦{otcNairaPreview.toLocaleString()}
                          </span>
                        </div>

                        <button
                          type="button"
                          disabled={
                            !hasInternet ||
                            !onWireColeCashout ||
                            wireColeMonthlyDealsUsed >= 20 ||
                            parsedCashoutUsd < WIRE_COLE_MIN_CASHOUT_USD ||
                            laptopUsdValue + 0.5 < parsedCashoutUsd
                          }
                          onClick={() => {
                            if (!onWireColeCashout) return;
                            const res = onWireColeCashout(parsedCashoutUsd, cashoutTarget);
                            setFeedback({ text: res.msg, kind: res.ok ? 'ok' : 'err' });
                            if (res.ok) soundEngine.playCoin();
                          }}
                          className="w-full py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 disabled:bg-slate-800 disabled:text-slate-500 text-white font-bold text-xs cursor-pointer"
                        >
                          {!hasInternet
                            ? 'Offline — Top Up Data'
                            : wireColeMonthlyDealsUsed >= 20
                              ? 'Monthly Limit Reached (20/20)'
                              : parsedCashoutUsd < WIRE_COLE_MIN_CASHOUT_USD
                                ? `Min Cashout $${WIRE_COLE_MIN_CASHOUT_USD}`
                                : laptopUsdValue + 0.5 < parsedCashoutUsd
                                  ? `Need $${parsedCashoutUsd.toLocaleString()} BTC`
                                  : `Cash Out $${parsedCashoutUsd.toLocaleString()} BTC (+₦${otcNairaPreview.toLocaleString()})`}
                        </button>

                        <WireColePayoutTrackerCard
                          tickets={wireColePayoutTickets}
                          dayNumber={dayNumber}
                        />
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* ── SECTION 2: PC SOFTWARE MARKET (VPN, SOCKS5, FRAUD OS & TOOLS) ── */}
              {section === 'STORE' && (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-950 border border-slate-800 rounded-xl p-4">
                    <div>
                      <div className="text-sm font-bold text-white">Eko Software Market</div>
                      <div className="text-xs text-slate-400 mt-0.5">
                        Download privacy tunnels, Fraud OS kernels, and anti-forensic utilities.
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 bg-slate-900 p-1 rounded-lg border border-slate-800 text-xs font-mono tabular-nums">
                      <button
                        type="button"
                        onClick={() => setPayFrom('BANK')}
                        className={`px-3 py-1.5 rounded-md cursor-pointer ${
                          payFrom === 'BANK' ? 'bg-sky-500 text-slate-950 font-bold' : 'text-slate-400'
                        }`}
                      >
                        Bank ₦{bankBalanceNaira.toLocaleString()}
                      </button>
                      <button
                        type="button"
                        onClick={() => setPayFrom('WALLET')}
                        className={`px-3 py-1.5 rounded-md cursor-pointer ${
                          payFrom === 'WALLET' ? 'bg-amber-400 text-slate-950 font-bold' : 'text-slate-400'
                        }`}
                      >
                        Cash ₦{walletNaira.toLocaleString()}
                      </button>
                    </div>
                  </div>

                  {/* Active Anti-Forensic Trace Scrubber Tool */}
                  {hasTraceScrubber && (
                    <div className="p-4 rounded-xl bg-slate-950 border border-emerald-500/35 flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-lg bg-emerald-500/15 flex items-center justify-center shrink-0">
                          <Eraser className="w-4 h-4 text-emerald-300" />
                        </div>
                        <div>
                          <div className="text-xs font-bold text-white">Anti-Forensic Log Wiper Ready</div>
                          <div className="text-[11px] text-slate-400 tabular-nums">
                            Purges -{TRACE_SCRUB_REDUCTION}% LFCC trace for ₦{TRACE_SCRUB_COST_NAIRA.toLocaleString()} ·{' '}
                            {scrubCooldownLeft > 0 ? `Cooldown: ${scrubCooldownLeft} day(s)` : 'Ready now'}
                          </div>
                        </div>
                      </div>
                      <button
                        type="button"
                        disabled={!canScrubNow || !onScrubLaptopTrace}
                        onClick={() => {
                          if (!onScrubLaptopTrace) return;
                          const res = onScrubLaptopTrace(payFrom);
                          setFeedback({ text: res.msg, kind: res.ok ? 'ok' : 'err' });
                          if (res.ok) soundEngine.playUpgradeChime();
                        }}
                        className="px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 disabled:bg-slate-800 disabled:text-slate-500 text-slate-950 font-bold text-xs cursor-pointer"
                      >
                        {efccTraceMeter <= 0
                          ? 'Trace Already 0%'
                          : scrubCooldownLeft > 0
                            ? `Wait ${scrubCooldownLeft}d`
                            : `Scrub Trace · ₦${TRACE_SCRUB_COST_NAIRA.toLocaleString()}`}
                      </button>
                    </div>
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
                    {PC_SOFTWARE_CATALOG.map((item) => {
                      const isOwned = softwareSet.has(item.id);
                      const prereqMissing = Boolean(item.prerequisite && !softwareSet.has(item.prerequisite));
                      const canAfford = totalNairaAvailable >= item.priceNaira;

                      return (
                        <div
                          key={item.id}
                          className={`p-4 rounded-xl border flex flex-col justify-between gap-3 ${
                            isOwned
                              ? 'bg-emerald-950/20 border-emerald-500/40'
                              : 'bg-slate-950 border-slate-800'
                          }`}
                        >
                          <div className="space-y-2">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[11px] font-mono font-semibold text-sky-300">
                                {item.badge}
                              </span>
                              <span className="text-xs font-mono font-bold text-amber-300 tabular-nums">
                                ₦{item.priceNaira.toLocaleString()}
                              </span>
                            </div>
                            <div className="flex items-center gap-2">
                              <Cpu className="w-4 h-4 text-slate-400 shrink-0" />
                              <div className="text-sm font-bold text-white">{item.name}</div>
                            </div>
                            <p className="text-xs text-slate-400 leading-relaxed">{item.summary}</p>
                            <div className="text-[11px] text-emerald-300 font-medium">{item.effectText}</div>
                          </div>

                          <button
                            type="button"
                            disabled={isOwned || prereqMissing || !canAfford}
                            onClick={() => handleInstallSoftware(item.id)}
                            className={`w-full py-2.5 rounded-lg font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer transition ${
                              isOwned
                                ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/35 cursor-default'
                                : prereqMissing || !canAfford
                                  ? 'bg-slate-800 text-slate-500 cursor-not-allowed'
                                  : 'bg-sky-500 hover:bg-sky-400 text-slate-950'
                            }`}
                          >
                            <ShieldCheck className="w-4 h-4" />
                            <span>
                              {isOwned
                                ? 'Installed'
                                : prereqMissing
                                  ? `Install ${item.prerequisite} First`
                                  : `Install · ₦${item.priceNaira.toLocaleString()}`}
                            </span>
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* ── SECTION 3: DARK WEB MARKETPLACE (.onion BTC-ONLY) ── */}
              {section === 'DARKWEB' && (
                <div className="space-y-4">
                  {!hasDarkwebTunnel ? (
                    <div className="p-6 rounded-2xl bg-slate-950 border border-rose-500/40 text-center space-y-3">
                      <ShieldAlert className="w-9 h-9 text-rose-400 mx-auto" />
                      <div className="text-sm font-bold text-rose-200">
                        Exposed IP — VPN or SOCKS5 Proxy Required
                      </div>
                      <p className="text-xs text-slate-400 max-w-lg mx-auto">
                        Accessing .onion escrow nodes without a VPN or SOCKS5 Proxy exposes your home IP directly to LFCC monitors.
                      </p>
                      <button
                        type="button"
                        onClick={() => setSection('STORE')}
                        className="px-4 py-2 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-xs cursor-pointer"
                      >
                        Open Software Market
                      </button>
                    </div>
                  ) : (
                    <>
                      <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 flex flex-wrap items-center justify-between gap-3">
                        <div className="text-xs text-slate-300 tabular-nums">
                          Cold BTC: <strong className="text-amber-300 font-mono">{laptopBtcBalance.toFixed(5)} BTC</strong> · Direct 9jaVest deposits blocked — wash via Wire Cole, Ramazon, or MyBiz
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setSection('RAMAZON')}
                            className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-cyan-300 text-xs font-semibold cursor-pointer"
                          >
                            Ramazon BTC
                          </button>
                          {onOpenMyBizOnPhone && (
                            <button
                              type="button"
                              onClick={onOpenMyBizOnPhone}
                              className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-emerald-300 text-xs font-semibold cursor-pointer"
                            >
                              MyBiz Store
                            </button>
                          )}
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                        {DARKWEB_LAPTOP_KITS.map((kit) => {
                          const canPayBtc = laptopBtcBalance >= kit.btcCost;
                          const effectiveTraceAdd = Math.max(
                            4,
                            Math.round(kit.traceRiskBase * activePrivacy.traceMultiplier)
                          );
                          return (
                            <div
                              key={kit.id}
                              className="p-4 rounded-xl bg-slate-950 border border-slate-800 flex flex-col justify-between gap-3"
                            >
                              <div className="space-y-1.5">
                                <div className="flex items-center justify-between gap-2 text-[11px] font-mono">
                                  <span className="text-purple-300 font-semibold">{kit.badge}</span>
                                  <span className="text-rose-300 tabular-nums">+{effectiveTraceAdd}% Trace</span>
                                </div>
                                <div className="text-sm font-bold text-white">{kit.title}</div>
                                <p className="text-xs text-slate-400 leading-relaxed">{kit.description}</p>
                              </div>

                              <div className="space-y-2 pt-2 border-t border-slate-800">
                                <div className="flex items-center justify-between text-xs font-mono tabular-nums">
                                  <span className="text-amber-300">Cost: {kit.btcCost.toFixed(4)} BTC</span>
                                  <span className="text-emerald-400">
                                    {kit.btcPayout > 0 ? `+${kit.btcPayout.toFixed(4)} BTC` : 'Vehicle Drop'}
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
                                            ? `Executed "${kit.title}" (+${kit.btcPayout.toFixed(4)} BTC).`
                                            : `Executed "${kit.title}" — contraband loaded into vehicle storage.`,
                                        kind: 'ok',
                                      });
                                    } else {
                                      setFeedback({
                                        text: `Need ${kit.btcCost.toFixed(4)} BTC in Laptop Wallet first.`,
                                        kind: 'err',
                                      });
                                    }
                                  }}
                                  className="w-full py-2.5 rounded-lg bg-purple-600 hover:bg-purple-500 disabled:bg-slate-800 disabled:text-slate-500 text-white font-bold text-xs cursor-pointer tabular-nums"
                                >
                                  {!hasInternet
                                    ? 'Offline — Top Up Data'
                                    : canPayBtc
                                      ? `Pay ${kit.btcCost.toFixed(4)} BTC & Run`
                                      : 'Insufficient BTC'}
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

              {/* ── SECTION 4: RAMAZON BTC STOREFRONT ── */}
              {section === 'RAMAZON' && (
                <RamazonStoreView
                  hasInternet={hasInternet}
                  dayNumber={dayNumber}
                  selectedBusId={selectedBusId}
                  laptopBtcBalance={laptopBtcBalance}
                  usdtNairaPrice={usdtNairaPrice}
                  ramazonShipments={ramazonShipments}
                  ramazonCargoInventory={ramazonCargoInventory}
                  ramazonMonthlySales={ramazonMonthlySales}
                  ramazonMonthlyDealsUsed={ramazonMonthlyDealsUsed}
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

              {/* ── SECTION 5: LFCC AUDIT SHIELD ── */}
              {section === 'COVER' && (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <div className="p-4 rounded-xl bg-slate-950 border border-slate-800">
                      <div className="text-xs text-slate-400">Clean Bank Allowance</div>
                      <div className="mt-1 text-lg font-bold font-mono text-amber-300 tabular-nums">
                        ₦{cover.dailyAuditAllowanceNaira.toLocaleString()}/day
                      </div>
                    </div>
                    <div className="p-4 rounded-xl bg-slate-950 border border-slate-800">
                      <div className="text-xs text-slate-400">Legit Cover Rating</div>
                      <div className="mt-1 text-lg font-bold font-mono text-emerald-400 tabular-nums">
                        {cover.legitCoverScore}/100 · {cover.sourcesCount} fronts
                      </div>
                    </div>
                    <div className="p-4 rounded-xl bg-slate-950 border border-slate-800">
                      <div className="text-xs text-slate-400">LFCC Trace Meter</div>
                      <div className="mt-1 text-lg font-bold font-mono text-rose-400 tabular-nums">
                        {efccTraceMeter}% / 100%
                      </div>
                    </div>
                  </div>

                  <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-3">
                    <div className="flex items-start gap-2.5">
                      <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                      <p className="text-xs text-slate-300 leading-relaxed">
                        {cover.summaryText} Large unexplained bank inflows above ₦
                        {cover.dailyAuditAllowanceNaira.toLocaleString()}/day flag LFCC audits. Grow Alaba Wholesale, OutDrive Pro, Fleet rentals, rareBnB, and shops to cool LFCC trace by -{cover.dailyTraceCooling}%/day.
                      </p>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs font-mono">
                      <div className="p-3 rounded-lg bg-slate-900 border border-slate-800">
                        <div className="text-[10px] text-slate-400">Alaba Wholesale</div>
                        <div className="mt-0.5 text-emerald-300 font-bold tabular-nums">
                          ₦{alabaWholesaleRevenueTotal.toLocaleString()}
                        </div>
                      </div>
                      <div className="p-3 rounded-lg bg-slate-900 border border-slate-800">
                        <div className="text-[10px] text-slate-400">Owned Businesses</div>
                        <div className="mt-0.5 text-white font-bold tabular-nums">{ownedBusinesses.length}</div>
                      </div>
                      <div className="p-3 rounded-lg bg-slate-900 border border-slate-800">
                        <div className="text-[10px] text-slate-400">Fleet / OutDrive</div>
                        <div className="mt-0.5 text-white font-bold tabular-nums">
                          {hiredFleetCount} {isUberRegistered ? '· Partner' : ''}
                        </div>
                      </div>
                      <div className="p-3 rounded-lg bg-slate-900 border border-slate-800">
                        <div className="text-[10px] text-slate-400">Daily Trace Cool</div>
                        <div className="mt-0.5 text-sky-300 font-bold tabular-nums">
                          -{cover.dailyTraceCooling}%/day
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </main>
          </div>
        )}
      </div>
    </div>
  );
};
