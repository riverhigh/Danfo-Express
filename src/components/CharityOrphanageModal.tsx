import React, { useState } from 'react';
import { Heart, X, ShieldAlert } from 'lucide-react';
import { soundEngine } from '../audio/soundEngine';

export interface CharityOrphanageModalProps {
  isOpen: boolean;
  onClose: () => void;
  karmaScore: number;
  bankBalanceNaira: number;
  dayNumber: number;
  lastCharityDay: number;
  onDonateToOrphanage: (amountNaira: number, karmaGain: number, orgName: string) => { ok: boolean; msg: string };
}

const ORPHANAGES = [
  { id: 'o1', name: 'Makoko Children Hope Home', amount: 50_000, karmaGain: 6 },
  { id: 'o2', name: 'Surulere Little Angels Orphanage', amount: 250_000, karmaGain: 10 },
  { id: 'o3', name: 'Lagos Island Street Kids Foundation', amount: 1_000_000, karmaGain: 14 },
];

export const CharityOrphanageModal: React.FC<CharityOrphanageModalProps> = ({
  isOpen,
  onClose,
  karmaScore,
  bankBalanceNaira,
  dayNumber,
  lastCharityDay,
  onDonateToOrphanage,
}) => {
  const [feedback, setFeedback] = useState<string>('');
  if (!isOpen) return null;

  const alreadyDonatedToday = lastCharityDay === dayNumber;

  return (
    <div
      className="fixed inset-0 z-[145] bg-slate-950/85 backdrop-blur-sm flex items-center justify-center p-3"
      onPointerDown={(e) => e.stopPropagation()}
    >
      <div className="w-full max-w-md rounded-2xl bg-slate-900 border border-emerald-400/35 shadow-2xl overflow-hidden text-white">
        <div className="px-4 py-3 bg-gradient-to-r from-emerald-700/40 to-slate-900 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Heart className="w-5 h-5 text-emerald-400" />
            <div>
              <div className="text-sm font-black tracking-wide">CHARITY &amp; ORPHANAGE GIVING</div>
              <div className="text-[10px] text-emerald-200/80 font-mono">
                Karma: {karmaScore >= 0 ? `+${karmaScore}` : karmaScore} · 1 Donation / Day Cap
              </div>
            </div>
          </div>
          <button type="button" onClick={onClose} className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 space-y-3">
          <div className="p-2.5 rounded-xl bg-amber-950/40 border border-amber-400/30 text-[11px] text-amber-200 flex items-start gap-2">
            <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5 text-amber-400" />
            <span>
              Orphanage donations restore Karma more than Church prayer, but daily caps mean continuous crime sprees will still drag your Karma negative.
            </span>
          </div>

          <div className="space-y-2">
            {ORPHANAGES.map((org) => (
              <div key={org.id} className="p-3 rounded-xl bg-slate-950 border border-white/10 flex items-center justify-between gap-2">
                <div>
                  <div className="text-xs font-bold text-white">{org.name}</div>
                  <div className="text-[10px] font-mono text-emerald-300">+{org.karmaGain} Karma · ₦{org.amount.toLocaleString()}</div>
                </div>
                <button
                  type="button"
                  disabled={alreadyDonatedToday || bankBalanceNaira < org.amount}
                  onClick={() => {
                    const res = onDonateToOrphanage(org.amount, org.karmaGain, org.name);
                    setFeedback(res.msg);
                    if (res.ok) soundEngine.playCoin();
                  }}
                  className="px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 disabled:bg-slate-700 text-slate-950 font-black text-[11px] cursor-pointer shrink-0"
                >
                  {alreadyDonatedToday ? 'Done Today' : 'Donate'}
                </button>
              </div>
            ))}
          </div>

          {feedback && <div className="text-xs font-bold text-emerald-300 text-center">{feedback}</div>}
        </div>
      </div>
    </div>
  );
};
