import React, { useState } from 'react';
import { CreditCard, X, ShieldCheck, AlertTriangle } from 'lucide-react';
import { soundEngine } from '../audio/soundEngine';

export interface AtmOsModalProps {
  isOpen: boolean;
  onClose: () => void;
  atmLabel: string;
  bankBalanceNaira: number;
  walletNaira: number;
  bankStanding: 'CLEAN' | 'UNDER_REVIEW' | 'FLAGGED_OR_FROZEN';
  onWithdrawCash: (amount: number, pin: string) => { ok: boolean; msg: string };
  onTransferWithMemo: (recipient: string, amount: number, memo: string, pin: string) => { ok: boolean; msg: string };
}

export const AtmOsModal: React.FC<AtmOsModalProps> = ({
  isOpen,
  onClose,
  atmLabel,
  bankBalanceNaira,
  walletNaira,
  bankStanding,
  onWithdrawCash,
  onTransferWithMemo,
}) => {
  const [pin, setPin] = useState('1234');
  const [tab, setTab] = useState<'WITHDRAW' | 'TRANSFER' | 'BALANCE'>('WITHDRAW');
  const [amount, setAmount] = useState(20000);
  const [recipient, setRecipient] = useState('Landlord (Chief Adeyemi)');
  const [memo, setMemo] = useState('Monthly Rent Payment');
  const [msg, setMsg] = useState<{ text: string; ok: boolean } | null>(null);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[140] bg-slate-950/85 backdrop-blur-sm flex items-center justify-center p-3"
      onPointerDown={(e) => e.stopPropagation()}
    >
      <div className="w-full max-w-md rounded-2xl bg-slate-900 border border-emerald-400/35 shadow-2xl overflow-hidden text-white">
        <div className="px-4 py-3 bg-gradient-to-r from-emerald-700/40 to-slate-900 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CreditCard className="w-5 h-5 text-emerald-400" />
            <div>
              <div className="text-sm font-black tracking-wide">{atmLabel}</div>
              <div className="text-[10px] text-emerald-200/80 font-mono">
                NIBSS ATM OS · Standing: {bankStanding}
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
          <div className="grid grid-cols-3 gap-1.5">
            {(['WITHDRAW', 'TRANSFER', 'BALANCE'] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => {
                  setTab(t);
                  setMsg(null);
                }}
                className={`py-2 rounded-xl text-xs font-bold cursor-pointer ${
                  tab === t ? 'bg-emerald-500 text-slate-950' : 'bg-slate-800 text-slate-300'
                }`}
              >
                {t === 'WITHDRAW' ? 'Withdraw' : t === 'TRANSFER' ? 'Transfer' : 'Balance'}
              </button>
            ))}
          </div>

          <div className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-slate-950 border border-white/10 text-xs">
            <span className="text-slate-400 font-bold">4-Digit Card PIN</span>
            <input
              type="password"
              maxLength={4}
              value={pin}
              onChange={(e) => setPin(e.target.value.replace(/\D/g, '').slice(0, 4))}
              className="w-24 px-2.5 py-1 rounded-lg bg-slate-900 border border-white/15 text-center font-mono tracking-widest"
            />
          </div>

          {tab === 'BALANCE' && (
            <div className="p-4 rounded-xl bg-slate-950 border border-emerald-400/25 space-y-2">
              <div className="flex justify-between text-xs">
                <span className="text-slate-400">Bank Account</span>
                <span className="font-black text-emerald-300">₦{bankBalanceNaira.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-slate-400">Cash in Pocket (₦10M cap)</span>
                <span className="font-black text-amber-300">₦{walletNaira.toLocaleString()}</span>
              </div>
              <div className="flex items-center gap-1.5 pt-2 border-t border-white/10 text-[11px]">
                {bankStanding === 'CLEAN' ? (
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                ) : (
                  <AlertTriangle className="w-4 h-4 text-amber-400" />
                )}
                <span>Compliance Standing: {bankStanding}</span>
              </div>
            </div>
          )}

          {tab === 'WITHDRAW' && (
            <div className="p-3.5 rounded-xl bg-slate-950 border border-white/10 space-y-2.5">
              <div className="grid grid-cols-4 gap-1.5">
                {[10_000, 20_000, 50_000, 100_000].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setAmount(preset)}
                    className={`py-1.5 rounded-lg text-[11px] font-bold cursor-pointer ${
                      amount === preset ? 'bg-emerald-500 text-slate-950' : 'bg-slate-800 text-slate-300'
                    }`}
                  >
                    ₦{(preset / 1000).toFixed(0)}k
                  </button>
                ))}
              </div>
              <input
                type="number"
                min={1000}
                step={1000}
                value={amount}
                onChange={(e) => setAmount(Math.max(0, Number(e.target.value) || 0))}
                className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-white/15 text-xs font-mono"
              />
              <button
                type="button"
                onClick={() => {
                  const res = onWithdrawCash(amount, pin);
                  setMsg({ text: res.msg, ok: res.ok });
                  if (res.ok) soundEngine.playCoin();
                }}
                className="w-full py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs cursor-pointer"
              >
                Dispense Cash (₦{amount.toLocaleString()})
              </button>
            </div>
          )}

          {tab === 'TRANSFER' && (
            <div className="p-3.5 rounded-xl bg-slate-950 border border-white/10 space-y-2">
              <select
                value={recipient}
                onChange={(e) => setRecipient(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-white/15 text-xs"
              >
                <option value="Landlord (Chief Adeyemi)">Landlord (Chief Adeyemi)</option>
                <option value="Ladipo Mechanic (Bros Kayode)">Ladipo Mechanic (Bros Kayode)</option>
                <option value="SunGrid Solar Tech">SunGrid Solar Tech</option>
                <option value="IronForge Gym Lagos">IronForge Gym Lagos</option>
                <option value="Barrister Femi (Legal Retainer)">Barrister Femi (Legal Retainer)</option>
              </select>
              <input
                type="number"
                min={500}
                step={500}
                value={amount}
                onChange={(e) => setAmount(Math.max(0, Number(e.target.value) || 0))}
                className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-white/15 text-xs font-mono"
                placeholder="Amount (NGN)"
              />
              <input
                type="text"
                maxLength={40}
                value={memo}
                onChange={(e) => setMemo(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-white/15 text-xs"
                placeholder="Transfer Memo / Narration (max 40 chars)"
              />
              <button
                type="button"
                onClick={() => {
                  const res = onTransferWithMemo(recipient, amount, memo, pin);
                  setMsg({ text: res.msg, ok: res.ok });
                  if (res.ok) soundEngine.playCoin();
                }}
                className="w-full py-2.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-black text-xs cursor-pointer"
              >
                Send Bank Transfer (₦{amount.toLocaleString()})
              </button>
            </div>
          )}

          {msg && (
            <div
              className={`p-2.5 rounded-xl text-xs font-bold ${
                msg.ok
                  ? 'bg-emerald-950/60 border border-emerald-400/40 text-emerald-200'
                  : 'bg-rose-950/60 border border-rose-400/40 text-rose-200'
              }`}
            >
              {msg.text}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
