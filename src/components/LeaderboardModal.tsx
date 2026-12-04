import React, { useMemo } from 'react';
import { Trophy, X, Crown, MapPin, Bus } from 'lucide-react';
import { RIVAL_BUS_DRIVERS } from '../game/config';

export interface LeaderboardModalProps {
  isOpen: boolean;
  onClose: () => void;
  playerName: string;
  playerNetWorthNaira: number;
  playerVehicleName: string;
  playerStreetCred: number;
}

interface LeaderboardEntry {
  id: string;
  name: string;
  nickname: string;
  avatar: string;
  vehicleName: string;
  routePark: string;
  slogan: string;
  netWorthNaira: number;
  isPlayer: boolean;
}

export const LeaderboardModal: React.FC<LeaderboardModalProps> = ({
  isOpen,
  onClose,
  playerName,
  playerNetWorthNaira,
  playerVehicleName,
  playerStreetCred,
}) => {
  const rankedEntries = useMemo(() => {
    const aiEntries: LeaderboardEntry[] = RIVAL_BUS_DRIVERS.map((d) => ({
      id: d.id,
      name: d.name,
      nickname: d.nickname,
      avatar: d.avatar,
      vehicleName: d.vehicleName,
      routePark: d.routePark,
      slogan: d.slogan,
      netWorthNaira: d.netWorthNaira,
      isPlayer: false,
    }));

    const cleanPlayerWorth = Math.max(0, Math.round(playerNetWorthNaira || 0));
    const playerEntry: LeaderboardEntry = {
      id: 'player-self',
      name: playerName?.trim() || 'Captain',
      nickname: `${playerStreetCred} Street Cred`,
      avatar: '🛺',
      vehicleName: playerVehicleName || 'Keke Maruwa',
      routePark: 'Mushin / Oshodi Corridor',
      slogan: 'NO SURRENDER',
      netWorthNaira: cleanPlayerWorth,
      isPlayer: true,
    };

    return [...aiEntries, playerEntry].sort((a, b) => {
      if (b.netWorthNaira !== a.netWorthNaira) {
        return b.netWorthNaira - a.netWorthNaira;
      }
      return a.isPlayer ? -1 : 1;
    });
  }, [playerName, playerNetWorthNaira, playerVehicleName, playerStreetCred]);

  if (!isOpen) return null;

  const playerRankIndex = rankedEntries.findIndex((e) => e.isPlayer);
  const playerRank = playerRankIndex >= 0 ? playerRankIndex + 1 : rankedEntries.length;
  const topDriver = rankedEntries[0];
  const gapToFirst = Math.max(0, topDriver.netWorthNaira - Math.max(0, Math.round(playerNetWorthNaira || 0)));

  return (
    <div
      className="fixed inset-0 z-[130] bg-stone-950/95 flex items-center justify-center p-3 sm:p-5"
      onPointerDown={(e) => e.stopPropagation()}
    >
      <div className="w-full max-w-2xl max-h-[90dvh] bg-stone-900 border-2 border-amber-400/70 rounded-3xl shadow-2xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-4 sm:px-6 py-4 border-b border-stone-800 bg-stone-950 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-11 h-11 rounded-2xl bg-amber-400 text-stone-950 flex items-center justify-center shrink-0 shadow-md">
              <Trophy className="w-6 h-6" />
            </div>
            <div className="min-w-0">
              <h2 className="font-black text-base sm:text-xl text-amber-400 font-['Bungee'] leading-tight truncate">
                LAGOS DRIVERS LEADERBOARD
              </h2>
              <p className="text-[11px] font-mono text-stone-400 truncate">
                10 Named AI Rival Drivers vs Your Live Net Worth (Top Baron: ₦50,000,000)
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-300 hover:text-white cursor-pointer shrink-0"
            aria-label="Close Leaderboard"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Summary Strip: Top Driver & Player Standing */}
        <div className="px-4 sm:px-6 py-3 bg-stone-950/70 border-b border-stone-800 grid grid-cols-1 sm:grid-cols-2 gap-2.5 shrink-0">
          <div className="p-3 rounded-2xl bg-amber-400/10 border border-amber-400/40 flex items-center justify-between gap-2">
            <div className="min-w-0">
              <div className="text-[10px] font-mono font-bold text-amber-300 uppercase flex items-center gap-1">
                <Crown className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                <span>#1 Richest Driver</span>
              </div>
              <div className="text-xs sm:text-sm font-black text-white truncate mt-0.5">
                {topDriver.avatar} {topDriver.name}
              </div>
            </div>
            <div className="text-right shrink-0">
              <div className="text-sm sm:text-base font-black font-mono text-amber-400 tabular-nums">
                ₦{topDriver.netWorthNaira.toLocaleString()}
              </div>
              <div className="text-[10px] font-mono text-stone-400">{topDriver.nickname}</div>
            </div>
          </div>

          <div className="p-3 rounded-2xl bg-emerald-500/10 border border-emerald-400/40 flex items-center justify-between gap-2">
            <div className="min-w-0">
              <div className="text-[10px] font-mono font-bold text-emerald-300 uppercase">
                Your Syndicate Rank
              </div>
              <div className="text-xs sm:text-sm font-black text-white truncate mt-0.5">
                #{playerRank} of {rankedEntries.length} · {playerName || 'Captain'}
              </div>
            </div>
            <div className="text-right shrink-0">
              <div className="text-sm sm:text-base font-black font-mono text-emerald-400 tabular-nums">
                ₦{Math.max(0, Math.round(playerNetWorthNaira || 0)).toLocaleString()}
              </div>
              <div className="text-[10px] font-mono text-stone-400 tabular-nums">
                {gapToFirst === 0 ? 'Top Seat Claimed!' : `₦${gapToFirst.toLocaleString()} to #1`}
              </div>
            </div>
          </div>
        </div>

        {/* Ranked Driver Rows */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-2">
          {rankedEntries.map((entry, idx) => {
            const rank = idx + 1;
            const rankBadgeClass =
              rank === 1
                ? 'bg-amber-400 text-stone-950 border-amber-200'
                : rank === 2
                ? 'bg-stone-300 text-stone-950 border-white'
                : rank === 3
                ? 'bg-amber-700 text-amber-100 border-amber-500'
                : 'bg-stone-800 text-stone-300 border-stone-700';

            return (
              <div
                key={entry.id}
                className={`p-3 rounded-2xl border flex items-center justify-between gap-3 transition-colors ${
                  entry.isPlayer
                    ? 'bg-emerald-950/60 border-emerald-400 shadow-lg'
                    : rank === 1
                    ? 'bg-amber-950/25 border-amber-500/50'
                    : 'bg-stone-950/90 border-stone-800'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`w-8 h-8 rounded-xl border font-mono font-black text-xs flex items-center justify-center shrink-0 tabular-nums ${rankBadgeClass}`}
                  >
                    #{rank}
                  </div>

                  <div className="w-10 h-10 rounded-xl bg-stone-900 border border-stone-700 flex items-center justify-center text-xl shrink-0">
                    {entry.avatar}
                  </div>

                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="font-bold text-xs sm:text-sm text-white truncate">
                        {entry.name}
                      </span>
                      <span
                        className={`text-[10px] font-mono font-bold px-1.5 py-0.5 rounded ${
                          entry.isPlayer
                            ? 'bg-emerald-400 text-stone-950'
                            : 'bg-stone-800 text-amber-300'
                        }`}
                      >
                        {entry.isPlayer ? 'YOU' : entry.nickname}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 text-[10px] font-mono text-stone-400 mt-0.5 flex-wrap">
                      <span className="inline-flex items-center gap-1 truncate">
                        <Bus className="w-3 h-3 text-amber-400 shrink-0" />
                        <span>{entry.vehicleName}</span>
                      </span>
                      <span className="inline-flex items-center gap-1 truncate">
                        <MapPin className="w-3 h-3 text-sky-400 shrink-0" />
                        <span>{entry.routePark}</span>
                      </span>
                    </div>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <div
                    className={`font-mono font-black text-xs sm:text-sm tabular-nums ${
                      entry.isPlayer
                        ? 'text-emerald-400'
                        : rank === 1
                        ? 'text-amber-400'
                        : 'text-stone-100'
                    }`}
                  >
                    ₦{entry.netWorthNaira.toLocaleString()}
                  </div>
                  <div className="text-[9px] font-mono text-stone-500 uppercase tracking-wider mt-0.5">
                    &ldquo;{entry.slogan}&rdquo;
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer */}
        <div className="px-4 sm:px-6 py-3 border-t border-stone-800 bg-stone-950 flex items-center justify-between gap-3 shrink-0">
          <p className="text-[11px] font-mono text-stone-400">
            Net Worth includes Pocket Cash + Bank + Kolo Pot + Ajo Savings.
          </p>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-stone-950 font-black font-mono text-xs cursor-pointer shrink-0"
          >
            CLOSE
          </button>
        </div>
      </div>
    </div>
  );
};
