import React, { useState } from 'react';
import { Scale, X, Gavel, ShieldCheck, CheckCircle2 } from 'lucide-react';
import { soundEngine } from '../audio/soundEngine';

export interface SupremeCourtModalProps {
  isOpen: boolean;
  onClose: () => void;
  playerName: string;
  bankBalanceNaira: number;
  bankStanding: 'CLEAN' | 'UNDER_REVIEW' | 'FLAGGED_OR_FROZEN';
  lfccTraceMeter: number;
  streetHeat: number;
  exonerated: boolean;
  canPetitionExoneration: boolean;
  onPaySettlement: (amountNaira: number, clearStanding: boolean, caseTitle: string) => { ok: boolean; msg: string };
  onFileExoneration: () => { ok: boolean; msg: string };
}

export const SupremeCourtModal: React.FC<SupremeCourtModalProps> = ({
  isOpen,
  onClose,
  playerName,
  bankBalanceNaira,
  bankStanding,
  lfccTraceMeter,
  streetHeat,
  exonerated,
  canPetitionExoneration,
  onPaySettlement,
  onFileExoneration,
}) => {
  const [feedback, setFeedback] = useState<{ text: string; ok: boolean } | null>(null);

  if (!isOpen) return null;

  const trafficFineSettlement = 25_000;
  const complianceClearanceFee = Math.max(150_000, Math.round((lfccTraceMeter + streetHeat) * 8_500));

  return (
    <div
      className="fixed inset-0 z-[140] bg-slate-950/85 backdrop-blur-sm flex items-center justify-center p-3"
      onPointerDown={(e) => e.stopPropagation()}
    >
      <div className="w-full max-w-md rounded-2xl bg-slate-900 border border-amber-400/40 shadow-2xl overflow-hidden text-white">
        <div className="px-4 py-3 bg-gradient-to-r from-amber-700/35 to-slate-900 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Scale className="w-5 h-5 text-amber-400" />
            <div>
              <div className="text-sm font-black tracking-wide">SUPREME COURT OF LAGOS (ISLAND)</div>
              <div className="text-[10px] text-amber-200/80 font-mono">
                Civic Appeals · LFCC/NDLAE Hearings · Exoneration Bench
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
          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="p-2.5 rounded-xl bg-slate-800/80 border border-white/10">
              <div className="text-[10px] text-slate-400 uppercase font-bold">Bank Standing</div>
              <div className={`text-xs font-black mt-0.5 ${bankStanding === 'CLEAN' ? 'text-emerald-300' : 'text-rose-300'}`}>
                {bankStanding}
              </div>
            </div>
            <div className="p-2.5 rounded-xl bg-slate-800/80 border border-white/10">
              <div className="text-[10px] text-slate-400 uppercase font-bold">LFCC / Heat</div>
              <div className="text-xs font-black text-amber-300 mt-0.5 tabular-nums">
                {lfccTraceMeter}% / {streetHeat}%
              </div>
            </div>
            <div className="p-2.5 rounded-xl bg-slate-800/80 border border-white/10">
              <div className="text-[10px] text-slate-400 uppercase font-bold">Record</div>
              <div className={`text-xs font-black mt-0.5 ${exonerated ? 'text-emerald-300' : 'text-slate-200'}`}>
                {exonerated ? 'CLEARED' : 'EX-CONVICT'}
              </div>
            </div>
          </div>

          <div className="p-3 rounded-xl bg-slate-950 border border-white/10 space-y-2">
            <div className="text-xs font-bold text-amber-200 flex items-center gap-1.5">
              <Gavel className="w-4 h-4" />
              <span>Case 1: Traffic &amp; LASTMA/Police Citation Appeal</span>
            </div>
            <p className="text-[11px] text-slate-300">
              Settle outstanding road citations cleanly through the Island Court registry.
            </p>
            <button
              type="button"
              disabled={bankBalanceNaira < trafficFineSettlement}
              onClick={() => {
                const res = onPaySettlement(trafficFineSettlement, false, 'LASTMA/Police Citation Settlement');
                setFeedback({ text: res.msg, ok: res.ok });
                if (res.ok) soundEngine.playCoin();
              }}
              className="w-full py-2 rounded-xl bg-sky-500 hover:bg-sky-400 disabled:bg-slate-700 text-slate-950 font-black text-xs cursor-pointer"
            >
              Settle Citation Docket (₦{trafficFineSettlement.toLocaleString()} Bank)
            </button>
          </div>

          <div className="p-3 rounded-xl bg-slate-950 border border-white/10 space-y-2">
            <div className="text-xs font-bold text-emerald-300 flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4" />
              <span>Case 2: LFCC / NDLAE Compliance &amp; Bank Freeze Clearance</span>
            </div>
            <p className="text-[11px] text-slate-300">
              File a formal judicial review to reset LFCC trace, street heat, and restore CLEAN Bank standing.
            </p>
            <button
              type="button"
              disabled={bankBalanceNaira < complianceClearanceFee}
              onClick={() => {
                const res = onPaySettlement(complianceClearanceFee, true, 'LFCC & Bank Compliance Clearance');
                setFeedback({ text: res.msg, ok: res.ok });
                if (res.ok) soundEngine.playCoin();
              }}
              className="w-full py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:bg-slate-700 text-slate-950 font-black text-xs cursor-pointer"
            >
              File Compliance Clearance (₦{complianceClearanceFee.toLocaleString()} Bank)
            </button>
          </div>

          <div className="p-3 rounded-xl bg-slate-950 border border-amber-400/30 space-y-2">
            <div className="text-xs font-bold text-amber-300">
              Case 3: Wrongful Age-17 Conviction Exoneration ({playerName})
            </div>
            <p className="text-[11px] text-slate-300">
              Requires Act 4/5 standing (₦50B Bangote + CLEAN Bank) to erase &quot;Ex-Convict&quot; from NaijaID permanently.
            </p>
            <button
              type="button"
              disabled={exonerated || !canPetitionExoneration}
              onClick={() => {
                const res = onFileExoneration();
                setFeedback({ text: res.msg, ok: res.ok });
                if (res.ok) soundEngine.playUpgradeChime();
              }}
              className="w-full py-2 rounded-xl bg-amber-400 hover:bg-amber-300 disabled:bg-slate-700 text-slate-950 font-black text-xs cursor-pointer flex items-center justify-center gap-1.5"
            >
              {exonerated ? (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Officially Exonerated ✓</span>
                </>
              ) : (
                <span>Petition Supreme Court Exoneration</span>
              )}
            </button>
          </div>

          {feedback && (
            <div
              className={`p-2.5 rounded-xl text-xs font-bold ${
                feedback.ok
                  ? 'bg-emerald-950/60 border border-emerald-400/40 text-emerald-200'
                  : 'bg-rose-950/60 border border-rose-400/40 text-rose-200'
              }`}
            >
              {feedback.text}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
