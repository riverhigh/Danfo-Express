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
