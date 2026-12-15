import React, { useState } from 'react';
import {
  Car,
  CheckCircle2,
  CreditCard,
  FileText,
  IdCard,
  Lock,
  Plus,
  ShieldCheck,
  Trash2,
  Unlock,
  Wallet as WalletIcon,
  X,
} from 'lucide-react';
import { CivilRegistryState, VehicleMaintenanceState, WalletDebitCard } from '../types/game';
import { DEALERSHIP_VEHICLE_MAP } from '../game/dealershipData';
import { soundEngine } from '../audio/soundEngine';

type WalletPocketId = 'IDS' | 'CARDS' | 'CAR_DOCS';

const BANK_CARD_OPTIONS: Array<{
  bankName: string;
  network: WalletDebitCard['network'];
  colorHex: string;
}> = [
  { bankName: 'Eko Zenith Bank', network: 'VERVE', colorHex: '#dc2626' },
  { bankName: 'GTBank Lagos', network: 'MASTERCARD', colorHex: '#ea580c' },
  { bankName: 'Access Bank Plc', network: 'VISA', colorHex: '#0284c7' },
  { bankName: 'FirstBank Nigeria', network: 'VERVE', colorHex: '#1d4ed8' },
];

export const MAX_WALLET_DEBIT_CARDS = 2;

function makePlateNumber(vehicleId: string, idx: number): string {
  let h = 2166136261;
  for (let i = 0; i < vehicleId.length; i++) {
    h ^= vehicleId.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  const num = 100 + ((h >>> 0) % 899);
  const letters = ['KJA', 'LSR', 'LSD', 'IKD', 'EPE', 'FST', 'APP'][idx % 7];
  const suffix = ['AA', 'BD', 'CK', 'DM', 'EK', 'FG'][((h >>> 8) + idx) % 6];
  return `${letters}-${num}${suffix}`;
}

export interface WalletModalProps {
  isOpen: boolean;
  onClose: () => void;
  playerName: string;
  walletNaira: number;
  bankBalanceNaira: number;
  dayNumber: number;
  civilRegistry?: CivilRegistryState;
  debitCards?: WalletDebitCard[];
  ownedVehicles: string[];
  selectedVehicleId: string;
  vehicleMaintenance?: Record<string, VehicleMaintenanceState>;
  onIssueDebitCard?: (bankName: string, network: WalletDebitCard['network'], colorHex: string) => { ok: boolean; msg: string };
  onToggleFreezeCard?: (cardId: string) => void;
  onRemoveDebitCard?: (cardId: string) => void;
  onOpenCivilRegistry?: () => void;
}

export const WalletModal: React.FC<WalletModalProps> = ({
  isOpen,
  onClose,
  playerName,
  walletNaira,
  bankBalanceNaira,
  dayNumber,
  civilRegistry,
  debitCards = [],
  ownedVehicles,
  selectedVehicleId,
  vehicleMaintenance = {},
  onIssueDebitCard,
  onToggleFreezeCard,
  onRemoveDebitCard,
  onOpenCivilRegistry,
}) => {
  const [activePocket, setActivePocket] = useState<WalletPocketId>('IDS');
  const [feedback, setFeedback] = useState<string | null>(null);

  if (!isOpen) return null;

  const nin = civilRegistry?.nin || null;
  const driverLicense = civilRegistry?.driverLicense || null;
  const islandPass = civilRegistry?.islandWorkPass || null;

  const uniqueOwned = Array.from(new Set(ownedVehicles.length > 0 ? ownedVehicles : [selectedVehicleId]));
  const docCount = (nin ? 1 : 0) + (driverLicense ? 1 : 0) + (islandPass ? 1 : 0);

  return (
    <div className="fixed inset-0 z-[130] bg-black/80 backdrop-blur-md flex items-center justify-center p-2.5 sm:p-4">
      <div className="w-full max-w-2xl max-h-[90vh] bg-stone-950 border border-amber-400/35 rounded-3xl shadow-2xl overflow-hidden flex flex-col text-stone-100">
        {/* Header */}
        <div className="px-4 py-3 bg-gradient-to-r from-stone-900 via-amber-950/35 to-stone-900 border-b border-white/10 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-2xl bg-amber-400/15 border border-amber-400/40 flex items-center justify-center text-amber-300 shrink-0">
              <WalletIcon className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2 className="text-sm sm:text-base font-black tracking-wide text-white truncate">
                DRIVER LEATHER WALLET
              </h2>
              <p className="text-[11px] font-mono text-stone-400 truncate">
                Cash ₦{walletNaira.toLocaleString()} · Bank ₦{bankBalanceNaira.toLocaleString()} · Cards {debitCards.length}/{MAX_WALLET_DEBIT_CARDS}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-stone-900 hover:bg-stone-800 border border-white/10 flex items-center justify-center text-stone-300 cursor-pointer shrink-0"
            aria-label="Close Wallet"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Pocket Tabs (Just like the Bag) */}
        <div className="px-3 py-2 bg-stone-900/70 border-b border-white/10 grid grid-cols-3 gap-1.5">
          <button
            type="button"
            onClick={() => {
              setActivePocket('IDS');
              setFeedback(null);
            }}
            className={`py-2 px-2 rounded-xl text-[11px] font-black flex items-center justify-center gap-1.5 transition cursor-pointer ${
              activePocket === 'IDS'
                ? 'bg-amber-400 text-stone-950 shadow'
                : 'bg-stone-900 text-stone-300 hover:bg-stone-800 border border-white/5'
            }`}
          >
            <IdCard className="w-3.5 h-3.5 shrink-0" />
            <span>IDs &amp; License ({docCount})</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setActivePocket('CARDS');
              setFeedback(null);
            }}
            className={`py-2 px-2 rounded-xl text-[11px] font-black flex items-center justify-center gap-1.5 transition cursor-pointer ${
              activePocket === 'CARDS'
                ? 'bg-emerald-400 text-stone-950 shadow'
                : 'bg-stone-900 text-stone-300 hover:bg-stone-800 border border-white/5'
            }`}
          >
            <CreditCard className="w-3.5 h-3.5 shrink-0" />
            <span>Debit Cards ({debitCards.length}/{MAX_WALLET_DEBIT_CARDS})</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setActivePocket('CAR_DOCS');
              setFeedback(null);
            }}
            className={`py-2 px-2 rounded-xl text-[11px] font-black flex items-center justify-center gap-1.5 transition cursor-pointer ${
              activePocket === 'CAR_DOCS'
                ? 'bg-sky-400 text-stone-950 shadow'
                : 'bg-stone-900 text-stone-300 hover:bg-stone-800 border border-white/5'
            }`}
          >
            <FileText className="w-3.5 h-3.5 shrink-0" />
            <span>Car Docs ({uniqueOwned.length})</span>
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-3.5 space-y-3">
          {feedback && (
            <div className="px-3 py-2 rounded-xl bg-amber-500/15 border border-amber-400/40 text-amber-200 text-xs font-mono">
              {feedback}
            </div>
          )}

          {/* POCKET 1: NIN & DRIVER'S LICENSE */}
          {activePocket === 'IDS' && (
            <div className="space-y-3">
              {/* NIN Card */}
              <div className="rounded-2xl border border-emerald-400/35 bg-gradient-to-br from-emerald-950/60 via-stone-900 to-stone-950 p-3.5 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-emerald-400" />
                    <span className="text-xs font-black tracking-wide text-emerald-300 uppercase">
                      NIMC National ID (NIN)
                    </span>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold ${
                      nin
                        ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/40'
                        : 'bg-rose-500/20 text-rose-300 border border-rose-400/40'
                    }`}
                  >
                    {nin ? 'VERIFIED' : 'NOT ENROLLED'}
                  </span>
                </div>
                {nin ? (
                  <div className="grid grid-cols-2 gap-2 text-xs font-mono pt-1">
                    <div>
                      <div className="text-[10px] text-stone-400">HOLDER</div>
                      <div className="font-bold text-white">{nin.holderName || playerName}</div>
                    </div>
                    <div>
                      <div className="text-[10px] text-stone-400">NIN NUMBER</div>
                      <div className="font-bold text-emerald-300">{nin.docNumber}</div>
                    </div>
                    <div>
                      <div className="text-[10px] text-stone-400">ISSUED</div>
                      <div className="text-stone-200">Day {nin.issuedDay}</div>
                    </div>
                    <div>
                      <div className="text-[10px] text-stone-400">STATUS</div>
                      <div className="text-emerald-300">Lifetime Valid</div>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center justify-between gap-2 pt-1">
                    <p className="text-xs text-stone-300">
                      Enroll your NIN at the Civil Registry to unlock banking, loans &amp; corporate registration.
                    </p>
                    {onOpenCivilRegistry && (
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onOpenCivilRegistry();
                        }}
                        className="px-2.5 py-1.5 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-stone-950 font-black text-[11px] shrink-0 cursor-pointer"
                      >
                        Go to Registry
                      </button>
                    )}
                  </div>
                )}
              </div>

              {/* Driver's License Card */}
              <div className="rounded-2xl border border-amber-400/35 bg-gradient-to-br from-amber-950/50 via-stone-900 to-stone-950 p-3.5 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <IdCard className="w-4 h-4 text-amber-400" />
                    <span className="text-xs font-black tracking-wide text-amber-300 uppercase">
                      FRSC Driver&apos;s License
                    </span>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold ${
                      driverLicense
                        ? driverLicense.expiresDay !== null && driverLicense.expiresDay < dayNumber
                          ? 'bg-rose-500/20 text-rose-300 border border-rose-400/40'
                          : 'bg-amber-500/20 text-amber-300 border border-amber-400/40'
                        : 'bg-rose-500/20 text-rose-300 border border-rose-400/40'
                    }`}
                  >
                    {driverLicense
                      ? driverLicense.expiresDay !== null && driverLicense.expiresDay < dayNumber
                        ? 'EXPIRED'
                        : 'ACTIVE'
                      : 'MISSING'}
                  </span>
                </div>
                {driverLicense ? (
                  <div className="grid grid-cols-2 gap-2 text-xs font-mono pt-1">
                    <div>
                      <div className="text-[10px] text-stone-400">DRIVER</div>
                      <div className="font-bold text-white">{driverLicense.holderName || playerName}</div>
                    </div>
                    <div>
                      <div className="text-[10px] text-stone-400">LICENSE NO.</div>
                      <div className="font-bold text-amber-300">{driverLicense.docNumber}</div>
                    </div>
                    <div>
                      <div className="text-[10px] text-stone-400">CLASS</div>
                      <div className="text-stone-200">{driverLicense.classOrCategory || 'CLASS D (COMMERCIAL)'}</div>
                    </div>
                    <div>
                      <div className="text-[10px] text-stone-400">EXPIRES</div>
                      <div className="text-stone-200">
                        {driverLicense.expiresDay ? `Day ${driverLicense.expiresDay}` : 'Permanent'}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center justify-between gap-2 pt-1">
                    <p className="text-xs text-stone-300">
                      Get your FRSC Driver&apos;s License at Civil Registry to avoid LASTMA/Police impound fines!
                    </p>
                    {onOpenCivilRegistry && (
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onOpenCivilRegistry();
                        }}
                        className="px-2.5 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-stone-950 font-black text-[11px] shrink-0 cursor-pointer"
                      >
                        Get License
                      </button>
                    )}
                  </div>
                )}
              </div>

              {islandPass && (
                <div className="rounded-2xl border border-sky-400/30 bg-sky-950/30 p-3 flex items-center justify-between text-xs font-mono">
                  <div>
                    <div className="font-black text-sky-300">ISLAND COMMERCIAL WORK PASS</div>
                    <div className="text-stone-300 text-[11px]">
                      {islandPass.docNumber} · Expires Day {islandPass.expiresDay ?? 'Never'}
                    </div>
                  </div>
                  <CheckCircle2 className="w-4 h-4 text-sky-400 shrink-0" />
                </div>
              )}
            </div>
          )}

          {/* POCKET 2: BANK DEBIT CARDS (MAX 2) */}
          {activePocket === 'CARDS' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs font-mono text-stone-300 bg-stone-900/80 border border-white/10 rounded-xl px-3 py-2">
                <span>Linked Bank Debit Cards</span>
                <span className="font-black text-emerald-300">
                  {debitCards.length} / {MAX_WALLET_DEBIT_CARDS} SLOTS USED
                </span>
              </div>

              {debitCards.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-stone-700 bg-stone-900/40 p-4 text-center text-xs text-stone-400">
                  No bank debit cards in your wallet yet. Issue up to 2 bank cards below to pay at POS terminals &amp; ATMs.
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {debitCards.map((card) => (
                    <div
                      key={card.id}
                      style={{ background: `linear-gradient(135deg, ${card.colorHex}dd, #09090b)` }}
                      className="rounded-2xl border border-white/20 p-3.5 shadow-xl flex flex-col justify-between min-h-[145px] relative overflow-hidden"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-black tracking-wide text-white uppercase">
                          {card.bankName}
                        </span>
                        <span className="px-2 py-0.5 rounded bg-black/35 text-[10px] font-mono font-bold text-amber-200">
                          {card.network}
                        </span>
                      </div>
                      <div className="my-2 font-mono text-sm tracking-widest font-bold text-white">
                        •••• •••• •••• {card.last4}
                      </div>
                      <div className="flex items-end justify-between gap-2 text-[10px] font-mono text-stone-200">
                        <div>
                          <div className="text-stone-300/70">CARDHOLDER</div>
                          <div className="font-bold uppercase truncate max-w-[115px]">{card.holderName}</div>
                        </div>
                        <div>
                          <div className="text-stone-300/70">EXP</div>
                          <div className="font-bold">{card.expiryLabel}</div>
                        </div>
                        <div className="flex items-center gap-1">
                          {onToggleFreezeCard && (
                            <button
                              type="button"
                              onClick={() => onToggleFreezeCard(card.id)}
                              className="p-1.5 rounded-lg bg-black/40 hover:bg-black/65 text-white cursor-pointer"
                              title={card.frozen ? 'Unfreeze Card' : 'Freeze Card'}
                            >
                              {card.frozen ? <Lock className="w-3.5 h-3.5 text-rose-300" /> : <Unlock className="w-3.5 h-3.5 text-emerald-300" />}
                            </button>
                          )}
                          {onRemoveDebitCard && (
                            <button
                              type="button"
                              onClick={() => onRemoveDebitCard(card.id)}
                              className="p-1.5 rounded-lg bg-black/40 hover:bg-rose-600/80 text-white cursor-pointer"
                              title="Remove Card from Wallet"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                      {card.frozen && (
                        <div className="mt-1.5 text-[10px] font-mono font-bold text-rose-200 bg-rose-950/80 rounded px-2 py-0.5 text-center">
                          CARD FROZEN
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {/* Issue New Debit Card (up to 2 max) */}
              {debitCards.length < MAX_WALLET_DEBIT_CARDS && onIssueDebitCard && (
                <div className="rounded-2xl border border-emerald-400/25 bg-stone-900/70 p-3 space-y-2">
                  <div className="text-[11px] font-black text-emerald-300 uppercase">
                    Issue New Bank Debit Card (₦1,500 Card Fee · Max 2)
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {BANK_CARD_OPTIONS.map((opt) => {
                      const alreadyHasBank = debitCards.some((c) => c.bankName === opt.bankName);
                      return (
                        <button
                          key={opt.bankName}
                          type="button"
                          disabled={alreadyHasBank}
                          onClick={() => {
                            const res = onIssueDebitCard(opt.bankName, opt.network, opt.colorHex);
                            setFeedback(res.msg);
                            if (res.ok) soundEngine.playCoin();
                          }}
                          className={`px-3 py-2 rounded-xl border text-left flex items-center justify-between gap-2 text-xs font-bold transition ${
                            alreadyHasBank
                              ? 'bg-stone-900/40 border-stone-800 text-stone-500 cursor-not-allowed'
                              : 'bg-stone-950 hover:bg-stone-800 border-white/10 text-white cursor-pointer'
                          }`}
                        >
                          <div className="min-w-0">
                            <div className="truncate">{opt.bankName}</div>
                            <div className="text-[10px] font-mono text-stone-400">{opt.network} Debit</div>
                          </div>
                          <Plus className="w-4 h-4 text-emerald-400 shrink-0" />
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* POCKET 3: CAR DOCUMENTS */}
          {activePocket === 'CAR_DOCS' && (
            <div className="space-y-2.5">
              {uniqueOwned.map((vehId, idx) => {
                const spec = DEALERSHIP_VEHICLE_MAP[vehId];
                const maint = vehicleMaintenance[vehId];
                const plate = makePlateNumber(vehId, idx);
                const isEquipped = vehId === selectedVehicleId;
                const isKnocked = Boolean(maint?.engineKnocked);
                return (
                  <div
                    key={vehId}
                    className={`rounded-2xl border p-3.5 space-y-2 ${
                      isEquipped
                        ? 'border-sky-400/50 bg-sky-950/25'
                        : 'border-white/10 bg-stone-900/60'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <Car className="w-4 h-4 text-sky-400 shrink-0" />
                        <span className="text-xs font-black text-white truncate">
                          {spec?.name || vehId}
                        </span>
                        {isEquipped && (
                          <span className="px-1.5 py-0.5 rounded bg-sky-500/20 border border-sky-400/40 text-[9px] font-mono font-bold text-sky-300">
                            DRIVING
                          </span>
                        )}
                      </div>
                      <span className="px-2 py-0.5 rounded bg-white text-stone-950 font-mono font-black text-[10px] border border-blue-600 shrink-0">
                        {plate}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-[11px] font-mono">
                      <div>
                        <div className="text-[9.5px] text-stone-400">PROOF OF OWNERSHIP</div>
                        <div className="text-emerald-300 font-bold truncate">{playerName}</div>
                      </div>
                      <div>
                        <div className="text-[9.5px] text-stone-400">ROAD WORTHINESS</div>
                        <div className={isKnocked ? 'text-rose-400 font-bold' : 'text-emerald-300 font-bold'}>
                          {isKnocked ? 'FAILED (ENGINE)' : 'CERTIFIED OK'}
                        </div>
                      </div>
                      <div>
                        <div className="text-[9.5px] text-stone-400">INSURANCE / HACKNEY</div>
                        <div className="text-sky-300 font-bold">Valid · Day {dayNumber + 30}</div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
