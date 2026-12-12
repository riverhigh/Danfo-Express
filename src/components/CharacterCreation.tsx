import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Lock,
  Sparkles,
  User,
} from 'lucide-react';
import { BusModelId, DrivingControlMode, SaveSlotId } from '../types/game';
import { BUS_PRESETS } from '../game/config';
import { NewGameSlotPayload } from '../hooks/useGameSave';
import {
  DRIVING_CONTROL_MENU_OPTIONS,
  getStoredDrivingControlMode,
  setStoredDrivingControlMode,
} from '../game/drivingControls';

interface CharacterCreationProps {
  slotId: SaveSlotId;
  onCancel?: () => void;
  onComplete: (payload: NewGameSlotPayload) => void;
}

const STARTER_BUS_IDS: BusModelId[] = [
  'KEKE_NAPEP',
  'RUSTIC_VAN',
  'TOYOTA_TOWNACE',
  'TURBO_SPRINTER',
  'HIGH_RISER_COASTER',
  'HONDA_CIVIC',
];

export const CharacterCreation: React.FC<CharacterCreationProps> = ({
  slotId,
  onCancel,
  onComplete,
}) => {
  const [step, setStep] = useState<1 | 2>(1);
  const [name, setName] = useState('');
  const [gender, setGender] = useState<'MALE' | 'FEMALE'>('MALE');
  const [selectedBusId, setSelectedBusId] = useState<BusModelId>('KEKE_NAPEP');
  const [drivingControlMode, setDrivingControlMode] = useState<DrivingControlMode>(() =>
    getStoredDrivingControlMode()
  );

  const handleSubmit = () => {
    const cleanName = name.trim();
    if (cleanName.length < 2) return;
    onComplete({
      playerName: cleanName,
      playerGender: gender,
      selectedBusId,
      busColorHex: '#facc15',
      busStripeColorHex: '#111317',
      drivingControlMode,
      starterUpgrade: null,
    });
  };

  return (
    <div
      style={{ backgroundColor: '#09090b', color: '#f5f5f4' }}
      className="fixed inset-0 z-50 bg-stone-950 flex flex-col items-center justify-start sm:justify-center p-3 sm:p-5 overflow-y-auto"
    >
      <div className="w-full max-w-xl bg-stone-900 border-2 border-amber-500/50 rounded-3xl p-4 sm:p-6 shadow-2xl space-y-5 my-auto">
        {/* Top Bar + Step Progress */}
        <div className="flex items-center justify-between gap-2 border-b border-stone-800 pb-3">
          {onCancel ? (
            <button
              type="button"
              onClick={onCancel}
              className="min-h-[40px] px-3 rounded-xl bg-stone-950 hover:bg-stone-800 border border-stone-800 text-stone-300 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Slots</span>
            </button>
          ) : (
            <div className="w-16" />
          )}

          <div className="text-center">
            <div className="text-[10px] font-mono font-bold text-amber-400 uppercase tracking-widest">
              Slot 0{slotId} · New Career Setup
            </div>
            <h1 className="text-lg sm:text-xl font-black font-['Bungee'] text-white">
              {step === 1 && 'DRIVER PROFILE'}
              {step === 2 && 'STARTER RIDE: KEKE MARUWA'}
            </h1>
          </div>

          <div className="font-mono text-xs font-black text-amber-400 bg-stone-950 px-2.5 py-1.5 rounded-xl border border-stone-800">
            {step}/2
          </div>
        </div>

        {/* Step Bars */}
        <div className="grid grid-cols-2 gap-2">
          {[1, 2].map((s) => (
            <div
              key={s}
              className={`h-1.5 rounded-full transition-colors ${
                s <= step ? 'bg-amber-400' : 'bg-stone-800'
              }`}
            />
          ))}
        </div>

        {/* STEP 1: DRIVER NAME & GENDER */}
        {step === 1 && (
          <div className="space-y-4">
            <div className="rounded-2xl bg-amber-500/10 border border-amber-500/30 p-3 text-xs text-stone-300 leading-relaxed">
              <span className="font-black text-amber-400">FRESH OUT AFTER 8 YEARS INSIDE:</span>{' '}
              Lagos moved on while you were away. Your only shot back into the game is a free <span className="text-white font-bold">Keke Maruwa</span> from Oshodi Park. Save <span className="text-emerald-400 font-bold">₦200,000</span> and your old friend Chinedu will put you on a <span className="text-amber-300 font-bold">Rustic Danfo (Work &amp; Pay)</span>.
            </div>

            <div>
              <label className="block text-xs font-bold text-stone-300 uppercase tracking-wider mb-2">
                Driver Callsign / Name
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-amber-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your driver name"
                  maxLength={16}
                  className="w-full bg-stone-950 border border-stone-700 rounded-xl pl-10 pr-4 py-3 text-white focus:outline-none focus:border-amber-400 focus:ring-1 focus:ring-amber-400 transition-all font-bold text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-stone-300 uppercase tracking-wider mb-2">
                Driver Identity
              </label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setGender('MALE')}
                  className={`min-h-[48px] rounded-xl border-2 font-bold text-sm transition-all cursor-pointer ${
                    gender === 'MALE'
                      ? 'bg-amber-400 text-stone-950 border-amber-300'
                      : 'bg-stone-950 text-stone-400 border-stone-800 hover:border-stone-700'
                  }`}
                >
                  Male Driver
                </button>
                <button
                  type="button"
                  onClick={() => setGender('FEMALE')}
                  className={`min-h-[48px] rounded-xl border-2 font-bold text-sm transition-all cursor-pointer ${
                    gender === 'FEMALE'
                      ? 'bg-amber-400 text-stone-950 border-amber-300'
                      : 'bg-stone-950 text-stone-400 border-stone-800 hover:border-stone-700'
                  }`}
                >
                  Female Driver
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-stone-300 uppercase tracking-wider mb-2">
                Steering Control Mode
              </label>
              <div className="grid grid-cols-2 gap-2.5">
                {DRIVING_CONTROL_MENU_OPTIONS.map((opt) => {
                  const active = drivingControlMode === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        setDrivingControlMode(opt.id);
                        setStoredDrivingControlMode(opt.id);
                      }}
                      className={`p-2.5 rounded-xl border-2 text-left transition-all cursor-pointer ${
                        active
                          ? 'bg-amber-400/15 border-amber-400 text-white'
                          : 'bg-stone-950 border-stone-800 text-stone-400 hover:border-stone-700'
                      }`}
                    >
                      <div className={`text-xs font-black ${active ? 'text-amber-300' : 'text-white'}`}>
                        {opt.label}
                      </div>
                      <div className="text-[10px] text-stone-400 mt-0.5 leading-snug">
                        {opt.description}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <button
              type="button"
              onClick={() => name.trim().length >= 2 && setStep(2)}
              disabled={name.trim().length < 2}
              className="w-full min-h-[48px] bg-amber-400 hover:bg-amber-300 disabled:opacity-50 text-stone-950 font-black text-sm rounded-2xl shadow-lg flex items-center justify-center gap-2 transition-all font-['Bungee'] cursor-pointer"
            >
              <span>NEXT: CHOOSE BUS</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* STEP 2: STARTER KEKE MARUWA */}
        {step === 2 && (
          <div className="space-y-4">
            <p className="text-xs sm:text-sm text-stone-400 text-center">
              Out of prison with ₦5,000, the <span className="text-amber-400 font-bold">Keke Maruwa (3 seats)</span> is your only free vehicle. Save <span className="text-emerald-400 font-bold">₦200,000</span> to unlock Brother Chinedu&apos;s Rustic Danfo deal!
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {STARTER_BUS_IDS.map((bId) => {
                const bus = BUS_PRESETS[bId];
                if (!bus) return null;
                const isStarterUnlocked = bId === 'KEKE_NAPEP';
                const isLocked = !isStarterUnlocked;
                const isSelected = !isLocked && selectedBusId === bId;
                return (
                  <button
                    key={bId}
                    type="button"
                    disabled={isLocked}
                    onClick={() => {
                      if (!isLocked) setSelectedBusId(bId);
                    }}
                    className={`p-3.5 rounded-2xl border-2 text-left transition-all flex flex-col justify-between gap-2 ${
                      isLocked
                        ? 'bg-stone-950/60 border-stone-800/80 opacity-55 cursor-not-allowed'
                        : isSelected
                        ? 'bg-amber-400/15 border-amber-400 shadow-lg cursor-pointer'
                        : 'bg-stone-950 border-stone-800 hover:border-stone-700 cursor-pointer'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="font-black text-sm text-white flex items-center gap-1.5">
                          <span>{bus.name}</span>
                        </div>
                        <div className="text-[11px] font-mono text-amber-400 mt-0.5">
                          {bus.capacity} Seats · {bus.maxSpeed} km/h
                        </div>
                      </div>
                      {isLocked ? (
                        <span className="px-2 py-0.5 rounded-full bg-stone-800 border border-stone-700 text-stone-400 text-[9px] font-mono font-bold flex items-center gap-1 shrink-0">
                          <Lock className="w-3 h-3" />
                          <span>{bId === 'RUSTIC_VAN' ? '₦200K DEAL' : 'LOCKED'}</span>
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded-full bg-emerald-500 text-stone-950 text-[9px] font-mono font-black flex items-center gap-1 shrink-0">
                          <Check className="w-3 h-3 stroke-[3]" />
                          <span>FREE STARTER</span>
                        </span>
                      )}
                    </div>

                    <div className="grid grid-cols-3 gap-1.5 text-[10px] font-mono text-stone-400 pt-1 border-t border-stone-800/80 tabular-nums">
                      <div>ACC {bus.acceleration}</div>
                      <div>HND {Math.round(bus.handling * 100)}%</div>
                      <div>{bId === 'RUSTIC_VAN' ? 'FRIEND LOAN' : isLocked ? 'DEALERSHIP' : `DUR ${bus.maxDurability}`}</div>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="rounded-xl bg-stone-950 border border-stone-800 px-3 py-2 text-[11px] text-stone-400 text-center">
              Want custom paint, stripes, bull-bars, or neon underglow? Visit any <span className="text-sky-400 font-bold">Mechanic Workshop</span> in town!
            </div>

            <div className="flex gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="min-h-[48px] px-4 rounded-2xl bg-stone-800 hover:bg-stone-700 text-stone-200 font-bold text-xs flex items-center gap-1.5 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back</span>
              </button>
              <button
                type="button"
                onClick={handleSubmit}
                disabled={name.trim().length < 2}
                className="flex-1 min-h-[48px] bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-stone-950 font-black text-sm rounded-2xl shadow-lg flex items-center justify-center gap-2 transition-all font-['Bungee'] cursor-pointer"
              >
                <Sparkles className="w-4 h-4" />
                <span>ENTER THE HUSTLE</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
