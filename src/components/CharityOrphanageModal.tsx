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

export const CHARITY_MONTHLY_TIERS = [
  { id: 'ch-100k', name: 'Makoko Children Hope Home', amount: 100_000, karmaGain: 5 },
  { id: 'ch-250k', name: 'Surulere Little Angels Home', amount: 250_000, karmaGain: 8 },
  { id: 'ch-500k', name: 'Yaba Youth Scholarship Trust', amount: 500_000, karmaGain: 12 },
  { id: 'ch-1m', name: 'Lagos Island Street Kids Fund', amount: 1_000_000, karmaGain: 16 },
  { id: 'ch-2.5m', name: 'Eko Community Health Drive', amount: 2_500_000, karmaGain: 22 },
  { id: 'ch-5m', name: 'Mainland Housing Relief Fund', amount: 5_000_000, karmaGain: 30 },
  { id: 'ch-10m', name: 'Grand Lagos Philanthropy Trust', amount: 10_000_000, karmaGain: 40 },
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

  const currentMonth = Math.floor((Math.max(1, dayNumber) - 1) / 30);
  const lastMonth = lastCharityDay > 0 ? Math.floor((lastCharityDay - 1) / 30) : -1;
  const alreadyDonatedThisMonth = lastMonth === currentMonth;

  return (
    <div
      className="fixed inset-0 z-[145] bg-slate-950/85 backdrop-blur-sm flex items-center justify-center p-3"
      onPointerDown={(e) => e.stopPropagation()}
    >
      <div className="w-full max-w-md rounded-2xl bg-slate-900 border border-emerald-400/35 shadow-2xl overflow-hidden text-white max-h-[90dvh] flex flex-col">
        <div className="px-4 py-3 bg-gradient-to-r from-emerald-700/40 to-slate-900 border-b border-white/10 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2">
            <Heart className="w-5 h-5 text-emerald-400" />
            <div>
              <div className="text-sm font-black tracking-wide">CHARITY GIVING</div>
              <div className="text-[10px] text-emerald-200/80 font-mono">
                Karma: {karmaScore >= 0 ? `+${karmaScore}` : karmaScore} · Monthly Tiers (₦100k – ₦10M)
              </div>
            </div>
          </div>
          <button type="button" onClick={onClose} className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 space-y-3 overflow-y-auto">
          <div className="p-2.5 rounded-xl bg-amber-950/40 border border-amber-400/30 text-[11px] text-amber-200 flex items-start gap-2">
            <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5 text-amber-400" />
            <span>
              Donate once per month from ₦100,000 up to ₦10,000,000 to uplift Lagos communities and restore your Karma score.
            </span>
          </div>

          <div className="space-y-2">
            {CHARITY_MONTHLY_TIERS.map((org) => (
              <div key={org.id} className="p-3 rounded-xl bg-slate-950 border border-white/10 flex items-center justify-between gap-2">
                <div>
                  <div className="text-xs font-bold text-white">{org.name}</div>
                  <div className="text-[10px] font-mono text-emerald-300">+{org.karmaGain} Karma · ₦{org.amount.toLocaleString()}/month</div>
                </div>
                <button
                  type="button"
                  disabled={alreadyDonatedThisMonth || bankBalanceNaira < org.amount}
                  onClick={() => {
                    const res = onDonateToOrphanage(org.amount, org.karmaGain, org.name);
                    setFeedback(res.msg);
                    if (res.ok) soundEngine.playCoin();
                  }}
                  className="px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 disabled:bg-slate-700 disabled:text-slate-400 text-slate-950 font-black text-[11px] cursor-pointer shrink-0"
                >
                  {alreadyDonatedThisMonth ? 'Donated' : 'Donate'}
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
