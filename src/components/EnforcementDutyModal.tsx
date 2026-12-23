import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Shield,
  X,
  BadgeCheck,
  Radio,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Play,
  RotateCcw,
  Lock,
  Timer,
  Flame,
} from 'lucide-react';
import { soundEngine } from '../audio/soundEngine';
import {
  DutyAgencyId,
  DutyInspectionScenario,
  DutyMiniGameAction,
  ENFORCEMENT_AGENCIES,
  getDutyRankInfo,
  getMonthlySalaryStatus,
  pickDutyShiftDeck,
} from '../game/enforcementData';

export interface EnforcementDutyModalProps {
  isOpen: boolean;
  onClose: () => void;
  activeDutyRole: 'NONE' | 'LASTWA' | 'POLICE';
  enrolledDutyRoles?: Array<DutyAgencyId>;
  dutyCitationsIssued: number;
  dutyLastTicketAt: number;
  dutySalaryEarnedNaira: number;
  dutyDailyEarnedNaira?: number;
  dutyDailyShiftsPlayed?: number;
  currentDay?: number;
  dutyRankXp?: Partial<Record<DutyAgencyId, number>>;
  dutyLastSalaryPaidDay?: Partial<Record<DutyAgencyId, number>>;
  onSetRole: (role: 'NONE' | 'LASTWA' | 'POLICE') => void;
  onClaimMonthlySalary?: (agency: DutyAgencyId) => { ok: boolean; paidNaira?: number; msg: string };
  onIssueCitation: (fineNaira: number, reason: string) => { ok: boolean; paidNaira?: number; msg?: string } | void;
  onCompleteDutyMiniGame: (payload: {
    agency: DutyAgencyId;
    rawEarnedNaira: number;
    correctCount: number;
    totalCount: number;
    bestStreak: number;
  }) => { ok: boolean; paidNaira: number; capped: boolean; promotedTo?: string | null; msg: string };
}

const CITATION_REASONS = [
  { label: 'Illegal Bus-Stop Pickup', fine: 10_000 },
  { label: 'Blocking Express Lane', fine: 15_000 },
  { label: 'Red-Light Violation', fine: 20_000 },
  { label: 'Missing Vehicle Papers', fine: 25_000 },
  { label: 'Reckless Driving / Heat Stop', fine: 35_000 },
];

const QUESTION_TIME_SEC = 12;

export const EnforcementDutyModal: React.FC<EnforcementDutyModalProps> = ({
  isOpen,
  onClose,
  activeDutyRole,
  enrolledDutyRoles = [],
  dutyCitationsIssued,
  dutyLastTicketAt,
  dutySalaryEarnedNaira,
  dutyDailyEarnedNaira = 0,
  dutyDailyShiftsPlayed = 0,
  currentDay = 1,
  dutyRankXp = {},
  dutyLastSalaryPaidDay = {},
  onSetRole,
  onClaimMonthlySalary,
  onIssueCitation,
  onCompleteDutyMiniGame,
}) => {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [mode, setMode] = useState<'HQ' | 'PLAYING' | 'RESULT'>('HQ');
  const [deck, setDeck] = useState<DutyInspectionScenario[]>([]);
  const [qIndex, setQIndex] = useState(0);
  const [timeLeft, setTimeLeft] = useState(QUESTION_TIME_SEC);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [rawEarned, setRawEarned] = useState(0);
  const [lastFeedback, setLastFeedback] = useState<{
    correct: boolean;
    title: string;
    detail: string;
    earned: number;
  } | null>(null);
  const [shiftSummary, setShiftSummary] = useState<{
    paidNaira: number;
    rawEarned: number;
    correctCount: number;
    totalCount: number;
    bestStreak: number;
    capped: boolean;
    msg: string;
  } | null>(null);
  const advanceTimerRef = useRef<number | null>(null);

  const activeAgencyId: DutyAgencyId | null =
    activeDutyRole === 'POLICE' || activeDutyRole === 'LASTWA' ? activeDutyRole : null;
  const activeSpec = activeAgencyId ? ENFORCEMENT_AGENCIES[activeAgencyId] : null;
  const activeRankInfo = activeAgencyId
    ? getDutyRankInfo(activeAgencyId, dutyRankXp[activeAgencyId] ?? 0)
    : null;
  const activeSalaryStatus = activeAgencyId
    ? getMonthlySalaryStatus(currentDay, dutyLastSalaryPaidDay[activeAgencyId])
    : null;

  const capLimit = activeRankInfo?.currentRank.dailyEarningsCapNaira ?? activeSpec?.dailyEarningsCapNaira ?? 5_000;
  const shiftMaxReward = activeRankInfo?.currentRank.shiftMaxRewardNaira ?? activeSpec?.shiftMaxRewardNaira ?? 2_800;
  const remainingDailyCap = Math.max(0, capLimit - dutyDailyEarnedNaira);
  const capPct = Math.min(100, Math.round((dutyDailyEarnedNaira / Math.max(1, capLimit)) * 100));
  const maxShifts = activeSpec?.dailyMaxShifts ?? 2;
  const shiftsRemaining = Math.max(0, maxShifts - dutyDailyShiftsPlayed);

  const cooldownLeft = Math.max(0, Math.ceil((dutyLastTicketAt + 90_000 - nowMs) / 1000));
  const chosen = CITATION_REASONS[selectedIdx] || CITATION_REASONS[0];

  const isEnrolled = useMemo(() => {
    const set = new Set<DutyAgencyId>(enrolledDutyRoles);
    return {
      POLICE: set.has('POLICE'),
      LASTWA: set.has('LASTWA'),
    };
  }, [enrolledDutyRoles]);

  useEffect(() => {
    if (!isOpen) {
      if (advanceTimerRef.current !== null) {
        window.clearTimeout(advanceTimerRef.current);
        advanceTimerRef.current = null;
      }
      setMode('HQ');
      setLastFeedback(null);
      setShiftSummary(null);
      return;
    }
    const tick = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(tick);
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen || mode !== 'PLAYING' || lastFeedback) return;
    const iv = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(iv);
  }, [isOpen, mode, lastFeedback, qIndex]);

  useEffect(() => {
    if (isOpen && mode === 'PLAYING' && !lastFeedback && timeLeft === 0) {
      handleAnswer(null);
    }
  }, [timeLeft, mode, isOpen, lastFeedback]);

  if (!isOpen) return null;

  const currentScenario = deck[qIndex] || null;

  const startMiniGame = () => {
    if (!activeAgencyId || !activeSpec) return;
    if (remainingDailyCap <= 0 || shiftsRemaining <= 0) return;
    const nextDeck = pickDutyShiftDeck(activeAgencyId, 6);
    setDeck(nextDeck);
    setQIndex(0);
    setTimeLeft(QUESTION_TIME_SEC);
    setStreak(0);
    setBestStreak(0);
    setCorrectCount(0);
    setRawEarned(0);
    setLastFeedback(null);
    setShiftSummary(null);
    setMode('PLAYING');
    try {
      soundEngine.playHorn();
    } catch {}
  };

  const finishShift = (
    agency: DutyAgencyId,
    finalRaw: number,
    finalCorrect: number,
    finalTotal: number,
    finalBestStreak: number
  ) => {
    const res = onCompleteDutyMiniGame({
      agency,
      rawEarnedNaira: finalRaw,
      correctCount: finalCorrect,
      totalCount: finalTotal,
      bestStreak: finalBestStreak,
    });
    setShiftSummary({
      paidNaira: res.paidNaira,
      rawEarned: finalRaw,
      correctCount: finalCorrect,
      totalCount: finalTotal,
      bestStreak: finalBestStreak,
      capped: res.capped,
      msg: res.msg,
    });
    setMode('RESULT');
  };

  const handleAnswer = (action: DutyMiniGameAction | null) => {
    if (!currentScenario || !activeAgencyId || !activeSpec || lastFeedback) return;
    const correct = action !== null && action === currentScenario.correctAction;
    const nextStreak = correct ? streak + 1 : 0;
    const nextBestStreak = Math.max(bestStreak, nextStreak);
    const nextCorrect = correct ? correctCount + 1 : correctCount;
    const speedBonus = correct ? timeLeft * 25 : 0;
    const streakBonus = correct && nextStreak >= 2 ? (nextStreak - 1) * 90 : 0;
    const earned = correct ? currentScenario.basePayoutNaira + speedBonus + streakBonus : 0;
    const cappedShiftRaw = Math.min(shiftMaxReward, rawEarned + earned);

    setStreak(nextStreak);
    setBestStreak(nextBestStreak);
    setCorrectCount(nextCorrect);
    setRawEarned(cappedShiftRaw);

    if (correct) {
      try {
        soundEngine.playCoin();
      } catch {}
    } else {
      try {
        soundEngine.playHorn();
      } catch {}
    }

    setLastFeedback({
      correct,
      title:
        action === null
          ? 'TIME UP — Vehicle Slipped Past!'
          : correct
            ? `CORRECT CALL! (+₦${earned.toLocaleString()})`
            : `WRONG CALL — Should be ${currentScenario.correctAction}`,
      detail: currentScenario.explanation,
      earned,
    });

    if (advanceTimerRef.current !== null) {
      window.clearTimeout(advanceTimerRef.current);
    }
    advanceTimerRef.current = window.setTimeout(() => {
      advanceTimerRef.current = null;
      setLastFeedback(null);
      if (qIndex + 1 >= deck.length) {
        finishShift(activeAgencyId, cappedShiftRaw, nextCorrect, deck.length, nextBestStreak);
      } else {
        setQIndex((prev) => prev + 1);
        setTimeLeft(QUESTION_TIME_SEC);
      }
    }, 1150);
  };

  return (
    <div
      className="fixed inset-0 z-[140] bg-slate-950/88 backdrop-blur-sm flex items-center justify-center p-3 pointer-events-auto"
      onPointerDown={(e) => e.stopPropagation()}
      onClick={(e) => e.stopPropagation()}
    >
      <div className="w-full max-w-lg rounded-3xl bg-slate-900 border-2 border-sky-400/40 shadow-2xl overflow-hidden text-white flex flex-col max-h-[90vh]">
        {/* Header */}
        <div
          className={`px-4 py-3 border-b border-white/10 flex items-center justify-between shrink-0 ${
            activeDutyRole === 'LASTWA'
              ? 'bg-gradient-to-r from-rose-950 via-slate-900 to-amber-950/50'
              : 'bg-gradient-to-r from-blue-950 via-slate-900 to-sky-950/60'
          }`}
        >
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-white/10 border border-white/20 flex items-center justify-center text-xl">
              {activeSpec ? activeSpec.icon : <Shield className="w-5 h-5 text-sky-400" />}
            </div>
            <div>
              <div className="text-sm font-black tracking-wide font-['Bungee']">
                {mode === 'PLAYING'
                  ? `${activeSpec?.shortLabel || 'DUTY'} INSPECTION SHIFT`
                  : 'ZONE 2 DUTY DISPATCH'}
              </div>
              <div className="text-[10px] text-sky-200/80 font-mono">
                {activeSpec && activeRankInfo
                  ? `${activeRankInfo.currentRank.title} · ₦${activeRankInfo.currentRank.monthlySalaryNaira.toLocaleString()}/mo · ₦${capLimit.toLocaleString()}/day cap`
                  : 'Enroll at Zone 2 Station (Police ₦70k · LASTWA ₦180k)'}
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl bg-white/10 hover:bg-white/20 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {/* HQ MODE */}
          {mode === 'HQ' && (
            <>
              {/* Role Toggle */}
              <div className="grid grid-cols-3 gap-2">
                {(['NONE', 'POLICE', 'LASTWA'] as const).map((r) => {
                  const locked = r !== 'NONE' && !isEnrolled[r];
                  return (
                    <button
                      key={r}
                      type="button"
                      disabled={locked}
                      onClick={() => {
                        soundEngine.playCoin();
                        onSetRole(r);
                      }}
                      className={`py-2.5 px-2 rounded-xl border text-[11px] font-black transition flex items-center justify-center gap-1 ${
                        locked
                          ? 'bg-slate-950/60 border-white/5 text-slate-500 cursor-not-allowed'
                          : activeDutyRole === r
                            ? r === 'LASTWA'
                              ? 'bg-rose-500/25 border-rose-400 text-rose-200 cursor-pointer'
                              : r === 'POLICE'
                                ? 'bg-sky-500/25 border-sky-400 text-sky-200 cursor-pointer'
                                : 'bg-white/15 border-white/40 text-white cursor-pointer'
                            : 'bg-slate-800/70 border-white/10 text-slate-300 hover:bg-slate-800 cursor-pointer'
                      }`}
                    >
                      {locked && <Lock className="w-3 h-3" />}
                      <span>
                        {r === 'NONE' ? 'Off Duty' : r === 'POLICE' ? 'POLICE' : 'LASTWA'}
                      </span>
                    </button>
                  );
                })}
              </div>

              {!isEnrolled.POLICE && !isEnrolled.LASTWA && (
                <div className="p-3.5 rounded-2xl bg-amber-950/40 border border-amber-400/50 text-xs text-amber-100 flex items-start gap-2.5">
                  <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                  <div>
                    <div className="font-bold text-amber-300">Not Enrolled Yet</div>
                    <p className="text-[11px] text-amber-100/85 mt-0.5">
                      Visit the <strong>Apply / Career</strong> tab at Zone 2 Joint Enforcement Station to meet the
                      threshold and purchase your application form: <strong>Police ₦70,000</strong> or{' '}
                      <strong>LASTWA ₦180,000</strong>.
                    </p>
                  </div>
                </div>
              )}

              {/* Daily Cap & Lifetime Stats */}
              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="p-2.5 rounded-xl bg-slate-800/80 border border-white/10">
                  <div className="text-[9px] text-slate-400 uppercase font-bold">Citations</div>
                  <div className="text-base font-black text-amber-300 tabular-nums">{dutyCitationsIssued}</div>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-800/80 border border-white/10">
                  <div className="text-[9px] text-slate-400 uppercase font-bold">Today Earned</div>
                  <div className="text-base font-black text-emerald-300 tabular-nums">
                    ₦{dutyDailyEarnedNaira.toLocaleString()}
                  </div>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-800/80 border border-white/10">
                  <div className="text-[9px] text-slate-400 uppercase font-bold">Career Pay</div>
                  <div className="text-base font-black text-sky-300 tabular-nums">
                    ₦{dutySalaryEarnedNaira.toLocaleString()}
                  </div>
                </div>
              </div>

              {/* Rank & Monthly Salary Card */}
              {activeSpec && activeAgencyId && activeRankInfo && activeSalaryStatus && (
                <div className="p-3 rounded-2xl bg-slate-950 border border-sky-400/30 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <div className="text-[9px] font-mono uppercase text-sky-300 font-bold">
                        RANK {activeRankInfo.currentRank.level} OF {activeSpec.ranks.length}
                      </div>
                      <div className="text-sm font-black text-white font-['Bungee']">
                        {activeRankInfo.currentRank.title}
                      </div>
                    </div>
                    <div className="text-right font-mono">
                      <div className="text-[9px] text-slate-400">MONTHLY SALARY</div>
                      <div className="text-sm font-black text-emerald-300">
                        ₦{activeRankInfo.currentRank.monthlySalaryNaira.toLocaleString()}/mo
                      </div>
                    </div>
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-[10px] font-mono text-slate-400">
                      <span>
                        {activeRankInfo.nextRank
                          ? `Next: ${activeRankInfo.nextRank.title} (₦${activeRankInfo.nextRank.monthlySalaryNaira.toLocaleString()}/mo)`
                          : 'Max Rank Achieved'}
                      </span>
                      <span className="text-amber-300 font-bold">
                        {activeRankInfo.xp} pts
                        {activeRankInfo.nextRank ? ` / ${activeRankInfo.nextRank.minXp}` : ''}
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-amber-400 to-sky-400 transition-all duration-300"
                        style={{ width: `${activeRankInfo.progressPct}%` }}
                      />
                    </div>
                  </div>
                  <div className="flex items-center justify-between gap-2 pt-1 border-t border-white/10">
                    <span className="text-[10px] font-mono text-slate-300">
                      {activeSalaryStatus.isDue
                        ? 'Monthly payroll ready!'
                        : `Next payday: Day ${activeSalaryStatus.nextPayDay} (${activeSalaryStatus.daysRemaining}d left)`}
                    </span>
                    <button
                      type="button"
                      disabled={!activeSalaryStatus.isDue || !onClaimMonthlySalary}
                      onClick={() => {
                        const res = onClaimMonthlySalary?.(activeAgencyId);
                        if (res?.ok) {
                          try {
                            soundEngine.playCoin();
                          } catch {}
                        }
                      }}
                      className="px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 disabled:bg-slate-800 disabled:text-slate-500 text-slate-950 font-black text-[10px] font-mono cursor-pointer disabled:cursor-not-allowed"
                    >
                      {activeSalaryStatus.isDue
                        ? `CLAIM ₦${activeRankInfo.currentRank.monthlySalaryNaira.toLocaleString()}`
                        : 'NOT DUE'}
                    </button>
                  </div>
                </div>
              )}

              {/* Daily Cap Progress Bar */}
              {activeSpec && (
                <div className="p-3 rounded-2xl bg-slate-950 border border-white/10 space-y-1.5">
                  <div className="flex items-center justify-between text-[11px] font-mono">
                    <span className="text-slate-300 font-bold">
                      Daily Duty Cap ({activeSpec.shortLabel})
                    </span>
                    <span className={remainingDailyCap <= 0 ? 'text-rose-400 font-black' : 'text-emerald-400 font-bold'}>
                      ₦{dutyDailyEarnedNaira.toLocaleString()} / ₦{capLimit.toLocaleString()}
                    </span>
                  </div>
                  <div className="h-2.5 w-full rounded-full bg-slate-800 overflow-hidden">
                    <div
                      className={`h-full transition-all duration-300 ${
                        remainingDailyCap <= 0
                          ? 'bg-rose-500'
                          : 'bg-gradient-to-r from-sky-400 to-emerald-400'
                      }`}
                      style={{ width: `${capPct}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between text-[10px] text-slate-400 font-mono">
                    <span>
                      Shifts today: {dutyDailyShiftsPlayed}/{maxShifts}
                    </span>
                    <span>
                      {remainingDailyCap <= 0
                        ? 'Cap reached — resets next day'
                        : `₦${remainingDailyCap.toLocaleString()} cap left`}
                    </span>
                  </div>
                </div>
              )}

              {/* Active Duty Mini-Game & Quick Citation */}
              {activeSpec && (
                <div className="space-y-2.5">
                  <div className="p-3.5 rounded-2xl bg-gradient-to-br from-slate-950 to-slate-900 border border-emerald-400/40 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-black text-emerald-300 flex items-center gap-1.5">
                        <BadgeCheck className="w-4 h-4" />
                        Traffic Checkpoint Mini-Game
                      </span>
                      <span className="text-[10px] font-mono text-amber-300">
                        Up to ₦{shiftMaxReward.toLocaleString()}/shift
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-300 leading-snug">
                      Inspect <strong>6 live vehicles</strong> at the Lagos checkpoint before the timer runs out.
                      Decide whether to <strong>CLEAR</strong>, <strong>FINE</strong>, or <strong>TOW</strong> each vehicle.
                      Streak combos boost your payout (clamped to daily cap).
                    </p>
                    <button
                      type="button"
                      disabled={remainingDailyCap <= 0 || shiftsRemaining <= 0}
                      onClick={startMiniGame}
                      className="w-full py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-400 hover:from-emerald-400 hover:to-teal-300 disabled:from-slate-700 disabled:to-slate-700 disabled:text-slate-400 text-slate-950 font-['Bungee'] text-xs flex items-center justify-center gap-2 cursor-pointer transition active:scale-95"
                    >
                      <Play className="w-4 h-4" />
                      <span>
                        {remainingDailyCap <= 0
                          ? 'DAILY EARNINGS CAP REACHED'
                          : shiftsRemaining <= 0
                            ? `DAILY SHIFT LIMIT REACHED (${maxShifts}/${maxShifts})`
                            : `START ${activeSpec.shortLabel.toUpperCase()} SHIFT MINI-GAME`}
                      </span>
                    </button>
                  </div>

                  {/* Field Citation Desk */}
                  <div className="p-3 rounded-2xl bg-slate-950 border border-white/10 space-y-2">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-bold text-amber-300">Quick Field Citation (25% Duty Bonus)</span>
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
                      disabled={cooldownLeft > 0 || remainingDailyCap <= 0}
                      onClick={() => {
                        soundEngine.playCoin();
                        onIssueCitation(chosen.fine, chosen.label);
                      }}
                      className="w-full py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 disabled:bg-slate-700 disabled:text-slate-400 text-slate-950 font-black text-xs cursor-pointer"
                    >
                      {remainingDailyCap <= 0
                        ? 'Daily Cap Reached'
                        : cooldownLeft > 0
                          ? `Citation Cooldown (${cooldownLeft}s)`
                          : `Issue Citation (₦${chosen.fine.toLocaleString()} fine)`}
                    </button>
                  </div>
                </div>
              )}
            </>
          )}

          {/* PLAYING MINI-GAME MODE */}
          {mode === 'PLAYING' && currentScenario && (
            <div className="space-y-3">
              {/* Top progress strip */}
              <div className="flex items-center justify-between text-[11px] font-mono bg-slate-950 border border-white/10 rounded-xl px-3 py-2">
                <span className="text-sky-300 font-bold">
                  Vehicle {qIndex + 1}/{deck.length}
                </span>
                <span className="flex items-center gap-1 text-amber-300 font-bold">
                  <Flame className="w-3.5 h-3.5" /> x{streak}
                </span>
                <span
                  className={`flex items-center gap-1 font-black ${
                    timeLeft <= 4 ? 'text-rose-400 animate-pulse' : 'text-emerald-300'
                  }`}
                >
                  <Timer className="w-3.5 h-3.5" /> {timeLeft}s
                </span>
                <span className="text-emerald-400 font-bold">
                  ₦{rawEarned.toLocaleString()}
                </span>
              </div>

              {/* Timer bar */}
              <div className="h-1.5 w-full rounded-full bg-slate-800 overflow-hidden">
                <div
                  className={`h-full transition-all duration-300 ${
                    timeLeft <= 4 ? 'bg-rose-500' : 'bg-amber-400'
                  }`}
                  style={{ width: `${Math.round((timeLeft / QUESTION_TIME_SEC) * 100)}%` }}
                />
              </div>

              {/* Vehicle inspection card */}
              <div className="p-4 rounded-2xl bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 border-2 border-white/15 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-2xl bg-white/10 flex items-center justify-center text-3xl shrink-0">
                      {currentScenario.vehicleEmoji}
                    </div>
                    <div>
                      <div className="text-sm font-black text-white">{currentScenario.vehicleLabel}</div>
                      <div className="text-[10px] font-mono text-slate-400">{currentScenario.location}</div>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="px-2 py-0.5 rounded bg-amber-400/20 border border-amber-400/50 text-amber-200 font-mono font-black text-[10px]">
                      {currentScenario.plate}
                    </div>
                    <div
                      className={`mt-1 text-[9px] font-mono font-black uppercase ${
                        currentScenario.paperStatus === 'VALID'
                          ? 'text-emerald-400'
                          : currentScenario.paperStatus === 'EXPIRED'
                            ? 'text-amber-400'
                            : 'text-rose-400'
                      }`}
                    >
                      Papers: {currentScenario.paperStatus}
                    </div>
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-black/40 border border-white/10 text-xs text-slate-200 leading-relaxed">
                  {currentScenario.observation}
                </div>

                {lastFeedback ? (
                  <div
                    className={`p-3 rounded-xl border flex items-start gap-2.5 ${
                      lastFeedback.correct
                        ? 'bg-emerald-950/70 border-emerald-400 text-emerald-100'
                        : 'bg-rose-950/70 border-rose-400 text-rose-100'
                    }`}
                  >
                    {lastFeedback.correct ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                    ) : (
                      <XCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
                    )}
                    <div className="text-xs">
                      <div className="font-black">{lastFeedback.title}</div>
                      <div className="text-[11px] opacity-90 mt-0.5">{lastFeedback.detail}</div>
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-3 gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => handleAnswer('CLEAR')}
                      className="py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-['Bungee'] text-[11px] cursor-pointer active:scale-95 transition"
                    >
                      ✅ CLEAR
                    </button>
                    <button
                      type="button"
                      onClick={() => handleAnswer('FINE')}
                      className="py-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-['Bungee'] text-[11px] cursor-pointer active:scale-95 transition"
                    >
                      🧾 FINE
                    </button>
                    <button
                      type="button"
                      onClick={() => handleAnswer('TOW')}
                      className="py-3 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-['Bungee'] text-[11px] cursor-pointer active:scale-95 transition"
                    >
                      🏗️ TOW
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* RESULT MODE */}
          {mode === 'RESULT' && shiftSummary && (
            <div className="space-y-3 text-center">
              <div className="p-5 rounded-2xl bg-gradient-to-br from-emerald-950/60 via-slate-950 to-sky-950/60 border-2 border-emerald-400/50 space-y-3">
                <div className="text-3xl">{shiftSummary.correctCount >= 4 ? '🏅' : '📋'}</div>
                <div className="font-['Bungee'] text-base text-white">SHIFT COMPLETE!</div>
                <div className="grid grid-cols-3 gap-2 text-xs font-mono">
                  <div className="p-2 rounded-xl bg-black/40 border border-white/10">
                    <div className="text-[9px] text-slate-400">ACCURACY</div>
                    <div className="font-black text-sky-300">
                      {shiftSummary.correctCount}/{shiftSummary.totalCount}
                    </div>
                  </div>
                  <div className="p-2 rounded-xl bg-black/40 border border-white/10">
                    <div className="text-[9px] text-slate-400">BEST STREAK</div>
                    <div className="font-black text-amber-300">x{shiftSummary.bestStreak}</div>
                  </div>
                  <div className="p-2 rounded-xl bg-black/40 border border-white/10">
                    <div className="text-[9px] text-slate-400">PAID TO BANK</div>
                    <div className="font-black text-emerald-300">
                      ₦{shiftSummary.paidNaira.toLocaleString()}
                    </div>
                  </div>
                </div>
                {shiftSummary.capped && (
                  <div className="text-[11px] font-mono text-amber-300 bg-amber-950/50 border border-amber-400/40 rounded-xl px-3 py-2">
                    Capped at daily limit (Raw score: ₦{shiftSummary.rawEarned.toLocaleString()} → Paid: ₦
                    {shiftSummary.paidNaira.toLocaleString()}).
                  </div>
                )}
                <p className="text-[11px] text-slate-300">{shiftSummary.msg}</p>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setMode('HQ')}
                  className="py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Back to Duty HQ
                </button>
                <button
                  type="button"
                  disabled={remainingDailyCap <= 0 || shiftsRemaining <= 0}
                  onClick={startMiniGame}
                  className="py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:bg-slate-700 disabled:text-slate-400 text-slate-950 font-black text-xs cursor-pointer"
                >
                  Next Shift
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
