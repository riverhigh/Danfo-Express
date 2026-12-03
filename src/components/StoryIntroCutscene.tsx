import React, { useState, useEffect } from 'react';
import { ArrowRight, KeyRound, MapPin, ShieldAlert, Scale, Home, SkipForward } from 'lucide-react';
import { soundEngine } from '../audio/soundEngine';

export type StoryCutsceneMode = 'INTRO' | 'SAFEHOUSE_ARRIVAL';

interface StoryIntroCutsceneProps {
  mode: StoryCutsceneMode;
  playerName: string;
  onCompleteIntro: () => void;
  onCompleteSafehouse: () => void;
}

type IntroBeat = 'FLASHBACK' | 'COURTROOM' | 'TIMESKIP_GATES' | 'KEKE_PICKUP';

export const StoryIntroCutscene: React.FC<StoryIntroCutsceneProps> = ({
  mode,
  playerName,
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
      }, 950);
      return () => clearTimeout(t);
    }
  }, [mode, beat]);

  if (mode === 'SAFEHOUSE_ARRIVAL') {
    return (
      <div className="fixed inset-0 z-[130] bg-zinc-950/95 backdrop-blur-md flex items-center justify-center p-4">
        <div className="w-full max-w-2xl rounded-2xl border-2 border-amber-500/40 bg-zinc-900 overflow-hidden shadow-2xl">
          {/* Scene Banner */}
          <div className="relative h-56 sm:h-64 bg-gradient-to-b from-amber-950/60 via-zinc-900 to-zinc-950 flex items-end justify-between p-6 overflow-hidden border-b border-zinc-800">
            {/* Illustrated Face-Me-I-Face-You Compound SVG */}
            <svg
              viewBox="0 0 640 220"
              className="absolute inset-0 w-full h-full object-cover opacity-85"
              preserveAspectRatio="xMidYMid slice"
            >
              <rect width="640" height="220" fill="#18181b" />
              <rect y="155" width="640" height="65" fill="#27272a" />
              {/* Compound walls */}
              <rect x="40" y="45" width="560" height="115" fill="#d6c3a5" />
              <polygon points="25,45 320,12 615,45" fill="#7c2d12" />
              {/* Single room wooden doors */}
              <rect x="90" y="78" width="46" height="82" fill="#451a03" stroke="#292524" strokeWidth="2" />
              <rect x="195" y="78" width="46" height="82" fill="#451a03" stroke="#292524" strokeWidth="2" />
              <rect x="300" y="78" width="46" height="82" fill="#14532d" stroke="#292524" strokeWidth="2" />
              <rect x="405" y="78" width="46" height="82" fill="#451a03" stroke="#292524" strokeWidth="2" />
              {/* Windows */}
              <rect x="148" y="84" width="32" height="30" fill="#38bdf8" opacity="0.45" stroke="#292524" strokeWidth="2" />
              <rect x="255" y="84" width="32" height="30" fill="#38bdf8" opacity="0.45" stroke="#292524" strokeWidth="2" />
              <rect x="360" y="84" width="32" height="30" fill="#facc15" opacity="0.65" stroke="#292524" strokeWidth="2" />
              {/* Parked Yellow Keke in foreground */}
              <g transform="translate(465,112)">
                <rect x="12" y="10" width="88" height="44" rx="10" fill="#facc15" stroke="#111827" strokeWidth="2" />
                <rect x="24" y="16" width="32" height="20" fill="#1e293b" />
                <circle cx="24" cy="56" r="10" fill="#111827" />
                <circle cx="84" cy="56" r="10" fill="#111827" />
              </g>
            </svg>

            <div className="relative z-10 bg-black/75 border border-amber-400/40 rounded-xl px-4 py-2.5">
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
                  Use am hustle Lagos streets! Pick passengers, buy fuel when tank low, and once your money reach{' '}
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
                <div className="font-black text-yellow-300">2. KEKE NAPEP</div>
                <div className="text-zinc-400 mt-0.5">Loaned starter rig — 3 passenger seats</div>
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
              Enter Your Room &amp; Start Hustle
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-[130] bg-black flex items-center justify-center p-4">
      <div className="w-full max-w-2xl rounded-2xl border border-zinc-800 bg-zinc-950 overflow-hidden shadow-2xl relative">
        <button
          onClick={onCompleteIntro}
          className="absolute top-3 right-3 z-20 px-3 py-1.5 rounded-lg bg-zinc-900/90 hover:bg-zinc-800 border border-zinc-700 text-zinc-300 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
        >
          <SkipForward className="w-3.5 h-3.5" /> Skip Intro
        </button>

        {/* Beat 1: Monochrome Flashback */}
        {beat === 'FLASHBACK' && (
          <div>
            <div className="relative h-64 sm:h-72 bg-zinc-900 overflow-hidden grayscale contrast-125 border-b border-zinc-800 flex items-end p-6">
              <svg
                viewBox="0 0 640 260"
                className="absolute inset-0 w-full h-full object-cover opacity-80"
                preserveAspectRatio="xMidYMid slice"
              >
                <rect width="640" height="260" fill="#18181b" />
                {/* Rain streaks */}
                <g stroke="#a1a1aa" strokeWidth="1" opacity="0.25">
                  <line x1="80" y1="0" x2="55" y2="260" />
                  <line x1="190" y1="0" x2="165" y2="260" />
                  <line x1="310" y1="0" x2="285" y2="260" />
                  <line x1="430" y1="0" x2="405" y2="260" />
                  <line x1="560" y1="0" x2="535" y2="260" />
                </g>
                {/* Warehouse & Shipping Containers */}
                <rect x="20" y="65" width="190" height="130" fill="#27272a" stroke="#52525b" strokeWidth="2" />
                <rect x="420" y="75" width="200" height="120" fill="#27272a" stroke="#52525b" strokeWidth="2" />
                {/* Streetlight beam */}
                <polygon points="320,25 220,210 420,210" fill="#e4e4e7" opacity="0.12" />
                {/* Planted crate */}
                <rect x="290" y="155" width="58" height="42" fill="#52525b" stroke="#d4d4d8" strokeWidth="2" />
                {/* Silhouettes pointing */}
                <circle cx="240" cy="128" r="14" fill="#d4d4d8" />
                <rect x="228" y="144" width="24" height="54" rx="4" fill="#a1a1aa" />
                <circle cx="385" cy="125" r="15" fill="#e4e4e7" />
                <rect x="371" y="142" width="28" height="56" rx="4" fill="#71717a" />
              </svg>
              <div className="relative z-10 bg-black/80 border border-zinc-600 px-3.5 py-2 rounded-lg">
                <div className="flex items-center gap-2 text-xs font-black tracking-widest uppercase text-zinc-300">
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

        {/* Beat 2: Courtroom Verdict */}
        {beat === 'COURTROOM' && (
          <div>
            <div className="relative h-64 sm:h-72 bg-gradient-to-b from-amber-950/60 to-zinc-950 overflow-hidden border-b border-zinc-800 flex items-end p-6">
              <svg
                viewBox="0 0 640 260"
                className="absolute inset-0 w-full h-full object-cover opacity-90"
                preserveAspectRatio="xMidYMid slice"
              >
                <rect width="640" height="260" fill="#1c120c" />
                {/* Wood paneled courtroom backdrop */}
                <rect x="30" y="20" width="580" height="190" fill="#2e1a10" stroke="#452716" strokeWidth="3" />
                {/* Judge Bench */}
                <rect x="190" y="128" width="260" height="82" fill="#451a03" stroke="#78350f" strokeWidth="3" />
                {/* Judge figure */}
                <circle cx="320" cy="88" r="20" fill="#57534e" />
                <path d="M298,74 Q320,56 342,74" fill="#e7e5e4" />
                <rect x="285" y="108" width="70" height="36" rx="8" fill="#09090b" />
                {/* Gavel & Block */}
                <rect x="368" y="118" width="32" height="10" rx="2" fill="#92400e" />
                <rect x="378" y="96" width="12" height="22" rx="2" fill="#b45309" />
              </svg>
              <div className="relative z-10 bg-red-950/90 border border-red-500/50 px-4 py-2.5 rounded-lg">
                <div className="flex items-center gap-2 text-xs font-black tracking-widest uppercase text-red-300">
                  <Scale className="w-4 h-4" /> High Court Verdict · 1999
                </div>
                <div className="text-white font-black text-lg mt-0.5">8 YEARS IMPRISONMENT</div>
              </div>
            </div>

            <div className="p-6 space-y-5">
              <div className="bg-zinc-900/90 border border-zinc-800 rounded-xl p-4 space-y-1.5">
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

        {/* Beat 3: Time Skip 2007 & Prison Gates Opening */}
        {beat === 'TIMESKIP_GATES' && (
          <div>
            <div className="relative h-72 bg-black overflow-hidden border-b border-zinc-800 flex items-center justify-center">
              {/* Warm Lagos daylight behind prison gates */}
              <div
                className={`absolute inset-0 transition-opacity duration-1000 bg-gradient-to-b from-amber-300 via-yellow-100 to-zinc-700 ${
                  gatesOpen ? 'opacity-100' : 'opacity-0'
                }`}
              />
              {/* Sliding Iron Prison Gates */}
              <div
                className={`absolute inset-y-0 left-0 w-1/2 bg-zinc-900 border-r-4 border-zinc-700 flex justify-around transition-transform duration-1000 ease-in-out ${
                  gatesOpen ? '-translate-x-full' : 'translate-x-0'
                }`}
              >
                {[0, 1, 2, 3, 4].map((bar) => (
                  <div key={bar} className="w-2 h-full bg-zinc-700" />
                ))}
              </div>
              <div
                className={`absolute inset-y-0 right-0 w-1/2 bg-zinc-900 border-l-4 border-zinc-700 flex justify-around transition-transform duration-1000 ease-in-out ${
                  gatesOpen ? 'translate-x-full' : 'translate-x-0'
                }`}
              >
                {[0, 1, 2, 3, 4].map((bar) => (
                  <div key={bar} className="w-2 h-full bg-zinc-700" />
                ))}
              </div>

              {/* Time Skip Typography Overlay */}
              <div className="relative z-10 text-center px-6 py-4 rounded-xl bg-black/75 border border-white/15 backdrop-blur-sm">
                <div className="text-xs font-bold uppercase tracking-[0.28em] text-amber-400">
                  Freedom At Last
                </div>
                <h2 className="text-2xl sm:text-4xl font-black text-white tracking-tight mt-1">
                  8 Years Later — 2007
                </h2>
                <p className="text-xs sm:text-sm text-zinc-300 mt-1.5">
                  Kirikiri Gates swing open onto the noisy morning air of Lagos.
                </p>
              </div>
            </div>

            <div className="p-6 space-y-4">
              <p className="text-sm sm:text-base text-zinc-300 leading-relaxed">
                Eight long years behind walls are finally over. Petrol sells for ₦70 a litre, yellow Keke Maruwas buzz
                through Oshodi, and an old friend is already idling by the gate waiting for you.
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

        {/* Beat 4: Keke Pickup & Tutorial Drive Handoff */}
        {beat === 'KEKE_PICKUP' && (
          <div>
            <div className="relative h-64 sm:h-72 bg-gradient-to-b from-sky-900/60 via-zinc-900 to-zinc-950 overflow-hidden border-b border-zinc-800 flex items-end p-6">
              <svg
                viewBox="0 0 640 260"
                className="absolute inset-0 w-full h-full object-cover opacity-90"
                preserveAspectRatio="xMidYMid slice"
              >
                <rect width="640" height="260" fill="#1e293b" />
                {/* Lagos morning sun */}
                <circle cx="520" cy="65" r="42" fill="#facc15" opacity="0.85" />
                {/* Asphalt road */}
                <rect y="170" width="640" height="90" fill="#27272a" />
                <line x1="0" y1="215" x2="640" y2="215" stroke="#facc15" strokeWidth="4" strokeDasharray="24 18" />
                {/* Yellow Keke Napep */}
                <g transform="translate(200,115)">
                  <path d="M25,18 L145,10 Q175,15 182,58 L182,92 L12,92 L12,50 Z" fill="#facc15" stroke="#111827" strokeWidth="3" />
                  <rect x="42" y="25" width="44" height="32" rx="4" fill="#0f172a" />
                  <rect x="98" y="25" width="54" height="32" rx="4" fill="#0f172a" />
                  <rect x="12" y="64" width="170" height="10" fill="#111827" />
                  <circle cx="38" cy="96" r="16" fill="#09090b" stroke="#9ca3af" strokeWidth="3" />
                  <circle cx="152" cy="96" r="16" fill="#09090b" stroke="#9ca3af" strokeWidth="3" />
                </g>
              </svg>

              <div className="relative z-10 bg-black/80 border border-yellow-400/50 px-4 py-2.5 rounded-lg">
                <div className="flex items-center gap-2 text-xs font-black tracking-widest uppercase text-yellow-400">
                  <MapPin className="w-4 h-4" /> First Objective · Tutorial Drive
                </div>
                <div className="text-white font-black text-base mt-0.5">
                  Drive to your new place (380m ahead)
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
                    &ldquo;{playerName}! Thank God you finally comot! Enter my Keke quick — I don already mark one
                    single room I arrange for you inside Mushin on your mini-map. Take the keys and{' '}
                    <span className="text-yellow-300 font-bold">drive to your new place</span>, I go meet you there.&rdquo;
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
                Take Keys &amp; Drive to New Place
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
