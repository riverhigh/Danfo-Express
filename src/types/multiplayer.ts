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

export interface MultiplayerChatMessage {
  id: string;
  serverId: string;
  playerId: string;
  sender: string;
  text: string;
  time: string;
  isSystem?: boolean;
}

export interface MultiplayerRoomSnapshot {
  server: MultiplayerServerSummary;
  players: MultiplayerPlayerState[];
  chat: MultiplayerChatMessage[];
}

export interface JoinServerPayload {
  serverId: string;
  playerName: string;
  busId: string;
  colorHex?: string;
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
}
