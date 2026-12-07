import React, { useEffect, useState } from 'react';
import { Car, Megaphone, Radio, Users, Wifi, X } from 'lucide-react';
import type { CoopRole } from '../types/multiplayer';
import { useMultiplayerStore } from '../game/multiplayer/socketClient';
import { useCoopMatchStore } from '../game/multiplayer/coopMatchEngine';
import { soundEngine } from '../audio/soundEngine';

interface CoopMatchModalProps {
  isOpen: boolean;
  onClose: () => void;
  playerName: string;
  selectedBusId: string;
  colorHex: string;
  onLaunchCoopShift: (params: {
    role: CoopRole;
    mode: 'AI_PARTNER' | 'LIVE_SOCKET';
    serverCode?: string;
    serverName?: string;
  }) => void;
}

export const CoopMatchModal: React.FC<CoopMatchModalProps> = ({
  isOpen,
  onClose,
  playerName,
  selectedBusId,
  colorHex,
  onLaunchCoopShift,
}) => {
  const [role, setRole] = useState<CoopRole>('CONDUCTOR');
  const [crewName, setCrewName] = useState<string>(`${playerName || 'Eko'} Express Crew`);
  const [joiningLive, setJoiningLive] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const connected = useMultiplayerStore((s) => s.connected);
  const servers = useMultiplayerStore((s) => s.servers);
  const coopSnapshot = useMultiplayerStore((s) => s.coopSnapshot);
  const joinCoopCrew = useMultiplayerStore((s) => s.joinCoopCrew);
  const fetchCoopState = useMultiplayerStore((s) => s.fetchCoopState);
  const refreshServers = useMultiplayerStore((s) => s.refreshServers);
  const startOfflineCoopMatch = useCoopMatchStore((s) => s.startOfflineCoopMatch);

  const [selectedServerId, setSelectedServerId] = useState<string>('server-1');

  useEffect(() => {
    if (!isOpen) return;
    setErrorMsg(null);
    void refreshServers();
    fetchCoopState(selectedServerId);
  }, [isOpen, selectedServerId, fetchCoopState, refreshServers]);

  if (!isOpen) return null;

  const openCrews = (coopSnapshot?.crews || []).filter((c) =>
    role === 'DRIVER' ? c.driverIsAi : c.conductorIsAi
  );

  const handleLaunchAiFallback = () => {
    soundEngine.playHorn(false);
    startOfflineCoopMatch({
      role,
      playerName: playerName || 'Captain',
      crewName,
      busId: selectedBusId === 'KEKE_NAPEP' ? 'RUSTIC_VAN' : selectedBusId,
      colorHex: colorHex || '#facc15',
    });
    onClose();
    onLaunchCoopShift({ role, mode: 'AI_PARTNER' });
  };

  const handleLaunchLive = async (targetCrewId?: string) => {
    setJoiningLive(true);
    setErrorMsg(null);
    const ack = await joinCoopCrew({
      serverId: selectedServerId,
      crewId: targetCrewId,
      crewName,
      playerName: playerName || 'Captain',
      role,
      busId: selectedBusId === 'KEKE_NAPEP' ? 'RUSTIC_VAN' : selectedBusId,
      colorHex: colorHex || '#facc15',
    });
    setJoiningLive(false);
    if (!ack.ok) {
      setErrorMsg(
        ack.error || 'Live server unavailable right now — use Instant Race (AI Partner Fallback) below!'
      );
      return;
    }
    const srv = servers.find((s) => s.id === selectedServerId);
    soundEngine.playHorn(false);
    onClose();
    onLaunchCoopShift({
      role,
      mode: 'LIVE_SOCKET',
      serverCode: srv?.code || 'EKO-01',
      serverName: srv?.name || 'Oshodi Co-Op Arena',
    });
  };

  return (
    <div
      className="fixed inset-0 z-[95] bg-stone-950/92 flex items-center justify-center p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="coop-launcher-title"
    >
      <div className="w-full max-w-lg rounded-3xl bg-stone-900 border-2 border-amber-400 p-5 sm:p-6 shadow-2xl space-y-5 my-auto">
        <div className="flex items-center justify-between gap-3 border-b border-stone-800 pb-3">
          <div className="flex items-center gap-2.5">
            <Users className="w-6 h-6 text-amber-400 shrink-0" />
            <div>
              <h2
                id="coop-launcher-title"
                className="text-lg sm:text-xl font-black font-['Bungee'] text-amber-400 leading-none"
              >
                DRIVER + CONDUCTOR CO-OP
              </h2>
              <p className="text-[11px] font-mono text-stone-400 mt-1">
                First crew to ₦15,000 (or highest in 5:00) beats 3 rival Danfos
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Co-Op Lobby"
            className="p-2 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-300 hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Step 1: Pick Role */}
        <div className="space-y-2">
          <div className="text-[11px] font-mono font-bold uppercase tracking-wider text-stone-400">
            1. Choose Your Crew Seat
          </div>
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setRole('DRIVER')}
              className={`p-3.5 rounded-2xl border-2 text-left transition-all cursor-pointer ${
                role === 'DRIVER'
                  ? 'bg-amber-400/15 border-amber-400 text-white'
                  : 'bg-stone-950 border-stone-800 text-stone-300 hover:border-stone-600'
              }`}
            >
              <div className="flex items-center gap-2 font-black font-['Bungee'] text-xs text-amber-300">
                <Car className="w-4 h-4" />
                <span>DRIVER</span>
              </div>
              <p className="text-[11px] text-stone-300 mt-1.5 leading-snug">
                Steer, overtake Bangote trucks, smooth-brake into bays for 2x boarding!
              </p>
            </button>

            <button
              type="button"
              onClick={() => setRole('CONDUCTOR')}
              className={`p-3.5 rounded-2xl border-2 text-left transition-all cursor-pointer ${
                role === 'CONDUCTOR'
                  ? 'bg-emerald-400/15 border-emerald-400 text-white'
                  : 'bg-stone-950 border-stone-800 text-stone-300 hover:border-stone-600'
              }`}
            >
              <div className="flex items-center gap-2 font-black font-['Bungee'] text-xs text-emerald-300">
                <Megaphone className="w-4 h-4" />
                <span>CONDUCTOR</span>
              </div>
              <p className="text-[11px] text-stone-300 mt-1.5 leading-snug">
                3D Hybrid Cabin + Open Door view! Collect fares, sort ₦1K change &amp; shout stops!
              </p>
            </button>
          </div>
        </div>

        {/* Crew Name Input */}
        <div className="space-y-1.5">
          <label className="text-[11px] font-mono font-bold uppercase tracking-wider text-stone-400 block">
            2. Danfo Crew Name
          </label>
          <input
            type="text"
            maxLength={28}
            value={crewName}
            onChange={(e) => setCrewName(e.target.value)}
            placeholder="e.g. Oshodi Hustlers"
            className="w-full px-3.5 py-2.5 rounded-xl bg-stone-950 border border-stone-700 text-sm text-white font-bold focus:outline-none focus:border-amber-400"
          />
        </div>

        {/* Instant AI Partner Fallback Button */}
        <button
          type="button"
          onClick={handleLaunchAiFallback}
          className="w-full py-3.5 px-5 rounded-2xl bg-amber-400 hover:bg-amber-300 active:scale-[0.99] text-stone-950 font-black font-['Bungee'] text-sm shadow-xl flex items-center justify-center gap-2 cursor-pointer"
        >
          <span>RACE NOW ({role === 'DRIVER' ? 'AI CONDUCTOR' : 'AI DRIVER'} + 3 RIVALS)</span>
        </button>

        {/* Live 2-Player Online Lobby Pairing */}
        <div className="rounded-2xl bg-stone-950 border border-stone-800 p-3.5 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 text-xs font-black text-cyan-300">
              <Wifi className="w-4 h-4" />
              <span>LIVE 2-PLAYER CREW LOBBY (SOCKET.IO)</span>
            </div>
            <span className="text-[10px] font-mono text-stone-400">
              {connected ? 'Online' : 'Standby'}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <select
              value={selectedServerId}
              onChange={(e) => setSelectedServerId(e.target.value)}
              className="flex-1 px-2.5 py-2 rounded-xl bg-stone-900 border border-stone-700 text-xs font-mono text-white"
            >
              {(servers.length > 0
                ? servers
                : [
                    { id: 'server-1', name: 'Oshodi Express #01', playerCount: 0, maxPlayers: 30 },
                    { id: 'server-2', name: 'Third Mainland #02', playerCount: 0, maxPlayers: 30 },
                  ]
              ).map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} ({s.playerCount}/{s.maxPlayers})
                </option>
              ))}
            </select>
            <button
              type="button"
              disabled={joiningLive}
              onClick={() => void handleLaunchLive()}
              className="px-3.5 py-2 rounded-xl bg-cyan-400 hover:bg-cyan-300 disabled:bg-stone-800 text-stone-950 font-black font-mono text-xs cursor-pointer shrink-0"
            >
              {joiningLive ? 'Joining...' : 'HOST / PAIR'}
            </button>
          </div>

          {openCrews.length > 0 && (
            <div className="space-y-1.5 pt-1">
              <div className="text-[10px] font-mono text-stone-400">
                Open Crews Looking For {role}:
              </div>
              {openCrews.slice(0, 3).map((c) => (
                <div
                  key={c.crewId}
                  className="flex items-center justify-between px-2.5 py-1.5 rounded-xl bg-stone-900 border border-stone-800 text-xs"
                >
                  <span className="font-bold text-white truncate">
                    {c.crewName} (Partner: {role === 'DRIVER' ? c.conductorName : c.driverName})
                  </span>
                  <button
                    type="button"
                    onClick={() => void handleLaunchLive(c.crewId)}
                    className="px-2.5 py-1 rounded-lg bg-emerald-400 text-stone-950 font-mono font-black text-[10px] cursor-pointer"
                  >
                    JOIN
                  </button>
                </div>
              ))}
            </div>
          )}

          {errorMsg && (
            <div className="text-[11px] font-mono text-amber-300 bg-amber-950/40 border border-amber-500/40 rounded-xl px-2.5 py-1.5">
              {errorMsg}
            </div>
          )}

          <div className="flex items-center gap-1.5 text-[10px] font-mono text-stone-400">
            <Radio className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            <span>If waiting for a human partner, AI fills the seat seamlessly until they join!</span>
          </div>
        </div>
      </div>
    </div>
  );
};
