import React, { useMemo, useState } from 'react';
import {
  ShieldAlert,
  X,
  Users,
  CheckCircle2,
  XCircle,
  Terminal,
  Smartphone,
  SlidersHorizontal,
  Megaphone,
  Search,
  Download,
  RefreshCw,
} from 'lucide-react';
import { soundEngine } from '../audio/soundEngine';
import { SponsoredPhoneApp } from '../types/game';
import { BillboardAdminModal } from './BillboardAdminModal';

export interface SubmittedAdRecord {
  id: string;
  placementId: string;
  placementName: string;
  frameSizeLabel: string;
  imageDataUrl: string;
  priceNaira: number;
  paystackRef: string;
  status: 'PENDING_ADMIN_REVIEW' | 'APPROVED_LIVE' | 'REJECTED';
  submittedBy: string;
  createdAt: string;
}

export interface DeveloperModeModalProps {
  isOpen: boolean;
  onClose: () => void;
  playerName: string;
  walletNaira: number;
  bankBalanceNaira: number;
  usdBalance: number;
  onlinePlayers: Array<{ id: string; name: string; placeName?: string }>;
  submittedAds: SubmittedAdRecord[];
  onVerifyAd: (adId: string, approve: boolean) => void;
  onAdjustPlayerFunds: (deltaBankNaira: number, deltaUsd: number) => void;
  onUnlockIkoyiInviteDev?: () => void;
  sponsoredPhoneApps?: SponsoredPhoneApp[];
  onCreateSponsoredApp?: (app: Omit<SponsoredPhoneApp, 'id' | 'status'>) => void;
  onToggleSponsoredAppStatus?: (appId: string, status: SponsoredPhoneApp['status']) => void;
}

type AdminTab = 'GAME' | 'USERS' | 'ADS' | 'APPS';

export const DeveloperModeModal: React.FC<DeveloperModeModalProps> = ({
  isOpen,
  onClose,
  playerName,
  walletNaira,
  bankBalanceNaira,
  usdBalance,
  onlinePlayers,
  submittedAds,
  onVerifyAd,
  onAdjustPlayerFunds,
  onUnlockIkoyiInviteDev,
  sponsoredPhoneApps = [],
  onCreateSponsoredApp,
  onToggleSponsoredAppStatus,
}) => {
  const [tab, setTab] = useState<AdminTab>('GAME');
  const [userSearch, setUserSearch] = useState('');
  const [adFilter, setAdFilter] = useState<'ALL' | SubmittedAdRecord['status']>('ALL');
  const [customBankDelta, setCustomBankDelta] = useState('5000000');
  const [customUsdDelta, setCustomUsdDelta] = useState('10000');
  const [statusMsg, setStatusMsg] = useState('');
  const [showBillboardAdmin, setShowBillboardAdmin] = useState(false);

  const [bizName, setBizName] = useState('');
  const [bizIcon, setBizIcon] = useState('🛍️');
  const [bizTagline, setBizTagline] = useState('');
  const [bizUrl, setBizUrl] = useState('https://');
  const [bizContact, setBizContact] = useState('');
  const [bizPromo, setBizPromo] = useState('');
  const [bizPrice, setBizPrice] = useState('250000');

  const pendingAdsCount = useMemo(
    () => submittedAds.filter((a) => a.status === 'PENDING_ADMIN_REVIEW').length,
    [submittedAds]
  );

  const filteredOnlinePlayers = useMemo(() => {
    const q = userSearch.trim().toLowerCase();
    if (!q) return onlinePlayers;
    return onlinePlayers.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        (p.placeName || '').toLowerCase().includes(q) ||
        p.id.toLowerCase().includes(q)
    );
  }, [onlinePlayers, userSearch]);

  const filteredAds = useMemo(() => {
    if (adFilter === 'ALL') return submittedAds;
    return submittedAds.filter((a) => a.status === adFilter);
  }, [submittedAds, adFilter]);

  if (!isOpen) return null;

  const flash = (msg: string) => {
    setStatusMsg(msg);
    window.setTimeout(() => setStatusMsg((cur) => (cur === msg ? '' : cur)), 3500);
  };

  const handleExportLocalSave = () => {
    try {
      const payload: Record<string, string | null> = {};
      for (let i = 0; i < window.localStorage.length; i++) {
        const k = window.localStorage.key(i);
        if (k) payload[k] = window.localStorage.getItem(k);
      }
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `lag-xpress-admin-backup-${Date.now()}.json`;
      a.click();
      URL.revokeObjectURL(url);
      soundEngine.playUpgradeChime();
      flash('Exported local save backup JSON.');
    } catch {
      flash('Could not export save backup.');
    }
  };

  return (
    <>
      <div
        className="fixed inset-0 z-[160] bg-slate-950/92 backdrop-blur-md flex items-center justify-center p-3"
        onPointerDown={(e) => e.stopPropagation()}
      >
        <div className="w-full max-w-2xl rounded-2xl bg-slate-900 border border-rose-500/45 shadow-2xl overflow-hidden text-white max-h-[92dvh] flex flex-col">
          {/* Header */}
          <div className="px-4 py-3 bg-gradient-to-r from-rose-900/55 via-slate-900 to-amber-950/40 border-b border-white/10 flex items-center justify-between shrink-0">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-rose-500/20 border border-rose-400/40 flex items-center justify-center shrink-0">
                <Terminal className="w-5 h-5 text-rose-400" />
              </div>
              <div className="min-w-0">
                <div className="text-sm font-black tracking-wide truncate">
                  LAG XPRESS · MASTER ADMIN PANEL
                </div>
                <div className="text-[10px] text-rose-200/80 font-mono truncate">
                  10-Tap Secret Console · Game, Users, Billboards, Paystack Ads &amp; Biz Apps
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 cursor-pointer shrink-0"
              aria-label="Close Admin Panel"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Tab Bar */}
          <div className="p-2.5 grid grid-cols-4 gap-1.5 border-b border-white/10 bg-slate-950/60 shrink-0">
            <button
              type="button"
              onClick={() => setTab('GAME')}
              className={`py-2 rounded-xl text-[11px] font-bold cursor-pointer flex items-center justify-center gap-1 ${
                tab === 'GAME' ? 'bg-indigo-500 text-white' : 'bg-white/5 text-slate-300 hover:bg-white/10'
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>Game</span>
            </button>
            <button
              type="button"
              onClick={() => setTab('USERS')}
              className={`py-2 rounded-xl text-[11px] font-bold cursor-pointer flex items-center justify-center gap-1 ${
                tab === 'USERS' ? 'bg-rose-500 text-white' : 'bg-white/5 text-slate-300 hover:bg-white/10'
              }`}
            >
              <Users className="w-3.5 h-3.5" />
              <span>Users ({1 + onlinePlayers.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setTab('ADS')}
              className={`py-2 rounded-xl text-[11px] font-bold cursor-pointer flex items-center justify-center gap-1 ${
                tab === 'ADS' ? 'bg-amber-500 text-slate-950' : 'bg-white/5 text-slate-300 hover:bg-white/10'
              }`}
            >
              <ShieldAlert className="w-3.5 h-3.5" />
              <span>Ads ({pendingAdsCount})</span>
            </button>
            <button
              type="button"
              onClick={() => setTab('APPS')}
              className={`py-2 rounded-xl text-[11px] font-bold cursor-pointer flex items-center justify-center gap-1 ${
                tab === 'APPS' ? 'bg-emerald-400 text-slate-950' : 'bg-white/5 text-slate-300 hover:bg-white/10'
              }`}
            >
              <Smartphone className="w-3.5 h-3.5" />
              <span>Apps ({sponsoredPhoneApps.length})</span>
            </button>
          </div>

          {statusMsg && (
            <div className="px-4 py-1.5 bg-emerald-500/15 border-b border-emerald-400/30 text-[11px] font-bold text-emerald-300 shrink-0">
              {statusMsg}
            </div>
          )}

          {/* Body */}
          <div className="p-4 overflow-y-auto space-y-3 flex-1">
            {tab === 'GAME' && (
              <div className="space-y-3">
                {/* Summary KPIs */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  <div className="p-2.5 rounded-xl bg-slate-950 border border-white/10">
                    <div className="text-[10px] text-slate-400 uppercase font-mono">Cash</div>
                    <div className="text-xs font-black text-emerald-300 tabular-nums">₦{walletNaira.toLocaleString()}</div>
                  </div>
                  <div className="p-2.5 rounded-xl bg-slate-950 border border-white/10">
                    <div className="text-[10px] text-slate-400 uppercase font-mono">Bank</div>
                    <div className="text-xs font-black text-sky-300 tabular-nums">₦{bankBalanceNaira.toLocaleString()}</div>
                  </div>
                  <div className="p-2.5 rounded-xl bg-slate-950 border border-white/10">
                    <div className="text-[10px] text-slate-400 uppercase font-mono">USD</div>
                    <div className="text-xs font-black text-amber-300 tabular-nums">${usdBalance.toLocaleString()}</div>
                  </div>
                  <div className="p-2.5 rounded-xl bg-slate-950 border border-white/10">
                    <div className="text-[10px] text-slate-400 uppercase font-mono">Pending Ads</div>
                    <div className="text-xs font-black text-fuchsia-300 tabular-nums">{pendingAdsCount}</div>
                  </div>
                </div>

                {/* Economy Controls */}
                <div className="p-3 rounded-xl bg-slate-950 border border-white/10 space-y-2.5">
                  <div className="text-xs font-black text-indigo-300">Economy &amp; Progression Controls</div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playCoin();
                        onAdjustPlayerFunds(10_000_000, 0);
                        flash('Added +₦10,000,000 to Bank.');
                      }}
                      className="py-2 rounded-lg bg-emerald-600/30 hover:bg-emerald-600/50 border border-emerald-400/40 text-[10px] font-bold cursor-pointer"
                    >
                      +₦10M Bank
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playCoin();
                        onAdjustPlayerFunds(100_000_000, 0);
                        flash('Added +₦100,000,000 to Bank.');
                      }}
                      className="py-2 rounded-lg bg-emerald-600/20 hover:bg-emerald-600/40 border border-emerald-400/30 text-[10px] font-bold cursor-pointer"
                    >
                      +₦100M Bank
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playCoin();
                        onAdjustPlayerFunds(0, 100_000);
                        flash('Added +$100,000 USD.');
                      }}
                      className="py-2 rounded-lg bg-sky-600/30 hover:bg-sky-600/50 border border-sky-400/40 text-[10px] font-bold cursor-pointer"
                    >
                      +$100k USD
                    </button>
                    {onUnlockIkoyiInviteDev && (
                      <button
                        type="button"
                        onClick={() => {
                          soundEngine.playUpgradeChime();
                          onUnlockIkoyiInviteDev();
                          flash('Unlocked Ikoyi Estate & Balinko Bangote clearance.');
                        }}
                        className="py-2 rounded-lg bg-amber-500/30 hover:bg-amber-500/50 border border-amber-400/40 text-[10px] font-bold cursor-pointer"
                      >
                        Unlock Ikoyi
                      </button>
                    )}
                  </div>

                  {/* Custom Amount Inputs */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                    <div className="flex gap-1.5">
                      <input
                        type="number"
                        value={customBankDelta}
                        onChange={(e) => setCustomBankDelta(e.target.value)}
                        placeholder="Custom Bank ±₦"
                        className="flex-1 min-w-0 px-2.5 py-1.5 rounded-lg bg-slate-900 border border-white/15 text-xs font-mono"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const v = Math.round(Number(customBankDelta) || 0);
                          if (!v) return;
                          onAdjustPlayerFunds(v, 0);
                          soundEngine.playCoin();
                          flash(`Adjusted Bank by ${v >= 0 ? '+' : ''}₦${v.toLocaleString()}.`);
                        }}
                        className="px-3 py-1.5 rounded-lg bg-indigo-500 hover:bg-indigo-400 text-[10px] font-black cursor-pointer shrink-0"
                      >
                        Apply ₦
                      </button>
                    </div>
                    <div className="flex gap-1.5">
                      <input
                        type="number"
                        value={customUsdDelta}
                        onChange={(e) => setCustomUsdDelta(e.target.value)}
                        placeholder="Custom USD ±$"
                        className="flex-1 min-w-0 px-2.5 py-1.5 rounded-lg bg-slate-900 border border-white/15 text-xs font-mono"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const v = Math.round(Number(customUsdDelta) || 0);
                          if (!v) return;
                          onAdjustPlayerFunds(0, v);
                          soundEngine.playCoin();
                          flash(`Adjusted USD by ${v >= 0 ? '+' : ''}$${v.toLocaleString()}.`);
                        }}
                        className="px-3 py-1.5 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 text-[10px] font-black cursor-pointer shrink-0"
                      >
                        Apply $
                      </button>
                    </div>
                  </div>
                </div>

                {/* System & Diagnostics Tools */}
                <div className="p-3 rounded-xl bg-slate-950 border border-white/10 space-y-2">
                  <div className="text-xs font-black text-cyan-300">System &amp; Tools</div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setShowBillboardAdmin(true)}
                      className="py-2 px-3 rounded-lg bg-fuchsia-500/20 hover:bg-fuchsia-500/35 border border-fuchsia-400/40 text-[11px] font-bold text-fuchsia-200 flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Megaphone className="w-3.5 h-3.5" />
                      <span>Manage Billboards &amp; Toll Ads</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        try {
                          window.dispatchEvent(new CustomEvent('lagos-toggle-dev-diagnostics'));
                          flash('Toggled 3D Stream Diagnostics Overlay.');
                        } catch {}
                      }}
                      className="py-2 px-3 rounded-lg bg-cyan-500/20 hover:bg-cyan-500/35 border border-cyan-400/40 text-[11px] font-bold text-cyan-200 cursor-pointer"
                    >
                      Toggle 3D Diagnostics (Ctrl+Shift+D)
                    </button>
                    <button
                      type="button"
                      onClick={handleExportLocalSave}
                      className="py-2 px-3 rounded-lg bg-slate-800 hover:bg-slate-700 border border-white/15 text-[11px] font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Export Save Backup (.json)</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => window.location.reload()}
                      className="py-2 px-3 rounded-lg bg-amber-500/20 hover:bg-amber-500/35 border border-amber-400/40 text-[11px] font-bold text-amber-200 flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      <span>Reload Lag Xpress</span>
                    </button>
                  </div>
                </div>
              </div>
            )}

            {tab === 'USERS' && (
              <div className="space-y-3">
                <div className="p-3 rounded-xl bg-slate-950 border border-white/10 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-black text-amber-300">Active Local Profile: {playerName}</span>
                    <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-[10px] font-mono text-emerald-300 font-bold">
                      ADMIN / LOCAL
                    </span>
                  </div>
                  <div className="text-[11px] font-mono text-slate-300">
                    Cash: ₦{walletNaira.toLocaleString()} · Bank: ₦{bankBalanceNaira.toLocaleString()} · USD: ${usdBalance.toLocaleString()}
                  </div>
                </div>

                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    value={userSearch}
                    onChange={(e) => setUserSearch(e.target.value)}
                    placeholder="Search online players by name, ID, or location..."
                    className="w-full pl-8 pr-3 py-2 rounded-xl bg-slate-950 border border-white/15 text-xs"
                  />
                </div>

                <div className="space-y-1.5">
                  <div className="text-[10px] uppercase font-bold text-slate-400">
                    Online Players ({filteredOnlinePlayers.length} / {onlinePlayers.length})
                  </div>
                  {filteredOnlinePlayers.length === 0 ? (
                    <div className="p-3 rounded-xl bg-slate-950 border border-white/10 text-xs text-slate-400">
                      {onlinePlayers.length === 0
                        ? 'No remote online players currently in active sector room.'
                        : 'No players matched your search.'}
                    </div>
                  ) : (
                    filteredOnlinePlayers.map((p) => (
                      <div
                        key={p.id}
                        className="p-2.5 rounded-xl bg-slate-950 border border-white/10 flex items-center justify-between gap-2 text-xs"
                      >
                        <div className="min-w-0">
                          <div className="font-bold text-white truncate">{p.name}</div>
                          <div className="text-[10px] font-mono text-slate-400 truncate">ID: {p.id}</div>
                        </div>
                        <span className="text-[10px] font-mono text-sky-300 shrink-0">{p.placeName || 'Lagos'}</span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}

            {tab === 'ADS' && (
              <div className="space-y-3">
                <div className="p-3 rounded-xl bg-fuchsia-950/35 border border-fuchsia-500/40 flex items-center justify-between gap-3">
                  <div>
                    <div className="text-xs font-black text-fuchsia-200">Toll Gate &amp; Highway Billboard Ads</div>
                    <div className="text-[10px] text-fuchsia-200/75">
                      Upload/edit custom ad banners for Lekki Toll Gate, 3rd Mainland &amp; bus stops.
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowBillboardAdmin(true)}
                    className="px-3 py-2 rounded-xl bg-fuchsia-500 hover:bg-fuchsia-400 text-slate-950 text-[11px] font-black shrink-0 cursor-pointer flex items-center gap-1.5"
                  >
                    <Megaphone className="w-3.5 h-3.5" />
                    <span>Open Manager</span>
                  </button>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {(['ALL', 'PENDING_ADMIN_REVIEW', 'APPROVED_LIVE', 'REJECTED'] as const).map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setAdFilter(st)}
                      className={`px-2.5 py-1 rounded-lg text-[10px] font-bold cursor-pointer ${
                        adFilter === st ? 'bg-amber-400 text-slate-950' : 'bg-white/5 text-slate-300 hover:bg-white/10'
                      }`}
                    >
                      {st === 'ALL'
                        ? `All (${submittedAds.length})`
                        : st === 'PENDING_ADMIN_REVIEW'
                        ? `Pending (${pendingAdsCount})`
                        : st === 'APPROVED_LIVE'
                        ? 'Live'
                        : 'Rejected'}
                    </button>
                  ))}
                </div>

                {filteredAds.length === 0 ? (
                  <div className="p-4 rounded-xl bg-slate-950 border border-white/10 text-xs text-slate-400 text-center">
                    No Paystack ad submissions matching this filter.
                  </div>
                ) : (
                  filteredAds.map((ad) => (
                    <div key={ad.id} className="p-3 rounded-xl bg-slate-950 border border-white/10 space-y-2">
                      <div className="flex items-center justify-between text-xs gap-2">
                        <span className="font-black text-amber-300 truncate">
                          {ad.placementName} ({ad.frameSizeLabel})
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold shrink-0 ${
                            ad.status === 'APPROVED_LIVE'
                              ? 'bg-emerald-500/20 text-emerald-300'
                              : ad.status === 'REJECTED'
                              ? 'bg-rose-500/20 text-rose-300'
                              : 'bg-amber-500/20 text-amber-300'
                          }`}
                        >
                          {ad.status}
                        </span>
                      </div>
                      <img
                        src={ad.imageDataUrl}
                        alt={ad.placementName}
                        className="w-full h-24 object-contain rounded-lg bg-black border border-white/10"
                      />
                      <div className="text-[10px] font-mono text-slate-400">
                        Paystack Ref: {ad.paystackRef} · ₦{ad.priceNaira.toLocaleString()} · By {ad.submittedBy}
                      </div>
                      {ad.status === 'PENDING_ADMIN_REVIEW' && (
                        <div className="grid grid-cols-2 gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              soundEngine.playCoin();
                              onVerifyAd(ad.id, true);
                              flash(`Approved ad "${ad.placementName}" — now live!`);
                            }}
                            className="py-1.5 rounded-lg bg-emerald-500 text-slate-950 font-black text-xs flex items-center justify-center gap-1 cursor-pointer"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" /> Verify &amp; Approve
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              soundEngine.playHorn(false);
                              onVerifyAd(ad.id, false);
                              flash(`Rejected ad "${ad.placementName}".`);
                            }}
                            className="py-1.5 rounded-lg bg-rose-600 text-white font-black text-xs flex items-center justify-center gap-1 cursor-pointer"
                          >
                            <XCircle className="w-3.5 h-3.5" /> Reject
                          </button>
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            )}

            {tab === 'APPS' && (
              <div className="space-y-3">
                <div className="p-3 rounded-xl bg-slate-950 border border-emerald-500/35 space-y-2">
                  <div className="text-xs font-black text-emerald-300">📱 Add Paid Real-Business Phone App</div>
                  <div className="grid grid-cols-4 gap-1.5">
                    <input
                      value={bizIcon}
                      onChange={(e) => setBizIcon(e.target.value)}
                      maxLength={4}
                      placeholder="Icon"
                      className="col-span-1 px-2 py-1.5 rounded-lg bg-slate-900 border border-white/15 text-xs text-center"
                    />
                    <input
                      value={bizName}
                      onChange={(e) => setBizName(e.target.value)}
                      placeholder="Business App Name"
                      className="col-span-3 px-2.5 py-1.5 rounded-lg bg-slate-900 border border-white/15 text-xs"
                    />
                  </div>
                  <input
                    value={bizTagline}
                    onChange={(e) => setBizTagline(e.target.value)}
                    placeholder="Short tagline / offer (e.g. 20% off suya & drinks)"
                    className="w-full px-2.5 py-1.5 rounded-lg bg-slate-900 border border-white/15 text-xs"
                  />
                  <input
                    value={bizUrl}
                    onChange={(e) => setBizUrl(e.target.value)}
                    placeholder="https://real-business-link.com"
                    className="w-full px-2.5 py-1.5 rounded-lg bg-slate-900 border border-white/15 text-xs"
                  />
                  <div className="grid grid-cols-3 gap-1.5">
                    <input
                      value={bizContact}
                      onChange={(e) => setBizContact(e.target.value)}
                      placeholder="WhatsApp / Tel"
                      className="px-2 py-1.5 rounded-lg bg-slate-900 border border-white/15 text-xs"
                    />
                    <input
                      value={bizPromo}
                      onChange={(e) => setBizPromo(e.target.value)}
                      placeholder="Promo Code"
                      className="px-2 py-1.5 rounded-lg bg-slate-900 border border-white/15 text-xs"
                    />
                    <input
                      value={bizPrice}
                      onChange={(e) => setBizPrice(e.target.value)}
                      placeholder="Fee ₦"
                      className="px-2 py-1.5 rounded-lg bg-slate-900 border border-white/15 text-xs"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      if (!bizName.trim() || !onCreateSponsoredApp) return;
                      soundEngine.playUpgradeChime();
                      onCreateSponsoredApp({
                        name: bizName.trim(),
                        icon: bizIcon.trim() || '🏪',
                        accentColor: '#10b981',
                        tagline: bizTagline.trim() || 'Official Lagos Partner App',
                        businessUrl: bizUrl.trim() || 'https://example.com',
                        whatsappOrContact: bizContact.trim(),
                        promoCode: bizPromo.trim(),
                        pricePaidNaira: Math.max(0, Number(bizPrice) || 250000),
                      });
                      setBizName('');
                      setBizTagline('');
                      setBizContact('');
                      setBizPromo('');
                      flash('Published paid business app to EyeOS phone.');
                    }}
                    className="w-full py-2 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-black text-xs cursor-pointer"
                  >
                    + Publish Paid Business App to EyeOS Phone
                  </button>
                </div>
                {sponsoredPhoneApps.map((app) => (
                  <div
                    key={app.id}
                    className="p-2.5 rounded-xl bg-slate-950 border border-white/10 flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-black truncate">
                        {app.icon} {app.name}{' '}
                        <span className="text-[10px] text-emerald-300">({app.status})</span>
                      </div>
                      <div className="text-[10px] text-slate-400 truncate">
                        {app.businessUrl} · ₦{app.pricePaidNaira.toLocaleString()}
                      </div>
                    </div>
                    {onToggleSponsoredAppStatus && (
                      <button
                        type="button"
                        onClick={() =>
                          onToggleSponsoredAppStatus(
                            app.id,
                            app.status === 'APPROVED_LIVE' ? 'REJECTED' : 'APPROVED_LIVE'
                          )
                        }
                        className="px-2 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-[10px] font-bold shrink-0 cursor-pointer"
                      >
                        {app.status === 'APPROVED_LIVE' ? 'Disable' : 'Publish'}
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {showBillboardAdmin && (
        <BillboardAdminModal
          isOpen={showBillboardAdmin}
          onClose={() => setShowBillboardAdmin(false)}
        />
      )}
    </>
  );
};
