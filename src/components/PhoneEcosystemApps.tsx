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
  Search,
} from 'lucide-react';
import {
  APP_MARKET_CATALOG,
  AppMarketItem,
  DATA_BURN_RATES_MB,
  DATA_BUNDLES,
  DirectPhoneChatMessage,
  DownloadableAppId,
  format7DigitPhone,
  formatAppSize,
  getCarrierBundlePrice,
  getCarrierSignalAtPlace,
  HOME_BROADBAND_PLANS,
  HomeBroadbandProvider,
  HomeBroadbandState,
  isStarterPromoCarrier,
  MARKET_ID_TO_HOME_APP,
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
  title = 'No Internet Data',
  description = 'You have 0 MB left on your SIM and no Home Wi-Fi connected. Top up a data bundle to continue.',
  onTopUp,
  topUpLabel = 'Top Up Data / Wi-Fi',
  compact = false,
}) => (
  <div
    className={`rounded-2xl bg-orange-50 border border-orange-200 text-center text-slate-900 shadow-sm ${
      compact ? 'p-3 space-y-1.5' : 'p-4 space-y-2'
    }`}
  >
    <AlertTriangle className={`${compact ? 'w-5 h-5' : 'w-7 h-7'} text-orange-500 mx-auto`} />
    <div className="text-sm font-bold text-slate-900">{title}</div>
    <p className="text-xs text-slate-600 leading-snug">{description}</p>
    {onTopUp && (
      <button
        type="button"
        onClick={onTopUp}
        className="px-4 py-2 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-xs font-bold cursor-pointer inline-flex items-center gap-1.5 shadow-sm"
      >
        <Wifi className="w-3.5 h-3.5" />
        <span>{topUpLabel}</span>
      </button>
    )}
  </div>
);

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

type MarketFilter = 'ALL' | 'ESSENTIALS' | 'WORK' | 'FINANCE' | 'LIFESTYLE';

function getAppFilterBucket(id: DownloadableAppId): Exclude<MarketFilter, 'ALL'> {
  if (id === 'messages' || id === 'maps' || id === 'bank_app' || id === 'chowdeck' || id === 'tow_service' || id === 'guide') {
    return 'ESSENTIALS';
  }
  if (id === 'indrive' || id === 'outdrive_pro' || id === 'jobs' || id === 'fleet_hire' || id === 'vehicle_care' || id === 'car_import' || id === 'joppermann' || id === 'pump') {
    return 'WORK';
  }
  if (id === 'qcash' || id === '9ja_stocks' || id === 'naijavest' || id === 'mybiz' || id === 'ads_app') {
    return 'FINANCE';
  }
  return 'LIFESTYLE';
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
  onOpenInstalledApp,
  onGoToDataSettings,
}) => {
  const [feedback, setFeedback] = useState<{ text: string; tone: 'ok' | 'err' } | null>(null);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<MarketFilter>('ALL');
  const installedSet = useMemo(() => new Set(downloadedApps), [downloadedApps]);
  const uninstalledSet = useMemo(() => new Set(uninstalledHomeApps), [uninstalledHomeApps]);

  const filteredCatalog = useMemo(() => {
    const q = query.trim().toLowerCase();
    return APP_MARKET_CATALOG.filter((app) => {
      if (filter !== 'ALL' && getAppFilterBucket(app.id) !== filter) return false;
      if (!q) return true;
      return (
        app.name.toLowerCase().includes(q) ||
        app.category.toLowerCase().includes(q) ||
        app.description.toLowerCase().includes(q)
      );
    });
  }, [query, filter]);

  const installedCount = APP_MARKET_CATALOG.filter((app) => {
    const linkedHome = MARKET_ID_TO_HOME_APP[app.id];
    return installedSet.has(app.id) && !(linkedHome && uninstalledSet.has(linkedHome));
  }).length;

  return (
    <div className="space-y-3 text-slate-900 pb-6">
      <div className="rounded-2xl bg-gradient-to-br from-sky-50 via-white to-emerald-50 border border-sky-200 p-3.5 shadow-sm">
        <div className="flex items-center justify-between gap-2">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wide text-sky-700">Lagos App Market</div>
            <div className="text-sm font-extrabold text-slate-900">
              {installedCount} / {APP_MARKET_CATALOG.length} Apps Installed
            </div>
          </div>
          <button
            onClick={onGoToDataSettings}
            className={`px-2.5 py-1.5 rounded-xl text-[11px] font-bold border flex items-center gap-1.5 cursor-pointer ${
              homeWifiActive
                ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                : mobileDataMb > 0
                  ? 'bg-sky-50 border-sky-200 text-sky-700'
                  : 'bg-orange-50 border-orange-300 text-orange-700'
            }`}
          >
            {homeWifiActive ? <Wifi className="w-3.5 h-3.5" /> : <Signal className="w-3.5 h-3.5" />}
            {homeWifiActive
              ? `${homeBroadband.provider === 'MOONLINK' ? 'Moonlink' : 'Fiber2'} Wi-Fi`
              : `${MOBILE_CARRIERS[mobileCarrierId].name} · ${formatMbCompact(mobileDataMb)}`}
          </button>
        </div>
        <p className="text-xs text-slate-600 mt-1.5 leading-snug">
          Your phone starts with Call, Contacts, Network, and Hotspot. Install any extra apps you need below.
        </p>
      </div>

      {/* Search & Simple Category Filter */}
      <div className="space-y-2">
        <div className="relative">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search apps (Bank, Maps, MyBiz, OutDrive...)"
            className="w-full rounded-xl bg-white border border-slate-200 pl-8 pr-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-sky-400"
          />
        </div>
        <div className="grid grid-cols-5 gap-1">
          {(
            [
              { id: 'ALL', label: 'All' },
              { id: 'ESSENTIALS', label: 'Daily' },
              { id: 'WORK', label: 'Work' },
              { id: 'FINANCE', label: 'Money' },
              { id: 'LIFESTYLE', label: 'Life' },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setFilter(t.id)}
              className={`py-1.5 rounded-lg text-[11px] font-bold cursor-pointer border transition ${
                filter === t.id
                  ? 'bg-sky-500 border-sky-500 text-white shadow-sm'
                  : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {feedback && (
        <div
          className={`rounded-xl px-3 py-2 text-xs font-semibold border ${
            feedback.tone === 'ok'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-orange-50 border-orange-200 text-orange-800'
          }`}
        >
          {feedback.text}
        </div>
      )}

      <div className="space-y-2">
        {filteredCatalog.map((app) => {
          const linkedHome = MARKET_ID_TO_HOME_APP[app.id];
          const isInstalled = installedSet.has(app.id) && !(linkedHome && uninstalledSet.has(linkedHome));
          const canAffordData = homeWifiActive || mobileDataMb >= app.sizeMb;
          return (
            <div
              key={app.id}
              className="rounded-2xl bg-white border border-slate-200 p-3 flex items-center justify-between gap-2.5 shadow-sm"
            >
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-sm font-bold text-slate-900">{app.name}</span>
                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-sky-50 text-sky-700 border border-sky-100">
                    {app.category}
                  </span>
                </div>
                <p className="text-[11px] text-slate-600 mt-0.5 leading-snug">{app.description}</p>
              </div>
              {isInstalled ? (
                <div className="shrink-0 flex flex-col gap-1.5">
                  <button
                    onClick={() => onOpenInstalledApp(app.id)}
                    className="px-3 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-bold flex items-center justify-center gap-1 cursor-pointer shadow-sm"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" /> Open
                  </button>
                  {onUninstallApp && (
                    <button
                      onClick={() => {
                        const res = onUninstallApp(app.id);
                        setFeedback({ text: res.msg, tone: res.ok ? 'ok' : 'err' });
                      }}
                      className="px-2.5 py-1 rounded-xl bg-slate-100 hover:bg-rose-50 border border-slate-200 hover:border-rose-200 text-slate-600 hover:text-rose-700 text-[10px] font-semibold flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <Trash2 className="w-3 h-3" /> Remove
                    </button>
                  )}
                </div>
              ) : (
                <button
                  onClick={() => {
                    const res = onDownloadApp(app);
                    if (res.ok) {
                      setFeedback({ text: `${app.name} installed (${formatAppSize(app.sizeMb)})!`, tone: 'ok' });
                    } else {
                      setFeedback({ text: res.error || 'Not enough mobile data.', tone: 'err' });
                    }
                  }}
                  className={`shrink-0 px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1 cursor-pointer shadow-sm ${
                    canAffordData
                      ? 'bg-sky-500 hover:bg-sky-600 text-white'
                      : 'bg-orange-100 hover:bg-orange-200 border border-orange-300 text-orange-800'
                  }`}
                >
                  <Download className="w-3.5 h-3.5" />
                  {canAffordData ? `Get · ${formatAppSize(app.sizeMb)}` : 'Need Data'}
                </button>
              )}
            </div>
          );
        })}
      </div>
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
  onDial112?: () => void;
  onDial911?: () => void;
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
  onDial112,
  onDial911,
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
  const formattedDial =
    normalizedDigits.length >= 4 ? `${normalizedDigits.slice(0, 3)}-${normalizedDigits.slice(3)}` : normalizedDigits;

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
    if (normalizedDigits === '112') {
      if (onDial112) {
        onDial112();
        setCallStatus('112 connected — select Service, Tow Truck, or Fire Truck above.');
      } else {
        setCallStatus('112 Emergency: Service, Tow Truck, and Fire Truck line.');
      }
      return;
    }
    if (normalizedDigits === '911') {
      if (onDial911) {
        onDial911();
        setCallStatus('911 connected — confirm call to Police above.');
      } else {
        setCallStatus('911 Emergency: Police dispatch line.');
      }
      return;
    }
    if (normalizedDigits.length !== 7) {
      setCallStatus('Enter a full 7-digit Lagos number (or 112 / 911 for emergencies).');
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
      setCallStatus(`📞 Connected to ${npcMatch.name}: "${npcMatch.callReply}"`);
      setChatPeerPhone(npcMatch.phoneNumber);
      setChatPeerName(npcMatch.name);
      return;
    }
    setLookupBusy(true);
    setCallStatus('Dialing Lagos directory...');
    const res = await lookupPlayerByPhone(formattedDial);
    setLookupBusy(false);
    setLookupResult(res);
    if (res.ok && res.found && res.player) {
      setChatPeerPhone(res.player.phoneNumber);
      setChatPeerName(res.player.name);
      setCallStatus(`Online Captain Found: ${res.player.name} (${res.player.serverName})`);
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
    <div className="space-y-3 text-slate-900 pb-6">
      {!hasDataNow && (
        <NoDataPromptBanner
          compact
          description="0 MB left — calls and direct texts are paused until you top up."
          onTopUp={onGoToDataSettings}
        />
      )}

      <div className="rounded-2xl bg-white border border-slate-200 p-3 flex items-center justify-between gap-2 shadow-sm">
        <div>
          <div className="text-[10px] font-bold uppercase tracking-wide text-emerald-600">Your Phone Number</div>
          <div className="text-lg font-extrabold tracking-wider text-slate-900 tabular-nums">{myPhoneNumber}</div>
        </div>
        <div className="flex gap-1">
          {(['KEYPAD', 'DIRECTORY', 'CHAT'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-2.5 py-1.5 rounded-xl text-[10px] font-bold cursor-pointer transition ${
                activeTab === tab
                  ? 'bg-emerald-500 text-white shadow-sm'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {tab === 'KEYPAD' ? 'Keypad' : tab === 'DIRECTORY' ? 'Lines' : 'Text'}
            </button>
          ))}
        </div>
      </div>

      {activeTab === 'KEYPAD' && (
        <div className="space-y-3">
          <div className="rounded-2xl bg-white border border-slate-200 px-4 py-3 flex items-center justify-between shadow-sm">
            <div className="min-w-0">
              <span className="text-2xl font-extrabold tracking-[0.18em] text-slate-900 tabular-nums block">
                {formattedDial || '___-____'}
              </span>
              {normalizedDigits === '112' && (
                <span className="text-[10px] font-bold text-rose-600 block mt-0.5">
                  Press Call for Service, Tow &amp; Fire Truck
                </span>
              )}
              {normalizedDigits === '911' && (
                <span className="text-[10px] font-bold text-blue-600 block mt-0.5">
                  Press Call for Police Emergency
                </span>
              )}
            </div>
            <button
              onClick={() => {
                setDialInput((prev) => normalizePhoneDigits(prev).slice(0, -1));
                setCallStatus(null);
              }}
              className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 cursor-pointer shrink-0"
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
                className="py-3 rounded-2xl bg-white hover:bg-sky-50 border border-slate-200 text-lg font-bold text-slate-800 cursor-pointer active:scale-95 transition shadow-sm"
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
              className="py-2.5 rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60 shadow-sm"
            >
              <PhoneCall className="w-4 h-4" />
              {lookupBusy ? 'Calling...' : 'Call'}
            </button>
            <button
              onClick={() => {
                if (normalizedDigits.length === 7) {
                  setChatPeerPhone(formattedDial);
                  if (npcMatch) setChatPeerName(npcMatch.name);
                  setActiveTab('CHAT');
                }
              }}
              className="py-2.5 rounded-2xl bg-sky-500 hover:bg-sky-600 text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer shadow-sm"
            >
              <MessageSquare className="w-4 h-4" /> Text
            </button>
          </div>

          {callStatus && (
            <div className="rounded-xl bg-sky-50 border border-sky-200 p-2.5 text-xs text-slate-800 leading-snug">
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
              <div className="rounded-2xl bg-orange-50 border border-orange-200 p-3 space-y-2 shadow-sm">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <div className="text-xs font-bold text-slate-900">Wire Cole OTC Desk (10% Fee)</div>
                    <div className="text-[10px] text-slate-600">
                      PC BTC: ${heldUsd.toLocaleString()} · Dirty Vault: ₦{dirtyFundsNaira.toLocaleString()}
                    </div>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded border text-[9px] font-bold ${
                      wireCapHit
                        ? 'bg-rose-100 border-rose-200 text-rose-700'
                        : 'bg-white border-orange-200 text-orange-700'
                    }`}
                  >
                    {wireColeMonthlyDealsUsed}/{WIRE_COLE_MONTHLY_DEAL_LIMIT}/mo
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <input
                    type="number"
                    min={WIRE_COLE_MIN_CASHOUT_USD}
                    step={50}
                    value={wireUsdInput}
                    onChange={(e) => setWireUsdInput(e.target.value)}
                    className="w-24 rounded-lg bg-white border border-slate-200 px-2 py-1 text-xs font-bold text-slate-900"
                  />
                  {[500, 1000].map((v) => (
                    <button
                      key={v}
                      type="button"
                      onClick={() => setWireUsdInput(String(v))}
                      className="px-2 py-1 rounded-lg bg-white border border-slate-200 hover:bg-slate-50 text-[10px] font-bold text-slate-700 cursor-pointer"
                    >
                      ${v}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => setWireTarget((t) => (t === 'BANK' ? 'WALLET' : 'BANK'))}
                    className="ml-auto px-2 py-1 rounded-lg bg-sky-50 border border-sky-200 text-[10px] font-bold text-sky-700 cursor-pointer"
                  >
                    To: {wireTarget}
                  </button>
                </div>
                <div className="text-[11px] text-emerald-700 flex justify-between font-semibold">
                  <span>Min ${WIRE_COLE_MIN_CASHOUT_USD} · @ ₦{liveRate.toLocaleString()}/$</span>
                  <span className="font-extrabold">+₦{netNaira.toLocaleString()}</span>
                </div>
                {wireFeedback && (
                  <div className={`text-[11px] font-bold ${wireFeedback.ok ? 'text-emerald-700' : 'text-rose-600'}`}>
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
                  className="w-full py-2 rounded-xl bg-orange-500 hover:bg-orange-600 disabled:bg-slate-200 disabled:text-slate-400 text-white text-xs font-bold cursor-pointer"
                >
                  {wireCapHit
                    ? `Monthly Limit Reached`
                    : reqUsd < WIRE_COLE_MIN_CASHOUT_USD
                    ? `Min Trade $${WIRE_COLE_MIN_CASHOUT_USD}`
                    : `Cashout $${reqUsd.toLocaleString()} (+₦${netNaira.toLocaleString()})`}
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
            <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-3 space-y-2 shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-xs font-bold text-slate-900">{lookupResult.player.name}</div>
                  <div className="text-[10px] text-emerald-700 font-semibold">
                    {lookupResult.player.phoneNumber} · {lookupResult.player.placeName}
                  </div>
                </div>
                <span className="text-[10px] px-2 py-0.5 rounded-lg bg-emerald-500 text-white font-bold">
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
                  className="w-24 rounded-xl bg-white border border-slate-200 px-2 py-1.5 text-xs font-bold text-slate-900"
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
                  className="flex-1 py-1.5 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-[11px] font-bold cursor-pointer"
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
                    setCallStatus(r.ok ? 'Co-Op invite sent!' : r.error || 'Invite failed.');
                  }}
                  className="py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white text-[11px] font-bold flex items-center justify-center gap-1 cursor-pointer"
                >
                  <Users className="w-3.5 h-3.5" /> Invite Co-Op
                </button>
                <button
                  onClick={onOpenLagosSpaces}
                  className="py-1.5 rounded-xl bg-sky-500 hover:bg-sky-600 text-white text-[11px] font-bold cursor-pointer"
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
          <div className="text-[11px] font-bold uppercase tracking-wide text-slate-500">Saved Numbers</div>
          {NPC_PHONEBOOK.map((npc) => (
            <div key={npc.id} className="rounded-xl bg-white border border-slate-200 p-2.5 flex items-center justify-between gap-2 shadow-sm">
              <div className="min-w-0">
                <div className="text-xs font-bold text-slate-900 truncate">{npc.name}</div>
                <div className="text-[10px] text-slate-500 truncate">{npc.role} · {npc.phoneNumber}</div>
              </div>
              <button
                onClick={() => {
                  setDialInput(npc.phoneNumber);
                  setChatPeerPhone(npc.phoneNumber);
                  setChatPeerName(npc.name);
                  setCallStatus(`📞 ${npc.name}: "${npc.callReply}"`);
                  setActiveTab('KEYPAD');
                }}
                className="px-3 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white text-[11px] font-bold cursor-pointer"
              >
                Dial
              </button>
            </div>
          ))}
          <div className="text-[11px] font-bold uppercase tracking-wide text-slate-500 pt-2">
            Online Drivers ({roomPlayers.length})
          </div>
          {roomPlayers.length === 0 ? (
            <div className="rounded-xl bg-white border border-slate-200 p-3 text-xs text-slate-500">
              Join a server in Lagos Spaces or dial any friend's 7-digit number on the Keypad.
            </div>
          ) : (
            roomPlayers.map((p) => (
              <div key={p.playerId} className="rounded-xl bg-white border border-slate-200 p-2.5 flex items-center justify-between gap-2 shadow-sm">
                <div className="min-w-0">
                  <div className="text-xs font-bold text-slate-900 truncate">{p.name}</div>
                  <div className="text-[10px] text-emerald-700 font-semibold">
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
                    className="px-3 py-1.5 rounded-xl bg-sky-500 text-white text-[11px] font-bold cursor-pointer"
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
          <div className="rounded-xl bg-white border border-slate-200 p-2.5 flex items-center justify-between shadow-sm">
            <div>
              <div className="text-xs font-bold text-slate-900">{chatPeerName}</div>
              <div className="text-[10px] text-sky-700 font-semibold">
                {chatPeerPhone || formattedDial || 'Select number from Directory'}
              </div>
            </div>
          </div>
          <div className="rounded-2xl bg-white border border-slate-200 p-2.5 h-48 overflow-y-auto space-y-2 shadow-inner">
            {activeThread.length === 0 ? (
              <div className="text-xs text-slate-400 text-center py-10">
                No direct SMS messages yet. Send a message below.
              </div>
            ) : (
              activeThread.map((m) => (
                <div
                  key={m.id}
                  className={`rounded-xl px-2.5 py-1.5 text-xs max-w-[85%] ${
                    m.sender === 'ME'
                      ? 'ml-auto bg-emerald-500 text-white'
                      : 'bg-slate-100 text-slate-800'
                  }`}
                >
                  <div className="text-[10px] opacity-75 font-semibold">{m.sender === 'ME' ? 'You' : m.peerName} · {m.time}</div>
                  <div>{m.text}</div>
                </div>
              ))
            )}
          </div>
          {!hasDataNow ? (
            <NoDataPromptBanner
              compact
              description="No active data to send SMS."
              onTopUp={onGoToDataSettings}
            />
          ) : (
            <div className="flex gap-2">
              <input
                type="text"
                value={smsText}
                onChange={(e) => setSmsText(e.target.value)}
                placeholder="Write a message..."
                className="flex-1 rounded-xl bg-white border border-slate-200 px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-sky-400"
              />
              <button
                onClick={() => {
                  void handleSendSms();
                }}
                className="px-3 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-bold flex items-center gap-1 cursor-pointer"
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
    <div className="space-y-3 text-slate-900 pb-6">
      <div className="rounded-2xl bg-white border border-slate-200 p-3.5 space-y-2.5 shadow-sm">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-[10px] font-bold uppercase tracking-wide text-sky-600">Mobile Network &amp; Data</div>
            <div className="text-sm font-extrabold text-slate-900">Line: {myPhoneNumber}</div>
          </div>
          <div className="text-right">
            <div className="text-xs font-bold text-slate-800">
              {MOBILE_CARRIERS[mobileCarrierId].name} · {signal.speedBadge}
            </div>
            <div className={`text-xs font-extrabold ${mobileDataMb > 25 ? 'text-emerald-600' : mobileDataMb > 0 ? 'text-orange-600' : 'text-rose-600'}`}>
              {formatMbCompact(mobileDataMb)} left
            </div>
          </div>
        </div>

        <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
          <div
            className={`h-full transition-all ${
              mobileDataMb <= 0 ? 'bg-rose-500' : mobileDataMb < 50 ? 'bg-orange-400' : 'bg-sky-500'
            }`}
            style={{ width: `${Math.max(mobileDataMb > 0 ? 3 : 0, simBarPct)}%` }}
          />
        </div>

        <div className="flex items-center justify-between text-[11px] text-slate-600 pt-1 border-t border-slate-100">
          <span>Pay with:</span>
          <div className="flex gap-1.5">
            <button
              onClick={() => setUseBank(true)}
              className={`px-2.5 py-1 rounded-lg font-bold cursor-pointer border ${
                useBank
                  ? 'bg-emerald-500 border-emerald-500 text-white'
                  : 'bg-slate-50 border-slate-200 text-slate-700'
              }`}
            >
              Bank (₦{bankBalanceNaira.toLocaleString()})
            </button>
            <button
              onClick={() => setUseBank(false)}
              className={`px-2.5 py-1 rounded-lg font-bold cursor-pointer border ${
                !useBank
                  ? 'bg-orange-500 border-orange-500 text-white'
                  : 'bg-slate-50 border-slate-200 text-slate-700'
              }`}
            >
              Wallet (₦{walletNaira.toLocaleString()})
            </button>
          </div>
        </div>
      </div>

      {!firstPrepaidPromoClaimed && (
        <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-3 flex items-start gap-2.5">
          <Gift className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
          <div className="space-y-0.5">
            <div className="text-xs font-bold text-emerald-800">
              First Top-Up Bonus (+{STARTER_PROMO_BONUS_MB} MB Free)
            </div>
            <p className="text-[11px] text-slate-700 leading-snug">
              Switch to <strong>Clo</strong> or <strong>8mobile</strong> (₦300 SIM) and your first data bundle gets +{STARTER_PROMO_BONUS_MB} MB free!
            </p>
          </div>
        </div>
      )}

      {notice && (
        <div
          className={`rounded-xl px-3 py-2 text-xs font-semibold border ${
            notice.tone === 'ok'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-orange-50 border-orange-200 text-orange-800'
          }`}
        >
          {notice.text}
        </div>
      )}

      <div className="space-y-1.5">
        <div className="text-[11px] font-bold uppercase tracking-wide text-slate-500">Choose Network SIM</div>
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
                className={`rounded-xl p-2.5 text-left border cursor-pointer transition shadow-sm ${
                  active ? 'bg-sky-50 border-sky-400' : 'bg-white border-slate-200 hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-900">{spec.name}</span>
                  <span className={`text-[10px] font-bold ${active ? 'text-sky-700' : 'text-orange-600'}`}>
                    {active ? 'ACTIVE' : `₦${spec.simSwitchFeeNaira.toLocaleString()}`}
                  </span>
                </div>
                <div className="text-[10px] text-slate-500 mt-0.5 leading-tight">{spec.tagline}</div>
                {hasPromoBadge && (
                  <div className="mt-1 text-[9.5px] font-bold text-emerald-700">
                    +{STARTER_PROMO_BONUS_MB}MB 1st Top-up
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>

      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wide text-slate-500">
          <span>Buy Data Bundle ({MOBILE_CARRIERS[mobileCarrierId].name})</span>
          {eligibleForFirstPromo && (
            <span className="text-emerald-600">+{STARTER_PROMO_BONUS_MB} MB Free</span>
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
                        ? `Loaded ${b.label} + ${res.bonusMb} MB Bonus!`
                        : `Loaded ${b.label} onto ${MOBILE_CARRIERS[mobileCarrierId].name}!`
                      : res.error || 'Purchase failed.',
                    tone: res.ok ? 'ok' : 'err',
                  });
                }}
                className="rounded-xl bg-white hover:bg-sky-50 border border-slate-200 p-2.5 text-left cursor-pointer shadow-sm"
              >
                <div className="text-xs font-bold text-sky-700">{b.label}</div>
                <div className="flex items-center justify-between mt-0.5">
                  <span className="text-xs font-extrabold text-slate-900">₦{price.toLocaleString()}</span>
                  {eligibleForFirstPromo && (
                    <span className="text-[9.5px] font-bold text-emerald-600">+{STARTER_PROMO_BONUS_MB}MB</span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      <div className="space-y-2 pt-1">
        <div className="text-[11px] font-bold uppercase tracking-wide text-slate-500">
          Home Wi-Fi Plans (30 Days)
        </div>
        {homeBroadband.provider && (
          <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3 text-xs space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="font-bold text-emerald-800">
                {HOME_BROADBAND_PLANS[homeBroadband.provider].name} · {broadbandDaysLeft}d left
              </span>
              <span className="font-bold text-slate-900">
                {homeBroadband.remainingGb.toFixed(1)} / {homeBroadband.monthlyCapGb} GB
              </span>
            </div>
            <div className="h-1.5 rounded-full bg-white overflow-hidden">
              <div
                className="h-full bg-emerald-500"
                style={{
                  width: `${Math.min(100, Math.max(2, (homeBroadband.remainingGb / Math.max(1, homeBroadband.monthlyCapGb)) * 100))}%`,
                }}
              />
            </div>
            <div className="text-[11px] text-slate-700">
              {!isHomeBroadbandPlaced
                ? 'Go inside your House and tap the floor to place your Router/Dish.'
                : atHome
                  ? homeBroadband.provider === 'MOONLINK' || homePowerOnline
                    ? 'Connected to Home Wi-Fi'
                    : 'Waiting for Home Power / Solar / Generator'
                  : 'Available when at Home'}
            </div>
          </div>
        )}
        {(['FIBER2', 'MOONLINK'] as HomeBroadbandProvider[]).map((pid) => {
          const plan = HOME_BROADBAND_PLANS[pid];
          const isRenewal = homeBroadband.provider === pid;
          const cost = isRenewal ? plan.renewalMonthlyNaira : plan.setupAndMonthlyNaira;
          return (
            <div key={pid} className="rounded-2xl bg-white border border-slate-200 p-3 space-y-1.5 shadow-sm">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  {pid === 'MOONLINK' ? (
                    <SatelliteDish className="w-4 h-4 text-sky-600" />
                  ) : (
                    <Router className="w-4 h-4 text-emerald-600" />
                  )}
                  <div>
                    <div className="text-xs font-bold text-slate-900">{plan.name}</div>
                    <div className="text-[10px] text-slate-500">{plan.monthlyCapGb} GB / 30 days</div>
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
                  className="px-3 py-1.5 rounded-xl bg-sky-500 hover:bg-sky-600 text-white text-[11px] font-bold cursor-pointer"
                >
                  {isRenewal ? 'Renew' : 'Install'} · ₦{cost.toLocaleString()}
                </button>
              </div>
              <p className="text-[11px] text-slate-600 leading-snug">{plan.description}</p>
            </div>
          );
        })}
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
        title="No Internet Data"
        description="Qcash requires an active data bundle or Home Wi-Fi."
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
    <div className="space-y-3 text-slate-900 pb-6">
      <div className="rounded-2xl bg-gradient-to-br from-orange-50 via-white to-amber-50 border border-orange-200 p-3.5 shadow-sm">
        <div className="flex items-center justify-between gap-2">
          <div>
            <div className="text-[10px] font-bold uppercase tracking-wide text-orange-600">Qcash Loans</div>
            <div className="text-base font-extrabold text-slate-900">Quick Cash (50% / 7 Days)</div>
          </div>
          <div className="text-right text-[11px] font-bold">
            <div className="text-slate-800">Tier {qcashState.unlockedTier}/6</div>
            <div className={qcashCapHit ? 'text-rose-600' : 'text-emerald-600'}>
              {loansThisMonth}/{QCASH_MONTHLY_LOAN_LIMIT} this mo
            </div>
          </div>
        </div>
        {qcashState.creditFrozen && (
          <div className="mt-2 rounded-xl bg-rose-50 border border-rose-200 px-2.5 py-1.5 text-[11px] font-semibold text-rose-700 flex items-center gap-1.5">
            <ShieldAlert className="w-4 h-4 shrink-0" />
            Credit frozen due to overdue loan. Repay to unlock.
          </div>
        )}
      </div>

      {!qcashState.verifiedNumber ? (
        <div className="rounded-2xl bg-white border border-orange-200 p-3.5 space-y-2 shadow-sm">
          <div className="text-xs font-bold text-slate-900">Verify Phone Number First</div>
          <p className="text-xs text-slate-600">
            Link SIM ({myPhoneNumber}) to unlock Tier 1 loans (₦10,000 borrow / ₦15,000 repay in 7 days).
          </p>
          <button
            onClick={onVerifyNumber}
            className="w-full py-2.5 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-xs font-bold cursor-pointer"
          >
            Verify {myPhoneNumber}
          </button>
        </div>
      ) : null}

      {msg && (
        <div
          className={`rounded-xl px-3 py-2 text-xs font-semibold border ${
            msg.tone === 'ok'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-orange-50 border-orange-200 text-orange-800'
          }`}
        >
          {msg.text}
        </div>
      )}

      {active && (
        <div className="rounded-2xl bg-white border border-orange-300 p-3.5 space-y-2.5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold text-orange-700">Active Loan · Tier {active.tier}</span>
            <span
              className={`px-2 py-0.5 rounded-lg text-[10px] font-bold ${
                daysLeft < 0 ? 'bg-rose-500 text-white' : 'bg-orange-100 text-orange-800'
              }`}
            >
              {daysLeft < 0 ? `${Math.abs(daysLeft)}d Overdue` : `Due in ${daysLeft}d`}
            </span>
          </div>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="rounded-xl bg-slate-50 border border-slate-100 p-2">
              <div className="text-[10px] text-slate-500">Borrowed</div>
              <div className="font-extrabold text-slate-900">₦{active.principalNaira.toLocaleString()}</div>
            </div>
            <div className="rounded-xl bg-orange-50 border border-orange-100 p-2">
              <div className="text-[10px] text-slate-600">Total Due</div>
              <div className="font-extrabold text-orange-700">₦{remainingDue.toLocaleString()}</div>
            </div>
          </div>
          <div className="flex gap-1.5 text-[11px]">
            <button
              onClick={() => setUseBank(true)}
              className={`flex-1 py-1.5 rounded-lg font-bold cursor-pointer border ${
                useBank ? 'bg-emerald-500 border-emerald-500 text-white' : 'bg-slate-50 border-slate-200 text-slate-700'
              }`}
            >
              Bank (₦{bankBalanceNaira.toLocaleString()})
            </button>
            <button
              onClick={() => setUseBank(false)}
              className={`flex-1 py-1.5 rounded-lg font-bold cursor-pointer border ${
                !useBank ? 'bg-orange-500 border-orange-500 text-white' : 'bg-slate-50 border-slate-200 text-slate-700'
              }`}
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
            className="w-full py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Coins className="w-4 h-4" /> Repay ₦{remainingDue.toLocaleString()}
          </button>
        </div>
      )}

      <div className="space-y-2">
        <div className="text-[11px] font-bold uppercase tracking-wide text-slate-500">Loan Tiers</div>
        {QCASH_TIERS.map((spec) => {
          const unlocked = Boolean(qcashState.verifiedNumber) && qcashState.unlockedTier >= spec.tier;
          const canBorrow = unlocked && !active && !qcashState.creditFrozen && !qcashCapHit;
          return (
            <div
              key={spec.tier}
              className={`rounded-xl border p-2.5 flex items-center justify-between gap-2 ${
                unlocked ? 'bg-white border-slate-200 shadow-sm' : 'bg-slate-100 border-slate-200 opacity-70'
              }`}
            >
              <div>
                <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900">
                  {unlocked ? <Unlock className="w-3.5 h-3.5 text-emerald-600" /> : <Lock className="w-3.5 h-3.5 text-slate-400" />}
                  {spec.label}
                </div>
                <div className="text-[11px] text-orange-600 font-bold">
                  Borrow ₦{spec.borrowNaira.toLocaleString()} → Repay ₦{spec.repayNaira.toLocaleString()}
                </div>
                <div className="text-[10px] text-slate-500">{spec.requirement}</div>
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
                className="shrink-0 px-3 py-2 rounded-xl bg-orange-500 hover:bg-orange-600 disabled:bg-slate-200 disabled:text-slate-400 text-white text-[11px] font-bold cursor-pointer"
              >
                {active?.tier === spec.tier ? 'Active' : qcashCapHit ? 'Limit Hit' : unlocked ? 'Borrow' : 'Locked'}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};
