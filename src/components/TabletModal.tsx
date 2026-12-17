import React, { useEffect, useState } from 'react';
import {
  X,
  Wifi,
  WifiOff,
  Smartphone,
  Tablet as TabletIcon,
  TrendingUp,
  Newspaper,
  Radio,
  Battery,
  CheckCircle2,
  AlertTriangle,
  Globe,
  RefreshCw,
} from 'lucide-react';
import {
  DATA_BURN_RATES_MB,
  HomeBroadbandState,
  MOBILE_CARRIERS,
  MobileCarrierId,
} from '../game/digitalEcosystem';
import {
  ALL_MARKET_ASSETS,
  NAIJAVEST_CRYPTO,
  NAIJAVEST_STOCKS,
  createDefaultNaijaVestPortfolio,
} from '../game/naijaVestAndUnderground';
import {
  CryptoSymbol,
  InsiderStockTip,
  MarketAssetId,
  NaijaVestPortfolio,
  StockSymbol,
} from '../types/game';
import { formatMbCompact } from './PhoneEcosystemApps';

export interface TabletModalProps {
  isOpen: boolean;
  onClose: () => void;
  atHome: boolean;
  homeBroadband: HomeBroadbandState;
  isHomeBroadbandPlaced: boolean;
  powerOnline: boolean;
  mobileDataMb: number;
  mobileCarrierId: MobileCarrierId;
  phoneLeftAtHome: boolean;
  phoneBatteryPercent: number;
  phoneHotspotEnabled: boolean;
  hotspotConnectedTablet: boolean;
  onConsumeOnlineData: (
    mbCost: number,
    opts?: { silentZero?: boolean }
  ) => { ok: boolean; error?: string };
  onConnectHotspot: () => boolean;
  onOpenNaijaVest: () => void;
  onOpenTundaFeed: () => void;
  naijaVest?: NaijaVestPortfolio;
  bankBalanceNaira?: number;
  efccFrozenNaira?: number;
  insiderStockTips?: InsiderStockTip[];
  onTradeNaijaVestAsset?: (assetId: MarketAssetId, side: 'BUY' | 'SELL', nairaOrFraction: number) => boolean;
  onRefreshNaijaVestMarket?: () => void;
}

type TabletTab = 'OVERVIEW' | 'MARKETS' | 'TUNDA';

interface Nt5PairSpec {
  symbol: string;
  label: string;
  category: 'FOREX' | 'METALS' | 'CURRENCIES';
  basePrice: number;
  stepSize: number;
  pipValueUsd: number;
  decimals: number;
}

const NT5_PAIRS: Nt5PairSpec[] = [
  { symbol: 'EUR/USD', label: 'Euro / US Dollar', category: 'FOREX', basePrice: 1.0845, stepSize: 0.0022, pipValueUsd: 10, decimals: 4 },
  { symbol: 'GBP/USD', label: 'British Pound / USD', category: 'FOREX', basePrice: 1.2690, stepSize: 0.0028, pipValueUsd: 10, decimals: 4 },
  { symbol: 'USD/JPY', label: 'US Dollar / Yen', category: 'FOREX', basePrice: 152.40, stepSize: 0.38, pipValueUsd: 6.5, decimals: 2 },
  { symbol: 'XAU/USD', label: 'Gold Spot (oz)', category: 'METALS', basePrice: 2685.50, stepSize: 11.5, pipValueUsd: 1.0, decimals: 2 },
  { symbol: 'XAG/USD', label: 'Silver Spot (oz)', category: 'METALS', basePrice: 31.45, stepSize: 0.35, pipValueUsd: 5.0, decimals: 2 },
  { symbol: 'USD/NGN', label: 'US Dollar / Naira FX', category: 'CURRENCIES', basePrice: 1615.0, stepSize: 9.5, pipValueUsd: 0.6, decimals: 1 },
  { symbol: 'GBP/JPY', label: 'Pound / Yen Cross', category: 'CURRENCIES', basePrice: 193.40, stepSize: 0.55, pipValueUsd: 6.5, decimals: 2 },
  { symbol: 'USD/CAD', label: 'US Dollar / Loonie', category: 'CURRENCIES', basePrice: 1.3890, stepSize: 0.0026, pipValueUsd: 7.2, decimals: 4 },
];

interface Nt5OpenOrder {
  id: string;
  symbol: string;
  side: 'BUY' | 'SELL';
  lotSize: number;
  entryPrice: number;
  pipValueUsd: number;
  decimals: number;
}

export const TabletModal: React.FC<TabletModalProps> = ({
  isOpen,
  onClose,
  atHome,
  homeBroadband,
  isHomeBroadbandPlaced,
  powerOnline,
  mobileDataMb,
  mobileCarrierId,
  phoneLeftAtHome,
  phoneBatteryPercent,
  phoneHotspotEnabled,
  hotspotConnectedTablet,
  onConsumeOnlineData,
  onConnectHotspot,
  onOpenNaijaVest,
  onOpenTundaFeed,
  naijaVest,
  bankBalanceNaira = 0,
  efccFrozenNaira = 0,
  insiderStockTips = [],
  onTradeNaijaVestAsset,
  onRefreshNaijaVestMarket,
}) => {
  const [tab, setTab] = useState<TabletTab>('OVERVIEW');
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [nt5Filter, setNt5Filter] = useState<'ALL' | 'STOCK' | 'CRYPTO'>('ALL');
  const [nt5CustomNaira, setNt5CustomNaira] = useState<string>('25000');
  const [nt5Cat, setNt5Cat] = useState<'FOREX' | 'METALS' | 'CURRENCIES'>('FOREX');
  const [nt5UsdBalance, setNt5UsdBalance] = useState<number>(2500);
  const [nt5SelectedSymbol, setNt5SelectedSymbol] = useState<string>('EUR/USD');
  const [nt5LotSize, setNt5LotSize] = useState<number>(0.5);
  const [nt5Prices, setNt5Prices] = useState<Record<string, number>>(() =>
    Object.fromEntries(NT5_PAIRS.map((p) => [p.symbol, p.basePrice]))
  );
  const [nt5Orders, setNt5Orders] = useState<Nt5OpenOrder[]>([]);

  const homeWifiOnline =
    atHome &&
    isHomeBroadbandPlaced &&
    Boolean(homeBroadband.provider) &&
    homeBroadband.remainingGb > 0.001 &&
    powerOnline;

  const hotspotOnline =
    !phoneLeftAtHome &&
    phoneBatteryPercent > 0 &&
    phoneHotspotEnabled &&
    hotspotConnectedTablet &&
    mobileDataMb > 0.01;

  const hasInternet = homeWifiOnline || hotspotOnline;

  useEffect(() => {
    if (!isOpen || tab !== 'MARKETS' || !hasInternet) return;
    const id = window.setInterval(() => {
      setNt5Prices((prev) => {
        const next: Record<string, number> = { ...prev };
        for (const pair of NT5_PAIRS) {
          const cur = prev[pair.symbol] ?? pair.basePrice;
          const delta = (Math.random() - 0.495) * pair.stepSize;
          next[pair.symbol] = Math.max(pair.basePrice * 0.5, Number((cur + delta).toFixed(pair.decimals)));
        }
        return next;
      });
    }, 2000);
    return () => window.clearInterval(id);
  }, [isOpen, tab, hasInternet]);

  useEffect(() => {
    if (!isOpen) {
      setStatusMsg(null);
      return;
    }
    if (!hasInternet) return;
    const burnPerMin = DATA_BURN_RATES_MB.NT5_CHART_AND_TRADES_PER_MIN * 0.5;
    const timer = window.setInterval(() => {
      const mbTick = (burnPerMin * 3) / 60;
      const res = onConsumeOnlineData(mbTick, { silentZero: true });
      if (!res.ok) {
        setStatusMsg(res.error || 'Connection paused — no active Wi-Fi or Hotspot data.');
      }
    }, 3000);
    return () => window.clearInterval(timer);
  }, [isOpen, hasInternet, onConsumeOnlineData]);

  if (!isOpen) return null;

  const carrier = MOBILE_CARRIERS[mobileCarrierId] || MOBILE_CARRIERS.NTM;
  const portfolio = naijaVest || createDefaultNaijaVestPortfolio();
  const visibleAssets =
    nt5Filter === 'STOCK'
      ? NAIJAVEST_STOCKS
      : nt5Filter === 'CRYPTO'
        ? NAIJAVEST_CRYPTO
        : ALL_MARKET_ASSETS;
  const parsedCustomBuy = Math.max(1000, Math.round(Number(nt5CustomNaira) || 25000));

  const portfolioValueNaira = ALL_MARKET_ASSETS.reduce((sum, asset) => {
    const qty =
      asset.kind === 'STOCK'
        ? portfolio.stockHoldings[asset.id as StockSymbol] || 0
        : portfolio.cryptoHoldings[asset.id as CryptoSymbol] || 0;
    const price = portfolio.marketPricesNaira[asset.id] || asset.basePriceNaira;
    return sum + qty * price;
  }, 0);

  const handleTapConnectHotspot = () => {
    const ok = onConnectHotspot();
    if (ok) {
      setStatusMsg('Connected EyePed Pro Tablet to your Phone Personal Hotspot.');
    } else if (!atHome && phoneLeftAtHome) {
      setStatusMsg('Your phone is charging on the table at home — cannot start Hotspot outside.');
    } else if (phoneBatteryPercent <= 0) {
      setStatusMsg('Phone battery is 0% — charge your phone on a table at home first.');
    } else {
      setStatusMsg('Could not activate Phone Hotspot right now.');
    }
  };

  return (
    <div
      onPointerDown={(e) => e.stopPropagation()}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-[126] bg-slate-950/88 backdrop-blur-md flex items-center justify-center p-2.5 sm:p-4 pointer-events-auto"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl rounded-[26px] bg-slate-950 border-4 border-slate-800 shadow-[0_28px_80px_rgba(0,0,0,0.85)] overflow-hidden text-white flex flex-col max-h-[90dvh]"
      >
        {/* Top Tablet Bezel Status Bar */}
        <header className="px-4 py-3 bg-gradient-to-r from-slate-900 via-indigo-950/80 to-slate-900 border-b border-white/10 flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-indigo-500/20 border border-indigo-400/40 flex items-center justify-center shrink-0">
              <TabletIcon className="w-4 h-4 text-indigo-300" />
            </div>
            <div className="min-w-0">
              <div className="text-sm font-black tracking-tight flex items-center gap-2">
                <span>EyePed Pro</span>
                <span
                  className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${
                    homeWifiOnline
                      ? 'bg-emerald-500/20 text-emerald-300'
                      : hotspotOnline
                      ? 'bg-sky-500/20 text-sky-300'
                      : 'bg-rose-500/20 text-rose-300'
                  }`}
                >
                  {homeWifiOnline
                    ? `HOME WI-FI (${homeBroadband.remainingGb.toFixed(1)} GB)`
                    : hotspotOnline
                    ? `HOTSPOT · ${formatMbCompact(mobileDataMb)}`
                    : 'OFFLINE'}
                </span>
              </div>
              <div className="text-[11px] text-slate-400 flex items-center gap-2">
                <span>{atHome ? 'Inside Apartment' : 'On Lagos Road'}</span>
                <span>·</span>
                <span className="inline-flex items-center gap-1">
                  <Battery className="w-3 h-3 text-emerald-400" />
                  Phone {phoneLeftAtHome ? 'Charging at Home' : `${phoneBatteryPercent}%`}
                </span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 flex items-center justify-center cursor-pointer shrink-0"
            aria-label="Close EyePed Pro Tablet"
          >
            <X className="w-4 h-4" />
          </button>
        </header>

        {/* Navigation Tabs */}
        <div className="px-4 pt-3 pb-2 bg-slate-900/60 border-b border-white/10 flex items-center gap-2 shrink-0">
          {(
            [
              { id: 'OVERVIEW', label: 'Network & Hotspot', icon: <Radio className="w-3.5 h-3.5" /> },
              { id: 'MARKETS', label: 'NT5 Terminal', icon: <TrendingUp className="w-3.5 h-3.5" /> },
              { id: 'TUNDA', label: 'Tunda Dispatch', icon: <Newspaper className="w-3.5 h-3.5" /> },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer transition ${
                tab === t.id
                  ? 'bg-indigo-500 text-white shadow'
                  : 'bg-slate-900 text-slate-300 hover:bg-slate-800 border border-white/10'
              }`}
            >
              {t.icon}
              <span>{t.label}</span>
            </button>
          ))}
        </div>

        {/* Tablet Workspace */}
        <div className="p-4 overflow-y-auto space-y-3.5 flex-1">
          {statusMsg && (
            <div className="px-3 py-2 rounded-xl bg-indigo-950/70 border border-indigo-400/40 text-xs text-indigo-100 font-medium">
              {statusMsg}
            </div>
          )}

          {!hasInternet && (
            <div className="rounded-2xl bg-rose-950/55 border border-rose-500/45 p-4 space-y-3">
              <div className="flex items-start gap-2.5">
                <WifiOff className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
                <div className="space-y-1 text-xs">
                  <div className="font-black text-rose-200">EyePed Pro Is Offline</div>
                  {atHome && Boolean(homeBroadband.provider) && !isHomeBroadbandPlaced ? (
                    <p className="text-rose-100/85">
                      You bought {homeBroadband.provider === 'MOONLINK' ? 'Moonlink Dish' : 'Fiber2 Router'}, but haven&apos;t placed it in your apartment yet. Use <strong>Arrange</strong> inside your house to place your internet hardware.
                    </p>
                  ) : !atHome && phoneLeftAtHome ? (
                    <p className="text-rose-100/85">
                      Your phone is charging on the table at home, so you cannot switch on Personal Hotspot while outside. Drive home to pick up your phone.
                    </p>
                  ) : phoneBatteryPercent <= 0 ? (
                    <p className="text-rose-100/85">
                      Your phone battery is at 0%. Charge your phone on a table at home with active power to restore Hotspot tethering.
                    </p>
                  ) : mobileDataMb <= 0 && !homeWifiOnline ? (
                    <p className="text-rose-100/85">
                      Your {carrier.name} SIM has 0 MB remaining. Top up a data bundle on your Phone or connect to placed Home Wi-Fi.
                    </p>
                  ) : (
                    <p className="text-rose-100/85">
                      Pair this tablet to your smartphone&apos;s Personal Hotspot to browse on {carrier.name} mobile data.
                    </p>
                  )}
                </div>
              </div>

              {(!phoneLeftAtHome || atHome) && phoneBatteryPercent > 0 && mobileDataMb > 0 && (
                <button
                  type="button"
                  onClick={handleTapConnectHotspot}
                  className="px-4 py-2 rounded-xl bg-sky-400 hover:bg-sky-300 text-slate-950 font-black text-xs inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Wifi className="w-3.5 h-3.5" />
                  <span>Connect via Phone Hotspot ({formatMbCompact(mobileDataMb)})</span>
                </button>
              )}
            </div>
          )}

          {tab === 'OVERVIEW' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="rounded-2xl bg-slate-900 border border-white/10 p-3.5 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-black text-emerald-300 flex items-center gap-1.5">
                    <Globe className="w-4 h-4" /> Home Wi-Fi Router
                  </span>
                  <span
                    className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded ${
                      homeWifiOnline ? 'bg-emerald-500/20 text-emerald-300' : 'bg-slate-800 text-slate-400'
                    }`}
                  >
                    {homeWifiOnline ? 'CONNECTED' : 'UNAVAILABLE'}
                  </span>
                </div>
                <div className="text-[11px] text-slate-300 space-y-1">
                  <div>
                    Plan:{' '}
                    <strong className="text-white">
                      {!homeBroadband.provider
                        ? 'None installed'
                        : homeBroadband.provider === 'MOONLINK'
                        ? 'Moonlink Satellite'
                        : 'Fiber2 Broadband'}
                    </strong>
                  </div>
                  <div>
                    Hardware Placed:{' '}
                    <strong className={isHomeBroadbandPlaced ? 'text-emerald-300' : 'text-amber-300'}>
                      {isHomeBroadbandPlaced ? 'Yes (In Room)' : 'Pending Placement'}
                    </strong>
                  </div>
                  <div>
                    Remaining Data: <strong className="text-white">{homeBroadband.remainingGb.toFixed(2)} GB</strong>
                  </div>
                  <div>
                    House Power: <strong className={powerOnline ? 'text-emerald-300' : 'text-rose-300'}>{powerOnline ? 'Online' : 'Blackout'}</strong>
                  </div>
                </div>
              </div>

              <div className="rounded-2xl bg-slate-900 border border-white/10 p-3.5 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-black text-sky-300 flex items-center gap-1.5">
                    <Smartphone className="w-4 h-4" /> Phone Hotspot Link
                  </span>
                  <span
                    className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded ${
                      hotspotOnline ? 'bg-sky-500/20 text-sky-300' : 'bg-slate-800 text-slate-400'
                    }`}
                  >
                    {hotspotOnline ? 'TETHERED' : 'DISCONNECTED'}
                  </span>
                </div>
                <div className="text-[11px] text-slate-300 space-y-1">
                  <div>
                    Carrier SIM: <strong className="text-white">{carrier.name} ({formatMbCompact(mobileDataMb)})</strong>
                  </div>
                  <div>
                    Phone Location:{' '}
                    <strong className={phoneLeftAtHome ? 'text-amber-300' : 'text-emerald-300'}>
                      {phoneLeftAtHome ? 'Charging on Table at Home' : 'In Pocket'}
                    </strong>
                  </div>
                  <div>
                    Hotspot Status:{' '}
                    <strong className="text-white">
                      {phoneHotspotEnabled && hotspotConnectedTablet ? 'Paired & Active' : 'Standby'}
                    </strong>
                  </div>
                </div>
                {!hotspotOnline && (!phoneLeftAtHome || atHome) && phoneBatteryPercent > 0 && (
                  <button
                    type="button"
                    onClick={handleTapConnectHotspot}
                    className="w-full py-2 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-black text-xs cursor-pointer"
                  >
                    Connect Tablet to Phone Hotspot
                  </button>
                )}
              </div>
            </div>
          )}

          {tab === 'MARKETS' && (
            <div className="space-y-3">
              {/* NT5 Terminal Header */}
              <div className="rounded-2xl bg-slate-900 border border-emerald-500/35 p-3.5 space-y-2.5">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div>
                    <div className="text-xs font-black text-emerald-300 flex items-center gap-1.5">
                      <TrendingUp className="w-4 h-4" /> NT5 Trading Terminal (EyePed Pro)
                    </div>
                    <div className="text-[11px] text-slate-400">
                      Bank: <strong className="text-white">₦{Math.round(bankBalanceNaira).toLocaleString()}</strong> · Portfolio:{' '}
                      <strong className="text-emerald-300">₦{Math.round(portfolioValueNaira).toLocaleString()}</strong>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {hasInternet ? (
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-300">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Live Feed
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold text-rose-300">
                        <AlertTriangle className="w-3.5 h-3.5" /> Offline
                      </span>
                    )}
                    {onRefreshNaijaVestMarket && (
                      <button
                        type="button"
                        disabled={!hasInternet}
                        onClick={() => {
                          onRefreshNaijaVestMarket();
                          setStatusMsg('NT5 Terminal market quotes refreshed.');
                        }}
                        className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-[10px] font-bold text-sky-300 flex items-center gap-1 cursor-pointer"
                      >
                        <RefreshCw className="w-3 h-3" /> Refresh
                      </button>
                    )}
                  </div>
                </div>

                {efccFrozenNaira > 0 && (
                  <div className="px-3 py-2 rounded-xl bg-rose-950/70 border border-rose-500/45 text-[11px] text-rose-200 font-bold">
                    ⚠️ LFCC Freeze Active: ₦{efccFrozenNaira.toLocaleString()} held pending audit.
                  </div>
                )}

                {/* NT5 Forex, Metals & Currencies Account Bar */}
                <div className="rounded-xl bg-slate-950 border border-emerald-500/30 p-2.5 space-y-2">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <div className="text-[11px] font-mono">
                      NT5 USD Equity: <strong className="text-emerald-300">${nt5UsdBalance.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</strong>
                      <span className="text-slate-400 ml-2">(100% Legal · Zero EFCC Heat)</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        disabled={!hasInternet || bankBalanceNaira < 3_200_000}
                        onClick={() => {
                          setNt5UsdBalance((b) => b + 2000);
                          setStatusMsg('✅ Deposited $2,000 to NT5 Terminal (₦3.2M equiv).');
                        }}
                        className="px-2 py-1 rounded-lg bg-emerald-500 hover:bg-emerald-400 disabled:bg-slate-800 disabled:text-slate-500 text-slate-950 text-[10px] font-black cursor-pointer"
                      >
                        Deposit $2,000 Min
                      </button>
                      <button
                        type="button"
                        disabled={!hasInternet || nt5UsdBalance < 500}
                        onClick={() => {
                          setNt5UsdBalance((b) => Math.max(0, b - 500));
                          setStatusMsg('💸 Withdrew $500 clean trading profit from NT5!');
                        }}
                        className="px-2 py-1 rounded-lg bg-sky-500 hover:bg-sky-400 disabled:bg-slate-800 disabled:text-slate-500 text-slate-950 text-[10px] font-black cursor-pointer"
                      >
                        Withdraw $500 Min
                      </button>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 flex-wrap">
                    {(['FOREX', 'METALS', 'CURRENCIES'] as const).map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => {
                          setNt5Cat(cat);
                          const first = NT5_PAIRS.find((p) => p.category === cat);
                          if (first) setNt5SelectedSymbol(first.symbol);
                        }}
                        className={`px-2 py-1 rounded-lg text-[10px] font-black cursor-pointer ${
                          nt5Cat === cat ? 'bg-amber-400 text-slate-950' : 'bg-slate-800 text-slate-300'
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                    <div className="ml-auto flex items-center gap-1">
                      <span className="text-[10px] text-slate-400">Lot:</span>
                      {[0.01, 0.1, 0.5, 1.0, 5.0].map((lot) => (
                        <button
                          key={lot}
                          type="button"
                          onClick={() => setNt5LotSize(lot)}
                          className={`px-1.5 py-0.5 rounded text-[10px] font-mono font-bold cursor-pointer ${
                            nt5LotSize === lot ? 'bg-emerald-400 text-slate-950' : 'bg-slate-800 text-slate-300'
                          }`}
                        >
                          {lot}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                    {NT5_PAIRS.filter((p) => p.category === nt5Cat).map((pair) => {
                      const live = nt5Prices[pair.symbol] ?? pair.basePrice;
                      const diff = live - pair.basePrice;
                      const selected = nt5SelectedSymbol === pair.symbol;
                      return (
                        <button
                          key={pair.symbol}
                          type="button"
                          onClick={() => setNt5SelectedSymbol(pair.symbol)}
                          className={`p-2 rounded-xl border text-left cursor-pointer ${
                            selected ? 'bg-slate-800 border-emerald-400' : 'bg-slate-900 border-white/10'
                          }`}
                        >
                          <div className="text-[11px] font-black text-white">{pair.symbol}</div>
                          <div className="text-[11px] font-mono font-bold text-emerald-300">{live.toFixed(pair.decimals)}</div>
                          <div className={`text-[9.5px] font-mono ${diff >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                            {diff >= 0 ? '+' : ''}{diff.toFixed(pair.decimals)}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={!hasInternet || nt5UsdBalance < 100}
                      onClick={() => {
                        const pair = NT5_PAIRS.find((p) => p.symbol === nt5SelectedSymbol) || NT5_PAIRS[0];
                        const price = nt5Prices[pair.symbol] ?? pair.basePrice;
                        setNt5Orders((prev) => [
                          { id: `ord-${Date.now()}`, symbol: pair.symbol, side: 'BUY', lotSize: nt5LotSize, entryPrice: price, pipValueUsd: pair.pipValueUsd, decimals: pair.decimals },
                          ...prev,
                        ]);
                        setStatusMsg(`📈 Opened BUY ${nt5LotSize} lot ${pair.symbol} @ ${price.toFixed(pair.decimals)}`);
                      }}
                      className="flex-1 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 disabled:bg-slate-800 text-slate-950 font-black text-xs cursor-pointer"
                    >
                      BUY (LONG) {nt5SelectedSymbol}
                    </button>
                    <button
                      type="button"
                      disabled={!hasInternet || nt5UsdBalance < 100}
                      onClick={() => {
                        const pair = NT5_PAIRS.find((p) => p.symbol === nt5SelectedSymbol) || NT5_PAIRS[0];
                        const price = nt5Prices[pair.symbol] ?? pair.basePrice;
                        setNt5Orders((prev) => [
                          { id: `ord-${Date.now()}`, symbol: pair.symbol, side: 'SELL', lotSize: nt5LotSize, entryPrice: price, pipValueUsd: pair.pipValueUsd, decimals: pair.decimals },
                          ...prev,
                        ]);
                        setStatusMsg(`📉 Opened SELL ${nt5LotSize} lot ${pair.symbol} @ ${price.toFixed(pair.decimals)}`);
                      }}
                      className="flex-1 py-1.5 rounded-lg bg-rose-500 hover:bg-rose-400 disabled:bg-slate-800 text-white font-black text-xs cursor-pointer"
                    >
                      SELL (SHORT) {nt5SelectedSymbol}
                    </button>
                  </div>
                  {nt5Orders.length > 0 && (
                    <div className="space-y-1 max-h-28 overflow-y-auto pt-1 border-t border-white/10">
                      {nt5Orders.map((ord) => {
                        const cur = nt5Prices[ord.symbol] ?? ord.entryPrice;
                        const move = ord.side === 'BUY' ? cur - ord.entryPrice : ord.entryPrice - cur;
                        const pnl = Number((move * ord.lotSize * ord.pipValueUsd * 25).toFixed(2));
                        return (
                          <div key={ord.id} className="flex items-center justify-between text-[10px] font-mono bg-slate-900 rounded-lg px-2 py-1">
                            <span className={ord.side === 'BUY' ? 'text-emerald-300 font-bold' : 'text-rose-300 font-bold'}>
                              {ord.side} {ord.lotSize} {ord.symbol} @ {ord.entryPrice.toFixed(ord.decimals)}
                            </span>
                            <div className="flex items-center gap-2">
                              <span className={pnl >= 0 ? 'text-emerald-400 font-bold' : 'text-rose-400 font-bold'}>
                                {pnl >= 0 ? `+${pnl.toFixed(2)}` : `-${Math.abs(pnl).toFixed(2)}`}
                              </span>
                              <button
                                type="button"
                                onClick={() => {
                                  setNt5UsdBalance((b) => Math.max(0, Number((b + pnl).toFixed(2))));
                                  setNt5Orders((prev) => prev.filter((o) => o.id !== ord.id));
                                  setStatusMsg(`Closed ${ord.symbol} (${pnl >= 0 ? `+${pnl.toFixed(2)}` : `-${Math.abs(pnl).toFixed(2)}`})`);
                                }}
                                className="px-1.5 py-0.5 rounded bg-slate-700 hover:bg-slate-600 text-white font-bold cursor-pointer"
                              >
                                Close
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between gap-2 flex-wrap pt-1">
                  <div className="flex items-center gap-1">
                    {(
                      [
                        { id: 'ALL', label: 'All NT5' },
                        { id: 'STOCK', label: 'NGX Stocks' },
                        { id: 'CRYPTO', label: 'Crypto' },
                      ] as const
                    ).map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => setNt5Filter(f.id)}
                        className={`px-2.5 py-1 rounded-lg text-[10.5px] font-bold cursor-pointer ${
                          nt5Filter === f.id
                            ? 'bg-emerald-400 text-slate-950'
                            : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                        }`}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-[10px] text-slate-400">Custom Buy ₦</span>
                    <input
                      type="number"
                      min={1000}
                      step={5000}
                      value={nt5CustomNaira}
                      onChange={(e) => setNt5CustomNaira(e.target.value)}
                      className="w-24 px-2 py-1 rounded-lg bg-slate-950 border border-white/15 text-[11px] font-mono text-white"
                    />
                  </div>
                </div>
              </div>

              {/* NT5 Live Assets Grid */}
              <div className="space-y-2">
                {visibleAssets.map((asset) => {
                  const price = portfolio.marketPricesNaira[asset.id] || asset.basePriceNaira;
                  const prev = portfolio.prevMarketPricesNaira[asset.id] || price;
                  const pctChange = prev > 0 ? ((price - prev) / prev) * 100 : 0;
                  const heldQty =
                    asset.kind === 'STOCK'
                      ? portfolio.stockHoldings[asset.id as StockSymbol] || 0
                      : portfolio.cryptoHoldings[asset.id as CryptoSymbol] || 0;
                  const avgCost =
                    asset.kind === 'STOCK'
                      ? portfolio.stockAvgCostNaira[asset.id as StockSymbol] || price
                      : portfolio.cryptoAvgCostNaira[asset.id as CryptoSymbol] || price;
                  const posVal = heldQty * price;
                  const pnlPct = heldQty > 0 && avgCost > 0 ? ((price - avgCost) / avgCost) * 100 : 0;
                  const activeTip = insiderStockTips.find((t) => t.assetId === asset.id);

                  return (
                    <div
                      key={asset.id}
                      className="rounded-2xl bg-slate-900 border border-white/10 p-3 space-y-2"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="text-base">{asset.icon}</span>
                            <span className="text-xs font-black text-white">{asset.ticker}</span>
                            <span className="text-[11px] text-slate-300 truncate">{asset.name}</span>
                            <span className="px-1.5 py-0.5 rounded bg-slate-800 text-[9px] font-mono text-slate-300">
                              {asset.kind}
                            </span>
                            {activeTip && (
                              <span className="px-1.5 py-0.5 rounded bg-amber-400/20 text-amber-300 text-[9px] font-bold">
                                Insider: {activeTip.predictedDirection === 'UP' ? '📈' : '📉'} {activeTip.summary}
                              </span>
                            )}
                          </div>
                          {heldQty > 0 && (
                            <div className="text-[10.5px] text-slate-300 font-mono mt-0.5">
                              Held: <strong className="text-white">{heldQty}</strong> (₦{Math.round(posVal).toLocaleString()} ·{' '}
                              <span className={pnlPct >= 0 ? 'text-emerald-300' : 'text-rose-300'}>
                                {pnlPct >= 0 ? '+' : ''}
                                {pnlPct.toFixed(1)}% P/L
                              </span>
                              )
                            </div>
                          )}
                        </div>
                        <div className="text-right shrink-0">
                          <div className="text-xs font-mono font-black text-white">
                            ₦{Math.round(price).toLocaleString()}
                          </div>
                          <div
                            className={`text-[10px] font-mono font-bold ${
                              pctChange >= 0 ? 'text-emerald-400' : 'text-rose-400'
                            }`}
                          >
                            {pctChange >= 0 ? '+' : ''}
                            {pctChange.toFixed(2)}%
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 flex-wrap">
                        {[5000, 25000, 100000, 500000].map((amt) => (
                          <button
                            key={amt}
                            type="button"
                            disabled={!hasInternet || !onTradeNaijaVestAsset || bankBalanceNaira < amt}
                            onClick={() => {
                              const ok = onTradeNaijaVestAsset?.(asset.id, 'BUY', amt);
                              setStatusMsg(
                                ok
                                  ? `NT5 Order Filled: Bought ₦${amt.toLocaleString()} of ${asset.ticker}.`
                                  : `Could not buy ${asset.ticker} (check Bank balance or data).`
                              );
                            }}
                            className="px-2 py-1 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/35 disabled:opacity-35 border border-emerald-400/40 text-emerald-200 text-[10px] font-mono font-bold cursor-pointer"
                          >
                            Buy ₦{amt >= 1000 ? `${amt / 1000}k` : amt}
                          </button>
                        ))}
                        <button
                          type="button"
                          disabled={!hasInternet || !onTradeNaijaVestAsset || bankBalanceNaira < parsedCustomBuy}
                          onClick={() => {
                            const ok = onTradeNaijaVestAsset?.(asset.id, 'BUY', parsedCustomBuy);
                            setStatusMsg(
                              ok
                                ? `NT5 Order Filled: Bought ₦${parsedCustomBuy.toLocaleString()} of ${asset.ticker}.`
                                : `Could not buy ${asset.ticker} (check Bank balance or data).`
                            );
                          }}
                          className="px-2 py-1 rounded-lg bg-sky-500/20 hover:bg-sky-500/35 disabled:opacity-35 border border-sky-400/40 text-sky-200 text-[10px] font-mono font-bold cursor-pointer"
                        >
                          Buy ₦{parsedCustomBuy.toLocaleString()}
                        </button>
                        {heldQty > 0 && (
                          <>
                            <button
                              type="button"
                              disabled={!hasInternet || !onTradeNaijaVestAsset}
                              onClick={() => {
                                const ok = onTradeNaijaVestAsset?.(asset.id, 'SELL', 0.5);
                                if (ok) setStatusMsg(`NT5 Sell: Sold 50% of ${asset.ticker}.`);
                              }}
                              className="px-2 py-1 rounded-lg bg-amber-500/20 hover:bg-amber-500/35 disabled:opacity-35 border border-amber-400/40 text-amber-200 text-[10px] font-mono font-bold cursor-pointer"
                            >
                              Sell 50%
                            </button>
                            <button
                              type="button"
                              disabled={!hasInternet || !onTradeNaijaVestAsset}
                              onClick={() => {
                                const ok = onTradeNaijaVestAsset?.(asset.id, 'SELL', 1);
                                if (ok) setStatusMsg(`NT5 Sell: Closed entire ${asset.ticker} position.`);
                              }}
                              className="px-2 py-1 rounded-lg bg-rose-500/20 hover:bg-rose-500/35 disabled:opacity-35 border border-rose-400/40 text-rose-200 text-[10px] font-mono font-bold cursor-pointer"
                            >
                              Sell All
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              <button
                type="button"
                disabled={!hasInternet || (!atHome && phoneLeftAtHome)}
                onClick={onOpenNaijaVest}
                className="w-full py-2 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-slate-200 font-bold text-[11px] cursor-pointer"
              >
                Open Full Phone 9jaVest App
              </button>
            </div>
          )}

          {tab === 'TUNDA' && (
            <div className="rounded-2xl bg-slate-900 border border-white/10 p-4 space-y-3">
              <div className="text-xs font-black text-sky-300 flex items-center gap-1.5">
                <Newspaper className="w-4 h-4" /> Tunda Street Pulse
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                Catch breaking Third Mainland Bridge traffic alerts, LASTMA raids, fuel scarcity prices, and district trending posts on a wider screen.
              </p>
              <button
                type="button"
                disabled={!hasInternet || (!atHome && phoneLeftAtHome)}
                onClick={onOpenTundaFeed}
                className="px-4 py-2.5 rounded-xl bg-sky-400 hover:bg-sky-300 disabled:bg-slate-800 disabled:text-slate-500 text-slate-950 font-black text-xs cursor-pointer"
              >
                {!atHome && phoneLeftAtHome
                  ? 'Phone Charging at Home — Pick Up to Open Tunda'
                  : 'Open Tunda Live Feed'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
