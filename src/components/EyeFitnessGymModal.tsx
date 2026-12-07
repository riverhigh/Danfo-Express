import React, { useEffect, useRef, useState, useCallback } from 'react';
import { Activity, Dumbbell, Flame, Gauge, HeartPulse, X, Zap } from 'lucide-react';
import { soundEngine } from '../audio/soundEngine';

export interface FitnessStats {
  strength: number;
  stamina: number;
  speed: number;
}

interface EyeFitnessGymModalProps {
  isOpen: boolean;
  gym: {
    id: string;
    name: string;
    district: string;
    corridor: 'MAINLAND' | 'ISLAND';
    accentColor: string;
  } | null;
  stats: FitnessStats;
  onWorkoutModeChange: (
    gymId: string | null,
    mode: 'IDLE' | 'TREADMILL' | 'WEIGHTS',
    speedFactor?: number,
    liftingPhase?: number
  ) => void;
  onApplyTrainingGain: (deltas: {
    strength?: number;
    stamina?: number;
    speed?: number;
    label: string;
  }) => void;
  onClose: () => void;
}

export const EyeFitnessGymModal: React.FC<EyeFitnessGymModalProps> = ({
  isOpen,
  gym,
  stats,
  onWorkoutModeChange,
  onApplyTrainingGain,
  onClose,
}) => {
  const [station, setStation] = useState<'TREADMILL' | 'WEIGHTS'>('TREADMILL');
  const [treadmillPace, setTreadmillPace] = useState<number>(35);
  const [treadmillStreakPct, setTreadmillStreakPct] = useState<number>(0);
  const [treadmillRounds, setTreadmillRounds] = useState<number>(0);

  const [barbellPhase, setBarbellPhase] = useState<number>(0);
  const [isPressingWeights, setIsPressingWeights] = useState<boolean>(false);
  const [weightHoldState, setWeightHoldState] = useState<'BOTTOM' | 'TOP_LOCKED'>('BOTTOM');
  const [weightReps, setWeightReps] = useState<number>(0);
  const [repFlash, setRepFlash] = useState<string | null>(null);

  const paceRef = useRef<number>(35);
  const streakRef = useRef<number>(0);
  const barbellRef = useRef<number>(0);
  const pressingRef = useRef<boolean>(false);
  const holdStateRef = useRef<'BOTTOM' | 'TOP_LOCKED'>('BOTTOM');
  const flashTimerRef = useRef<number | null>(null);

  const triggerFlash = useCallback((msg: string) => {
    setRepFlash(msg);
    if (flashTimerRef.current !== null) {
      window.clearTimeout(flashTimerRef.current);
    }
    flashTimerRef.current = window.setTimeout(() => {
      setRepFlash(null);
      flashTimerRef.current = null;
    }, 1500);
  }, []);

  useEffect(() => {
    pressingRef.current = isPressingWeights;
  }, [isPressingWeights]);

  useEffect(() => {
    if (!isOpen || !gym) {
      onWorkoutModeChange(null, 'IDLE', 1, 0);
      setIsPressingWeights(false);
      pressingRef.current = false;
      return;
    }

    paceRef.current = 42;
    streakRef.current = 0;
    barbellRef.current = 0.05;
    holdStateRef.current = 'BOTTOM';
    setTreadmillPace(42);
    setTreadmillStreakPct(0);
    setBarbellPhase(0.05);
    setWeightHoldState('BOTTOM');

    const gymId = gym.id;
    const iv = window.setInterval(() => {
      if (station === 'TREADMILL') {
        const nextPace = Math.max(8, paceRef.current - 1.35);
        paceRef.current = nextPace;
        setTreadmillPace(nextPace);

        const inSweetSpot = nextPace >= 46 && nextPace <= 88;
        const nextStreak = inSweetSpot
          ? Math.min(100, streakRef.current + 3.2)
          : Math.max(0, streakRef.current - 1.4);

        if (nextStreak >= 100) {
          streakRef.current = 0;
          setTreadmillStreakPct(0);
          setTreadmillRounds((r) => r + 1);
          soundEngine.playUpgradeChime();
          onApplyTrainingGain({
            stamina: 2,
            speed: 2,
            label: '🏃 Treadmill Sprint Round Complete! (+2 Stamina, +2 Speed)',
          });
          triggerFlash('+2 STAMINA • +2 SPEED!');
        } else {
          streakRef.current = nextStreak;
          setTreadmillStreakPct(nextStreak);
        }

        const speedFactor = 0.55 + (nextPace / 100) * 2.15;
        onWorkoutModeChange(gymId, 'TREADMILL', speedFactor, 0);
      } else {
        const curLift = barbellRef.current;
        const nextLift = pressingRef.current
          ? Math.min(1, curLift + 0.055)
          : Math.max(0, curLift - 0.048);
        barbellRef.current = nextLift;
        setBarbellPhase(nextLift);

        if (holdStateRef.current === 'BOTTOM' && nextLift >= 0.82) {
          holdStateRef.current = 'TOP_LOCKED';
          setWeightHoldState('TOP_LOCKED');
        } else if (holdStateRef.current === 'TOP_LOCKED' && nextLift <= 0.14) {
          holdStateRef.current = 'BOTTOM';
          setWeightHoldState('BOTTOM');
          setWeightReps((reps) => reps + 1);
          soundEngine.playCoin();
          onApplyTrainingGain({
            strength: 2,
            stamina: 1,
            label: '🏋️ Clean Olympic Rep! (+2 Strength, +1 Stamina)',
          });
          triggerFlash('CLEAN REP! +2 STRENGTH • +1 STAMINA');
        }

        onWorkoutModeChange(gymId, 'WEIGHTS', 1, nextLift);
      }
    }, 45);

    return () => {
      window.clearInterval(iv);
    };
  }, [isOpen, gym, station, onWorkoutModeChange, onApplyTrainingGain, triggerFlash]);

  useEffect(() => {
    return () => {
      if (flashTimerRef.current !== null) {
        window.clearTimeout(flashTimerRef.current);
      }
    };
  }, []);

  const handleStrideTap = useCallback(() => {
    const next = Math.min(100, paceRef.current + 14.5);
    paceRef.current = next;
    setTreadmillPace(next);
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        e.preventDefault();
        if (station === 'TREADMILL') {
          handleStrideTap();
        } else {
          setIsPressingWeights(true);
        }
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'Space' && station === 'WEIGHTS') {
        setIsPressingWeights(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [isOpen, station, handleStrideTap]);

  if (!isOpen || !gym) return null;

  const sprintStaminaBonusPct = Math.round(((stats.stamina - 15) / 85) * 320);
  const runSpeedBonusPct = Math.round(((stats.speed - 15) / 85) * 55);

  return (
    <div
      onPointerDown={(e) => e.stopPropagation()}
      onPointerMove={(e) => e.stopPropagation()}
      className="fixed inset-x-0 bottom-0 z-[85] pointer-events-none flex flex-col items-center px-2.5 pb-[max(10px,env(safe-area-inset-bottom,10px))]"
    >
      {/* Leave top half completely clear so the live 3D Gym, treadmill slats & barbell lifting stay visible */}
      <div className="pointer-events-auto w-full max-w-xl bg-stone-950/94 border-2 border-cyan-400/75 rounded-3xl shadow-[0_18px_50px_rgba(0,0,0,0.88)] overflow-hidden">
        {/* Header */}
        <div className="px-4 py-2.5 bg-gradient-to-r from-cyan-950 via-stone-950 to-emerald-950/80 border-b border-white/10 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div
              className="w-8 h-8 rounded-xl border flex items-center justify-center shrink-0"
              style={{
                backgroundColor: `${gym.accentColor}22`,
                borderColor: `${gym.accentColor}88`,
              }}
            >
              <Dumbbell className="w-4 h-4 text-cyan-300" />
            </div>
            <div className="min-w-0">
              <div className="text-xs font-black font-['Bungee'] text-cyan-300 tracking-wide truncate">
                {gym.name.toUpperCase()}
              </div>
              <div className="text-[10px] font-mono text-stone-300 truncate">
                {gym.district} ({gym.corridor}) • Free Member Training
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              onWorkoutModeChange(null, 'IDLE', 1, 0);
              onClose();
            }}
            className="w-8 h-8 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-200 flex items-center justify-center cursor-pointer active:scale-95 shrink-0"
            title="Exit Workout"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Live Athlete Stats Strip */}
        <div className="px-4 py-2 bg-stone-900/90 border-b border-stone-800 grid grid-cols-3 gap-2">
          <div className="rounded-xl bg-stone-950/80 border border-amber-500/30 px-2.5 py-1.5">
            <div className="flex items-center justify-between text-[9px] font-mono text-amber-300 font-bold">
              <span>💪 STRENGTH</span>
              <span className="tabular-nums">{stats.strength}/100</span>
            </div>
            <div className="mt-1 h-1.5 rounded-full bg-stone-800 overflow-hidden">
              <div className="h-full bg-amber-400 transition-all" style={{ width: `${stats.strength}%` }} />
            </div>
          </div>
          <div className="rounded-xl bg-stone-950/80 border border-emerald-500/30 px-2.5 py-1.5">
            <div className="flex items-center justify-between text-[9px] font-mono text-emerald-300 font-bold">
              <span>🫁 STAMINA</span>
              <span className="tabular-nums">{stats.stamina}/100</span>
            </div>
            <div className="mt-1 h-1.5 rounded-full bg-stone-800 overflow-hidden">
              <div className="h-full bg-emerald-400 transition-all" style={{ width: `${stats.stamina}%` }} />
            </div>
          </div>
          <div className="rounded-xl bg-stone-950/80 border border-cyan-500/30 px-2.5 py-1.5">
            <div className="flex items-center justify-between text-[9px] font-mono text-cyan-300 font-bold">
              <span>⚡ SPEED</span>
              <span className="tabular-nums">{stats.speed}/100</span>
            </div>
            <div className="mt-1 h-1.5 rounded-full bg-stone-800 overflow-hidden">
              <div className="h-full bg-cyan-400 transition-all" style={{ width: `${stats.speed}%` }} />
            </div>
          </div>
        </div>

        {/* Station Selector Tabs */}
        <div className="px-4 pt-2.5 flex items-center gap-2">
          <button
            type="button"
            onClick={() => setStation('TREADMILL')}
            className={`flex-1 py-2 px-3 rounded-xl text-[11px] font-black font-['Bungee'] flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
              station === 'TREADMILL'
                ? 'bg-cyan-400 text-stone-950 shadow-[0_0_16px_rgba(34,211,238,0.45)]'
                : 'bg-stone-900 text-stone-300 hover:bg-stone-800 border border-stone-800'
            }`}
          >
            <Activity className="w-3.5 h-3.5" />
            <span>3D TREADMILL</span>
          </button>
          <button
            type="button"
            onClick={() => setStation('WEIGHTS')}
            className={`flex-1 py-2 px-3 rounded-xl text-[11px] font-black font-['Bungee'] flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
              station === 'WEIGHTS'
                ? 'bg-amber-400 text-stone-950 shadow-[0_0_16px_rgba(250,204,21,0.45)]'
                : 'bg-stone-900 text-stone-300 hover:bg-stone-800 border border-stone-800'
            }`}
          >
            <Dumbbell className="w-3.5 h-3.5" />
            <span>3D WEIGHTS RACK</span>
          </button>
        </div>

        {/* Interactive Mini-Game Area */}
        <div className="p-4 pt-3 space-y-2.5">
          {repFlash && (
            <div className="px-3 py-1 rounded-xl bg-emerald-500/20 border border-emerald-400/60 text-center text-[11px] font-black font-['Bungee'] text-emerald-300 animate-pulse">
              {repFlash}
            </div>
          )}

          {station === 'TREADMILL' ? (
            <div className="space-y-2.5">
              <div className="flex items-center justify-between text-[10px] font-mono text-stone-300">
                <span className="flex items-center gap-1 text-cyan-300 font-bold">
                  <Gauge className="w-3.5 h-3.5" />
                  KEEP PACE IN GREEN ZONE (46–88%) • ROUNDS: {treadmillRounds}
                </span>
                <span className="text-emerald-300 font-bold">
                  Run Len +{sprintStaminaBonusPct}% • Spd +{runSpeedBonusPct}%
                </span>
              </div>

              {/* Pace Gauge with Optimal Target Band */}
              <div className="relative h-6 rounded-xl bg-stone-900 border border-stone-700 overflow-hidden">
                <div
                  className="absolute inset-y-0 bg-emerald-500/25 border-x-2 border-emerald-400/70"
                  style={{ left: '46%', width: '42%' }}
                />
                <div
                  className={`h-full transition-all duration-75 ${
                    treadmillPace >= 46 && treadmillPace <= 88
                      ? 'bg-gradient-to-r from-cyan-400 to-emerald-400'
                      : treadmillPace > 88
                      ? 'bg-rose-500'
                      : 'bg-amber-400'
                  }`}
                  style={{ width: `${treadmillPace}%` }}
                />
                <div className="absolute inset-0 flex items-center justify-between px-2.5 text-[10px] font-mono font-black text-white drop-shadow">
                  <span>PACE: {Math.round(treadmillPace)}%</span>
                  <span>
                    {treadmillPace >= 46 && treadmillPace <= 88
                      ? '🔥 OPTIMAL SPRINT ZONE'
                      : treadmillPace > 88
                      ? '⚠️ SLOW DOWN A BIT'
                      : '⚡ TAP STRIDE FASTER!'}
                  </span>
                </div>
              </div>

              {/* Round Completion Progress */}
              <div className="space-y-1">
                <div className="flex justify-between text-[9px] font-mono text-stone-400">
                  <span>SPRINT SET PROGRESS (+2 STAMINA, +2 SPEED)</span>
                  <span className="text-cyan-300 font-bold">{Math.round(treadmillStreakPct)}%</span>
                </div>
                <div className="h-2 rounded-full bg-stone-800 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-cyan-400 to-emerald-400 transition-all duration-75"
                    style={{ width: `${treadmillStreakPct}%` }}
                  />
                </div>
              </div>

              <button
                type="button"
                onClick={handleStrideTap}
                className="w-full py-3 rounded-2xl bg-gradient-to-r from-cyan-400 to-emerald-400 hover:from-cyan-300 hover:to-emerald-300 active:scale-[0.98] text-stone-950 font-black text-xs font-['Bungee'] shadow-[0_6px_22px_rgba(34,211,238,0.45)] flex items-center justify-center gap-2 cursor-pointer"
              >
                <Zap className="w-4 h-4" />
                <span>TAP STRIDE STEP (OR SPACEBAR)</span>
              </button>
            </div>
          ) : (
            <div className="space-y-2.5">
              <div className="flex items-center justify-between text-[10px] font-mono text-stone-300">
                <span className="flex items-center gap-1 text-amber-300 font-bold">
                  <Flame className="w-3.5 h-3.5" />
                  HOLD TO LOCK OUT BARBELL OVERHEAD, THEN RELEASE • REPS: {weightReps}
                </span>
                <span className="text-emerald-300 font-bold">
                  {weightHoldState === 'TOP_LOCKED' ? '⬇️ RELEASE TO LOWER' : '⬆️ HOLD TO PRESS!'}
                </span>
              </div>

              {/* Barbell Lift Height Meter */}
              <div className="relative h-6 rounded-xl bg-stone-900 border border-stone-700 overflow-hidden">
                <div
                  className="absolute inset-y-0 right-0 bg-emerald-500/25 border-l-2 border-emerald-400/80"
                  style={{ width: '18%' }}
                />
                <div
                  className={`h-full transition-all duration-75 ${
                    barbellPhase >= 0.82
                      ? 'bg-gradient-to-r from-amber-400 to-emerald-400'
                      : 'bg-amber-400'
                  }`}
                  style={{ width: `${Math.round(barbellPhase * 100)}%` }}
                />
                <div className="absolute inset-0 flex items-center justify-between px-2.5 text-[10px] font-mono font-black text-white drop-shadow">
                  <span>BARBELL LIFT: {Math.round(barbellPhase * 100)}%</span>
                  <span>
                    {weightHoldState === 'TOP_LOCKED'
                      ? '✅ LOCKED OUT — RELEASE FOR REP!'
                      : 'PUSH INTO GREEN LOCKOUT (82%+)'}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onPointerDown={() => setIsPressingWeights(true)}
                onPointerUp={() => setIsPressingWeights(false)}
                onPointerLeave={() => setIsPressingWeights(false)}
                onPointerCancel={() => setIsPressingWeights(false)}
                className={`w-full py-3 rounded-2xl font-black text-xs font-['Bungee'] transition-all flex items-center justify-center gap-2 cursor-pointer select-none ${
                  isPressingWeights
                    ? 'bg-emerald-400 text-stone-950 scale-[0.98] shadow-[0_0_24px_rgba(52,211,153,0.65)]'
                    : 'bg-gradient-to-r from-amber-400 to-orange-400 hover:from-amber-300 hover:to-orange-300 text-stone-950 shadow-[0_6px_22px_rgba(250,204,21,0.45)]'
                }`}
              >
                <HeartPulse className="w-4 h-4" />
                <span>
                  {isPressingWeights
                    ? 'LIFTING 3D BARBELL...'
                    : 'HOLD TO PRESS WEIGHTS (OR HOLD SPACEBAR)'}
                </span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
