import React, { useState } from 'react';
import { Wrench, Backpack, AlertTriangle, CheckCircle2, X, Laptop } from 'lucide-react';
import {
  LAPTOP_REPAIR_MIN_FEE_NAIRA,
  LAPTOP_REPAIR_MAX_FEE_NAIRA,
} from '../game/economyData';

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

  if (!isOpen) return null;

  const missingHealth = Math.max(0, 100 - (laptopHealth ?? 100));
  const feeNaira = laptopBroken
    ? Math.max(
        LAPTOP_REPAIR_MIN_FEE_NAIRA,
        Math.round(
          LAPTOP_REPAIR_MIN_FEE_NAIRA +
            (missingHealth / 100) * (LAPTOP_REPAIR_MAX_FEE_NAIRA - LAPTOP_REPAIR_MIN_FEE_NAIRA)
        )
      )
    : Math.max(8_000, Math.round(missingHealth * 350));

  const needsRepair = laptopBroken || (laptopHealth ?? 100) < 100;

  return (
    <div className="fixed inset-0 z-[125] bg-black/80 backdrop-blur-sm flex items-center justify-center p-3">
      <div className="w-full max-w-md rounded-2xl bg-slate-950 border border-amber-500/30 shadow-2xl overflow-hidden text-white">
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
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200"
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
                      laptopBroken
                        ? 'bg-rose-500/20 text-rose-300'
                        : laptopHealth < 55
                        ? 'bg-amber-500/20 text-amber-300'
                        : 'bg-emerald-500/20 text-emerald-300'
                    }`}
                  >
                    {laptopBroken ? 'MOTHERBOARD FAULT' : `Health ${laptopHealth}%`}
                  </span>
                </div>

                <div className="w-full h-2 rounded-full bg-slate-950 overflow-hidden">
                  <div
                    className={`h-full transition-all ${
                      laptopBroken
                        ? 'bg-rose-500'
                        : laptopHealth < 50
                        ? 'bg-amber-400'
                        : 'bg-emerald-400'
                    }`}
                    style={{ width: `${Math.max(4, laptopHealth)}%` }}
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
                <div className="rounded-xl bg-rose-950/60 border border-rose-500/40 p-3 flex items-start gap-2 text-xs text-rose-200">
                  <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                  <div>
                    Your laptop is not inside your Bag! Open your <strong>Bag</strong> button (or Home desk) to pack your laptop into your Bag before bringing it to Ikeja Computer Village.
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
                    <span className="text-slate-300">Engineer Diagnostic & Board Fix:</span>
                    <span className="text-amber-300 font-black">₦{feeNaira.toLocaleString()}</span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <button
                      type="button"
                      onClick={() => setPayFrom('WALLET')}
                      className={`py-2 rounded-lg font-bold border ${
                        payFrom === 'WALLET'
                          ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200'
                          : 'bg-slate-900 border-slate-700 text-slate-300'
                      }`}
                    >
                      Cash (₦{walletNaira.toLocaleString()})
                    </button>
                    <button
                      type="button"
                      onClick={() => setPayFrom('BANK')}
                      className={`py-2 rounded-lg font-bold border ${
                        payFrom === 'BANK'
                          ? 'bg-indigo-500/20 border-indigo-400 text-indigo-200'
                          : 'bg-slate-900 border-slate-700 text-slate-300'
                      }`}
                    >
                      Bank (₦{bankBalanceNaira.toLocaleString()})
                    </button>
                  </div>

                  <button
                    type="button"
                    disabled={!laptopInBag}
                    onClick={() => setResultMsg(onRepairLaptop(payFrom))}
                    className="w-full py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:bg-slate-800 disabled:text-slate-500 text-slate-950 text-xs font-black flex items-center justify-center gap-1.5"
                  >
                    <Wrench className="w-4 h-4" />
                    Repair & Restore 100% (₦{feeNaira.toLocaleString()})
                  </button>
                </>
              ) : (
                <div className="rounded-xl bg-emerald-950/50 border border-emerald-500/40 p-3 flex items-center gap-2 text-xs text-emerald-200 font-bold">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  Laptop board & thermals are 100% healthy!
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};
