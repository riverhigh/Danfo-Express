import React, { useState } from 'react';
import { Flag, Trophy, Coins, Route, MessageSquare, Send, ChevronDown, ChevronUp, Users, Wifi, WifiOff } from 'lucide-react';
import { useMultiplayerStore } from '../game/multiplayer/socketClient';
import type { MultiplayerCompetitionMode } from '../types/multiplayer';

export const MultiplayerLiveHud: React.FC = () => {
  const connected = useMultiplayerStore((s) => s.connected);
  const activeServerId = useMultiplayerStore((s) => s.activeServerId);
  const localPlayerId = useMultiplayerStore((s) => s.localPlayerId);
  const roomSnapshot = useMultiplayerStore((s) => s.roomSnapshot);
  const chatMessages = useMultiplayerStore((s) => s.chatMessages);
  const startRace = useMultiplayerStore((s) => s.startRace);
  const setCompetitionMode = useMultiplayerStore((s) => s.setCompetitionMode);
  const sendChat = useMultiplayerStore((s) => s.sendChat);

  const [isExpanded, setIsExpanded] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<'STANDINGS' | 'CHAT'>('STANDINGS');
  const [sortView, setSortView] = useState<MultiplayerCompetitionMode>('RACE');
  const [chatInput, setChatInput] = useState<string>('');

  if (!activeServerId || !roomSnapshot) return null;

  const { server, players } = roomSnapshot;
  const effectiveView = sortView;

  const sortedPlayers = [...players].sort((a, b) => {
    if (effectiveView === 'HIGHEST_FARES') {
      return b.faresCollected - a.faresCollected || b.tripsCompleted - a.tripsCompleted;
    }
    if (effectiveView === 'TOTAL_TRIPS') {
      return b.tripsCompleted - a.tripsCompleted || b.passengersDelivered - a.passengersDelivered;
    }
    if (a.raceFinishedAtMs !== null && b.raceFinishedAtMs !== null) {
      return a.raceFinishedAtMs - b.raceFinishedAtMs;
    }
    if (a.raceFinishedAtMs !== null) return -1;
    if (b.raceFinishedAtMs !== null) return 1;
    return b.raceProgressMeters - a.raceProgressMeters;
  });

  const myRankIdx = sortedPlayers.findIndex((p) => p.playerId === localPlayerId);
  const myRank = myRankIdx >= 0 ? myRankIdx + 1 : 1;

  const handleSendChat = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = chatInput.trim();
    if (!clean) return;
    sendChat(clean);
    setChatInput('');
  };

  return (
    <div
      onPointerDown={(e) => e.stopPropagation()}
      className="fixed top-14 left-2 sm:left-3 z-40 pointer-events-auto max-w-[300px] sm:max-w-[330px] w-full"
    >
      {/* Compact Header Bar */}
      <div className="bg-stone-950/92 border border-amber-400/50 rounded-2xl shadow-2xl overflow-hidden">
        <button
          type="button"
          onClick={() => setIsExpanded((v) => !v)}
          className="w-full px-3 py-2 flex items-center justify-between gap-2 hover:bg-stone-900/70 transition-colors cursor-pointer"
        >
          <div className="flex items-center gap-2 min-w-0">
            {connected ? (
              <Wifi className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            ) : (
              <WifiOff className="w-3.5 h-3.5 text-rose-400 shrink-0" />
            )}
            <div className="text-left min-w-0">
              <div className="text-[11px] font-black font-mono text-amber-300 truncate">
                {server.code} · Rank #{myRank}/{players.length}
              </div>
              <div className="text-[10px] font-mono text-stone-400 flex items-center gap-1.5">
                <Users className="w-3 h-3 text-emerald-400" />
                <span>
                  {server.playerCount}/{server.maxPlayers} Drivers
                </span>
                <span>· Rd #{server.raceRound}</span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-1 text-[10px] font-mono font-bold text-amber-400 shrink-0">
            <span>{isExpanded ? 'Hide' : 'Live'}</span>
            {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </div>
        </button>

        {isExpanded && (
          <div className="border-t border-stone-800 p-2.5 space-y-2.5">
            {/* Top Mode & Tab Switch */}
            <div className="grid grid-cols-2 gap-1.5 text-[10px] font-mono font-bold">
              <button
                type="button"
                onClick={() => setActiveTab('STANDINGS')}
                className={`py-1.5 rounded-xl flex items-center justify-center gap-1 cursor-pointer ${
                  activeTab === 'STANDINGS'
                    ? 'bg-amber-400 text-stone-950'
                    : 'bg-stone-900 text-stone-300 hover:bg-stone-800'
                }`}
              >
                <Trophy className="w-3 h-3" />
                <span>Standings</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('CHAT')}
                className={`py-1.5 rounded-xl flex items-center justify-center gap-1 cursor-pointer ${
                  activeTab === 'CHAT'
                    ? 'bg-emerald-400 text-stone-950'
                    : 'bg-stone-900 text-stone-300 hover:bg-stone-800'
                }`}
              >
                <MessageSquare className="w-3 h-3" />
                <span>Radio Chat ({chatMessages.length})</span>
              </button>
            </div>

            {activeTab === 'STANDINGS' ? (
              <div className="space-y-2">
                {/* Category Filter */}
                <div className="grid grid-cols-3 gap-1 bg-stone-900 p-1 rounded-xl border border-stone-800 text-[10px] font-mono font-bold">
                  <button
                    type="button"
                    onClick={() => {
                      setSortView('RACE');
                      setCompetitionMode('RACE');
                    }}
                    className={`py-1 rounded-lg flex items-center justify-center gap-1 cursor-pointer ${
                      effectiveView === 'RACE' ? 'bg-amber-400 text-stone-950' : 'text-stone-400 hover:text-white'
                    }`}
                  >
                    <Flag className="w-3 h-3" />
                    <span>Race</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSortView('HIGHEST_FARES');
                      setCompetitionMode('HIGHEST_FARES');
                    }}
                    className={`py-1 rounded-lg flex items-center justify-center gap-1 cursor-pointer ${
                      effectiveView === 'HIGHEST_FARES' ? 'bg-emerald-400 text-stone-950' : 'text-stone-400 hover:text-white'
                    }`}
                  >
                    <Coins className="w-3 h-3" />
                    <span>Fares</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSortView('TOTAL_TRIPS');
                      setCompetitionMode('TOTAL_TRIPS');
                    }}
                    className={`py-1 rounded-lg flex items-center justify-center gap-1 cursor-pointer ${
                      effectiveView === 'TOTAL_TRIPS' ? 'bg-sky-400 text-stone-950' : 'text-stone-400 hover:text-white'
                    }`}
                  >
                    <Route className="w-3 h-3" />
                    <span>Trips</span>
                  </button>
                </div>

                {/* Live Driver Rows */}
                <div className="max-h-[190px] overflow-y-auto space-y-1 pr-0.5">
                  {sortedPlayers.map((p, idx) => {
                    const isMe = p.playerId === localPlayerId;
                    return (
                      <div
                        key={p.playerId}
                        className={`px-2.5 py-1.5 rounded-xl border text-[11px] font-mono flex items-center justify-between gap-2 ${
                          isMe
                            ? 'bg-amber-400/15 border-amber-400/70 text-white'
                            : 'bg-stone-900/80 border-stone-800 text-stone-300'
                        }`}
                      >
                        <div className="flex items-center gap-1.5 min-w-0">
                          <span className="font-black text-amber-400 w-5 shrink-0">#{idx + 1}</span>
                          <div className="min-w-0">
                            <div className="font-bold truncate">
                              {p.name} {isMe ? '(You)' : ''}
                            </div>
                            <div className="text-[9px] text-stone-400">
                              {p.speedKmH} km/h · {p.passengersDelivered} pax
                            </div>
                          </div>
                        </div>

                        <div className="text-right shrink-0">
                          {effectiveView === 'HIGHEST_FARES' && (
                            <div className="text-emerald-400 font-black">₦{p.faresCollected.toLocaleString()}</div>
                          )}
                          {effectiveView === 'TOTAL_TRIPS' && (
                            <div className="text-sky-400 font-black">{p.tripsCompleted} trips</div>
                          )}
                          {effectiveView === 'RACE' && (
                            <div className="text-amber-300 font-black">
                              {p.raceRank ? `🏁 #${p.raceRank}` : `${p.raceProgressMeters}m`}
                            </div>
                          )}
                          <div className="text-[9px] text-stone-500">
                            ₦{p.faresCollected.toLocaleString()} · {p.tripsCompleted}t
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={() => startRace(server.raceTargetMeters || 3800, effectiveView)}
                  className="w-full py-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-stone-950 font-black font-mono text-[10px] uppercase cursor-pointer"
                >
                  🚦 Start Fresh Race Round ({server.raceTargetMeters}m)
                </button>
              </div>
            ) : (
              <div className="space-y-2">
                <div className="max-h-[175px] overflow-y-auto space-y-1.5 bg-stone-900/70 border border-stone-800 rounded-xl p-2 font-mono text-[10px]">
                  {chatMessages.map((m) => (
                    <div key={m.id} className="leading-snug">
                      <span className={m.isSystem ? 'text-sky-400 font-bold' : 'text-amber-400 font-bold'}>
                        {m.sender}:{' '}
                      </span>
                      <span className="text-stone-200">{m.text}</span>
                    </div>
                  ))}
                </div>
                <form onSubmit={handleSendChat} className="flex gap-1.5">
                  <input
                    type="text"
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    placeholder="CB Radio message..."
                    maxLength={140}
                    className="flex-1 min-w-0 bg-stone-900 border border-stone-700 rounded-xl px-2.5 py-1.5 text-[11px] font-mono text-white focus:outline-none focus:border-amber-400"
                  />
                  <button
                    type="submit"
                    className="px-2.5 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-stone-950 font-black cursor-pointer shrink-0"
                  >
                    <Send className="w-3.5 h-3.5" />
                  </button>
                </form>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
