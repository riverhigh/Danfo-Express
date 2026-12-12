import React, { useEffect, useState } from 'react';
import { Plug, Zap, X, CheckCircle2 } from 'lucide-react';
import { soundEngine } from '../audio/soundEngine';

interface PhonePlugMiniGameProps {
  isOpen: boolean;
  onClose: () => void;
  onPlugSuccess: () => void;
  currentBatteryPercent?: number;
}

export const PhonePlugMiniGame: React.FC<PhonePlugMiniGameProps> = ({
  isOpen,
  onClose,
  onPlugSuccess,
  currentBatteryPercent = 0,
}) => {
  const [sliderValue, setSliderValue] = useState<number>(12);
  const [markerPos, setMarkerPos] = useState<number>(25);
  const [markerDir, setMarkerDir] = useState<1 | -1>(1);
  const [pluggedIn, setPluggedIn] = useState<boolean>(false);
  const [missNote, setMissNote] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setSliderValue(12);
    setMarkerPos(25);
    setMarkerDir(1);
    setPluggedIn(false);
    setMissNote(null);
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen || pluggedIn) return;
    const iv = window.setInterval(() => {
      setMarkerPos((prev) => {
        const next = prev + markerDir * 3.5;
        if (next >= 92) {
          setMarkerDir(-1);
          return 92;
        }
        if (next <= 8) {
          setMarkerDir(1);
          return 8;
        }
        return next;
      });
    }, 35);
    return () => window.clearInterval(iv);
  }, [isOpen, pluggedIn, markerDir]);

  if (!isOpen) return null;

  const completePlug = () => {
    if (pluggedIn) return;
    setPluggedIn(true);
    setMissNote(null);
    soundEngine.playUpgradeChime();
    window.setTimeout(() => {
      onPlugSuccess();
      onClose();
    }, 420);
  };

  const inGreenZone = markerPos >= 26 && markerPos <= 74;

  return (
    <div
      onPointerDown={(e) => e.stopPropagation()}
      className="fixed inset-0 z-[140] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 pointer-events-auto"
    >
      <div className="w-full max-w-sm rounded-3xl bg-stone-950 border-2 border-emerald-400/50 shadow-2xl overflow-hidden text-white">
        <div className="px-4 py-3 bg-gradient-to-r from-emerald-950 via-stone-900 to-stone-900 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Plug className="w-4 h-4 text-emerald-400" />
            <div>
              <div className="text-xs font-black">Plug In Phone Charger</div>
              <div className="text-[10px] font-mono text-stone-400">
                Battery: {Math.round(currentBatteryPercent)}% → 100%
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg bg-stone-800 hover:bg-stone-700 text-stone-300 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 space-y-4">
          {/* Wall Socket + Plug Visual */}
          <div className="rounded-2xl bg-stone-900 border border-stone-800 p-4 flex flex-col items-center gap-3">
            <div className="w-20 h-20 rounded-2xl bg-stone-800 border-2 border-stone-600 flex flex-col items-center justify-center relative shadow-inner">
              <div
                className={`absolute top-2 right-2 w-2 h-2 rounded-full ${
                  pluggedIn ? 'bg-emerald-400 shadow-[0_0_8px_#34d399]' : 'bg-amber-400'
                }`}
              />
              {/* Lagos 3-pin socket holes */}
              <div className="w-2.5 h-3.5 rounded-sm bg-black border border-stone-700 mb-2" />
              <div className="flex gap-5">
                <div className="w-3.5 h-2.5 rounded-sm bg-black border border-stone-700" />
                <div className="w-3.5 h-2.5 rounded-sm bg-black border border-stone-700" />
              </div>
            </div>

            {pluggedIn ? (
              <div className="flex items-center gap-1.5 text-emerald-300 font-black text-xs animate-pulse">
                <CheckCircle2 className="w-4 h-4" />
                <span>Plugged In! Fast Charging to 100%...</span>
              </div>
            ) : (
              <div className="text-[11px] text-stone-300 text-center">
                Slide the charger all the way right OR tap <strong className="text-emerald-300">Plug In Now</strong> inside the green socket zone.
              </div>
            )}
          </div>

          {/* Easy Slider Method */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-[10px] font-mono text-stone-400">
              <span>Slide Charger Into Socket</span>
              <span className="text-emerald-300 font-bold">{sliderValue}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              value={pluggedIn ? 100 : sliderValue}
              onChange={(e) => {
                const val = Number(e.target.value);
                setSliderValue(val);
                if (val >= 90) {
                  completePlug();
                }
              }}
              className="w-full accent-emerald-400 cursor-pointer h-3"
            />
          </div>

          {/* Easy Tap Timing Method */}
          <div className="space-y-2 pt-1 border-t border-white/10">
            <div className="relative h-6 rounded-xl bg-stone-900 border border-stone-700 overflow-hidden">
              <div
                className="absolute inset-y-0 bg-emerald-500/35 border-x-2 border-emerald-400"
                style={{ left: '26%', width: '48%' }}
              />
              <div
                className="absolute top-0.5 bottom-0.5 w-3 rounded bg-amber-300 shadow-[0_0_8px_#fcd34d]"
                style={{ left: `calc(${markerPos}% - 6px)` }}
              />
            </div>

            {missNote && (
              <div className="text-[10.5px] font-bold text-amber-300 text-center">
                {missNote}
              </div>
            )}

            <button
              type="button"
              disabled={pluggedIn}
              onClick={() => {
                if (inGreenZone) {
                  completePlug();
                } else {
                  setMissNote('Slightly off the socket pins — tap inside the green bar or drag the slider right!');
                }
              }}
              className="w-full py-2.5 rounded-xl bg-emerald-400 hover:bg-emerald-300 disabled:bg-emerald-600 text-stone-950 font-black text-xs flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Zap className="w-4 h-4" />
              <span>{pluggedIn ? 'Connected!' : 'Plug In Now'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
