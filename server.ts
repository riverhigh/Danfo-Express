import http from 'http';
import fs from 'fs';
import path from 'path';
import zlib from 'zlib';
import express from 'express';
import { Server as SocketIOServer, Socket } from 'socket.io';
import type {
  CoopConductorActionPayload,
  CoopCrewState,
  CoopDriverSyncPayload,
  CoopMatchResult,
  CoopMatchStatus,
  CoopPassengerSeatState,
  CoopRivalCrewState,
  CoopRoomSnapshot,
  JoinCoopCrewAck,
  JoinCoopCrewPayload,
  JoinServerAck,
  JoinServerPayload,
  MultiplayerChatMessage,
  MultiplayerCompetitionMode,
  MultiplayerDirectSmsEvent,
  MultiplayerInteractionEvent,
  MultiplayerInteractionKind,
  MultiplayerPhoneCoopInviteEvent,
  MultiplayerPhoneTransferEvent,
  MultiplayerPlayerState,
  MultiplayerRoomSnapshot,
  MultiplayerServerSummary,
  MultiplayerStopState,
  PhoneLookupAck,
  PlayerTelemetryPayload,
  StopClaimedEvent,
} from './src/types/multiplayer.js';

function resolveListenPort(): number {
  const portArgIdx = process.argv.indexOf('--port');
  if (portArgIdx >= 0 && process.argv[portArgIdx + 1]) {
    const parsedArg = Number(process.argv[portArgIdx + 1]);
    if (Number.isFinite(parsedArg) && parsedArg > 0) return parsedArg;
  }
  const envPort = Number(process.env.PORT);
  const nginxPort = Number(process.env.NGINX_PORT);
  const defaultAppPort = Number(process.env.DEFAULT_APP_PORT);
  if (
    Number.isFinite(nginxPort) &&
    nginxPort > 0 &&
    envPort === nginxPort &&
    Number.isFinite(defaultAppPort) &&
    defaultAppPort > 0
  ) {
    return defaultAppPort;
  }
  return (Number.isFinite(envPort) && envPort > 0 ? envPort : 0) || defaultAppPort || 3000;
}

const PORT = resolveListenPort();
const MAX_PLAYERS_PER_SERVER = 30;
const TOTAL_SERVERS = 10;
const DEFAULT_RACE_TARGET_METERS = 5800;

interface ServerDefinition {
  id: string;
  index: number;
  name: string;
  route: string;
  code: string;
  defaultMode: MultiplayerCompetitionMode;
}

const SERVER_DEFINITIONS: ServerDefinition[] = [
  {
    id: 'server-1',
    index: 1,
    name: 'Oshodi Underbridge Express #01',
    route: 'Ikeja Along -> Maryland -> Oshodi -> CMS',
    code: 'EKO-01',
    defaultMode: 'RACE',
  },
  {
    id: 'server-2',
    index: 2,
    name: 'Third Mainland Sprint #02',
    route: 'Obalende -> Adeniji -> Lagos Island',
    code: 'EKO-02',
    defaultMode: 'RACE',
  },
  {
    id: 'server-3',
    index: 3,
    name: 'Yaba / Ojuelegba Rush #03',
    route: 'Palmgrove -> Jibowu -> Yaba -> Costain',
    code: 'EKO-03',
    defaultMode: 'HIGHEST_FARES',
  },
  {
    id: 'server-4',
    index: 4,
    name: 'Ikeja Along Turf War #04',
    route: 'Mangoro -> Ikeja Along -> Allen -> Maryland',
    code: 'EKO-04',
    defaultMode: 'TOTAL_TRIPS',
  },
  {
    id: 'server-5',
    index: 5,
    name: 'Lekki-Ajah Convoy #05',
    route: 'VI -> Lekki Toll Gate -> Chevron',
    code: 'EKO-05',
    defaultMode: 'HIGHEST_FARES',
  },
  {
    id: 'server-6',
    index: 6,
    name: 'Mushin Olosa Hustle #06',
    route: 'Idi-Oro -> Mushin -> Fadeyi -> Onipanu',
    code: 'EKO-06',
    defaultMode: 'TOTAL_TRIPS',
  },
  {
    id: 'server-7',
    index: 7,
    name: 'Mile 12 Market Run #07',
    route: 'Ketu -> Mile 12 -> Ojota -> Anthony',
    code: 'EKO-07',
    defaultMode: 'HIGHEST_FARES',
  },
  {
    id: 'server-8',
    index: 8,
    name: 'Costain / Stadium Express #08',
    route: 'Surulere -> National Stadium -> Costain',
    code: 'EKO-08',
    defaultMode: 'RACE',
  },
  {
    id: 'server-9',
    index: 9,
    name: 'Midnight Danfo Showdown #09',
    route: 'Allen -> Opebi -> Third Mainland Night',
    code: 'EKO-09',
    defaultMode: 'RACE',
  },
  {
    id: 'server-10',
    index: 10,
    name: 'EKO Grand Championship #10',
    route: 'Full Lagos Corridor All-Stars',
    code: 'EKO-10',
    defaultMode: 'HIGHEST_FARES',
  },
];

interface CoopRoomState {
  matchStatus: CoopMatchStatus;
  targetFaresNaira: number;
  durationSeconds: number;
  startedAtMs: number | null;
  crews: Map<string, CoopCrewState>;
  rivals: CoopRivalCrewState[];
  processedEventIds: Set<string>;
  result: CoopMatchResult | null;
  dirty: boolean;
}

interface RoomState {
  def: ServerDefinition;
  mode: MultiplayerCompetitionMode;
  raceActive: boolean;
  raceRound: number;
  raceTargetMeters: number;
  raceStartedAtMs: number | null;
  raceBaselineDistance: Map<string, number>;
  players: Map<string, MultiplayerPlayerState>;
  stops: Map<string, MultiplayerStopState>;
  chat: MultiplayerChatMessage[];
  coop: CoopRoomState;
  dirty: boolean;
}

const CANONICAL_STOPS: Array<{ uid: string; name: string; initialCount: number }> = [
  { uid: 'bustop-00-motor-park-terminal', name: 'Ikeja Central Motor Park (Bay 02)', initialCount: 8 },
  { uid: 'bustop-ml-capitol-agege', name: 'Capitol Road Agege', initialCount: 6 },
  { uid: 'bustop-ml-pen-cinema', name: 'Pen Cinema Agege', initialCount: 8 },
  { uid: 'bustop-01-mangoro-cement', name: 'Mangoro / Cement Bus Stop', initialCount: 7 },
  { uid: 'bustop-ml-dopemu', name: 'Dopemu Underbridge', initialCount: 7 },
  { uid: 'bustop-ml-ile-zik', name: 'Ile-Zik Bus Stop', initialCount: 6 },
  { uid: 'bustop-ml-pwd', name: 'PWD / Ikeja Bus Stop', initialCount: 7 },
  { uid: 'bustop-02-ikeja-along', name: 'Ikeja Along Bus Stop', initialCount: 8 },
  { uid: 'bustop-ml-railway-ikeja', name: 'Railway Crossing Ikeja', initialCount: 6 },
  { uid: 'bustop-ml-ladipo', name: 'Ladipo Market Bus Stop', initialCount: 8 },
  { uid: 'bustop-ml-shogunle', name: 'Shogunle Bus Stop', initialCount: 7 },
  { uid: 'bustop-03-ikeja-underbridge', name: 'Ikeja Underbridge (Computer Village)', initialCount: 8 },
  { uid: 'bustop-ml-alade', name: 'Alade Market Bus Stop', initialCount: 6 },
  { uid: 'bustop-ml-awolowo', name: 'Awolowo House Ikeja', initialCount: 7 },
  { uid: 'bustop-ml-anifowoshe', name: 'Anifowoshe Bus Stop', initialCount: 6 },
  { uid: 'bustop-04-allen-roundabout', name: 'Allen Avenue Roundabout', initialCount: 7 },
  { uid: 'bustop-ml-alausa', name: 'Alausa Secretariat Gate', initialCount: 8 },
  { uid: 'bustop-ml-oregun', name: 'Oregun Bus Stop', initialCount: 7 },
  { uid: 'bustop-16-opebi-link', name: 'Opebi Link / MMIA Turnoff', initialCount: 7 },
  { uid: 'bustop-ikeja-nacho', name: 'Nacho Bus Stop (NAHCO Cargo)', initialCount: 7 },
  { uid: 'bustop-airport-mmia', name: 'MMIA International Terminal (Ikeja)', initialCount: 8 },
  { uid: 'bustop-airport-domestic', name: 'MMIA Domestic Terminal (MMA2)', initialCount: 7 },
  { uid: 'bustop-ml-bolade', name: 'Bolade Oshodi', initialCount: 8 },
  { uid: 'bustop-ml-oshodi-oke', name: 'Oshodi Oke Bus Stop', initialCount: 8 },
  { uid: 'bustop-10-oshodi', name: 'Oshodi Underbridge Terminal', initialCount: 10 },
  { uid: 'bustop-ml-charity', name: 'Charity Oshodi Bus Stop', initialCount: 7 },
  { uid: 'bustop-ml-cappa', name: 'Cappa Oshodi', initialCount: 7 },
  { uid: 'bustop-22-ilupeju', name: 'Ilupeju Bypass', initialCount: 7 },
  { uid: 'bustop-ml-town-planning', name: 'Town Planning Way', initialCount: 6 },
  { uid: 'bustop-08-anthony', name: 'Anthony Oke Interchange', initialCount: 7 },
  { uid: 'bustop-ml-idiroko', name: 'Idiroko Maryland', initialCount: 6 },
  { uid: 'bustop-06-maryland', name: 'Maryland Bus Stop (Independence Tunnel)', initialCount: 8 },
  { uid: 'bustop-ml-mende', name: 'Mende Maryland', initialCount: 6 },
  { uid: 'bustop-ml-ogudu', name: 'Ogudu / Ojota Link', initialCount: 7 },
  { uid: 'bustop-ml-ojota', name: 'Ojota New Garage', initialCount: 9 },
  { uid: 'bustop-ml-mile12', name: 'Mile 12 Market Bus Stop', initialCount: 9 },
  { uid: 'bustop-30-ketu', name: 'Ketu Bus Stop', initialCount: 8 },
  { uid: 'bustop-ml-alapere', name: 'Alapere / Gbagada Express', initialCount: 7 },
  { uid: 'bustop-32-obanikoro', name: 'Obanikoro Bus Stop (Ikorodu Rd)', initialCount: 7 },
  { uid: 'bustop-ml-berger', name: 'Berger Expressway', initialCount: 8 },
  { uid: 'bustop-ml-ogba-main', name: 'Ogba Bus Stop', initialCount: 7 },
  { uid: 'bustop-ml-omole', name: 'Omole Phase 1', initialCount: 6 },
  { uid: 'bustop-34-palmgrove', name: 'Palmgrove Bus Stop', initialCount: 7 },
  { uid: 'bustop-ml-onipanu', name: 'Onipanu Bus Stop', initialCount: 8 },
  { uid: 'bustop-ml-fadeyi', name: 'Fadeyi Bus Stop', initialCount: 8 },
  { uid: 'bustop-ml-shomolu', name: 'Shomolu / Morocco Bus Stop', initialCount: 7 },
  { uid: 'bustop-ml-bariga', name: 'Bariga / Akoka Junction', initialCount: 7 },
  { uid: 'bustop-37-mushin-olosa', name: 'Mushin Olosa Market', initialCount: 8 },
  { uid: 'bustop-ml-idi-oro', name: 'Idi-Oro Bus Stop', initialCount: 7 },
  { uid: 'bustop-ml-jibowu', name: 'Jibowu / Yaba Terminal', initialCount: 8 },
  { uid: 'bustop-40-yaba-sabo', name: 'Yaba Tech / Sabo', initialCount: 9 },
  { uid: 'bustop-ml-empire', name: 'Empire / Moshalashi', initialCount: 7 },
  { uid: 'bustop-ml-barracks', name: 'Barracks Bus Stop', initialCount: 7 },
  { uid: 'bustop-ml-tejuosho', name: 'Tejuosho Market Junction', initialCount: 8 },
  { uid: 'bustop-18-ojuelegba', name: 'Ojuelegba Underbridge (Western Ave)', initialCount: 9 },
  { uid: 'bustop-ml-lawanson', name: 'Lawanson Junction', initialCount: 7 },
  { uid: 'bustop-ml-bode-thomas', name: 'Bode Thomas Surulere', initialCount: 7 },
  { uid: 'bustop-43-stadium-surulere', name: 'National Stadium Surulere', initialCount: 8 },
  { uid: 'bustop-ml-adeniran', name: 'Adeniran Ogunsanya Mall', initialCount: 7 },
  { uid: 'bustop-ml-iponri', name: 'Iponri / Alaka Bus Stop', initialCount: 7 },
  { uid: 'bustop-ml-national-theatre', name: 'National Theatre Iganmu', initialCount: 7 },
  { uid: 'bustop-50-costain', name: 'Costain Roundabout', initialCount: 8 },
  { uid: 'bustop-ml-eric-moore', name: 'Eric Moore Junction', initialCount: 7 },
  { uid: 'bustop-ml-orile', name: 'Orile Iganmu Bus Stop', initialCount: 8 },
  { uid: 'bustop-ml-festac-link', name: 'Alaba / Festac Link', initialCount: 8 },
  { uid: 'bustop-53-mile-2', name: 'Mile 2 Expressway', initialCount: 8 },
  { uid: 'bustop-55-adeniji-adele', name: 'Adeniji Adele (3rd Mainland Island Foot)', initialCount: 7 },
  { uid: 'bustop-tmb-obalende', name: 'Obalende (3rd Mainland Exit)', initialCount: 9 },
  { uid: 'bustop-isl-apongbon', name: 'Apongbon Underbridge (Marina)', initialCount: 8 },
  { uid: 'bustop-isl-idumota', name: 'Idumota Market Terminal', initialCount: 9 },
  { uid: 'bustop-20-costain-cms', name: 'CMS Marina Waterfront Terminal', initialCount: 9 },
  { uid: 'bustop-isl-balogun', name: 'Balogun Market Marina', initialCount: 8 },
  { uid: 'bustop-tmb-vi-falomo', name: 'Victoria Island (Falomo / Eko Hotel)', initialCount: 9 },
  { uid: 'bustop-isl-tinubu', name: 'Tinubu Square Fountain', initialCount: 7 },
  { uid: 'bustop-isl-ikoyi-awolowo', name: 'Ikoyi / Awolowo Road', initialCount: 8 },
  { uid: 'bustop-isl-tbs', name: 'Tafawa Balewa Square (TBS)', initialCount: 8 },
  { uid: 'bustop-isl-onikan', name: 'Onikan Stadium / Museum', initialCount: 7 },
  { uid: 'bustop-isl-bourdillon', name: 'Bourdillon Gate Ikoyi', initialCount: 6 },
  { uid: 'bustop-isl-kings-college', name: 'Kings College / Race Course', initialCount: 7 },
  { uid: 'bustop-isl-glover', name: 'Glover Road / Ikoyi Club', initialCount: 6 },
  { uid: 'bustop-isl-sandgrouse', name: 'Sandgrouse Market', initialCount: 8 },
  { uid: 'bustop-isl-sura', name: 'Sura / Simpson Bridge', initialCount: 7 },
  { uid: 'bustop-isl-adeola-odeku', name: 'Adeola Odeku Junction (VI)', initialCount: 8 },
  { uid: 'bustop-isl-akin-adesola', name: 'Akin Adesola Waterfront', initialCount: 7 },
  { uid: 'bustop-isl-ahmadu-bello', name: 'Ahmadu Bello Way / Eko Atlantic', initialCount: 8 },
  { uid: 'bustop-isl-kuramo', name: 'Kuramo Waters / Bar Beach', initialCount: 7 },
  { uid: 'bustop-isl-ligali', name: 'Ligali Ayorinde Boulevard', initialCount: 7 },
  { uid: 'bustop-isl-oniru', name: 'Oniru Royal Estate Gate', initialCount: 8 },
  { uid: 'bustop-isl-maroko', name: 'Maroko / Landmark Junction', initialCount: 8 },
  { uid: 'bustop-isl-lekki-toll', name: 'Lekki Phase 1 Toll Gate', initialCount: 9 },
  { uid: 'bustop-isl-admiralty', name: 'Admiralty Way Roundabout', initialCount: 8 },
  { uid: 'bustop-isl-lekki-gate', name: 'Lekki Phase 1 Gate', initialCount: 8 },
  { uid: 'bustop-isl-ikate', name: 'Ikate Elegushi Junction', initialCount: 8 },
  { uid: 'bustop-isl-chisco', name: 'Chisco / Spar Lekki', initialCount: 7 },
  { uid: 'bustop-isl-jakande', name: 'Jakande Estate Junction', initialCount: 8 },
  { uid: 'bustop-isl-igbo-efon', name: 'Igbo Efon Bus Stop', initialCount: 7 },
  { uid: 'bustop-isl-agungi', name: 'Agungi Express Stop', initialCount: 7 },
  { uid: 'bustop-isl-osapa', name: 'Osapa London Bus Stop', initialCount: 7 },
  { uid: 'bustop-isl-chevron', name: 'Chevron Drive / Conservation', initialCount: 8 },
  { uid: 'bustop-isl-ajah', name: 'Ajah Jubilee Bridge Terminal', initialCount: 10 },
];

function createRoomStopsMap(): Map<string, MultiplayerStopState> {
  const m = new Map<string, MultiplayerStopState>();
  for (const s of CANONICAL_STOPS) {
    m.set(s.uid, {
      uid: s.uid,
      name: s.name,
      waitingCount: s.initialCount,
      cleared: false,
      respawnAtMs: null,
      lastClaimedByPlayerId: null,
      lastClaimedByName: null,
    });
  }
  return m;
}

const VALID_MODES = new Set<MultiplayerCompetitionMode>(['RACE', 'HIGHEST_FARES', 'TOTAL_TRIPS']);
const VALID_INTERACTION_KINDS = new Set<MultiplayerInteractionKind>([
  'WAVE_HONK',
  'CHALLENGE_SPRINT',
  'CHALLENGE_FARES',
  'TIP_NAIRA',
  'CHEER',
]);
const VALID_BUS_IDS = new Set([
  'RUSTIC_VAN',
  'TURBO_SPRINTER',
  'HIGH_RISER_COASTER',
  'KEKE_NAPEP',
  'HONDA_CIVIC',
  'TOYOTA_TOWNACE',
  'KIA_CARNIVAL',
  'TOYOTA_FORTUNER',
  'POLICE_CAR',
  'ARMY_JEEP',
  'COROLLA_2007',
  'BENZ_E',
  'TOKUNBO_CRV',
  'SHARP_DANFO',
  'OSHODI_BEAST',
  'KEKE_EV',
  'BOLT_RIDE',
  'UBUS_RAMBO',
  'FERARI_EKO',
  'BUGATI_LAGOS',
  'MCLAGOS_720',
  'PORCHE_911_VI',
  'ASTON_ISLAND',
  'KOENIG_3MB',
  'PAGANI_LEKKI',
  'MASERATI_IKOYI',
  'GTR_OSHODI',
  'SAND_TIPPER_911',
  'HOWO_TIPPER_PRO',
  'MACK_18WHEELER',
  'MAN_DIESEL_18W',
  'MILUX_PICKUP',
  'MILUX_GR_4X4',
  'EKO_RANGER_XLT',
  'LAGOS_TUNDRA_V8',
  'VOLT_EKO_S',
  'LEKKI_CYBER_EV',
  'ISLAND_SEAL_EV',
  'EKO_HUMMER_EV',
  'KOROPE_MINI',
  'MOLUE_CLASSIC',
  'HIACE_HUMMER_BUS',
  'SIENNA_SPACE_WAGON',
  'TVS_KING_KEKE',
  'BAJAJ_RE_KEKE',
  'BAJAJ_QUTE_MICRO',
  'BRT_COACH_EX',
  'JET_MOVER_VAN',
  'SPRINTER_VIP_LOUNGE',
  'CAMRY_BIG_DADDY',
  'CAMRY_MUSCLE_2008',
  'CAMRY_SPIDER_2013',
  'CAMRY_XSE_2021',
  'COROLLA_2015_S',
  'COROLLA_2022_LE',
  'ACCORD_EVIL_SPIRIT',
  'ACCORD_EOD_2005',
  'ACCORD_SPORT_2019',
  'PEUGEOT_406_PRESTIGE',
  'PEUGEOT_508_GT',
  'ELANTRA_2016',
  'SONATA_2018',
  'KIA_RIO_2014',
  'NISSAN_ALTIMA_2015',
  'AVALON_LIMITED_2020',
  'BMW_M5_F90',
  'BENZ_C300_2018',
  'LEXUS_RX350_2014',
  'LEXUS_GX460_2019',
  'LEXUS_LX570_2021',
  'PRADO_TXL_2020',
  'LANDCRUISER_300',
  'HIGHLANDER_2017',
  'RAV4_2016',
  'VENZA_2013',
  'GWAGON_G63',
  'RANGE_ROVER_VOGUE',
  'CULLINAN_LAGOS',
  'BENTLEY_BENTAYGA',
  'FORD_EDGE_2015',
  'KIA_SORENTO_2019',
  'MERCEDES_911_CLASSIC',
  'SHACMAN_TIPPER_30T',
  'SINO_HOWO_6X4',
  'DAF_XF_TRAILER',
  'SCANIA_R500_HAULER',
  'VOLVO_FH16_TANKER',
  'IVECO_TIPPER_20T',
  'ISUZU_BOX_TRUCK',
  'FLATBED_CRANE_RIG',
  'DANGOTE_CEMENT_30T',
  'TACOMA_TRD_2020',
  'NISSAN_NAVARA_2018',
  'FORD_RAPTOR_F150',
  'RAM_1500_TRX',
  'LAMBO_HURACAN_LAG',
  'TAYCAN_TURBO_EV',
  'LUCID_AIR_EKO',
  'BYD_DOLPHIN_LAG',
  'RIVIAN_R1S_EV',
  'TESLA_MODEL_S',
  'TESLA_MODEL_3',
]);

function sanitizeText(raw: unknown, fallback: string, maxLen: number): string {
  if (typeof raw !== 'string') return fallback;
  const cleaned = raw.replace(/[\u0000-\u001F\u007F<>]/g, '').trim().slice(0, maxLen);
  return cleaned || fallback;
}

function sanitizeColorHex(raw: unknown): string {
  if (typeof raw === 'string' && /^#[0-9a-fA-F]{6}$/.test(raw.trim())) {
    return raw.trim();
  }
  return '#facc15';
}

function clampFinite(raw: unknown, min: number, max: number, fallback = 0): number {
  if (typeof raw !== 'number' || !Number.isFinite(raw)) return fallback;
  return Math.max(min, Math.min(max, raw));
}

function formatTime(): string {
  return new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
}

const COOP_RIVAL_PRESETS: Array<{
  crewId: string;
  crewName: string;
  driverName: string;
  conductorName: string;
  colorHex: string;
  busId: string;
  x: number;
  z: number;
  speedKmH: number;
  earnPerSec: number;
}> = [
  {
    crewId: 'rival-oshodi-bullet',
    crewName: 'Oshodi Bullet Crew',
    driverName: 'Wasiu Turbo',
    conductorName: 'Omo-Iya',
    colorHex: '#f59e0b',
    busId: 'RUSTIC_VAN',
    x: -6.8,
    z: 45,
    speedKmH: 54,
    earnPerSec: 44,
  },
  {
    crewId: 'rival-yaba-express',
    crewName: 'Yaba Starlight Crew',
    driverName: 'Segun Wire',
    conductorName: 'Small Pepper',
    colorHex: '#38bdf8',
    busId: 'TURBO_SPRINTER',
    x: -10.5,
    z: 110,
    speedKmH: 58,
    earnPerSec: 47,
  },
  {
    crewId: 'rival-ikorodu-kings',
    crewName: 'Ikorodu Road Kings',
    driverName: 'Baba Risi',
    conductorName: 'Samson Voice',
    colorHex: '#10b981',
    busId: 'RUSTIC_VAN',
    x: -14.2,
    z: 18,
    speedKmH: 50,
    earnPerSec: 39,
  },
];

function createServerCoopRivals(): CoopRivalCrewState[] {
  return COOP_RIVAL_PRESETS.map((r) => ({
    crewId: r.crewId,
    crewName: r.crewName,
    driverName: r.driverName,
    conductorName: r.conductorName,
    colorHex: r.colorHex,
    busId: r.busId,
    x: r.x,
    z: r.z,
    headingYaw: 0,
    speedKmH: r.speedKmH,
    faresNaira: 0,
    passengersDelivered: 0,
    isHumanCrew: false,
    currentStopName: 'Ikeja Along',
  }));
}

function createServerCoopPassengers(currentZ: number): CoopPassengerSeatState[] {
  const names = ['Mama Sikira', 'Broda Tunde', 'Iya Basira', 'Chinedu', 'Seyi Tech', 'Aunty Bisi'];
  const dests = [
    { uid: 'bustop-02-ikeja-along', name: 'Ikeja Along', fare: 400 },
    { uid: 'bustop-06-maryland', name: 'Maryland', fare: 500 },
    { uid: 'bustop-10-oshodi', name: 'Oshodi', fare: 600 },
    { uid: 'bustop-34-palmgrove', name: 'Palmgrove', fare: 550 },
    { uid: 'bustop-37-mushin-olosa', name: 'Mushin Olosa', fare: 600 },
    { uid: 'bustop-18-ojuelegba', name: 'Ojuelegba', fare: 750 },
  ];
  const now = Date.now();
  return [0, 1, 2, 3, 4, 5].map((seatIdx) => {
    const dest = dests[(seatIdx + (currentZ > 1000 ? 2 : 0)) % dests.length];
    const needsChange = seatIdx === 1 || seatIdx === 4;
    return {
      id: `spax-${now}-${seatIdx}-${Math.random().toString(36).slice(2, 6)}`,
      seatIdx,
      name: names[seatIdx % names.length],
      destStopUid: dest.uid,
      destStopName: dest.name,
      fareNaira: dest.fare,
      paid: false,
      needsChangeDrama: needsChange,
      changeAmountNaira: needsChange ? Math.max(200, 1000 - dest.fare) : 0,
      blockedByCargo: seatIdx === 4,
      mood: 'HAPPY',
      patience: 88,
      boardedAtMs: now,
    };
  });
}

function createInitialCoopRoomState(): CoopRoomState {
  return {
    matchStatus: 'LOBBY',
    targetFaresNaira: 15000,
    durationSeconds: 300,
    startedAtMs: null,
    crews: new Map(),
    rivals: createServerCoopRivals(),
    processedEventIds: new Set(),
    result: null,
    dirty: false,
  };
}

function buildCoopRoomSnapshot(room: RoomState): CoopRoomSnapshot {
  const now = Date.now();
  const elapsedSec =
    room.coop.startedAtMs && room.coop.matchStatus === 'ACTIVE'
      ? Math.floor((now - room.coop.startedAtMs) / 1000)
      : room.coop.matchStatus === 'FINISHED'
        ? room.coop.durationSeconds
        : 0;
  const timeRemainingSec = Math.max(0, room.coop.durationSeconds - elapsedSec);
  return {
    serverId: room.def.id,
    matchStatus: room.coop.matchStatus,
    targetFaresNaira: room.coop.targetFaresNaira,
    durationSeconds: room.coop.durationSeconds,
    timeRemainingSec,
    startedAtMs: room.coop.startedAtMs,
    crews: Array.from(room.coop.crews.values()),
    rivals: room.coop.rivals,
    result: room.coop.result,
  };
}

function finishServerCoopMatch(room: RoomState, winReason: 'TARGET_15000' | 'TIME_EXPIRED') {
  if (room.coop.matchStatus === 'FINISHED') return;
  const crewsArr = Array.from(room.coop.crews.values());
  const standings = [
    ...crewsArr.map((c) => ({
      crewId: c.crewId,
      crewName: c.crewName,
      driverName: c.driverName,
      conductorName: c.conductorName,
      faresNaira: Math.round(c.faresNaira),
      passengersDelivered: c.passengersDelivered,
      isPlayerCrew: true,
      isHumanCrew: true,
    })),
    ...room.coop.rivals.map((r) => ({
      crewId: r.crewId,
      crewName: r.crewName,
      driverName: r.driverName,
      conductorName: r.conductorName,
      faresNaira: Math.round(r.faresNaira),
      passengersDelivered: r.passengersDelivered,
      isPlayerCrew: false,
      isHumanCrew: false,
    })),
  ].sort((a, b) => b.faresNaira - a.faresNaira || b.passengersDelivered - a.passengersDelivered);

  const primaryCrew = crewsArr[0];
  const winner = standings[0];
  const elapsedSec = room.coop.startedAtMs
    ? Math.min(room.coop.durationSeconds, Math.max(1, Math.round((Date.now() - room.coop.startedAtMs) / 1000)))
    : room.coop.durationSeconds;

  const smoothStops = primaryCrew?.smoothStopsCount || 0;
  const harshCount = primaryCrew?.harshIncidentsCount || 0;
  const collected = primaryCrew?.collectedCount || 0;
  const unpaid = primaryCrew?.unpaidFleeCount || 0;
  const driverRating = Math.max(1.5, Math.min(5.0, Number((3.9 + smoothStops * 0.25 - harshCount * 0.35).toFixed(1))));
  const conductorRating = Math.max(
    1.5,
    Math.min(5.0, Number((3.6 + (collected / Math.max(1, collected + unpaid)) * 1.1).toFixed(1)))
  );

  room.coop.matchStatus = 'FINISHED';
  room.coop.result = {
    winnerCrewId: winner?.crewId || primaryCrew?.crewId || 'coop',
    winnerCrewName: winner?.crewName || primaryCrew?.crewName || 'Lagos Crew',
    winReason,
    durationSec: elapsedSec,
    targetNaira: room.coop.targetFaresNaira,
    standings,
    driverRating,
    conductorRating,
    smoothStopsCount: smoothStops,
    harshIncidentsCount: harshCount,
    collectedCount: collected,
    unpaidFleeCount: unpaid,
    playerShareNaira: Math.round((primaryCrew?.faresNaira || 0) * 0.55 + (standings[0]?.crewId === primaryCrew?.crewId ? 2500 : 800)),
  };
  room.coop.dirty = true;
}

const rooms = new Map<string, RoomState>();
for (let i = 0; i < TOTAL_SERVERS; i++) {
  const def = SERVER_DEFINITIONS[i];
  rooms.set(def.id, {
    def,
    mode: def.defaultMode,
    raceActive: true,
    raceRound: 1,
    raceTargetMeters: DEFAULT_RACE_TARGET_METERS,
    raceStartedAtMs: Date.now(),
    raceBaselineDistance: new Map(),
    players: new Map(),
    stops: createRoomStopsMap(),
    chat: [
      {
        id: `sys-${def.id}-init`,
        serverId: def.id,
        playerId: 'system',
        sender: 'Park Dispatch',
        text: `${def.name} online (Max ${MAX_PLAYERS_PER_SERVER} drivers). Compete on Race, Highest Fares & Total Trips!`,
        time: formatTime(),
        isSystem: true,
      },
    ],
    coop: createInitialCoopRoomState(),
    dirty: false,
  });
}

function buildServerSummary(room: RoomState): MultiplayerServerSummary {
  let topDriverName: string | null = null;
  let topFaresNaira = 0;
  let topTripsCount = 0;

  for (const p of room.players.values()) {
    if (p.faresCollected >= topFaresNaira) {
      topFaresNaira = p.faresCollected;
      topDriverName = p.name;
    }
    if (p.tripsCompleted > topTripsCount) {
      topTripsCount = p.tripsCompleted;
    }
  }

  return {
    id: room.def.id,
    index: room.def.index,
    name: room.def.name,
    route: room.def.route,
    code: room.def.code,
    mode: room.mode,
    maxPlayers: MAX_PLAYERS_PER_SERVER,
    playerCount: room.players.size,
    raceActive: room.raceActive,
    raceRound: room.raceRound,
    raceTargetMeters: room.raceTargetMeters,
    raceStartedAtMs: room.raceStartedAtMs,
    topDriverName,
    topFaresNaira,
    topTripsCount,
  };
}

function getSortedPlayers(room: RoomState): MultiplayerPlayerState[] {
  const list = Array.from(room.players.values());
  if (room.mode === 'HIGHEST_FARES') {
    list.sort((a, b) => b.faresCollected - a.faresCollected || b.tripsCompleted - a.tripsCompleted);
  } else if (room.mode === 'TOTAL_TRIPS') {
    list.sort((a, b) => b.tripsCompleted - a.tripsCompleted || b.passengersDelivered - a.passengersDelivered || b.faresCollected - a.faresCollected);
  } else {
    list.sort((a, b) => {
      if (a.raceFinishedAtMs !== null && b.raceFinishedAtMs !== null) {
        return a.raceFinishedAtMs - b.raceFinishedAtMs;
      }
      if (a.raceFinishedAtMs !== null) return -1;
      if (b.raceFinishedAtMs !== null) return 1;
      return b.raceProgressMeters - a.raceProgressMeters;
    });
  }
  return list;
}

function buildRoomSnapshot(room: RoomState): MultiplayerRoomSnapshot {
  return {
    server: buildServerSummary(room),
    players: getSortedPlayers(room),
    chat: room.chat.slice(-40),
    stops: Array.from(room.stops.values()),
  };
}

function getAllServerSummaries(): MultiplayerServerSummary[] {
  return SERVER_DEFINITIONS.map((def) => buildServerSummary(rooms.get(def.id)!));
}

function appendRoomChat(room: RoomState, msg: MultiplayerChatMessage) {
  room.chat.push(msg);
  if (room.chat.length > 40) {
    room.chat = room.chat.slice(-40);
  }
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '16kb' }));

  app.use('/api', (req, res, next) => {
    const origin = req.headers.origin;
    if (origin) {
      res.setHeader('Access-Control-Allow-Origin', origin);
      res.setHeader('Vary', 'Origin');
      res.setHeader('Access-Control-Allow-Credentials', 'true');
      res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    }
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
    if (req.method === 'OPTIONS') {
      res.status(204).end();
      return;
    }
    next();
  });

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, totalServers: TOTAL_SERVERS, maxPlayersPerServer: MAX_PLAYERS_PER_SERVER });
  });

  app.get('/api/multiplayer/servers', (_req, res) => {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
    res.json({
      totalServers: TOTAL_SERVERS,
      maxPlayersPerServer: MAX_PLAYERS_PER_SERVER,
      servers: getAllServerSummaries(),
    });
  });

  const server = http.createServer(app);
  const io = new SocketIOServer(server, {
    path: '/socket.io',
    cors: {
      origin: true,
      methods: ['GET', 'POST', 'OPTIONS'],
      credentials: true,
    },
    allowEIO3: true,
    transports: ['polling', 'websocket'],
    perMessageDeflate: false,
    httpCompression: false,
    cookie: false,
    allowRequest: (_req, callback) => callback(null, true),
    pingInterval: 15000,
    pingTimeout: 25000,
  });

  io.engine.on('connection_error', (err) => {
    console.warn('[Socket.IO] connection_error:', err.code, err.message);
  });

  const socketToServer = new Map<string, string>();

  const broadcastServersList = () => {
    io.emit('servers:list', getAllServerSummaries());
  };

  const leaveCoopCrewForSocket = (socket: Socket) => {
    for (const [serverId, room] of rooms.entries()) {
      let changed = false;
      for (const [crewId, crew] of room.coop.crews.entries()) {
        if (crew.driverPlayerId === socket.id) {
          crew.driverPlayerId = null;
          crew.driverIsAi = true;
          crew.driverName = 'Chuks (AI Pilot)';
          changed = true;
        }
        if (crew.conductorPlayerId === socket.id) {
          crew.conductorPlayerId = null;
          crew.conductorIsAi = true;
          crew.conductorName = 'Tunde (AI Conductor)';
          changed = true;
        }
        if (!crew.driverPlayerId && !crew.conductorPlayerId) {
          room.coop.crews.delete(crewId);
        }
      }
      if (changed) {
        if (room.coop.crews.size === 0) {
          room.coop = createInitialCoopRoomState();
        }
        io.to(serverId).emit('coop:state', buildCoopRoomSnapshot(room));
      }
    }
  };

  const leaveCurrentRoom = (socket: Socket) => {
    leaveCoopCrewForSocket(socket);
    const prevServerId = socketToServer.get(socket.id);
    if (!prevServerId) return;
    socketToServer.delete(socket.id);
    socket.leave(prevServerId);

    const room = rooms.get(prevServerId);
    if (!room) return;
    const removed = room.players.get(socket.id);
    room.players.delete(socket.id);
    room.raceBaselineDistance.delete(socket.id);

    if (removed) {
      const sysMsg: MultiplayerChatMessage = {
        id: `sys-leave-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        serverId: prevServerId,
        playerId: 'system',
        sender: 'Park Dispatch',
        text: `${removed.name} left ${room.def.code}.`,
        time: formatTime(),
        isSystem: true,
      };
      appendRoomChat(room, sysMsg);
      io.to(prevServerId).emit('chat:message', sysMsg);
      io.to(prevServerId).emit('room:state', buildRoomSnapshot(room));
      broadcastServersList();
    }
  };

  const sanitizePhoneDigits = (raw: unknown): string => {
    const digits = typeof raw === 'string' ? raw.replace(/\D/g, '').slice(0, 7) : '';
    return digits.length === 7 ? digits : '';
  };

  const formatPhone = (digits: string): string =>
    digits.length === 7 ? `${digits.slice(0, 3)}-${digits.slice(3)}` : digits;

  const findOnlinePlayerByPhone = (rawPhone: unknown) => {
    const targetDigits = sanitizePhoneDigits(rawPhone);
    if (!targetDigits) return null;
    for (const room of rooms.values()) {
      for (const [sockId, player] of room.players.entries()) {
        if (sanitizePhoneDigits(player.phoneNumber) === targetDigits) {
          return { room, socketId: sockId, player };
        }
      }
    }
    return null;
  };

  io.on('connection', (socket) => {
    socket.emit('servers:list', getAllServerSummaries());

    socket.on('servers:refresh', () => {
      socket.emit('servers:list', getAllServerSummaries());
    });

    socket.on('server:join', (rawPayload: JoinServerPayload, ack?: (res: JoinServerAck) => void) => {
      try {
        if (!rawPayload || typeof rawPayload !== 'object') {
          ack?.({ ok: false, error: 'Invalid join request.' });
          return;
        }

        const serverId = typeof rawPayload.serverId === 'string' ? rawPayload.serverId.trim() : '';
        const targetRoom = rooms.get(serverId);
        if (!targetRoom) {
          ack?.({ ok: false, error: 'Requested server does not exist.' });
          return;
        }

        const alreadyInTarget = socketToServer.get(socket.id) === serverId && targetRoom.players.has(socket.id);
        if (!alreadyInTarget && targetRoom.players.size >= MAX_PLAYERS_PER_SERVER) {
          ack?.({
            ok: false,
            error: `${targetRoom.def.name} is full (${MAX_PLAYERS_PER_SERVER}/${MAX_PLAYERS_PER_SERVER} players). Pick another server!`,
          });
          return;
        }

        if (socketToServer.get(socket.id) && socketToServer.get(socket.id) !== serverId) {
          leaveCurrentRoom(socket);
        }

        const playerName = sanitizeText(rawPayload.playerName, 'Lagos Captain', 24);
        const rawPhoneDigits = sanitizePhoneDigits(rawPayload.phoneNumber);
        const phoneNumber = rawPhoneDigits ? formatPhone(rawPhoneDigits) : undefined;
        const busId =
          typeof rawPayload.busId === 'string' && VALID_BUS_IDS.has(rawPayload.busId)
            ? rawPayload.busId
            : 'KEKE_NAPEP';
        const colorHex = sanitizeColorHex(rawPayload.colorHex);
        const placeName = sanitizeText(rawPayload.placeName, 'Ikeja Along Expressway', 44);
        if (rawPayload.mode && VALID_MODES.has(rawPayload.mode) && targetRoom.players.size === 0) {
          targetRoom.mode = rawPayload.mode;
        }

        const now = Date.now();
        const existing = targetRoom.players.get(socket.id);
        const spawnBays: Array<{ x: number; z: number }> = [
          { x: -19.5, z: 0 },
          { x: -19.5, z: 8.5 },
          { x: -19.5, z: 17 },
          { x: -19.5, z: -8.5 },
          { x: -22.2, z: 4 },
          { x: -22.2, z: 12.5 },
          { x: -10.5, z: 18 },
          { x: -10.5, z: 27 },
          { x: -7.0, z: 18 },
          { x: -7.0, z: 27 },
        ];
        const pickFreeSpawnBay = () => {
          for (const bay of spawnBays) {
            let occupied = false;
            for (const other of targetRoom.players.values()) {
              if (Math.hypot(other.x - bay.x, other.z - bay.z) < 4.0) {
                occupied = true;
                break;
              }
            }
            if (!occupied) return bay;
          }
          const idx = targetRoom.players.size;
          return { x: -10.5, z: 18 + (idx % 12) * 8 };
        };
        const chosenBay = existing ? { x: existing.x, z: existing.z } : pickFreeSpawnBay();
        const playerRecord: MultiplayerPlayerState = existing
          ? {
              ...existing,
              name: playerName,
              phoneNumber: phoneNumber || existing.phoneNumber,
              busId,
              colorHex,
              placeName,
              updatedAtMs: now,
            }
          : {
              playerId: socket.id,
              name: playerName,
              phoneNumber,
              busId,
              colorHex,
              placeName,
              x: chosenBay.x,
              z: chosenBay.z,
              headingYaw: 0,
              speedKmH: 0,
              distanceMeters: 0,
              faresCollected: 0,
              tripsCompleted: 0,
              passengersDelivered: 0,
              raceProgressMeters: 0,
              raceFinishedAtMs: null,
              raceRank: null,
              joinedAtMs: now,
              updatedAtMs: now,
            };

        targetRoom.players.set(socket.id, playerRecord);
        if (!targetRoom.raceBaselineDistance.has(socket.id)) {
          targetRoom.raceBaselineDistance.set(socket.id, playerRecord.distanceMeters);
        }
        socketToServer.set(socket.id, serverId);
        socket.join(serverId);

        if (!existing) {
          const joinMsg: MultiplayerChatMessage = {
            id: `sys-join-${now}-${Math.random().toString(36).slice(2, 6)}`,
            serverId,
            playerId: 'system',
            sender: 'Park Dispatch',
            text: `${playerName} joined ${targetRoom.def.code} (${targetRoom.players.size}/${MAX_PLAYERS_PER_SERVER}).`,
            time: formatTime(),
            isSystem: true,
          };
          appendRoomChat(targetRoom, joinMsg);
          io.to(serverId).emit('chat:message', joinMsg);
        }

        const snapshot = buildRoomSnapshot(targetRoom);
        io.to(serverId).emit('room:state', snapshot);
        broadcastServersList();

        ack?.({
          ok: true,
          playerId: socket.id,
          snapshot,
        });
      } catch {
        ack?.({ ok: false, error: 'Failed to join server.' });
      }
    });

    socket.on('server:leave', () => {
      leaveCurrentRoom(socket);
    });

    socket.on('player:update', (raw: PlayerTelemetryPayload) => {
      const serverId = socketToServer.get(socket.id);
      if (!serverId || !raw || typeof raw !== 'object') return;
      const room = rooms.get(serverId);
      if (!room) return;
      const player = room.players.get(socket.id);
      if (!player) return;

      const x = clampFinite(raw.x, -400, 400, player.x);
      const z = clampFinite(raw.z, -500, 12000, player.z);
      const headingYaw = clampFinite(raw.headingYaw, -Math.PI * 4, Math.PI * 4, player.headingYaw);
      const speedKmH = clampFinite(raw.speedKmH, 0, 260, 0);
      const distanceMeters = clampFinite(raw.distanceMeters, 0, 500000, player.distanceMeters);

      // Authoritative bounded updates for competitive metrics (never allow decreases or absurd spikes)
      const nextFares = clampFinite(raw.faresCollected, player.faresCollected, player.faresCollected + 50000, player.faresCollected);
      const nextTrips = Math.floor(clampFinite(raw.tripsCompleted, player.tripsCompleted, player.tripsCompleted + 10, player.tripsCompleted));
      const nextPax = Math.floor(clampFinite(raw.passengersDelivered, player.passengersDelivered, player.passengersDelivered + 40, player.passengersDelivered));

      const baseDist = room.raceBaselineDistance.get(socket.id) ?? 0;
      const raceProgressMeters = Math.max(0, Math.round(distanceMeters - baseDist));

      player.x = x;
      player.z = z;
      player.headingYaw = headingYaw;
      player.speedKmH = Math.round(speedKmH);
      player.distanceMeters = Math.round(distanceMeters);
      player.faresCollected = Math.round(nextFares);
      player.tripsCompleted = nextTrips;
      player.passengersDelivered = nextPax;
      player.raceProgressMeters = raceProgressMeters;
      if (typeof raw.placeName === 'string' && raw.placeName.trim()) {
        player.placeName = sanitizeText(raw.placeName, player.placeName, 44);
      }
      player.updatedAtMs = Date.now();

      if (room.raceActive && player.raceFinishedAtMs === null && raceProgressMeters >= room.raceTargetMeters) {
        const finishedCount = Array.from(room.players.values()).filter((p) => p.raceFinishedAtMs !== null).length;
        player.raceFinishedAtMs = Date.now();
        player.raceRank = finishedCount + 1;

        const finishMsg: MultiplayerChatMessage = {
          id: `sys-fin-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          serverId,
          playerId: 'system',
          sender: 'Race Marshal',
          text: `🏁 ${player.name} crossed the ${room.raceTargetMeters}m finish line in Rank #${player.raceRank}!`,
          time: formatTime(),
          isSystem: true,
        };
        appendRoomChat(room, finishMsg);
        io.to(serverId).emit('chat:message', finishMsg);
      }

      room.dirty = true;
    });

    socket.on('competition:mode', (rawMode: MultiplayerCompetitionMode) => {
      const serverId = socketToServer.get(socket.id);
      if (!serverId || !VALID_MODES.has(rawMode)) return;
      const room = rooms.get(serverId);
      if (!room) return;
      const actor = room.players.get(socket.id);
      room.mode = rawMode;
      const label =
        rawMode === 'RACE'
          ? 'Corridor Sprint Race'
          : rawMode === 'HIGHEST_FARES'
            ? 'Highest Fares Battle'
            : 'Total Trips & Commuters';
      const msg: MultiplayerChatMessage = {
        id: `sys-mode-${Date.now()}`,
        serverId,
        playerId: 'system',
        sender: 'Park Dispatch',
        text: `${actor?.name || 'A driver'} switched competition focus to ${label}.`,
        time: formatTime(),
        isSystem: true,
      };
      appendRoomChat(room, msg);
      io.to(serverId).emit('chat:message', msg);
      io.to(serverId).emit('room:state', buildRoomSnapshot(room));
      broadcastServersList();
    });

    socket.on('race:start', (payload?: { targetMeters?: number; mode?: MultiplayerCompetitionMode }) => {
      const serverId = socketToServer.get(socket.id);
      if (!serverId) return;
      const room = rooms.get(serverId);
      if (!room) return;
      const actor = room.players.get(socket.id);

      const targetMeters = clampFinite(payload?.targetMeters, 500, 10000, DEFAULT_RACE_TARGET_METERS);
      if (payload?.mode && VALID_MODES.has(payload.mode)) {
        room.mode = payload.mode;
      }

      room.raceActive = true;
      room.raceRound += 1;
      room.raceTargetMeters = Math.round(targetMeters);
      room.raceStartedAtMs = Date.now();

      for (const [pid, p] of room.players.entries()) {
        room.raceBaselineDistance.set(pid, p.distanceMeters);
        p.raceProgressMeters = 0;
        p.raceFinishedAtMs = null;
        p.raceRank = null;
      }

      const startMsg: MultiplayerChatMessage = {
        id: `sys-race-${Date.now()}`,
        serverId,
        playerId: 'system',
        sender: 'Race Marshal',
        text: `🚦 ROUND #${room.raceRound} STARTED by ${actor?.name || 'Captain'} — ${room.raceTargetMeters}m Sprint + Highest Fares & Trips!`,
        time: formatTime(),
        isSystem: true,
      };
      appendRoomChat(room, startMsg);
      io.to(serverId).emit('chat:message', startMsg);
      io.to(serverId).emit('room:state', buildRoomSnapshot(room));
      broadcastServersList();
    });

    socket.on('chat:send', (raw: { text?: string }) => {
      const serverId = socketToServer.get(socket.id);
      if (!serverId || !raw || typeof raw !== 'object') return;
      const room = rooms.get(serverId);
      if (!room) return;
      const player = room.players.get(socket.id);
      if (!player) return;

      const text = sanitizeText(raw.text, '', 160);
      if (!text) return;

      const chatMsg: MultiplayerChatMessage = {
        id: `msg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        serverId,
        playerId: socket.id,
        sender: player.name,
        text,
        time: formatTime(),
      };
      appendRoomChat(room, chatMsg);
      io.to(serverId).emit('chat:message', chatMsg);
    });

    socket.on(
      'player:interact',
      (raw: { targetPlayerId?: string; kind?: MultiplayerInteractionKind; amountNaira?: number }) => {
        const serverId = socketToServer.get(socket.id);
        if (!serverId || !raw || typeof raw !== 'object') return;
        const room = rooms.get(serverId);
        if (!room) return;
        const actor = room.players.get(socket.id);
        const targetId = typeof raw.targetPlayerId === 'string' ? raw.targetPlayerId : '';
        const target = room.players.get(targetId);
        if (!actor || !target || actor.playerId === target.playerId) return;
        if (!raw.kind || !VALID_INTERACTION_KINDS.has(raw.kind)) return;

        const amountNaira =
          raw.kind === 'TIP_NAIRA'
            ? Math.round(clampFinite(raw.amountNaira, 100, 10000, 500))
            : undefined;

        const event: MultiplayerInteractionEvent = {
          id: `ix-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          serverId,
          fromPlayerId: actor.playerId,
          fromName: actor.name,
          toPlayerId: target.playerId,
          toName: target.name,
          kind: raw.kind,
          amountNaira,
          placeName: actor.placeName || room.def.route,
          time: formatTime(),
        };

        let summaryLine = `${actor.name} cheered ${target.name} at ${event.placeName}!`;
        if (raw.kind === 'WAVE_HONK') {
          summaryLine = `📯 ${actor.name} flashed headlights & honked at ${target.name} (${event.placeName})`;
        } else if (raw.kind === 'CHALLENGE_SPRINT') {
          summaryLine = `🏁 ${actor.name} challenged ${target.name} to a Corridor Sprint Race!`;
        } else if (raw.kind === 'CHALLENGE_FARES') {
          summaryLine = `💰 ${actor.name} challenged ${target.name} in Highest Fares Hustle!`;
        } else if (raw.kind === 'TIP_NAIRA' && amountNaira) {
          summaryLine = `💵 ${actor.name} dashed ${target.name} ₦${amountNaira.toLocaleString()} road appreciation!`;
        }

        const msg: MultiplayerChatMessage = {
          id: `sys-ix-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          serverId,
          playerId: 'system',
          sender: 'Street Connect',
          text: summaryLine,
          time: event.time,
          isSystem: true,
        };

        appendRoomChat(room, msg);
        io.to(serverId).emit('player:interaction', event);
        io.to(serverId).emit('chat:message', msg);
      }
    );

    socket.on('stop:claim', (raw: { stopUid?: string; count?: number }) => {
      const serverId = socketToServer.get(socket.id);
      if (!serverId || !raw || typeof raw !== 'object') return;
      const room = rooms.get(serverId);
      if (!room) return;
      const actor = room.players.get(socket.id);
      if (!actor) return;

      const stopUid = typeof raw.stopUid === 'string' ? raw.stopUid.trim() : '';
      const stop = room.stops.get(stopUid);
      if (!stop || stop.waitingCount <= 0) return;

      const reqCount = Math.max(1, Math.min(4, Math.floor(typeof raw.count === 'number' ? raw.count : 1)));
      const countTaken = Math.min(stop.waitingCount, reqCount);
      if (countTaken <= 0) return;

      stop.waitingCount = Math.max(0, stop.waitingCount - countTaken);
      stop.cleared = stop.waitingCount <= 0;
      stop.lastClaimedByPlayerId = actor.playerId;
      stop.lastClaimedByName = actor.name;
      if (stop.waitingCount <= 0) {
        stop.respawnAtMs = Date.now() + 25000;
      }

      const claimedEvent: StopClaimedEvent = {
        serverId,
        stopUid: stop.uid,
        stopName: stop.name,
        claimedByPlayerId: actor.playerId,
        claimedByName: actor.name,
        countTaken,
        remainingCount: stop.waitingCount,
      };
      room.dirty = true;
      io.to(serverId).emit('stop:claimed', claimedEvent);
      io.to(serverId).emit('room:state', buildRoomSnapshot(room));
    });

    // ════════════ 7-DIGIT PHONE DIRECTORY, DIRECT SMS, TRANSFERS & CO-OP INVITES ════════════
    socket.on('phone:lookup', (raw: { phoneNumber?: string }, ack?: (res: PhoneLookupAck) => void) => {
      const digits = sanitizePhoneDigits(raw?.phoneNumber);
      if (!digits) {
        ack?.({ ok: false, found: false, error: 'Enter a valid 7-digit Lagos number.' });
        return;
      }
      const match = findOnlinePlayerByPhone(digits);
      if (!match) {
        ack?.({ ok: true, found: false });
        return;
      }
      ack?.({
        ok: true,
        found: true,
        player: {
          playerId: match.player.playerId,
          name: match.player.name,
          phoneNumber: match.player.phoneNumber || formatPhone(digits),
          serverId: match.room.def.id,
          serverName: match.room.def.name,
          busId: match.player.busId,
          placeName: match.player.placeName,
        },
      });
    });

    socket.on(
      'phone:direct_sms',
      (
        raw: { toPhone?: string; fromPhone?: string; fromName?: string; text?: string },
        ack?: (res: { ok: boolean; error?: string }) => void
      ) => {
        const match = findOnlinePlayerByPhone(raw?.toPhone);
        if (!match) {
          ack?.({ ok: false, error: 'No online driver registered with that 7-digit number.' });
          return;
        }
        const cleanText = sanitizeText(raw?.text, '', 180);
        if (!cleanText) {
          ack?.({ ok: false, error: 'Message cannot be empty.' });
          return;
        }
        const fromDigits = sanitizePhoneDigits(raw?.fromPhone);
        const ev: MultiplayerDirectSmsEvent = {
          id: `sms-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          fromPlayerId: socket.id,
          fromName: sanitizeText(raw?.fromName, 'Lagos Captain', 24),
          fromPhone: fromDigits ? formatPhone(fromDigits) : '000-0000',
          toPhone: match.player.phoneNumber || formatPhone(sanitizePhoneDigits(raw?.toPhone)),
          text: cleanText,
          time: formatTime(),
        };
        io.to(match.socketId).emit('phone:direct_sms', ev);
        ack?.({ ok: true });
      }
    );

    socket.on(
      'phone:transfer_naira',
      (
        raw: { toPhone?: string; fromPhone?: string; fromName?: string; amountNaira?: number },
        ack?: (res: { ok: boolean; error?: string }) => void
      ) => {
        const match = findOnlinePlayerByPhone(raw?.toPhone);
        if (!match || match.socketId === socket.id) {
          ack?.({ ok: false, error: 'Target online number not found.' });
          return;
        }
        const amount = Math.round(clampFinite(raw?.amountNaira, 100, 500000, 0));
        if (amount < 100) {
          ack?.({ ok: false, error: 'Minimum transfer is ₦100.' });
          return;
        }
        const fromDigits = sanitizePhoneDigits(raw?.fromPhone);
        const ev: MultiplayerPhoneTransferEvent = {
          id: `ptr-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          fromPlayerId: socket.id,
          fromName: sanitizeText(raw?.fromName, 'Lagos Captain', 24),
          fromPhone: fromDigits ? formatPhone(fromDigits) : '000-0000',
          toPhone: match.player.phoneNumber || formatPhone(sanitizePhoneDigits(raw?.toPhone)),
          amountNaira: amount,
          time: formatTime(),
        };
        io.to(match.socketId).emit('phone:transfer_naira', ev);
        ack?.({ ok: true });
      }
    );

    socket.on(
      'phone:invite_coop',
      (
        raw: { toPhone?: string; fromPhone?: string; fromName?: string; serverId?: string; inviteKind?: 'COOP_RUN' | 'LAGOS_SPACE' },
        ack?: (res: { ok: boolean; error?: string }) => void
      ) => {
        const match = findOnlinePlayerByPhone(raw?.toPhone);
        if (!match || match.socketId === socket.id) {
          ack?.({ ok: false, error: 'Target online number not found.' });
          return;
        }
        const serverId = typeof raw?.serverId === 'string' && rooms.has(raw.serverId) ? raw.serverId : match.room.def.id;
        const targetRoom = rooms.get(serverId) || match.room;
        const fromDigits = sanitizePhoneDigits(raw?.fromPhone);
        const ev: MultiplayerPhoneCoopInviteEvent = {
          id: `pinv-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          fromPlayerId: socket.id,
          fromName: sanitizeText(raw?.fromName, 'Lagos Captain', 24),
          fromPhone: fromDigits ? formatPhone(fromDigits) : '000-0000',
          toPhone: match.player.phoneNumber || formatPhone(sanitizePhoneDigits(raw?.toPhone)),
          serverId: targetRoom.def.id,
          serverName: targetRoom.def.name,
          inviteKind: raw?.inviteKind === 'LAGOS_SPACE' ? 'LAGOS_SPACE' : 'COOP_RUN',
          time: formatTime(),
        };
        io.to(match.socketId).emit('phone:invite_coop', ev);
        ack?.({ ok: true });
      }
    );

    // ════════════ DRIVER & CONDUCTOR CO-OP FARE RACE HANDLERS ════════════
    socket.on('coop:get_state', (raw: { serverId?: string }) => {
      const sid = typeof raw?.serverId === 'string' ? raw.serverId : socketToServer.get(socket.id) || 'server-1';
      const room = rooms.get(sid);
      if (!room) return;
      socket.emit('coop:state', buildCoopRoomSnapshot(room));
    });

    socket.on('coop:join_crew', (raw: JoinCoopCrewPayload, ack?: (res: JoinCoopCrewAck) => void) => {
      try {
        const serverId = typeof raw?.serverId === 'string' ? raw.serverId.trim() : 'server-1';
        const room = rooms.get(serverId);
        if (!room) {
          ack?.({ ok: false, error: 'Server does not exist.' });
          return;
        }
        const role = raw.role === 'DRIVER' ? 'DRIVER' : 'CONDUCTOR';
        const playerName = sanitizeText(raw.playerName, 'Lagos Captain', 24);
        const busId =
          typeof raw.busId === 'string' && VALID_BUS_IDS.has(raw.busId) && raw.busId !== 'KEKE_NAPEP'
            ? raw.busId
            : 'RUSTIC_VAN';
        const colorHex = sanitizeColorHex(raw.colorHex);

        leaveCoopCrewForSocket(socket);
        socket.join(serverId);
        socketToServer.set(socket.id, serverId);

        let targetCrew: CoopCrewState | undefined;
        if (raw.crewId && room.coop.crews.has(raw.crewId)) {
          const candidate = room.coop.crews.get(raw.crewId)!;
          if (role === 'DRIVER' && candidate.driverIsAi) targetCrew = candidate;
          if (role === 'CONDUCTOR' && candidate.conductorIsAi) targetCrew = candidate;
        }
        if (!targetCrew && !raw.crewId) {
          // Pair into an open crew waiting for that role if one exists!
          for (const existingCrew of room.coop.crews.values()) {
            if (role === 'DRIVER' && existingCrew.driverIsAi && !existingCrew.conductorIsAi) {
              targetCrew = existingCrew;
              break;
            }
            if (role === 'CONDUCTOR' && existingCrew.conductorIsAi && !existingCrew.driverIsAi) {
              targetCrew = existingCrew;
              break;
            }
          }
        }

        if (!targetCrew) {
          const newCrewId = `crew-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
          const crewLabel = sanitizeText(raw.crewName, `${playerName} Crew`, 28);
          targetCrew = {
            crewId: newCrewId,
            crewName: crewLabel,
            busId,
            driverPlayerId: role === 'DRIVER' ? socket.id : null,
            driverName: role === 'DRIVER' ? playerName : 'Chuks (AI Pilot)',
            driverIsAi: role !== 'DRIVER',
            conductorPlayerId: role === 'CONDUCTOR' ? socket.id : null,
            conductorName: role === 'CONDUCTOR' ? playerName : 'Tunde (AI Conductor)',
            conductorIsAi: role !== 'CONDUCTOR',
            colorHex,
            x: -10.5,
            z: 20,
            headingYaw: 0,
            speedKmH: 0,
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
            ticketPaid: true,
            aisleCargoCleared: false,
            aisleCargoTitle: 'Bespoke Aso-Ebi Fabric Bundle',
            passengers: createServerCoopPassengers(20),
            nearStopUid: null,
            nearStopName: null,
            smoothStopBonusActive: false,
            nurtwAlertActive: false,
            nurtwStopName: null,
            shoutPromptActive: false,
            shoutPromptText: 'Oshodi! Enter with your change!',
          };
          room.coop.crews.set(newCrewId, targetCrew);
        } else {
          if (role === 'DRIVER') {
            targetCrew.driverPlayerId = socket.id;
            targetCrew.driverName = playerName;
            targetCrew.driverIsAi = false;
            targetCrew.busId = busId;
          } else {
            targetCrew.conductorPlayerId = socket.id;
            targetCrew.conductorName = playerName;
            targetCrew.conductorIsAi = false;
          }
        }

        if (room.coop.matchStatus === 'LOBBY') {
          room.coop.matchStatus = 'ACTIVE';
          room.coop.startedAtMs = Date.now();
          room.coop.rivals = createServerCoopRivals();
          room.coop.result = null;
        }

        const snap = buildCoopRoomSnapshot(room);
        io.to(serverId).emit('coop:state', snap);
        ack?.({
          ok: true,
          playerId: socket.id,
          crewId: targetCrew.crewId,
          role,
          snapshot: snap,
        });
      } catch {
        ack?.({ ok: false, error: 'Failed to join Co-Op crew.' });
      }
    });

    socket.on('coop:leave_crew', () => {
      leaveCoopCrewForSocket(socket);
    });

    socket.on('coop:start_match', (raw?: { serverId?: string }) => {
      const serverId = typeof raw?.serverId === 'string' ? raw.serverId : socketToServer.get(socket.id);
      if (!serverId) return;
      const room = rooms.get(serverId);
      if (!room) return;
      room.coop.matchStatus = 'ACTIVE';
      room.coop.startedAtMs = Date.now();
      room.coop.rivals = createServerCoopRivals();
      room.coop.processedEventIds.clear();
      room.coop.result = null;
      for (const c of room.coop.crews.values()) {
        c.x = -10.5;
        c.z = 20;
        c.speedKmH = 0;
        c.faresNaira = 0;
        c.passengersDelivered = 0;
        c.smoothStopsCount = 0;
        c.harshIncidentsCount = 0;
        c.passengerSatisfaction = 92;
        c.shoutScore = 0;
        c.collectedCount = 0;
        c.unpaidFleeCount = 0;
        c.aisleCargoCleared = false;
        c.nurtwAlertActive = false;
        c.passengers = createServerCoopPassengers(20);
      }
      room.coop.dirty = true;
      io.to(serverId).emit('coop:state', buildCoopRoomSnapshot(room));
    });

    socket.on('coop:driver_sync', (raw: CoopDriverSyncPayload) => {
      const serverId = socketToServer.get(socket.id);
      if (!serverId || !raw || typeof raw !== 'object') return;
      const room = rooms.get(serverId);
      if (!room || room.coop.matchStatus !== 'ACTIVE') return;
      const crew = room.coop.crews.get(raw.crewId);
      if (!crew) return;
      if (crew.driverPlayerId && crew.driverPlayerId !== socket.id) return;

      crew.x = clampFinite(raw.x, -400, 400, crew.x);
      crew.z = clampFinite(raw.z, -500, 12000, crew.z);
      crew.headingYaw = clampFinite(raw.headingYaw, -Math.PI * 4, Math.PI * 4, crew.headingYaw);
      crew.speedKmH = Math.round(clampFinite(raw.speedKmH, 0, 220, crew.speedKmH));
      crew.doorOpen = Boolean(raw.doorOpen);
      crew.nearStopUid = typeof raw.nearStopUid === 'string' ? raw.nearStopUid : null;
      crew.nearStopName = typeof raw.nearStopName === 'string' ? sanitizeText(raw.nearStopName, '', 48) : null;
      crew.smoothStopBonusActive = Boolean(raw.smoothStopBonusActive);
      if (typeof raw.nurtwAlertActive === 'boolean') {
        crew.nurtwAlertActive = raw.nurtwAlertActive;
        crew.nurtwStopName = raw.nurtwStopName ? sanitizeText(raw.nurtwStopName, '', 48) : null;
      }
      if (typeof raw.harshIncidentDelta === 'number' && raw.harshIncidentDelta > 0) {
        crew.harshIncidentsCount += Math.min(3, Math.floor(raw.harshIncidentDelta));
        crew.passengerSatisfaction = Math.max(20, crew.passengerSatisfaction - 8);
      }
      if (typeof raw.smoothStopDelta === 'number' && raw.smoothStopDelta > 0) {
        crew.smoothStopsCount += Math.min(2, Math.floor(raw.smoothStopDelta));
        crew.passengerSatisfaction = Math.min(100, crew.passengerSatisfaction + 5);
      }
      if (Array.isArray(raw.passengers) && crew.conductorIsAi) {
        crew.passengers = raw.passengers.slice(0, 14);
      }
      if (typeof raw.faresDelta === 'number' && raw.faresDelta > 0 && raw.faresDelta <= 5000) {
        crew.faresNaira += Math.round(raw.faresDelta);
      }
      if (typeof raw.deliveredDelta === 'number' && raw.deliveredDelta > 0 && raw.deliveredDelta <= 10) {
        crew.passengersDelivered += Math.floor(raw.deliveredDelta);
      }
      crew.shoutPromptActive = Boolean(crew.nearStopUid || crew.speedKmH < 24);
      if (crew.nearStopName) {
        crew.shoutPromptText = `${crew.nearStopName.split(' ')[0].toUpperCase()}! Enter with your change!`;
      }

      if (crew.faresNaira >= room.coop.targetFaresNaira) {
        finishServerCoopMatch(room, 'TARGET_15000');
      }
      room.coop.dirty = true;
    });

    socket.on('coop:conductor_action', (raw: CoopConductorActionPayload) => {
      const serverId = socketToServer.get(socket.id);
      if (!serverId || !raw || typeof raw !== 'object' || !raw.eventId) return;
      const room = rooms.get(serverId);
      if (!room || room.coop.matchStatus !== 'ACTIVE') return;
      if (room.coop.processedEventIds.has(raw.eventId)) return;
      room.coop.processedEventIds.add(raw.eventId);
      if (room.coop.processedEventIds.size > 400) {
        room.coop.processedEventIds.clear();
      }

      const crew = room.coop.crews.get(raw.crewId);
      if (!crew) return;
      if (crew.conductorPlayerId && crew.conductorPlayerId !== socket.id) return;

      if (raw.kind === 'SET_SPOT' && (raw.spot === 'DOORWAY' || raw.spot === 'AISLE')) {
        crew.conductorSpot = raw.spot;
      } else if (raw.kind === 'SHOUT_ROUTE') {
        if (crew.conductorSpot !== 'DOORWAY') return;
        const occ = new Set(crew.passengers.map((p) => p.seatIdx));
        let added = 0;
        for (let s = 0; s < 12 && added < (crew.smoothStopBonusActive ? 2 : 1); s++) {
          if (!occ.has(s)) {
            crew.passengers.push(...createServerCoopPassengers(crew.z).slice(0, 1).map((p) => ({ ...p, seatIdx: s })));
            added++;
          }
        }
        crew.shoutScore += added > 0 ? 3 : 1;
        crew.faresNaira += added > 0 ? 150 * added : 75;
      } else if (raw.kind === 'COLLECT_FARE' && raw.passengerId) {
        const pax = crew.passengers.find((p) => p.id === raw.passengerId);
        if (pax && !pax.paid && (!pax.blockedByCargo || crew.aisleCargoCleared) && !pax.needsChangeDrama) {
          crew.conductorSpot = 'AISLE';
          pax.paid = true;
          pax.mood = 'HAPPY';
          crew.faresNaira += pax.fareNaira + 50;
          crew.collectedCount += 1;
        }
      } else if (raw.kind === 'RESOLVE_CHANGE' && raw.passengerId) {
        const pax = crew.passengers.find((p) => p.id === raw.passengerId);
        if (pax && !pax.paid) {
          const exact = raw.changeChosenNaira === pax.changeAmountNaira;
          crew.conductorSpot = 'AISLE';
          pax.paid = true;
          pax.needsChangeDrama = false;
          pax.mood = exact ? 'HAPPY' : 'ANNOYED';
          crew.faresNaira += pax.fareNaira + (exact ? 150 : 0);
          crew.collectedCount += 1;
        }
      } else if (raw.kind === 'CLEAR_CARGO') {
        if (!crew.aisleCargoCleared) {
          crew.conductorSpot = 'AISLE';
          crew.aisleCargoCleared = true;
          crew.passengers.forEach((p) => {
            p.blockedByCargo = false;
          });
          crew.faresNaira += 200;
        }
      } else if (raw.kind === 'SHOW_TICKET' || raw.kind === 'PAY_AGBERO') {
        if (crew.conductorSpot === 'DOORWAY') {
          crew.ticketPaid = true;
          crew.nurtwAlertActive = false;
          crew.nurtwStopName = null;
          crew.faresNaira = Math.max(0, crew.faresNaira + (raw.kind === 'SHOW_TICKET' ? 250 : -400));
        }
      }

      if (crew.faresNaira >= room.coop.targetFaresNaira) {
        finishServerCoopMatch(room, 'TARGET_15000');
      }
      room.coop.dirty = true;
      io.to(serverId).emit('coop:state', buildCoopRoomSnapshot(room));
    });

    socket.on('disconnect', () => {
      leaveCurrentRoom(socket);
    });
  });

  // 12Hz delta broadcast loop for active rooms with movement, Co-Op rivals & bus stop queue respawns
  let lastLoopMs = Date.now();
  let lastServersListBroadcastMs = 0;
  const broadcastInterval = setInterval(() => {
    const now = Date.now();
    const dtSec = Math.min(0.25, Math.max(0.02, (now - lastLoopMs) / 1000));
    lastLoopMs = now;
    let anyActive = false;
    for (const [serverId, room] of rooms.entries()) {
      for (const stop of room.stops.values()) {
        if (stop.respawnAtMs !== null && now >= stop.respawnAtMs) {
          stop.waitingCount = 5 + Math.floor(Math.random() * 5);
          stop.cleared = false;
          stop.respawnAtMs = null;
          stop.lastClaimedByPlayerId = null;
          stop.lastClaimedByName = null;
          room.dirty = true;
        }
      }

      if (room.coop.matchStatus === 'ACTIVE' && room.coop.crews.size > 0) {
        room.coop.rivals.forEach((r, idx) => {
          const tpl = COOP_RIVAL_PRESETS[idx] || COOP_RIVAL_PRESETS[0];
          const wave = Math.sin(now * 0.0007 + idx * 2.1);
          const spd = Math.max(24, Math.min(76, tpl.speedKmH + wave * 14));
          r.speedKmH = Math.round(spd);
          r.z += (spd / 3.6) * dtSec * 0.72;
          if (r.z > 5650) r.z = 80;
          const prevF = r.faresNaira;
          r.faresNaira = Math.round(prevF + (tpl.earnPerSec + (wave > 0.35 ? 16 : 0)) * dtSec);
          if (Math.floor(r.faresNaira / 520) > Math.floor(prevF / 520)) {
            r.passengersDelivered += 1;
          }
          if (r.faresNaira >= room.coop.targetFaresNaira) {
            finishServerCoopMatch(room, 'TARGET_15000');
          }
        });
        const elapsedSec = room.coop.startedAtMs ? (now - room.coop.startedAtMs) / 1000 : 0;
        if (elapsedSec >= room.coop.durationSeconds) {
          finishServerCoopMatch(room, 'TIME_EXPIRED');
        }
        room.coop.dirty = true;
      }

      if (room.coop.dirty && room.coop.crews.size > 0) {
        room.coop.dirty = false;
        io.to(serverId).emit('coop:state', buildCoopRoomSnapshot(room));
      }

      if (room.dirty && room.players.size > 0) {
        room.dirty = false;
        anyActive = true;
        io.to(serverId).emit('room:state', buildRoomSnapshot(room));
      }
    }
    if (anyActive && now - lastServersListBroadcastMs >= 2000) {
      lastServersListBroadcastMs = now;
      broadcastServersList();
    }
  }, 85);

  // SSRF-safe image proxy so external http(s) billboard URLs & webpage links draw onto WebGL CanvasTextures without CORS taint
  const isBlockedProxyHost = (hostname: string): boolean => {
    const host = hostname.toLowerCase();
    return (
      host === 'localhost' ||
      host === '127.0.0.1' ||
      host === '::1' ||
      host === '0.0.0.0' ||
      host.endsWith('.local') ||
      host.endsWith('.internal') ||
      /^10\./.test(host) ||
      /^192\.168\./.test(host) ||
      /^172\.(1[6-9]|2\d|3[01])\./.test(host) ||
      /^169\.254\./.test(host)
    );
  };

  const sniffImageMime = (buf: Buffer, headerCt: string): string | null => {
    const ct = headerCt.toLowerCase().split(';')[0].trim();
    if (ct.startsWith('image/')) return ct;
    if (buf.length >= 4) {
      if (buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) return 'image/png';
      if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return 'image/jpeg';
      if (buf[0] === 0x47 && buf[1] === 0x49 && buf[2] === 0x46) return 'image/gif';
      if (
        buf.length >= 12 &&
        buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
        buf.subarray(8, 12).toString('ascii') === 'WEBP'
      ) {
        return 'image/webp';
      }
      const headText = buf.subarray(0, 256).toString('utf8').trimStart();
      if (headText.startsWith('<svg') || headText.startsWith('<?xml')) {
        return 'image/svg+xml';
      }
    }
    return null;
  };

  const extractImageUrlFromHtml = (html: string, baseUrl: string): string | null => {
    const metaMatches = html.match(/<(?:meta|link)\b[^>]*>/gi) || [];
    const candidates: Array<{ priority: number; raw: string }> = [];
    for (const tag of metaMatches) {
      const propMatch = tag.match(/(?:property|name|itemprop)\s*=\s*["']([^"']+)["']/i);
      const relMatch = tag.match(/rel\s*=\s*["']([^"']+)["']/i);
      const contentMatch = tag.match(/(?:content|href)\s*=\s*["']([^"']+)["']/i);
      if (!contentMatch) continue;
      const val = contentMatch[1].trim();
      if (!val || val.startsWith('data:')) continue;
      const key = (propMatch?.[1] || relMatch?.[1] || '').toLowerCase();
      if (key === 'og:image' || key === 'og:image:secure_url' || key === 'og:image:url') {
        candidates.push({ priority: 1, raw: val });
      } else if (key === 'twitter:image' || key === 'twitter:image:src') {
        candidates.push({ priority: 2, raw: val });
      } else if (key === 'image_src' || key === 'image') {
        candidates.push({ priority: 3, raw: val });
      } else if (key.includes('apple-touch-icon') || key === 'icon' || key === 'shortcut icon') {
        candidates.push({ priority: 4, raw: val });
      }
    }
    candidates.sort((a, b) => a.priority - b.priority);
    for (const c of candidates) {
      try {
        const resolved = new URL(c.raw, baseUrl);
        if (resolved.protocol === 'http:' || resolved.protocol === 'https:') {
          return resolved.toString();
        }
      } catch {
        // ignore invalid candidate
      }
    }
    return null;
  };

  app.get('/api/proxy-image', async (req, res) => {
    const rawUrl = typeof req.query.url === 'string' ? req.query.url.trim() : '';
    if (!rawUrl || rawUrl.length > 2048) {
      res.status(400).json({ error: 'Invalid image URL' });
      return;
    }
    let parsed: URL;
    try {
      parsed = new URL(rawUrl);
    } catch {
      res.status(400).json({ error: 'Malformed URL' });
      return;
    }
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      res.status(400).json({ error: 'Only http and https URLs are supported' });
      return;
    }
    if (isBlockedProxyHost(parsed.hostname)) {
      res.status(403).json({ error: 'Private network hosts are blocked' });
      return;
    }
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 9500);
    try {
      const fetchHeaders = {
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
        Accept: 'image/avif,image/webp,image/apng,image/*,text/html;q=0.9,*/*;q=0.8',
      };
      let upstream = await fetch(parsed.toString(), {
        signal: controller.signal,
        redirect: 'follow',
        headers: fetchHeaders,
      });
      if (!upstream.ok) {
        res.status(502).json({ error: `Upstream returned ${upstream.status}` });
        return;
      }
      try {
        const finalUrl = new URL(upstream.url || parsed.toString());
        if (isBlockedProxyHost(finalUrl.hostname)) {
          res.status(403).json({ error: 'Redirect to private network blocked' });
          return;
        }
      } catch {
        // ignore
      }
      let contentType = upstream.headers.get('content-type') || 'application/octet-stream';
      const lenHeader = Number(upstream.headers.get('content-length') || '0');
      if (lenHeader > 6 * 1024 * 1024) {
        res.status(413).json({ error: 'Image too large' });
        return;
      }
      let buf = Buffer.from(await upstream.arrayBuffer());
      if (buf.byteLength > 6 * 1024 * 1024) {
        res.status(413).json({ error: 'Image too large' });
        return;
      }

      // If user pasted a webpage link (e.g., product page, social link, website), resolve its og:image/logo
      if (contentType.toLowerCase().includes('text/html') || contentType.toLowerCase().includes('application/xhtml')) {
        const htmlSnippet = buf.subarray(0, 262144).toString('utf8');
        const extracted = extractImageUrlFromHtml(htmlSnippet, upstream.url || parsed.toString());
        if (!extracted) {
          res.status(415).json({ error: 'No preview image found on linked webpage' });
          return;
        }
        const imgUrl = new URL(extracted);
        if (isBlockedProxyHost(imgUrl.hostname)) {
          res.status(403).json({ error: 'Private network hosts are blocked' });
          return;
        }
        upstream = await fetch(imgUrl.toString(), {
          signal: controller.signal,
          redirect: 'follow',
          headers: fetchHeaders,
        });
        if (!upstream.ok) {
          res.status(502).json({ error: `Extracted image returned ${upstream.status}` });
          return;
        }
        contentType = upstream.headers.get('content-type') || 'application/octet-stream';
        buf = Buffer.from(await upstream.arrayBuffer());
        if (buf.byteLength > 6 * 1024 * 1024) {
          res.status(413).json({ error: 'Image too large' });
          return;
        }
      }

      const detectedMime = sniffImageMime(buf, contentType);
      if (!detectedMime) {
        res.status(415).json({ error: 'Upstream resource is not an image' });
        return;
      }
      res.setHeader('Content-Type', detectedMime);
      res.setHeader('Cache-Control', 'public, max-age=3600');
      res.setHeader('Access-Control-Allow-Origin', '*');
      res.send(buf);
    } catch {
      res.status(502).json({ error: 'Failed to fetch billboard image' });
    } finally {
      clearTimeout(timer);
    }
  });

  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'API route not found' });
  });

  const distDir = path.resolve(import.meta.dirname, 'dist');
  const isDev = process.env.NODE_ENV === 'development' || !fs.existsSync(path.join(distDir, 'index.html'));
  let viteServer: { close: () => Promise<void> } | null = null;

  if (isDev) {
    // Prevent stale HTML / Service Worker caching and never return 200 text/html for missing hashed /assets/* chunks
    app.use((req, res, next) => {
      if (req.path === '/' || req.path === '/index.html' || req.path === '/sw.js') {
        res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
        res.setHeader('Pragma', 'no-cache');
        res.setHeader('Expires', '0');
      }
      if (
        req.path.startsWith('/assets/') &&
        !fs.existsSync(path.join(import.meta.dirname, 'public', req.path))
      ) {
        res.status(404).type('text/plain').send('Asset not found');
        return;
      }
      next();
    });

    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: false, ws: false, watch: null },
      appType: 'spa',
    });
    viteServer = vite;
    app.get('/@vite/client', async (_req, res, next) => {
      try {
        const result = await vite.transformRequest('/@vite/client');
        if (!result?.code) {
          next();
          return;
        }
        const safeCode = result.code.replace(
          'transport.connect(createHMRHandler(handleMessage));',
          '/* HMR disabled: WebSocket transport suppressed */'
        );
        res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
        res.end(safeCode);
      } catch {
        next();
      }
    });
    app.use((req, res, next) => {
      const originalEnd = res.end.bind(res);
      const isHtmlAccept = (req.headers.accept || '').includes('text/html');
      const isAssetExt = /\.(?:js|mjs|cjs|ts|tsx|jsx|css|map|json|wasm|glb|gltf|png|jpg|jpeg|svg|webp|ico|webmanifest|mp3|wav|ogg|woff2?|ttf)$/i.test(req.path);
      const isModulePrefix =
        req.path.startsWith('/src/') ||
        req.path.startsWith('/@') ||
        req.path.startsWith('/node_modules/') ||
        req.path.startsWith('/assets/') ||
        req.path.startsWith('/models/') ||
        req.path.startsWith('/lagos-danfo-bus/');
      const isNonHtmlAsset = isAssetExt || isModulePrefix;
      if (isNonHtmlAsset && req.path !== '/' && req.path !== '/index.html') {
        (res as any).__rejectHtmlFallback = true;
      }
      if (!isNonHtmlAsset && isHtmlAccept) {
        res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
      }
      if ((res as any).__rejectHtmlFallback) {
        const setHeaderOrig = res.setHeader.bind(res);
        const writeHeadOrig = res.writeHead.bind(res);
        res.setHeader = ((name: string, value: any) => {
          if (
            String(name).toLowerCase() === 'content-type' &&
            String(value).toLowerCase().includes('text/html') &&
            res.statusCode < 400
          ) {
            (res as any).__blockedHtmlFallback = true;
            res.statusCode = 404;
            return setHeaderOrig('Content-Type', 'text/plain; charset=utf-8');
          }
          return setHeaderOrig(name, value);
        }) as any;
        res.writeHead = ((statusCode: number, statusMessage?: any, headers?: any) => {
          const hdrs = typeof statusMessage === 'object' ? statusMessage : headers;
          let isHtmlHeader = false;
          if (hdrs) {
            for (const [k, v] of Object.entries(hdrs)) {
              if (k.toLowerCase() === 'content-type' && String(v).toLowerCase().includes('text/html')) {
                isHtmlHeader = true;
                hdrs[k] = 'text/plain; charset=utf-8';
              }
            }
          }
          if (isHtmlHeader && statusCode < 400) {
            (res as any).__blockedHtmlFallback = true;
            res.statusCode = 404;
            return typeof statusMessage === 'object'
              ? writeHeadOrig(404, hdrs)
              : writeHeadOrig(404, 'Not Found', hdrs);
          }
          return typeof statusMessage === 'object'
            ? writeHeadOrig(statusCode, statusMessage)
            : writeHeadOrig(statusCode, statusMessage, headers);
        }) as any;
        res.end = ((chunk?: any, ...rest: any[]) => {
          const textSample =
            typeof chunk === 'string'
              ? chunk.slice(0, 64).toLowerCase()
              : Buffer.isBuffer(chunk)
              ? chunk.subarray(0, 64).toString('utf8').toLowerCase()
              : '';
          if ((res as any).__blockedHtmlFallback || (textSample.includes('<!doctype html') || textSample.includes('<html'))) {
            if (res.statusCode < 400) res.statusCode = 404;
            setHeaderOrig('Content-Type', 'text/plain; charset=utf-8');
            return originalEnd('Asset not found');
          }
          return originalEnd(chunk, ...rest);
        }) as any;
      }
      // For large /src/ TS/TSX modules (e.g., ThreeDrivingEngine.ts & ThreeDrivingSimulator.tsx),
      // strip giant inline base64 source maps (up to 4MB each!) and gzip-compress when accepted
      // so the preview proxy never stalls on "Starting Lagos 3D Engine...".
      const isLargeSrcModule =
        req.method === 'GET' &&
        (req.path.startsWith('/src/') || req.path.startsWith('/node_modules/.vite/deps/')) &&
        /\.(?:js|mjs|ts|tsx|jsx)$/i.test(req.path);
      if (isLargeSrcModule) {
        const setHeaderOrig = res.setHeader.bind(res);
        const removeHeaderOrig = res.removeHeader.bind(res);
        const writeOrig = res.write.bind(res);
        const endOrig = res.end.bind(res);
        const chunks: Buffer[] = [];
        let bypassed = false;

        res.write = ((chunk: any, encoding?: any, cb?: any) => {
          if (bypassed || res.headersSent) {
            return writeOrig(chunk, encoding, cb);
          }
          if (chunk != null) {
            chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk, typeof encoding === 'string' ? (encoding as BufferEncoding) : 'utf8'));
          }
          if (typeof encoding === 'function') encoding();
          else if (typeof cb === 'function') cb();
          return true;
        }) as any;

        res.end = ((chunk?: any, encoding?: any, cb?: any) => {
          if (bypassed || res.headersSent) {
            return endOrig(chunk, encoding, cb);
          }
          if (chunk != null && typeof chunk !== 'function') {
            chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk, typeof encoding === 'string' ? (encoding as BufferEncoding) : 'utf8'));
          }
          const ct = String(res.getHeader('content-type') || '').toLowerCase();
          const alreadyEncoded = Boolean(res.getHeader('content-encoding'));
          if (res.statusCode === 204 || res.statusCode === 304 || res.statusCode >= 400 || alreadyEncoded || !ct.includes('javascript')) {
            bypassed = true;
            const raw = Buffer.concat(chunks);
            if (raw.length > 0) setHeaderOrig('Content-Length', raw.length);
            return endOrig(raw.length > 0 ? raw : undefined, typeof encoding === 'function' ? encoding : cb);
          }

          let raw = Buffer.concat(chunks);
          // Strip inline base64 source map comment on large modules (> 200KB) to cut transfer size ~68%
          if (raw.length > 200 * 1024) {
            const marker = Buffer.from('//# sourceMappingURL=data:');
            const idx = raw.lastIndexOf(marker);
            if (idx > 0) {
              raw = raw.subarray(0, idx);
            }
          }

          const acceptEncoding = String(req.headers['accept-encoding'] || '').toLowerCase();
          if (acceptEncoding.includes('gzip') && raw.length > 16 * 1024) {
            zlib.gzip(raw, { level: 1 }, (err, gz) => {
              bypassed = true;
              if (err || !gz) {
                removeHeaderOrig('Content-Length');
                setHeaderOrig('Content-Length', raw.length);
                endOrig(raw, typeof encoding === 'function' ? encoding : cb);
                return;
              }
              removeHeaderOrig('ETag');
              setHeaderOrig('Content-Encoding', 'gzip');
              setHeaderOrig('Vary', 'Accept-Encoding');
              setHeaderOrig('Content-Length', gz.length);
              endOrig(gz, typeof encoding === 'function' ? encoding : cb);
            });
            return res;
          }

          bypassed = true;
          removeHeaderOrig('ETag');
          setHeaderOrig('Content-Length', raw.length);
          return endOrig(raw, typeof encoding === 'function' ? encoding : cb);
        }) as any;
      }
      vite.middlewares(req, res, next);
    });
  } else {
    app.use(
      express.static(distDir, {
        setHeaders: (res, filePath) => {
          if (filePath.endsWith('index.html') || filePath.endsWith('sw.js')) {
            res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
            res.setHeader('Pragma', 'no-cache');
            res.setHeader('Expires', '0');
          }
        },
      })
    );
    app.get('*', (req, res, next) => {
      if (req.path.startsWith('/api/') || req.path.startsWith('/socket.io')) {
        next();
        return;
      }
      if (
        req.path.startsWith('/assets/') ||
        req.path.startsWith('/src/') ||
        req.path.startsWith('/@') ||
        req.path.startsWith('/node_modules/') ||
        req.path.startsWith('/models/') ||
        req.path.startsWith('/lagos-danfo-bus/') ||
        /\.(?:js|mjs|cjs|ts|tsx|jsx|css|map|json|wasm|glb|gltf|png|jpg|jpeg|svg|webp|ico|txt|webmanifest|mp3|wav|ogg|woff2?|ttf)$/i.test(req.path)
      ) {
        res.status(404).type('text/plain').send('Asset not found');
        return;
      }
      res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
      res.setHeader('Pragma', 'no-cache');
      res.setHeader('Expires', '0');
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  server.listen(PORT, '0.0.0.0', () => {
    console.log(`LagosExpress server listening on http://0.0.0.0:${PORT} (${isDev ? 'dev' : 'prod'})`);
  });

  const shutdown = async () => {
    clearInterval(broadcastInterval);
    io.close();
    if (viteServer) {
      try {
        await viteServer.close();
      } catch {}
    }
    server.close(() => {
      process.exit(0);
    });
    setTimeout(() => process.exit(0), 1000).unref();
  };
  process.on('SIGTERM', () => { void shutdown(); });
  process.on('SIGINT', () => { void shutdown(); });
}

startServer().catch((err) => {
  console.error('Failed to start LagosExpress server:', err);
  process.exit(1);
});
