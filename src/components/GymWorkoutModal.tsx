import React, { useState, useEffect, useRef } from 'react';
import { Dumbbell, Flame, X, CheckCircle2, Trophy } from 'lucide-react';
import { soundEngine } from '../audio/soundEngine';

export interface GymWorkoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  dayNumber: number;
  maxEnergyCap: number;
  gymWeekKey: number;
  gymDaysThisWeek: number[];
  gymLastQualifiedDay: number;
  onCompleteQualifyingSession: (newMaxCap: number, weekKey: number, daysThisWeek: number[]) => void;
  bankBalanceNaira?: number;
  gymMainlandExpiryDay?: number;
  gymIslandExpiryDay?: number;
  onBuyGymMembership?: (tier: 'MAINLAND' | 'ISLAND', costNaira: number) => { ok: boolean; msg: string };
}

type ExerciseId = 'bench_press' | 'heavy_bag' | 'kettlebell_squats';

const EXERCISES: Array<{ id: ExerciseId; name: string; mechanic: string }> = [
  { id: 'bench_press', name: 'Bench Press', mechanic: 'Tap LIFT when bar hits the green zone' },
  { id: 'heavy_bag', name: 'Heavy Bag Conditioning', mechanic: 'Tap COMBO inside the sweet spot' },
  { id: 'kettlebell_squats', name: 'Kettlebell Squats', mechanic: 'Lock 3 crisp reps at peak tempo' },
];

export const GymWorkoutModal: React.FC<GymWorkoutModalProps> = ({
  isOpen,
  onClose,
  dayNumber,
  maxEnergyCap,
  gymWeekKey,
  gymDaysThisWeek,
  gymLastQualifiedDay,
  onCompleteQualifyingSession,
  bankBalanceNaira = 0,
  gymMainlandExpiryDay = 0,
  gymIslandExpiryDay = 0,
  onBuyGymMembership,
}) => {
  const [selectedExercise, setSelectedExercise] = useState<ExerciseId>('bench_press');
  const [setsCompleted, setSetsCompleted] = useState(0);
  const [cursor, setCursor] = useState(0);
  const dirRef = useRef(1);
  const [feedback, setFeedback] = useState<string>('');
  const [awardedToday, setAwardedToday] = useState(false);

  const curWeek = Math.floor((Math.max(1, dayNumber) - 1) / 7);
  const activeDays = gymWeekKey === curWeek ? gymDaysThisWeek : [];
  const alreadyLoggedToday = gymLastQualifiedDay === dayNumber || activeDays.includes(dayNumber);

  useEffect(() => {
    if (!isOpen) return;
    setSetsCompleted(0);
    setAwardedToday(false);
    setFeedback('');
    const startMs = performance.now();
    let rafId = 0;
    const tick = (now: number) => {
      const t = (now - startMs) / 1000;
      // Natural smooth sinusoidal rep cadence instead of robotic linear bounce
      setCursor(50 + 48 * Math.sin(t * 2.8));
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
    // animationFrame cleanup handled above
  }, [isOpen]);

  if (!isOpen) return null;

  const currentCap = Math.max(30, Math.min(100, maxEnergyCap || 30));
  const hitSweetSpot = cursor >= 36 && cursor <= 64;

  const handleRep = () => {
    if (hitSweetSpot) {
      soundEngine.playCoin();
      const nextSets = setsCompleted + 1;
      setSetsCompleted(nextSets);
      setFeedback(`CLEAN SET ${nextSets}/3!`);
      if (nextSets >= 3 && !awardedToday && !alreadyLoggedToday) {
        setAwardedToday(true);
        const updatedDays = Array.from(new Set([...activeDays, dayNumber]));
        const nextCap = Math.min(100, currentCap + 4);
        onCompleteQualifyingSession(nextCap, curWeek, updatedDays);
      }
    } else {
      soundEngine.playHorn(false);
      setFeedback('Missed tempo — aim inside the green center zone!');
    }
  };

  return (
    <div
      className="fixed inset-0 z-[140] bg-slate-950/85 backdrop-blur-sm flex items-center justify-center p-3"
      onPointerDown={(e) => e.stopPropagation()}
    >
      <div className="w-full max-w-md rounded-2xl bg-slate-900 border border-amber-400/35 shadow-2xl overflow-hidden text-white">
        <div className="px-4 py-3 bg-gradient-to-r from-amber-600/30 to-slate-900 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Dumbbell className="w-5 h-5 text-amber-400" />
            <div>
              <div className="text-sm font-black tracking-wide">IRONFORGE GYM LAGOS</div>
              <div className="text-[10px] text-amber-200/80 font-mono">
                Weekly Progression · Min 2 days/wk · 3 sets/session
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

        <div className="p-4 space-y-4">
          {onBuyGymMembership && (
            <div className="p-2.5 rounded-xl bg-slate-800/80 border border-white/10 space-y-2">
              <div className="text-[11px] font-black text-amber-300 uppercase">🏋️ Monthly Gym Memberships</div>
              <div className="grid grid-cols-2 gap-2 text-[10px]">
                <button
                  type="button"
                  disabled={gymMainlandExpiryDay >= dayNumber || bankBalanceNaira < 80000}
                  onClick={() => {
                    const r = onBuyGymMembership('MAINLAND', 80000);
                    setFeedback(r.msg);
                  }}
                  className={'p-2 rounded-lg font-bold border text-left cursor-pointer ' + (gymMainlandExpiryDay >= dayNumber ? 'bg-emerald-500/20 border-emerald-400/40 text-emerald-200' : bankBalanceNaira < 80000 ? 'bg-slate-900 border-white/5 text-slate-500' : 'bg-slate-900 hover:bg-slate-700 border-amber-400/35 text-white')}
                >
                  <div>Mainland Pass</div>
                  <div className="text-amber-300 font-black">₦80,000 / mo</div>
                  {gymMainlandExpiryDay >= dayNumber && <div className="text-[9px] text-emerald-300">Active (until Day {gymMainlandExpiryDay})</div>}
                </button>
                <button
                  type="button"
                  disabled={gymIslandExpiryDay >= dayNumber || bankBalanceNaira < 200000}
                  onClick={() => {
                    const r = onBuyGymMembership('ISLAND', 200000);
                    setFeedback(r.msg);
                  }}
                  className={'p-2 rounded-lg font-bold border text-left cursor-pointer ' + (gymIslandExpiryDay >= dayNumber ? 'bg-emerald-500/20 border-emerald-400/40 text-emerald-200' : bankBalanceNaira < 200000 ? 'bg-slate-900 border-white/5 text-slate-500' : 'bg-slate-900 hover:bg-slate-700 border-fuchsia-400/35 text-white')}
                >
                  <div>Island VIP (+Sauna)</div>
                  <div className="text-fuchsia-300 font-black">₦200,000 / mo</div>
                  {gymIslandExpiryDay >= dayNumber && <div className="text-[9px] text-emerald-300">Active (until Day {gymIslandExpiryDay})</div>}
                </button>
              </div>
            </div>
          )}
          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="p-2.5 rounded-xl bg-slate-800/80 border border-white/10">
              <div className="text-[10px] text-slate-400 uppercase font-bold">Energy Cap</div>
              <div className="text-base font-black text-amber-300 tabular-nums">{currentCap}/100</div>
            </div>
            <div className="p-2.5 rounded-xl bg-slate-800/80 border border-white/10">
              <div className="text-[10px] text-slate-400 uppercase font-bold">Sets Today</div>
              <div className="text-base font-black text-emerald-300 tabular-nums">{Math.min(3, setsCompleted)}/3</div>
            </div>
            <div className="p-2.5 rounded-xl bg-slate-800/80 border border-white/10">
              <div className="text-[10px] text-slate-400 uppercase font-bold">Days / Week</div>
              <div className="text-base font-black text-sky-300 tabular-nums">
                {Math.min(2, activeDays.length + (awardedToday && !activeDays.includes(dayNumber) ? 1 : 0))}/2
              </div>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-1.5">
            {EXERCISES.map((ex) => (
              <button
                key={ex.id}
                type="button"
                onClick={() => setSelectedExercise(ex.id)}
                className={`p-2 rounded-xl border text-[10px] font-bold cursor-pointer transition ${
                  selectedExercise === ex.id
                    ? 'bg-amber-500/20 border-amber-400 text-amber-200'
                    : 'bg-slate-800/60 border-white/10 text-slate-300 hover:bg-slate-800'
                }`}
              >
                {ex.name}
              </button>
            ))}
          </div>

          <div className="p-3 rounded-xl bg-slate-950 border border-white/10 space-y-2.5">
            <div className="text-[11px] text-slate-300 text-center">
              {EXERCISES.find((e) => e.id === selectedExercise)?.mechanic}
            </div>
            <div className="relative h-6 rounded-full bg-slate-800 overflow-hidden border border-white/10">
              <div
                className="absolute top-0 bottom-0 bg-emerald-500/45 border-x border-emerald-400"
                style={{ left: '36%', width: '28%' }}
              />
              <div
                className="absolute top-0.5 bottom-0.5 w-2.5 rounded-full bg-amber-300 shadow-[0_0_10px_#fcd34d]"
                style={{ left: `calc(${cursor}% - 5px)` }}
              />
            </div>
            <button
              type="button"
              disabled={setsCompleted >= 3 && (alreadyLoggedToday || awardedToday)}
              onClick={handleRep}
              className="w-full py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 disabled:bg-emerald-700 disabled:text-white text-slate-950 font-black text-xs cursor-pointer flex items-center justify-center gap-1.5"
            >
              {alreadyLoggedToday || awardedToday ? (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Session Logged Today (+4 Max Energy Earned)</span>
                </>
              ) : (
                <>
                  <Flame className="w-4 h-4" />
                  <span>PRESS / REP ({setsCompleted}/3 SETS)</span>
                </>
              )}
            </button>
            {feedback && (
              <div className="text-center text-[11px] font-bold text-amber-200">{feedback}</div>
            )}
          </div>

          {currentCap >= 100 && (
            <div className="p-2.5 rounded-xl bg-emerald-950/60 border border-emerald-400/40 text-emerald-200 text-xs flex items-center gap-2">
              <Trophy className="w-4 h-4 shrink-0" />
              <span>Peak Lagos Endurance unlocked: 100 / 100 Max Energy!</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
