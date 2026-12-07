import React, { useMemo, useState } from 'react';
import {
  Award,
  CheckCircle2,
  Coins,
  DoorOpen,
  LogOut,
  Megaphone,
  PackageOpen,
  ShieldAlert,
  Star,
  Timer,
  Trophy,
  Users,
  X,
} from 'lucide-react';
import type { CoopPassengerSeatState } from '../types/multiplayer';
import { useCoopMatchStore } from '../game/multiplayer/coopMatchEngine';
import { useMultiplayerStore } from '../game/multiplayer/socketClient';
import { soundEngine } from '../audio/soundEngine';

interface CoopRaceHudProps {
  onExitCoop: () => void;
  onClaimPayout: (amountNaira: number, resultSummary: string) => void;
  onRematch: () => void;
  addFeedMessage: (msg: string) => void;
}

export const CoopRaceHud: React.FC<CoopRaceHudProps> = ({
  onExitCoop,
  onClaimPayout,
  onRematch,
  addFeedMessage,
}) => {
  const active = useCoopMatchStore((s) => s.active);
  const source = useCoopMatchStore((s) => s.source);
  const role = useCoopMatchStore((s) => s.role);
  const crewId = useCoopMatchStore((s) => s.crewId);
  const snapshot = useCoopMatchStore((s) => s.snapshot);
  const activeChangePassengerId = useCoopMatchStore((s) => s.activeChangeModalPassengerId);
  const shoutToast = useCoopMatchStore((s) => s.shoutToast);
  const setConductorSpot = useCoopMatchStore((s) => s.setConductorSpot);
  const triggerShoutRoute = useCoopMatchStore((s) => s.triggerShoutRoute);
  const collectPassengerFare = useCoopMatchStore((s) => s.collectPassengerFare);
  const resolvePassengerChange = useCoopMatchStore((s) => s.resolvePassengerChange);
  const clearAisleCargo = useCoopMatchStore((s) => s.clearAisleCargo);
  const handleNurtwDefense = useCoopMatchStore((s) => s.handleNurtwDefense);
  const dismissActiveChangeModal = useCoopMatchStore((s) => s.dismissActiveChangeModal);

  const sendCoopConductorAction = useMultiplayerStore((s) => s.sendCoopConductorAction);

  const [onlineChangePaxId, setOnlineChangePaxId] = useState<string | null>(null);
  const [payoutClaimed, setPayoutClaimed] = useState(false);

  const crew = useMemo(
    () => snapshot?.crews.find((c) => c.crewId === crewId) || snapshot?.crews[0] || null,
    [snapshot, crewId]
  );

  const standings = useMemo(() => {
    if (!snapshot || !crew) return [];
    const list = [
      {
        crewId: crew.crewId,
        crewName: crew.crewName,
        faresNaira: Math.round(crew.faresNaira),
        isMe: true,
      },
      ...snapshot.rivals.map((r) => ({
        crewId: r.crewId,
        crewName: r.crewName,
        faresNaira: Math.round(r.faresNaira),
        isMe: false,
      })),
    ];
    list.sort((a, b) => b.faresNaira - a.faresNaira);
    return list;
  }, [snapshot, crew]);

  if (!active || !snapshot || !crew) return null;

  const myRank = standings.findIndex((s) => s.isMe) + 1;
  const pct = Math.min(100, Math.round((crew.faresNaira / snapshot.targetFaresNaira) * 100));
  const mins = Math.floor(snapshot.timeRemainingSec / 60);
  const secs = Math.floor(snapshot.timeRemainingSec % 60);
  const timeText = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;

  const unpaidPassengers = crew.passengers.filter((p) => !p.paid);
  const effectiveChangePaxId = onlineChangePaxId || activeChangePassengerId;
  const changePax: CoopPassengerSeatState | undefined = crew.passengers.find(
    (p) => p.id === effectiveChangePaxId && !p.paid
  );

  const changeOptions = changePax
    ? Array.from(
        new Set([
          changePax.changeAmountNaira,
          Math.max(100, changePax.changeAmountNaira - 100),
          changePax.changeAmountNaira + 200,
        ])
      ).sort((a, b) => a - b)
    : [];

  const handleSpotSwitch = (spot: 'DOORWAY' | 'AISLE') => {
    soundEngine.playDoorSlide(spot === 'DOORWAY');
    if (source === 'ONLINE_SOCKET') {
      sendCoopConductorAction({ crewId: crew.crewId, kind: 'SET_SPOT', spot });
    } else {
      setConductorSpot(spot);
    }
  };

  const handleShoutClick = () => {
    if (crew.conductorSpot !== 'DOORWAY') {
      handleSpotSwitch('DOORWAY');
    }
    soundEngine.playHorn(false);
    if (source === 'ONLINE_SOCKET') {
      sendCoopConductorAction({ crewId: crew.crewId, kind: 'SHOUT_ROUTE' });
      addFeedMessage(`📢 SHOUTED: "${crew.shoutPromptText}"`);
    } else {
      const res = triggerShoutRoute();
      addFeedMessage(res.ok ? `📢 ${res.msg}` : `⚠️ ${res.msg}`);
    }
  };

  const handlePassengerTap = (pax: CoopPassengerSeatState) => {
    if (pax.paid) return;
    if (pax.blockedByCargo && !crew.aisleCargoCleared) {
      addFeedMessage('📦 Clear the Bespoke Aso-Ebi bundle blocking the aisle first!');
      soundEngine.playPotholeThud();
      return;
    }
    if (pax.needsChangeDrama) {
      if (source === 'ONLINE_SOCKET') {
        setOnlineChangePaxId(pax.id);
      } else {
        collectPassengerFare(pax.id);
      }
      soundEngine.playCoin();
      return;
    }
    soundEngine.playCoin();
    if (source === 'ONLINE_SOCKET') {
      sendCoopConductorAction({ crewId: crew.crewId, kind: 'COLLECT_FARE', passengerId: pax.id });
      addFeedMessage(`💵 Collected ₦${pax.fareNaira} from ${pax.name}!`);
    } else {
      const res = collectPassengerFare(pax.id);
      if (res.status === 'COLLECTED') {
        addFeedMessage(`💵 Collected ₦${res.amount} from ${pax.name}!`);
      }
    }
  };

  const handleClearCargo = () => {
    soundEngine.playDoorSlap();
    if (source === 'ONLINE_SOCKET') {
      sendCoopConductorAction({ crewId: crew.crewId, kind: 'CLEAR_CARGO' });
      addFeedMessage(`📦 Cleared ${crew.aisleCargoTitle} from the aisle! (+₦200)`);
    } else {
      const res = clearAisleCargo();
      addFeedMessage(res.msg);
    }
  };

  const handleNurtwAction = (mode: 'SHOW_TICKET' | 'PAY_AGBERO') => {
    if (crew.conductorSpot !== 'DOORWAY') {
      handleSpotSwitch('DOORWAY');
    }
    soundEngine.playCoin();
    if (source === 'ONLINE_SOCKET') {
      sendCoopConductorAction({ crewId: crew.crewId, kind: mode });
      addFeedMessage(mode === 'SHOW_TICKET' ? '🎫 Flashed TICKET: PAID!' : '💵 Paid ₦400 union settlement!');
    } else {
      const res = handleNurtwDefense(mode);
      addFeedMessage(res.msg);
    }
  };

  return (
    <>
      {/* ═══════ TOP SHARED CREW FARE METER & RIVAL STANDINGS ═══════ */}
      <div className="fixed top-[max(50px,calc(env(safe-area-inset-top,8px)+44px))] inset-x-0 z-[68] pointer-events-none px-2 sm:px-4">
        <div className="max-w-3xl mx-auto pointer-events-auto rounded-2xl bg-stone-950/95 border-2 border-amber-400/60 shadow-2xl px-3 py-2 flex flex-col gap-1.5">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div className="flex items-center gap-2 min-w-0">
              <span className="px-2 py-0.5 rounded-lg bg-amber-400 text-stone-950 font-black font-['Bungee'] text-[10px] shrink-0">
                #{myRank} {role}
              </span>
              <div className="min-w-0">
                <div className="text-xs font-black text-white truncate">{crew.crewName}</div>
                <div className="text-[10px] font-mono text-stone-300 truncate">
                  Pilot: {crew.driverName} · Cond: {crew.conductorName}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <div className="px-2.5 py-1 rounded-xl bg-stone-900 border border-stone-700 flex items-center gap-1.5">
                <Timer className="w-3.5 h-3.5 text-amber-300" />
                <span className="font-mono font-black text-xs text-white tabular-nums">{timeText}</span>
              </div>
              <div className="px-2.5 py-1 rounded-xl bg-emerald-950 border border-emerald-400/50 flex items-center gap-1">
                <Coins className="w-3.5 h-3.5 text-emerald-300" />
                <span className="font-mono font-black text-xs text-emerald-300 tabular-nums">
                  ₦{Math.round(crew.faresNaira).toLocaleString()} / ₦{snapshot.targetFaresNaira.toLocaleString()}
                </span>
              </div>
              <button
                type="button"
                onClick={onExitCoop}
                title="Leave Co-Op Race"
                className="p-1.5 rounded-lg bg-rose-950 hover:bg-rose-900 border border-rose-500/40 text-rose-200 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Shared Crew Fare Progress Bar + Rival Crews Live Ticker */}
          <div className="flex items-center gap-2">
            <div className="flex-1 h-2 bg-stone-900 rounded-full overflow-hidden border border-stone-800">
              <div
                className="h-full bg-gradient-to-r from-amber-400 to-emerald-400 transition-all duration-300"
                style={{ width: `${pct}%` }}
              />
            </div>
            <div className="text-[10px] font-mono text-stone-300 shrink-0 tabular-nums">
              {crew.smoothStopBonusActive ? '⭐ SMOOTH STOP +2x' : `Mood ${Math.round(crew.passengerSatisfaction)}%`}
            </div>
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
            {standings.map((s, idx) => (
              <div
                key={s.crewId}
                className={`px-2 py-0.5 rounded-lg text-[10px] font-mono font-bold whitespace-nowrap border ${
                  s.isMe
                    ? 'bg-amber-400/20 border-amber-400 text-amber-200'
                    : 'bg-stone-900 border-stone-800 text-stone-300'
                }`}
              >
                #{idx + 1} {s.crewName.split(' ')[0]} · ₦{s.faresNaira.toLocaleString()}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ═══════ NURTW STREET DEFENSE BANNER (CONDUCTOR DOORWAY ACTION) ═══════ */}
      {crew.nurtwAlertActive && (
        <div className="fixed top-[146px] left-1/2 -translate-x-1/2 z-[72] pointer-events-auto w-[min(94vw,430px)]">
          <div className="rounded-2xl bg-emerald-950 border-2 border-emerald-400 shadow-2xl p-3 flex flex-col gap-2">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <ShieldAlert className="w-5 h-5 text-amber-300 shrink-0" />
                <div>
                  <div className="text-[10px] font-mono font-black uppercase text-emerald-300">
                    NURTW UNION CHECK · {crew.nurtwStopName || 'ROADSIDE POST'}
                  </div>
                  <div className="text-xs font-bold text-white">
                    {role === 'CONDUCTOR'
                      ? 'Uniformed Agbero spotted at the doorway! Flash ticket or toss ₦400 fast!'
                      : 'AI Conductor stepping to doorway to settle NURTW check!'}
                  </div>
                </div>
              </div>
            </div>
            {role === 'CONDUCTOR' && (
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => handleNurtwAction('SHOW_TICKET')}
                  className="py-2 px-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-stone-950 font-black font-['Bungee'] text-[11px] cursor-pointer"
                >
                  🎫 SHOW TICKET (PAID)
                </button>
                <button
                  type="button"
                  onClick={() => handleNurtwAction('PAY_AGBERO')}
                  className="py-2 px-3 rounded-xl bg-stone-900 hover:bg-stone-800 border border-emerald-400/60 text-emerald-200 font-mono font-black text-[11px] cursor-pointer"
                >
                  💵 PAY AGBERO (₦400)
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ═══════ CONDUCTOR DOORWAY & CABIN ACTION HUD ═══════ */}
      {role === 'CONDUCTOR' && snapshot.matchStatus === 'ACTIVE' && (
        <div className="fixed bottom-[max(12px,env(safe-area-inset-bottom,12px))] inset-x-0 z-[68] pointer-events-none px-2.5 sm:px-5">
          <div className="max-w-3xl mx-auto flex flex-col gap-2">
            {/* Shout feedback toast */}
            {shoutToast && Date.now() - shoutToast.id < 3500 && (
              <div className="self-center px-3 py-1 rounded-xl bg-amber-400 text-stone-950 font-black text-xs shadow-lg">
                {shoutToast.text}
              </div>
            )}

            {/* Quick action cards: Aisle Obstacle & Pending Fares */}
            <div className="flex flex-wrap items-end justify-between gap-2">
              {/* Left: Cabin Aisle Unpaid Fares Strip + Cargo Obstacle Clear */}
              <div className="pointer-events-auto flex flex-col gap-1.5 max-w-[290px] sm:max-w-[360px]">
                {!crew.aisleCargoCleared && (
                  <button
                    type="button"
                    onClick={handleClearCargo}
                    className="px-3 py-2 rounded-xl bg-orange-950/95 hover:bg-orange-900 border-2 border-orange-400 text-left flex items-center gap-2 shadow-xl cursor-pointer"
                  >
                    <PackageOpen className="w-4 h-4 text-orange-300 shrink-0" />
                    <div className="min-w-0">
                      <div className="text-[10px] font-black text-orange-200 truncate">
                        📦 AISLE BLOCKED: {crew.aisleCargoTitle}
                      </div>
                      <div className="text-[10px] font-mono text-orange-300">
                        Tap 3D bundle or tap here to clear (+₦200)
                      </div>
                    </div>
                  </button>
                )}

                <div className="rounded-2xl bg-stone-950/95 border border-stone-700 p-2 shadow-xl space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-mono font-bold text-amber-300">
                      TAP PASSENGERS IN 3D OR BELOW ({unpaidPassengers.length} UNPAID)
                    </span>
                    <span className="text-[10px] font-mono text-stone-400">
                      {crew.passengers.length} Seated
                    </span>
                  </div>
                  {unpaidPassengers.length === 0 ? (
                    <div className="text-[11px] font-mono text-emerald-300 py-1">
                      ✅ All cabin fares collected! Stand at Doorway to shout stops.
                    </div>
                  ) : (
                    <div className="flex gap-1.5 overflow-x-auto pb-0.5">
                      {unpaidPassengers.slice(0, 4).map((p) => (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => handlePassengerTap(p)}
                          className={`px-2.5 py-1.5 rounded-xl border text-left shrink-0 cursor-pointer transition-transform active:scale-95 ${
                            p.blockedByCargo && !crew.aisleCargoCleared
                              ? 'bg-orange-950 border-orange-500 text-orange-200'
                              : p.needsChangeDrama
                                ? 'bg-amber-950 border-amber-400 text-amber-200'
                                : 'bg-stone-900 hover:bg-stone-800 border-emerald-400/60 text-white'
                          }`}
                        >
                          <div className="text-[10px] font-black truncate max-w-[90px]">{p.name}</div>
                          <div className="text-[10px] font-mono font-bold text-emerald-300">
                            {p.blockedByCargo && !crew.aisleCargoCleared
                              ? '📦 Blocked'
                              : p.needsChangeDrama
                                ? `₦${p.fareNaira} · ₦1K`
                                : `₦${p.fareNaira} • Tap`}
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Right: Doorway Position Switch + Big SHOUT ROUTE Arcade Button */}
              <div className="pointer-events-auto flex flex-col items-end gap-2 ml-auto">
                <div className="flex items-center gap-1.5 bg-stone-950/95 p-1 rounded-xl border border-stone-700 shadow-xl">
                  <button
                    type="button"
                    onClick={() => handleSpotSwitch('AISLE')}
                    className={`px-2.5 py-1.5 rounded-lg text-[10px] font-mono font-black flex items-center gap-1 cursor-pointer ${
                      crew.conductorSpot === 'AISLE'
                        ? 'bg-amber-400 text-stone-950'
                        : 'text-stone-300 hover:text-white'
                    }`}
                  >
                    <Users className="w-3.5 h-3.5" />
                    <span>CABIN AISLE</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSpotSwitch('DOORWAY')}
                    className={`px-2.5 py-1.5 rounded-lg text-[10px] font-mono font-black flex items-center gap-1 cursor-pointer ${
                      crew.conductorSpot === 'DOORWAY'
                        ? 'bg-emerald-400 text-stone-950'
                        : 'text-stone-300 hover:text-white'
                    }`}
                  >
                    <DoorOpen className="w-3.5 h-3.5" />
                    <span>SIDE DOOR</span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleShoutClick}
                  className="px-4 py-3 rounded-2xl bg-amber-400 hover:bg-amber-300 active:scale-95 text-stone-950 border-2 border-stone-950 shadow-2xl flex items-center gap-2.5 cursor-pointer"
                >
                  <Megaphone className="w-5 h-5 shrink-0" />
                  <div className="text-left">
                    <div className="font-['Bungee'] text-xs sm:text-sm leading-none">
                      SHOUT ROUTE
                    </div>
                    <div className="text-[10px] font-mono font-bold text-stone-900 mt-0.5 max-w-[175px] truncate">
                      {crew.nearStopName ? `${crew.nearStopName.split(' ')[0]}! Enter with change!` : 'Call commuters (+₦150)'}
                    </div>
                  </div>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ═══════ PASSENGER ₦1,000 CHANGE DRAMA POPUP ═══════ */}
      {changePax && snapshot.matchStatus === 'ACTIVE' && (
        <div className="fixed inset-0 z-[80] bg-black/75 flex items-center justify-center p-4 pointer-events-auto">
          <div className="w-full max-w-sm rounded-3xl bg-stone-900 border-2 border-amber-400 p-5 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono font-black uppercase text-amber-300">
                💵 I GET ₦1,000 CHANGE!
              </span>
              <button
                type="button"
                onClick={() => {
                  setOnlineChangePaxId(null);
                  dismissActiveChangeModal();
                }}
                className="p-1.5 rounded-lg bg-stone-800 text-stone-300 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-1">
              <div className="text-base font-black text-white">{changePax.name}</div>
              <p className="text-xs text-stone-300">
                Handed you a <span className="text-amber-300 font-bold">₦1,000 note</span> for a{' '}
                <span className="text-emerald-300 font-bold">₦{changePax.fareNaira}</span> fare to{' '}
                {changePax.destStopName}. Pick the exact balance!
              </p>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {changeOptions.map((amt) => (
                <button
                  key={amt}
                  type="button"
                  onClick={() => {
                    soundEngine.playCoin();
                    if (source === 'ONLINE_SOCKET') {
                      sendCoopConductorAction({
                        crewId: crew.crewId,
                        kind: 'RESOLVE_CHANGE',
                        passengerId: changePax.id,
                        changeChosenNaira: amt,
                      });
                      setOnlineChangePaxId(null);
                      dismissActiveChangeModal();
                      addFeedMessage(`💵 Handed ₦${amt} change to ${changePax.name}!`);
                    } else {
                      const res = resolvePassengerChange(changePax.id, amt);
                      addFeedMessage(res.msg);
                    }
                  }}
                  className="py-3 rounded-xl bg-stone-800 hover:bg-amber-400 hover:text-stone-950 border border-amber-400/50 text-white font-black font-['Bungee'] text-sm cursor-pointer transition-colors"
                >
                  ₦{amt}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ═══════ END-OF-RACE CREW SHIFT RECEIPT MODAL ═══════ */}
      {snapshot.matchStatus === 'FINISHED' && snapshot.result && (
        <div className="fixed inset-0 z-[90] bg-stone-950/92 flex items-center justify-center p-4 overflow-y-auto pointer-events-auto">
          <div className="w-full max-w-md rounded-3xl bg-stone-900 border-2 border-amber-400 p-5 sm:p-6 shadow-2xl space-y-4 my-auto">
            <div className="flex items-center justify-between gap-3 border-b border-stone-800 pb-3">
              <div className="flex items-center gap-2.5">
                <Trophy className="w-6 h-6 text-amber-400 shrink-0" />
                <div>
                  <h2 className="text-lg font-black font-['Bungee'] text-amber-400 leading-none">
                    CREW SHIFT RECEIPT
                  </h2>
                  <p className="text-[11px] font-mono text-stone-400 mt-1">
                    {snapshot.result.winReason === 'TARGET_15000'
                      ? `First Crew to ₦${snapshot.result.targetNaira.toLocaleString()}!`
                      : '5-Minute Corridor Fare Race Complete'}
                  </p>
                </div>
              </div>
              <span className="px-2.5 py-1 rounded-xl bg-emerald-500/20 border border-emerald-400/50 text-emerald-300 font-mono text-xs font-black">
                #{myRank} PLACE
              </span>
            </div>

            {/* Standings Table */}
            <div className="space-y-1.5">
              {snapshot.result.standings.map((row, idx) => (
                <div
                  key={row.crewId}
                  className={`flex items-center justify-between px-3 py-2 rounded-xl border ${
                    row.isPlayerCrew
                      ? 'bg-amber-400/15 border-amber-400 text-white'
                      : 'bg-stone-950 border-stone-800 text-stone-300'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="text-xs font-black truncate">
                      {idx === 0 ? '🏆 ' : `#${idx + 1} `}
                      {row.crewName}
                    </div>
                    <div className="text-[10px] font-mono text-stone-400 truncate">
                      {row.driverName} &amp; {row.conductorName}
                    </div>
                  </div>
                  <div className="text-right shrink-0 font-mono">
                    <div className="text-xs font-black text-emerald-300">
                      ₦{row.faresNaira.toLocaleString()}
                    </div>
                    <div className="text-[10px] text-stone-400">{row.passengersDelivered} pax</div>
                  </div>
                </div>
              ))}
            </div>

            {/* Ratings Grid */}
            <div className="grid grid-cols-2 gap-2.5">
              <div className="rounded-2xl bg-stone-950 border border-stone-800 p-3 space-y-1">
                <div className="text-[10px] font-mono uppercase text-stone-400">Driver Discipline</div>
                <div className="flex items-center gap-1.5 text-lg font-black text-amber-300">
                  <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                  <span>{snapshot.result.driverRating.toFixed(1)}</span>
                </div>
                <div className="text-[10px] text-stone-400">
                  {snapshot.result.smoothStopsCount} smooth stops · {snapshot.result.harshIncidentsCount} hits
                </div>
              </div>
              <div className="rounded-2xl bg-stone-950 border border-stone-800 p-3 space-y-1">
                <div className="text-[10px] font-mono uppercase text-stone-400">Conductor Hustle</div>
                <div className="flex items-center gap-1.5 text-lg font-black text-emerald-300">
                  <Award className="w-4 h-4 text-emerald-400" />
                  <span>{snapshot.result.conductorRating.toFixed(1)}</span>
                </div>
                <div className="text-[10px] text-stone-400">
                  {snapshot.result.collectedCount} fares · {snapshot.result.unpaidFleeCount} unpaid drops
                </div>
              </div>
            </div>

            <div className="rounded-2xl bg-emerald-950/70 border border-emerald-400/50 p-3 flex items-center justify-between">
              <div>
                <div className="text-[10px] font-mono text-emerald-300 uppercase">Your Crew Split Payout</div>
                <div className="text-lg font-black font-['Bungee'] text-white">
                  +₦{snapshot.result.playerShareNaira.toLocaleString()}
                </div>
              </div>
              {payoutClaimed ? (
                <span className="px-3 py-1.5 rounded-xl bg-emerald-500 text-stone-950 font-mono text-xs font-black flex items-center gap-1">
                  <CheckCircle2 className="w-4 h-4" /> CREDITED
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setPayoutClaimed(true);
                    soundEngine.playCoin();
                    onClaimPayout(
                      snapshot.result!.playerShareNaira,
                      `${snapshot.result!.winnerCrewName} topped the Lagos Co-Op Fare Race (Crew Pot: ₦${Math.round(crew.faresNaira).toLocaleString()})!`
                    );
                  }}
                  className="px-3.5 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-stone-950 font-black font-['Bungee'] text-xs cursor-pointer"
                >
                  COLLECT PAYOUT
                </button>
              )}
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setPayoutClaimed(false);
                  onRematch();
                }}
                className="py-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-stone-950 font-black font-['Bungee'] text-xs cursor-pointer"
              >
                RACE AGAIN
              </button>
              <button
                type="button"
                onClick={onExitCoop}
                className="py-3 rounded-xl bg-stone-800 hover:bg-stone-700 text-white font-mono font-bold text-xs cursor-pointer"
              >
                BACK TO GARAGE
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
