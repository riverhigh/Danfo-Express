import React, { useState } from 'react';
import { Building2, Check, Home, MapPin, ShieldCheck, Wallet, X } from 'lucide-react';
import {
  HOUSE_TIERS,
  HOUSING_AGENCY_FEE_NAIRA,
  HOUSING_AGENCY_LOCATION,
  PLAYER_HOUSE_LOCATIONS,
} from '../game/config';

interface HousingAgencyModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentHomeTierIndex: number;
  walletNaira: number;
  bankBalanceNaira: number;
  onRentHouse: (houseId: string, payFrom: 'WALLET' | 'BANK') => boolean;
}

export const HousingAgencyModal: React.FC<HousingAgencyModalProps> = ({
  isOpen,
  onClose,
  currentHomeTierIndex,
  walletNaira,
  bankBalanceNaira,
  onRentHouse,
}) => {
  const [payFrom, setPayFrom] = useState<'WALLET' | 'BANK'>(
    bankBalanceNaira >= HOUSING_AGENCY_FEE_NAIRA ? 'BANK' : 'WALLET'
  );
  const [feedback, setFeedback] = useState<string | null>(null);

  if (!isOpen) return null;

  const currentLoc = PLAYER_HOUSE_LOCATIONS[currentHomeTierIndex] || PLAYER_HOUSE_LOCATIONS[0];
  const activeBalance = payFrom === 'BANK' ? bankBalanceNaira : walletNaira;
  const canPayAgencyFee = activeBalance >= HOUSING_AGENCY_FEE_NAIRA;

  return (
    <div
      onPointerDown={(e) => e.stopPropagation()}
      className="fixed inset-0 z-[95] bg-stone-950/90 backdrop-blur-sm flex items-center justify-center p-4 pointer-events-auto"
    >
      <div className="w-full max-w-md bg-stone-900 border-2 border-amber-400/80 rounded-3xl p-5 shadow-2xl space-y-4 max-h-[90vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-11 h-11 rounded-2xl bg-amber-400/15 border border-amber-400/50 flex items-center justify-center text-amber-300 shrink-0">
              <Building2 className="w-6 h-6" />
            </div>
            <div className="min-w-0">
              <div className="text-[10px] font-mono font-black text-amber-400 uppercase tracking-wider truncate">
                {HOUSING_AGENCY_LOCATION.locationName} ({HOUSING_AGENCY_LOCATION.z}m)
              </div>
              <h3 className="text-base font-black font-['Bungee'] text-white leading-tight truncate">
                {HOUSING_AGENCY_LOCATION.name}
              </h3>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-300 hover:text-white cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Active Residence Banner */}
        <div className="p-3 rounded-2xl bg-stone-950 border border-emerald-500/35 flex items-center justify-between gap-2 shrink-0">
          <div className="min-w-0">
            <div className="text-[9px] font-mono font-black text-emerald-400 uppercase">
              Current Active Residence
            </div>
            <div className="text-xs font-bold text-white truncate">{currentLoc.title}</div>
            <div className="text-[10px] font-mono text-stone-400 truncate">
              {currentLoc.locationName} · {currentLoc.z}m ({currentLoc.side === 'RIGHT' ? 'Right -X' : 'Left +X'})
            </div>
          </div>
          <span className="px-2 py-1 rounded-lg bg-emerald-500/20 text-emerald-300 text-[10px] font-mono font-black shrink-0">
            ACTIVE
          </span>
        </div>

        {/* Payment Method & Agency Fee Notice */}
        <div className="p-3 rounded-2xl bg-stone-950/90 border border-stone-800 space-y-2.5 shrink-0">
          <div className="flex items-center justify-between text-xs font-mono">
            <span className="text-stone-400">One-Time Relocation Agency Fee:</span>
            <span className="font-black text-amber-300">₦{HOUSING_AGENCY_FEE_NAIRA.toLocaleString()}</span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setPayFrom('WALLET')}
              className={`p-2 rounded-xl border text-left font-mono transition cursor-pointer ${
                payFrom === 'WALLET'
                  ? 'bg-emerald-500/15 border-emerald-400 text-white'
                  : 'bg-stone-900 border-stone-800 text-stone-400 hover:text-white'
              }`}
            >
              <div className="flex items-center gap-1 text-[10px] uppercase">
                <Wallet className="w-3 h-3 text-emerald-400" />
                <span>Pocket Cash</span>
              </div>
              <div className="text-xs font-black text-emerald-300 tabular-nums mt-0.5">
                ₦{walletNaira.toLocaleString()}
              </div>
            </button>
            <button
              type="button"
              onClick={() => setPayFrom('BANK')}
              className={`p-2 rounded-xl border text-left font-mono transition cursor-pointer ${
                payFrom === 'BANK'
                  ? 'bg-sky-500/15 border-sky-400 text-white'
                  : 'bg-stone-900 border-stone-800 text-stone-400 hover:text-white'
              }`}
            >
              <div className="flex items-center gap-1 text-[10px] uppercase">
                <Building2 className="w-3 h-3 text-sky-400" />
                <span>Bank Transfer</span>
              </div>
              <div className="text-xs font-black text-sky-300 tabular-nums mt-0.5">
                ₦{bankBalanceNaira.toLocaleString()}
              </div>
            </button>
          </div>
        </div>

        {feedback && (
          <div className="px-3 py-2 rounded-xl bg-rose-950/70 border border-rose-500/50 text-rose-200 text-xs font-mono shrink-0">
            {feedback}
          </div>
        )}

        {/* Houses Catalog */}
        <div className="flex-1 overflow-y-auto space-y-2.5 pr-1">
          {PLAYER_HOUSE_LOCATIONS.map((loc) => {
            const tier = HOUSE_TIERS.find((t) => t.id === loc.houseId) || HOUSE_TIERS[loc.tierIndex];
            const isCurrent = loc.tierIndex === currentHomeTierIndex;
            return (
              <div
                key={loc.houseId}
                className={`p-3 rounded-2xl border space-y-2 ${
                  isCurrent
                    ? 'bg-emerald-950/35 border-emerald-400/60'
                    : 'bg-stone-950 border-stone-800'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <Home className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                      <span className="text-xs font-black text-white truncate">{loc.title}</span>
                    </div>
                    <div className="flex items-center gap-1 text-[10px] font-mono text-stone-400 mt-0.5">
                      <MapPin className="w-3 h-3 text-amber-400/80 shrink-0" />
                      <span className="truncate">
                        {loc.locationName} · {loc.z}m ({loc.side === 'RIGHT' ? 'Right Side' : 'Left Side'})
                      </span>
                    </div>
                  </div>
                  <div className="text-right font-mono shrink-0">
                    <div className="text-[9px] text-stone-400 uppercase">Monthly Rent</div>
                    <div className="text-xs font-black text-amber-300">
                      ₦{(tier?.rentCost || 10000).toLocaleString()}
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 pt-1 border-t border-stone-800/80">
                  <div className="flex items-center gap-2 text-[10px] font-mono text-stone-300">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    <span>
                      Comfort {tier?.comfortRating ?? 50}% {tier?.hasGenerator ? '· Generator' : ''}
                    </span>
                  </div>

                  {isCurrent ? (
                    <span className="px-2.5 py-1 rounded-lg bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 text-[10px] font-mono font-black flex items-center gap-1">
                      <Check className="w-3 h-3" />
                      CURRENT HOME
                    </span>
                  ) : (
                    <button
                      type="button"
                      disabled={!canPayAgencyFee}
                      onClick={() => {
                        setFeedback(null);
                        const ok = onRentHouse(loc.houseId, payFrom);
                        if (ok) {
                          onClose();
                        } else {
                          setFeedback(
                            `Need ₦${HOUSING_AGENCY_FEE_NAIRA.toLocaleString()} in ${
                              payFrom === 'BANK' ? 'Bank Account' : 'Pocket Cash'
                            } to pay agency fee!`
                          );
                        }
                      }}
                      className={`px-3 py-1.5 rounded-xl font-['Bungee'] text-[10px] transition shrink-0 ${
                        canPayAgencyFee
                          ? 'bg-amber-400 hover:bg-amber-300 text-stone-950 cursor-pointer active:scale-95'
                          : 'bg-stone-800 text-stone-500 cursor-not-allowed'
                      }`}
                    >
                      RENT · ₦{HOUSING_AGENCY_FEE_NAIRA.toLocaleString()} FEE
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
