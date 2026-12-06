import React, { useEffect } from 'react';
import { PhoneCall, PhoneOff, Sparkles, Truck } from 'lucide-react';
import { soundEngine } from '../audio/soundEngine';

interface IncomingCallModalProps {
  isOpen: boolean;
  playerName: string;
  totalCashNaira: number;
  onAnswerCall: () => void;
  onDismissLater: () => void;
}

export const IncomingCallModal: React.FC<IncomingCallModalProps> = ({
  isOpen,
  playerName,
  totalCashNaira,
  onAnswerCall,
  onDismissLater,
}) => {
  useEffect(() => {
    if (!isOpen) return;
    const playRing = () => {
      try {
        soundEngine.playUpgradeChime();
      } catch {
        // ignore
      }
    };
    playRing();
    const interval = setInterval(playRing, 2400);
    return () => clearInterval(interval);
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[125] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-md rounded-3xl border-2 border-emerald-500/50 bg-zinc-950 overflow-hidden shadow-2xl">
        {/* Top Phone Header */}
        <div className="bg-gradient-to-b from-emerald-950/90 to-zinc-950 p-6 text-center border-b border-zinc-800">
          <div className="text-xs font-black uppercase tracking-[0.22em] text-emerald-400 mb-3">
            Incoming Call · Lagos GSM
          </div>

          <div className="w-20 h-20 mx-auto rounded-full bg-emerald-500/20 border-2 border-emerald-400 flex items-center justify-center text-4xl shadow-lg shadow-emerald-500/20 mb-3">
            🤝
          </div>

          <h3 className="text-xl font-black text-white">Brother Chinedu (Park Plug)</h3>
          <p className="text-xs text-zinc-400 mt-1">
            Bank Account Milestone: ₦{totalCashNaira.toLocaleString()} Saved
          </p>
        </div>

        {/* Urgent Preview */}
        <div className="p-6 space-y-5">
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4 space-y-2">
            <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-yellow-400">
              <Sparkles className="w-4 h-4" /> Urgent Update
            </div>
            <p className="text-sm text-zinc-100 leading-relaxed font-medium">
              &ldquo;Guy {playerName}, your Bank Account don hit ₦200k! Opportunity don show to upgrade enter Bus (Danfo).
              Finish your Keke trip and go home once you accept — I go park am at the Bus Stop!&rdquo;
            </p>
          </div>

          <div className="flex items-center gap-2 bg-emerald-950/40 border border-emerald-500/30 rounded-xl px-3.5 py-2.5 text-xs text-emerald-200">
            <Truck className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>Rustic Danfo Work &amp; Pay (₦7M Total · ₦200k Bank Down · ₦50k/wk) · Rent out old Keke ₦10k/wk</span>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-1">
            <button
              onClick={onDismissLater}
              className="py-3.5 px-4 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-zinc-300 font-bold text-sm flex items-center justify-center gap-2 transition cursor-pointer"
            >
              <PhoneOff className="w-4 h-4 text-red-400" />
              Later
            </button>
            <button
              onClick={onAnswerCall}
              className="py-3.5 px-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-black text-sm flex items-center justify-center gap-2 transition cursor-pointer shadow-lg shadow-emerald-500/25"
            >
              <PhoneCall className="w-4 h-4" />
              Answer Call
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
