import React, { useState, useEffect } from 'react';
import { X, Sparkles, HeartHandshake } from 'lucide-react';
import { soundEngine } from '../audio/soundEngine';

export interface ChurchInterior2DProps {
  isOpen: boolean;
  onClose: () => void;
  dayNumber: number;
  karmaScore: number;
  bankBalanceNaira: number;
  lastPrayDay: number;
  onPrayAtAltar: () => { ok: boolean; msg: string };
  onGiveOffering: (amountNaira: number) => { ok: boolean; msg: string };
}

export const ChurchInterior2D: React.FC<ChurchInterior2DProps> = ({
  isOpen,
  onClose,
  dayNumber,
  karmaScore,
  bankBalanceNaira,
  lastPrayDay,
  onPrayAtAltar,
  onGiveOffering,
}) => {
  const [playerPos, setPlayerPos] = useState({ x: 50, y: 84 });
  const [feedback, setFeedback] = useState<string>('');

  const isSunday = dayNumber % 7 === 0;
  const npcCount = isSunday ? 24 : 5; // 15-30 NPCs on Sunday!

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      const step = 6;
      if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') setPlayerPos((p) => ({ ...p, y: Math.max(18, p.y - step) }));
      if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') setPlayerPos((p) => ({ ...p, y: Math.min(88, p.y + step) }));
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') setPlayerPos((p) => ({ ...p, x: Math.max(10, p.x - step) }));
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') setPlayerPos((p) => ({ ...p, x: Math.min(90, p.x + step) }));
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen]);

  if (!isOpen) return null;

  const npcs = Array.from({ length: npcCount }, (_, idx) => {
    const row = Math.floor(idx / 6);
    const col = idx % 6;
    const x = col < 3 ? 16 + col * 10 : 62 + (col - 3) * 10;
    const y = 34 + row * 11;
    const colors = ['bg-amber-300', 'bg-sky-300', 'bg-emerald-300', 'bg-rose-300', 'bg-purple-300'];
    return { id: idx, x, y, color: colors[idx % colors.length] };
  });

  const nearAltar = playerPos.y <= 32;

  return (
    <div
      className="fixed inset-0 z-[145] bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-3"
      onPointerDown={(e) => e.stopPropagation()}
    >
      <div className="w-full max-w-lg rounded-2xl bg-slate-900 border border-amber-400/40 shadow-2xl overflow-hidden text-white flex flex-col">
        <div className="px-4 py-3 bg-gradient-to-r from-amber-800/45 to-slate-900 border-b border-white/10 flex items-center justify-between">
          <div>
            <div className="text-sm font-black tracking-wide">
              ⛪ CMS CATHEDRAL CHURCH · {isSunday ? `SUNDAY SERVICE (${npcCount} NPCs)` : `WEEKDAY (${npcCount} NPCs)`}
            </div>
            <div className="text-[10px] text-amber-200/80 font-mono">
              Walk with WASD / Arrows or tap floor · Karma: {karmaScore >= 0 ? `+${karmaScore}` : karmaScore}
            </div>
          </div>
          <button type="button" onClick={onClose} className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Walkable 2D Church Sanctuary */}
        <div
          onClick={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            const px = Math.max(10, Math.min(90, ((e.clientX - rect.left) / rect.width) * 100));
            const py = Math.max(18, Math.min(88, ((e.clientY - rect.top) / rect.height) * 100));
            setPlayerPos({ x: px, y: py });
          }}
          className="relative h-72 bg-gradient-to-b from-amber-950/70 via-stone-900 to-stone-950 border-b border-white/10 overflow-hidden cursor-crosshair select-none"
        >
          {/* Red Carpet Aisle */}
          <div className="absolute left-1/2 -translate-x-1/2 top-14 bottom-2 w-10 bg-rose-800/65 border-x border-amber-400/30" />

          {/* Altar */}
          <div className="absolute top-3 left-1/2 -translate-x-1/2 w-44 h-11 rounded-xl bg-amber-100/15 border border-amber-300/60 flex items-center justify-center text-[11px] font-black text-amber-200">
            ✝️ HIGH ALTAR &amp; PULPIT
          </div>

          {/* Wooden Pews */}
          {[36, 47, 58, 69].map((py) => (
            <React.Fragment key={py}>
              <div className="absolute left-6 w-[34%] h-3 rounded bg-amber-900/80 border border-amber-700/60" style={{ top: `${py}%` }} />
              <div className="absolute right-6 w-[34%] h-3 rounded bg-amber-900/80 border border-amber-700/60" style={{ top: `${py}%` }} />
            </React.Fragment>
          ))}

          {/* Congregant NPCs (24 on Sunday, 5 on Weekdays) */}
          {npcs.map((n) => (
            <div
              key={n.id}
              className={`absolute w-3.5 h-3.5 rounded-full ${n.color} border border-slate-950 shadow`}
              style={{ left: `${n.x}%`, top: `${n.y}%`, transform: 'translate(-50%, -50%)' }}
              title="Church Congregant"
            />
          ))}

          {/* Player Avatar */}
          <div
            className="absolute w-5 h-5 rounded-full bg-amber-400 border-2 border-white shadow-[0_0_12px_#fbbf24] flex items-center justify-center text-[9px] font-black text-slate-950 transition-all duration-150"
            style={{ left: `${playerPos.x}%`, top: `${playerPos.y}%`, transform: 'translate(-50%, -50%)' }}
          >
            YOU
          </div>
        </div>

        <div className="p-4 space-y-2.5">
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              disabled={lastPrayDay === dayNumber}
              onClick={() => {
                if (!nearAltar) {
                  setPlayerPos({ x: 50, y: 24 });
                }
                const res = onPrayAtAltar();
                setFeedback(res.msg);
                if (res.ok) soundEngine.playUpgradeChime();
              }}
              className="py-2.5 px-3 rounded-xl bg-amber-400 hover:bg-amber-300 disabled:bg-slate-700 text-slate-950 font-black text-xs cursor-pointer flex items-center justify-center gap-1.5"
            >
              <Sparkles className="w-4 h-4" />
              <span>{lastPrayDay === dayNumber ? 'Prayed Today ✓' : 'Pray at Altar (+3 Karma)'}</span>
            </button>
            <button
              type="button"
              disabled={bankBalanceNaira < 25_000}
              onClick={() => {
                const res = onGiveOffering(25_000);
                setFeedback(res.msg);
                if (res.ok) soundEngine.playCoin();
              }}
              className="py-2.5 px-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:bg-slate-700 text-slate-950 font-black text-xs cursor-pointer flex items-center justify-center gap-1.5"
            >
              <HeartHandshake className="w-4 h-4" />
              <span>Offering ₦25k (+4 Karma)</span>
            </button>
          </div>
          {feedback && <div className="text-xs font-bold text-amber-200 text-center">{feedback}</div>}
        </div>
      </div>
    </div>
  );
};
