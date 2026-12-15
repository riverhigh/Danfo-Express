import React, { useMemo, useEffect, useState } from 'react';
import { Trophy, X, Crown, MapPin, Briefcase, Wallet, Landmark, Car, Home } from 'lucide-react';
import { NAIJA_RICH_LIST_BILLIONAIRES } from '../game/config';

export interface NetWorthBreakdown {
  cashNaira: number;
  bankAndSavingsNaira: number;
  vehiclesValueNaira: number;
  homeUpgradesValueNaira: number;
  businessesValueNaira?: number;
}

export interface LeaderboardModalProps {
  isOpen: boolean;
  onClose: () => void;
  playerName: string;
  playerNetWorthNaira: number;
  playerVehicleName: string;
  playerStreetCred: number;
  netWorthBreakdown?: NetWorthBreakdown;
}

type ForbeesCategory = 'ALL' | 'WORLD' | 'AFRICA';

interface RichListEntry {
  id: string;
  name: string;
  title: string;
  avatar: string;
  sector: string;
  hqLocation: string;
  netWorthNaira: number;
  isPlayer: boolean;
  region: 'WORLD' | 'AFRICA';
}

const FORBEES_EXTRA_LEGENDS: Omit<RichListEntry, 'isPlayer'>[] = [
  { id: 'forbii-blon-tusk', name: 'Blon Tusk', title: '#1 World · $1 Trillion', avatar: '🚀', sector: 'Kesla Motors • SpaceX-NG • AI Robotics', hqLocation: 'Global / Starbase', netWorthNaira: 1_600_000_000_000_000, region: 'WORLD' },
  { id: 'forbii-davida', name: 'Davida', title: '#60bg #o8o', avatar: '🎤', sector: 'Afrobeats Mogul • 30BG Empire', hqLocation: 'Lekki Phase 1, Lagos', netWorthNaira: 145_000_000_000, region: 'AFRICA' },
  { id: 'forbii-stuna-boy', name: 'Stuna Boy', title: '#giant4africa', avatar: '🦍', sector: 'Spaceship Records • Global Tours', hqLocation: 'Ikoyi / Port Harcourt', netWorthNaira: 138_000_000_000, region: 'AFRICA' },
  { id: 'forbii-kidwiz', name: 'Kidwiz', title: '#kidwizfc', avatar: '🦅', sector: 'Starboy Entertainment • Fashion & Music', hqLocation: 'Surulere / London', netWorthNaira: 132_000_000_000, region: 'AFRICA' },
  { id: 'forbii-don-bazzy', name: 'Don Bazzy', title: 'Davins Record Label CEO', avatar: '🎹', sector: 'Owner of Davins Record Label & Publishing', hqLocation: 'Victoria Island, Lagos', netWorthNaira: 120_000_000_000, region: 'AFRICA' },
  { id: 'forbii-remachuwku', name: 'Remachuwku', title: 'Rave Lord', avatar: '🦇', sector: 'Davins Global • Stadium Headliner', hqLocation: 'Benin / Lagos', netWorthNaira: 78_000_000_000, region: 'AFRICA' },
  { id: 'forbii-tima-savag', name: 'Tima Savag', title: 'Queen of Afrobeats', avatar: '👑', sector: 'Music, Film & Luxury Endorsements', hqLocation: 'Ikoyi, Lagos', netWorthNaira: 72_000_000_000, region: 'AFRICA' },
  { id: 'forbii-ayla-sta', name: 'Ayla Sta', title: 'Celestial Star', avatar: '✨', sector: 'Davins Record Label • Global Pop', hqLocation: 'Lagos / Paris', netWorthNaira: 54_000_000_000, region: 'AFRICA' },
  { id: 'forbii-oramide', name: 'Oramide', title: 'YBNL Boss', avatar: '🔥', sector: 'YBNL Nation • Talent Empire', hqLocation: 'Bariga / Lekki, Lagos', netWorthNaira: 68_000_000_000, region: 'AFRICA' },
  { id: 'forbii-omahray', name: 'Omahray', title: 'Afro-Fusion Icon', avatar: '🎧', sector: 'KeyQaad / Global Streaming', hqLocation: 'Port Harcourt / Lagos', netWorthNaira: 46_000_000_000, region: 'AFRICA' },
  { id: 'forbii-white-bonez', name: 'White Bonez', title: 'Street Anthem King', avatar: '💎', sector: 'Independent Label & Merch', hqLocation: 'Mainland, Lagos', netWorthNaira: 38_000_000_000, region: 'AFRICA' },
  { id: 'forbees-bangote-africa', name: 'Balinko Bangote', title: '#1 Africa Tycoon · ₦100B', avatar: '🏭', sector: 'Cement, Sugar & Lagos Refinery', hqLocation: 'Ikoyi, Lagos', netWorthNaira: 100_000_000_000, region: 'AFRICA' },
  { id: 'forbees-bangote-world', name: 'Balinko Bangote', title: 'Global Industrialist · $50M', avatar: '🛢️', sector: 'Bangote Global Commodities', hqLocation: 'Lagos / London', netWorthNaira: 80_000_000_000, region: 'WORLD' },
  ...Array.from({ length: 50 }, (_, idx) => ({
    id: 'forbees-world-' + (idx + 1),
    name: [
      'Jeff Bezoz', 'Bernard Arnaut', 'Mark Zukaberg', 'Larry Elison', 'Warren Bufet', 'Bill Gatez', 'Sergey Brinn', 'Larry Paje',
      'Steve Balmer', 'Jensen Huan', 'Michael Del', 'Mukesh Ambani', 'Gautam Adani', 'Carlos Slimm', 'Amancio Orteg', 'Francoise Betten',
      'Jim Walton', 'Rob Walton', 'Alice Walton', 'Julia Koch', 'Zhong Shanshan', 'Ma Huateng', 'Zhang Yiming', 'Colin Huang',
      'Jack Ma', 'Ken Griffin', 'Ray Dalio', 'Carl Icahn', 'Masayoshi Son', 'Tadashi Yanai', 'Dieter Schwarz', 'Klaus Kuhne',
      'Giovanni Ferrero', 'Alain Wertheimer', 'Gerard Wertheimer', 'Len Blavatnik', 'Phil Knight', 'MacKenzie Scot', 'Miriam Adelson', 'Abigail Johnson',
      'Rupert Murdok', 'Sam Altman', 'Satya Nadela', 'Sundar Piche', 'Tim Cookz', 'Reed Hasting', 'Brian Chesky', 'Daniel Ek',
      'Vitalik Buterin', 'CZ Binancez',
    ][idx],
    title: 'Global Business Mogul #' + (idx + 2),
    avatar: idx % 3 === 0 ? '💼' : idx % 3 === 1 ? '🏦' : '🌐',
    sector: idx % 2 === 0 ? 'Global Tech & Cloud' : 'Finance, Retail & Energy',
    hqLocation: idx % 2 === 0 ? 'Silicon Valley / NY' : 'London / Zurich / Tokyo',
    netWorthNaira: Math.max(120_000_000_000, (520 - idx * 8) * 1_600_000_000),
    region: 'WORLD' as const,
  })),
];

function formatCompactUsd(nairaAmount: number): string {
  const usd = Math.max(0, Math.round((nairaAmount || 0) / 1600));
  if (usd >= 1_000_000_000_000) return `$${(usd / 1_000_000_000_000).toFixed(2).replace(/\.?0+$/, '')}T`;
  if (usd >= 1_000_000_000) return `$${(usd / 1_000_000_000).toFixed(2).replace(/\.?0+$/, '')}B`;
  if (usd >= 1_000_000) return `$${(usd / 1_000_000).toFixed(1).replace(/\.?0+$/, '')}M`;
  if (usd >= 1_000) return `$${Math.round(usd / 1_000)}k`;
  return `$${usd.toLocaleString()}`;
}

function formatCompactNaira(amount: number): string {
  const safe = Math.max(0, Math.round(amount || 0));
  if (safe >= 1_000_000_000_000_000) {
    return `₦${(safe / 1_000_000_000_000_000).toFixed(2).replace(/\.?0+$/, '')}Q ($1T)`;
  }
  if (safe >= 1_000_000_000_000) {
    return `₦${(safe / 1_000_000_000_000).toFixed(2).replace(/\.?0+$/, '')}T`;
  }
  if (safe >= 1_000_000_000) {
    const b = safe / 1_000_000_000;
    return `₦${Number.isInteger(b) ? b : b.toFixed(2).replace(/\.?0+$/, '')}B`;
  }
  if (safe >= 1_000_000) {
    const m = safe / 1_000_000;
    return `₦${Number.isInteger(m) ? m : m.toFixed(1).replace(/\.?0+$/, '')}M`;
  }
  return `₦${safe.toLocaleString()}`;
}

export const LeaderboardModal: React.FC<LeaderboardModalProps> = ({
  isOpen,
  onClose,
  playerName,
  playerNetWorthNaira,
  playerVehicleName,
  playerStreetCred,
  netWorthBreakdown,
}) => {
  const [category, setCategory] = useState<ForbeesCategory>('ALL');
  const cleanPlayerWorth = Math.max(0, Math.round(playerNetWorthNaira || 0));

  const rankedEntries = useMemo(() => {
    const billionaireEntries: RichListEntry[] = NAIJA_RICH_LIST_BILLIONAIRES.map((b) => ({
      id: b.id,
      name: b.name,
      title: b.title,
      avatar: b.avatar,
      sector: b.sector,
      hqLocation: b.hqLocation,
      netWorthNaira: b.netWorthNaira,
      isPlayer: false,
      region: 'AFRICA' as const,
    }));
    const forbiiExtras: RichListEntry[] = FORBEES_EXTRA_LEGENDS.map((x) => ({
      ...x,
      isPlayer: false,
    }));

    const playerEntry: RichListEntry = {
      id: 'player-self',
      name: playerName?.trim() || 'Captain',
      title: `${playerStreetCred} Street Cred`,
      avatar: '👑',
      sector: `${playerVehicleName || 'Keke Maruwa'} · Transport & Export Empire`,
      hqLocation: 'Lagos Mainland & Island',
      netWorthNaira: cleanPlayerWorth,
      isPlayer: true,
      region: 'AFRICA',
    };

    return [...billionaireEntries, ...forbiiExtras, playerEntry]
      .filter((e) => category === 'ALL' || e.isPlayer || e.region === category)
      .sort((a, b) => {
        if (b.netWorthNaira !== a.netWorthNaira) {
          return b.netWorthNaira - a.netWorthNaira;
        }
        return a.isPlayer ? -1 : 1;
      });
  }, [playerName, cleanPlayerWorth, playerVehicleName, playerStreetCred, category]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const playerRankIndex = rankedEntries.findIndex((e) => e.isPlayer);
  const playerRank = playerRankIndex >= 0 ? playerRankIndex + 1 : rankedEntries.length;
  const topMogul = rankedEntries[0];
  const gapToFirst = Math.max(0, topMogul.netWorthNaira - cleanPlayerWorth);

  return (
    <div
      className="fixed inset-0 z-[250] bg-stone-950/95 flex items-center justify-center p-3 sm:p-5 pointer-events-auto"
      onPointerDown={(e) => e.stopPropagation()}
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl max-h-[92dvh] bg-stone-900 border-2 border-amber-400/70 rounded-3xl shadow-2xl flex flex-col overflow-hidden"
      >
        {/* Header */}
        <div className="px-4 sm:px-6 py-4 border-b border-stone-800 bg-stone-950 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-11 h-11 rounded-2xl bg-amber-400 text-stone-950 flex items-center justify-center shrink-0 shadow-md">
              <Trophy className="w-6 h-6" />
            </div>
            <div className="min-w-0">
              <h2 className="font-black text-base sm:text-xl text-amber-400 font-['Bungee'] leading-tight truncate">
                FORBEES RICHEST LIST
              </h2>
              <p className="text-[11px] font-mono text-stone-400 truncate">
                World (#1 Blon Tusk $1T) &amp; Africa Moguls &amp; Icons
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

        {/* Forbees Category Filter: All | World Richest | Africa Richest */}
        <div className="px-4 sm:px-6 py-2 bg-stone-950/90 border-b border-stone-800 flex items-center gap-2 shrink-0">
          {([
            { id: 'ALL', label: '🌍 All' },
            { id: 'WORLD', label: '🌐 World Richest' },
            { id: 'AFRICA', label: '🦁 Africa Richest' },
          ] as const).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setCategory(tab.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-black transition cursor-pointer ${
                category === tab.id
                  ? 'bg-amber-400 text-stone-950 shadow'
                  : 'bg-stone-800 text-stone-300 hover:bg-stone-700'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Summary Strip: #1 Mogul & Player Standing */}
        <div className="px-4 sm:px-6 py-3 bg-stone-950/70 border-b border-stone-800 grid grid-cols-1 sm:grid-cols-2 gap-2.5 shrink-0">
          <div className="p-3 rounded-2xl bg-amber-400/10 border border-amber-400/40 flex items-center justify-between gap-2">
            <div className="min-w-0">
              <div className="text-[10px] font-mono font-bold text-amber-300 uppercase flex items-center gap-1">
                <Crown className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                <span>#1 on Forbees List</span>
              </div>
              <div className="text-xs sm:text-sm font-black text-white truncate mt-0.5">
                {topMogul.avatar} {topMogul.name}
              </div>
              <div className="text-[10px] font-mono text-amber-200/80 truncate">{topMogul.sector}</div>
            </div>
            <div className="text-right shrink-0">
              <div className="text-sm sm:text-base font-black font-mono text-amber-400 tabular-nums">
                {formatCompactNaira(topMogul.netWorthNaira)}
              </div>
              <div className="text-[10px] font-mono text-stone-400 tabular-nums">
                ₦{topMogul.netWorthNaira.toLocaleString()}
              </div>
            </div>
          </div>

          <div className="p-3 rounded-2xl bg-emerald-500/10 border border-emerald-400/40 flex items-center justify-between gap-2">
            <div className="min-w-0">
              <div className="text-[10px] font-mono font-bold text-emerald-300 uppercase">
                Your Live Rich List Rank
              </div>
              <div className="text-xs sm:text-sm font-black text-white truncate mt-0.5">
                #{playerRank} of {rankedEntries.length} · {playerName || 'Captain'}
              </div>
              <div className="text-[10px] font-mono text-emerald-200/80 truncate">
                {gapToFirst === 0 ? 'Top Spot Claimed!' : `${formatCompactNaira(gapToFirst)} behind #1`}
              </div>
            </div>
            <div className="text-right shrink-0">
              <div className="text-sm sm:text-base font-black font-mono text-emerald-400 tabular-nums">
                {formatCompactNaira(cleanPlayerWorth)}
              </div>
              <div className="text-[10px] font-mono text-stone-400 tabular-nums">
                ₦{cleanPlayerWorth.toLocaleString()}
              </div>
            </div>
          </div>
        </div>

        {/* Player Net Worth Asset Breakdown */}
        {netWorthBreakdown && (
          <div className="px-4 sm:px-6 py-2.5 bg-stone-900 border-b border-stone-800 grid grid-cols-2 sm:grid-cols-4 gap-2 shrink-0">
            <div className="px-2.5 py-1.5 rounded-xl bg-stone-950 border border-stone-800">
              <div className="text-[9px] font-mono text-stone-400 flex items-center gap-1">
                <Wallet className="w-3 h-3 text-emerald-400" /> Pocket Cash
              </div>
              <div className="text-xs font-black font-mono text-white tabular-nums">
                ₦{netWorthBreakdown.cashNaira.toLocaleString()}
              </div>
            </div>
            <div className="px-2.5 py-1.5 rounded-xl bg-stone-950 border border-stone-800">
              <div className="text-[9px] font-mono text-stone-400 flex items-center gap-1">
                <Landmark className="w-3 h-3 text-sky-400" /> Bank &amp; Kolo
              </div>
              <div className="text-xs font-black font-mono text-white tabular-nums">
                ₦{netWorthBreakdown.bankAndSavingsNaira.toLocaleString()}
              </div>
            </div>
            <div className="px-2.5 py-1.5 rounded-xl bg-stone-950 border border-stone-800">
              <div className="text-[9px] font-mono text-stone-400 flex items-center gap-1">
                <Car className="w-3 h-3 text-amber-400" /> Vehicles Fleet
              </div>
              <div className="text-xs font-black font-mono text-white tabular-nums">
                ₦{netWorthBreakdown.vehiclesValueNaira.toLocaleString()}
              </div>
            </div>
            <div className="px-2.5 py-1.5 rounded-xl bg-stone-950 border border-stone-800">
              <div className="text-[9px] font-mono text-stone-400 flex items-center gap-1">
                <Home className="w-3 h-3 text-purple-400" /> Home &amp; Ventures
              </div>
              <div className="text-xs font-black font-mono text-white tabular-nums">
                ₦{(netWorthBreakdown.homeUpgradesValueNaira + (netWorthBreakdown.businessesValueNaira || 0)).toLocaleString()}
              </div>
            </div>
          </div>
        )}

        {/* Ranked Billionaire Rows */}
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
                    ? 'bg-amber-950/30 border-amber-500/60'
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
                        {entry.isPlayer ? 'YOU' : entry.title}
                      </span>
                    </div>

                    <div className="flex items-center gap-2.5 text-[10px] font-mono text-stone-400 mt-0.5 flex-wrap">
                      <span className="inline-flex items-center gap-1 truncate">
                        <Briefcase className="w-3 h-3 text-amber-400 shrink-0" />
                        <span>{entry.sector}</span>
                      </span>
                      <span className="inline-flex items-center gap-1 truncate">
                        <MapPin className="w-3 h-3 text-sky-400 shrink-0" />
                        <span>{entry.hqLocation}</span>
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
                    {(category === 'WORLD' || (category === 'ALL' && entry.region === 'WORLD'))
                      ? `$${Math.round((entry.netWorthNaira || 0) / 1600).toLocaleString()}`
                      : `₦${entry.netWorthNaira.toLocaleString()}`}
                  </div>
                  <div className="text-[10px] font-mono font-bold text-stone-400 mt-0.5 tabular-nums">
                    ({(category === 'WORLD' || (category === 'ALL' && entry.region === 'WORLD'))
                      ? formatCompactUsd(entry.netWorthNaira)
                      : formatCompactNaira(entry.netWorthNaira)})
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer */}
        <div className="px-4 sm:px-6 py-3 border-t border-stone-800 bg-stone-950 flex items-center justify-between gap-3 shrink-0">
          <p className="text-[11px] font-mono text-stone-400">
            Net Worth = Cash + Bank + Kolo/Ajo + Vehicles + Home Upgrades + Businesses.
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
