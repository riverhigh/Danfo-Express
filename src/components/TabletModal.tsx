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
} from 'lucide-react';
import {
  DATA_BURN_RATES_MB,
  HomeBroadbandState,
  MOBILE_CARRIERS,
  MobileCarrierId,
} from '../game/digitalEcosystem';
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
}

type TabletTab = 'OVERVIEW' | 'MARKETS' | 'TUNDA';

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
}) => {
  const [tab, setTab] = useState<TabletTab>('OVERVIEW');
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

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

  const handleTapConnectHotspot = () => {
    const ok = onConnectHotspot();
    if (ok) {
      setStatusMsg('Connected EyePed Pro Tablet to your Phone Personal Hotspot.');
    } else if (!atHome && phoneLeftAtHome) {
      setStatusMsg('Your phone is sitting on the table at home — cannot start Hotspot outside.');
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
                  Phone {phoneLeftAtHome ? 'At Home' : `${phoneBatteryPercent}%`}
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
              { id: 'MARKETS', label: 'Markets Desk', icon: <TrendingUp className="w-3.5 h-3.5" /> },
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
                      You left your phone on the table at home, so you cannot switch on Personal Hotspot while outside. Drive home to pick up your phone.
                    </p>
                  ) : phoneBatteryPercent <= 0 ? (
                    <p className="text-rose-100/85">
                      Your phone battery is at 0%. Drop your phone on a table at home with active power to charge it and restore Hotspot tethering.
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
                      {phoneLeftAtHome ? 'Left on Table at Home' : 'In Pocket'}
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
            <div className="rounded-2xl bg-slate-900 border border-white/10 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <div className="text-xs font-black text-amber-300 flex items-center gap-1.5">
                  <TrendingUp className="w-4 h-4" /> Lagos Markets &amp; NaijaVest Desk
                </div>
                {hasInternet ? (
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-300">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Live Feed
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold text-rose-300">
                    <AlertTriangle className="w-3.5 h-3.5" /> Offline
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                Track Dangote, MTN Nigeria, BTC, and USDT live from your EyePed Pro screen while riding or resting at home.
              </p>
              <button
                type="button"
                disabled={!hasInternet || (!atHome && phoneLeftAtHome)}
                onClick={onOpenNaijaVest}
                className="px-4 py-2.5 rounded-xl bg-emerald-400 hover:bg-emerald-300 disabled:bg-slate-800 disabled:text-slate-500 text-slate-950 font-black text-xs cursor-pointer"
              >
                {!atHome && phoneLeftAtHome
                  ? 'Phone Left at Home — Pick Up to Trade'
                  : 'Launch NaijaVest Trading Terminal'}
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
                  ? 'Phone Left at Home — Pick Up to Open Tunda'
                  : 'Open Tunda Live Feed'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
