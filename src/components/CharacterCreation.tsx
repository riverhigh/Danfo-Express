import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Lock,
  Palette,
  Sparkles,
  User,
  Wrench,
} from 'lucide-react';
import { BusModelId, BusUpgrades, DrivingControlMode, SaveSlotId } from '../types/game';
import { BUS_PRESETS } from '../game/config';
import { NewGameSlotPayload } from '../hooks/useGameSave';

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

const BODY_PAINTS = [
  { name: 'Lagos Danfo Yellow (Official)', hex: '#facc15', locked: false },
  { name: 'Molue Amber', hex: '#f59e0b', locked: true },
  { name: 'Green Hack', hex: '#16a34a', locked: true },
  { name: 'BRT Sky', hex: '#0284c7', locked: true },
  { name: 'Fire Red', hex: '#dc2626', locked: true },
  { name: 'Charcoal Black', hex: '#27272a', locked: true },
];

const STRIPE_COLORS = [
  { name: 'Matte Black', hex: '#111317' },
  { name: 'Racing White', hex: '#f8fafc' },
  { name: 'Danfo Yellow', hex: '#facc15' },
  { name: 'Crimson Stripe', hex: '#dc2626' },
  { name: 'Emerald Green', hex: '#15803d' },
];

const STARTER_FITTINGS: Array<{ id: keyof BusUpgrades; label: string; desc: string }> = [
  { id: 'musicalHorn', label: 'Musical 3-Tone Horn', desc: 'Clears traffic & pumps street vibe' },
  { id: 'dualRadiatorFan', label: 'Dual Radiator Fan', desc: 'Cools engine 60% faster in hold-ups' },
  { id: 'heavyBullBar', label: 'Heavy Steel Bull Bar', desc: 'Protects front bumper in scrapes' },
  { id: 'customUnderglow', label: 'Lagos Neon Underglow', desc: 'Golden-amber street night glow' },
];

export const CharacterCreation: React.FC<CharacterCreationProps> = ({
  slotId,
  onCancel,
  onComplete,
}) => {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [name, setName] = useState('Bamidele');
  const [gender, setGender] = useState<'MALE' | 'FEMALE'>('MALE');
  const [selectedBusId, setSelectedBusId] = useState<BusModelId>('KEKE_NAPEP');
  const [busColorHex, setBusColorHex] = useState('#facc15');
  const [busStripeColorHex, setBusStripeColorHex] = useState('#111317');
  const [starterUpgrade, setStarterUpgrade] = useState<keyof BusUpgrades>('musicalHorn');
  const [drivingControlMode] = useState<DrivingControlMode>('BUTTONS');

  const chosenPreset = BUS_PRESETS[selectedBusId] || BUS_PRESETS.KEKE_NAPEP;

  const handleSubmit = () => {
    const cleanName = name.trim();
    if (cleanName.length < 2) return;
    onComplete({
      playerName: cleanName,
      playerGender: gender,
      selectedBusId,
      busColorHex: '#facc15',
      busStripeColorHex,
      drivingControlMode,
      starterUpgrade,
    });
  };

  return (
    <div className="fixed inset-0 z-50 bg-stone-950 flex flex-col items-center justify-start sm:justify-center p-3 sm:p-5 overflow-y-auto">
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
              {step === 3 && 'CUSTOMIZE YOUR KEKE'}
            </h1>
          </div>

          <div className="font-mono text-xs font-black text-amber-400 bg-stone-950 px-2.5 py-1.5 rounded-xl border border-stone-800">
            {step}/3
          </div>
        </div>

        {/* Step Bars */}
        <div className="grid grid-cols-3 gap-2">
          {[1, 2, 3].map((s) => (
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
                  placeholder="e.g. Bamidele"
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
                onClick={() => setStep(3)}
                className="flex-1 min-h-[48px] bg-amber-400 hover:bg-amber-300 text-stone-950 font-black text-sm rounded-2xl shadow-lg flex items-center justify-center gap-2 transition-all font-['Bungee'] cursor-pointer"
              >
                <span>NEXT: CUSTOMIZE BUS</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 3: CUSTOMIZE FIRST BUS & CONTROLS */}
        {step === 3 && (
          <div className="space-y-4">
            {/* Live SVG Side-Profile Preview */}
            <div className="bg-stone-950 border border-stone-800 rounded-2xl p-3.5 flex items-center justify-between gap-3">
              <div className="w-28 h-16 shrink-0 flex items-center justify-center">
                {selectedBusId === 'KEKE_NAPEP' ? (
                  <svg viewBox="0 0 140 76" className="w-full h-full drop-shadow-lg">
                    {/* Keke Black Canvas Canopy */}
                    <path d="M22 24 C28 12, 102 12, 114 26 L112 30 L22 30 Z" fill="#1c1917" stroke="#09090b" strokeWidth="2" />
                    {/* Roll cage pillars */}
                    <line x1="26" y1="28" x2="26" y2="52" stroke="#18181b" strokeWidth="3" />
                    <line x1="74" y1="26" x2="74" y2="52" stroke="#18181b" strokeWidth="2.5" />
                    <line x1="110" y1="26" x2="104" y2="50" stroke="#18181b" strokeWidth="3" />
                    {/* Yellow Keke Tub & Front Apron */}
                    <rect x="20" y="38" width="56" height="22" rx="4" fill={busColorHex} stroke="#09090b" strokeWidth="2" />
                    <path d="M74 44 L112 40 L118 58 L74 60 Z" fill={busColorHex} stroke="#09090b" strokeWidth="2" />
                    {/* Stripes */}
                    <rect x="21" y="45" width="54" height="3.5" fill={busStripeColorHex} />
                    <rect x="21" y="51" width="54" height="3.5" fill={busStripeColorHex} />
                    {/* Windshield */}
                    <line x1="103" y1="28" x2="112" y2="41" stroke="#93c5fd" strokeWidth="3" />
                    {/* Rear & Single Front Wheels */}
                    <circle cx="38" cy="61" r="9" fill="#18181b" stroke="#e2e8f0" strokeWidth="2.5" />
                    <circle cx="38" cy="61" r="3.5" fill="#e2e8f0" />
                    <circle cx="108" cy="61" r="9" fill="#18181b" stroke="#e2e8f0" strokeWidth="2.5" />
                    <circle cx="108" cy="61" r="3.5" fill="#e2e8f0" />
                  </svg>
                ) : (
                  <svg viewBox="0 0 140 76" className="w-full h-full drop-shadow-lg">
                    {/* Bus Body */}
                    <rect x="10" y="16" width="118" height="44" rx="8" fill={busColorHex} stroke="#09090b" strokeWidth="2" />
                    {/* Roof Rack */}
                    <rect x="22" y="10" width="84" height="5" rx="2" fill="#64748b" />
                    {/* Windows */}
                    <rect x="18" y="21" width="24" height="14" rx="2" fill="#93c5fd" opacity="0.85" />
                    <rect x="46" y="21" width="24" height="14" rx="2" fill="#93c5fd" opacity="0.85" />
                    <rect x="74" y="21" width="24" height="14" rx="2" fill="#93c5fd" opacity="0.85" />
                    <rect x="102" y="21" width="20" height="14" rx="2" fill="#93c5fd" opacity="0.85" />
                    {/* Twin Stripes */}
                    <rect x="10" y="39" width="118" height="4" fill={busStripeColorHex} />
                    <rect x="10" y="46" width="118" height="4" fill={busStripeColorHex} />
                    {/* Wheels */}
                    <circle cx="34" cy="61" r="10" fill="#18181b" stroke="#e2e8f0" strokeWidth="2.5" />
                    <circle cx="34" cy="61" r="4" fill="#e2e8f0" />
                    <circle cx="102" cy="61" r="10" fill="#18181b" stroke="#e2e8f0" strokeWidth="2.5" />
                    <circle cx="102" cy="61" r="4" fill="#e2e8f0" />
                  </svg>
                )}
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-[10px] font-mono uppercase text-amber-400 font-bold">
                  {chosenPreset.name}
                </div>
                <div className="text-sm font-black text-white truncate">
                  {name.trim() || 'Driver'}'s Ride
                </div>
                <div className="text-[11px] font-mono text-emerald-400 truncate mt-0.5">
                  Starting Cash: ₦5,000 Float
                </div>
              </div>
            </div>

            {/* Body Paint + Twin Stripe Pickers */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <div className="text-[11px] font-mono font-bold text-stone-300 uppercase mb-2 flex items-center gap-1.5">
                  <Palette className="w-3.5 h-3.5 text-amber-400" />
                  <span>Body Paint (Yellow Only)</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {BODY_PAINTS.map((p) => (
                    <button
                      key={p.hex}
                      type="button"
                      disabled={p.locked}
                      onClick={() => {
                        if (!p.locked) setBusColorHex('#facc15');
                      }}
                      title={p.locked ? `${p.name} — Locked (Lagos Danfos are Yellow Only)` : p.name}
                      className={`w-9 h-9 rounded-xl border-2 transition-transform flex items-center justify-center ${
                        p.locked
                          ? 'border-stone-800 opacity-35 cursor-not-allowed'
                          : 'border-white scale-110 shadow-lg cursor-pointer'
                      }`}
                      style={{ backgroundColor: p.hex }}
                    >
                      {p.locked ? (
                        <Lock className="w-3.5 h-3.5 text-white drop-shadow" />
                      ) : (
                        <Check className="w-4 h-4 text-stone-950 drop-shadow" />
                      )}
                    </button>
                  ))}
                </div>
                <div className="text-[10px] font-mono text-amber-400/90 mt-1.5">
                  Lagos regulation: Commercial Danfo body is strictly Yellow (#facc15).
                </div>
              </div>

              <div>
                <div className="text-[11px] font-mono font-bold text-stone-300 uppercase mb-2">
                  Side Stripe Trim
                </div>
                <div className="flex flex-wrap gap-2">
                  {STRIPE_COLORS.map((s) => (
                    <button
                      key={s.hex}
                      type="button"
                      onClick={() => setBusStripeColorHex(s.hex)}
                      title={s.name}
                      className={`w-9 h-9 rounded-xl border-2 cursor-pointer transition-transform active:scale-90 flex items-center justify-center ${
                        busStripeColorHex === s.hex ? 'border-amber-400 scale-110 shadow-lg' : 'border-stone-700'
                      }`}
                      style={{ backgroundColor: s.hex }}
                    >
                      {busStripeColorHex === s.hex && (
                        <Check
                          className={`w-4 h-4 ${s.hex === '#f8fafc' || s.hex === '#facc15' ? 'text-stone-950' : 'text-white'}`}
                        />
                      )}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Free Starter Garage Fitting */}
            <div>
              <div className="text-[11px] font-mono font-bold text-stone-300 uppercase mb-1.5 flex items-center gap-1.5">
                <Wrench className="w-3.5 h-3.5 text-emerald-400" />
                <span>Free Starter Fitting (Included)</span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {STARTER_FITTINGS.map((fit) => (
                  <button
                    key={fit.id}
                    type="button"
                    onClick={() => setStarterUpgrade(fit.id)}
                    className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                      starterUpgrade === fit.id
                        ? 'bg-emerald-500/15 border-emerald-400 text-white'
                        : 'bg-stone-950 border-stone-800 text-stone-400 hover:border-stone-700'
                    }`}
                  >
                    <div className="text-xs font-bold text-white">{fit.label}</div>
                    <div className="text-[10px] text-stone-400 mt-0.5">{fit.desc}</div>
                  </button>
                ))}
              </div>
            </div>

            <div className="flex gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="min-h-[48px] px-4 rounded-2xl bg-stone-800 hover:bg-stone-700 text-stone-200 font-bold text-xs flex items-center gap-1.5 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back</span>
              </button>
              <button
                type="button"
                onClick={handleSubmit}
                className="flex-1 min-h-[48px] bg-emerald-500 hover:bg-emerald-400 text-stone-950 font-black text-sm rounded-2xl shadow-lg flex items-center justify-center gap-2 transition-all font-['Bungee'] cursor-pointer"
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
