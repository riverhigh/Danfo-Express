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
  Wallet,
  ChevronRight,
  SlidersHorizontal,
  Activity,
  Trash2,
} from 'lucide-react';
import {
  HomePowerSummary,
  HomeStorageBox,
  InventoryItem,
  LaptopPrivacyTier,
  LaptopSoftwareId,
  LaptopTier,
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
  DARKWEB_WEEKLY_LIMIT,
  DarkwebMarketKit,
  HACKED_RIG_FRAUD_MAX_USD,
  HACKED_RIG_FRAUD_MIN_USD,
  LAPTOP_FRAUD_SCENARIOS,
  LAPTOP_PRIVACY_TIERS,
  LaptopFraudScenario,
  PC_SOFTWARE_CATALOG,
  PROXY_SOCKS_MONTHLY_PRICE_NAIRA,
  PROXY_TUNNEL_NODES,
  ProxyTunnelNodeId,
  STANDARD_PC_FRAUD_MAX_USD,
  STANDARD_PC_FRAUD_MIN_USD,
  TRACE_SCRUB_COOLDOWN_DAYS,
  TRACE_SCRUB_COST_NAIRA,
  TRACE_SCRUB_REDUCTION,
  WIRE_COLE_FEE_RATE,
  WIRE_COLE_HACKED_RIG_MILESTONE_USD,
  WIRE_COLE_MILESTONE_USD,
  WIRE_COLE_MIN_CASHOUT_USD,
  btcToUsd,
  computeLegitCoverSummary,
  getLiveUsdNgnRate,
  getScenarioEffectivePayoutRange,
} from '../game/naijaVestAndUnderground';
import {
  getWireHiddenQuestStatus,
  NT5_TABLET_SHIPPING_OPTIONS,
} from '../game/expansionSystems';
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
  onUninstallLaptopSoftware?: (softwareId: LaptopSoftwareId) => { ok: boolean; msg: string };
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
  onBuyPrivacyUpgrade: (
    tier: 'VPN' | 'SOCKS5' | 'PROXY_SOCKS_MONTHLY',
    payFrom: 'WALLET' | 'BANK'
  ) => boolean;
  laptopTunnelConnected?: boolean;
  laptopTunnelNode?: ProxyTunnelNodeId;
  laptopTunnelIp?: string;
  proxySocksExpiresDay?: number;
  proxySocksAutoRenew?: boolean;
  onToggleLaptopTunnel?: () => { ok: boolean; msg: string };
  onSwitchTunnelNode?: (nodeId: ProxyTunnelNodeId) => void;
  onRotateTunnelIp?: () => string;
  onToggleProxyAutoRenew?: () => void;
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
  weeklyDarkwebUses?: number;
  dirtyFundsNaira?: number;
  onStartFraudTry?: () => { ok: boolean; msg: string };
  onOrderRamazonItem?: (itemId: RamazonItemId, qty: number) => { ok: boolean; msg: string };
  onClaimRamazonShipment?: (
    shipmentId: string,
    destination?: 'VEHICLE' | 'BAG'
  ) => { ok: boolean; msg: string };
  onNavigateToRamazonBuyer?: (hubId: RamazonBuyerHubId) => void;
  onPinApapaPort?: () => void;
  onSendRamazonToHomeStorage?: (
    source: 'VEHICLE' | 'BAG',
    itemId: RamazonItemId,
    qty: number
  ) => { ok: boolean; msg: string };
  onSendRamazonToOfficeStock?: (
    source: 'VEHICLE' | 'BAG',
    itemId: RamazonItemId,
    qty: number
  ) => { ok: boolean; msg: string };
  bagInventory?: InventoryItem[];
  homeStorageBoxes?: HomeStorageBox[];
  laptopTier?: LaptopTier;
  hackedRigReserveCount?: number;
  onActivateReserveHackedRig?: () => { ok: boolean; msg: string };
  onConsumeOnlineData?: (mbCost: number, opts?: { silentZero?: boolean }) => { ok: boolean; error?: string };
  onOpenDataTopUp?: () => void;
  atHome?: boolean;
  isHomeBroadbandPlaced?: boolean;
  phoneLeftAtHome?: boolean;
  phoneBatteryPercent?: number;
  phoneHotspotEnabled?: boolean;
  hotspotConnectedLaptop?: boolean;
  onConnectHotspot?: () => boolean;
  atHotelOrOffice?: boolean;
  hotelOrOfficeLabel?: string;
  hasImportLicense?: boolean;
  onBuyImportLicense?: (payFrom: 'BANK' | 'WALLET') => { ok: boolean; msg: string };
  nt5TabletOwned?: boolean;
  nt5TabletEtaDay?: number;
  onOrderNt5Tablet?: (tierId: 'CARGO_30D' | 'EXPRESS_15D') => void;
  encryptedUsbOwned?: boolean;
  encryptedUsbUsdLoaded?: number;
  btcMinerOwned?: boolean;
  btcMinerLastClaimDay?: number;
  companyIpoCompleted?: boolean;
  onBuyEncryptedUsb?: () => void;
  onLoadEncryptedUsb?: (usdAmt: number) => void;
  onBuyBtcMiner?: () => void;
  onClaimBtcMiner?: () => void;
  onTriggerCompanyIpo?: () => void;
}

type DesktopAppId = 'FRAUD' | 'STORE' | 'DARKWEB' | 'RAMAZON' | 'COVER' | 'WALLET';
type RiskFilter = 'ALL' | 'LOW' | 'HIGH' | 'SYNDICATE';
type DesktopWorkspace = 'OS-1' | 'TOR-2';

const RISK_TEXT_STYLE_MAP: Record<LaptopFraudScenario['riskLabel'], string> = {
  LOW: 'text-sky-300',
  GUARDED: 'text-emerald-300',
  ELEVATED: 'text-amber-300',
  HIGH: 'text-orange-300',
  EXTREME: 'text-rose-300',
  SYNDICATE: 'text-fuchsia-300',
};

const RISK_DOT_STYLE_MAP: Record<LaptopFraudScenario['riskLabel'], string> = {
  LOW: 'bg-sky-400',
  GUARDED: 'bg-emerald-400',
  ELEVATED: 'bg-amber-400',
  HIGH: 'bg-orange-400',
  EXTREME: 'bg-rose-400',
  SYNDICATE: 'bg-fuchsia-400',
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
  onUninstallLaptopSoftware,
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
  laptopTunnelConnected = false,
  laptopTunnelNode = 'nl-ams',
  laptopTunnelIp = '185.220.101.42',
  proxySocksExpiresDay = 0,
  proxySocksAutoRenew = true,
  onToggleLaptopTunnel,
  onSwitchTunnelNode,
  onRotateTunnelIp,
  onToggleProxyAutoRenew,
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
  weeklyDarkwebUses = 0,
  dirtyFundsNaira = 0,
  onStartFraudTry,
  onOrderRamazonItem,
  onClaimRamazonShipment,
  onNavigateToRamazonBuyer,
  onPinApapaPort,
  onSendRamazonToHomeStorage,
  onSendRamazonToOfficeStock,
  bagInventory = [],
  homeStorageBoxes = [],
  laptopTier = 'STANDARD',
  hackedRigReserveCount = 0,
  onActivateReserveHackedRig,
  onConsumeOnlineData,
  onOpenDataTopUp,
  atHome = false,
  isHomeBroadbandPlaced = false,
  phoneLeftAtHome = false,
  phoneBatteryPercent = 88,
  phoneHotspotEnabled = false,
  hotspotConnectedLaptop = false,
  onConnectHotspot,
  atHotelOrOffice = false,
  hotelOrOfficeLabel,
  hasImportLicense = false,
  onBuyImportLicense,
  nt5TabletOwned = false,
  nt5TabletEtaDay = 0,
  onOrderNt5Tablet,
  encryptedUsbOwned = false,
  encryptedUsbUsdLoaded = 0,
  btcMinerOwned = false,
  btcMinerLastClaimDay = 0,
  companyIpoCompleted = false,
  onBuyEncryptedUsb,
  onLoadEncryptedUsb,
  onBuyBtcMiner,
  onClaimBtcMiner,
  onTriggerCompanyIpo,
}) => {
  const isHackedRig = laptopTier === 'HACKED_RIG';
  const activeBurnRatePerMin = isHackedRig
    ? DATA_BURN_RATES_MB.HACKED_RIG_ACTIVE_PER_MIN
    : DATA_BURN_RATES_MB.LAPTOP_FRAUD_AND_RAMAZON_PER_MIN;
  const fraudLaunchGbLabel = isHackedRig ? '18 GB' : '7 GB';
  const [section, setSection] = useState<DesktopAppId>('FRAUD');
  const [workspace, setWorkspace] = useState<DesktopWorkspace>('OS-1');
  const [windowExpanded, setWindowExpanded] = useState<boolean>(false);
  const [diagnosticsOpen, setDiagnosticsOpen] = useState<boolean>(false);

  const [riskFilter, setRiskFilter] = useState<RiskFilter>('ALL');
  const [selectedScenarioId, setSelectedScenarioId] = useState<string>(
    LAPTOP_FRAUD_SCENARIOS[0]?.id ?? ''
  );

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
  if (laptopPrivacyTier === 'PROXY_SOCKS_MONTHLY') {
    softwareSet.add('VPN');
    softwareSet.add('SOCKS5');
    softwareSet.add('PROXY_SOCKS_MONTHLY');
  }

  const hasSocksGrade = laptopPrivacyTier === 'SOCKS5' || laptopPrivacyTier === 'PROXY_SOCKS_MONTHLY';
  const hasFraudOS = softwareSet.has('FRAUD_OS');
  const hasSpoofRelay = softwareSet.has('SPOOF_RELAY');
  const hasTraceScrubber = softwareSet.has('TRACE_SCRUBBER');

  useEffect(() => {
    if (!isOpen || !activeScenario || laptopBroken) return;
    const timer = window.setInterval(() => {
      setSuspicion((prev) => {
        const baseStep =
          laptopPrivacyTier === 'PROXY_SOCKS_MONTHLY'
            ? 1.35
            : hasSocksGrade
              ? 1.9
              : 2.9;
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
              wearDamage: Math.min(8, activeScenario.wearDamage + 3),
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
    const poweredNow = atHome ? powerSummary.effectivePowerOn : Boolean(laptopInBag || atHotelOrOffice);
    if (!isOpen || !laptopOwned || !poweredNow) return;
    if (section === 'COVER' || section === 'STORE' || section === 'WALLET') return;
    const homeWifi = Boolean(
      atHome && isHomeBroadbandPlaced && isHomeBroadbandActive(homeBroadband, dayNumber, powerSummary.effectivePowerOn)
    );
    const hotspotNet = Boolean(
      (!phoneLeftAtHome || atHome) &&
        phoneBatteryPercent > 0 &&
        phoneHotspotEnabled &&
        hotspotConnectedLaptop &&
        mobileDataMb > 0
    );
    if (!homeWifi && !hotspotNet) return;
    const timer = window.setInterval(() => {
      const perTickMb = activeBurnRatePerMin * (2 / 60);
      const res = onConsumeOnlineData?.(perTickMb, { silentZero: true });
      if (res && !res.ok) {
        setActiveScenario(null);
        setFeedback({
          text: res.error || 'Out of Data (0 MB). Online workstation session paused — top up SIM data or activate Home Wi-Fi.',
          kind: 'err',
        });
      }
    }, 2000);
    return () => window.clearInterval(timer);
  }, [
    isOpen,
    laptopOwned,
    laptopInBag,
    atHome,
    atHotelOrOffice,
    isHomeBroadbandPlaced,
    phoneLeftAtHome,
    phoneBatteryPercent,
    phoneHotspotEnabled,
    hotspotConnectedLaptop,
    powerSummary.effectivePowerOn,
    section,
    homeBroadband,
    dayNumber,
    mobileDataMb,
    activeBurnRatePerMin,
    onConsumeOnlineData,
  ]);

  if (!isOpen) return null;

  const powerOnline = atHome ? powerSummary.effectivePowerOn : Boolean(laptopInBag || atHotelOrOffice);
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
  const hasDarkwebTunnel =
    laptopPrivacyTier === 'VPN' ||
    laptopPrivacyTier === 'SOCKS5' ||
    laptopPrivacyTier === 'PROXY_SOCKS_MONTHLY';
  const isTunnelActiveNow = hasDarkwebTunnel && laptopTunnelConnected;
  const activeTunnelNode =
    PROXY_TUNNEL_NODES.find((n) => n.id === laptopTunnelNode) || PROXY_TUNNEL_NODES[0];
  const proxyDaysLeft =
    laptopPrivacyTier === 'PROXY_SOCKS_MONTHLY'
      ? Math.max(0, proxySocksExpiresDay - dayNumber)
      : 0;
  const totalNairaAvailable = payFrom === 'BANK' ? bankBalanceNaira : walletNaira;
  const homeWifiOnline = Boolean(
    atHome &&
      isHomeBroadbandPlaced &&
      isHomeBroadbandActive(homeBroadband, dayNumber, powerSummary.effectivePowerOn)
  );
  const hotspotOnline = Boolean(
    (!phoneLeftAtHome || atHome) &&
      phoneBatteryPercent > 0 &&
      phoneHotspotEnabled &&
      hotspotConnectedLaptop &&
      mobileDataMb > 0
  );
  const hasInternet = homeWifiOnline || hotspotOnline;
  const netShortLabel = homeWifiOnline
    ? `${homeBroadband?.remainingGb.toFixed(0)} GB`
    : hotspotOnline
      ? `HS · ${formatMbCompact(mobileDataMb)}`
      : 'OFFLINE';
  const netFullLabel = homeWifiOnline
    ? `${homeBroadband?.provider === 'MOONLINK' ? 'Moonlink Dish' : 'Fiber2 Wi-Fi'} (${homeBroadband?.remainingGb.toFixed(0)} GB)`
    : hotspotOnline
      ? `Phone Hotspot · ${MOBILE_CARRIERS[mobileCarrierId].name} (${formatMbCompact(mobileDataMb)})`
      : !atHome && phoneLeftAtHome
        ? 'OFFLINE (Phone Left at Home)'
        : mobileDataMb > 0
          ? 'OFFLINE (Connect Phone Hotspot)'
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

  const inspectedScenario =
    filteredScenarios.find((sc) => sc.id === selectedScenarioId) ?? filteredScenarios[0] ?? null;

  const dockApps: Array<{
    id: DesktopAppId;
    label: string;
    windowTitle: string;
    accentClass: string;
    iconBgClass: string;
    icon: React.ReactNode;
    badgeText?: string;
  }> = [
    {
      id: 'FRAUD',
      label: 'Fraud OS',
      windowTitle: 'Fraud OS · Spoof Operations',
      accentClass: 'text-amber-300',
      iconBgClass: 'bg-amber-400/15 border-amber-400/35 text-amber-300',
      icon: <Terminal className="w-4 h-4 sm:w-5 sm:h-5" />,
    },
    {
      id: 'STORE',
      label: 'Software',
      windowTitle: 'Eko Software Market',
      accentClass: 'text-sky-300',
      iconBgClass: 'bg-sky-400/15 border-sky-400/35 text-sky-300',
      icon: <Store className="w-4 h-4 sm:w-5 sm:h-5" />,
    },
    {
      id: 'DARKWEB',
      label: '.onion',
      windowTitle: '.onion BTC Market',
      accentClass: 'text-purple-300',
      iconBgClass: 'bg-purple-500/15 border-purple-400/35 text-purple-300',
      icon: <Bitcoin className="w-4 h-4 sm:w-5 sm:h-5" />,
    },
    ...(wireColeTotalUsdTraded >= 15000 ? [{
      id: 'RAMAZON' as DesktopAppId,
      label: 'Ramazon',
      windowTitle: 'Ramazon BTC Logistics',
      accentClass: 'text-cyan-300',
      iconBgClass: 'bg-cyan-400/15 border-cyan-400/35 text-cyan-300',
      icon: <ShoppingBag className="w-4 h-4 sm:w-5 sm:h-5" />,
    }] : []),
    {
      id: 'COVER',
      label: 'Shield',
      windowTitle: 'LFCC Audit Shield',
      accentClass: 'text-emerald-300',
      iconBgClass: 'bg-emerald-400/15 border-emerald-400/35 text-emerald-300',
      icon: <Briefcase className="w-4 h-4 sm:w-5 sm:h-5" />,
    },
    {
      id: 'WALLET',
      label: 'Wallet',
      windowTitle: 'Cold BTC Wallet · Wire Cole OTC',
      accentClass: 'text-amber-300',
      iconBgClass: 'bg-fuchsia-500/15 border-fuchsia-400/35 text-amber-300',
      icon: <Wallet className="w-4 h-4 sm:w-5 sm:h-5" />,
      badgeText: wireColePayoutTickets.length > 0 ? String(wireColePayoutTickets.length) : undefined,
    },
  ];

  const activeAppMeta = dockApps.find((app) => app.id === section) ?? dockApps[0];

  const handleInstallSoftware = (softId: LaptopSoftwareId) => {
    if (onBuyLaptopSoftware) {
      const res = onBuyLaptopSoftware(softId, payFrom);
      setFeedback({ text: res.msg, kind: res.ok ? 'ok' : 'err' });
      if (res.ok) soundEngine.playUpgradeChime();
      return;
    }
    if (softId === 'VPN' || softId === 'SOCKS5' || softId === 'PROXY_SOCKS_MONTHLY') {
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

  const handleSelectWorkspace = (nextWs: DesktopWorkspace) => {
    setWorkspace(nextWs);
    setFeedback(null);
    if (nextWs === 'TOR-2' && section !== 'DARKWEB' && section !== 'FRAUD') {
      setSection('DARKWEB');
    } else if (nextWs === 'OS-1' && section === 'DARKWEB') {
      setSection('FRAUD');
    }
  };

  const handleLaunchScenario = (sc: LaptopFraudScenario) => {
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
  };

  const powerCompact =
    !atHome && atHotelOrOffice
      ? hotelOrOfficeLabel || 'Hotel / Office Outlet'
      : powerSummary.powerSourceLabel.replace(/\s+/g, ' ').trim();

  return (
    <div
      onPointerDown={(e) => e.stopPropagation()}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-[125] bg-slate-950/88 backdrop-blur-md flex items-center justify-center p-1.5 sm:p-4 pointer-events-auto"
    >
      {/* macOS / Linux Desktop Shell */}
      <div
        className={`relative w-full transition-all duration-200 ${
          windowExpanded
            ? 'max-w-[1340px] h-[96dvh]'
            : 'max-w-[1140px] h-[94dvh] sm:h-[90dvh] sm:max-h-[820px]'
        } rounded-[22px] border border-white/10 shadow-[0_28px_80px_rgba(2,6,23,0.9)] flex flex-col overflow-hidden ${
          workspace === 'TOR-2'
            ? 'bg-[radial-gradient(circle_at_20%_15%,rgba(147,51,234,0.22),transparent_48%),radial-gradient(circle_at_85%_80%,rgba(14,165,233,0.14),transparent_45%),#060913]'
            : 'bg-[radial-gradient(circle_at_18%_12%,rgba(56,189,248,0.18),transparent_48%),radial-gradient(circle_at_82%_85%,rgba(245,158,11,0.12),transparent_44%),#070b14]'
        }`}
      >
        {/* ── SLIM TOP OS MENU BAR (macOS / GNOME Style) ── */}
        <header className="relative z-20 h-11 px-2.5 sm:px-4 bg-slate-950/80 backdrop-blur-xl border-b border-white/10 flex items-center justify-between gap-2 shrink-0">
          {/* Left: Workspace Switcher + Title + Power */}
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={() => handleSelectWorkspace(workspace === 'OS-1' ? 'TOR-2' : 'OS-1')}
              title="Switch OS Workspace"
              className={`min-h-[30px] px-2 py-1 rounded-md border text-[11px] font-mono font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer transition ${
                workspace === 'TOR-2'
                  ? 'bg-purple-500/20 border-purple-400/40 text-purple-200'
                  : 'bg-white/5 hover:bg-white/10 border-white/10 text-slate-200'
              }`}
            >
              <Laptop className="w-3.5 h-3.5 text-sky-400 shrink-0" />
              <span>{workspace === 'TOR-2' ? 'Tor' : 'OS-1'}</span>
            </button>

            <span className="text-xs font-bold text-white whitespace-nowrap truncate flex items-center gap-1.5">
              <span>{isHackedRig ? 'Hacked PC Rig' : 'EkoBook Pro'}</span>
              <span
                className={`px-1.5 py-0.5 rounded text-[9px] font-mono ${
                  isHackedRig
                    ? 'bg-fuchsia-500/20 border border-fuchsia-400/40 text-fuchsia-300'
                    : 'bg-slate-800 text-slate-300'
                }`}
              >
                {isHackedRig
                  ? `$${HACKED_RIG_FRAUD_MIN_USD}–$${HACKED_RIG_FRAUD_MAX_USD}`
                  : `$${STANDARD_PC_FRAUD_MIN_USD}–$${STANDARD_PC_FRAUD_MAX_USD}`}
              </span>
            </span>

            <span className="inline-flex items-center gap-1 text-[11px] font-medium text-amber-300/90 whitespace-nowrap min-w-0">
              <Zap className="w-3 h-3 shrink-0" />
              <span className="truncate max-w-[68px] sm:max-w-[160px]">{powerCompact}</span>
            </span>
          </div>

          {/* Right: Live Telemetry Triggers + Close */}
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setDiagnosticsOpen((prev) => !prev)}
              className={`min-h-[30px] px-2 py-1 rounded-md border text-[11px] font-mono tabular-nums whitespace-nowrap shrink-0 cursor-pointer transition ${
                laptopBroken
                  ? 'border-rose-500/45 bg-rose-500/15 text-rose-300'
                  : laptopHealth < 50
                    ? 'border-amber-500/40 bg-amber-500/15 text-amber-300'
                    : 'border-white/10 bg-white/5 hover:bg-white/10 text-slate-200'
              }`}
              aria-expanded={diagnosticsOpen}
              aria-label="Hardware health diagnostics"
            >
              HW {laptopBroken ? 'FAULT' : `${laptopHealth}%`}
            </button>

            <button
              type="button"
              onClick={() => setDiagnosticsOpen((prev) => !prev)}
              className={`min-h-[30px] px-2 py-1 rounded-md border text-[11px] font-mono tabular-nums whitespace-nowrap shrink-0 cursor-pointer transition ${
                efccTraceMeter >= 75
                  ? 'border-rose-500/45 bg-rose-500/15 text-rose-300'
                  : efccTraceMeter >= 40
                    ? 'border-amber-500/40 bg-amber-500/15 text-amber-300'
                    : 'border-white/10 bg-white/5 hover:bg-white/10 text-emerald-300'
              }`}
              aria-expanded={diagnosticsOpen}
              aria-label="Trace diagnostics"
            >
              Trace {efccTraceMeter}%
            </button>

            <button
              type="button"
              onClick={() => {
                if (onOpenDataTopUp) {
                  onClose();
                  onOpenDataTopUp();
                } else {
                  setDiagnosticsOpen((prev) => !prev);
                }
              }}
              className={`hidden sm:inline-flex min-h-[30px] items-center gap-1.5 px-2 py-1 rounded-md border text-[11px] font-mono tabular-nums whitespace-nowrap shrink-0 cursor-pointer transition ${
                homeWifiOnline
                  ? 'border-emerald-500/35 bg-emerald-500/10 text-emerald-300'
                  : hotspotOnline
                    ? 'border-sky-500/35 bg-sky-500/10 text-sky-200'
                    : 'border-rose-500/45 bg-rose-500/15 text-rose-300'
              }`}
            >
              <Wifi className="w-3 h-3 shrink-0" />
              <span>{netShortLabel}</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-md bg-white/5 hover:bg-rose-600 border border-white/10 text-slate-300 hover:text-white flex items-center justify-center cursor-pointer transition-colors shrink-0"
              aria-label="Close EkoBook Pro"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </header>

        {/* ── DIAGNOSTIC POPOVER (Tap HW or Trace in top menu bar) ── */}
        {diagnosticsOpen && (
          <div className="absolute right-2.5 sm:right-4 top-12 z-30 w-[min(92vw,340px)] rounded-2xl bg-slate-900/95 backdrop-blur-xl border border-white/15 shadow-2xl p-3.5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-bold text-white">
                <Activity className="w-3.5 h-3.5 text-sky-400" />
                <span>System Diagnostics</span>
              </div>
              <button
                type="button"
                onClick={() => setDiagnosticsOpen(false)}
                className="w-7 h-7 rounded-md bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white flex items-center justify-center cursor-pointer"
                aria-label="Close diagnostics"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="p-2.5 rounded-xl bg-slate-950/80 border border-white/10">
                <div className="text-[10px] text-slate-400">Board Health</div>
                <div
                  className={`mt-0.5 font-mono font-bold tabular-nums ${
                    laptopBroken ? 'text-rose-400' : laptopHealth < 50 ? 'text-amber-300' : 'text-emerald-300'
                  }`}
                >
                  {laptopBroken ? 'FAULT (0%)' : `${laptopHealth}%`}
                </div>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-950/80 border border-white/10">
                <div className="text-[10px] text-slate-400">LFCC Trace</div>
                <div
                  className={`mt-0.5 font-mono font-bold tabular-nums ${
                    efccTraceMeter >= 75 ? 'text-rose-400' : efccTraceMeter >= 40 ? 'text-amber-300' : 'text-emerald-300'
                  }`}
                >
                  {efccTraceMeter}% / 100%
                </div>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-950/80 border border-white/10">
                <div className="text-[10px] text-slate-400">Network Tunnel</div>
                <div className="mt-0.5 font-semibold text-white truncate">
                  {isTunnelActiveNow
                    ? `${activePrivacy.name} · ${activeTunnelNode.flag} ${laptopTunnelIp}`
                    : hasDarkwebTunnel
                      ? `${activePrivacy.name} (Disconnected)`
                      : 'Unprotected IP'}
                </div>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-950/80 border border-white/10">
                <div className="text-[10px] text-slate-400">Weekly Hacks</div>
                <div className="mt-0.5 font-mono font-bold text-white tabular-nums">
                  {weeklyFraudHacksUsed}/2 · {laptopFraudRunsCompleted} runs
                </div>
              </div>
            </div>

            <div className="p-2.5 rounded-xl bg-slate-950/80 border border-white/10 flex items-center justify-between gap-2">
              <div className="min-w-0">
                <div className="text-[10px] text-slate-400">Power &amp; Connection</div>
                <div className="text-xs font-medium text-slate-200 truncate">
                  {powerCompact} · {netFullLabel}
                </div>
              </div>
              {onOpenDataTopUp && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenDataTopUp();
                  }}
                  className="px-2.5 py-1.5 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-[11px] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Data Plan
                </button>
              )}
            </div>

            <div className="flex items-center justify-between gap-2 pt-1 border-t border-white/10">
              <button
                type="button"
                onClick={() => {
                  setDiagnosticsOpen(false);
                  setSection('COVER');
                }}
                className="text-xs font-semibold text-emerald-300 hover:text-emerald-200 cursor-pointer"
              >
                Open Audit Shield →
              </button>
              <button
                type="button"
                onClick={() => {
                  setDiagnosticsOpen(false);
                  setSection('STORE');
                }}
                className="text-xs font-semibold text-sky-300 hover:text-sky-200 cursor-pointer"
              >
                Software Market →
              </button>
            </div>
          </div>
        )}

        {/* ── WORKSTATION BODY ── */}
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
                Meet <strong className="text-slate-200">&ldquo;Wire&rdquo; Cole</strong> at Oniru Beach Cabanas or a Lounge to buy a workstation with Crypto (Starter PC runs ${STANDARD_PC_FRAUD_MIN_USD}–${STANDARD_PC_FRAUD_MAX_USD} ops).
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
              {hackedRigReserveCount > 0 && onActivateReserveHackedRig && (
                <button
                  type="button"
                  onClick={() => {
                    const res = onActivateReserveHackedRig();
                    setFeedback({ text: res.msg, kind: res.ok ? 'ok' : 'err' });
                  }}
                  className="min-h-[44px] px-4 py-2.5 rounded-xl bg-fuchsia-500 hover:bg-fuchsia-400 text-white font-bold text-xs flex items-center gap-2 cursor-pointer"
                >
                  <Zap className="w-4 h-4" />
                  <span>Deploy Reserve Hacked Rig ({hackedRigReserveCount})</span>
                </button>
              )}
              {onToggleLaptopInBag && (
                <button
                  type="button"
                  onClick={() => {
                    const res = onToggleLaptopInBag();
                    setFeedback({ text: res.msg, kind: res.ok ? 'ok' : 'err' });
                  }}
                  className={`min-h-[44px] px-4 py-2.5 rounded-xl font-bold text-xs flex items-center gap-2 cursor-pointer ${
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
                className="min-h-[44px] px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        ) : (
          /* Desktop Canvas + Floating OS Window + Bottom Dock */
          <div className="flex-1 flex flex-col min-h-0 p-2 sm:p-4 gap-2 sm:gap-3 overflow-hidden">
            {/* Compact Desktop Wallet & Cover Status Strip */}
            <div className="flex items-center justify-between gap-2 px-1 shrink-0">
              <button
                type="button"
                onClick={() => {
                  setFeedback(null);
                  setSection('WALLET');
                }}
                className="min-h-[36px] flex items-center gap-2 px-3 py-1 rounded-xl bg-slate-900/75 hover:bg-slate-900 border border-white/10 text-left cursor-pointer transition min-w-0"
              >
                <Wallet className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                <span className="text-xs font-mono font-bold text-amber-300 tabular-nums whitespace-nowrap">
                  {laptopBtcBalance.toFixed(5)} BTC
                </span>
                <span className="text-[11px] font-mono text-emerald-400 tabular-nums whitespace-nowrap">
                  ≈ ${laptopUsdValue.toLocaleString()}
                </span>
              </button>

              <div className="flex items-center gap-2 shrink-0">
                {hackedRigReserveCount > 0 && onActivateReserveHackedRig && (
                  <button
                    type="button"
                    onClick={() => {
                      const res = onActivateReserveHackedRig();
                      setFeedback({ text: res.msg, kind: res.ok ? 'ok' : 'err' });
                    }}
                    className="min-h-[36px] flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-fuchsia-500/20 hover:bg-fuchsia-500/35 border border-fuchsia-400/45 text-xs text-fuchsia-200 font-bold cursor-pointer transition"
                  >
                    <Zap className="w-3.5 h-3.5" />
                    <span>Deploy Reserve Rig ({hackedRigReserveCount})</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setFeedback(null);
                    setSection('COVER');
                  }}
                  className="min-h-[36px] flex items-center gap-1.5 px-3 py-1 rounded-xl bg-slate-900/75 hover:bg-slate-900 border border-white/10 text-xs cursor-pointer transition shrink-0"
                >
                  <span className="text-[11px] text-slate-400">Cover</span>
                  <span className="font-mono font-bold text-emerald-300 tabular-nums">
                    {cover.legitCoverScore}/100
                  </span>
                </button>
              </div>
            </div>

            {/* Interactive VPN / SOCKS5 / Proxy SOCKS Tunnel Control Bar */}
            <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-xl bg-slate-900/80 border border-white/10 text-[11px] shrink-0">
              <div className="flex items-center gap-2 min-w-0 flex-wrap">
                <button
                  type="button"
                  onClick={() => {
                    if (!hasDarkwebTunnel) {
                      setSection('STORE');
                      setFeedback({
                        text: 'Install VPN, SOCKS5, or ₦1M/mo Proxy SOCKS in Software Market first.',
                        kind: 'err',
                      });
                      return;
                    }
                    if (onToggleLaptopTunnel) {
                      const res = onToggleLaptopTunnel();
                      setFeedback({ text: res.msg, kind: res.ok ? 'ok' : 'err' });
                      if (res.ok) soundEngine.playUpgradeChime();
                    }
                  }}
                  className={`min-h-[30px] px-2.5 py-1 rounded-lg font-bold flex items-center gap-1.5 cursor-pointer transition whitespace-nowrap ${
                    isTunnelActiveNow
                      ? 'bg-emerald-500/20 border border-emerald-400/50 text-emerald-300'
                      : hasDarkwebTunnel
                        ? 'bg-amber-400/20 border border-amber-400/50 text-amber-200 hover:bg-amber-400/30'
                        : 'bg-rose-500/15 border border-rose-500/40 text-rose-300'
                  }`}
                >
                  <span
                    className={`w-2 h-2 rounded-full ${
                      isTunnelActiveNow
                        ? 'bg-emerald-400 animate-pulse'
                        : hasDarkwebTunnel
                          ? 'bg-amber-300'
                          : 'bg-rose-400'
                    }`}
                  />
                  <span>
                    {isTunnelActiveNow
                      ? `${activePrivacy.name} ON (-${Math.round((1 - activePrivacy.traceMultiplier) * 100)}% Trace)`
                      : hasDarkwebTunnel
                        ? `${activePrivacy.name} OFF · Click to Connect`
                        : 'No Proxy · Install in Market'}
                  </span>
                </button>

                {hasDarkwebTunnel && (
                  <>
                    <select
                      value={laptopTunnelNode}
                      onChange={(e) => {
                        const nodeId = e.target.value as ProxyTunnelNodeId;
                        onSwitchTunnelNode?.(nodeId);
                        const node = PROXY_TUNNEL_NODES.find((n) => n.id === nodeId);
                        setFeedback({
                          text: `Exit tunnel switched to ${node?.flag || ''} ${node?.label || nodeId}.`,
                          kind: 'ok',
                        });
                      }}
                      className="min-h-[30px] px-2 py-1 rounded-lg bg-slate-950 border border-white/15 text-[11px] font-mono text-slate-200 cursor-pointer"
                    >
                      {PROXY_TUNNEL_NODES.map((node) => (
                        <option key={node.id} value={node.id}>
                          {node.flag} {node.label} ({node.latencyMs}ms)
                        </option>
                      ))}
                    </select>

                    <button
                      type="button"
                      onClick={() => {
                        const nextIp = onRotateTunnelIp?.() || laptopTunnelIp;
                        setFeedback({
                          text: `Rotated virtual endpoint IP → ${nextIp}`,
                          kind: 'ok',
                        });
                      }}
                      className="min-h-[30px] px-2 py-1 rounded-lg bg-slate-950 hover:bg-slate-800 border border-white/15 text-[11px] font-mono text-sky-300 cursor-pointer whitespace-nowrap"
                      title="Rotate outbound proxy IP"
                    >
                      IP: {laptopTunnelIp} ↻
                    </button>
                  </>
                )}
              </div>

              {laptopPrivacyTier === 'PROXY_SOCKS_MONTHLY' && (
                <div className="flex items-center gap-2 font-mono text-[10px]">
                  <span className="px-2 py-0.5 rounded bg-fuchsia-500/20 border border-fuchsia-400/40 text-fuchsia-200">
                    ₦1M/mo · {proxyDaysLeft}d left
                  </span>
                  {onToggleProxyAutoRenew && (
                    <button
                      type="button"
                      onClick={onToggleProxyAutoRenew}
                      className={`px-2 py-0.5 rounded border cursor-pointer ${
                        proxySocksAutoRenew
                          ? 'bg-emerald-500/20 border-emerald-400/40 text-emerald-300'
                          : 'bg-slate-950 border-white/15 text-slate-400'
                      }`}
                    >
                      Auto-Renew: {proxySocksAutoRenew ? 'ON' : 'OFF'}
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* Active Rounded OS Window Frame */}
            <div className="flex-1 min-h-0 rounded-2xl bg-slate-950/90 backdrop-blur-xl border border-white/12 shadow-[0_18px_50px_rgba(0,0,0,0.65)] flex flex-col overflow-hidden">
              {/* macOS / Linux Window Titlebar */}
              <div className="h-10 px-3 sm:px-4 bg-slate-900/85 border-b border-white/10 flex items-center justify-between gap-2 shrink-0">
                {/* Traffic-Light Window Controls */}
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={onClose}
                    title="Close window"
                    className="w-3 h-3 rounded-full bg-rose-500/90 hover:bg-rose-400 cursor-pointer transition"
                    aria-label="Close EkoBook window"
                  />
                  <button
                    type="button"
                    onClick={() => setDiagnosticsOpen((prev) => !prev)}
                    title="Toggle diagnostics"
                    className="w-3 h-3 rounded-full bg-amber-400/90 hover:bg-amber-300 cursor-pointer transition"
                    aria-label="Toggle system diagnostics"
                  />
                  <button
                    type="button"
                    onClick={() => setWindowExpanded((prev) => !prev)}
                    title="Toggle expanded frame"
                    className="w-3 h-3 rounded-full bg-emerald-500/90 hover:bg-emerald-400 cursor-pointer transition"
                    aria-label="Toggle window size"
                  />
                </div>

                {/* Window Title */}
                <div className="flex items-center gap-1.5 min-w-0">
                  <span className={`${activeAppMeta.accentClass} shrink-0`}>
                    {activeAppMeta.icon}
                  </span>
                  <span className="text-xs font-semibold text-slate-100 truncate">
                    {activeAppMeta.windowTitle}
                  </span>
                </div>

                {/* Right Contextual Window Action */}
                <div className="flex items-center gap-1.5 shrink-0">
                  {section === 'FRAUD' ? (
                    <button
                      type="button"
                      onClick={() => setSection('WALLET')}
                      className="px-2.5 py-1 rounded-md bg-white/5 hover:bg-white/10 border border-white/10 text-[11px] font-medium text-amber-300 whitespace-nowrap cursor-pointer transition"
                    >
                      Cash Out
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setSection('FRAUD')}
                      className="px-2.5 py-1 rounded-md bg-white/5 hover:bg-white/10 border border-white/10 text-[11px] font-medium text-slate-300 whitespace-nowrap cursor-pointer transition"
                    >
                      Fraud OS
                    </button>
                  )}
                </div>
              </div>

              {/* Scrollable App Viewport */}
              <main className="flex-1 overflow-y-auto p-3.5 sm:p-5 space-y-4">
                {!hasInternet && section !== 'COVER' && section !== 'STORE' && (
                  <div className="space-y-2">
                    <NoDataPromptBanner
                      title={
                        !atHome && phoneLeftAtHome
                          ? 'Offline — Phone Left on Table at Home'
                          : atHome && Boolean(homeBroadband?.provider) && !isHomeBroadbandPlaced
                            ? 'Home Router Not Placed Yet'
                            : mobileDataMb > 0
                              ? 'Offline — Connect Phone Personal Hotspot'
                              : `No Data — Online Workstation Session Paused (${activeBurnRatePerMin} MB/min)`
                      }
                      description={
                        !atHome && phoneLeftAtHome
                          ? 'Your phone is sitting on the table at home, so Personal Hotspot cannot share mobile data outside.'
                          : atHome && Boolean(homeBroadband?.provider) && !isHomeBroadbandPlaced
                            ? 'Use Arrange inside your apartment to place your Fiber2 router or Moonlink dish before Home Wi-Fi comes online.'
                            : mobileDataMb > 0
                              ? `Pair this EkoBook Pro with your Phone Hotspot to browse on ${MOBILE_CARRIERS[mobileCarrierId].name} (${formatMbCompact(mobileDataMb)}).`
                              : undefined
                      }
                      onTopUp={
                        onOpenDataTopUp && (atHome || !phoneLeftAtHome)
                          ? () => {
                              onClose();
                              onOpenDataTopUp();
                            }
                          : undefined
                      }
                    />
                    {onConnectHotspot && (!phoneLeftAtHome || atHome) && phoneBatteryPercent > 0 && mobileDataMb > 0 && (
                      <div className="flex justify-center">
                        <button
                          type="button"
                          onClick={() => {
                            const ok = onConnectHotspot();
                            setFeedback({
                              text: ok
                                ? 'Connected EkoBook Pro to Phone Personal Hotspot!'
                                : 'Could not enable Phone Hotspot right now.',
                              kind: ok ? 'ok' : 'err',
                            });
                          }}
                          className="px-4 py-2 rounded-xl bg-sky-400 hover:bg-sky-300 text-slate-950 text-xs font-black cursor-pointer inline-flex items-center gap-1.5 shadow"
                        >
                          <Wifi className="w-3.5 h-3.5" />
                          <span>Connect via Phone Hotspot</span>
                        </button>
                      </div>
                    )}
                  </div>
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

                {/* ── APP 1: FRAUD OS WORKSPACE (Selector Strip + Focused Target Inspector) ── */}
                {section === 'FRAUD' && (
                  <div className="space-y-4">
                    {/* Compact Status Line (No Stacked Heavy Boxes) */}
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-white/10 text-xs">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-slate-300">
                        <span className="font-semibold text-white">{activePrivacy.name}</span>
                        <span className="text-slate-600">·</span>
                        <span>{hasFraudOS ? 'Fraud OS v4' : 'Base Shell'}</span>
                        <span className="text-slate-600">·</span>
                        <span>{hasSpoofRelay ? 'Relay +15% Yield' : 'Standard Mailer'}</span>
                      </div>
                      <div
                        className={`font-mono font-semibold tabular-nums ${
                          weeklyFraudHacksUsed >= 2 ? 'text-rose-400' : 'text-amber-300'
                        }`}
                      >
                        {weeklyFraudHacksUsed}/2 hacks/wk · {fraudLaunchGbLabel}/launch
                      </div>
                    </div>

                    {!hasDarkwebTunnel ? (
                      <div className="p-6 rounded-2xl bg-slate-900/60 border border-rose-500/35 text-center space-y-3">
                        <ShieldAlert className="w-9 h-9 text-rose-400 mx-auto" />
                        <div className="text-sm font-bold text-white">
                          VPN, SOCKS5, or Proxy SOCKS Required for Fraud OS
                        </div>
                        <p className="text-xs text-slate-400 max-w-md mx-auto">
                          Open Software Market to install WireGuard VPN (₦180,000 · -45% trace), Residential SOCKS5 (₦650,000 · -50% trace), or Enterprise Proxy SOCKS (₦{PROXY_SOCKS_MONTHLY_PRICE_NAIRA.toLocaleString()}/mo · -85% trace).
                        </p>
                        <button
                          type="button"
                          onClick={() => setSection('STORE')}
                          className="min-h-[44px] px-4 py-2 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-xs cursor-pointer"
                        >
                          Go to Software Market
                        </button>
                      </div>
                    ) : !isTunnelActiveNow ? (
                      <div className="p-6 rounded-2xl bg-slate-900/60 border border-amber-500/40 text-center space-y-3">
                        <Lock className="w-9 h-9 text-amber-300 mx-auto" />
                        <div className="text-sm font-bold text-amber-200">
                          {activePrivacy.name} Tunnel Disconnected
                        </div>
                        <p className="text-xs text-slate-400 max-w-md mx-auto">
                          Your {activePrivacy.name} client is installed, but you must connect an exit node before routing Fraud OS spoof payloads.
                        </p>
                        <button
                          type="button"
                          onClick={() => {
                            if (onToggleLaptopTunnel) {
                              const res = onToggleLaptopTunnel();
                              setFeedback({ text: res.msg, kind: res.ok ? 'ok' : 'err' });
                              if (res.ok) soundEngine.playUpgradeChime();
                            }
                          }}
                          className="min-h-[44px] px-4 py-2 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-bold text-xs cursor-pointer"
                        >
                          Connect {activePrivacy.name} ({activeTunnelNode.flag} {activeTunnelNode.label})
                        </button>
                      </div>
                    ) : activeScenario ? (
                      /* Active 3-Stage Hacking Minigame Console */
                      <div className="p-4 sm:p-5 rounded-2xl bg-slate-900/70 border border-amber-400/50 space-y-4">
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <div className="text-[11px] font-mono text-amber-300">
                              Stage {miniStage} of 3 · Risk {activeScenario.riskLevel}/6 ({activeScenario.riskLabel})
                            </div>
                            <div className="text-base font-bold text-white mt-0.5 leading-snug">
                              {activeScenario.title}
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => setActiveScenario(null)}
                            className="min-h-[36px] px-3 py-1.5 rounded-lg bg-slate-950 hover:bg-slate-800 border border-slate-700 text-xs text-slate-300 shrink-0 cursor-pointer"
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
                          <div className="h-2.5 rounded-full bg-slate-950 overflow-hidden">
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
                              <code className="px-1.5 py-0.5 rounded bg-slate-950 text-amber-300">
                                {activeScenario.targetDomain}
                              </code>
                            </div>
                            <div className="space-y-2">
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
                                  className="w-full min-h-[44px] text-left px-3.5 py-2.5 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-800 text-xs font-mono text-white cursor-pointer"
                                >
                                  {opt.label}
                                </button>
                              ))}
                            </div>
                          </div>
                        )}

                        {miniStage === 2 && (
                          <div className="space-y-2">
                            <div className="text-xs text-amber-200 bg-slate-950 border border-slate-800 p-3 rounded-xl">
                              2. Target asks: {activeScenario.promptQuestion}
                            </div>
                            <div className="space-y-2">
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
                                  className="w-full min-h-[44px] text-left px-3.5 py-2.5 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-800 text-xs text-white cursor-pointer"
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
                              <div className="relative h-8 rounded-xl bg-slate-950 border border-slate-800 overflow-hidden">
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
                                    const winRange = getScenarioEffectivePayoutRange(
                                      activeScenario,
                                      laptopTier,
                                      hasSpoofRelay
                                    );
                                    const span = Math.max(0, winRange.maxUsd - winRange.minUsd);
                                    const rewardUsd = Math.round(winRange.minUsd + Math.random() * span);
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
                                className="w-full min-h-[46px] py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                              >
                                <Zap className="w-4 h-4" />
                                <span>Route Payload Now</span>
                              </button>
                            </div>
                          );
                        })()}
                      </div>
                    ) : (
                      /* Target Selector Strip + Focused Operation Inspector */
                      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
                        {/* Focused Operation Inspector (Full readable width on mobile; right/primary anchor on desktop) */}
                        <div className="lg:col-span-6 lg:order-2">
                          {inspectedScenario && (() => {
                            const lockedSocks5 =
                              inspectedScenario.tierRequired === 'SOCKS5' && !hasSocksGrade;
                            const lockedOs = Boolean(inspectedScenario.requiresFraudOS && !hasFraudOS);
                            const effRange = getScenarioEffectivePayoutRange(
                              inspectedScenario,
                              laptopTier,
                              hasSpoofRelay
                            );
                            const lockedStarterRig = effRange.lockedOnStarter;
                            const isLocked = lockedSocks5 || lockedOs || lockedStarterRig;
                            const lockLabel = lockedStarterRig
                              ? 'Requires $100k Wire Cole Hacked PC Rig'
                              : lockedOs
                                ? 'Requires Fraud OS v4'
                                : lockedSocks5
                                  ? 'Requires SOCKS5 Proxy'
                                  : null;
                            const minDisplay = effRange.minUsd;
                            const maxDisplay = effRange.maxUsd;
                            const traceAdd = Math.round(
                              inspectedScenario.baseTraceGain * activePrivacy.traceMultiplier
                            );

                            return (
                              <div className="p-4 rounded-2xl bg-slate-900/75 border border-white/12 space-y-4">
                                <div className="flex items-center justify-between gap-2">
                                  <div className="flex items-center gap-2 text-xs font-mono">
                                    <span
                                      className={`w-2 h-2 rounded-full shrink-0 ${RISK_DOT_STYLE_MAP[inspectedScenario.riskLabel]}`}
                                    />
                                    <span className={`font-semibold ${RISK_TEXT_STYLE_MAP[inspectedScenario.riskLabel]}`}>
                                      Risk {inspectedScenario.riskLevel}/6 · {inspectedScenario.riskLabel}
                                    </span>
                                  </div>
                                  <span className="text-sm font-mono font-bold text-amber-300 tabular-nums">
                                    ${minDisplay.toLocaleString()}–${maxDisplay.toLocaleString()}
                                  </span>
                                </div>

                                <div>
                                  <div className="text-base font-bold text-white leading-snug">
                                    {inspectedScenario.title}
                                  </div>
                                  <div className="text-xs font-mono text-slate-400 mt-1 truncate">
                                    Target: {inspectedScenario.targetDomain}
                                  </div>
                                </div>

                                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-3 border-t border-white/10 text-xs">
                                  <div>
                                    <div className="text-[10px] text-slate-400">Proxy</div>
                                    <div className="font-mono font-semibold text-white">
                                      {inspectedScenario.tierRequired}
                                    </div>
                                  </div>
                                  <div>
                                    <div className="text-[10px] text-slate-400">Trace</div>
                                    <div className="font-mono font-semibold text-rose-300 tabular-nums">
                                      +{traceAdd}%
                                    </div>
                                  </div>
                                  <div>
                                    <div className="text-[10px] text-slate-400">Street Heat</div>
                                    <div className="font-mono font-semibold text-amber-300 tabular-nums">
                                      +{inspectedScenario.streetHeatGain}
                                    </div>
                                  </div>
                                  <div>
                                    <div className="text-[10px] text-slate-400">HW / Data</div>
                                    <div className="font-mono font-semibold text-slate-200 tabular-nums">
                                      -{inspectedScenario.wearDamage}% · {fraudLaunchGbLabel}
                                    </div>
                                  </div>
                                </div>

                                {lockedStarterRig ? (
                                  <div className="w-full min-h-[46px] py-2.5 px-4 rounded-xl bg-fuchsia-950/50 border border-fuchsia-500/40 text-fuchsia-200 font-semibold text-xs flex items-center justify-center gap-2 text-center">
                                    <Lock className="w-4 h-4 text-fuchsia-300 shrink-0" />
                                    <span>{lockLabel} (${HACKED_RIG_FRAUD_MIN_USD}–${HACKED_RIG_FRAUD_MAX_USD} ops · $8k Crypto)</span>
                                  </div>
                                ) : isLocked ? (
                                  <button
                                    type="button"
                                    onClick={() => setSection('STORE')}
                                    className="w-full min-h-[46px] py-2.5 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 border border-white/10 text-slate-100 font-semibold text-xs flex items-center justify-center gap-2 cursor-pointer"
                                  >
                                    <Lock className="w-4 h-4 text-amber-300 shrink-0" />
                                    <span>Unlock in Software Market ({lockLabel})</span>
                                  </button>
                                ) : (
                                  <button
                                    type="button"
                                    disabled={!hasInternet || (isHackedRig && weeklyFraudHacksUsed >= 2)}
                                    onClick={() => handleLaunchScenario(inspectedScenario)}
                                    className="w-full min-h-[46px] py-2.5 px-4 rounded-xl bg-amber-400 hover:bg-amber-300 disabled:bg-slate-800 disabled:text-slate-500 text-slate-950 font-bold text-xs flex items-center justify-center gap-2 cursor-pointer transition"
                                  >
                                    <Terminal className="w-4 h-4 shrink-0" />
                                    <span>
                                      {!hasInternet
                                        ? 'Offline — Top Up Data'
                                        : isHackedRig && weeklyFraudHacksUsed >= 2
                                          ? 'Weekly Hack Cap Reached (2/2)'
                                          : isHackedRig
                                            ? `Launch Spoof Op (-${fraudLaunchGbLabel})`
                                            : `Launch Target (-${fraudLaunchGbLabel} · 6/day · 50% hit)`}
                                    </span>
                                  </button>
                                )}
                              </div>
                            );
                          })()}
                        </div>

                        {/* Compact Target Selector List (No repeated giant buttons) */}
                        <div className="lg:col-span-6 lg:order-1 space-y-2.5">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-200">
                              <SlidersHorizontal className="w-3.5 h-3.5 text-amber-300" />
                              <span>Select Target ({filteredScenarios.length})</span>
                            </div>
                            <div className="flex items-center gap-1 bg-slate-900/90 p-1 rounded-lg border border-white/10 text-[11px]">
                              {(
                                [
                                  { id: 'ALL', label: 'All' },
                                  { id: 'LOW', label: 'Low 1–2' },
                                  { id: 'HIGH', label: 'High 3–4' },
                                  { id: 'SYNDICATE', label: '5–6' },
                                ] as const
                              ).map((f) => (
                                <button
                                  key={f.id}
                                  type="button"
                                  onClick={() => setRiskFilter(f.id)}
                                  className={`min-h-[30px] px-2.5 py-1 rounded-md cursor-pointer transition whitespace-nowrap ${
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

                          <div className="rounded-2xl bg-slate-900/50 border border-white/10 divide-y divide-white/8 overflow-hidden">
                            {filteredScenarios.map((sc) => {
                              const isSelected = inspectedScenario?.id === sc.id;
                              const lockedSocks5 =
                                sc.tierRequired === 'SOCKS5' && !hasSocksGrade;
                              const lockedOs = Boolean(sc.requiresFraudOS && !hasFraudOS);
                              const effScRange = getScenarioEffectivePayoutRange(
                                sc,
                                laptopTier,
                                hasSpoofRelay
                              );
                              const isLocked = lockedSocks5 || lockedOs || effScRange.lockedOnStarter;
                              const minDisplay = effScRange.minUsd;
                              const maxDisplay = effScRange.maxUsd;

                              return (
                                <button
                                  key={sc.id}
                                  type="button"
                                  onClick={() => setSelectedScenarioId(sc.id)}
                                  className={`w-full min-h-[54px] px-3.5 py-2.5 text-left flex items-center justify-between gap-3 cursor-pointer transition ${
                                    isSelected
                                      ? 'bg-amber-400/10 text-white'
                                      : 'hover:bg-white/[0.03] text-slate-300'
                                  }`}
                                >
                                  <div className="flex items-center gap-2.5 min-w-0">
                                    <span
                                      className={`w-2 h-2 rounded-full shrink-0 ${RISK_DOT_STYLE_MAP[sc.riskLabel]}`}
                                    />
                                    <div className="min-w-0">
                                      <div className="text-xs font-semibold text-white truncate">
                                        {sc.title}
                                      </div>
                                      <div className="text-[11px] text-slate-400 font-mono tabular-nums">
                                        Risk {sc.riskLevel}/6 · {sc.tierRequired}
                                        {isLocked ? ' · Locked' : ''}
                                      </div>
                                    </div>
                                  </div>

                                  <div className="flex items-center gap-2 shrink-0">
                                    <span className="text-xs font-mono font-bold text-amber-300 tabular-nums whitespace-nowrap">
                                      ${minDisplay.toLocaleString()}–${maxDisplay.toLocaleString()}
                                    </span>
                                    {isLocked ? (
                                      <Lock className="w-3.5 h-3.5 text-slate-500" />
                                    ) : (
                                      <ChevronRight
                                        className={`w-4 h-4 ${
                                          isSelected ? 'text-amber-300' : 'text-slate-500'
                                        }`}
                                      />
                                    )}
                                  </div>
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* ── APP 2: PC SOFTWARE MARKET ── */}
                {section === 'STORE' && (
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-white/10">
                      <div>
                        <div className="text-sm font-bold text-white">Eko Software Market</div>
                        <div className="text-xs text-slate-400 mt-0.5">
                          Privacy tunnels, Fraud OS kernels, and anti-forensic utilities.
                        </div>
                      </div>
                      <div className="flex items-center gap-1 bg-slate-900 p-1 rounded-lg border border-white/10 text-xs font-mono tabular-nums">
                        <button
                          type="button"
                          onClick={() => setPayFrom('BANK')}
                          className={`min-h-[34px] px-3 py-1 rounded-md cursor-pointer whitespace-nowrap ${
                            payFrom === 'BANK' ? 'bg-sky-500 text-slate-950 font-bold' : 'text-slate-400'
                          }`}
                        >
                          Bank ₦{bankBalanceNaira.toLocaleString()}
                        </button>
                        <button
                          type="button"
                          onClick={() => setPayFrom('WALLET')}
                          className={`min-h-[34px] px-3 py-1 rounded-md cursor-pointer whitespace-nowrap ${
                            payFrom === 'WALLET' ? 'bg-amber-400 text-slate-950 font-bold' : 'text-slate-400'
                          }`}
                        >
                          Cash ₦{walletNaira.toLocaleString()}
                        </button>
                      </div>
                    </div>

                    {hasTraceScrubber && (
                      <div className="p-4 rounded-xl bg-slate-900/70 border border-emerald-500/35 flex flex-wrap items-center justify-between gap-3">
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
                          className="min-h-[40px] px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 disabled:bg-slate-800 disabled:text-slate-500 text-slate-950 font-bold text-xs cursor-pointer"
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
                                : 'bg-slate-900/60 border-white/10'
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

                            {isOwned ? (
                              <div className="flex items-center gap-2">
                                <div className="flex-1 min-h-[42px] py-2 px-3 rounded-lg bg-emerald-500/15 text-emerald-300 border border-emerald-500/35 font-bold text-xs flex items-center justify-center gap-1.5">
                                  <ShieldCheck className="w-4 h-4 shrink-0" />
                                  <span>Installed</span>
                                </div>
                                {onUninstallLaptopSoftware && (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      const res = onUninstallLaptopSoftware(item.id);
                                      setFeedback({ text: res.msg, kind: res.ok ? 'ok' : 'err' });
                                      if (res.ok) soundEngine.playCoin();
                                    }}
                                    className="min-h-[42px] px-3 py-2 rounded-lg bg-rose-500/20 hover:bg-rose-500/35 border border-rose-400/45 text-rose-200 font-bold text-xs flex items-center justify-center gap-1 cursor-pointer transition"
                                    title={`Uninstall ${item.name}`}
                                  >
                                    <Trash2 className="w-3.5 h-3.5 shrink-0" />
                                    <span>Uninstall</span>
                                  </button>
                                )}
                              </div>
                            ) : (
                              <button
                                type="button"
                                disabled={prereqMissing || !canAfford}
                                onClick={() => handleInstallSoftware(item.id)}
                                className={`w-full min-h-[42px] py-2 rounded-lg font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer transition ${
                                  prereqMissing || !canAfford
                                    ? 'bg-slate-800 text-slate-500 cursor-not-allowed'
                                    : 'bg-sky-500 hover:bg-sky-400 text-slate-950'
                                }`}
                              >
                                <ShieldCheck className="w-4 h-4 shrink-0" />
                                <span>
                                  {prereqMissing
                                    ? `Install ${item.prerequisite} First`
                                    : `Install · ₦${item.priceNaira.toLocaleString()}`}
                                </span>
                              </button>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* ── APP 3: .onion DARKWEB MARKETPLACE ── */}
                {section === 'DARKWEB' && (
                  <div className="space-y-4">
                    {!hasDarkwebTunnel ? (
                      <div className="p-6 rounded-2xl bg-slate-900/60 border border-rose-500/40 text-center space-y-3">
                        <ShieldAlert className="w-9 h-9 text-rose-400 mx-auto" />
                        <div className="text-sm font-bold text-rose-200">
                          Exposed IP — VPN, SOCKS5, or Proxy SOCKS Required
                        </div>
                        <p className="text-xs text-slate-400 max-w-lg mx-auto">
                          Accessing .onion escrow nodes without an active tunnel exposes your home IP directly to LFCC monitors.
                        </p>
                        <button
                          type="button"
                          onClick={() => setSection('STORE')}
                          className="min-h-[44px] px-4 py-2 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-xs cursor-pointer"
                        >
                          Open Software Market
                        </button>
                      </div>
                    ) : !isTunnelActiveNow ? (
                      <div className="p-6 rounded-2xl bg-slate-900/60 border border-amber-500/40 text-center space-y-3">
                        <Lock className="w-9 h-9 text-amber-300 mx-auto" />
                        <div className="text-sm font-bold text-amber-200">
                          Tunnel Disconnected — Connect Before Entering .onion
                        </div>
                        <p className="text-xs text-slate-400 max-w-lg mx-auto">
                          Click below to connect your {activePrivacy.name} exit node ({activeTunnelNode.flag} {activeTunnelNode.label}) before browsing .onion drops.
                        </p>
                        <button
                          type="button"
                          onClick={() => {
                            if (onToggleLaptopTunnel) {
                              const res = onToggleLaptopTunnel();
                              setFeedback({ text: res.msg, kind: res.ok ? 'ok' : 'err' });
                              if (res.ok) soundEngine.playUpgradeChime();
                            }
                          }}
                          className="min-h-[44px] px-4 py-2 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-bold text-xs cursor-pointer"
                        >
                          Connect {activePrivacy.name} Tunnel Now
                        </button>
                      </div>
                    ) : (
                      <>
                        <div className="p-3.5 rounded-xl bg-slate-900/70 border border-white/10 flex flex-wrap items-center justify-between gap-3">
                          <div className="space-y-0.5 text-xs text-slate-300 tabular-nums">
                            <div>
                              Cold BTC: <strong className="text-amber-300 font-mono">{laptopBtcBalance.toFixed(5)} BTC</strong> · Wash via Clean MyBiz / Ramazon
                            </div>
                            <div className="text-[11px] font-mono text-slate-400">
                              Weekly .onion Ops:{' '}
                              <strong className={weeklyDarkwebUses >= DARKWEB_WEEKLY_LIMIT ? 'text-rose-300' : 'text-emerald-300'}>
                                {weeklyDarkwebUses}/{DARKWEB_WEEKLY_LIMIT}/wk
                              </strong>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => setSection('RAMAZON')}
                              className="min-h-[36px] px-3 py-1.5 rounded-lg bg-slate-950 hover:bg-slate-800 border border-white/10 text-cyan-300 text-xs font-semibold cursor-pointer"
                            >
                              Ramazon BTC
                            </button>
                            {onOpenMyBizOnPhone && (
                              <button
                                type="button"
                                onClick={onOpenMyBizOnPhone}
                                className="min-h-[36px] px-3 py-1.5 rounded-lg bg-slate-950 hover:bg-slate-800 border border-white/10 text-emerald-300 text-xs font-semibold cursor-pointer"
                              >
                                MyBiz Store
                              </button>
                            )}
                          </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                          {DARKWEB_LAPTOP_KITS.map((kit) => {
                            const canPayBtc = laptopBtcBalance >= kit.btcCost;
                            const weeklyCapHit = weeklyDarkwebUses >= DARKWEB_WEEKLY_LIMIT;
                            const effectiveTraceAdd = Math.max(
                              4,
                              Math.round(kit.traceRiskBase * activePrivacy.traceMultiplier)
                            );
                            return (
                              <div
                                key={kit.id}
                                className="p-4 rounded-xl bg-slate-900/60 border border-white/10 flex flex-col justify-between gap-3"
                              >
                                <div className="space-y-1.5">
                                  <div className="flex items-center justify-between gap-2 text-[11px] font-mono">
                                    <span className="text-purple-300 font-semibold">{kit.badge}</span>
                                    <span className="text-rose-300 tabular-nums">+{effectiveTraceAdd}% Trace</span>
                                  </div>
                                  <div className="text-sm font-bold text-white">{kit.title}</div>
                                  <p className="text-xs text-slate-400 leading-relaxed">{kit.description}</p>
                                </div>

                                <div className="space-y-2 pt-2 border-t border-white/10">
                                  <div className="flex items-center justify-between text-xs font-mono tabular-nums">
                                    <span className="text-amber-300">Cost: {kit.btcCost.toFixed(4)} BTC</span>
                                    <span className="text-emerald-400">
                                      {kit.btcPayout > 0 ? `+${kit.btcPayout.toFixed(4)} BTC` : 'Vehicle Drop'}
                                    </span>
                                  </div>
                                  <button
                                    type="button"
                                    disabled={!hasInternet || !canPayBtc || weeklyCapHit}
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
                                          text: weeklyCapHit
                                            ? `Weekly .onion cap hit (${DARKWEB_WEEKLY_LIMIT}/${DARKWEB_WEEKLY_LIMIT}/wk). Wait for next week!`
                                            : `Need ${kit.btcCost.toFixed(4)} BTC in Laptop Wallet first.`,
                                          kind: 'err',
                                        });
                                      }
                                    }}
                                    className="w-full min-h-[42px] py-2 rounded-lg bg-purple-600 hover:bg-purple-500 disabled:bg-slate-800 disabled:text-slate-500 text-white font-bold text-xs cursor-pointer tabular-nums"
                                  >
                                    {!hasInternet
                                      ? 'Offline — Top Up Data'
                                      : weeklyCapHit
                                        ? `Weekly Cap Hit (${DARKWEB_WEEKLY_LIMIT}/${DARKWEB_WEEKLY_LIMIT})`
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

                {/* ── APP 4: RAMAZON BTC STOREFRONT ── */}
                {section === 'RAMAZON' && (
                  <div className="space-y-4">
                    <div className="p-4 rounded-xl bg-gradient-to-r from-indigo-950/75 to-slate-900/90 border border-indigo-400/35 space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <div className="text-xs font-black text-indigo-300 uppercase">NT5 Pro Trading Tablet ($9,000 Base)</div>
                          <div className="text-[11px] text-slate-300">
                            Portable Forex, Gold/Silver &amp; FX terminal usable anywhere on the Lagos map.
                          </div>
                        </div>
                        {nt5TabletOwned ? (
                          <span className="px-2.5 py-1 rounded-lg bg-emerald-500/20 text-emerald-300 text-[10px] font-bold">DELIVERED ✓</span>
                        ) : nt5TabletEtaDay > dayNumber ? (
                          <span className="px-2.5 py-1 rounded-lg bg-amber-500/20 text-amber-300 text-[10px] font-mono font-bold">
                            ETA: {nt5TabletEtaDay - dayNumber} days
                          </span>
                        ) : null}
                      </div>
                      {!nt5TabletOwned && nt5TabletEtaDay <= dayNumber && onOrderNt5Tablet && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {NT5_TABLET_SHIPPING_OPTIONS.map((opt) => (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() => onOrderNt5Tablet(opt.id)}
                              className="p-2.5 rounded-xl bg-slate-950/80 hover:bg-indigo-950/70 border border-indigo-400/30 text-left cursor-pointer transition"
                            >
                              <div className="text-xs font-bold text-white">{opt.label} ({opt.days}d)</div>
                              <div className="text-[10px] font-mono text-indigo-300">
                                +${opt.feeUsd.toLocaleString()} shipping · Total ${opt.totalUsd.toLocaleString()} USD
                              </div>
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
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
                    bagInventory={bagInventory}
                    homeStorageBoxes={homeStorageBoxes}
                    onOrderItem={onOrderRamazonItem}
                    onClaimShipment={onClaimRamazonShipment}
                    onPinApapaPort={() => {
                      onPinApapaPort?.();
                      onClose();
                    }}
                    onSendToHomeStorage={onSendRamazonToHomeStorage}
                    onSendToOfficeStock={onSendRamazonToOfficeStock}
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
                    hasImportLicense={hasImportLicense}
                    onBuyImportLicense={onBuyImportLicense}
                  />
                  </div>
                )}

                {/* ── APP 5: LFCC AUDIT SHIELD ── */}
                {section === 'COVER' && (
                  <div className="space-y-4">
                    {(() => {
                      const qStatus = getWireHiddenQuestStatus(wireColeTotalUsdTraded);
                      const estValuation = ownedBusinesses.length * 1_500_000_000 + bankBalanceNaira;
                      return (
                        <div className="p-4 rounded-xl bg-slate-900/75 border border-amber-400/30 space-y-3">
                          <div className="text-xs font-black text-amber-300 uppercase">
                            Wire Cole Hidden Milestones · Crypto Miner · Company IPO
                          </div>
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 text-xs">
                            <div className="p-3 rounded-xl bg-slate-950/80 border border-white/10 space-y-1.5">
                              <div className="font-bold text-white">1. Encrypted USB (₦280k)</div>
                              <div className="text-[10px] text-slate-400">
                                {qStatus.canBuyEncryptedUsb
                                  ? `Unlocked ($20k+ Wire) · Loaded $${encryptedUsbUsdLoaded.toLocaleString()}/$30k`
                                  : 'Locked: Reach $20,000 Wire Cole deals'}
                              </div>
                              {qStatus.canBuyEncryptedUsb && !encryptedUsbOwned && onBuyEncryptedUsb && (
                                <button type="button" onClick={onBuyEncryptedUsb} className="w-full py-1.5 rounded-lg bg-amber-400 text-slate-950 font-bold text-[10px] cursor-pointer">
                                  Buy USB (₦280,000)
                                </button>
                              )}
                              {encryptedUsbOwned && onLoadEncryptedUsb && (
                                <button type="button" onClick={() => onLoadEncryptedUsb(5000)} className="w-full py-1.5 rounded-lg bg-emerald-500 text-slate-950 font-bold text-[10px] cursor-pointer">
                                  Load +$5,000 to USB
                                </button>
                              )}
                            </div>
                            <div className="p-3 rounded-xl bg-slate-950/80 border border-white/10 space-y-1.5">
                              <div className="font-bold text-white">2. Legal BTC Miner ($200–$420/mo)</div>
                              <div className="text-[10px] text-slate-400">
                                {qStatus.miningFriendIntroduced
                                  ? 'Wire Cole introduced his Crypto Mining Friend!'
                                  : 'Locked: Reach $300,000 Wire Cole trades'}
                              </div>
                              {qStatus.miningFriendIntroduced && !btcMinerOwned && onBuyBtcMiner && (
                                <button type="button" onClick={onBuyBtcMiner} className="w-full py-1.5 rounded-lg bg-sky-400 text-slate-950 font-bold text-[10px] cursor-pointer">
                                  Buy Miner ($18,500 USD)
                                </button>
                              )}
                              {btcMinerOwned && onClaimBtcMiner && (
                                <button
                                  type="button"
                                  disabled={dayNumber - btcMinerLastClaimDay < 30}
                                  onClick={onClaimBtcMiner}
                                  className="w-full py-1.5 rounded-lg bg-emerald-500 disabled:bg-slate-700 text-slate-950 font-bold text-[10px] cursor-pointer"
                                >
                                  {dayNumber - btcMinerLastClaimDay < 30 ? `Next Yield: ${30 - (dayNumber - btcMinerLastClaimDay)}d` : 'Claim Monthly BTC'}
                                </button>
                              )}
                            </div>
                            <div className="p-3 rounded-xl bg-slate-950/80 border border-white/10 space-y-1.5">
                              <div className="font-bold text-white">3. Company IPO (₦10B+)</div>
                              <div className="text-[10px] text-slate-400">
                                Est. Valuation: ₦{(estValuation / 1_000_000_000).toFixed(2)}B
                              </div>
                              {onTriggerCompanyIpo && (
                                <button
                                  type="button"
                                  disabled={companyIpoCompleted || estValuation < 10_000_000_000}
                                  onClick={onTriggerCompanyIpo}
                                  className="w-full py-1.5 rounded-lg bg-indigo-500 disabled:bg-slate-700 text-white font-bold text-[10px] cursor-pointer"
                                >
                                  {companyIpoCompleted ? 'IPO Listed on NGX ✓' : 'Launch ₦10B IPO (+₦2.5B)'}
                                </button>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })()}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                      <div className="p-4 rounded-xl bg-slate-900/65 border border-white/10">
                        <div className="text-xs text-slate-400">Clean Bank Allowance</div>
                        <div className="mt-1 text-lg font-bold font-mono text-amber-300 tabular-nums">
                          ₦{cover.dailyAuditAllowanceNaira.toLocaleString()}/day
                        </div>
                      </div>
                      <div className="p-4 rounded-xl bg-slate-900/65 border border-white/10">
                        <div className="text-xs text-slate-400">Legit Cover Rating</div>
                        <div className="mt-1 text-lg font-bold font-mono text-emerald-400 tabular-nums">
                          {cover.legitCoverScore}/100 · {cover.sourcesCount} fronts
                        </div>
                      </div>
                      <div className="p-4 rounded-xl bg-slate-900/65 border border-white/10">
                        <div className="text-xs text-slate-400">LFCC Trace Meter</div>
                        <div className="mt-1 text-lg font-bold font-mono text-rose-400 tabular-nums">
                          {efccTraceMeter}% / 100%
                        </div>
                      </div>
                    </div>

                    <div className="p-4 rounded-xl bg-slate-900/65 border border-white/10 space-y-3">
                      <div className="flex items-start gap-2.5">
                        <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                        <p className="text-xs text-slate-300 leading-relaxed">
                          {cover.summaryText} Large unexplained bank inflows above ₦
                          {cover.dailyAuditAllowanceNaira.toLocaleString()}/day flag LFCC audits. Grow Alaba Wholesale, OutDrive Pro, Fleet rentals, rareBnB, and shops to cool LFCC trace by -{cover.dailyTraceCooling}%/day.
                        </p>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs font-mono">
                        <div className="p-3 rounded-lg bg-slate-950/75 border border-white/10">
                          <div className="text-[10px] text-slate-400">Alaba Wholesale</div>
                          <div className="mt-0.5 text-emerald-300 font-bold tabular-nums">
                            ₦{alabaWholesaleRevenueTotal.toLocaleString()}
                          </div>
                        </div>
                        <div className="p-3 rounded-lg bg-slate-950/75 border border-white/10">
                          <div className="text-[10px] text-slate-400">Owned Businesses</div>
                          <div className="mt-0.5 text-white font-bold tabular-nums">{ownedBusinesses.length}</div>
                        </div>
                        <div className="p-3 rounded-lg bg-slate-950/75 border border-white/10">
                          <div className="text-[10px] text-slate-400">Fleet / OutDrive</div>
                          <div className="mt-0.5 text-white font-bold tabular-nums">
                            {hiredFleetCount} {isUberRegistered ? '· Partner' : ''}
                          </div>
                        </div>
                        <div className="p-3 rounded-lg bg-slate-950/75 border border-white/10">
                          <div className="text-[10px] text-slate-400">Daily Trace Cool</div>
                          <div className="mt-0.5 text-sky-300 font-bold tabular-nums">
                            -{cover.dailyTraceCooling}%/day
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* ── APP 6: COLD BTC WALLET & WIRE COLE OTC EXCHANGE ── */}
                {section === 'WALLET' && (
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div className="p-4 rounded-2xl bg-slate-900/75 border border-white/10 space-y-1.5">
                        <div className="text-xs text-slate-400">Cold BTC Wallet</div>
                        <div className="text-xl font-bold font-mono text-amber-300 tabular-nums">
                          {laptopBtcBalance.toFixed(5)} BTC
                        </div>
                        <div className="text-xs font-mono text-emerald-400 tabular-nums">
                          ≈ ${laptopUsdValue.toLocaleString()} · ₦{Math.round(laptopUsdValue * liveUsdNgnRate).toLocaleString()}
                        </div>
                        <div className="pt-1 border-t border-white/10 flex items-center justify-between text-[11px] font-mono">
                          <span className="text-amber-200">Dirty Vault (Unwashed)</span>
                          <span className="text-amber-300 font-bold tabular-nums">
                            ₦{dirtyFundsNaira.toLocaleString()}
                          </span>
                        </div>
                      </div>

                      <div className="p-4 rounded-2xl bg-slate-900/75 border border-white/10 space-y-2">
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-slate-400">Wire Cole VIP Milestone</span>
                          <span className="font-mono font-bold text-white tabular-nums">
                            ${Math.round(wireColeTotalUsdTraded).toLocaleString()} / $10,000
                          </span>
                        </div>
                        <div className="h-2 rounded-full bg-slate-950 overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-r from-amber-400 to-fuchsia-500 transition-all"
                            style={{ width: `${milestonePct}%` }}
                          />
                        </div>
                        <div className="text-[11px] text-slate-400 truncate">
                          {muilox10kInviteUnlocked || wireColeTotalUsdTraded >= WIRE_COLE_MILESTONE_USD
                            ? 'Club Muilox VIP unlocked · '
                            : `$${Math.max(0, WIRE_COLE_MILESTONE_USD - Math.round(wireColeTotalUsdTraded)).toLocaleString()} to VIP · `}
                          {wireColeTotalUsdTraded >= WIRE_COLE_HACKED_RIG_MILESTONE_USD
                            ? '⚡ Hacked PC Rig Unlocked ($8k Crypto)'
                            : `$${Math.round(wireColeTotalUsdTraded).toLocaleString()} / $100k to Hacked PC Rig`}
                        </div>
                      </div>
                    </div>

                    <div className="p-4 rounded-2xl bg-slate-900/70 border border-white/10 space-y-3.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <ArrowRightLeft className="w-4 h-4 text-purple-300 shrink-0" />
                          <div>
                            <div className="text-xs font-bold text-white">Wire Cole OTC Exchange (Drops to Dirty Vault)</div>
                            <div className="text-[11px] text-slate-400 tabular-nums">
                              10% fee · ₦{liveUsdNgnRate.toLocaleString()}/$ · Deals {wireColeMonthlyDealsUsed}/20/mo · Wash Dirty Vault via Clean MyBiz Stock
                            </div>
                          </div>
                        </div>

                        <div className="flex gap-1 bg-slate-950 p-1 rounded-lg border border-white/10 text-[11px]">
                          <button
                            type="button"
                            onClick={() => setCashoutTarget('BANK')}
                            className={`min-h-[30px] px-3 py-1 rounded cursor-pointer ${
                              cashoutTarget === 'BANK' ? 'bg-sky-500 text-slate-950 font-semibold' : 'text-slate-400'
                            }`}
                          >
                            Bank
                          </button>
                          <button
                            type="button"
                            onClick={() => setCashoutTarget('WALLET')}
                            className={`min-h-[30px] px-3 py-1 rounded cursor-pointer ${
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
                          className="w-24 min-h-[38px] rounded-lg bg-slate-950 border border-white/15 px-2.5 py-1.5 text-xs font-mono font-bold text-white tabular-nums"
                        />
                        {[500, 1500, 4000].map((preset) => (
                          <button
                            key={preset}
                            type="button"
                            onClick={() => setCashoutUsdInput(String(preset))}
                            className="min-h-[38px] px-2.5 py-1.5 rounded-lg bg-slate-950 hover:bg-slate-800 border border-white/10 text-[11px] font-mono text-slate-200 cursor-pointer tabular-nums"
                          >
                            ${preset.toLocaleString()}
                          </button>
                        ))}
                        <button
                          type="button"
                          onClick={() => setCashoutUsdInput(String(Math.floor(laptopUsdValue)))}
                          className="min-h-[38px] px-2.5 py-1.5 rounded-lg bg-slate-950 hover:bg-slate-800 border border-white/10 text-[11px] font-mono text-emerald-300 cursor-pointer tabular-nums"
                        >
                          Max
                        </button>
                      </div>

                      <div className="flex items-center justify-between text-xs font-mono bg-slate-950 px-3 py-2.5 rounded-xl border border-white/10 tabular-nums">
                        <span className="text-slate-400">Net ${otcNetUsd.toLocaleString()}</span>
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
                        className="w-full min-h-[46px] py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 disabled:bg-slate-800 disabled:text-slate-500 text-white font-bold text-xs cursor-pointer"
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
              </main>
            </div>

            {/* ── BOTTOM macOS / LINUX DOCK ── */}
            <nav
              aria-label="EkoBook Dock"
              className="mx-auto w-full max-w-[640px] px-1.5 py-1.5 rounded-2xl bg-slate-900/85 backdrop-blur-xl border border-white/12 shadow-xl grid grid-cols-6 gap-1 shrink-0"
            >
              {dockApps.map((app) => {
                const isActive = section === app.id;
                return (
                  <button
                    key={app.id}
                    type="button"
                    onClick={() => {
                      setFeedback(null);
                      setSection(app.id);
                    }}
                    className={`relative min-h-[50px] px-1 py-1 rounded-xl flex flex-col items-center justify-center gap-1 cursor-pointer transition ${
                      isActive ? 'bg-white/10 text-white' : 'hover:bg-white/5 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <div
                      className={`w-7 h-7 sm:w-8 sm:h-8 rounded-lg border flex items-center justify-center transition-transform ${
                        isActive ? `${app.iconBgClass} scale-105` : 'bg-slate-950/70 border-white/10'
                      }`}
                    >
                      {app.icon}
                    </div>
                    <span className="text-[10px] font-medium leading-none truncate max-w-full">
                      {app.label}
                    </span>
                    {app.badgeText && (
                      <span className="absolute top-1 right-1.5 min-w-[14px] h-[14px] px-1 rounded-full bg-amber-400 text-slate-950 text-[9px] font-bold flex items-center justify-center tabular-nums">
                        {app.badgeText}
                      </span>
                    )}
                    <span
                      className={`w-1 h-1 rounded-full transition-opacity ${
                        isActive ? 'bg-amber-300 opacity-100' : 'opacity-0'
                      }`}
                    />
                  </button>
                );
              })}
            </nav>
          </div>
        )}
      </div>
    </div>
  );
};
