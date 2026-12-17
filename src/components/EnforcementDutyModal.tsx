import React, { useState } from 'react';
import { Shield, X, BadgeCheck, Radio } from 'lucide-react';
import { soundEngine } from '../audio/soundEngine';

export interface EnforcementDutyModalProps {
  isOpen: boolean;
  onClose: () => void;
  activeDutyRole: 'NONE' | 'LASTWA' | 'POLICE';
  dutyCitationsIssued: number;
  dutyLastTicketAt: number;
  dutySalaryEarnedNaira: number;
  onSetRole: (role: 'NONE' | 'LASTWA' | 'POLICE') => void;
  onIssueCitation: (fineNaira: number, reason: string) => void;
  onClaimDutyPay: () => void;
}

const CITATION_REASONS = [
  { label: 'Illegal Bus-Stop Pickup', fine: 10_000 },
  { label: 'Blocking Express Lane', fine: 15_000 },
  { label: 'Red-Light Violation', fine: 20_000 },
  { label: 'Missing Vehicle Papers', fine: 25_000 },
  { label: 'Reckless Driving / Heat Stop', fine: 35_000 },
];

export const EnforcementDutyModal: React.FC<EnforcementDutyModalProps> = ({
  isOpen,
  onClose,
  activeDutyRole,
  dutyCitationsIssued,
  dutyLastTicketAt,
  dutySalaryEarnedNaira,
  onSetRole,
  onIssueCitation,
  onClaimDutyPay,
}) => {
  const [selectedIdx, setSelectedIdx] = useState(0);
  if (!isOpen) return null;

  const now = Date.now();
  const cooldownLeft = Math.max(0, Math.ceil((dutyLastTicketAt + 90_000 - now) / 1000));
  const chosen = CITATION_REASONS[selectedIdx] || CITATION_REASONS[0];

  return (
    <div
      className="fixed inset-0 z-[140] bg-slate-950/85 backdrop-blur-sm flex items-center justify-center p-3"
      onPointerDown={(e) => e.stopPropagation()}
    >
      <div className="w-full max-w-md rounded-2xl bg-slate-900 border border-sky-400/35 shadow-2xl overflow-hidden text-white">
        <div className="px-4 py-3 bg-gradient-to-r from-sky-600/30 to-slate-900 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Shield className="w-5 h-5 text-sky-400" />
            <div>
              <div className="text-sm font-black tracking-wide">LASTWA &amp; POLICE DUTY HQ</div>
              <div className="text-[10px] text-sky-200/80 font-mono">
                Opt-in Shift · ₦5k–₦35k Ticket Cap · 90s Cooldown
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

        <div className="p-4 space-y-3">
          <div className="grid grid-cols-3 gap-2">
            {(['NONE', 'LASTWA', 'POLICE'] as const).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => {
                  soundEngine.playCoin();
                  onSetRole(r);
                }}
                className={`py-2 rounded-xl border text-xs font-black cursor-pointer transition ${
                  activeDutyRole === r
                    ? r === 'LASTWA'
                      ? 'bg-lime-500/25 border-lime-400 text-lime-200'
                      : r === 'POLICE'
                        ? 'bg-sky-500/25 border-sky-400 text-sky-200'
                        : 'bg-white/15 border-white/40 text-white'
                    : 'bg-slate-800/70 border-white/10 text-slate-300'
                }`}
              >
                {r === 'NONE' ? 'Off Duty' : r === 'LASTWA' ? '[LASTWA]' : '[POLICE]'}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-2 text-center">
            <div className="p-2.5 rounded-xl bg-slate-800/80 border border-white/10">
              <div className="text-[10px] text-slate-400 uppercase font-bold">Citations Issued</div>
              <div className="text-base font-black text-amber-300 tabular-nums">{dutyCitationsIssued}</div>
            </div>
            <div className="p-2.5 rounded-xl bg-slate-800/80 border border-white/10">
              <div className="text-[10px] text-slate-400 uppercase font-bold">Duty Pay Earned</div>
              <div className="text-base font-black text-emerald-300 tabular-nums">
                ₦{dutySalaryEarnedNaira.toLocaleString()}
              </div>
            </div>
          </div>

          {activeDutyRole !== 'NONE' && (
            <div className="p-3 rounded-xl bg-slate-950 border border-white/10 space-y-2.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-sky-300 flex items-center gap-1">
                  <BadgeCheck className="w-4 h-4" />
                  Active as [{activeDutyRole}]
                </span>
                <span className="text-[10px] font-mono text-slate-400 flex items-center gap-1">
                  <Radio className="w-3 h-3 text-emerald-400" /> PTT Ready
                </span>
              </div>
              <select
                value={selectedIdx}
                onChange={(e) => setSelectedIdx(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-white/15 text-xs text-white"
              >
                {CITATION_REASONS.map((c, idx) => (
                  <option key={c.label} value={idx}>
                    {c.label} — ₦{c.fine.toLocaleString()}
                  </option>
                ))}
              </select>
              <button
                type="button"
                disabled={cooldownLeft > 0}
                onClick={() => {
                  soundEngine.playCoin();
                  onIssueCitation(chosen.fine, chosen.label);
                }}
                className="w-full py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 disabled:bg-slate-700 text-slate-950 font-black text-xs cursor-pointer"
              >
                {cooldownLeft > 0
                  ? `Ticket Cooldown (${cooldownLeft}s)`
                  : `Issue Citation (₦${chosen.fine.toLocaleString()})`}
              </button>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playCoin();
                  onClaimDutyPay();
                }}
                className="w-full py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs cursor-pointer"
              >
                Log Junction Patrol &amp; Claim Duty Stipend (+₦18,000)
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
