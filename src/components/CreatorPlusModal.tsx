import React, { useState } from 'react';
import { Video, X, Sparkles, BookOpen, CheckCircle2 } from 'lucide-react';
import { soundEngine } from '../audio/soundEngine';

export interface CreatorPlusModalProps {
  isOpen: boolean;
  onClose: () => void;
  playerName: string;
  dayNumber: number;
  bankBalanceNaira: number;
  usdBalance: number;
  creatorGearOwned: boolean;
  creatorSubs: number;
  creatorPostsThisMonth: number;
  creatorMonthKey: number;
  wikiBioText: string;
  onBuyGear: () => void;
  onPostStream: (title: string) => void;
  onSaveWikiBio: (text: string) => void;
}

export const CreatorPlusModal: React.FC<CreatorPlusModalProps> = ({
  isOpen,
  onClose,
  playerName,
  dayNumber,
  bankBalanceNaira,
  usdBalance,
  creatorGearOwned,
  creatorSubs,
  creatorPostsThisMonth,
  creatorMonthKey,
  wikiBioText,
  onBuyGear,
  onPostStream,
  onSaveWikiBio,
}) => {
  const [tab, setTab] = useState<'STREAM' | 'WIKI'>('STREAM');
  const [title, setTitle] = useState('Day in the Life: Lagos Island Hustle');
  const [bioDraft, setBioDraft] = useState(
    wikiBioText || `${playerName} is a rising Lagos entrepreneur, driver, and mogul featured on Forbii.`
  );
  const [savedNotice, setSavedNotice] = useState(false);

  if (!isOpen) return null;

  const curMonth = Math.floor((Math.max(1, dayNumber) - 1) / 30);
  const postsUsed = creatorMonthKey === curMonth ? creatorPostsThisMonth : 0;
  const maxPosts = 6;
  const estPayoutUsd = Number(Math.max(0.05, creatorSubs / 200_000).toFixed(2));
  const gearCostNaira = 4_500_000;

  return (
    <div
      className="fixed inset-0 z-[140] bg-slate-950/85 backdrop-blur-sm flex items-center justify-center p-3"
      onPointerDown={(e) => e.stopPropagation()}
    >
      <div className="w-full max-w-md rounded-2xl bg-slate-900 border border-rose-400/35 shadow-2xl overflow-hidden text-white">
        <div className="px-4 py-3 bg-gradient-to-r from-rose-600/30 to-slate-900 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Video className="w-5 h-5 text-rose-400" />
            <div>
              <div className="text-sm font-black tracking-wide">CREATOR+ &amp; WIKI BIO</div>
              <div className="text-[10px] text-rose-200/80 font-mono">
                Stream to YTube · Max 6 posts/mo · ~$1 / 200k views
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-3 flex gap-2 border-b border-white/10 bg-slate-950/40">
          <button
            type="button"
            onClick={() => setTab('STREAM')}
            className={`flex-1 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
              tab === 'STREAM' ? 'bg-rose-500 text-white' : 'bg-white/5 text-slate-300'
            }`}
          >
            YTube Studio
          </button>
          <button
            type="button"
            onClick={() => setTab('WIKI')}
            className={`flex-1 py-1.5 rounded-xl text-xs font-bold cursor-pointer flex items-center justify-center gap-1 ${
              tab === 'WIKI' ? 'bg-sky-500 text-white' : 'bg-white/5 text-slate-300'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            Player Wiki Bio
          </button>
        </div>

        {tab === 'STREAM' ? (
          <div className="p-4 space-y-3">
            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="p-2.5 rounded-xl bg-slate-800/80 border border-white/10">
                <div className="text-[10px] text-slate-400 uppercase font-bold">Subs</div>
                <div className="text-sm font-black text-rose-300 tabular-nums">
                  {creatorSubs.toLocaleString()}
                </div>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-800/80 border border-white/10">
                <div className="text-[10px] text-slate-400 uppercase font-bold">Posts / Mo</div>
                <div className="text-sm font-black text-amber-300 tabular-nums">
                  {postsUsed}/{maxPosts}
                </div>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-800/80 border border-white/10">
                <div className="text-[10px] text-slate-400 uppercase font-bold">Est / Post</div>
                <div className="text-sm font-black text-emerald-300 tabular-nums">${estPayoutUsd}</div>
              </div>
            </div>

            {!creatorGearOwned ? (
              <div className="p-3.5 rounded-xl bg-slate-950 border border-rose-400/30 space-y-2">
                <div className="text-xs font-bold text-rose-200">Pro Streaming Rig Required</div>
                <p className="text-[11px] text-slate-300 leading-relaxed">
                  4K mirrorless cam, studio mic, acoustic foam, and dual capture monitors.
                  Cost: <strong className="text-amber-300">₦{gearCostNaira.toLocaleString()}</strong> (Bank).
                </p>
                <button
                  type="button"
                  disabled={bankBalanceNaira < gearCostNaira}
                  onClick={() => {
                    soundEngine.playCoin();
                    onBuyGear();
                  }}
                  className="w-full py-2.5 rounded-xl bg-rose-500 hover:bg-rose-400 disabled:bg-slate-700 text-white font-black text-xs cursor-pointer"
                >
                  Buy Creator+ Setup (₦{gearCostNaira.toLocaleString()})
                </button>
              </div>
            ) : (
              <div className="p-3.5 rounded-xl bg-slate-950 border border-white/10 space-y-2.5">
                <label className="block text-[10px] uppercase font-bold text-slate-400">
                  Stream / Video Title
                </label>
                <input
                  type="text"
                  maxLength={60}
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-white/15 text-xs text-white"
                />
                <button
                  type="button"
                  disabled={postsUsed >= maxPosts || !title.trim()}
                  onClick={() => {
                    soundEngine.playCoin();
                    onPostStream(title.trim());
                  }}
                  className="w-full py-2.5 rounded-xl bg-rose-500 hover:bg-rose-400 disabled:bg-slate-700 text-white font-black text-xs cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>
                    {postsUsed >= maxPosts
                      ? 'Monthly Cap Reached (6/6)'
                      : `Post Stream to YTube (+~$${estPayoutUsd})`}
                  </span>
                </button>
                <div className="text-[10px] text-slate-400 text-center">
                  USD Wallet: ${usdBalance.toLocaleString()}
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="p-4 space-y-3">
            <div className="p-3 rounded-xl bg-slate-950 border border-sky-400/25 space-y-2">
              <div className="text-xs font-black text-sky-300">LagosWiki — {playerName}</div>
              <textarea
                rows={4}
                maxLength={280}
                value={bioDraft}
                onChange={(e) => {
                  setBioDraft(e.target.value);
                  setSavedNotice(false);
                }}
                className="w-full p-2.5 rounded-xl bg-slate-900 border border-white/15 text-xs text-slate-100 leading-relaxed"
              />
              <button
                type="button"
                onClick={() => {
                  onSaveWikiBio(bioDraft.trim());
                  setSavedNotice(true);
                  soundEngine.playCoin();
                }}
                className="w-full py-2 rounded-xl bg-sky-500 hover:bg-sky-400 text-white font-bold text-xs cursor-pointer flex items-center justify-center gap-1.5"
              >
                {savedNotice ? (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Wiki Bio Saved</span>
                  </>
                ) : (
                  <span>Update LagosWiki Biography</span>
                )}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
