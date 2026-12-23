import React, { useState } from 'react';
import { ShieldAlert, X, Users, CheckCircle2, XCircle, Terminal, Smartphone } from 'lucide-react';
import { soundEngine } from '../audio/soundEngine';
import { SponsoredPhoneApp } from '../types/game';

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
  const [tab, setTab] = useState<'PLAYERS' | 'ADS' | 'APPS'>('PLAYERS');
  const [bizName, setBizName] = useState('');
  const [bizIcon, setBizIcon] = useState('🛍️');
  const [bizTagline, setBizTagline] = useState('');
  const [bizUrl, setBizUrl] = useState('https://');
  const [bizContact, setBizContact] = useState('');
  const [bizPromo, setBizPromo] = useState('');
  const [bizPrice, setBizPrice] = useState('250000');
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[160] bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-3"
      onPointerDown={(e) => e.stopPropagation()}
    >
      <div className="w-full max-w-lg rounded-2xl bg-slate-900 border border-rose-500/45 shadow-2xl overflow-hidden text-white max-h-[90dvh] flex flex-col">
        <div className="px-4 py-3 bg-gradient-to-r from-rose-900/50 to-slate-900 border-b border-white/10 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2">
            <Terminal className="w-5 h-5 text-rose-400" />
            <div>
              <div className="text-sm font-black tracking-wide">DEVELOPER MODE · ADMIN CONSOLE</div>
              <div className="text-[10px] text-rose-200/80 font-mono">
                10-Tap Easter Egg · Offline/Online Players &amp; Paystack Ad Verification
              </div>
            </div>
          </div>
          <button type="button" onClick={onClose} className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-2.5 flex gap-2 border-b border-white/10 bg-slate-950/50 shrink-0">
          <button
            type="button"
            onClick={() => setTab('PLAYERS')}
            className={`flex-1 py-1.5 rounded-xl text-xs font-bold cursor-pointer flex items-center justify-center gap-1.5 ${
              tab === 'PLAYERS' ? 'bg-rose-500 text-white' : 'bg-white/5 text-slate-300'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            Players ({1 + onlinePlayers.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('ADS')}
            className={`flex-1 py-1.5 rounded-xl text-xs font-bold cursor-pointer flex items-center justify-center gap-1.5 ${
              tab === 'ADS' ? 'bg-amber-500 text-slate-950' : 'bg-white/5 text-slate-300'
            }`}
          >
            <ShieldAlert className="w-3.5 h-3.5" />
            Ads ({submittedAds.filter((a) => a.status === 'PENDING_ADMIN_REVIEW').length})
          </button>
          <button
            type="button"
            onClick={() => setTab('APPS')}
            className={`flex-1 py-1.5 rounded-xl text-xs font-bold cursor-pointer flex items-center justify-center gap-1.5 ${
              tab === 'APPS' ? 'bg-emerald-400 text-slate-950' : 'bg-white/5 text-slate-300'
            }`}
          >
            <Smartphone className="w-3.5 h-3.5" />
            Biz Apps ({sponsoredPhoneApps.length})
          </button>
        </div>

        <div className="p-4 overflow-y-auto space-y-3">
          {tab === 'PLAYERS' ? (
            <>
              <div className="p-3 rounded-xl bg-slate-950 border border-white/10 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-black text-amber-300">Offline Local Profile: {playerName}</span>
                  <span className="text-[10px] font-mono text-emerald-300">LOCAL SAVE</span>
                </div>
                <div className="text-[11px] font-mono text-slate-300">
                  Cash: ₦{walletNaira.toLocaleString()} · Bank: ₦{bankBalanceNaira.toLocaleString()} · USD: ${usdBalance.toLocaleString()}
                </div>
                <div className="grid grid-cols-3 gap-1.5 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playCoin();
                      onAdjustPlayerFunds(10_000_000, 0);
                    }}
                    className="py-1.5 rounded-lg bg-emerald-600/30 hover:bg-emerald-600/50 border border-emerald-400/40 text-[10px] font-bold cursor-pointer"
                  >
                    +₦10M Bank
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playCoin();
                      onAdjustPlayerFunds(0, 100_000);
                    }}
                    className="py-1.5 rounded-lg bg-sky-600/30 hover:bg-sky-600/50 border border-sky-400/40 text-[10px] font-bold cursor-pointer"
                  >
                    +$100k USD
                  </button>
                  {onUnlockIkoyiInviteDev && (
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playUpgradeChime();
                        onUnlockIkoyiInviteDev();
                      }}
                      className="py-1.5 rounded-lg bg-amber-500/30 hover:bg-amber-500/50 border border-amber-400/40 text-[10px] font-bold cursor-pointer"
                    >
                      Unlock Ikoyi
                    </button>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    try {
                      window.dispatchEvent(new CustomEvent('lagos-toggle-dev-diagnostics'));
                    } catch {}
                  }}
                  className="w-full py-1.5 rounded-lg bg-cyan-500/20 hover:bg-cyan-500/35 border border-cyan-400/40 text-[10px] font-bold text-cyan-200 cursor-pointer"
                >
                  Toggle 3D Stream Diagnostics Overlay (Ctrl+Shift+D)
                </button>
              </div>

              <div className="space-y-1.5">
                <div className="text-[10px] uppercase font-bold text-slate-400">
                  Online Players Connected ({onlinePlayers.length})
                </div>
                {onlinePlayers.length === 0 ? (
                  <div className="p-3 rounded-xl bg-slate-950 border border-white/10 text-xs text-slate-400">
                    No remote online players currently in active sector room.
                  </div>
                ) : (
                  onlinePlayers.map((p) => (
                    <div key={p.id} className="p-2.5 rounded-xl bg-slate-950 border border-white/10 flex items-center justify-between text-xs">
                      <span className="font-bold text-white">{p.name}</span>
                      <span className="text-[10px] font-mono text-sky-300">{p.placeName || 'Lagos'}</span>
                    </div>
                  ))
                )}
              </div>
            </>
          ) : tab === 'APPS' ? (
            <div className="space-y-3">
              <div className="p-3 rounded-xl bg-slate-950 border border-emerald-500/35 space-y-2">
                <div className="text-xs font-black text-emerald-300">📱 Add Paid Real-Business Phone App</div>
                <div className="grid grid-cols-4 gap-1.5">
                  <input value={bizIcon} onChange={(e) => setBizIcon(e.target.value)} maxLength={4} placeholder="Icon" className="col-span-1 px-2 py-1.5 rounded-lg bg-slate-900 border border-white/15 text-xs text-center" />
                  <input value={bizName} onChange={(e) => setBizName(e.target.value)} placeholder="Business App Name" className="col-span-3 px-2.5 py-1.5 rounded-lg bg-slate-900 border border-white/15 text-xs" />
                </div>
                <input value={bizTagline} onChange={(e) => setBizTagline(e.target.value)} placeholder="Short tagline / offer (e.g. 20% off suya & drinks)" className="w-full px-2.5 py-1.5 rounded-lg bg-slate-900 border border-white/15 text-xs" />
                <input value={bizUrl} onChange={(e) => setBizUrl(e.target.value)} placeholder="https://real-business-link.com" className="w-full px-2.5 py-1.5 rounded-lg bg-slate-900 border border-white/15 text-xs" />
                <div className="grid grid-cols-3 gap-1.5">
                  <input value={bizContact} onChange={(e) => setBizContact(e.target.value)} placeholder="WhatsApp / Tel" className="px-2 py-1.5 rounded-lg bg-slate-900 border border-white/15 text-xs" />
                  <input value={bizPromo} onChange={(e) => setBizPromo(e.target.value)} placeholder="Promo Code" className="px-2 py-1.5 rounded-lg bg-slate-900 border border-white/15 text-xs" />
                  <input value={bizPrice} onChange={(e) => setBizPrice(e.target.value)} placeholder="Fee ₦" className="px-2 py-1.5 rounded-lg bg-slate-900 border border-white/15 text-xs" />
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
                  }}
                  className="w-full py-2 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-black text-xs cursor-pointer"
                >
                  + Publish Paid Business App to EyeOS Phone
                </button>
              </div>
              {sponsoredPhoneApps.map((app) => (
                <div key={app.id} className="p-2.5 rounded-xl bg-slate-950 border border-white/10 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-xs font-black truncate">{app.icon} {app.name} <span className="text-[10px] text-emerald-300">({app.status})</span></div>
                    <div className="text-[10px] text-slate-400 truncate">{app.businessUrl} · ₦{app.pricePaidNaira.toLocaleString()}</div>
                  </div>
                  {onToggleSponsoredAppStatus && (
                    <button
                      type="button"
                      onClick={() => onToggleSponsoredAppStatus(app.id, app.status === 'APPROVED_LIVE' ? 'REJECTED' : 'APPROVED_LIVE')}
                      className="px-2 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-[10px] font-bold shrink-0 cursor-pointer"
                    >
                      {app.status === 'APPROVED_LIVE' ? 'Disable' : 'Publish'}
                    </button>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="space-y-2.5">
              {submittedAds.length === 0 ? (
                <div className="p-4 rounded-xl bg-slate-950 border border-white/10 text-xs text-slate-400 text-center">
                  No Paystack ad submissions pending admin verification.
                </div>
              ) : (
                submittedAds.map((ad) => (
                  <div key={ad.id} className="p-3 rounded-xl bg-slate-950 border border-white/10 space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-black text-amber-300">{ad.placementName} ({ad.frameSizeLabel})</span>
                      <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${
                        ad.status === 'APPROVED_LIVE' ? 'bg-emerald-500/20 text-emerald-300' : ad.status === 'REJECTED' ? 'bg-rose-500/20 text-rose-300' : 'bg-amber-500/20 text-amber-300'
                      }`}>
                        {ad.status}
                      </span>
                    </div>
                    <img src={ad.imageDataUrl} alt={ad.placementName} className="w-full h-24 object-contain rounded-lg bg-black border border-white/10" />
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
        </div>
      </div>
    </div>
  );
};
