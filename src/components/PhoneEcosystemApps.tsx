import React, { useEffect, useMemo, useState } from 'react';
import {
  Wifi,
  Signal,
  Download,
  CheckCircle2,
  PhoneCall,
  MessageSquare,
  Send,
  Trash2,
  SatelliteDish,
  Router,
  AlertTriangle,
  ShieldAlert,
  Lock,
  Unlock,
  Coins,
  Users,
  Gift,
  Zap,
} from 'lucide-react';
import {
  APP_MARKET_CATALOG,
  AppMarketItem,
  DATA_BURN_RATES_MB,
  DATA_BUNDLES,
  DirectPhoneChatMessage,
  DownloadableAppId,
  format7DigitPhone,
  getCarrierBundlePrice,
  getCarrierSignalAtPlace,
  HOME_BROADBAND_PLANS,
  HomeBroadbandProvider,
  HomeBroadbandState,
  isStarterPromoCarrier,
  MOBILE_CARRIER_ORDER,
  MOBILE_CARRIERS,
  MobileCarrierId,
  normalizePhoneDigits,
  NPC_PHONEBOOK,
  QCASH_MONTHLY_LOAN_LIMIT,
  QCASH_TIERS,
  QcashState,
  STARTER_PROMO_BONUS_MB,
} from '../game/digitalEcosystem';
import type { MultiplayerPlayerState, PhoneLookupAck } from '../types/multiplayer';
import { useMultiplayerStore } from '../game/multiplayer/socketClient';
import {
  WIRE_COLE_FEE_RATE,
  WIRE_COLE_MILESTONE_USD,
  WIRE_COLE_MIN_CASHOUT_USD,
  WIRE_COLE_MONTHLY_DEAL_LIMIT,
  btcToUsd,
  getLiveUsdNgnRate,
  getRamazonMonthKey,
} from '../game/naijaVestAndUnderground';
import type { WireColePayoutTicket } from '../types/game';
import { WireColePayoutTrackerCard } from './RamazonAndPayoutViews';

export function formatMbCompact(mb: number): string {
  const safe = Math.max(0, mb);
  if (safe >= 1024) {
    return `${(safe / 1024).toFixed(safe >= 5120 ? 1 : 2)} GB`;
  }
  if (safe > 0 && safe < 100) {
    return `${safe.toFixed(1)} MB`;
  }
  return `${Math.round(safe)} MB`;
}

export interface NoDataPromptBannerProps {
  title?: string;
  description?: string;
  onTopUp?: () => void;
  topUpLabel?: string;
  compact?: boolean;
}

export const NoDataPromptBanner: React.FC<NoDataPromptBannerProps> = ({
  title = 'No Data — Top Up Bundle',
  description = '0 MB left on your active SIM and no active Fiber2 / Moonlink Wi-Fi. Top up NTM, 8mobile, Ytel, or Clo data to continue.',
  onTopUp,
  topUpLabel = 'Top Up Bundle / Wi-Fi',
  compact = false,
}) => (
  <div
    className={`rounded-2xl bg-rose-950/75 border border-rose-500/60 text-center text-white ${
      compact ? 'p-3 space-y-2' : 'p-4 space-y-2.5'
    }`}
  >
    <AlertTriangle className={`${compact ? 'w-6 h-6' : 'w-8 h-8'} text-rose-400 mx-auto`} />
    <div className="text-sm font-black text-rose-200">{title}</div>
    <p className="text-xs text-rose-100/90 leading-snug">{description}</p>
    {onTopUp && (
      <button
        type="button"
        onClick={onTopUp}
        className="px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-stone-950 text-xs font-black cursor-pointer inline-flex items-center gap-1.5 shadow"
      >
        <Wifi className="w-3.5 h-3.5" />
        <span>{topUpLabel}</span>
      </button>
    )}
  </div>
);

const BUILTIN_PHONE_APPS: { id: string; name: string; category: string }[] = [
  { id: 'DIALER', name: 'Phone / Dialer', category: 'Core Utility' },
  { id: 'MESSAGES', name: 'Messages', category: 'Core Utility' },
  { id: 'CONTACTS', name: 'Contacts', category: 'Core Utility' },
  { id: 'DATA_SETTINGS', name: 'Data & Wi-Fi', category: 'Network' },
  { id: 'HOTSPOT', name: 'Hotspot', category: 'Network' },
  { id: 'MAPS', name: 'Lagos Maps', category: 'Navigation' },
  { id: 'TUNDAHEADBUTT', name: 'Tunda Feed', category: 'Social' },
  { id: 'HOUSING', name: 'Housing', category: 'Property' },
  { id: 'JOBS', name: 'Jobs', category: 'Career' },
  { id: 'GUIDE', name: 'Survival Guide', category: 'Guide' },
  { id: 'AGS', name: 'AGS Hub', category: 'Gov' },
  { id: 'RANKINGS', name: 'Rankings', category: 'Leaderboard' },
  { id: 'CAR_IMPORT', name: 'Car Import', category: 'Auto Trade' },
  { id: 'SHORT_LET', name: 'Short-Let', category: 'Stays' },
  { id: 'RARE_BNB', name: 'RareBnB', category: 'Hosting' },
  { id: 'FLEET_HIRE', name: 'Fleet Hire', category: 'Rentals' },
  { id: 'VEHICLE_CARE', name: 'AutoCare', category: 'Garage' },
  { id: 'RAMAZON', name: 'Ramazon', category: 'Logistics' },
  { id: 'JOPPERMANN', name: 'Joppermann', category: 'Hiring' },
  { id: 'PUMP', name: 'Pump', category: 'Fuel & Gas' },
];

export interface AppMarketViewProps {
  downloadedApps: DownloadableAppId[];
  uninstalledHomeApps?: string[];
  mobileDataMb: number;
  mobileCarrierId: MobileCarrierId;
  homeWifiActive: boolean;
  homeBroadband: HomeBroadbandState;
  onDownloadApp: (app: AppMarketItem) => { ok: boolean; error?: string };
  onUninstallApp?: (appId: DownloadableAppId) => { ok: boolean; msg: string };
  onUninstallHomeApp?: (homeAppId: string) => { ok: boolean; msg: string };
  onReinstallHomeApp?: (homeAppId: string) => { ok: boolean; msg: string };
  onOpenInstalledApp: (appId: DownloadableAppId) => void;
  onGoToDataSettings: () => void;
}

export const AppMarketView: React.FC<AppMarketViewProps> = ({
  downloadedApps,
  uninstalledHomeApps = [],
  mobileDataMb,
  mobileCarrierId,
  homeWifiActive,
  homeBroadband,
  onDownloadApp,
  onUninstallApp,
  onUninstallHomeApp,
  onReinstallHomeApp,
  onOpenInstalledApp,
  onGoToDataSettings,
}) => {
  const [feedback, setFeedback] = useState<{ text: string; tone: 'ok' | 'err' } | null>(null);
  const installedSet = useMemo(() => new Set(downloadedApps), [downloadedApps]);
  const uninstalledSet = useMemo(() => new Set(uninstalledHomeApps), [uninstalledHomeApps]);

  return (
    <div className="space-y-3 text-white pb-6">
      <div className="rounded-2xl bg-gradient-to-br from-indigo-900 via-slate-900 to-slate-950 border border-indigo-400/30 p-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <div className="text-[11px] font-black uppercase tracking-widest text-indigo-300">Lagos App Market</div>
            <div className="text-sm font-black text-white">Install &amp; Uninstall Phone Apps</div>
          </div>
          <button
            onClick={onGoToDataSettings}
            className={`px-2.5 py-1.5 rounded-xl text-[10px] font-black border flex items-center gap-1.5 cursor-pointer ${
              homeWifiActive
                ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-300'
                : mobileDataMb > 0
                  ? 'bg-sky-500/20 border-sky-400/40 text-sky-200'
                  : 'bg-rose-500/25 border-rose-400/60 text-rose-200 animate-pulse'
            }`}
          >
            {homeWifiActive ? <Wifi className="w-3.5 h-3.5" /> : <Signal className="w-3.5 h-3.5" />}
            {homeWifiActive
              ? `${homeBroadband.provider === 'MOONLINK' ? 'Moonlink' : 'Fiber2'} Wi-Fi`
              : `${mobileCarrierId} · ${formatMbCompact(mobileDataMb)}`}
          </button>
        </div>
        <p className="text-[11px] text-slate-300 mt-1.5">
          {homeWifiActive
            ? 'Home Wi-Fi active — app downloads use your monthly broadband instead of mobile prepaid MB.'
            : 'App downloads burn Mobile Data (MB). Uninstall any app to tidy your Home Screen or reinstall later.'}
        </p>
      </div>

      {feedback && (
        <div
          className={`rounded-xl px-3 py-2 text-xs font-bold border ${
            feedback.tone === 'ok'
              ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-200'
              : 'bg-rose-500/20 border-rose-400/50 text-rose-200'
          }`}
        >
          {feedback.text}
        </div>
      )}

      <div className="space-y-2">
        {APP_MARKET_CATALOG.map((app) => {
          const isInstalled =
            app.id === 'ytube'
              ? installedSet.has('ytube') || !uninstalledSet.has('YTUBE')
              : installedSet.has(app.id);
          const canAffordData = homeWifiActive || mobileDataMb >= app.sizeMb;
          return (
            <div
              key={app.id}
              className="rounded-2xl bg-slate-900/90 border border-white/10 p-3 flex items-start justify-between gap-2.5"
            >
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span
                    className={`inline-flex items-center px-2 py-0.5 rounded-lg bg-gradient-to-r ${app.accent} text-[10px] font-black uppercase tracking-wider text-white`}
                  >
                    {app.badge}
                  </span>
                  <span className="text-sm font-black text-white">{app.name}</span>
                  <span className="text-[10px] font-bold text-slate-400">{app.sizeMb} MB</span>
                </div>
                <p className="text-[11px] text-slate-300 mt-1 leading-snug">{app.description}</p>
              </div>
              {isInstalled ? (
                <div className="shrink-0 flex flex-col gap-1.5">
                  <button
                    onClick={() => onOpenInstalledApp(app.id)}
                    className="px-3 py-1.5 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/50 text-emerald-200 text-xs font-black flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" /> Open
                  </button>
                  {onUninstallApp && (
                    <button
                      onClick={() => {
                        const res = onUninstallApp(app.id);
                        setFeedback({ text: res.msg, tone: res.ok ? 'ok' : 'err' });
                      }}
                      className="px-3 py-1.5 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 border border-rose-400/50 text-rose-200 text-[11px] font-black flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <Trash2 className="w-3 h-3" /> Uninstall
                    </button>
                  )}
                </div>
              ) : (
                <button
                  onClick={() => {
                    const res = onDownloadApp(app);
                    if (res.ok) {
                      setFeedback({ text: `${app.name} installed (${app.sizeMb} MB)!`, tone: 'ok' });
                    } else {
                      setFeedback({ text: res.error || 'Not enough mobile data.', tone: 'err' });
                    }
                  }}
                  className={`shrink-0 px-3 py-2 rounded-xl text-xs font-black flex items-center gap-1 cursor-pointer ${
                    canAffordData
                      ? 'bg-sky-600 hover:bg-sky-500 text-white'
                      : 'bg-rose-900/70 hover:bg-rose-800 border border-rose-400/50 text-rose-200'
                  }`}
                >
                  <Download className="w-3.5 h-3.5" />
                  {canAffordData ? `Get · ${app.sizeMb}MB` : 'Need MB'}
                </button>
              )}
            </div>
          );
        })}
      </div>

      {/* Built-in Phone Apps (all uninstallable & reinstallable except App Market) */}
      {(onUninstallHomeApp || onReinstallHomeApp) && (
        <div className="pt-2 space-y-2 border-t border-white/10">
          <div className="text-[11px] font-black uppercase tracking-widest text-slate-400">
            Built-in Phone Apps
          </div>
          <div className="grid grid-cols-1 gap-2">
            {BUILTIN_PHONE_APPS.map((b) => {
              const isUninstalled = uninstalledSet.has(b.id);
              return (
                <div
                  key={b.id}
                  className="rounded-xl bg-slate-900/75 border border-white/10 px-3 py-2 flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-black text-white truncate">{b.name}</div>
                    <div className="text-[10px] text-slate-400">{b.category}</div>
                  </div>
                  {isUninstalled ? (
                    <button
                      onClick={() => {
                        if (!onReinstallHomeApp) return;
                        const res = onReinstallHomeApp(b.id);
                        setFeedback({ text: res.msg, tone: res.ok ? 'ok' : 'err' });
                      }}
                      className="shrink-0 px-2.5 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-[11px] font-black flex items-center gap-1 cursor-pointer"
                    >
                      <Download className="w-3 h-3" /> Reinstall (0 MB)
                    </button>
                  ) : (
                    <button
                      onClick={() => {
                        if (!onUninstallHomeApp) return;
                        const res = onUninstallHomeApp(b.id);
                        setFeedback({ text: res.msg, tone: res.ok ? 'ok' : 'err' });
                      }}
                      className="shrink-0 px-2.5 py-1.5 rounded-lg bg-rose-500/20 hover:bg-rose-500/35 border border-rose-400/45 text-rose-200 text-[11px] font-black flex items-center gap-1 cursor-pointer"
                    >
                      <Trash2 className="w-3 h-3" /> Uninstall
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export interface DialerKeypadViewProps {
  myPhoneNumber: string;
  playerName: string;
  walletNaira: number;
  bankBalanceNaira: number;
  mobileDataMb: number;
  homeWifiActive: boolean;
  roomPlayers: MultiplayerPlayerState[];
  directChats: DirectPhoneChatMessage[];
  onRecordDirectChat: (msg: DirectPhoneChatMessage) => void;
  onSendNairaToOnlinePlayer: (
    targetPhone: string,
    targetName: string,
    amountNaira: number
  ) => Promise<{ ok: boolean; error?: string }>;
  onOpenLagosSpaces: () => void;
  laptopBtcBalance?: number;
  dirtyFundsNaira?: number;
  wireColeTotalUsdTraded?: number;
  muilox10kInviteUnlocked?: boolean;
  usdtNairaPrice?: number;
  onWireColeCashout?: (
    usdAmount: number,
    targetAccount: 'BANK' | 'WALLET'
  ) => { ok: boolean; nairaNet: number; feeUsd: number; milestoneTriggered?: boolean; msg: string };
  wireColePayoutTickets?: WireColePayoutTicket[];
  wireColeMonthlyDealsUsed?: number;
  dayNumber?: number;
  onBurnDataMb?: (mb: number, opts?: { silentZero?: boolean }) => { ok: boolean; error?: string };
  onGoToDataSettings?: () => void;
}

export const DialerKeypadView: React.FC<DialerKeypadViewProps> = ({
  myPhoneNumber,
  playerName,
  walletNaira,
  bankBalanceNaira,
  mobileDataMb,
  homeWifiActive,
  roomPlayers,
  directChats,
  onRecordDirectChat,
  onSendNairaToOnlinePlayer,
  onOpenLagosSpaces,
  laptopBtcBalance = 0,
  dirtyFundsNaira = 0,
  wireColeTotalUsdTraded = 0,
  muilox10kInviteUnlocked = false,
  usdtNairaPrice,
  onWireColeCashout,
  wireColePayoutTickets = [],
  wireColeMonthlyDealsUsed = 0,
  dayNumber = 1,
  onBurnDataMb,
  onGoToDataSettings,
}) => {
  const [dialInput, setDialInput] = useState('');
  const [activeTab, setActiveTab] = useState<'KEYPAD' | 'DIRECTORY' | 'CHAT'>('KEYPAD');
  const [callStatus, setCallStatus] = useState<string | null>(null);
  const [lookupResult, setLookupResult] = useState<PhoneLookupAck | null>(null);
  const [lookupBusy, setLookupBusy] = useState(false);
  const [smsText, setSmsText] = useState('');
  const [tipAmount, setTipAmount] = useState(1000);
  const [chatPeerPhone, setChatPeerPhone] = useState<string | null>(null);
  const [chatPeerName, setChatPeerName] = useState<string>('Lagos Contact');
  const [wireUsdInput, setWireUsdInput] = useState<string>('500');
  const [wireTarget, setWireTarget] = useState<'BANK' | 'WALLET'>('BANK');
  const [wireFeedback, setWireFeedback] = useState<{ text: string; ok: boolean } | null>(null);

  const lookupPlayerByPhone = useMultiplayerStore((s) => s.lookupPlayerByPhone);
  const sendDirectPhoneSms = useMultiplayerStore((s) => s.sendDirectPhoneSms);
  const sendPhoneCoopInvite = useMultiplayerStore((s) => s.sendPhoneCoopInvite);
  const directSmsEvents = useMultiplayerStore((s) => s.directSmsEvents);

  const normalizedDigits = normalizePhoneDigits(dialInput);
  const formattedDial = normalizedDigits.length >= 4 ? `${normalizedDigits.slice(0, 3)}-${normalizedDigits.slice(3)}` : normalizedDigits;

  const npcMatch = useMemo(
    () => NPC_PHONEBOOK.find((n) => normalizePhoneDigits(n.phoneNumber) === normalizedDigits) || null,
    [normalizedDigits]
  );

  const combinedChats = useMemo(() => {
    const out: DirectPhoneChatMessage[] = [...directChats];
    const seen = new Set(out.map((m) => m.id));
    for (const ev of directSmsEvents) {
      if (seen.has(ev.id)) continue;
      seen.add(ev.id);
      out.push({
        id: ev.id,
        peerPhone: ev.fromPhone,
        peerName: ev.fromName,
        sender: 'THEM',
        text: ev.text,
        time: ev.time,
      });
    }
    return out;
  }, [directChats, directSmsEvents]);

  const activeThread = useMemo(() => {
    const targetDigits = normalizePhoneDigits(chatPeerPhone || formattedDial);
    if (!targetDigits) return [];
    return combinedChats.filter((m) => normalizePhoneDigits(m.peerPhone) === targetDigits);
  }, [combinedChats, chatPeerPhone, formattedDial]);

  const pressDigit = (d: string) => {
    if (d === '*' || d === '#') return;
    if (normalizedDigits.length >= 7) return;
    setDialInput((prev) => `${normalizePhoneDigits(prev)}${d}`);
    setCallStatus(null);
    setLookupResult(null);
  };

  const hasDataNow = homeWifiActive || mobileDataMb > 0;

  useEffect(() => {
    if (activeTab !== 'CHAT' || !hasDataNow || !onBurnDataMb) return;
    const iv = window.setInterval(() => {
      onBurnDataMb(DATA_BURN_RATES_MB.CHAT_AND_CALLS_PER_MIN * (3 / 60), { silentZero: true });
    }, 3000);
    return () => window.clearInterval(iv);
  }, [activeTab, hasDataNow, onBurnDataMb]);

  const handleCallOrLookup = async () => {
    if (normalizedDigits.length !== 7) {
      setCallStatus('Enter a full 7-digit Lagos number (e.g. 771-4092).');
      return;
    }
    if (normalizePhoneDigits(myPhoneNumber) === normalizedDigits) {
      setCallStatus(`That is your own SIM number (${myPhoneNumber})!`);
      return;
    }
    if (!hasDataNow) {
      setCallStatus('No Data — Top Up Bundle to place 7-digit calls or search directory.');
      return;
    }
    if (onBurnDataMb) {
      const burn = onBurnDataMb(DATA_BURN_RATES_MB.CHAT_AND_CALLS_PER_MIN);
      if (!burn.ok) {
        setCallStatus(burn.error || 'No Data — Top Up Bundle.');
        return;
      }
    }
    if (npcMatch) {
      setCallStatus(`📞 Connected to ${npcMatch.name} (${DATA_BURN_RATES_MB.CHAT_AND_CALLS_PER_MIN} MB/min): "${npcMatch.callReply}"`);
      setChatPeerPhone(npcMatch.phoneNumber);
      setChatPeerName(npcMatch.name);
      return;
    }
    setLookupBusy(true);
    setCallStatus('Dialing Lagos 7-digit directory...');
    const res = await lookupPlayerByPhone(formattedDial);
    setLookupBusy(false);
    setLookupResult(res);
    if (res.ok && res.found && res.player) {
      setChatPeerPhone(res.player.phoneNumber);
      setChatPeerName(res.player.name);
      setCallStatus(`🟢 Online Captain Found: ${res.player.name} (${res.player.serverName})`);
    } else {
      setCallStatus(res.error || 'Number not currently online in Lagos Spaces.');
    }
  };

  const handleSendSms = async () => {
    const clean = smsText.trim();
    const targetPhone = chatPeerPhone || formattedDial;
    if (!clean || normalizePhoneDigits(targetPhone).length !== 7) return;
    if (!hasDataNow) {
      setCallStatus('No Data — Top Up Bundle to send messages.');
      return;
    }
    if (onBurnDataMb) {
      const burn = onBurnDataMb(DATA_BURN_RATES_MB.CHAT_AND_CALLS_PER_MIN);
      if (!burn.ok) {
        setCallStatus(burn.error || 'No Data — Top Up Bundle.');
        return;
      }
    }
    const npc = NPC_PHONEBOOK.find((n) => normalizePhoneDigits(n.phoneNumber) === normalizePhoneDigits(targetPhone));
    const timeStr = new Date().toLocaleTimeString('en-NG', { hour: '2-digit', minute: '2-digit' });
    onRecordDirectChat({
      id: `me-${Date.now()}`,
      peerPhone: format7DigitPhone(targetPhone),
      peerName: npc ? npc.name : chatPeerName,
      sender: 'ME',
      text: clean,
      time: timeStr,
    });
    setSmsText('');
    if (npc) {
      onRecordDirectChat({
        id: `npc-${Date.now() + 1}`,
        peerPhone: npc.phoneNumber,
        peerName: npc.name,
        sender: 'THEM',
        text: npc.smsReply,
        time: timeStr,
      });
      return;
    }
    const res = await sendDirectPhoneSms(targetPhone, myPhoneNumber, playerName, clean);
    if (!res.ok) {
      setCallStatus(res.error || 'Failed to deliver SMS.');
    }
  };

  return (
    <div className="space-y-3 text-white pb-6">
      {!hasDataNow && (
        <NoDataPromptBanner
          compact
          description={`0 MB left — calls & chat (${DATA_BURN_RATES_MB.CHAT_AND_CALLS_PER_MIN} MB/min) are paused until you top up.`}
          onTopUp={onGoToDataSettings}
        />
      )}

      <div className="rounded-2xl bg-slate-900 border border-white/10 p-3 flex items-center justify-between gap-2">
        <div>
          <div className="text-[10px] font-black uppercase tracking-wider text-emerald-400">Your 7-Digit Lagos SIM</div>
          <div className="text-lg font-black tracking-widest text-white font-mono">{myPhoneNumber}</div>
        </div>
        <div className="flex gap-1">
          {(['KEYPAD', 'DIRECTORY', 'CHAT'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-2.5 py-1.5 rounded-xl text-[10px] font-black cursor-pointer ${
                activeTab === tab ? 'bg-amber-400 text-slate-950' : 'bg-white/10 text-slate-300'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {activeTab === 'KEYPAD' && (
        <div className="space-y-3">
          <div className="rounded-2xl bg-black/50 border border-white/10 px-4 py-3 flex items-center justify-between">
            <span className="text-2xl font-black font-mono tracking-[0.2em] text-amber-300">
              {formattedDial || '___-____'}
            </span>
            <button
              onClick={() => {
                setDialInput((prev) => normalizePhoneDigits(prev).slice(0, -1));
                setCallStatus(null);
              }}
              className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-slate-300 cursor-pointer"
              title="Backspace"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-3 gap-2">
            {['1', '2', '3', '4', '5', '6', '7', '8', '9', '*', '0', '#'].map((k) => (
              <button
                key={k}
                onClick={() => pressDigit(k)}
                className="py-3 rounded-2xl bg-slate-800/90 hover:bg-slate-700 border border-white/10 text-lg font-black text-white cursor-pointer active:scale-95 transition"
              >
                {k}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => {
                void handleCallOrLookup();
              }}
              disabled={lookupBusy}
              className="py-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
            >
              <PhoneCall className="w-4 h-4" />
              {lookupBusy ? 'Calling...' : 'Call / Lookup'}
            </button>
            <button
              onClick={() => {
                if (normalizedDigits.length === 7) {
                  setChatPeerPhone(formattedDial);
                  if (npcMatch) setChatPeerName(npcMatch.name);
                  setActiveTab('CHAT');
                }
              }}
              className="py-2.5 rounded-2xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <MessageSquare className="w-4 h-4" /> Text Line
            </button>
          </div>

          {callStatus && (
            <div className="rounded-xl bg-slate-900 border border-amber-400/30 p-2.5 text-xs text-amber-100 leading-snug">
              {callStatus}
            </div>
          )}

          {npcMatch?.id === 'npc-wire' && onWireColeCashout && (() => {
            const heldUsd = btcToUsd(laptopBtcBalance);
            const liveRate = getLiveUsdNgnRate(usdtNairaPrice);
            const reqUsd = Math.max(0, Math.round(Number(wireUsdInput) || 0));
            const feeUsd = Math.round(reqUsd * WIRE_COLE_FEE_RATE);
            const netUsd = Math.max(0, reqUsd - feeUsd);
            const netNaira = Math.round(netUsd * liveRate);
            const wireCapHit = wireColeMonthlyDealsUsed >= WIRE_COLE_MONTHLY_DEAL_LIMIT;
            const canSell = !wireCapHit && reqUsd >= WIRE_COLE_MIN_CASHOUT_USD && heldUsd + 0.5 >= reqUsd;
            return (
              <div className="rounded-2xl bg-purple-950/45 border border-purple-400/50 p-3 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <div className="text-xs font-black text-purple-200">₿ Wire Cole OTC Desk (10% Fee · Dirty Vault)</div>
                    <div className="text-[10px] font-mono text-slate-300">
                      PC BTC: ${heldUsd.toLocaleString()} · Dirty Vault: ₦{dirtyFundsNaira.toLocaleString()} · Traded: ${Math.round(wireColeTotalUsdTraded).toLocaleString()} / ${WIRE_COLE_MILESTONE_USD.toLocaleString()}
                    </div>
                    <div className="text-[9.5px] text-amber-300/90">
                      OTC proceeds land in Dirty Vault — wash via clean-capital MyBiz stock.
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    <span
                      className={`px-2 py-0.5 rounded border text-[9px] font-mono font-black ${
                        wireCapHit
                          ? 'bg-rose-500/25 border-rose-400/50 text-rose-200'
                          : 'bg-slate-800/90 border-white/15 text-purple-200'
                      }`}
                    >
                      Deals: {wireColeMonthlyDealsUsed}/{WIRE_COLE_MONTHLY_DEAL_LIMIT}/mo
                    </span>
                    {(muilox10kInviteUnlocked || wireColeTotalUsdTraded >= WIRE_COLE_MILESTONE_USD) && (
                      <span className="px-2 py-0.5 rounded bg-fuchsia-500/25 border border-fuchsia-400/50 text-[9px] font-mono font-black text-fuchsia-200">
                        MUILOX VIP
                      </span>
                    )}
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <input
                    type="number"
                    min={WIRE_COLE_MIN_CASHOUT_USD}
                    step={50}
                    value={wireUsdInput}
                    onChange={(e) => setWireUsdInput(e.target.value)}
                    className="w-24 rounded-lg bg-black/50 border border-white/15 px-2 py-1 text-xs font-mono font-bold text-white"
                  />
                  {[500, 1000].map((v) => (
                    <button
                      key={v}
                      type="button"
                      onClick={() => setWireUsdInput(String(v))}
                      className="px-2 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-[10px] font-mono text-amber-300 cursor-pointer"
                    >
                      ${v}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => setWireTarget((t) => (t === 'BANK' ? 'WALLET' : 'BANK'))}
                    className="ml-auto px-2 py-1 rounded-lg bg-slate-800 border border-white/10 text-[10px] font-mono text-sky-300 cursor-pointer"
                  >
                    To: {wireTarget}
                  </button>
                </div>
                <div className="text-[10px] font-mono text-emerald-300 flex justify-between">
                  <span>Min ${WIRE_COLE_MIN_CASHOUT_USD} · Net ${netUsd.toLocaleString()} @ ₦{liveRate.toLocaleString()}/$</span>
                  <span className="font-black">+₦{netNaira.toLocaleString()}</span>
                </div>
                {wireFeedback && (
                  <div className={`text-[10.5px] font-bold ${wireFeedback.ok ? 'text-emerald-300' : 'text-rose-300'}`}>
                    {wireFeedback.text}
                  </div>
                )}
                <button
                  type="button"
                  disabled={!canSell}
                  onClick={() => {
                    const res = onWireColeCashout(reqUsd, wireTarget);
                    setWireFeedback({ text: res.msg, ok: res.ok });
                  }}
                  className="w-full py-2 rounded-xl bg-purple-600 hover:bg-purple-500 disabled:bg-slate-800 disabled:text-slate-500 text-white text-xs font-black cursor-pointer"
                >
                  {wireCapHit
                    ? `MONTHLY LIMIT REACHED (${WIRE_COLE_MONTHLY_DEAL_LIMIT}/${WIRE_COLE_MONTHLY_DEAL_LIMIT})`
                    : reqUsd < WIRE_COLE_MIN_CASHOUT_USD
                    ? `MIN TRADE $${WIRE_COLE_MIN_CASHOUT_USD}`
                    : `CASHOUT $${reqUsd.toLocaleString()} BTC (+₦${netNaira.toLocaleString()})`}
                </button>
                <WireColePayoutTrackerCard
                  tickets={wireColePayoutTickets}
                  dayNumber={dayNumber}
                  compact
                />
              </div>
            );
          })()}

          {lookupResult?.found && lookupResult.player && (
            <div className="rounded-2xl bg-emerald-950/50 border border-emerald-400/40 p-3 space-y-2">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-xs font-black text-white">{lookupResult.player.name}</div>
                  <div className="text-[10px] text-emerald-300 font-bold">
                    {lookupResult.player.phoneNumber} · {lookupResult.player.placeName}
                  </div>
                </div>
                <span className="text-[10px] px-2 py-0.5 rounded-lg bg-emerald-500/20 text-emerald-300 font-black">
                  ONLINE
                </span>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  min={100}
                  max={500000}
                  step={500}
                  value={tipAmount}
                  onChange={(e) => setTipAmount(Math.max(100, Number(e.target.value) || 500))}
                  className="w-24 rounded-xl bg-black/50 border border-white/15 px-2 py-1.5 text-xs font-bold text-white"
                />
                <button
                  onClick={async () => {
                    if (walletNaira + bankBalanceNaira < tipAmount) {
                      setCallStatus('Insufficient Naira for transfer.');
                      return;
                    }
                    const r = await onSendNairaToOnlinePlayer(
                      lookupResult.player!.phoneNumber,
                      lookupResult.player!.name,
                      tipAmount
                    );
                    setCallStatus(
                      r.ok
                        ? `Sent ₦${tipAmount.toLocaleString()} to ${lookupResult.player!.name}!`
                        : r.error || 'Transfer failed.'
                    );
                  }}
                  className="flex-1 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-[11px] font-black cursor-pointer"
                >
                  Send ₦
                </button>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={async () => {
                    const r = await sendPhoneCoopInvite(
                      lookupResult.player!.phoneNumber,
                      myPhoneNumber,
                      playerName,
                      'COOP_RUN'
                    );
                    setCallStatus(r.ok ? 'Co-Op Driver+Conductor invite sent!' : r.error || 'Invite failed.');
                  }}
                  className="py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-[11px] font-black flex items-center justify-center gap-1 cursor-pointer"
                >
                  <Users className="w-3.5 h-3.5" /> Invite Co-Op
                </button>
                <button
                  onClick={onOpenLagosSpaces}
                  className="py-1.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-[11px] font-black cursor-pointer"
                >
                  Open Spaces
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {activeTab === 'DIRECTORY' && (
        <div className="space-y-2">
          <div className="text-[10px] font-black uppercase tracking-wider text-slate-400">Lagos NPC Contacts</div>
          {NPC_PHONEBOOK.map((npc) => (
            <div key={npc.id} className="rounded-xl bg-slate-900 border border-white/10 p-2.5 flex items-center justify-between gap-2">
              <div className="min-w-0">
                <div className="text-xs font-black text-white truncate">{npc.name}</div>
                <div className="text-[10px] text-slate-400 truncate">{npc.role} · {npc.phoneNumber}</div>
              </div>
              <button
                onClick={() => {
                  setDialInput(npc.phoneNumber);
                  setChatPeerPhone(npc.phoneNumber);
                  setChatPeerName(npc.name);
                  setCallStatus(`📞 ${npc.name}: "${npc.callReply}"`);
                  setActiveTab('KEYPAD');
                }}
                className="px-2.5 py-1.5 rounded-xl bg-emerald-600/30 border border-emerald-400/40 text-emerald-200 text-[10px] font-black cursor-pointer"
              >
                Dial
              </button>
            </div>
          ))}
          <div className="text-[10px] font-black uppercase tracking-wider text-slate-400 pt-2">
            Online Drivers in Current Room ({roomPlayers.length})
          </div>
          {roomPlayers.length === 0 ? (
            <div className="rounded-xl bg-slate-900/70 border border-white/10 p-3 text-xs text-slate-400">
              Join a server in Lagos Spaces or dial any friend's 7-digit number on the Keypad.
            </div>
          ) : (
            roomPlayers.map((p) => (
              <div key={p.playerId} className="rounded-xl bg-slate-900 border border-white/10 p-2.5 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-xs font-black text-white truncate">{p.name}</div>
                  <div className="text-[10px] text-emerald-300 font-mono">
                    {p.phoneNumber || 'Unlisted'} · {p.placeName}
                  </div>
                </div>
                {p.phoneNumber && (
                  <button
                    onClick={() => {
                      setDialInput(p.phoneNumber!);
                      setChatPeerPhone(p.phoneNumber!);
                      setChatPeerName(p.name);
                      setActiveTab('KEYPAD');
                    }}
                    className="px-2.5 py-1.5 rounded-xl bg-sky-600 text-white text-[10px] font-black cursor-pointer"
                  >
                    Dial
                  </button>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {activeTab === 'CHAT' && (
        <div className="space-y-2.5">
          <div className="rounded-xl bg-slate-900 border border-white/10 p-2.5 flex items-center justify-between">
            <div>
              <div className="text-xs font-black text-white">{chatPeerName}</div>
              <div className="text-[10px] font-mono text-amber-300">{chatPeerPhone || formattedDial || 'Select number from Directory'}</div>
            </div>
          </div>
          <div className="rounded-2xl bg-black/40 border border-white/10 p-2.5 h-48 overflow-y-auto space-y-2">
            {activeThread.length === 0 ? (
              <div className="text-xs text-slate-400 text-center py-10">
                No direct SMS messages yet. Send a message to this 7-digit number below.
              </div>
            ) : (
              activeThread.map((m) => (
                <div
                  key={m.id}
                  className={`rounded-xl px-2.5 py-1.5 text-xs max-w-[85%] ${
                    m.sender === 'ME'
                      ? 'ml-auto bg-emerald-600 text-white'
                      : 'bg-slate-800 text-slate-100'
                  }`}
                >
                  <div className="text-[10px] opacity-75 font-bold">{m.sender === 'ME' ? 'You' : m.peerName} · {m.time}</div>
                  <div>{m.text}</div>
                </div>
              ))
            )}
          </div>
          {!hasDataNow ? (
            <NoDataPromptBanner
              compact
              description={`No active data to send SMS or chat (${DATA_BURN_RATES_MB.CHAT_AND_CALLS_PER_MIN} MB/min).`}
              onTopUp={onGoToDataSettings}
            />
          ) : (
            <div className="flex gap-2">
              <input
                type="text"
                value={smsText}
                onChange={(e) => setSmsText(e.target.value)}
                placeholder={`Write SMS (${DATA_BURN_RATES_MB.CHAT_AND_CALLS_PER_MIN} MB)...`}
                className="flex-1 rounded-xl bg-slate-900 border border-white/15 px-3 py-2 text-xs text-white"
              />
              <button
                onClick={() => {
                  void handleSendSms();
                }}
                className="px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-black flex items-center gap-1 cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export interface DataSettingsViewProps {
  myPhoneNumber: string;
  mobileCarrierId: MobileCarrierId;
  mobileDataMb: number;
  currentPlaceName?: string;
  homeBroadband: HomeBroadbandState;
  dayNumber: number;
  atHome: boolean;
  homePowerOnline: boolean;
  walletNaira: number;
  bankBalanceNaira: number;
  onSwitchCarrier: (carrier: MobileCarrierId, useBank: boolean) => { ok: boolean; error?: string };
  onBuyDataBundle: (bundleId: string, useBank: boolean) => { ok: boolean; error?: string; bonusMb?: number };
  onSubscribeBroadband: (provider: HomeBroadbandProvider, useBank: boolean) => { ok: boolean; error?: string };
  firstPrepaidPromoClaimed?: boolean;
  isHomeBroadbandPlaced?: boolean;
}

export const DataSettingsView: React.FC<DataSettingsViewProps> = ({
  myPhoneNumber,
  mobileCarrierId,
  mobileDataMb,
  currentPlaceName,
  homeBroadband,
  dayNumber,
  atHome,
  homePowerOnline,
  walletNaira,
  bankBalanceNaira,
  onSwitchCarrier,
  onBuyDataBundle,
  onSubscribeBroadband,
  firstPrepaidPromoClaimed = false,
  isHomeBroadbandPlaced = true,
}) => {
  const [useBank, setUseBank] = useState(() => bankBalanceNaira > walletNaira);
  const [notice, setNotice] = useState<{ text: string; tone: 'ok' | 'err' } | null>(null);
  const signal = getCarrierSignalAtPlace(mobileCarrierId, currentPlaceName);
  const broadbandDaysLeft = homeBroadband.provider ? Math.max(0, homeBroadband.expiresDay - dayNumber) : 0;
  const simBarPct = Math.min(100, Math.round((mobileDataMb / 1024) * 100));
  const eligibleForFirstPromo = !firstPrepaidPromoClaimed && isStarterPromoCarrier(mobileCarrierId);

  return (
    <div className="space-y-3 text-white pb-6">
      <div className="rounded-2xl bg-slate-900 border border-white/10 p-3 space-y-2.5">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-[10px] font-black uppercase tracking-wider text-sky-400">SIM Card &amp; Live Data Meter</div>
            <div className="text-sm font-black text-white font-mono">Line: {myPhoneNumber}</div>
          </div>
          <div className="text-right">
            <div className="text-xs font-black text-amber-300">
              {MOBILE_CARRIERS[mobileCarrierId].name} {signal.speedBadge} · {signal.drainMultiplier.toFixed(2)}x
            </div>
            <div className={`text-[11px] font-black font-mono ${mobileDataMb > 25 ? 'text-emerald-300' : mobileDataMb > 0 ? 'text-amber-300' : 'text-rose-400'}`}>
              {formatMbCompact(mobileDataMb)} remaining
            </div>
          </div>
        </div>

        <div className="space-y-1">
          <div className="h-2 rounded-full bg-slate-950 border border-white/10 overflow-hidden">
            <div
              className={`h-full transition-all ${
                mobileDataMb <= 0 ? 'bg-rose-500' : mobileDataMb < 50 ? 'bg-amber-400' : 'bg-sky-400'
              }`}
              style={{ width: `${Math.max(mobileDataMb > 0 ? 3 : 0, simBarPct)}%` }}
            />
          </div>
          <div className="flex items-center justify-between text-[10px] text-slate-400 font-mono">
            <span>{MOBILE_CARRIERS[mobileCarrierId].name} Prepaid Balance</span>
            <span>{mobileDataMb <= 0 ? '0 MB (DISCONNECTED)' : `${formatMbCompact(mobileDataMb)}`}</span>
          </div>
        </div>

        <div className="flex items-center justify-between text-[10px] text-slate-400 pt-1 border-t border-white/10">
          <span>Pay with:</span>
          <div className="flex gap-1">
            <button
              onClick={() => setUseBank(true)}
              className={`px-2 py-1 rounded-lg font-black cursor-pointer ${useBank ? 'bg-emerald-500 text-slate-950' : 'bg-white/10 text-slate-300'}`}
            >
              Bank (₦{bankBalanceNaira.toLocaleString()})
            </button>
            <button
              onClick={() => setUseBank(false)}
              className={`px-2 py-1 rounded-lg font-black cursor-pointer ${!useBank ? 'bg-amber-400 text-slate-950' : 'bg-white/10 text-slate-300'}`}
            >
              Wallet (₦{walletNaira.toLocaleString()})
            </button>
          </div>
        </div>
      </div>

      {!firstPrepaidPromoClaimed && (
        <div className="rounded-2xl bg-gradient-to-r from-emerald-950/80 via-teal-950/70 to-slate-900 border border-emerald-400/50 p-3 flex items-start gap-2.5">
          <Gift className="w-5 h-5 text-emerald-300 shrink-0 mt-0.5" />
          <div className="space-y-0.5">
            <div className="text-xs font-black text-emerald-300">
              Clo &amp; 8mobile First Top-Up Promo (+{STARTER_PROMO_BONUS_MB} MB FREE!)
            </div>
            <p className="text-[11px] text-slate-200 leading-snug">
              Low on cash? Switch to <strong>Clo</strong> or <strong>8mobile</strong> (₦300 SIM) and your very first data top-up unlocks a free +{STARTER_PROMO_BONUS_MB} MB starter bonus pack before fast hustle drain kicks in!
            </p>
          </div>
        </div>
      )}

      {notice && (
        <div
          className={`rounded-xl px-3 py-2 text-xs font-bold border ${
            notice.tone === 'ok'
              ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-200'
              : 'bg-rose-500/20 border-rose-400/50 text-rose-200'
          }`}
        >
          {notice.text}
        </div>
      )}

      <div className="space-y-1.5">
        <div className="text-[10px] font-black uppercase tracking-wider text-slate-400">Select Mobile Network SIM</div>
        <div className="grid grid-cols-2 gap-2">
          {MOBILE_CARRIER_ORDER.map((cid) => {
            const spec = MOBILE_CARRIERS[cid];
            const active = cid === mobileCarrierId;
            const hasPromoBadge = !firstPrepaidPromoClaimed && isStarterPromoCarrier(cid);
            return (
              <button
                key={cid}
                onClick={() => {
                  if (active) return;
                  const res = onSwitchCarrier(cid, useBank);
                  setNotice({
                    text: res.ok ? `Switched SIM to ${spec.name}!` : res.error || 'Could not switch SIM.',
                    tone: res.ok ? 'ok' : 'err',
                  });
                }}
                className={`rounded-xl p-2.5 text-left border cursor-pointer transition relative ${
                  active ? 'bg-amber-500/20 border-amber-400' : 'bg-slate-900 border-white/10 hover:bg-slate-800'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-black text-white">{spec.name}</span>
                  <span className="text-[10px] font-bold text-amber-300">
                    {active ? 'ACTIVE' : `₦${spec.simSwitchFeeNaira.toLocaleString()}`}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-1 mt-0.5">
                  <span className="text-[9.5px] font-mono font-bold text-sky-300">
                    {spec.baseDrainMultiplier.toFixed(2)}x burn
                  </span>
                  {hasPromoBadge && (
                    <span className="px-1.5 py-0.5 rounded bg-emerald-500/25 border border-emerald-400/50 text-[8.5px] font-black text-emerald-300">
                      +{STARTER_PROMO_BONUS_MB}MB 1ST
                    </span>
                  )}
                </div>
                <div className="text-[10px] text-slate-400 mt-0.5 leading-tight">{spec.tagline}</div>
              </button>
            );
          })}
        </div>
      </div>

      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-[10px] font-black uppercase tracking-wider text-slate-400">
          <span>Prepaid Data Bundles ({MOBILE_CARRIERS[mobileCarrierId].name})</span>
          {eligibleForFirstPromo && (
            <span className="text-emerald-300">🎁 +{STARTER_PROMO_BONUS_MB} MB Bonus Included!</span>
          )}
        </div>
        <div className="grid grid-cols-2 gap-2">
          {DATA_BUNDLES.map((b) => {
            const price = getCarrierBundlePrice(b, mobileCarrierId);
            return (
              <button
                key={b.id}
                onClick={() => {
                  const res = onBuyDataBundle(b.id, useBank);
                  setNotice({
                    text: res.ok
                      ? res.bonusMb
                        ? `🎁 Loaded ${b.label} + ${res.bonusMb} MB Starter Promo onto ${MOBILE_CARRIERS[mobileCarrierId].name}!`
                        : `Loaded ${b.label} onto ${MOBILE_CARRIERS[mobileCarrierId].name}!`
                      : res.error || 'Purchase failed.',
                    tone: res.ok ? 'ok' : 'err',
                  });
                }}
                className="rounded-xl bg-slate-900 hover:bg-slate-800 border border-white/10 p-2.5 text-left cursor-pointer"
              >
                <div className="text-xs font-black text-sky-300">{b.label}</div>
                <div className="flex items-center justify-between mt-0.5">
                  <span className="text-[11px] font-black text-white">₦{price.toLocaleString()}</span>
                  {eligibleForFirstPromo && (
                    <span className="text-[9.5px] font-black text-emerald-300">+{STARTER_PROMO_BONUS_MB}MB</span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      <div className="space-y-2 pt-1">
        <div className="text-[10px] font-black uppercase tracking-wider text-slate-400">
          Home &amp; Laptop Broadband (30-Day Monthly Plans)
        </div>
        {homeBroadband.provider && (
          <div className="rounded-xl bg-emerald-950/40 border border-emerald-400/40 p-2.5 text-xs space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="font-black text-emerald-300">
                Active: {HOME_BROADBAND_PLANS[homeBroadband.provider].name} · {broadbandDaysLeft}d left
              </span>
              <span className="font-mono font-bold text-white">
                {homeBroadband.remainingGb.toFixed(2)} / {homeBroadband.monthlyCapGb} GB
              </span>
            </div>
            <div className="h-1.5 rounded-full bg-slate-950 overflow-hidden">
              <div
                className="h-full bg-emerald-400"
                style={{
                  width: `${Math.min(100, Math.max(2, (homeBroadband.remainingGb / Math.max(1, homeBroadband.monthlyCapGb)) * 100))}%`,
                }}
              />
            </div>
            <div className="text-[10.5px] text-slate-300">
              {!isHomeBroadbandPlaced
                ? '📦 Purchased! Go inside your House and tap the floor to place your Router/Dish.'
                : atHome
                  ? homeBroadband.provider === 'MOONLINK' || homePowerOnline
                    ? 'Connected: Phone, Laptop, Tablet & Smart TV on Home Wi-Fi'
                    : 'Waiting for Home Power / Solar / Generator'
                  : 'Available at Home — outside uses Mobile SIM Data & Phone Hotspot'}
            </div>
          </div>
        )}
        {(['FIBER2', 'MOONLINK'] as HomeBroadbandProvider[]).map((pid) => {
          const plan = HOME_BROADBAND_PLANS[pid];
          const isRenewal = homeBroadband.provider === pid;
          const cost = isRenewal ? plan.renewalMonthlyNaira : plan.setupAndMonthlyNaira;
          return (
            <div key={pid} className="rounded-2xl bg-slate-900 border border-white/10 p-3 space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  {pid === 'MOONLINK' ? (
                    <SatelliteDish className="w-4 h-4 text-sky-400" />
                  ) : (
                    <Router className="w-4 h-4 text-emerald-400" />
                  )}
                  <div>
                    <div className="text-xs font-black text-white">{plan.name}</div>
                    <div className="text-[10px] text-slate-400">{plan.mountLabel} · {plan.monthlyCapGb} GB/30d</div>
                  </div>
                </div>
                <button
                  onClick={() => {
                    const res = onSubscribeBroadband(pid, useBank);
                    setNotice({
                      text: res.ok
                        ? `${plan.name} installed (${plan.monthlyCapGb} GB for 30 days)!`
                        : res.error || 'Subscription failed.',
                      tone: res.ok ? 'ok' : 'err',
                    });
                  }}
                  className="px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-[11px] font-black cursor-pointer"
                >
                  {isRenewal ? 'Renew' : 'Install'} · ₦{cost.toLocaleString()}
                </button>
              </div>
              <p className="text-[10px] text-slate-300 leading-snug">{plan.description}</p>
            </div>
          );
        })}
      </div>

      {/* Transparent Data Burn Rates Reference */}
      <div className="rounded-2xl bg-slate-900/80 border border-white/10 p-3 space-y-1.5">
        <div className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-wider text-amber-300">
          <Zap className="w-3.5 h-3.5" />
          <span>Live Data Burn Rates (Before SIM Multiplier)</span>
        </div>
        <div className="grid grid-cols-2 gap-x-3 gap-y-1 text-[10px] font-mono text-slate-300">
          <span>inDrive Dispatch: {DATA_BURN_RATES_MB.INDRIVE_ACTIVE_PER_MIN} MB/m</span>
          <span>NT5 Chart/Trades: {DATA_BURN_RATES_MB.NT5_CHART_AND_TRADES_PER_MIN} MB/m</span>
          <span>Laptop / Ramazon: {DATA_BURN_RATES_MB.LAPTOP_FRAUD_AND_RAMAZON_PER_MIN} MB/m</span>
          <span>Bank / Ads / Qcash: {DATA_BURN_RATES_MB.ADS_BANK_QCASH_ACTION} MB/act</span>
          <span>Chat &amp; 7-Digit Calls: {DATA_BURN_RATES_MB.CHAT_AND_CALLS_PER_MIN} MB/m</span>
          <span>Lagos Spaces: {DATA_BURN_RATES_MB.LAGOS_SPACES_LIVE_AUDIO_PER_MIN} MB/m</span>
          <span className="text-rose-300">YTUBE Stream: {DATA_BURN_RATES_MB.YTUBE_STREAM_PER_MIN} MB/m</span>
          <span className="text-rose-300">Hexflix Smart TV: {DATA_BURN_RATES_MB.HEXFLIX_TV_PER_MIN} MB/m</span>
        </div>
      </div>
    </div>
  );
};

export interface QcashAppViewProps {
  qcashState: QcashState;
  myPhoneNumber: string;
  dayNumber: number;
  walletNaira: number;
  bankBalanceNaira: number;
  hasInternet: boolean;
  onVerifyNumber: () => void;
  onTakeLoan: (tier: 1 | 2 | 3 | 4 | 5 | 6) => { ok: boolean; error?: string };
  onRepayLoan: (useBank: boolean) => { ok: boolean; error?: string };
  onGoToDataSettings?: () => void;
}

export const QcashAppView: React.FC<QcashAppViewProps> = ({
  qcashState,
  myPhoneNumber,
  dayNumber,
  walletNaira,
  bankBalanceNaira,
  hasInternet,
  onVerifyNumber,
  onTakeLoan,
  onRepayLoan,
  onGoToDataSettings,
}) => {
  const [useBank, setUseBank] = useState(true);
  const [msg, setMsg] = useState<{ text: string; tone: 'ok' | 'err' } | null>(null);

  if (!hasInternet) {
    return (
      <NoDataPromptBanner
        title="No Data — Top Up Bundle"
        description={`Qcash requires an active NTM, 8mobile, Ytel, or Clo data bundle (${DATA_BURN_RATES_MB.ADS_BANK_QCASH_ACTION} MB/action) or Home Wi-Fi.`}
        onTopUp={onGoToDataSettings}
      />
    );
  }

  const active = qcashState.activeLoan;
  const remainingDue = active ? Math.max(0, active.totalDueNaira - active.paidNaira) : 0;
  const daysLeft = active ? active.dueDay - dayNumber : 0;
  const monthKey = getRamazonMonthKey(dayNumber);
  const loansThisMonth =
    qcashState.loanMonthKey === monthKey ? qcashState.monthlyLoansTaken ?? 0 : 0;
  const qcashCapHit = loansThisMonth >= QCASH_MONTHLY_LOAN_LIMIT;

  return (
    <div className="space-y-3 text-white pb-6">
      <div className="rounded-2xl bg-gradient-to-br from-rose-900 via-orange-950 to-slate-950 border border-rose-400/40 p-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <div className="text-[10px] font-black uppercase tracking-widest text-rose-300">Qcash Instant Credit</div>
            <div className="text-base font-black text-white">50% Weekly Interest Ladder</div>
          </div>
          <div className="flex flex-col items-end gap-1">
            <span className="px-2 py-0.5 rounded-lg bg-black/40 border border-white/10 text-[10px] font-black text-amber-300">
              Tier {qcashState.unlockedTier}/6
            </span>
            <span className={`px-2 py-0.5 rounded-lg bg-black/40 border border-white/10 text-[9.5px] font-mono font-bold ${qcashCapHit ? 'text-rose-300' : 'text-emerald-300'}`}>
              Loans: {loansThisMonth}/{QCASH_MONTHLY_LOAN_LIMIT}/mo
            </span>
          </div>
        </div>
        {qcashState.creditFrozen && (
          <div className="mt-2 rounded-xl bg-rose-600/30 border border-rose-400 px-2.5 py-1.5 text-[11px] font-bold text-rose-100 flex items-center gap-1.5">
            <ShieldAlert className="w-4 h-4 shrink-0" />
            Credit Tier Frozen due to overdue default! Clear full debt to lift recovery pressure.
          </div>
        )}
      </div>

      {!qcashState.verifiedNumber ? (
        <div className="rounded-2xl bg-slate-900 border border-amber-400/30 p-3 space-y-2">
          <div className="text-xs font-black text-amber-300">Step 1: Verify Your 7-Digit Lagos Number</div>
          <p className="text-[11px] text-slate-300">
            Qcash binds your active SIM ({myPhoneNumber}) to unlock Tier 1 (₦10,000 borrow / ₦15,000 repay in 7 days).
          </p>
          <button
            onClick={onVerifyNumber}
            className="w-full py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-black cursor-pointer"
          >
            Verify {myPhoneNumber} & Unlock Tier 1
          </button>
        </div>
      ) : null}

      {msg && (
        <div
          className={`rounded-xl px-3 py-2 text-xs font-bold border ${
            msg.tone === 'ok'
              ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-200'
              : 'bg-rose-500/20 border-rose-400/50 text-rose-200'
          }`}
        >
          {msg.text}
        </div>
      )}

      {active && (
        <div className="rounded-2xl bg-slate-900 border border-rose-500/50 p-3 space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-black text-rose-300">ACTIVE LOAN · TIER {active.tier}</span>
            <span
              className={`px-2 py-0.5 rounded-lg text-[10px] font-black ${
                daysLeft < 0 ? 'bg-rose-600 text-white' : 'bg-amber-500/20 text-amber-300'
              }`}
            >
              {daysLeft < 0 ? `${Math.abs(daysLeft)}d OVERDUE!` : `Due in ${daysLeft}d`}
            </span>
          </div>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="rounded-xl bg-black/40 p-2">
              <div className="text-[10px] text-slate-400">Borrowed</div>
              <div className="font-black text-white">₦{active.principalNaira.toLocaleString()}</div>
            </div>
            <div className="rounded-xl bg-black/40 p-2">
              <div className="text-[10px] text-slate-400">Total Due (50%+Fees)</div>
              <div className="font-black text-rose-300">₦{remainingDue.toLocaleString()}</div>
            </div>
          </div>
          <div className="flex gap-1 text-[10px]">
            <button
              onClick={() => setUseBank(true)}
              className={`flex-1 py-1.5 rounded-lg font-black cursor-pointer ${useBank ? 'bg-emerald-500 text-slate-950' : 'bg-white/10 text-slate-300'}`}
            >
              Bank (₦{bankBalanceNaira.toLocaleString()})
            </button>
            <button
              onClick={() => setUseBank(false)}
              className={`flex-1 py-1.5 rounded-lg font-black cursor-pointer ${!useBank ? 'bg-amber-400 text-slate-950' : 'bg-white/10 text-slate-300'}`}
            >
              Wallet (₦{walletNaira.toLocaleString()})
            </button>
          </div>
          <button
            onClick={() => {
              const r = onRepayLoan(useBank);
              setMsg({
                text: r.ok ? 'Qcash loan repaid in full!' : r.error || 'Repayment failed.',
                tone: r.ok ? 'ok' : 'err',
              });
            }}
            className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Coins className="w-4 h-4" /> Repay ₦{remainingDue.toLocaleString()} Now
          </button>
        </div>
      )}

      <div className="space-y-2">
        <div className="text-[10px] font-black uppercase tracking-wider text-slate-400">Credit Ladder (7-Day Term)</div>
        {QCASH_TIERS.map((spec) => {
          const unlocked = Boolean(qcashState.verifiedNumber) && qcashState.unlockedTier >= spec.tier;
          const canBorrow = unlocked && !active && !qcashState.creditFrozen && !qcashCapHit;
          return (
            <div
              key={spec.tier}
              className={`rounded-xl border p-2.5 flex items-center justify-between gap-2 ${
                unlocked ? 'bg-slate-900 border-white/15' : 'bg-slate-950/60 border-white/5 opacity-70'
              }`}
            >
              <div>
                <div className="flex items-center gap-1.5 text-xs font-black text-white">
                  {unlocked ? <Unlock className="w-3.5 h-3.5 text-emerald-400" /> : <Lock className="w-3.5 h-3.5 text-slate-500" />}
                  {spec.label}
                </div>
                <div className="text-[11px] text-amber-300 font-bold">
                  Borrow ₦{spec.borrowNaira.toLocaleString()} → Repay ₦{spec.repayNaira.toLocaleString()}
                </div>
                <div className="text-[10px] text-slate-400">{spec.requirement}</div>
              </div>
              <button
                disabled={!canBorrow}
                onClick={() => {
                  const r = onTakeLoan(spec.tier);
                  setMsg({
                    text: r.ok
                      ? `₦${spec.borrowNaira.toLocaleString()} credited to your Bank! Due in 7 days.`
                      : r.error || 'Unable to borrow.',
                    tone: r.ok ? 'ok' : 'err',
                  });
                }}
                className="shrink-0 px-3 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 disabled:bg-slate-800 disabled:text-slate-500 text-white text-[11px] font-black cursor-pointer"
              >
                {active?.tier === spec.tier ? 'Active' : qcashCapHit ? `Limit ${QCASH_MONTHLY_LOAN_LIMIT}/${QCASH_MONTHLY_LOAN_LIMIT}` : unlocked ? 'Borrow' : 'Locked'}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};
