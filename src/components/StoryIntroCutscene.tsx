import React, { useState, useEffect } from 'react';
import { ArrowRight, KeyRound, MapPin, ShieldAlert, Scale, Home, SkipForward } from 'lucide-react';
import { soundEngine } from '../audio/soundEngine';
import { StoryScene3DCanvas } from './StoryScene3DCanvas';
import type { GraphicsQualityPreset } from '../types/game';

export type StoryCutsceneMode = 'INTRO' | 'SAFEHOUSE_ARRIVAL';

interface StoryIntroCutsceneProps {
  mode: StoryCutsceneMode;
  playerName: string;
  graphicsQuality?: GraphicsQualityPreset;
  onCompleteIntro: () => void;
  onCompleteSafehouse: () => void;
}

type IntroBeat = 'FLASHBACK' | 'COURTROOM' | 'TIMESKIP_GATES' | 'KEKE_PICKUP';

export const StoryIntroCutscene: React.FC<StoryIntroCutsceneProps> = ({
  mode,
  playerName,
  graphicsQuality,
  onCompleteIntro,
  onCompleteSafehouse,
}) => {
  const [beat, setBeat] = useState<IntroBeat>('FLASHBACK');
  const [gatesOpen, setGatesOpen] = useState(false);

  useEffect(() => {
    if (mode === 'INTRO' && beat === 'TIMESKIP_GATES') {
      setGatesOpen(false);
      const t = setTimeout(() => {
        setGatesOpen(true);
        try {
          soundEngine.playDoorSlap();
        } catch {
          // ignore
        }
      }, 900);
      return () => clearTimeout(t);
    }
  }, [mode, beat]);

  if (mode === 'SAFEHOUSE_ARRIVAL') {
    return (
      <div
        style={{ backgroundColor: '#09090b', color: '#f5f5f4' }}
        className="fixed inset-0 z-[130] bg-zinc-950 flex items-center justify-center p-4"
      >
        <div className="w-full max-w-2xl rounded-2xl border-2 border-amber-500/40 bg-zinc-900 overflow-hidden shadow-2xl">
          {/* Real 3D Mushin Face-Me-I-Face-You Compound Scene */}
          <div className="relative h-60 sm:h-72 bg-zinc-950 flex items-end justify-between p-5 overflow-hidden border-b border-zinc-800">
            <div className="absolute inset-0">
              <StoryScene3DCanvas beat="SAFEHOUSE_ARRIVAL" graphicsQuality={graphicsQuality} />
            </div>

            <div className="relative z-10 bg-black/85 border border-amber-400/50 rounded-xl px-4 py-2.5">
              <div className="flex items-center gap-2 text-amber-400 text-xs font-black uppercase tracking-widest">
                <Home className="w-4 h-4" /> Mushin Olosa · Face-Me-I-Face-You Compound
              </div>
              <div className="text-white font-black text-lg mt-0.5">Room 3 — Your New Base</div>
            </div>
          </div>

          {/* Dialogue */}
          <div className="p-6 space-y-5">
            <div className="flex items-start gap-4 bg-zinc-950/90 border border-zinc-800 rounded-xl p-4">
              <div className="w-12 h-12 rounded-xl bg-amber-500/20 border border-amber-400/40 flex items-center justify-center text-2xl shrink-0">
                🤝
              </div>
              <div className="space-y-1.5">
                <div className="text-xs font-black uppercase tracking-wider text-amber-400">
                  Brother Chinedu (Park Plug)
                </div>
                <p className="text-sm sm:text-base text-zinc-100 leading-relaxed font-medium">
                  &ldquo;Welcome home, {playerName}. Dis single room inside face-me-I-face-you na your base now —
                  you fit sleep here, rest your body, and save your progress anytime. And dat Keke Napep outside?
                  Use am hustle Lagos streets! Passengers don unlock now — buy fuel when pump rate drop or surge, and once your savings reach{' '}
                  <span className="text-emerald-400 font-black">₦200,000</span>, I go call you for Danfo upgrade!&rdquo;
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
              <div className="bg-zinc-950 border border-zinc-800 rounded-lg p-3">
                <div className="font-black text-amber-400">1. SINGLE ROOM</div>
                <div className="text-zinc-400 mt-0.5">Sleep &amp; restore stamina; save progress</div>
              </div>
              <div className="bg-zinc-950 border border-zinc-800 rounded-lg p-3">
                <div className="font-black text-yellow-300">2. HUSTLE UNLOCKED</div>
                <div className="text-zinc-400 mt-0.5">Pick commuters, missions &amp; convoy</div>
              </div>
              <div className="bg-zinc-950 border border-zinc-800 rounded-lg p-3">
                <div className="font-black text-emerald-400">3. ₦200k TARGET</div>
                <div className="text-zinc-400 mt-0.5">Unlocks Chinedu&apos;s Danfo Bus update</div>
              </div>
            </div>

            <button
              onClick={() => {
                try {
                  soundEngine.playUpgradeChime();
                } catch {
                  // ignore
                }
                onCompleteSafehouse();
              }}
              className="w-full py-3.5 px-5 rounded-xl bg-amber-500 hover:bg-amber-400 text-zinc-950 font-black uppercase tracking-wider text-sm flex items-center justify-center gap-2 transition cursor-pointer shadow-lg shadow-amber-500/20"
            >
              <KeyRound className="w-4 h-4" />
              Enter Your Room &amp; Unlock Hustle
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      style={{ backgroundColor: '#09090b', color: '#f5f5f4' }}
      className="fixed inset-0 z-[130] bg-black flex items-center justify-center p-4"
    >
      <div className="w-full max-w-2xl rounded-2xl border border-zinc-800 bg-zinc-950 overflow-hidden shadow-2xl relative">
        <button
          onClick={onCompleteIntro}
          className="absolute top-3 right-3 z-20 px-3 py-1.5 rounded-lg bg-zinc-900/95 hover:bg-zinc-800 border border-zinc-700 text-zinc-300 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
        >
          <SkipForward className="w-3.5 h-3.5" /> Skip Intro
        </button>

        {/* Beat 1: Monochrome 3D Wharf Flashback */}
        {beat === 'FLASHBACK' && (
          <div>
            <div className="relative h-64 sm:h-72 bg-zinc-900 overflow-hidden border-b border-zinc-800 flex items-end p-5">
              <div className="absolute inset-0">
                <StoryScene3DCanvas beat="FLASHBACK" graphicsQuality={graphicsQuality} />
              </div>
              <div className="relative z-10 bg-black/85 border border-zinc-600 px-3.5 py-2 rounded-lg">
                <div className="flex items-center gap-2 text-xs font-black tracking-widest uppercase text-zinc-200">
                  <ShieldAlert className="w-4 h-4" /> Flashback · Lagos Docks, 1999
                </div>
              </div>
            </div>

            <div className="p-6 space-y-5">
              <div className="space-y-2">
                <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight">
                  Framed For A Crime You Never Committed
                </h2>
                <p className="text-sm sm:text-base text-zinc-300 leading-relaxed">
                  1999. You were only making an honest late-night haul when corrupt syndicate boys slipped stolen
                  manifest crates into the back of your van at the wharf. Before you could speak, sirens flooded the
                  yard and every finger pointed at <span className="text-white font-bold">{playerName}</span>.
                </p>
              </div>
              <button
                onClick={() => setBeat('COURTROOM')}
                className="w-full py-3.5 rounded-xl bg-zinc-100 hover:bg-white text-zinc-950 font-black uppercase tracking-wider text-sm flex items-center justify-center gap-2 transition cursor-pointer"
              >
                Continue to Courtroom <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Beat 2: 3D Nigerian High Court Verdict */}
        {beat === 'COURTROOM' && (
          <div>
            <div className="relative h-64 sm:h-72 bg-zinc-950 overflow-hidden border-b border-zinc-800 flex items-end p-5">
              <div className="absolute inset-0">
                <StoryScene3DCanvas beat="COURTROOM" graphicsQuality={graphicsQuality} />
              </div>
              <div className="relative z-10 bg-red-950/90 border border-red-500/60 px-4 py-2.5 rounded-lg">
                <div className="flex items-center gap-2 text-xs font-black tracking-widest uppercase text-red-300">
                  <Scale className="w-4 h-4" /> High Court Verdict · 1999
                </div>
                <div className="text-white font-black text-lg mt-0.5">8 YEARS IMPRISONMENT</div>
              </div>
            </div>

            <div className="p-6 space-y-5">
              <div className="bg-zinc-900/95 border border-zinc-800 rounded-xl p-4 space-y-1.5">
                <div className="text-xs font-black uppercase tracking-wider text-amber-400">
                  Presiding Magistrate
                </div>
                <p className="text-sm sm:text-base text-zinc-100 leading-relaxed">
                  &ldquo;Having heard the evidence presented before this court, you are hereby sentenced to{' '}
                  <span className="text-red-400 font-black">8 years imprisonment</span> with hard labour. Take the
                  accused away.&rdquo;
                </p>
              </div>
              <button
                onClick={() => setBeat('TIMESKIP_GATES')}
                className="w-full py-3.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-zinc-950 font-black uppercase tracking-wider text-sm flex items-center justify-center gap-2 transition cursor-pointer"
              >
                Serve Sentence <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Beat 3: Time Skip 2007 & 3D Kirikiri Prison Gates Swinging Open */}
        {beat === 'TIMESKIP_GATES' && (
          <div>
            <div className="relative h-72 bg-black overflow-hidden border-b border-zinc-800 flex items-end justify-center p-5">
              <div className="absolute inset-0">
                <StoryScene3DCanvas beat="TIMESKIP_GATES" gatesOpen={gatesOpen} graphicsQuality={graphicsQuality} />
              </div>

              <div className="relative z-10 text-center px-6 py-3.5 rounded-xl bg-black/85 border border-amber-400/35">
                <div className="text-xs font-bold uppercase tracking-[0.28em] text-amber-400">
                  Freedom At Last
                </div>
                <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight mt-0.5">
                  8 Years Later — 2007
                </h2>
                <p className="text-xs sm:text-sm text-zinc-300 mt-1">
                  Kirikiri iron gates slide open onto the sunlit morning air of Lagos.
                </p>
              </div>
            </div>

            <div className="p-6 space-y-4">
              <p className="text-sm sm:text-base text-zinc-300 leading-relaxed">
                Eight long years behind Kirikiri walls are finally over. Fuel prices swing wild across Lagos pumps,
                yellow Keke Maruwas hum outside the yard, and an old friend is already waiting by the gate.
              </p>
              <button
                onClick={() => setBeat('KEKE_PICKUP')}
                className="w-full py-3.5 rounded-xl bg-yellow-400 hover:bg-yellow-300 text-zinc-950 font-black uppercase tracking-wider text-sm flex items-center justify-center gap-2 transition cursor-pointer"
              >
                Step Outside The Gates <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Beat 4: 3D Keke Pickup Outside Kirikiri Gate & Tutorial Drive Handoff */}
        {beat === 'KEKE_PICKUP' && (
          <div>
            <div className="relative h-64 sm:h-72 bg-zinc-950 overflow-hidden border-b border-zinc-800 flex items-end p-5">
              <div className="absolute inset-0">
                <StoryScene3DCanvas beat="KEKE_PICKUP" graphicsQuality={graphicsQuality} />
              </div>

              <div className="relative z-10 bg-black/85 border border-yellow-400/50 px-4 py-2.5 rounded-lg">
                <div className="flex items-center gap-2 text-xs font-black tracking-widest uppercase text-yellow-400">
                  <MapPin className="w-4 h-4" /> Step 1 · Kirikiri Gate ➔ SIM Stand (58m)
                </div>
                <div className="text-white font-black text-base mt-0.5">
                  Drive out the gate: Register SIM, Check Keke, Refuel &amp; Reach Mushin
                </div>
              </div>
            </div>

            <div className="p-6 space-y-5">
              <div className="flex items-start gap-4 bg-zinc-900 border border-zinc-800 rounded-xl p-4">
                <div className="w-12 h-12 rounded-xl bg-yellow-400/20 border border-yellow-400/40 flex items-center justify-center text-2xl shrink-0">
                  🛺
                </div>
                <div className="space-y-1.5">
                  <div className="text-xs font-black uppercase tracking-wider text-yellow-400">
                    Brother Chinedu
                  </div>
                  <p className="text-sm sm:text-base text-zinc-100 leading-relaxed">
                    &ldquo;{playerName}! Thank God you finally comot! My Keke dey inside Kirikiri gate yard ready —
                    fuel dey 44% and your old SIM don block. Follow the gold road arrows:{' '}
                    <span className="text-yellow-300 font-bold">
                      register your SIM at Aunty Nkechi&apos;s stand (58m) so I fit send ₦10k, pass Baba Suwe Mechanic (95m), top fuel at KonOil (210m), then pull up to your Mushin room (380m)
                    </span>
                    !&rdquo;
                  </p>
                </div>
              </div>

              <button
                onClick={() => {
                  try {
                    soundEngine.playHorn();
                  } catch {
                    // ignore
                  }
                  onCompleteIntro();
                }}
                className="w-full py-3.5 px-5 rounded-xl bg-yellow-400 hover:bg-yellow-300 text-zinc-950 font-black uppercase tracking-wider text-sm flex items-center justify-center gap-2 transition cursor-pointer shadow-lg shadow-yellow-400/20"
              >
                <KeyRound className="w-4 h-4" />
                Take Keys &amp; Drive from Kirikiri Yard
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
