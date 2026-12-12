import React, { useEffect, useState } from 'react';
import { Wrench, Backpack, AlertTriangle, CheckCircle2, X, Laptop } from 'lucide-react';
import { computeLaptopRepairFeeNaira } from '../game/economyData';

interface ComputerVillageRepairModalProps {
  isOpen: boolean;
  onClose: () => void;
  laptopOwned: boolean;
  laptopHealth: number;
  laptopBroken: boolean;
  laptopInBag: boolean;
  walletNaira: number;
  bankBalanceNaira: number;
  onRepairLaptop: (payFrom: 'BANK' | 'WALLET') => { ok: boolean; msg: string };
}

export const ComputerVillageRepairModal: React.FC<ComputerVillageRepairModalProps> = ({
  isOpen,
  onClose,
  laptopOwned,
  laptopHealth,
  laptopBroken,
  laptopInBag,
  walletNaira,
  bankBalanceNaira,
  onRepairLaptop,
}) => {
  const [payFrom, setPayFrom] = useState<'BANK' | 'WALLET'>('WALLET');
  const [resultMsg, setResultMsg] = useState<{ ok: boolean; msg: string } | null>(null);

  useEffect(() => {
    if (isOpen) {
      setResultMsg(null);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const safeHealth = Number.isFinite(laptopHealth) ? Math.max(0, Math.min(100, Math.round(laptopHealth))) : 100;
  const safeWallet = Number.isFinite(walletNaira) ? Math.max(0, Math.round(walletNaira)) : 0;
  const safeBank = Number.isFinite(bankBalanceNaira) ? Math.max(0, Math.round(bankBalanceNaira)) : 0;
  const isBroken = Boolean(laptopBroken) || safeHealth <= 0;
  const feeNaira = computeLaptopRepairFeeNaira(isBroken, safeHealth);
  const needsRepair = isBroken || safeHealth < 100;

  const handleRepairClick = () => {
    try {
      const res = onRepairLaptop(payFrom);
      setResultMsg(
        res && typeof res.msg === 'string'
          ? res
          : { ok: false, msg: 'Unable to complete repair right now. Please try again.' }
      );
    } catch {
      setResultMsg({ ok: false, msg: 'Repair bench hit a temporary error. Please try again.' });
    }
  };

  return (
    <div
      onPointerDown={(e) => e.stopPropagation()}
      onPointerMove={(e) => e.stopPropagation()}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-[125] bg-black/80 backdrop-blur-sm flex items-center justify-center p-3 pointer-events-auto"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-2xl bg-slate-950 border border-amber-500/30 shadow-2xl overflow-hidden text-white"
      >
        <div className="px-4 py-3.5 bg-gradient-to-r from-amber-950 via-slate-900 to-slate-900 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Wrench className="w-5 h-5 text-amber-400" />
            <div>
              <h3 className="text-sm font-black">Computer Village Repair Desk</h3>
              <p className="text-[11px] text-slate-300">Otigba Street · Ikeja Hardware Engineers</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 space-y-3">
          {!laptopOwned ? (
            <div className="rounded-xl bg-slate-900 border border-white/10 p-4 text-center text-xs text-slate-300">
              You do not own a laptop yet. Buy a Street Laptop in Electronics or Darkweb setup first.
            </div>
          ) : (
            <>
              <div className="rounded-xl bg-slate-900 border border-white/10 p-3 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs font-black">
                    <Laptop className="w-4 h-4 text-sky-400" />
                    <span>ProBook Laptop</span>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      isBroken
                        ? 'bg-rose-500/20 text-rose-300'
                        : safeHealth < 55
                        ? 'bg-amber-500/20 text-amber-300'
                        : 'bg-emerald-500/20 text-emerald-300'
                    }`}
                  >
                    {isBroken ? 'MOTHERBOARD FAULT' : `Health ${safeHealth}%`}
                  </span>
                </div>

                <div className="w-full h-2 rounded-full bg-slate-950 overflow-hidden">
                  <div
                    className={`h-full transition-all ${
                      isBroken
                        ? 'bg-rose-500'
                        : safeHealth < 50
                        ? 'bg-amber-400'
                        : 'bg-emerald-400'
                    }`}
                    style={{ width: `${Math.max(4, safeHealth)}%` }}
                  />
                </div>

                <div className="flex items-center justify-between text-[11px] pt-1">
                  <span className="text-slate-400 flex items-center gap-1">
                    <Backpack className="w-3.5 h-3.5 text-amber-300" /> Carrying in Bag:
                  </span>
                  <span className={laptopInBag ? 'text-emerald-300 font-bold' : 'text-rose-300 font-bold'}>
                    {laptopInBag ? 'Yes — Ready on Desk' : 'No — Left at Home'}
                  </span>
                </div>
              </div>

              {!laptopInBag && needsRepair && (
                <div className="rounded-xl bg-sky-950/60 border border-sky-500/40 p-3 flex items-start gap-2 text-xs text-sky-200">
                  <AlertTriangle className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
                  <div>
                    Express Courier Intake: Technicians will diagnose and repair your laptop directly at the Ikeja bench even if you left it at home.
                  </div>
                </div>
              )}

              {resultMsg && (
                <div
                  className={`rounded-xl px-3 py-2 text-xs font-bold border ${
                    resultMsg.ok
                      ? 'bg-emerald-950/70 border-emerald-500/40 text-emerald-200'
                      : 'bg-rose-950/70 border-rose-500/40 text-rose-200'
                  }`}
                >
                  {resultMsg.msg}
                </div>
              )}

              {needsRepair ? (
                <>
                  <div className="flex items-center justify-between text-xs bg-slate-900 rounded-xl p-2.5 border border-white/10">
                    <span className="text-slate-300">Engineer Diagnostic &amp; Board Fix:</span>
                    <span className="text-amber-300 font-black">₦{feeNaira.toLocaleString()}</span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <button
                      type="button"
                      onClick={() => setPayFrom('WALLET')}
                      className={`py-2 rounded-lg font-bold border cursor-pointer ${
                        payFrom === 'WALLET'
                          ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200'
                          : 'bg-slate-900 border-slate-700 text-slate-300'
                      }`}
                    >
                      Cash (₦{safeWallet.toLocaleString()})
                    </button>
                    <button
                      type="button"
                      onClick={() => setPayFrom('BANK')}
                      className={`py-2 rounded-lg font-bold border cursor-pointer ${
                        payFrom === 'BANK'
                          ? 'bg-indigo-500/20 border-indigo-400 text-indigo-200'
                          : 'bg-slate-900 border-slate-700 text-slate-300'
                      }`}
                    >
                      Bank (₦{safeBank.toLocaleString()})
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={handleRepairClick}
                    className="w-full py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:bg-slate-800 disabled:text-slate-500 text-slate-950 text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer active:scale-[0.99]"
                  >
                    <Wrench className="w-4 h-4" />
                    Repair &amp; Restore 100% (₦{feeNaira.toLocaleString()})
                  </button>
                </>
              ) : (
                <div className="rounded-xl bg-emerald-950/50 border border-emerald-500/40 p-3 flex items-center gap-2 text-xs text-emerald-200 font-bold">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  Laptop board &amp; thermals are 100% healthy!
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};
