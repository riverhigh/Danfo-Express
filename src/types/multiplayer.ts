export type MultiplayerCompetitionMode = 'RACE' | 'HIGHEST_FARES' | 'TOTAL_TRIPS';

export interface MultiplayerServerSummary {
  id: string;
  index: number;
  name: string;
  route: string;
  code: string;
  mode: MultiplayerCompetitionMode;
  maxPlayers: number;
  playerCount: number;
  raceActive: boolean;
  raceRound: number;
  raceTargetMeters: number;
  raceStartedAtMs: number | null;
  topDriverName: string | null;
  topFaresNaira: number;
  topTripsCount: number;
}

export interface MultiplayerPlayerState {
  playerId: string;
  name: string;
  phoneNumber?: string;
  busId: string;
  colorHex: string;
  placeName: string;
  x: number;
  z: number;
  headingYaw: number;
  speedKmH: number;
  distanceMeters: number;
  faresCollected: number;
  tripsCompleted: number;
  passengersDelivered: number;
  raceProgressMeters: number;
  raceFinishedAtMs: number | null;
  raceRank: number | null;
  joinedAtMs: number;
  updatedAtMs: number;
}

export type MultiplayerInteractionKind =
  | 'WAVE_HONK'
  | 'CHALLENGE_SPRINT'
  | 'CHALLENGE_FARES'
  | 'TIP_NAIRA'
  | 'CHEER';

export interface MultiplayerInteractionEvent {
  id: string;
  serverId: string;
  fromPlayerId: string;
  fromName: string;
  toPlayerId: string;
  toName: string;
  kind: MultiplayerInteractionKind;
  amountNaira?: number;
  placeName: string;
  time: string;
}

export interface MultiplayerChatMessage {
  id: string;
  serverId: string;
  playerId: string;
  sender: string;
  text: string;
  time: string;
  isSystem?: boolean;
}

export interface MultiplayerStopState {
  uid: string;
  name: string;
  waitingCount: number;
  cleared: boolean;
  respawnAtMs: number | null;
  lastClaimedByPlayerId?: string | null;
  lastClaimedByName?: string | null;
}

export interface StopClaimedEvent {
  serverId: string;
  stopUid: string;
  stopName: string;
  claimedByPlayerId: string;
  claimedByName: string;
  countTaken: number;
  remainingCount: number;
}

export interface MultiplayerRoomSnapshot {
  server: MultiplayerServerSummary;
  players: MultiplayerPlayerState[];
  chat: MultiplayerChatMessage[];
  stops: MultiplayerStopState[];
}

export interface JoinServerPayload {
  serverId: string;
  playerName: string;
  phoneNumber?: string;
  busId: string;
  colorHex?: string;
  placeName?: string;
  mode?: MultiplayerCompetitionMode;
}

export interface JoinServerAck {
  ok: boolean;
  error?: string;
  playerId?: string;
  snapshot?: MultiplayerRoomSnapshot;
}

export interface PhoneLookupAck {
  ok: boolean;
  found: boolean;
  player?: {
    playerId: string;
    name: string;
    phoneNumber: string;
    serverId: string;
    serverName: string;
    busId: string;
    placeName: string;
  };
  error?: string;
}

export interface MultiplayerDirectSmsEvent {
  id: string;
  fromPlayerId: string;
  fromName: string;
  fromPhone: string;
  toPhone: string;
  text: string;
  time: string;
}

export interface MultiplayerPhoneTransferEvent {
  id: string;
  fromPlayerId: string;
  fromName: string;
  fromPhone: string;
  toPhone: string;
  amountNaira: number;
  time: string;
}

export interface MultiplayerPhoneCoopInviteEvent {
  id: string;
  fromPlayerId: string;
  fromName: string;
  fromPhone: string;
  toPhone: string;
  serverId: string;
  serverName: string;
  inviteKind: 'COOP_RUN' | 'LAGOS_SPACE';
  time: string;
}

export interface PlayerTelemetryPayload {
  x: number;
  z: number;
  headingYaw: number;
  speedKmH: number;
  distanceMeters: number;
  faresCollected: number;
  tripsCompleted: number;
  passengersDelivered: number;
  placeName?: string;
}

export type CoopRole = 'DRIVER' | 'CONDUCTOR';
export type CoopConductorSpot = 'DOORWAY' | 'AISLE';
export type CoopPassengerMood = 'HAPPY' | 'IMPATIENT' | 'ANNOYED';
export type CoopMatchStatus = 'LOBBY' | 'ACTIVE' | 'FINISHED';

export interface CoopPassengerSeatState {
  id: string;
  seatIdx: number;
  name: string;
  destStopUid: string;
  destStopName: string;
  fareNaira: number;
  paid: boolean;
  needsChangeDrama: boolean;
  changeAmountNaira: number;
  blockedByCargo: boolean;
  mood: CoopPassengerMood;
  patience: number;
  boardedAtMs: number;
}

export interface CoopRivalCrewState {
  crewId: string;
  crewName: string;
  driverName: string;
  conductorName: string;
  colorHex: string;
  busId: string;
  x: number;
  z: number;
  headingYaw: number;
  speedKmH: number;
  faresNaira: number;
  passengersDelivered: number;
  isHumanCrew: boolean;
  currentStopName: string;
}

export interface CoopCrewState {
  crewId: string;
  crewName: string;
  busId: string;
  driverPlayerId: string | null;
  driverName: string;
  driverIsAi: boolean;
  conductorPlayerId: string | null;
  conductorName: string;
  conductorIsAi: boolean;
  colorHex: string;
  x: number;
  z: number;
  headingYaw: number;
  speedKmH: number;
  doorOpen: boolean;
  conductorSpot: CoopConductorSpot;
  faresNaira: number;
  passengersDelivered: number;
  smoothStopsCount: number;
  harshIncidentsCount: number;
  passengerSatisfaction: number;
  shoutScore: number;
  collectedCount: number;
  unpaidFleeCount: number;
  ticketPaid: boolean;
  aisleCargoCleared: boolean;
  aisleCargoTitle: string;
  passengers: CoopPassengerSeatState[];
  nearStopUid: string | null;
  nearStopName: string | null;
  smoothStopBonusActive: boolean;
  nurtwAlertActive: boolean;
  nurtwStopName: string | null;
  shoutPromptActive: boolean;
  shoutPromptText: string;
}

export interface CoopStandingEntry {
  crewId: string;
  crewName: string;
  driverName: string;
  conductorName: string;
  faresNaira: number;
  passengersDelivered: number;
  isPlayerCrew: boolean;
  isHumanCrew: boolean;
}

export interface CoopMatchResult {
  winnerCrewId: string;
  winnerCrewName: string;
  winReason: 'TARGET_15000' | 'TIME_EXPIRED';
  durationSec: number;
  targetNaira: number;
  standings: CoopStandingEntry[];
  driverRating: number;
  conductorRating: number;
  smoothStopsCount: number;
  harshIncidentsCount: number;
  collectedCount: number;
  unpaidFleeCount: number;
  playerShareNaira: number;
}

export interface CoopRoomSnapshot {
  serverId: string;
  matchStatus: CoopMatchStatus;
  targetFaresNaira: number;
  durationSeconds: number;
  timeRemainingSec: number;
  startedAtMs: number | null;
  crews: CoopCrewState[];
  rivals: CoopRivalCrewState[];
  result: CoopMatchResult | null;
}

export interface JoinCoopCrewPayload {
  serverId: string;
  crewId?: string;
  crewName?: string;
  playerName: string;
  role: CoopRole;
  busId?: string;
  colorHex?: string;
}

export interface JoinCoopCrewAck {
  ok: boolean;
  error?: string;
  playerId?: string;
  crewId?: string;
  role?: CoopRole;
  snapshot?: CoopRoomSnapshot;
}

export interface CoopDriverSyncPayload {
  crewId: string;
  x: number;
  z: number;
  headingYaw: number;
  speedKmH: number;
  doorOpen: boolean;
  nearStopUid: string | null;
  nearStopName: string | null;
  smoothStopBonusActive?: boolean;
  nurtwAlertActive?: boolean;
  nurtwStopName?: string | null;
  harshIncidentDelta?: number;
  smoothStopDelta?: number;
  faresDelta?: number;
  deliveredDelta?: number;
  passengers?: CoopPassengerSeatState[];
  aisleCargoCleared?: boolean;
  aisleCargoTitle?: string;
}

export interface CoopConductorActionPayload {
  eventId: string;
  crewId: string;
  kind:
    | 'SET_SPOT'
    | 'SHOUT_ROUTE'
    | 'COLLECT_FARE'
    | 'RESOLVE_CHANGE'
    | 'CLEAR_CARGO'
    | 'SHOW_TICKET'
    | 'PAY_AGBERO';
  spot?: CoopConductorSpot;
  passengerId?: string;
  changeChosenNaira?: number;
  stopUid?: string;
  stopName?: string;
}

