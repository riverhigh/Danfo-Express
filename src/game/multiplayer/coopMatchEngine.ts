import { create } from 'zustand';
import type {
  CoopConductorActionPayload,
  CoopConductorSpot,
  CoopCrewState,
  CoopMatchResult,
  CoopMatchStatus,
  CoopPassengerSeatState,
  CoopRivalCrewState,
  CoopRole,
  CoopRoomSnapshot,
  CoopStandingEntry,
} from '../../types/multiplayer';

export const COOP_TARGET_FARES_NAIRA = 15000;
export const COOP_MATCH_DURATION_SEC = 300; // 5 minutes

export interface CoopCorridorStop {
  uid: string;
  name: string;
  shortName: string;
  z: number;
  baseFare: number;
}

export const COOP_CORRIDOR_STOPS: CoopCorridorStop[] = [
  { uid: 'bustop-00-motor-park-terminal', name: 'Ikeja Central Motor Park (Bay 02)', shortName: 'Ikeja Park', z: 0, baseFare: 350 },
  { uid: 'bustop-01-mangoro-cement', name: 'Mangoro / Cement Bus Stop', shortName: 'Mangoro', z: 300, baseFare: 350 },
  { uid: 'bustop-02-ikeja-along', name: 'Ikeja Along Bus Stop', shortName: 'Ikeja Along', z: 700, baseFare: 400 },
  { uid: 'bustop-03-ikeja-underbridge', name: 'Ikeja Underbridge (Computer Village)', shortName: 'Computer Village', z: 1050, baseFare: 450 },
  { uid: 'bustop-04-allen-roundabout', name: 'Allen Avenue Roundabout', shortName: 'Allen Ave', z: 1350, baseFare: 450 },
  { uid: 'bustop-06-maryland', name: 'Maryland Bus Stop (Independence Tunnel)', shortName: 'Maryland', z: 1900, baseFare: 500 },
  { uid: 'bustop-10-oshodi', name: 'Oshodi Underbridge Terminal', shortName: 'Oshodi', z: 2400, baseFare: 600 },
  { uid: 'bustop-34-palmgrove', name: 'Palmgrove Bus Stop', shortName: 'Palmgrove', z: 3050, baseFare: 550 },
  { uid: 'bustop-37-mushin-olosa', name: 'Mushin Olosa Market', shortName: 'Mushin Olosa', z: 3450, baseFare: 600 },
  { uid: 'bustop-40-yaba-sabo', name: 'Yaba Tech / Sabo', shortName: 'Yaba / Sabo', z: 3950, baseFare: 650 },
  { uid: 'bustop-18-ojuelegba', name: 'Ojuelegba Underbridge (Western Ave)', shortName: 'Ojuelegba', z: 4350, baseFare: 750 },
  { uid: 'bustop-50-costain', name: 'Costain Roundabout', shortName: 'Costain', z: 4950, baseFare: 850 },
  { uid: 'bustop-53-mile-2', name: 'Mile 2 Expressway', shortName: 'Mile 2', z: 5450, baseFare: 950 },
  { uid: 'bustop-20-costain-cms', name: 'CMS Marina Waterfront Terminal', shortName: 'CMS Marina', z: 5800, baseFare: 1100 },
];

export const COOP_NURTW_CHECKPOINT_ZS = [700, 1050, 1900, 2400, 3450, 4350];

const LAGOS_PAX_NAMES = [
  'Mama Sikira',
  'Broda Tunde',
  'Iya Basira',
  'Chinedu (Alaba)',
  'Seyi Tech',
  'Aunty Bisi',
  'Alhaji Musa',
  'Kemi Fashion',
  'Emeka Spare-Parts',
  'Folake Nurse',
  'Baba Suwe',
  'Adaobi Banking',
  'Kunle Mechanic',
  'Ngozi Trader',
];

const AISLE_CARGO_TITLES = [
  'Bespoke Aso-Ebi Fabric Bundle',
  'Ijebu Garri Sack & Cooler',
  'Balogun Lace Crate',
  'Computer Village Carton',
];

export const RIVAL_CREW_TEMPLATES: Array<{
  crewId: string;
  crewName: string;
  driverName: string;
  conductorName: string;
  colorHex: string;
  busId: string;
  startZ: number;
  laneX: number;
  baseSpeedKmH: number;
  earningRatePerSec: number;
}> = [
  {
    crewId: 'rival-oshodi-bullet',
    crewName: 'Oshodi Bullet Crew',
    driverName: 'Wasiu Turbo',
    conductorName: 'Omo-Iya',
    colorHex: '#f59e0b',
    busId: 'RUSTIC_VAN',
    startZ: 45,
    laneX: -6.8,
    baseSpeedKmH: 54,
    earningRatePerSec: 44,
  },
  {
    crewId: 'rival-yaba-express',
    crewName: 'Yaba Starlight Crew',
    driverName: 'Segun Wire',
    conductorName: 'Small Pepper',
    colorHex: '#38bdf8',
    busId: 'TURBO_SPRINTER',
    startZ: 110,
    laneX: -10.5,
    baseSpeedKmH: 58,
    earningRatePerSec: 47,
  },
  {
    crewId: 'rival-ikorodu-kings',
    crewName: 'Ikorodu Road Kings',
    driverName: 'Baba Risi',
    conductorName: 'Samson Voice',
    colorHex: '#10b981',
    busId: 'RUSTIC_VAN',
    startZ: 18,
    laneX: -14.2,
    baseSpeedKmH: 50,
    earningRatePerSec: 39,
  },
];

export function createInitialRivals(): CoopRivalCrewState[] {
  return RIVAL_CREW_TEMPLATES.map((t) => ({
    crewId: t.crewId,
    crewName: t.crewName,
    driverName: t.driverName,
    conductorName: t.conductorName,
    colorHex: t.colorHex,
    busId: t.busId,
    x: t.laneX,
    z: t.startZ,
    headingYaw: 0,
    speedKmH: t.baseSpeedKmH,
    faresNaira: 0,
    passengersDelivered: 0,
    isHumanCrew: false,
    currentStopName: 'Ikeja Along',
  }));
}

export function createCoopPassengerSeat(params: {
  seatIdx: number;
  currentZ: number;
  blockedByCargo?: boolean;
  forceChangeDrama?: boolean;
  nowMs?: number;
}): CoopPassengerSeatState {
  const nowMs = params.nowMs ?? Date.now();
  const aheadStops = COOP_CORRIDOR_STOPS.filter((s) => s.z > params.currentZ + 220);
  const dest =
    aheadStops.length > 0
      ? aheadStops[Math.min(aheadStops.length - 1, Math.floor(Math.random() * Math.min(4, aheadStops.length)))]
      : COOP_CORRIDOR_STOPS[COOP_CORRIDOR_STOPS.length - 1];

  const fareOptions = [350, 450, 500, 600, 750, 800, 900];
  const baseFare = dest.baseFare || fareOptions[params.seatIdx % fareOptions.length];
  const needsChange = params.forceChangeDrama ?? (Math.random() < 0.34);
  const changeAmt = needsChange ? Math.max(200, 1000 - baseFare) : 0;

  return {
    id: `cpax-${nowMs}-${params.seatIdx}-${Math.random().toString(36).slice(2, 6)}`,
    seatIdx: params.seatIdx,
    name: LAGOS_PAX_NAMES[(params.seatIdx + Math.floor(Math.random() * 5)) % LAGOS_PAX_NAMES.length],
    destStopUid: dest.uid,
    destStopName: dest.shortName,
    fareNaira: baseFare,
    paid: false,
    needsChangeDrama: needsChange,
    changeAmountNaira: changeAmt,
    blockedByCargo: Boolean(params.blockedByCargo),
    mood: 'HAPPY',
    patience: 88,
    boardedAtMs: nowMs,
  };
}

export function createInitialCabinPassengers(currentZ: number): CoopPassengerSeatState[] {
  const now = Date.now();
  // Start with 6 seated passengers inside the Danfo so the Conductor cabin view is immediately lively!
  return [0, 1, 2, 3, 4, 5].map((seatIdx) =>
    createCoopPassengerSeat({
      seatIdx,
      currentZ,
      blockedByCargo: seatIdx === 4, // Seat 4 blocked by the Bespoke Aso-Ebi bundle in the aisle!
      forceChangeDrama: seatIdx === 1 || seatIdx === 4,
      nowMs: now - seatIdx * 400,
    })
  );
}

export function computeCoopRatings(crew: CoopCrewState): {
  driverRating: number;
  conductorRating: number;
} {
  const driverBase = 3.8 + crew.smoothStopsCount * 0.28 - crew.harshIncidentsCount * 0.35 + (crew.passengerSatisfaction - 65) / 60;
  const driverRating = Math.max(1.5, Math.min(5.0, Number(driverBase.toFixed(1))));

  const totalInteractions = Math.max(1, crew.collectedCount + crew.unpaidFleeCount);
  const collectRatio = crew.collectedCount / totalInteractions;
  const conductorBase = 3.4 + collectRatio * 1.1 + Math.min(0.6, crew.shoutScore * 0.04) - crew.unpaidFleeCount * 0.25;
  const conductorRating = Math.max(1.5, Math.min(5.0, Number(conductorBase.toFixed(1))));

  return { driverRating, conductorRating };
}

export function buildMatchResult(params: {
  crew: CoopCrewState;
  rivals: CoopRivalCrewState[];
  otherHumanCrews?: CoopCrewState[];
  winReason: 'TARGET_15000' | 'TIME_EXPIRED';
  durationSec: number;
  targetNaira: number;
}): CoopMatchResult {
  const standings: CoopStandingEntry[] = [
    {
      crewId: params.crew.crewId,
      crewName: params.crew.crewName,
      driverName: params.crew.driverName,
      conductorName: params.crew.conductorName,
      faresNaira: Math.round(params.crew.faresNaira),
      passengersDelivered: params.crew.passengersDelivered,
      isPlayerCrew: true,
      isHumanCrew: true,
    },
    ...(params.otherHumanCrews || [])
      .filter((c) => c.crewId !== params.crew.crewId)
      .map((c) => ({
        crewId: c.crewId,
        crewName: c.crewName,
        driverName: c.driverName,
        conductorName: c.conductorName,
        faresNaira: Math.round(c.faresNaira),
        passengersDelivered: c.passengersDelivered,
        isPlayerCrew: false,
        isHumanCrew: true,
      })),
    ...params.rivals.map((r) => ({
      crewId: r.crewId,
      crewName: r.crewName,
      driverName: r.driverName,
      conductorName: r.conductorName,
      faresNaira: Math.round(r.faresNaira),
      passengersDelivered: r.passengersDelivered,
      isPlayerCrew: false,
      isHumanCrew: r.isHumanCrew,
    })),
  ].sort((a, b) => b.faresNaira - a.faresNaira || b.passengersDelivered - a.passengersDelivered);

  const winner = standings[0];
  const { driverRating, conductorRating } = computeCoopRatings(params.crew);
  const rankIdx = standings.findIndex((s) => s.isPlayerCrew);
  const winBonus = rankIdx === 0 ? 2500 : rankIdx === 1 ? 1000 : 400;
  const playerShareNaira = Math.round(params.crew.faresNaira * 0.55 + winBonus);

  return {
    winnerCrewId: winner?.crewId || params.crew.crewId,
    winnerCrewName: winner?.crewName || params.crew.crewName,
    winReason: params.winReason,
    durationSec: params.durationSec,
    targetNaira: params.targetNaira,
    standings,
    driverRating,
    conductorRating,
    smoothStopsCount: params.crew.smoothStopsCount,
    harshIncidentsCount: params.crew.harshIncidentsCount,
    collectedCount: params.crew.collectedCount,
    unpaidFleeCount: params.crew.unpaidFleeCount,
    playerShareNaira,
  };
}

interface CoopStoreState {
  active: boolean;
  source: 'OFFLINE_AI' | 'ONLINE_SOCKET';
  role: CoopRole;
  crewId: string | null;
  playerName: string;
  busId: string;
  colorHex: string;
  snapshot: CoopRoomSnapshot | null;
  highlightedPassengerId: string | null;
  activeChangeModalPassengerId: string | null;
  shoutToast: { text: string; delta: number; id: number } | null;
  lastClearedNurtwStopZ: number | null;
  startOfflineCoopMatch: (params: {
    role: CoopRole;
    playerName: string;
    crewName?: string;
    busId?: string;
    colorHex?: string;
  }) => void;
  setOnlineCoopSnapshot: (params: {
    snapshot: CoopRoomSnapshot;
    crewId: string;
    role: CoopRole;
    playerName: string;
  }) => void;
  exitCoopMatch: () => void;
  setConductorSpot: (spot: CoopConductorSpot) => void;
  triggerShoutRoute: () => { ok: boolean; msg: string; boardedCount: number };
  collectPassengerFare: (passengerId: string) => {
    status: 'COLLECTED' | 'NEEDS_CHANGE' | 'BLOCKED_BY_CARGO' | 'NOT_FOUND';
    passenger?: CoopPassengerSeatState;
    amount?: number;
  };
  resolvePassengerChange: (passengerId: string, chosenChange: number) => { ok: boolean; exact: boolean; deltaNaira: number; msg: string };
  clearAisleCargo: () => { ok: boolean; msg: string };
  handleNurtwDefense: (mode: 'SHOW_TICKET' | 'PAY_AGBERO') => { ok: boolean; msg: string; cost: number };
  tickOfflineSimulation: (dt: number, driverState?: {
    x: number;
    z: number;
    headingYaw: number;
    speedKmH: number;
    doorOpen: boolean;
    nearStopUid: string | null;
    nearStopName: string | null;
    smoothStopBonusActive: boolean;
    harshIncidentDelta: number;
    smoothStopDelta: number;
    nurtwAlertStopName: string | null;
  }) => void;
  dismissActiveChangeModal: () => void;
}

const processedNurtwZonesOffline = new Set<number>();

export const useCoopMatchStore = create<CoopStoreState>((set, get) => ({
  active: false,
  source: 'OFFLINE_AI',
  role: 'CONDUCTOR',
  crewId: null,
  playerName: 'Captain',
  busId: 'RUSTIC_VAN',
  colorHex: '#facc15',
  snapshot: null,
  highlightedPassengerId: null,
  activeChangeModalPassengerId: null,
  shoutToast: null,
  lastClearedNurtwStopZ: null,

  startOfflineCoopMatch: ({ role, playerName, crewName, busId, colorHex }) => {
    processedNurtwZonesOffline.clear();
    const crewId = `coop-crew-${Date.now()}`;
    const safeName = (playerName || 'Captain').trim().slice(0, 22) || 'Captain';
    const safeBus = busId && busId !== 'KEKE_NAPEP' ? busId : 'RUSTIC_VAN';
    const startZ = 20;
    const initialPax = createInitialCabinPassengers(startZ);

    const crew: CoopCrewState = {
      crewId,
      crewName: (crewName || `${safeName} Express Crew`).trim().slice(0, 28),
      busId: safeBus,
      driverPlayerId: role === 'DRIVER' ? 'local-player' : 'ai-driver',
      driverName: role === 'DRIVER' ? safeName : 'Chuks (AI Pilot)',
      driverIsAi: role !== 'DRIVER',
      conductorPlayerId: role === 'CONDUCTOR' ? 'local-player' : 'ai-conductor',
      conductorName: role === 'CONDUCTOR' ? safeName : 'Tunde (AI Conductor)',
      conductorIsAi: role !== 'CONDUCTOR',
      colorHex: colorHex || '#facc15',
      x: -10.5,
      z: startZ,
      headingYaw: 0,
      speedKmH: role === 'CONDUCTOR' ? 38 : 0,
      doorOpen: true,
      conductorSpot: role === 'CONDUCTOR' ? 'AISLE' : 'DOORWAY',
      faresNaira: 0,
      passengersDelivered: 0,
      smoothStopsCount: 0,
      harshIncidentsCount: 0,
      passengerSatisfaction: 92,
      shoutScore: 0,
      collectedCount: 0,
      unpaidFleeCount: 0,
      ticketPaid: true, // Crew starts with union ticket unless checkpoint challenges it!
      aisleCargoCleared: false,
      aisleCargoTitle: AISLE_CARGO_TITLES[0],
      passengers: initialPax,
      nearStopUid: null,
      nearStopName: null,
      smoothStopBonusActive: false,
      nurtwAlertActive: false,
      nurtwStopName: null,
      shoutPromptActive: false,
      shoutPromptText: 'Oshodi! Ikeja! Enter with your change!',
    };

    const snapshot: CoopRoomSnapshot = {
      serverId: 'offline-coop',
      matchStatus: 'ACTIVE',
      targetFaresNaira: COOP_TARGET_FARES_NAIRA,
      durationSeconds: COOP_MATCH_DURATION_SEC,
      timeRemainingSec: COOP_MATCH_DURATION_SEC,
      startedAtMs: Date.now(),
      crews: [crew],
      rivals: createInitialRivals(),
      result: null,
    };

    set({
      active: true,
      source: 'OFFLINE_AI',
      role,
      crewId,
      playerName: safeName,
      busId: safeBus,
      colorHex: colorHex || '#facc15',
      snapshot,
      activeChangeModalPassengerId: null,
      shoutToast: null,
      lastClearedNurtwStopZ: null,
    });
  },

  setOnlineCoopSnapshot: ({ snapshot, crewId, role, playerName }) => {
    set({
      active: true,
      source: 'ONLINE_SOCKET',
      role,
      crewId,
      playerName,
      snapshot,
    });
  },

  exitCoopMatch: () => {
    processedNurtwZonesOffline.clear();
    set({
      active: false,
      crewId: null,
      snapshot: null,
      activeChangeModalPassengerId: null,
      shoutToast: null,
      lastClearedNurtwStopZ: null,
    });
  },

  setConductorSpot: (spot) => {
    const { snapshot, crewId, source } = get();
    if (!snapshot || !crewId || source !== 'OFFLINE_AI') return;
    const nextCrews = snapshot.crews.map((c) =>
      c.crewId === crewId ? { ...c, conductorSpot: spot } : c
    );
    set({ snapshot: { ...snapshot, crews: nextCrews } });
  },

  triggerShoutRoute: () => {
    const { snapshot, crewId, source } = get();
    if (!snapshot || !crewId) return { ok: false, msg: 'No active crew.', boardedCount: 0 };
    const crew = snapshot.crews.find((c) => c.crewId === crewId);
    if (!crew) return { ok: false, msg: 'Crew missing.', boardedCount: 0 };

    if (crew.conductorSpot !== 'DOORWAY') {
      return {
        ok: false,
        msg: 'Step to the SIDE DOOR first to shout route & call commuters!',
        boardedCount: 0,
      };
    }

    if (source !== 'OFFLINE_AI') {
      return { ok: true, msg: 'Route shouted!', boardedCount: 0 };
    }

    const nearStop = crew.nearStopName || 'Bus Stop';
    const freeSeats: number[] = [];
    const occupied = new Set(crew.passengers.map((p) => p.seatIdx));
    for (let s = 0; s < 12; s++) {
      if (!occupied.has(s)) freeSeats.push(s);
    }

    let boardedCount = 0;
    const added: CoopPassengerSeatState[] = [];
    const wantToPull = crew.smoothStopBonusActive || crew.nearStopUid ? 2 : 1;
    for (let i = 0; i < Math.min(wantToPull, freeSeats.length); i++) {
      const seatIdx = freeSeats[i];
      added.push(
        createCoopPassengerSeat({
          seatIdx,
          currentZ: crew.z,
          blockedByCargo: !crew.aisleCargoCleared && seatIdx >= 4 && Math.random() < 0.4,
        })
      );
      boardedCount++;
    }

    const shoutBonus = boardedCount > 0 ? 150 * boardedCount : 75;
    const nextCrew: CoopCrewState = {
      ...crew,
      shoutScore: crew.shoutScore + (boardedCount > 0 ? 3 : 1),
      faresNaira: crew.faresNaira + shoutBonus,
      passengers: [...crew.passengers, ...added],
      shoutPromptText: `${nearStop.split(' ')[0].toUpperCase()}! ENTER WITH YOUR CHANGE!`,
    };

    const nextCrews = snapshot.crews.map((c) => (c.crewId === crewId ? nextCrew : c));
    set({
      snapshot: { ...snapshot, crews: nextCrews },
      shoutToast: {
        text:
          boardedCount > 0
            ? `📢 "${nextCrew.shoutPromptText}" +${boardedCount} commuters pulled in! (+₦${shoutBonus})`
            : `📢 "${nextCrew.shoutPromptText}" Hustle boost +₦${shoutBonus}!`,
        delta: shoutBonus,
        id: Date.now(),
      },
    });

    return {
      ok: true,
      msg: boardedCount > 0 ? `Pulled ${boardedCount} commuter(s)!` : 'Route call echoed down the bay!',
      boardedCount,
    };
  },

  collectPassengerFare: (passengerId) => {
    const { snapshot, crewId, source } = get();
    if (!snapshot || !crewId) return { status: 'NOT_FOUND' };
    const crew = snapshot.crews.find((c) => c.crewId === crewId);
    if (!crew) return { status: 'NOT_FOUND' };

    const pax = crew.passengers.find((p) => p.id === passengerId);
    if (!pax || pax.paid) return { status: 'NOT_FOUND' };

    if (pax.blockedByCargo && !crew.aisleCargoCleared) {
      return { status: 'BLOCKED_BY_CARGO', passenger: pax };
    }

    if (pax.needsChangeDrama) {
      if (source === 'OFFLINE_AI') {
        set({ activeChangeModalPassengerId: pax.id });
      }
      return { status: 'NEEDS_CHANGE', passenger: pax };
    }

    if (source !== 'OFFLINE_AI') {
      return { status: 'COLLECTED', passenger: pax, amount: pax.fareNaira };
    }

    const tip = pax.mood === 'HAPPY' ? 50 : 0;
    const earned = pax.fareNaira + tip;
    const nextPaxList = crew.passengers.map((p) =>
      p.id === passengerId ? { ...p, paid: true, mood: 'HAPPY' as const } : p
    );

    const nextCrew: CoopCrewState = {
      ...crew,
      conductorSpot: 'AISLE',
      faresNaira: crew.faresNaira + earned,
      collectedCount: crew.collectedCount + 1,
      passengers: nextPaxList,
    };

    const nextCrews = snapshot.crews.map((c) => (c.crewId === crewId ? nextCrew : c));
    set({ snapshot: { ...snapshot, crews: nextCrews } });
    return { status: 'COLLECTED', passenger: pax, amount: earned };
  },

  resolvePassengerChange: (passengerId, chosenChange) => {
    const { snapshot, crewId, source } = get();
    if (!snapshot || !crewId) return { ok: false, exact: false, deltaNaira: 0, msg: 'No active crew' };
    const crew = snapshot.crews.find((c) => c.crewId === crewId);
    if (!crew) return { ok: false, exact: false, deltaNaira: 0, msg: 'No active crew' };
    const pax = crew.passengers.find((p) => p.id === passengerId);
    if (!pax) return { ok: false, exact: false, deltaNaira: 0, msg: 'Passenger left seat' };

    if (source !== 'OFFLINE_AI') {
      set({ activeChangeModalPassengerId: null });
      return { ok: true, exact: true, deltaNaira: pax.fareNaira, msg: 'Change sent!' };
    }

    const exact = chosenChange === pax.changeAmountNaira;
    const bonus = exact ? 150 : 0;
    const earned = pax.fareNaira + bonus;
    const nextSatisfaction = exact
      ? Math.min(100, crew.passengerSatisfaction + 2)
      : Math.max(25, crew.passengerSatisfaction - 6);

    const nextPaxList = crew.passengers.map((p) =>
      p.id === passengerId
        ? {
            ...p,
            paid: true,
            needsChangeDrama: false,
            mood: exact ? ('HAPPY' as const) : ('ANNOYED' as const),
          }
        : p
    );

    const nextCrew: CoopCrewState = {
      ...crew,
      conductorSpot: 'AISLE',
      faresNaira: crew.faresNaira + earned,
      collectedCount: crew.collectedCount + 1,
      passengerSatisfaction: nextSatisfaction,
      passengers: nextPaxList,
    };

    const nextCrews = snapshot.crews.map((c) => (c.crewId === crewId ? nextCrew : c));
    set({
      snapshot: { ...snapshot, crews: nextCrews },
      activeChangeModalPassengerId: null,
    });

    return {
      ok: true,
      exact,
      deltaNaira: earned,
      msg: exact
        ? `Exact ₦${chosenChange} change given to ${pax.name}! +₦${earned} (incl. +₦150 speed tip)`
        : `Wrong change for ${pax.name} (wanted ₦${pax.changeAmountNaira}) — collected ₦${earned} after argument!`,
    };
  },

  clearAisleCargo: () => {
    const { snapshot, crewId, source } = get();
    if (!snapshot || !crewId) return { ok: false, msg: 'No active crew' };
    const crew = snapshot.crews.find((c) => c.crewId === crewId);
    if (!crew) return { ok: false, msg: 'No active crew' };
    if (crew.aisleCargoCleared) return { ok: true, msg: 'Aisle already clear!' };

    if (source !== 'OFFLINE_AI') {
      return { ok: true, msg: 'Clearing aisle bundle...' };
    }

    const nextPax = crew.passengers.map((p) => ({ ...p, blockedByCargo: false }));
    const nextCrew: CoopCrewState = {
      ...crew,
      conductorSpot: 'AISLE',
      aisleCargoCleared: true,
      faresNaira: crew.faresNaira + 200,
      passengers: nextPax,
    };
    const nextCrews = snapshot.crews.map((c) => (c.crewId === crewId ? nextCrew : c));
    set({ snapshot: { ...snapshot, crews: nextCrews } });
    return { ok: true, msg: `Moved ${crew.aisleCargoTitle} under bench! +₦200 tip & aisle cleared!` };
  },

  handleNurtwDefense: (mode) => {
    const { snapshot, crewId, source } = get();
    if (!snapshot || !crewId) return { ok: false, msg: 'No active crew', cost: 0 };
    const crew = snapshot.crews.find((c) => c.crewId === crewId);
    if (!crew) return { ok: false, msg: 'No active crew', cost: 0 };

    if (crew.conductorSpot !== 'DOORWAY') {
      return { ok: false, msg: 'Move to the DOORWAY first to face the NURTW Agbero!', cost: 0 };
    }

    if (source !== 'OFFLINE_AI') {
      return { ok: true, msg: 'Handled union officer!', cost: 0 };
    }

    const cost = mode === 'SHOW_TICKET' ? 0 : 400;
    const bonus = mode === 'SHOW_TICKET' ? 250 : 0;
    const nextCrew: CoopCrewState = {
      ...crew,
      ticketPaid: true,
      nurtwAlertActive: false,
      nurtwStopName: null,
      faresNaira: Math.max(0, crew.faresNaira - cost + bonus),
    };
    const nextCrews = snapshot.crews.map((c) => (c.crewId === crewId ? nextCrew : c));
    set({ snapshot: { ...snapshot, crews: nextCrews } });
    return {
      ok: true,
      cost,
      msg:
        mode === 'SHOW_TICKET'
          ? '🎫 Flashed TICKET: PAID from doorway! NURTW waived the bus straight through (+₦250 Speed Bonus)!'
          : '💵 Tossed ₦400 Agbero settlement from the doorway — kept rolling without stopping!',
    };
  },

  tickOfflineSimulation: (dt, driverState) => {
    const { active, source, crewId, snapshot } = get();
    if (!active || source !== 'OFFLINE_AI' || !snapshot || !crewId) return;
    if (snapshot.matchStatus !== 'ACTIVE') return;

    const crew = snapshot.crews.find((c) => c.crewId === crewId);
    if (!crew) return;

    const nowMs = Date.now();
    const clampedDt = Math.min(0.25, Math.max(0.01, dt));
    const nextTimeRemaining = Math.max(0, snapshot.timeRemainingSec - clampedDt);

    let nextCrew: CoopCrewState = {
      ...crew,
      x: driverState?.x ?? crew.x,
      z: driverState?.z ?? crew.z,
      headingYaw: driverState?.headingYaw ?? crew.headingYaw,
      speedKmH: driverState?.speedKmH ?? crew.speedKmH,
      doorOpen: driverState?.doorOpen ?? crew.doorOpen,
      nearStopUid: driverState?.nearStopUid ?? null,
      nearStopName: driverState?.nearStopName ?? null,
      smoothStopBonusActive: Boolean(driverState?.smoothStopBonusActive),
      smoothStopsCount: crew.smoothStopsCount + (driverState?.smoothStopDelta || 0),
      harshIncidentsCount: crew.harshIncidentsCount + (driverState?.harshIncidentDelta || 0),
    };

    if (driverState?.harshIncidentDelta && driverState.harshIncidentDelta > 0) {
      nextCrew.passengerSatisfaction = Math.max(20, nextCrew.passengerSatisfaction - 8);
    } else if (driverState?.smoothStopDelta && driverState.smoothStopDelta > 0) {
      nextCrew.passengerSatisfaction = Math.min(100, nextCrew.passengerSatisfaction + 5);
    }

    // Trigger NURTW Agbero doorway defense alert when passing enforcer zones along the corridor
    for (const zMark of COOP_NURTW_CHECKPOINT_ZS) {
      if (!processedNurtwZonesOffline.has(zMark) && Math.abs(nextCrew.z - zMark) < 42) {
        processedNurtwZonesOffline.add(zMark);
        const stopObj = COOP_CORRIDOR_STOPS.find((s) => Math.abs(s.z - zMark) < 80);
        nextCrew.nurtwAlertActive = true;
        nextCrew.nurtwStopName = stopObj?.shortName || 'Oshodi Union Post';
        break;
      }
    }

    // Update passenger mood & check destination drops (unpaid passengers jump off!)
    const remainingPax: CoopPassengerSeatState[] = [];
    let droppedPaidCount = 0;
    let unpaidFlee = 0;

    for (const p of nextCrew.passengers) {
      const destStop = COOP_CORRIDOR_STOPS.find((s) => s.uid === p.destStopUid);
      const reachedDest = destStop ? nextCrew.z >= destStop.z - 25 : false;
      const ageSec = (nowMs - p.boardedAtMs) / 1000;

      let nextPatience = p.patience;
      if (!p.paid) {
        nextPatience = Math.max(0, nextPatience - clampedDt * (nextCrew.harshIncidentsCount > 0 ? 1.8 : 1.1));
      }
      const nextMood =
        nextCrew.passengerSatisfaction < 55 || nextPatience < 35
          ? ('ANNOYED' as const)
          : !p.paid && (ageSec > 18 || nextPatience < 65)
            ? ('IMPATIENT' as const)
            : ('HAPPY' as const);

      if (reachedDest) {
        if (p.paid) {
          droppedPaidCount++;
        } else {
          unpaidFlee++;
        }
        continue;
      }

      remainingPax.push({
        ...p,
        patience: nextPatience,
        mood: nextMood,
      });
    }

    nextCrew.passengers = remainingPax;
    nextCrew.passengersDelivered += droppedPaidCount;
    nextCrew.unpaidFleeCount += unpaidFlee;

    // Auto-refill commuters at stops or when cabin dips below 5 passengers
    const occupiedSeats = new Set(nextCrew.passengers.map((p) => p.seatIdx));
    const shouldBoardAtStop = Boolean(nextCrew.nearStopUid && nextCrew.speedKmH < 22);
    const desiredMin = shouldBoardAtStop ? 9 : 6;
    if (nextCrew.passengers.length < desiredMin) {
      const boardProb = shouldBoardAtStop
        ? (nextCrew.smoothStopBonusActive ? 2.8 : 1.6) * clampedDt
        : 0.45 * clampedDt;
      if (Math.random() < boardProb) {
        for (let s = 0; s < 12; s++) {
          if (!occupiedSeats.has(s)) {
            nextCrew.passengers.push(
              createCoopPassengerSeat({
                seatIdx: s,
                currentZ: nextCrew.z,
                blockedByCargo: !nextCrew.aisleCargoCleared && s === 4,
                nowMs,
              })
            );
            break;
          }
        }
      }
    }

    // If Player is DRIVER, AI Conductor automatically handles fares, aisle cargo, and NURTW!
    if (get().role === 'DRIVER') {
      if (!nextCrew.aisleCargoCleared && Math.random() < clampedDt * 0.14) {
        nextCrew.aisleCargoCleared = true;
        nextCrew.passengers = nextCrew.passengers.map((p) => ({ ...p, blockedByCargo: false }));
      }
      if (nextCrew.nurtwAlertActive && Math.random() < clampedDt * 0.9) {
        nextCrew.conductorSpot = 'DOORWAY';
        nextCrew.nurtwAlertActive = false;
        nextCrew.nurtwStopName = null;
        nextCrew.faresNaira += 150;
      }
      const aiCollectChance = (nextCrew.smoothStopBonusActive ? 0.95 : 0.45) * clampedDt;
      if (Math.random() < aiCollectChance) {
        const targetPax = nextCrew.passengers.find((p) => !p.paid && (!p.blockedByCargo || nextCrew.aisleCargoCleared));
        if (targetPax) {
          targetPax.paid = true;
          targetPax.needsChangeDrama = false;
          targetPax.mood = 'HAPPY';
          nextCrew.faresNaira += targetPax.fareNaira;
          nextCrew.collectedCount += 1;
          nextCrew.conductorSpot = 'AISLE';
        }
      }
      if (nextCrew.nearStopUid && Math.random() < clampedDt * 0.7) {
        nextCrew.conductorSpot = 'DOORWAY';
        nextCrew.shoutScore += 1;
        nextCrew.faresNaira += nextCrew.smoothStopBonusActive ? 180 : 90;
      }
    }

    // Toggle doorway Shout Prompt when near a bus stop
    nextCrew.shoutPromptActive = Boolean(nextCrew.nearStopUid || nextCrew.speedKmH < 24);
    if (nextCrew.nearStopName) {
      const shortStop = nextCrew.nearStopName.split(' ')[0].toUpperCase();
      nextCrew.shoutPromptText = `${shortStop}! ${shortStop}! Enter with your change!`;
    }

    // Advance the 3 AI Rival Crews smoothly along the Lagos corridor
    const nextRivals: CoopRivalCrewState[] = snapshot.rivals.map((r, idx) => {
      const tpl = RIVAL_CREW_TEMPLATES[idx] || RIVAL_CREW_TEMPLATES[0];
      const wave = Math.sin(nowMs * 0.0007 + idx * 2.1);
      const speedKmH = Math.max(24, Math.min(76, tpl.baseSpeedKmH + wave * 14));
      const speedMps = speedKmH / 3.6;
      let nextZ = r.z + speedMps * clampedDt * 0.72;
      if (nextZ > 5650) nextZ = 80;
      const stopNear = COOP_CORRIDOR_STOPS.reduce((best, s) =>
        Math.abs(s.z - nextZ) < Math.abs(best.z - nextZ) ? s : best
      );
      const fareTick = (tpl.earningRatePerSec + (wave > 0.35 ? 16 : 0)) * clampedDt;
      const nextFares = r.faresNaira + fareTick;
      const prevDeliveredBucket = Math.floor(r.faresNaira / 520);
      const nextDeliveredBucket = Math.floor(nextFares / 520);
      return {
        ...r,
        z: nextZ,
        speedKmH: Math.round(speedKmH),
        faresNaira: Math.round(nextFares),
        passengersDelivered: r.passengersDelivered + Math.max(0, nextDeliveredBucket - prevDeliveredBucket),
        currentStopName: stopNear.shortName,
      };
    });

    // Check ₦15,000 target or 5-minute timer expiration
    const anyoneHitTarget =
      nextCrew.faresNaira >= snapshot.targetFaresNaira ||
      nextRivals.some((r) => r.faresNaira >= snapshot.targetFaresNaira);
    const timeUp = nextTimeRemaining <= 0;

    let matchStatus: CoopMatchStatus = snapshot.matchStatus;
    let result = snapshot.result;
    if (anyoneHitTarget || timeUp) {
      matchStatus = 'FINISHED';
      result = buildMatchResult({
        crew: nextCrew,
        rivals: nextRivals,
        winReason: anyoneHitTarget ? 'TARGET_15000' : 'TIME_EXPIRED',
        durationSec: Math.round(snapshot.durationSeconds - nextTimeRemaining),
        targetNaira: snapshot.targetFaresNaira,
      });
    }

    set({
      snapshot: {
        ...snapshot,
        matchStatus,
        timeRemainingSec: nextTimeRemaining,
        crews: [nextCrew],
        rivals: nextRivals,
        result,
      },
    });
  },

  dismissActiveChangeModal: () => set({ activeChangeModalPassengerId: null }),
}));
