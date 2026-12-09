import React from 'react';
import { ShieldAlert, Laptop, Landmark, Newspaper, ArrowRight } from 'lucide-react';
import { EfccRaidRecord } from '../types/game';

interface EfccRaidModalProps {
  raid: EfccRaidRecord | null;
  onAcknowledge: () => void;
}

export const EfccRaidModal: React.FC<EfccRaidModalProps> = ({ raid, onAcknowledge }) => {
  if (!raid) return null;

  return (
    <div
      onPointerDown={(e) => e.stopPropagation()}
      onClick={(e) => e.stopPropagation()}
      className="fixed inset-0 z-[140] bg-stone-950/92 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5 pointer-events-auto"
    >
      <div className="w-full max-w-md bg-stone-900 border-2 border-rose-600 rounded-3xl shadow-2xl overflow-hidden flex flex-col">
        {/* Red-vest EFCC Header */}
        <div className="p-4 sm:p-5 bg-gradient-to-r from-rose-900 via-red-900 to-stone-900 border-b border-rose-500/40 flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-rose-600 border-2 border-white/60 flex items-center justify-center shrink-0 shadow-lg">
            <ShieldAlert className="w-7 h-7 text-white" />
          </div>
          <div>
            <div className="text-[10px] font-mono font-black uppercase tracking-wider text-rose-200">
              SPECIAL ENFORCEMENT OPERATION · LAGOS COMMAND
            </div>
            <h3 className="text-lg font-black font-['Bungee'] text-white leading-tight">
              EFCC LATE-NIGHT RAID!
            </h3>
          </div>
        </div>

        <div className="p-4 sm:p-5 space-y-4">
          <p className="text-xs sm:text-sm text-stone-200 leading-relaxed">
            Red-vest EFCC operatives stormed your apartment after digital trace spiked:{' '}
            <strong className="text-rose-300">{raid.reason}</strong>.
          </p>

          <div className="bg-stone-950 border border-stone-800 rounded-2xl p-3.5 space-y-2.5 text-xs font-mono">
            <div className="flex items-center justify-between gap-2">
              <span className="text-stone-400 flex items-center gap-1.5">
                <Laptop className="w-3.5 h-3.5 text-rose-400" />
                <span>Workstation &amp; Proxy Rig</span>
              </span>
              <span className="text-rose-400 font-bold">
                {raid.laptopSeized ? 'SEIZED AS EXHIBIT' : 'CONFISCATED'}
              </span>
            </div>

            <div className="flex items-center justify-between gap-2">
              <span className="text-stone-400">Uncleaned Cash Seized</span>
              <span className="text-rose-400 font-bold tabular-nums">
                -₦{raid.dirtySeizedNaira.toLocaleString()}
              </span>
            </div>

            <div className="flex items-center justify-between gap-2">
              <span className="text-stone-400 flex items-center gap-1.5">
                <Landmark className="w-3.5 h-3.5 text-amber-400" />
                <span>Suspicious Bank Balance Frozen</span>
              </span>
              <span className="text-amber-300 font-bold tabular-nums">
                ₦{raid.bankFrozenNaira.toLocaleString()}
              </span>
            </div>

            <div className="flex items-center justify-between gap-2 pt-2 border-t border-stone-800">
              <span className="text-stone-300 font-bold">Legal &amp; Bail Settlement</span>
              <span className="text-rose-300 font-black tabular-nums">
                -₦{raid.bailFineNaira.toLocaleString()}
              </span>
            </div>
          </div>

          <div className="p-3 rounded-xl bg-amber-950/40 border border-amber-500/40 flex items-start gap-2.5">
            <Newspaper className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
            <div className="text-[11px] text-amber-100 leading-snug">
              <strong>Viral TundeHeadbutt Alert:</strong> Your mugshot &amp; apartment raid report just hit trending Lagos blogs! Legit business cover &amp; Residential SOCKS5 proxies help avoid future traces.
            </div>
          </div>

          <button
            type="button"
            onClick={onAcknowledge}
            className="w-full py-3 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-black font-['Bungee'] text-xs flex items-center justify-center gap-2 cursor-pointer transition"
          >
            <span>POST BAIL &amp; CONTINUE (+1 DAY)</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
