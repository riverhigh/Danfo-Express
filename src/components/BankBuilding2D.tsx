import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Building2,
  CheckCircle2,
  Clock,
  CreditCard,
  FileText,
  Receipt,
  ShieldCheck,
  Users,
  Wallet,
} from 'lucide-react';
import { soundEngine } from '../audio/soundEngine';

export type BankingHallMode = 'POS_KIOSK' | 'BANK_HALL';

interface BankBuilding2DProps {
  isOpen: boolean;
  initialMode?: BankingHallMode;
  allowBankHall?: boolean;
  onClose: () => void;
  walletNaira: number;
  bankBalanceNaira: number;
  playerName: string;
  onUpdateBalances: (newWalletNaira: number, newBankBalanceNaira: number, logMessage: string) => void;
  storyQuestStep?: string;
  onCompleteTonyBankStory?: (bankName: string) => void;
  primaryBankId?: string;
  openedBankIds?: string[];
  onOpenOrSwitchBank?: (bankName: string, openFeeNaira: number) => void;
  starterBankLoanTaken?: boolean;
  starterBankLoanBalanceNaira?: number;
  onTakeStarterBankLoan?: () => { ok: boolean; msg: string };
  onRepayStarterBankLoan?: (amountNaira: number) => { ok: boolean; msg: string };
}

export interface NigerianBankSpec {
  name: string;
  shortTag: string;
  colorClass: string;
  perkSummary: string;
  starterLimitNaira: number;
  cardDays: number;
  openExtraFeeNaira: number;
  tellerFeeNote: string;
}

export const NIGERIAN_BANK_SPECS: NigerianBankSpec[] = [
  {
    name: 'Eko Crest Bank',
    shortTag: 'EKO CREST',
    colorClass: 'border-rose-400/70 bg-rose-950/35 text-rose-200',
    perkSummary: '+10% daily savings bonus & ₦0 counter deposit fee',
    starterLimitNaira: 1_000_000,
    cardDays: 7,
    openExtraFeeNaira: 15_000,
    tellerFeeNote: '₦0 Counter Fee',
  },
  {
    name: 'First Naija Bank',
    shortTag: 'FIRST NAIJA',
    colorClass: 'border-blue-400/70 bg-blue-950/35 text-blue-200',
    perkSummary: '₦2M starter account limit & fast 3-day debit card delivery',
    starterLimitNaira: 2_000_000,
    cardDays: 3,
    openExtraFeeNaira: 20_000,
    tellerFeeNote: '₦2M High Limit',
  },
  {
    name: 'Guaranty Trust (GT)',
    shortTag: 'GT BANK',
    colorClass: 'border-orange-400/70 bg-orange-950/35 text-orange-200',
    perkSummary: 'Zero-fee instant transfers & extra vault fraud protection',
    starterLimitNaira: 1_500_000,
    cardDays: 5,
    openExtraFeeNaira: 18_000,
    tellerFeeNote: '₦0 Transfer Fee',
  },
  {
    name: 'Access Gold Bank',
    shortTag: 'ACCESS GOLD',
    colorClass: 'border-emerald-400/70 bg-emerald-950/35 text-emerald-200',
    perkSummary: '2% cashback perk on fuel/repairs & low loan interest rate',
    starterLimitNaira: 1_250_000,
    cardDays: 5,
    openExtraFeeNaira: 15_000,
    tellerFeeNote: '2% Cashback',
  },
];

type BankZoneId = 'POS_OUTSIDE' | 'MANTRAP' | 'QUEUE_LOUNGE' | 'TELLER_COUNTER';

interface BankZone {
  id: BankZoneId;
  label: string;
  xPercent: number;
  yPercent: number;
}

const BANK_ZONES: Record<BankZoneId, BankZone> = {
  POS_OUTSIDE: { id: 'POS_OUTSIDE', label: 'Aunty POS Stand', xPercent: 50, yPercent: 56 },
  MANTRAP: { id: 'MANTRAP', label: 'Security Mantrap', xPercent: 18, yPercent: 58 },
  QUEUE_LOUNGE: { id: 'QUEUE_LOUNGE', label: 'Ticket Queue Lounge', xPercent: 48, yPercent: 60 },
  TELLER_COUNTER: { id: 'TELLER_COUNTER', label: 'Counter 02 Teller', xPercent: 80, yPercent: 50 },
};

const QUEUE_AHEAD = [
  { ticket: 'B-041', name: 'Alhaji Musa', detail: '4 bundles of ₦1,000 notes' },
  { ticket: 'B-042', name: 'Madam Ngozi', detail: 'BVN & bulk slip check' },
  { ticket: 'B-043', name: 'Chinedu', detail: 'Counter 2 note counting' },
];

export function calculatePosFeeNaira(amount: number): number {
  if (amount <= 0) return 0;
  if (amount <= 20000) return 300;
  if (amount <= 50000) return 500;
  return 1000;
}

export const MIN_POS_DEPOSIT_NAIRA = 20000;
export const MIN_BANK_DEPOSIT_NAIRA = 60000;

export const BankBuilding2D: React.FC<BankBuilding2DProps> = ({
  isOpen,
  initialMode = 'BANK_HALL',
  allowBankHall = true,
  onClose,
  walletNaira,
  bankBalanceNaira,
  playerName,
  onUpdateBalances,
  storyQuestStep,
  onCompleteTonyBankStory,
  primaryBankId = '',
  openedBankIds = [],
  onOpenOrSwitchBank,
  starterBankLoanTaken = false,
  starterBankLoanBalanceNaira = 0,
  onTakeStarterBankLoan,
  onRepayStarterBankLoan,
}) => {
  const isStandalonePos = !allowBankHall || initialMode === 'POS_KIOSK';
  const effectiveInitialMode: BankingHallMode = isStandalonePos ? 'POS_KIOSK' : 'BANK_HALL';
  const [mode, setMode] = useState<BankingHallMode>(effectiveInitialMode);
  const [selectedStoryBank, setSelectedStoryBank] = useState<string>(primaryBankId || 'Eko Crest Bank');
  const activeBankSpec = NIGERIAN_BANK_SPECS.find((b) => b.name === (primaryBankId || selectedStoryBank)) || NIGERIAN_BANK_SPECS[0];
  const [loanFeedback, setLoanFeedback] = useState<{ ok: boolean; msg: string } | null>(null);
  const [activeZone, setActiveZone] = useState<BankZoneId>(
    effectiveInitialMode === 'POS_KIOSK' ? 'POS_OUTSIDE' : 'MANTRAP'
  );

  // POS State
  const [posAction, setPosAction] = useState<'DEPOSIT' | 'WITHDRAW'>('DEPOSIT');
  const [posAmountInput, setPosAmountInput] = useState<string>('20000');
  const [posError, setPosError] = useState<string | null>(null);
  const [posReceipt, setPosReceipt] = useState<{
    type: 'DEPOSIT' | 'WITHDRAW';
    amount: number;
    fee: number;
    ref: string;
    time: string;
  } | null>(null);

  // Bank Hall Teller State
  const [passedMantrap, setPassedMantrap] = useState<boolean>(false);
  const [hasTicket, setHasTicket] = useState<boolean>(false);
  const [queueIndex, setQueueIndex] = useState<number>(0);
  const [tellerAction, setTellerAction] = useState<'DEPOSIT_BULK' | 'WITHDRAW_BULK'>('DEPOSIT_BULK');
  const [tellerAmountInput, setTellerAmountInput] = useState<string>('60000');
  const [isCountingCash, setIsCountingCash] = useState<boolean>(false);
  const [tellerError, setTellerError] = useState<string | null>(null);
  const [tellerReceipt, setTellerReceipt] = useState<{
    type: 'DEPOSIT_BULK' | 'WITHDRAW_BULK';
    amount: number;
    ref: string;
    time: string;
  } | null>(null);

  const playerTicket = 'B-044';
  const excessOverFloat = Math.max(0, Math.round(walletNaira - 5000));
  const timersRef = useRef<number[]>([]);

  const clearScheduledTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  useEffect(() => {
    return () => {
      clearScheduledTimers();
    };
  }, []);

  useEffect(() => {
    if (!isOpen) {
      clearScheduledTimers();
      setIsCountingCash(false);
      return;
    }
    const nextMode: BankingHallMode = !allowBankHall || initialMode === 'POS_KIOSK' ? 'POS_KIOSK' : 'BANK_HALL';
    setMode(nextMode);
    setActiveZone(
      nextMode === 'POS_KIOSK'
        ? 'POS_OUTSIDE'
        : passedMantrap
        ? queueIndex >= QUEUE_AHEAD.length
          ? 'TELLER_COUNTER'
          : 'QUEUE_LOUNGE'
        : 'MANTRAP'
    );
    setPosError(null);
    setTellerError(null);
    setLoanFeedback(null);

    if (walletNaira > 5000) {
      const excess = Math.max(0, Math.round(walletNaira - 5000));
      setPosAction('DEPOSIT');
      setPosAmountInput(String(Math.min(100000, Math.max(MIN_POS_DEPOSIT_NAIRA, excess))));
      setTellerAction('DEPOSIT_BULK');
      setTellerAmountInput(String(Math.max(MIN_BANK_DEPOSIT_NAIRA, excess)));
    } else if (bankBalanceNaira > 0) {
      setPosAction('WITHDRAW');
      setPosAmountInput(String(Math.min(10000, bankBalanceNaira)));
      setTellerAction('WITHDRAW_BULK');
      setTellerAmountInput(String(Math.min(50000, bankBalanceNaira)));
    } else {
      setPosAction('DEPOSIT');
      setPosAmountInput(String(MIN_POS_DEPOSIT_NAIRA));
      setTellerAction('DEPOSIT_BULK');
      setTellerAmountInput(String(MIN_BANK_DEPOSIT_NAIRA));
    }
  }, [isOpen, initialMode, allowBankHall, walletNaira, bankBalanceNaira]);

  useEffect(() => {
    if (!isOpen || mode !== 'BANK_HALL' || !hasTicket || queueIndex >= QUEUE_AHEAD.length) {
      return;
    }
    const timer = window.setTimeout(() => {
      const nextIdx = queueIndex + 1;
      setQueueIndex(nextIdx);
      if (nextIdx < QUEUE_AHEAD.length) {
        soundEngine.playBankQueueChime(QUEUE_AHEAD[nextIdx].ticket, 2, true);
      } else {
        setActiveZone('TELLER_COUNTER');
        soundEngine.playBankQueueChime(playerTicket, 2, true);
      }
    }, 2800);
    return () => window.clearTimeout(timer);
  }, [isOpen, mode, hasTicket, queueIndex]);

  if (!isOpen) return null;

  const parsedPosAmount = Math.max(0, Math.floor(Number(posAmountInput) || 0));
  const currentPosFee = calculatePosFeeNaira(parsedPosAmount);
  const parsedTellerAmount = Math.max(0, Math.floor(Number(tellerAmountInput) || 0));

  const isPlayerTurnAtTeller = hasTicket && queueIndex >= QUEUE_AHEAD.length;
  const peopleAheadCount = hasTicket ? Math.max(0, QUEUE_AHEAD.length - queueIndex) : QUEUE_AHEAD.length;
  const currentServingTicket = isPlayerTurnAtTeller
    ? playerTicket
    : hasTicket
    ? QUEUE_AHEAD[queueIndex]?.ticket || 'B-041'
    : 'B-040';

  const handleSelectZone = (zoneId: BankZoneId) => {
    if (isStandalonePos) {
      if (zoneId !== 'POS_OUTSIDE') {
        soundEngine.playPosBeep(false);
        setPosError('POS Stand is separate from banks. Drive to a physical Bank branch and walk inside for Bank Hall services.');
      }
      return;
    }
    if (zoneId === 'POS_OUTSIDE') {
      return;
    }
    if (!allowBankHall) {
      soundEngine.playPosBeep(false);
      setPosError('Step out of your vehicle and walk inside a Bank branch to enter the Banking Hall.');
      return;
    }
    setActiveZone(zoneId);
    setMode('BANK_HALL');
    if (zoneId === 'MANTRAP' && !passedMantrap) {
      handleEnterHall();
    } else if ((zoneId === 'QUEUE_LOUNGE' || zoneId === 'TELLER_COUNTER') && !passedMantrap) {
      handleEnterHall();
    }
  };

  const handleEnterHall = () => {
    soundEngine.playBankDoorMantrap();
    setPassedMantrap(true);
    setHasTicket(true);
    setQueueIndex(0);
    setActiveZone('QUEUE_LOUNGE');
    setTellerReceipt(null);
    setTellerError(null);
    const chimeId = window.setTimeout(() => {
      soundEngine.playBankQueueChime(QUEUE_AHEAD[0].ticket, 2, true);
    }, 500);
    timersRef.current.push(chimeId);
  };

  const handleAdvanceQueue = () => {
    if (!hasTicket) {
      handleEnterHall();
      return;
    }
    if (queueIndex < QUEUE_AHEAD.length) {
      const nextIdx = queueIndex + 1;
      setQueueIndex(nextIdx);
      if (nextIdx < QUEUE_AHEAD.length) {
        soundEngine.playBankQueueChime(QUEUE_AHEAD[nextIdx].ticket, 2, true);
      } else {
        setActiveZone('TELLER_COUNTER');
        soundEngine.playBankQueueChime(playerTicket, 2, true);
      }
    }
  };

  const handlePosSubmit = () => {
    setPosError(null);
    setPosReceipt(null);
    if (parsedPosAmount <= 0) {
      soundEngine.playPosBeep(false);
      setPosError('Enter a Naira amount first.');
      return;
    }
    if (posAction === 'DEPOSIT' && parsedPosAmount < MIN_POS_DEPOSIT_NAIRA) {
      soundEngine.playPosBeep(false);
      setPosError(`POS minimum cash deposit is ₦${MIN_POS_DEPOSIT_NAIRA.toLocaleString()}.`);
      return;
    }
    if (parsedPosAmount > 100000) {
      soundEngine.playPosBeep(false);
      setPosError('POS agent limit is ₦100,000. Step inside the Banking Hall for larger sums.');
      return;
    }

    if (posAction === 'WITHDRAW') {
      const totalBankDebit = parsedPosAmount + currentPosFee;
      if (bankBalanceNaira < totalBankDebit) {
        soundEngine.playPosBeep(false);
        setPosError(
          `Insufficient bank funds. Need ₦${totalBankDebit.toLocaleString()} (includes ₦${currentPosFee.toLocaleString()} POS fee).`
        );
        return;
      }
      soundEngine.playPosBeep(true);
      onUpdateBalances(
        walletNaira + parsedPosAmount,
        bankBalanceNaira - totalBankDebit,
        `💳 POS WITHDRAWAL: Withdrew ₦${parsedPosAmount.toLocaleString()} cash (₦${currentPosFee} POS fee).`
      );
      setPosReceipt({
        type: 'WITHDRAW',
        amount: parsedPosAmount,
        fee: currentPosFee,
        ref: `POS-${Math.floor(100000 + Math.random() * 900000)}`,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      });
    } else {
      const totalWalletNeeded = parsedPosAmount + currentPosFee;
      if (walletNaira < totalWalletNeeded) {
        soundEngine.playPosBeep(false);
        setPosError(
          `Need ₦${totalWalletNeeded.toLocaleString()} cash in pocket (includes ₦${currentPosFee.toLocaleString()} POS fee).`
        );
        return;
      }
      soundEngine.playPosBeep(true);
      onUpdateBalances(
        walletNaira - totalWalletNeeded,
        bankBalanceNaira + parsedPosAmount,
        `💳 POS DEPOSIT: Banked ₦${parsedPosAmount.toLocaleString()} via Aunty POS (₦${currentPosFee} fee).`
      );
      setPosReceipt({
        type: 'DEPOSIT',
        amount: parsedPosAmount,
        fee: currentPosFee,
        ref: `POS-${Math.floor(100000 + Math.random() * 900000)}`,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      });
    }
  };

  const handleTellerSubmit = (overrideAction?: 'DEPOSIT_BULK' | 'WITHDRAW_BULK', overrideAmount?: number) => {
    const actionToRun = overrideAction || tellerAction;
    const amt = overrideAmount !== undefined ? overrideAmount : parsedTellerAmount;
    setTellerError(null);
    setTellerReceipt(null);

    if (amt <= 0) {
      setTellerError('Enter a valid Naira amount for the teller.');
      return;
    }

    if (actionToRun === 'DEPOSIT_BULK' && amt < MIN_BANK_DEPOSIT_NAIRA) {
      soundEngine.playPosBeep(false);
      setTellerError(
        `Bank Hall minimum cash deposit is ₦${MIN_BANK_DEPOSIT_NAIRA.toLocaleString()}. Use POS (min ₦${MIN_POS_DEPOSIT_NAIRA.toLocaleString()}) for smaller deposits.`
      );
      return;
    }

    if (actionToRun === 'WITHDRAW_BULK') {
      if (bankBalanceNaira < amt) {
        soundEngine.playPosBeep(false);
        setTellerError(
          `Bank balance is ₦${bankBalanceNaira.toLocaleString()} — deposit trip earnings before withdrawing.`
        );
        return;
      }
      setIsCountingCash(true);
      soundEngine.playBankCashCounter();
      const withdrawId = window.setTimeout(() => {
        soundEngine.playBankTellerStamp();
        setIsCountingCash(false);
        onUpdateBalances(
          walletNaira + amt,
          bankBalanceNaira - amt,
          `🏦 TELLER WITHDRAWAL: Collected ₦${amt.toLocaleString()} cash at Counter 02 (₦0 fee).`
        );
        setTellerReceipt({
          type: 'WITHDRAW_BULK',
          amount: amt,
          ref: `EKO-WD-${Math.floor(100000 + Math.random() * 900000)}`,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        });
      }, 750);
      timersRef.current.push(withdrawId);
    } else {
      if (walletNaira < amt) {
        soundEngine.playPosBeep(false);
        setTellerError(`You only have ₦${walletNaira.toLocaleString()} cash in your pocket.`);
        return;
      }
      setIsCountingCash(true);
      soundEngine.playBankCashCounter();
      const depositId = window.setTimeout(() => {
        soundEngine.playBankTellerStamp();
        setIsCountingCash(false);
        onUpdateBalances(
          walletNaira - amt,
          bankBalanceNaira + amt,
          `🏦 BANK DEPOSIT: Banked ₦${amt.toLocaleString()} at Counter 02 (₦0 fee)!`
        );
        setTellerReceipt({
          type: 'DEPOSIT_BULK',
          amount: amt,
          ref: `EKO-DP-${Math.floor(100000 + Math.random() * 900000)}`,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        });
      }, 750);
      timersRef.current.push(depositId);
    }
  };

  const avatarPos = BANK_ZONES[activeZone];

  return (
    <div className="fixed inset-0 z-[75] bg-stone-950 text-stone-100 flex flex-col overflow-hidden select-none font-['Plus_Jakarta_Sans',sans-serif]">
      {/* TOP BAR: BANK TITLE, BALANCES & CLEAN EXIT */}
      <header className="shrink-0 bg-stone-900 border-b border-stone-800 px-3 sm:px-6 py-3 pt-[max(12px,env(safe-area-inset-top,12px))] flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-rose-600/20 border border-rose-400/60 flex items-center justify-center text-rose-300 shrink-0">
            <Building2 className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <h1 className="text-sm sm:text-base font-black font-['Bungee'] text-white leading-tight truncate">
              {isStandalonePos ? 'AUNTY FOLAKE POS KIOSK' : `${(primaryBankId || 'BANKING HALL').toUpperCase()}`}
            </h1>
            <p className="text-[11px] font-mono text-stone-400 truncate">
              {isStandalonePos
                ? 'Roadside POS Agent · Independent Cash In/Out Stand'
                : primaryBankId
                ? `Active Account: ${activeBankSpec.perkSummary}`
                : 'Ikeja Branch · Walk-In Banking Hall'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 ml-auto">
          <div className="px-2.5 py-1.5 rounded-xl bg-stone-950 border border-emerald-500/40 text-right">
            <div className="text-[9px] font-mono text-stone-400 uppercase">Pocket</div>
            <div className="text-xs sm:text-sm font-mono font-black text-emerald-400 tabular-nums">
              ₦{walletNaira.toLocaleString()}
            </div>
          </div>
          <div className="px-2.5 py-1.5 rounded-xl bg-stone-950 border border-sky-500/40 text-right">
            <div className="text-[9px] font-mono text-stone-400 uppercase">Bank</div>
            <div className="text-xs sm:text-sm font-mono font-black text-sky-400 tabular-nums">
              ₦{bankBalanceNaira.toLocaleString()}
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] px-3.5 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 active:scale-95 text-stone-950 font-['Bungee'] text-xs flex items-center gap-1.5 shadow cursor-pointer shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{isStandalonePos ? 'LEAVE POS' : 'EXIT BANK'}</span>
          </button>
        </div>
      </header>

      {/* MAIN CONTENT: 2D INTERACTIVE BUILDING FLOORPLAN + COUNTER CONTROLS */}
      <div className="flex-1 overflow-y-auto px-3 sm:px-6 py-4 space-y-4 max-w-4xl w-full mx-auto pb-[max(20px,env(safe-area-inset-bottom,20px))]">
        {/* 2D INTERACTIVE BANK COMPOUND FLOORPLAN (BANK HALL ONLY — STRICTLY SEPARATED FROM POS) */}
        {mode === 'BANK_HALL' && allowBankHall && (
        <section className="bg-stone-900 border border-stone-800 rounded-2xl p-3 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-amber-300">
              {isStandalonePos
                ? 'Roadside POS Stand (Separate from Banks)'
                : `Tap a room to walk: ${avatarPos.label}`}
            </span>
            <div className="flex items-center gap-1.5 bg-stone-950 p-1 rounded-xl border border-stone-800">
              {isStandalonePos ? (
                <span className="min-h-[36px] px-2.5 rounded-lg text-[11px] font-mono font-black bg-sky-400 text-stone-950 flex items-center">
                  Standalone POS Stand
                </span>
              ) : (
                <span className="min-h-[36px] px-2.5 rounded-lg text-[11px] font-mono font-black bg-rose-500 text-white flex items-center">
                  Banking Hall
                </span>
              )}
            </div>
          </div>

          {/* 2D Architectural Cutaway Map — Strictly Separated Physical Locations */}
          {isStandalonePos ? (
            <div className="relative w-full h-40 sm:h-44 rounded-xl overflow-hidden border-2 border-sky-500/50 bg-[#18191e] flex items-center justify-center p-4">
              <div
                className="absolute inset-0 bg-stone-800/80"
                style={{
                  backgroundImage:
                    'repeating-linear-gradient(0deg, rgba(255,255,255,0.03) 0px, rgba(255,255,255,0.03) 14px, transparent 14px, transparent 28px)',
                }}
              />
              <div className="relative z-10 flex flex-col sm:flex-row items-center gap-4 text-center sm:text-left">
                <div className="w-16 h-16 rounded-full bg-gradient-to-br from-sky-400 to-amber-400 border-2 border-white/80 flex items-center justify-center text-3xl shadow-lg shrink-0">
                  ⛱️
                </div>
                <div className="space-y-1">
                  <div className="text-sm font-black font-['Bungee'] text-sky-300">
                    ROADSIDE POS UMBRELLA STAND
                  </div>
                  <div className="text-xs font-mono text-stone-200">
                    Quick cash deposits &amp; withdrawals up to ₦100,000 · POS fees apply.
                  </div>
                  <div className="text-[11px] font-mono text-amber-300">
                    Bank Hall, account registration &amp; loans are separate — physically visit a Bank branch.
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="relative w-full h-48 sm:h-56 rounded-xl overflow-hidden border-2 border-stone-700 bg-[#18191e]">
              {/* Full-Width Marble Banking Hall Floor (No POS Stand Inside Bank) */}
              <div
                className="absolute inset-0 w-full"
                style={{
                  backgroundColor: '#252834',
                  backgroundImage:
                    'linear-gradient(to right, rgba(255,255,255,0.04) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.04) 1px, transparent 1px)',
                  backgroundSize: '28px 28px',
                }}
              />

              {/* Zone 1: Security Mantrap Airlock */}
              <button
                type="button"
                onClick={() => handleSelectZone('MANTRAP')}
                className={`absolute left-[5%] top-[20%] w-[24%] h-[60%] rounded-xl border-2 p-2 flex flex-col items-center justify-center gap-1 text-center transition-all cursor-pointer ${
                  activeZone === 'MANTRAP'
                    ? 'border-amber-400 bg-amber-950/60'
                    : passedMantrap
                    ? 'border-emerald-500/60 bg-emerald-950/30'
                    : 'border-stone-500 bg-stone-900/90 hover:border-amber-400'
                }`}
              >
                <ShieldCheck className={`w-6 h-6 ${passedMantrap ? 'text-emerald-400' : 'text-amber-400'}`} />
                <div className="text-[10px] font-mono font-bold text-white leading-tight">
                  {passedMantrap ? 'CLEAR' : 'MANTRAP'}
                </div>
              </button>

              {/* Zone 2: Ticket Dispenser & Queue Benches */}
              <button
                type="button"
                onClick={() => handleSelectZone('QUEUE_LOUNGE')}
                className={`absolute left-[34%] top-[14%] w-[29%] h-[72%] rounded-xl border-2 p-2 flex flex-col items-center justify-between text-center transition-all cursor-pointer ${
                  activeZone === 'QUEUE_LOUNGE'
                    ? 'border-amber-400 bg-amber-950/40'
                    : 'border-stone-600 bg-stone-900/70 hover:border-amber-400/60'
                }`}
              >
                <div className="w-full px-1.5 py-0.5 rounded bg-stone-950 border border-rose-500/50 text-[9px] font-mono font-black text-rose-300">
                  NOW: #{currentServingTicket}
                </div>
                <div className="flex items-center gap-1 text-sm">
                  {QUEUE_AHEAD.map((c, idx) => (
                    <span
                      key={c.ticket}
                      className={idx < queueIndex ? 'opacity-25' : 'opacity-100'}
                      title={c.name}
                    >
                      🧍🏾
                    </span>
                  ))}
                </div>
                <div className="text-[9px] font-mono font-bold text-stone-200 leading-tight">
                  {hasTicket ? `Token #${playerTicket}` : 'Queue Seats'}
                </div>
              </button>

              {/* Zone 3: Bulletproof Teller Counter 02 */}
              <button
                type="button"
                onClick={() => handleSelectZone('TELLER_COUNTER')}
                className={`absolute left-[68%] top-[12%] w-[27%] h-[76%] rounded-xl border-2 p-2 flex flex-col items-center justify-between text-center transition-all cursor-pointer ${
                  activeZone === 'TELLER_COUNTER' || isPlayerTurnAtTeller
                    ? 'border-emerald-400 bg-emerald-950/50 shadow-[0_0_20px_rgba(16,185,129,0.28)]'
                    : 'border-stone-600 bg-stone-900/70 hover:border-emerald-400/60'
                }`}
              >
                <div className="w-full h-2.5 rounded bg-sky-300/30 border border-sky-200/40" title="Bulletproof Glass" />
                <div className="text-xl">👨🏾‍💼</div>
                <div>
                  <div className="text-[10px] font-black text-emerald-300 leading-tight">COUNTER 02</div>
                  <div className="text-[9px] font-mono text-stone-300">₦0 Fee · Loans &amp; Bulk</div>
                </div>
              </button>

              {/* Animated 2D Driver Avatar Token */}
              <div
                className="absolute -translate-x-1/2 -translate-y-1/2 transition-all duration-500 ease-out pointer-events-none z-20 flex flex-col items-center"
                style={{ left: `${avatarPos.xPercent}%`, top: `${avatarPos.yPercent}%` }}
              >
                <div className="w-8 h-8 rounded-full bg-amber-400 border-2 border-white shadow-[0_4px_14px_rgba(0,0,0,0.8)] flex items-center justify-center text-sm font-black text-stone-950">
                  🧑🏾‍✈️
                </div>
                <span className="mt-0.5 px-1.5 py-0.5 rounded bg-stone-950/90 border border-amber-400/60 text-[8px] font-mono font-bold text-amber-300 whitespace-nowrap">
                  {playerName}
                </span>
              </div>
            </div>
          )}
          {!isStandalonePos && (
            <div className="text-[10.5px] font-mono text-stone-400">
              Need fast cash under ₦100k? POS stands are separate — drive to a roadside POS umbrella.
            </div>
          )}
        </section>
        )}

        {/* TONY BANK STORY QUEST ACTIVATION & MULTI-BANK LOCK-IN PERKS (ONLY INSIDE BANKING HALL) */}
        {!isStandalonePos && (
          <div className="bg-amber-950/45 border-2 border-amber-400/70 rounded-2xl p-4 space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="text-xs font-['Bungee'] text-amber-300">
                  {storyQuestStep === 'TONY_BANK'
                    ? '🏦 TONY REFERRAL · PICK YOUR FIRST BANK'
                    : `🏦 YOUR BANK ACCOUNT${primaryBankId ? ` · ${primaryBankId.toUpperCase()}` : ''}`}
                </div>
                <p className="text-xs text-amber-100/90 mt-0.5">
                  {!allowBankHall
                    ? 'Step out of your vehicle and walk inside the Banking Hall to register or manage your bank account.'
                    : primaryBankId
                    ? `You are registered at ${primaryBankId}. You can only bank here unless you pay to open another bank account below.`
                    : 'Each bank has unique perks. Once you open one, you are locked to it unless you open another account.'}
                </p>
              </div>
            </div>
            {allowBankHall && (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {NIGERIAN_BANK_SPECS.map((bank) => {
                    const isOpened = openedBankIds.includes(bank.name) || primaryBankId === bank.name;
                    const isPrimary = primaryBankId === bank.name;
                    const isSelected = selectedStoryBank === bank.name;
                    return (
                      <button
                        key={bank.name}
                        type="button"
                        onClick={() => setSelectedStoryBank(bank.name)}
                        className={`p-2.5 rounded-xl border text-left cursor-pointer transition ${
                          isSelected
                            ? 'bg-amber-400/20 border-amber-300 ring-1 ring-amber-300'
                            : 'bg-stone-950 border-stone-700 hover:border-amber-400/50'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-black text-white">{bank.name}</span>
                          <span className={`px-1.5 py-0.5 rounded text-[9px] font-mono font-bold ${isPrimary ? 'bg-emerald-400 text-stone-950' : isOpened ? 'bg-sky-400/20 text-sky-200' : 'bg-stone-800 text-stone-300'}`}>
                            {isPrimary ? 'ACTIVE' : isOpened ? 'OPENED' : `OPEN ₦${(bank.openExtraFeeNaira / 1000).toFixed(0)}k`}
                          </span>
                        </div>
                        <div className="text-[10.5px] text-amber-200/90 mt-1">{bank.perkSummary}</div>
                        <div className="text-[9.5px] font-mono text-stone-400 mt-0.5">
                          Limit ₦{(bank.starterLimitNaira / 1_000_000).toFixed(2)}M · Card in {bank.cardDays}d · {bank.tellerFeeNote}
                        </div>
                      </button>
                    );
                  })}
                </div>
                {(() => {
                  const chosen = NIGERIAN_BANK_SPECS.find((b) => b.name === selectedStoryBank) || NIGERIAN_BANK_SPECS[0];
                  const isAlreadyOpened = openedBankIds.includes(chosen.name) || primaryBankId === chosen.name;
                  if (storyQuestStep === 'TONY_BANK') {
                    return (
                      <button
                        type="button"
                        onClick={() => {
                          soundEngine.playBankTellerStamp();
                          onCompleteTonyBankStory?.(chosen.name);
                          onOpenOrSwitchBank?.(chosen.name, 0);
                        }}
                        className="w-full min-h-[46px] py-2.5 px-4 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-stone-950 font-['Bungee'] text-xs shadow cursor-pointer"
                      >
                        OPEN {chosen.name.toUpperCase()} (₦{(chosen.starterLimitNaira / 1_000_000).toFixed(2)}M LIMIT · CARD IN {chosen.cardDays}D)
                      </button>
                    );
                  }
                  if (primaryBankId !== chosen.name) {
                    return (
                      <button
                        type="button"
                        onClick={() => {
                          soundEngine.playBankTellerStamp();
                          onOpenOrSwitchBank?.(chosen.name, isAlreadyOpened ? 0 : chosen.openExtraFeeNaira);
                        }}
                        className="w-full min-h-[42px] py-2 px-4 rounded-xl bg-sky-400 hover:bg-sky-300 text-stone-950 font-['Bungee'] text-xs shadow cursor-pointer"
                      >
                        {isAlreadyOpened
                          ? `SWITCH ACTIVE BANK TO ${chosen.name.toUpperCase()}`
                          : `OPEN ${chosen.name.toUpperCase()} ACCOUNT (₦${chosen.openExtraFeeNaira.toLocaleString()} FEE)`}
                      </button>
                    );
                  }
                  return null;
                })()}
              </>
            )}
          </div>
        )}

        {/* STARTER BANK LOAN (BAD CREDIT: BORROW ₦75,000, REPAY ₦200,000) — BANK HALL ONLY */}
        {!isStandalonePos && allowBankHall && onTakeStarterBankLoan && primaryBankId && (
          <div className="bg-stone-900 border border-rose-400/50 rounded-2xl p-4 space-y-3">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="text-xs font-['Bungee'] text-rose-300">
                  💳 STARTER CREDIT LOAN · BAD CREDIT TERMS
                </div>
                <p className="text-xs text-stone-300 mt-0.5 leading-relaxed">
                  {!starterBankLoanTaken ? (
                    <>
                      Need help reaching your <strong className="text-amber-300">₦200,000</strong> bus down payment? Borrow{' '}
                      <strong className="text-emerald-300">₦75,000</strong> now into your bank account. Because of your credit history, total repayment is{' '}
                      <strong className="text-rose-300">₦200,000</strong>.
                    </>
                  ) : starterBankLoanBalanceNaira > 0 ? (
                    <>
                      Outstanding starter loan balance:{' '}
                      <strong className="text-rose-300 tabular-nums">₦{starterBankLoanBalanceNaira.toLocaleString()}</strong> / ₦200,000. Repay from Bank or Wallet below.
                    </>
                  ) : (
                    <span className="text-emerald-300 font-bold">Starter loan fully repaid! Credit standing restored.</span>
                  )}
                </p>
              </div>
              {starterBankLoanTaken && (
                <span
                  className={`px-2 py-1 rounded-lg text-[10px] font-mono font-black shrink-0 ${
                    starterBankLoanBalanceNaira > 0
                      ? 'bg-rose-500/20 border border-rose-400/60 text-rose-200'
                      : 'bg-emerald-500/20 border border-emerald-400/60 text-emerald-200'
                  }`}
                >
                  {starterBankLoanBalanceNaira > 0 ? 'OWING' : 'PAID OFF'}
                </span>
              )}
            </div>

            {!starterBankLoanTaken ? (
              <button
                type="button"
                onClick={() => {
                  const res = onTakeStarterBankLoan();
                  setLoanFeedback(res);
                  if (res.ok) soundEngine.playBankTellerStamp();
                }}
                className="w-full min-h-[44px] py-2.5 px-4 rounded-xl bg-rose-500 hover:bg-rose-400 active:scale-[0.99] text-white font-['Bungee'] text-xs shadow cursor-pointer"
              >
                BORROW ₦75,000 NOW (REPAY ₦200,000)
              </button>
            ) : starterBankLoanBalanceNaira > 0 && onRepayStarterBankLoan ? (
              <div className="grid grid-cols-3 gap-2">
                {[25_000, 50_000, starterBankLoanBalanceNaira].map((amt, idx) => {
                  const label = idx === 2 ? `PAY ALL (₦${amt.toLocaleString()})` : `PAY ₦${(amt / 1000).toFixed(0)}k`;
                  return (
                    <button
                      key={`${idx}-${amt}`}
                      type="button"
                      onClick={() => {
                        const res = onRepayStarterBankLoan(amt);
                        setLoanFeedback(res);
                        if (res.ok) soundEngine.playCoin();
                      }}
                      className="min-h-[40px] px-2 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-stone-950 font-['Bungee'] text-[10px] sm:text-xs cursor-pointer"
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
            ) : null}

            {loanFeedback && (
              <div
                className={`p-2.5 rounded-xl border text-xs font-mono ${
                  loanFeedback.ok
                    ? 'bg-emerald-950/60 border-emerald-500/50 text-emerald-200'
                    : 'bg-rose-950/60 border-rose-500/50 text-rose-200'
                }`}
              >
                {loanFeedback.msg}
              </div>
            )}
          </div>
        )}

        {/* ONE-TAP END-OF-DAY DEPOSIT BANNER WHENEVER PLAYER HAS >= ₦60,000 EXCESS CASH INSIDE BANK HALL */}
        {mode === 'BANK_HALL' && allowBankHall && excessOverFloat >= MIN_BANK_DEPOSIT_NAIRA && (
          <div className="bg-emerald-950/50 border border-emerald-400/60 rounded-2xl p-3.5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="text-xs font-black text-emerald-300 uppercase font-mono">
                Daily Cash Ready to Bank
              </div>
              <p className="text-xs text-stone-200 mt-0.5">
                Deposit <strong className="text-emerald-300">₦{excessOverFloat.toLocaleString()}</strong> to keep your clean <strong className="text-amber-300">₦5,000</strong> change float.
              </p>
            </div>
            <button
              type="button"
              disabled={isCountingCash}
              onClick={() => {
                setMode('BANK_HALL');
                setPassedMantrap(true);
                setHasTicket(true);
                setQueueIndex(QUEUE_AHEAD.length);
                setActiveZone('TELLER_COUNTER');
                setTellerAction('DEPOSIT_BULK');
                setTellerAmountInput(String(excessOverFloat));
                handleTellerSubmit('DEPOSIT_BULK', excessOverFloat);
              }}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-emerald-400 hover:bg-emerald-300 active:scale-95 text-stone-950 font-['Bungee'] text-xs cursor-pointer shrink-0"
            >
              DEPOSIT ₦{excessOverFloat.toLocaleString()} (₦0 FEE)
            </button>
          </div>
        )}

        {/* INTERACTION PANEL: POS KIOSK OR BANKING HALL */}
        {mode === 'POS_KIOSK' ? (
          <section className="bg-stone-900 border border-sky-500/40 rounded-2xl p-4 space-y-4">
            <div className="flex items-center justify-between gap-3 border-b border-stone-800 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-xl bg-sky-500/20 border border-sky-400/50 flex items-center justify-center text-sky-300">
                  <CreditCard className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-sm font-black font-['Bungee'] text-sky-300">
                    AUNTY FOLAKE POS KIOSK
                  </h2>
                  <p className="text-[11px] font-mono text-stone-400">
                    Min deposit ₦20,000 · Max ₦100,000 · POS fee from ₦300
                  </p>
                </div>
              </div>
              <div className="text-right font-mono">
                <div className="text-[10px] text-stone-400">Service Fee</div>
                <div className="text-sm font-black text-amber-300 tabular-nums">
                  ₦{currentPosFee.toLocaleString()}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 bg-stone-950 p-1.5 rounded-xl border border-stone-800">
              <button
                type="button"
                onClick={() => {
                  setPosAction('DEPOSIT');
                  setPosError(null);
                }}
                className={`min-h-[44px] rounded-lg font-mono text-xs font-bold cursor-pointer ${
                  posAction === 'DEPOSIT' ? 'bg-sky-400 text-stone-950 font-black' : 'text-stone-400 hover:text-white'
                }`}
              >
                Deposit to Bank
              </button>
              <button
                type="button"
                onClick={() => {
                  setPosAction('WITHDRAW');
                  setPosError(null);
                }}
                className={`min-h-[44px] rounded-lg font-mono text-xs font-bold cursor-pointer ${
                  posAction === 'WITHDRAW'
                    ? 'bg-emerald-400 text-stone-950 font-black'
                    : 'text-stone-400 hover:text-white'
                }`}
              >
                Withdraw Cash
              </button>
            </div>

            <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
              {(posAction === 'DEPOSIT'
                ? [20000, 30000, 50000, 75000, 100000]
                : [5000, 10000, 25000, 50000, 100000]
              ).map((amt) => (
                <button
                  key={amt}
                  type="button"
                  onClick={() => {
                    setPosAmountInput(String(amt));
                    setPosError(null);
                  }}
                  className={`min-h-[44px] px-2 rounded-xl font-mono text-xs font-bold border tabular-nums cursor-pointer ${
                    parsedPosAmount === amt
                      ? 'bg-amber-400 text-stone-950 border-amber-200 font-black'
                      : 'bg-stone-950 text-stone-200 border-stone-800 hover:border-stone-600'
                  }`}
                >
                  ₦{amt.toLocaleString()}
                </button>
              ))}
              <button
                type="button"
                onClick={() => {
                  const maxAllowed =
                    posAction === 'DEPOSIT'
                      ? Math.min(100000, Math.max(0, walletNaira - 300))
                      : Math.min(100000, Math.max(0, bankBalanceNaira - 300));
                  setPosAmountInput(String(maxAllowed));
                  setPosError(null);
                }}
                className="min-h-[44px] px-2 rounded-xl font-mono text-xs font-bold border border-emerald-500/40 bg-emerald-950/40 text-emerald-300 cursor-pointer"
              >
                MAX
              </button>
            </div>

            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 font-mono font-black text-amber-400">
                ₦
              </span>
              <input
                type="number"
                value={posAmountInput}
                onChange={(e) => {
                  setPosAmountInput(e.target.value);
                  setPosError(null);
                }}
                className="w-full min-h-[46px] pl-8 pr-4 py-2 bg-stone-950 border border-stone-700 rounded-xl font-mono text-base font-bold text-white focus:outline-none focus:border-sky-400 tabular-nums"
              />
            </div>

            {posError && (
              <div className="p-3 rounded-xl bg-rose-950/60 border border-rose-500/60 text-xs text-rose-200 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
                <span>{posError}</span>
              </div>
            )}

            <button
              type="button"
              onClick={handlePosSubmit}
              className="w-full min-h-[48px] py-3 px-4 bg-sky-400 hover:bg-sky-300 active:scale-[0.99] text-stone-950 font-['Bungee'] text-xs sm:text-sm rounded-xl shadow cursor-pointer"
            >
              {posAction === 'DEPOSIT'
                ? `DEPOSIT ₦${parsedPosAmount.toLocaleString()} (FEE ₦${currentPosFee.toLocaleString()})`
                : `WITHDRAW ₦${parsedPosAmount.toLocaleString()} (FEE ₦${currentPosFee.toLocaleString()})`}
            </button>

            {posReceipt && (
              <div className="p-3 bg-stone-100 text-stone-900 rounded-xl font-mono text-xs space-y-1 border-2 border-dashed border-stone-400">
                <div className="flex items-center justify-between font-black border-b border-stone-300 pb-1">
                  <span className="flex items-center gap-1">
                    <Receipt className="w-3.5 h-3.5" /> POS RECEIPT
                  </span>
                  <span className="text-emerald-700">APPROVED</span>
                </div>
                <div className="flex justify-between">
                  <span>{posReceipt.type}</span>
                  <span className="font-black tabular-nums">₦{posReceipt.amount.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-[11px] text-stone-600">
                  <span>POS Fee: ₦{posReceipt.fee.toLocaleString()}</span>
                  <span>
                    {posReceipt.ref} · {posReceipt.time}
                  </span>
                </div>
              </div>
            )}
          </section>
        ) : (
          <section className="bg-stone-900 border border-rose-500/40 rounded-2xl p-4 space-y-4">
            {/* Step 1: Enter Mantrap OR Wait Queue OR Counter 02 */}
            {!passedMantrap ? (
              <div className="py-5 text-center space-y-3">
                <ShieldCheck className="w-10 h-10 text-amber-400 mx-auto" />
                <h2 className="text-base font-black font-['Bungee'] text-white">
                  STEP THROUGH SECURITY DOOR
                </h2>
                <p className="text-xs text-stone-300 max-w-md mx-auto">
                  Pass through the Eko Crest Bank security mantrap to take Queue Ticket{' '}
                  <strong className="text-amber-300">#{playerTicket}</strong> for Counter 02 (₦0 fee on all deposits &amp; withdrawals).
                </p>
                <button
                  type="button"
                  onClick={handleEnterHall}
                  className="min-h-[48px] px-6 py-3 bg-amber-400 hover:bg-amber-300 text-stone-950 font-['Bungee'] text-xs rounded-xl shadow cursor-pointer"
                >
                  ENTER HALL &amp; TAKE TICKET #{playerTicket}
                </button>
              </div>
            ) : !isPlayerTurnAtTeller ? (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs font-mono font-bold text-amber-300">
                    <Users className="w-4 h-4" />
                    <span>BANKING HALL QUEUE · {peopleAheadCount} AHEAD</span>
                  </div>
                  <span className="px-2.5 py-1 rounded-lg bg-stone-950 border border-rose-500/50 text-xs font-mono font-black text-rose-300">
                    NOW SERVING #{currentServingTicket}
                  </span>
                </div>

                <div className="space-y-1.5">
                  {QUEUE_AHEAD.map((c, idx) => (
                    <div
                      key={c.ticket}
                      className={`px-3 py-2 rounded-xl border text-xs font-mono flex items-center justify-between ${
                        idx < queueIndex
                          ? 'bg-stone-950/40 border-stone-800/60 text-stone-500 line-through'
                          : idx === queueIndex
                          ? 'bg-emerald-950/40 border-emerald-500/60 text-white'
                          : 'bg-stone-950 border-stone-800 text-stone-300'
                      }`}
                    >
                      <span>
                        <strong className="text-amber-400 mr-2">#{c.ticket}</strong>
                        {c.name}
                      </span>
                      <span className="text-[10px]">
                        {idx < queueIndex ? 'SERVED' : idx === queueIndex ? 'AT COUNTER 2' : 'WAITING'}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="flex items-center justify-between gap-3 pt-1">
                  <span className="text-[11px] font-mono text-stone-400 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-amber-400" /> Advancing automatically...
                  </span>
                  <button
                    type="button"
                    onClick={handleAdvanceQueue}
                    className="min-h-[44px] px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-stone-950 font-['Bungee'] text-xs flex items-center gap-1.5 cursor-pointer"
                  >
                    <FileText className="w-4 h-4" />
                    <span>CALL NEXT TOKEN</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="p-3 rounded-xl bg-emerald-950/40 border border-emerald-500/50 flex items-center justify-between gap-2">
                  <div>
                    <div className="text-[10px] font-mono font-bold text-emerald-400 uppercase">
                      COUNTER 02 · TELLER TUNDE
                    </div>
                    <div className="text-xs font-bold text-white mt-0.5">
                      "Welcome {playerName}! Token #{playerTicket} — zero teller fees today."
                    </div>
                  </div>
                  <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                </div>

                <div className="grid grid-cols-2 gap-2 bg-stone-950 p-1.5 rounded-xl border border-stone-800">
                  <button
                    type="button"
                    onClick={() => {
                      setTellerAction('DEPOSIT_BULK');
                      setTellerError(null);
                    }}
                    className={`min-h-[44px] rounded-lg font-mono text-xs font-bold cursor-pointer ${
                      tellerAction === 'DEPOSIT_BULK'
                        ? 'bg-sky-400 text-stone-950 font-black'
                        : 'text-stone-400 hover:text-white'
                    }`}
                  >
                    Cash Deposit
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setTellerAction('WITHDRAW_BULK');
                      setTellerError(null);
                    }}
                    className={`min-h-[44px] rounded-lg font-mono text-xs font-bold cursor-pointer ${
                      tellerAction === 'WITHDRAW_BULK'
                        ? 'bg-emerald-400 text-stone-950 font-black'
                        : 'text-stone-400 hover:text-white'
                    }`}
                  >
                    Cash Withdrawal
                  </button>
                </div>

                <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                  {(tellerAction === 'DEPOSIT_BULK'
                    ? [60000, 100000, 150000, 250000, 500000]
                    : [10000, 25000, 60000, 100000, 250000]
                  ).map((amt) => (
                    <button
                      key={amt}
                      type="button"
                      onClick={() => {
                        setTellerAmountInput(String(amt));
                        setTellerError(null);
                      }}
                      className={`min-h-[44px] px-2 rounded-xl font-mono text-xs font-bold border tabular-nums cursor-pointer ${
                        parsedTellerAmount === amt
                          ? 'bg-amber-400 text-stone-950 border-amber-200 font-black'
                          : 'bg-stone-950 text-stone-200 border-stone-800 hover:border-stone-600'
                      }`}
                    >
                      ₦{amt.toLocaleString()}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => {
                      const maxAmt = tellerAction === 'WITHDRAW_BULK' ? bankBalanceNaira : walletNaira;
                      setTellerAmountInput(String(Math.max(0, maxAmt)));
                      setTellerError(null);
                    }}
                    className="min-h-[44px] px-2 rounded-xl font-mono text-xs font-bold border border-emerald-500/40 bg-emerald-950/40 text-emerald-300 cursor-pointer"
                  >
                    MAX ALL
                  </button>
                </div>

                <div className="space-y-1">
                  <div className="text-[11px] font-mono text-stone-400">
                    {tellerAction === 'DEPOSIT_BULK'
                      ? 'Minimum Bank Hall deposit: ₦60,000 (₦0 teller fee)'
                      : 'Counter 02 cash withdrawal (₦0 teller fee)'}
                  </div>
                  <div className="relative">
                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 font-mono font-black text-amber-400">
                      ₦
                    </span>
                    <input
                      type="number"
                      value={tellerAmountInput}
                      onChange={(e) => {
                        setTellerAmountInput(e.target.value);
                        setTellerError(null);
                      }}
                      className="w-full min-h-[46px] pl-8 pr-4 py-2 bg-stone-950 border border-stone-700 rounded-xl font-mono text-base font-bold text-white focus:outline-none focus:border-emerald-400 tabular-nums"
                    />
                  </div>
                </div>

                {tellerError && (
                  <div className="p-3 rounded-xl bg-rose-950/60 border border-rose-500/60 text-xs text-rose-200 flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
                    <span>{tellerError}</span>
                  </div>
                )}

                <button
                  type="button"
                  disabled={isCountingCash}
                  onClick={() => handleTellerSubmit()}
                  className="w-full min-h-[48px] py-3 px-4 bg-emerald-400 hover:bg-emerald-300 disabled:bg-stone-800 disabled:text-stone-500 text-stone-950 font-['Bungee'] text-xs sm:text-sm rounded-xl shadow cursor-pointer"
                >
                  {isCountingCash
                    ? 'COUNTING NAIRA NOTES...'
                    : tellerAction === 'DEPOSIT_BULK'
                    ? `DEPOSIT ₦${parsedTellerAmount.toLocaleString()} TO BANK`
                    : `WITHDRAW ₦${parsedTellerAmount.toLocaleString()} CASH`}
                </button>

                {tellerReceipt && (
                  <div className="p-3 bg-amber-50 text-stone-900 rounded-xl font-mono text-xs space-y-1 border-2 border-stone-400">
                    <div className="flex items-center justify-between border-b border-stone-300 pb-1">
                      <span className="font-black text-rose-700">EKO CREST BANK · TELLER SLIP</span>
                      <span className="px-1.5 py-0.5 rounded border border-emerald-700 text-emerald-800 font-black text-[10px]">
                        STAMPED
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>{tellerReceipt.type === 'DEPOSIT_BULK' ? 'DEPOSIT' : 'WITHDRAWAL'}</span>
                      <span className="font-black text-sm tabular-nums">
                        ₦{tellerReceipt.amount.toLocaleString()}
                      </span>
                    </div>
                    <div className="flex justify-between text-[10px] text-stone-600">
                      <span>Counter 02 · Teller Tunde</span>
                      <span>
                        {tellerReceipt.ref} · {tellerReceipt.time}
                      </span>
                    </div>
                  </div>
                )}
              </div>
            )}
          </section>
        )}
      </div>
    </div>
  );
};
