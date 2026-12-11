import React from 'react';
import { BadgeAlert, ShieldAlert, Car, Banknote } from 'lucide-react';
import { NdleaCheckpointEvent } from '../types/game';

interface NdleaCheckpointModalProps {
  event: NdleaCheckpointEvent | null;
  walletNaira: number;
  bankBalanceNaira: number;
  onResolve: (action: 'SEARCH' | 'SETTLE' | 'FLEE') => void;
}

export const NdleaCheckpointModal: React.FC<NdleaCheckpointModalProps> = ({
  event,
  walletNaira,
  bankBalanceNaira,
  onResolve,
}) => {
  if (!event) return null;

  const canAffordSettle = walletNaira + bankBalanceNaira >= event.bribeQuoteNaira;

  return (
    <div
      onPointerDown={(e) => e.stopPropagation()}
      onClick={(e) => e.stopPropagation()}
      className="fixed inset-0 z-[135] bg-stone-950/90 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5 pointer-events-auto"
    >
      <div className="w-full max-w-md bg-stone-900 border-2 border-amber-500 rounded-3xl shadow-2xl overflow-hidden">
        <div className="p-4 sm:p-5 bg-gradient-to-r from-emerald-950 via-stone-900 to-rose-950 border-b border-stone-800 flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-rose-600 border-2 border-amber-300 flex items-center justify-center shrink-0 shadow-lg">
            <BadgeAlert className="w-7 h-7 text-white" />
          </div>
          <div>
            <div className="text-[10px] font-mono font-black text-amber-300 uppercase tracking-wider">
              NDLEA HIGHWAY STOP &amp; SEARCH
            </div>
            <h3 className="text-base sm:text-lg font-black font-['Bungee'] text-white leading-tight">
              {event.corridorName}
            </h3>
          </div>
        </div>

        <div className="p-4 sm:p-5 space-y-3.5">
          <div className="p-3 rounded-2xl bg-stone-950 border border-stone-800 text-xs text-stone-200 leading-relaxed">
            NDLEA tactical task force waved your <strong className="text-amber-300">{event.vehicleName}</strong> into the search bay with sniffer dogs! Hidden contraband detected in your cargo:{' '}
            <strong className="text-rose-400">{event.contrabandCount} unit(s)</strong>.
          </div>

          <div className="space-y-2">
            <button
              type="button"
              disabled={!canAffordSettle}
              onClick={() => onResolve('SETTLE')}
              className="w-full p-3 rounded-2xl bg-amber-400 hover:bg-amber-300 disabled:bg-stone-800 disabled:text-stone-500 text-stone-950 text-left flex items-center justify-between gap-2 cursor-pointer transition"
            >
              <div>
                <div className="text-xs font-black flex items-center gap-1.5">
                  <Banknote className="w-4 h-4 shrink-0" />
                  <span>Risk Quick Highway Settlement (Chancy)</span>
                </div>
                <div className="text-[10.5px] opacity-80 mt-0.5">
                  35% chance to slip past — 65% chance officer rejects &amp; arrests you!
                </div>
              </div>
              <span className="text-xs font-mono font-black shrink-0 tabular-nums">
                ₦{event.bribeQuoteNaira.toLocaleString()}
              </span>
            </button>

            <button
              type="button"
              onClick={() => onResolve('SEARCH')}
              className="w-full p-3 rounded-2xl bg-rose-950/75 hover:bg-rose-900 border border-rose-500/60 text-white text-left cursor-pointer transition"
            >
              <div className="text-xs font-black flex items-center gap-1.5 text-rose-300">
                <ShieldAlert className="w-4 h-4 shrink-0" />
                <span>Submit to Stop &amp; Search</span>
              </div>
              <div className="text-[10.5px] text-rose-100/85 mt-0.5">
                All drugs &amp; Kush confiscated, active courier mission lost, ₦200,000–₦500,000 random bail fine &amp; +1 day setback.
              </div>
            </button>

            <button
              type="button"
              onClick={() => onResolve('FLEE')}
              className="w-full p-3 rounded-2xl bg-stone-950 hover:bg-stone-800 border border-stone-700 text-stone-200 text-left cursor-pointer transition"
            >
              <div className="text-xs font-black flex items-center gap-1.5 text-sky-300">
                <Car className="w-4 h-4 shrink-0" />
                <span>Floor Gas &amp; Smash Barricade</span>
              </div>
              <div className="text-[10.5px] text-stone-400 mt-0.5">
                Keep contraband &amp; escape, but +25 Street Heat, -18% vehicle health &amp; highway pursuit headline.
              </div>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
