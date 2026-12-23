import { GasStationBay, JunctionStop } from '../types/game';
import {
  BOUTIQUE_LOCATION_METERS,
  DEFAULT_GAS_STATIONS,
  DEFAULT_JUNCTIONS,
  DEFAULT_ROADSIDE_SHOPS,
  HOUSING_AGENCY_LOCATION,
  LOUNGE_LOCATION_METERS,
  MOBILE_TOILET_SPOTS,
  MOTOR_PARK_SPAWN_LOCATIONS,
  MUILOX_CLUB_LOCATION,
  NURTW_MAJOR_PARK_UIDS,
  PLAYER_HOUSE_LOCATIONS,
  BLUE_LINE_STATIONS,
  CIVIL_REGISTRY_LOCATION,
  EYE_FITNESS_GYMS,
} from './config';
import {
  SMALL_STREET_DISTRICTS,
  SMALL_STREET_SHOP_SPOTS,
  SmallStreetDistrict,
  findSmallStreetDistrictAt,
  isPointInsideRect,
} from './three/smallStreets';
import { DEALERSHIP_SHOWROOMS } from './dealershipData';
import { NAMED_MAP_NPCS } from './npcData';
import {
  APAPA_PORT_TERMINAL,
  BANGOTE_REFINERY_LANDMARK,
  COMPUTER_VILLAGE_PLAZA,
  ISLAND_BEACHES,
  LAGOS_GARAGES,
  LAGOS_HOTELS,
  LUFASO_PARK_LANDMARK,
  NAHCO_EXPORT_TERMINAL,
  OFFICE_SPACES_FOR_RENT,
} from './economyData';
import { IKOYI_LINK_APEX, IKOYI_LINK_CURVE_SAMPLES } from './three/IkoyiLinkBridge';

export type MapPinCategory =
  | 'PARK'
  | 'BUS_STOP'
  | 'FUEL'
  | 'MECHANIC'
  | 'GARAGE'
  | 'SAFEHOUSE'
  | 'SHOP'
  | 'DEALERSHIP'
  | 'NPC'
  | 'PORT'
  | 'HOTEL'
  | 'LANDMARK'
  | 'HOME'
  | 'MISSION'
  | 'WAYBILL'
  | 'NPC_TASK';

export type MapFilterCategory =
  | 'ALL'
  | 'PARK'
  | 'BUS_STOP'
  | 'GARAGE'
  | 'FUEL'
  | 'MECHANIC'
  | 'SHOP'
  | 'DEALERSHIP'
  | 'PORT'
  | 'HOTEL'
  | 'NPC'
  | 'SAFEHOUSE';

export interface LagosMapPin {
  id: string;
  uid?: string;
  name: string;
  shortLabel: string;
  district: string;
  areaGroup: 'MAINLAND' | 'AIRPORT' | 'BRIDGE' | 'ISLAND';
  category: MapPinCategory;
  x: number;
  z: number;
  icon: string;
  description: string;
  fareNaira?: number;
  fuelPricePerLiter?: number;
  waitingPassengers?: number;
  priority: number; // Higher = shown earlier in decluttered view
  landmarkTag?: string;
}

export interface RoadPolyline {
  id: string;
  name: string;
  kind: 'EXPRESSWAY' | 'BRIDGE' | 'RAMP' | 'SPUR' | 'ISLAND_ROAD' | 'MARKET_CORRIDOR';
  widthMeters: number;
  points: Array<{ x: number; z: number }>;
}

export interface TrafficSegment {
  id: string;
  label: string;
  points: Array<{ x: number; z: number }>;
  level: 'CLEAR' | 'MODERATE' | 'HEAVY';
}

export interface WorldPoint {
  x: number;
  z: number;
}

export interface ParkZoneDef {
  id: string;
  label: string;
  center: WorldPoint;
  polygon: WorldPoint[];
}

export interface MapZoneLabelDef {
  id: string;
  label: string;
  x: number;
  z: number;
  kind: 'WATER' | 'DISTRICT' | 'SUBZONE';
  minZoom?: number;
}

export const LAGOS_MAP_THEME = {
  lagoonWater: '#101F36',
  creekWater: '#0B1729',
  landmassBase: '#1E2634',
  landmassBlock: '#232D3E',
  landmassBlockStroke: '#2B3648',
  parkGreenZone: '#19382F',
  parkGreenStroke: '#244F42',
  primaryHighwayAndBridge: '#3E4D64',
  highwayCasing: '#2A3547',
  secondaryStreet: '#293446',
  coastlineEdgeStroke: '#162A45',
  activeGpsRoute: '#38BDF8',
} as const;

/**
 * True-to-Lagos curved coastline polygons in world (x, z) meters.
 * Calibrated so all playable corridors, roads, bridges, airports, ports, beaches,
 * and buildings remain cleanly supported while matching real Lagos geography.
 */
export const LAGOS_COASTLINE_POLYGONS: {
  mainland: WorldPoint[];
  lagosIslandAndIkoyi: WorldPoint[];
  bananaIsland: WorldPoint[];
  victoriaIslandAndLekki: WorldPoint[];
  fiveCowrieCreekChannel: WorldPoint[];
} = {
  mainland: [
    { x: -340, z: -260 },
    { x: 340, z: -260 },
    { x: 340, z: 1992 },
    { x: 118, z: 1992 },
    { x: 32, z: 1994 },
    { x: 18, z: 2225 },
    { x: 16, z: 2305 },
    { x: 17, z: 2560 },
    { x: 18, z: 2740 },
    { x: 12, z: 2880 },
    { x: 18, z: 3060 },
    { x: 17, z: 3260 },
    { x: 12, z: 3360 },
    { x: 11, z: 3920 },
    { x: 12, z: 4480 },
    { x: 16, z: 4650 },
    { x: 18, z: 4860 },
    { x: 17, z: 5120 },
    { x: 14, z: 5340 },
    { x: 12, z: 5435 },
    { x: -75, z: 5450 },
    { x: -165, z: 5440 },
    { x: -255, z: 5420 },
    { x: -340, z: 5390 },
  ],
  lagosIslandAndIkoyi: [
    { x: 60, z: 5714 },
    { x: 56, z: 5650 },
    { x: 64, z: 5595 },
    { x: 96, z: 5568 },
    { x: 164, z: 5562 },
    { x: 222, z: 5588 },
    { x: 254, z: 5645 },
    { x: 256, z: 5720 },
    { x: 214, z: 5742 },
    { x: 218, z: 5798 },
    { x: 288, z: 5820 },
    { x: 326, z: 5905 },
    { x: 342, z: 6035 },
    { x: 338, z: 6200 },
    { x: 318, z: 6365 },
    { x: 282, z: 6495 },
    { x: 236, z: 6610 },
    { x: 184, z: 6685 },
    { x: 146, z: 6640 },
    { x: 122, z: 6480 },
    { x: 118, z: 5714 },
  ],
  bananaIsland: [
    { x: 248, z: 5648 },
    { x: 292, z: 5630 },
    { x: 322, z: 5535 },
    { x: 368, z: 5498 },
    { x: 414, z: 5545 },
    { x: 424, z: 5665 },
    { x: 404, z: 5795 },
    { x: 358, z: 5875 },
    { x: 304, z: 5855 },
    { x: 282, z: 5755 },
    { x: 280, z: 5680 },
    { x: 248, z: 5682 },
  ],
  victoriaIslandAndLekki: [
    { x: 48, z: 5806 },
    { x: 120, z: 5806 },
    { x: 122, z: 6380 },
    { x: 158, z: 6415 },
    { x: 168, z: 6560 },
    { x: 236, z: 6640 },
    { x: 236, z: 7345 },
    { x: 154, z: 7375 },
    { x: 138, z: 7490 },
    { x: 176, z: 7535 },
    { x: 236, z: 7660 },
    { x: 242, z: 8680 },
    { x: 215, z: 9120 },
    { x: 146, z: 9355 },
    { x: 144, z: 9440 },
    { x: 218, z: 9540 },
    { x: 256, z: 10240 },
    { x: 258, z: 11520 },
    { x: 196, z: 11685 },
    { x: 58, z: 11685 },
    { x: 42, z: 10850 },
    { x: 40, z: 9420 },
    { x: 36, z: 8300 },
    { x: 34, z: 7150 },
    { x: 34, z: 6250 },
    { x: 36, z: 5850 },
  ],
  fiveCowrieCreekChannel: [
    { x: -120, z: 5714 },
    { x: 120, z: 5714 },
    { x: 120, z: 5804 },
    { x: 44, z: 5804 },
    { x: 34, z: 5840 },
    { x: -120, z: 5840 },
  ],
};

export const LAGOS_PARK_ZONES: ParkZoneDef[] = [
  {
    id: 'unilag_green',
    label: 'UNILAG Lagoon Park',
    center: { x: 30, z: 3135 },
    polygon: [
      { x: 25.2, z: 3085 },
      { x: 36, z: 3095 },
      { x: 35, z: 3205 },
      { x: 18, z: 3215 },
    ],
  },
  {
    id: 'national_theatre_green',
    label: 'National Theatre Grounds',
    center: { x: -46, z: 4945 },
    polygon: [
      { x: -72, z: 4895 },
      { x: -20, z: 4895 },
      { x: -20, z: 5005 },
      { x: -72, z: 5005 },
    ],
  },
  {
    id: 'tinubu_square_green',
    label: 'Tinubu Square',
    center: { x: 186, z: 5672 },
    polygon: [
      { x: 168, z: 5652 },
      { x: 204, z: 5652 },
      { x: 204, z: 5692 },
      { x: 168, z: 5692 },
    ],
  },
  {
    id: 'freedom_park_green',
    label: 'Freedom Park Lagos',
    center: { x: 186, z: 6102 },
    polygon: [
      { x: 168, z: 6062 },
      { x: 214, z: 6068 },
      { x: 206, z: 6146 },
      { x: 168, z: 6140 },
    ],
  },
  {
    id: 'ikoyi_park_green',
    label: 'Ikoyi Green Belt',
    center: { x: 192, z: 6235 },
    polygon: [
      { x: 168, z: 6180 },
      { x: 222, z: 6188 },
      { x: 198, z: 6290 },
      { x: 168, z: 6285 },
    ],
  },
  {
    id: 'lufaso_park_green',
    label: 'Lufaso Park Reserve',
    center: { x: 180, z: 10450 },
    polygon: [
      { x: 140, z: 10260 },
      { x: 228, z: 10260 },
      { x: 228, z: 10640 },
      { x: 140, z: 10640 },
    ],
  },
];

export const LAGOS_MAP_ZONE_LABELS: MapZoneLabelDef[] = [
  { id: 'lbl-lagoon', label: 'LAGOS LAGOON', x: 168, z: 3650, kind: 'WATER', minZoom: 0.08 },
  { id: 'lbl-creek', label: 'FIVE COWRIE CREEK', x: 245, z: 6880, kind: 'WATER', minZoom: 0.16 },
  { id: 'lbl-ikeja', label: 'IKEJA / AGEGE', x: -75, z: 420, kind: 'DISTRICT', minZoom: 0.08 },
  { id: 'lbl-oshodi', label: 'OSHODI HUB', x: -75, z: 1850, kind: 'DISTRICT', minZoom: 0.08 },
  { id: 'lbl-unilag', label: 'University of Lagos', x: 16, z: 3120, kind: 'SUBZONE', minZoom: 0.14 },
  { id: 'lbl-tejuosho', label: 'Tejuosho Market', x: -34, z: 3320, kind: 'SUBZONE', minZoom: 0.2 },
  { id: 'lbl-yaba', label: 'YABA / SURULERE', x: -78, z: 3650, kind: 'DISTRICT', minZoom: 0.08 },
  { id: 'lbl-lagos-mainland', label: 'LAGOS MAINLAND', x: -55, z: 4250, kind: 'DISTRICT', minZoom: 0.08 },
  { id: 'lbl-ebute', label: 'Ebute-Metta', x: 16, z: 4680, kind: 'SUBZONE', minZoom: 0.14 },
  { id: 'lbl-jaekel', label: 'Jaekel House', x: -24, z: 4725, kind: 'SUBZONE', minZoom: 0.16 },
  { id: 'lbl-nat-theatre', label: 'National Theatre', x: -58, z: 4940, kind: 'SUBZONE', minZoom: 0.14 },
  { id: 'lbl-apapa-park', label: 'Apapa Amusement Park', x: -64, z: 5215, kind: 'SUBZONE', minZoom: 0.16 },
  { id: 'lbl-banana', label: 'BANANA ISLAND', x: 304, z: 5685, kind: 'DISTRICT', minZoom: 0.1 },
  { id: 'lbl-lagos-island', label: 'Lagos Island', x: 148, z: 5890, kind: 'DISTRICT', minZoom: 0.1 },
  { id: 'lbl-oto-awori', label: 'Oto-Awori', x: 196, z: 5845, kind: 'SUBZONE', minZoom: 0.14 },
  { id: 'lbl-ikoyi', label: 'IKOYI ISLAND', x: 244, z: 6160, kind: 'DISTRICT', minZoom: 0.08 },
  { id: 'lbl-ikoyi-club', label: 'Ikoyi Club 1938 Golf', x: 215, z: 6040, kind: 'SUBZONE', minZoom: 0.16 },
  { id: 'lbl-bourdillon', label: 'Bourdillon Rd', x: 245, z: 6260, kind: 'SUBZONE', minZoom: 0.16 },
  { id: 'lbl-parkview', label: 'Parkview Estate', x: 292, z: 6085, kind: 'SUBZONE', minZoom: 0.16 },
  { id: 'lbl-osborne', label: 'Osborne Foreshore', x: 268, z: 5830, kind: 'SUBZONE', minZoom: 0.16 },
  { id: 'lbl-freedom', label: 'Freedom Park Lagos', x: 186, z: 6102, kind: 'SUBZONE', minZoom: 0.18 },
  { id: 'lbl-tinubu', label: 'Tinubu Square', x: 186, z: 5672, kind: 'SUBZONE', minZoom: 0.18 },
  { id: 'lbl-idumota', label: 'Idumota Market', x: 150, z: 5605, kind: 'SUBZONE', minZoom: 0.18 },
  { id: 'lbl-vi', label: 'VICTORIA ISLAND', x: 96, z: 6520, kind: 'DISTRICT', minZoom: 0.08 },
  { id: 'lbl-eko-hotel', label: 'Eko Hotel And Suites', x: 132, z: 6618, kind: 'SUBZONE', minZoom: 0.16 },
  { id: 'lbl-lekki', label: 'LEKKI PHASE 1', x: 96, z: 7750, kind: 'DISTRICT', minZoom: 0.08 },
  { id: 'lbl-ajah', label: 'CHEVRON / AJAH', x: 96, z: 8950, kind: 'DISTRICT', minZoom: 0.08 },
  { id: 'lbl-sangotedo', label: 'SANGOTEDO • LUFASO', x: 160, z: 10450, kind: 'DISTRICT', minZoom: 0.1 },
  { id: 'lbl-epe', label: 'EPE EXPRESSWAY', x: 112, z: 11380, kind: 'DISTRICT', minZoom: 0.1 },
];

export const WORLD_GAS_STATION_COORDS: Record<string, { x: number; z: number; brand: string }> = {
  'gas-0': { x: -27.0, z: 210, brand: 'KONOIL' },
  'gas-1': { x: 27.0, z: 520, brand: 'TOTAL' },
  'gas-2': { x: 27.0, z: 1750, brand: 'ORANDO' },
  'gas-3': { x: -27.0, z: 2660, brand: 'NPMC' },
  'gas-4': { x: -27.0, z: 3980, brand: 'ARNOVA' },
  'gas-5': { x: -27.0, z: 4910, brand: 'MRS' },
  'gas-isl-1': { x: 114.5, z: 8920, brand: 'MOBIL' },
  'gas-isl-2': { x: 61.5, z: 6680, brand: 'TOTAL' },
  'gas-isl-3': { x: 61.5, z: 7580, brand: 'ETERNA' },
  'gas-isl-4': { x: 114.5, z: 8260, brand: 'ORANDO' },
  'gas-isl-5': { x: 61.5, z: 9080, brand: 'NPMC' },
  'gas-isl-shpell': { x: 61.5, z: 9295, brand: 'SHPELL' },
};

export const WORLD_MECHANIC_COMPOUNDS = [
  {
    id: 'mech-0',
    name: 'Baba Suwe Drive-In Mechanic Compound',
    shortLabel: 'Baba Suwe Mechanic',
    mechanicName: 'Baba Suwe',
    district: 'Ikeja / Oshodi Outbound • Mainland',
    specialty: 'Engine Overhaul · Radiator · Bull-Bar & Sound System',
    x: 43.5,
    z: 95,
  },
  {
    id: 'mech-1',
    name: 'Ladipo Auto Parts & Mechanic Village',
    shortLabel: 'Ladipo Mechanic Village',
    mechanicName: 'Baba Kazeem',
    district: 'Ladipo / Mushin • Mainland',
    specialty: 'Complete Chassis Repair · Turbo · Custom Upgrades',
    x: -43.5,
    z: 1160,
  },
  {
    id: 'mech-2',
    name: 'Surulere / Costain Express Mechanic Yard',
    shortLabel: 'Costain Mechanic Yard',
    mechanicName: 'Master Kabiru',
    district: 'Surulere / Costain • Mainland',
    specialty: 'Heavy Duty Shocks · Brake Servicing · Body Work',
    x: -43.5,
    z: 2295,
  },
  {
    id: 'mech-isl-1',
    name: 'VI / Ozumba Mbadiwe Auto Clinic & Diagnostics',
    shortLabel: 'VI Auto Clinic',
    mechanicName: 'Engr. Tobi',
    district: 'Victoria Island / Ozumba • Island',
    specialty: 'Hybrid & AC Servicing · Suspension · Express Overhaul',
    x: 58.5,
    z: 6960,
  },
  {
    id: 'mech-isl-2',
    name: 'Lekki / Jakande Express Autocare Village',
    shortLabel: 'Lekki Autocare',
    mechanicName: 'Master Femi',
    district: 'Ikate / Jakande • Island',
    specialty: 'Heavy Duty Brakes · Gearboxes · Tyre & Radiator Bay',
    x: 117.5,
    z: 8760,
  },
  {
    id: 'custom-car-alaba',
    name: 'Alaba Custom Danfo & Signwriter',
    shortLabel: 'Alaba Custom Shop',
    mechanicName: 'Bro Shola',
    district: 'Allen / Ikeja Corridor • Mainland',
    specialty: 'Custom Spray Paint · Body Kits · Slogans · Horns',
    x: 43.5,
    z: 1460,
  },
] as const;

export const WORLD_BRT_TERMINALS = [
  {
    id: 'oshodi-brt-1',
    name: 'Oshodi BRT Terminal 1 (LAMATA Hub)',
    shortLabel: 'Oshodi BRT 1',
    district: 'Ikeja / Oshodi Gate',
    x: -17.5,
    z: 96,
    description: 'Dedicated blue BRT lane hub near Motor Park exit. Poach waiting commuters!',
  },
  {
    id: 'oshodi-brt-2',
    name: 'Oshodi Transport Interchange (BRT 2)',
    shortLabel: 'Oshodi BRT 2',
    district: 'Oshodi Interchange',
    x: -17.5,
    z: 1830,
    description: 'High-capacity LAMATA blue bus interchange at Oshodi.',
  },
] as const;

export const LAGOS_ROAD_POLYLINES: RoadPolyline[] = [
  {
    id: 'main-expressway',
    name: 'Agege Motor Rd / Ikorodu / Western Ave Expressway',
    kind: 'EXPRESSWAY',
    widthMeters: 28,
    points: [
      { x: 0, z: -40 },
      { x: 0, z: 5380 },
    ],
  },
  {
    id: 'airport-spur',
    name: 'MMIA International Airport Loop',
    kind: 'SPUR',
    widthMeters: 18,
    points: [
      { x: -24, z: 1612 },
      { x: -124, z: 1612 },
      { x: -124, z: 1668 },
      { x: -24, z: 1668 },
    ],
  },
  {
    id: 'apapa-port-spur',
    name: 'Apapa Wharf & Tin Can Port Access Road',
    kind: 'SPUR',
    widthMeters: 18,
    points: [
      { x: -12, z: 5270 },
      { x: -115, z: 5270 },
    ],
  },
  {
    id: 'oworonshoki-ramp',
    name: 'Oworonshoki Interchange Ramp',
    kind: 'RAMP',
    widthMeters: 18,
    points: [
      { x: 12, z: 2020 },
      { x: 52, z: 2092 },
      { x: 88, z: 2150 },
    ],
  },
  {
    id: 'oworonshoki-clover-loop',
    name: 'Oworonshoki Mainland Interchange Loops',
    kind: 'RAMP',
    widthMeters: 10,
    points: [
      { x: 0, z: 1965 },
      { x: 26, z: 1985 },
      { x: 30, z: 2042 },
      { x: 10, z: 2070 },
    ],
  },
  {
    id: 'third-mainland-bridge',
    name: 'Third Mainland Bridge',
    kind: 'BRIDGE',
    widthMeters: 86,
    points: [
      { x: 88, z: 2160 },
      { x: 88, z: 5500 },
    ],
  },
  {
    id: 'eko-bridge-approach',
    name: 'Eko Bridge & Costain Interchange Approach',
    kind: 'BRIDGE',
    widthMeters: 18,
    points: [
      { x: 0, z: 5000 },
      { x: 28, z: 5065 },
      { x: 40, z: 5185 },
      { x: 76, z: 5405 },
      { x: 112, z: 5560 },
      { x: 128, z: 5625 },
    ],
  },
  {
    id: 'carter-bridge-approach',
    name: 'Carter Bridge (Ebute-Metta → Idumota)',
    kind: 'BRIDGE',
    widthMeters: 16,
    points: [
      { x: 14, z: 4720 },
      { x: 38, z: 4860 },
      { x: 74, z: 5260 },
      { x: 128, z: 5545 },
      { x: 148, z: 5605 },
    ],
  },
  {
    id: 'banana-island-link',
    name: 'Banana Island Access Road',
    kind: 'ISLAND_ROAD',
    widthMeters: 12,
    points: [
      { x: 166, z: 5665 },
      { x: 222, z: 5665 },
      { x: 282, z: 5665 },
      { x: 318, z: 5620 },
    ],
  },
  {
    id: 'island-adeniji-cms',
    name: 'Adeniji Adele – Marina – TBS – Onikan Loop',
    kind: 'ISLAND_ROAD',
    widthMeters: 24,
    points: [
      { x: 96, z: 5505 },
      { x: 128, z: 5625 },
      { x: 143, z: 5685 },
      { x: 143, z: 6355 },
      { x: 128, z: 6355 },
      { x: 88, z: 6355 },
    ],
  },
  {
    id: 'lekki-ikoyi-link-bridge',
    name: 'Lekki–Ikoyi Link Bridge (Five Cowrie Creek)',
    kind: 'BRIDGE',
    widthMeters: 22.4,
    points: [
      { x: 143, z: 6355 },
      ...IKOYI_LINK_CURVE_SAMPLES.filter((_, idx) => idx % 10 === 0 || idx === IKOYI_LINK_CURVE_SAMPLES.length - 1).map((s) => ({
        x: Math.round(s.x * 10) / 10,
        z: Math.round(s.z * 10) / 10,
      })),
      { x: 88, z: 7504 },
    ],
  },
  {
    id: 'island-obalende-vi',
    name: 'Obalende Underbridge – Falomo Bridge – VI Boulevard',
    kind: 'ISLAND_ROAD',
    widthMeters: 44,
    points: [
      { x: 88, z: 5500 },
      { x: 88, z: 5940 },
    ],
  },
  {
    id: 'island-vi-lekki-ajah',
    name: 'Victoria Island – Lekki – Chevron – Ajah Expressway',
    kind: 'EXPRESSWAY',
    widthMeters: 44,
    points: [
      { x: 88, z: 5940 },
      { x: 88, z: 9415 },
    ],
  },
  {
    id: 'ajah-underbridge-uturn',
    name: 'Ajah Under-Bridge U-Turn Loop (Return to Toll Gate)',
    kind: 'RAMP',
    widthMeters: 20,
    points: [
      { x: 74, z: 9380 },
      { x: 64, z: 9465 },
      { x: 64, z: 9565 },
      { x: 112, z: 9565 },
      { x: 112, z: 9465 },
      { x: 102, z: 9380 },
    ],
  },
  {
    id: 'ajah-epe-bridge',
    name: 'Ajah – Epe Elevated Overpass Bridge',
    kind: 'BRIDGE',
    widthMeters: 34,
    points: [
      { x: 88, z: 9415 },
      { x: 88, z: 9855 },
    ],
  },
  {
    id: 'island-sangotedo-epe',
    name: 'Ajah – Sangotedo (Lufaso Park) – Epe Expressway',
    kind: 'EXPRESSWAY',
    widthMeters: 44,
    points: [
      { x: 88, z: 9855 },
      { x: 88, z: 11540 },
      { x: 106, z: 11540 },
      { x: 106, z: 11490 },
      { x: 88, z: 11490 },
    ],
  },
  {
    id: 'market-corridor-oshodi',
    name: 'Oshodi Central Market Passage',
    kind: 'MARKET_CORRIDOR',
    widthMeters: 10.5,
    points: [
      { x: -13.5, z: 1720 },
      { x: -22.5, z: 1720 },
      { x: -22.5, z: 2140 },
      { x: -13.5, z: 2140 },
    ],
  },
  {
    id: 'market-corridor-yaba',
    name: 'Yaba / Tejuosho Market Backstreet',
    kind: 'MARKET_CORRIDOR',
    widthMeters: 10.5,
    points: [
      { x: -13.5, z: 2960 },
      { x: -22.5, z: 2960 },
      { x: -22.5, z: 3460 },
      { x: -13.5, z: 3460 },
    ],
  },
];

export function getDistrictForJunction(j: JunctionStop): {
  district: string;
  areaGroup: LagosMapPin['areaGroup'];
} {
  const z = j.distanceMarkerMeters;
  if (j.uid.includes('airport')) {
    return { district: 'MMIA Airport • Ikeja', areaGroup: 'AIRPORT' };
  }
  if (z >= 10950) {
    return { district: 'Epe • Lekki–Epe Corridor', areaGroup: 'ISLAND' };
  }
  if (z >= 9950) {
    return { district: 'Sangotedo / Lufaso Park • Island', areaGroup: 'ISLAND' };
  }
  if (z >= 8000) {
    return { district: 'Chevron / Ajah • Island', areaGroup: 'ISLAND' };
  }
  if (z >= 6850) {
    return { district: 'Lekki Phase 1 • Island', areaGroup: 'ISLAND' };
  }
  if (z >= 5960) {
    return j.xOffsetMeters && j.xOffsetMeters > 118
      ? { district: 'TBS / Marina • Lagos Island', areaGroup: 'ISLAND' }
      : { district: 'Victoria Island / Ikoyi', areaGroup: 'ISLAND' };
  }
  if (z >= 5500) {
    return { district: 'Lagos Island / Marina', areaGroup: 'ISLAND' };
  }
  if (z < 520) {
    return { district: 'Agege / Mangoro • Mainland', areaGroup: 'MAINLAND' };
  }
  if (z < 1400) {
    return { district: 'Ikeja • Mainland', areaGroup: 'MAINLAND' };
  }
  if (z < 2050) {
    return { district: 'Oshodi • Mainland', areaGroup: 'MAINLAND' };
  }
  if (z < 2960) {
    return { district: 'Maryland / Ojota / Ketu • Mainland', areaGroup: 'MAINLAND' };
  }
  if (z < 3850) {
    return { district: 'Obanikoro / Palmgrove / Mushin • Mainland', areaGroup: 'MAINLAND' };
  }
  if (z < 4650) {
    return { district: 'Yaba / Ojuelegba • Mainland', areaGroup: 'MAINLAND' };
  }
  return { district: 'Surulere / Costain / Mile 2 • Mainland', areaGroup: 'MAINLAND' };
}

function makeShortStopLabel(name: string): string {
  return name
    .replace(' (Bay 02)', '')
    .replace(' (Computer Village)', '')
    .replace(' (Independence Tunnel)', '')
    .replace(' (Western Ave)', '')
    .replace(' (3rd Mainland Island Foot)', '')
    .replace(' (3rd Mainland Exit)', '')
    .replace(' (Falomo / Eko Hotel)', ' (VI)')
    .replace(' Waterfront Terminal', '')
    .replace(' Bus Stop', '')
    .replace(' International Terminal (Ikeja)', ' Intl Airport');
}

export function buildLagosMapPins(params?: {
  junctions?: JunctionStop[];
  gasStations?: GasStationBay[];
  homeTierIndex?: number;
  ownedGarageIds?: string[];
  garageStoredVehicles?: Record<string, string | null>;
}): LagosMapPin[] {
  const junctions = params?.junctions?.length ? params.junctions : DEFAULT_JUNCTIONS;
  const gasStations = params?.gasStations?.length ? params.gasStations : DEFAULT_GAS_STATIONS;
  const activeHomeTier = typeof params?.homeTierIndex === 'number' ? params.homeTierIndex : 0;
  const ownedGarageSet = new Set(params?.ownedGarageIds || []);
  const storedVehicleMap = params?.garageStoredVehicles || {};

  const pins: LagosMapPin[] = [];

  // 1. All Bus Stops & Motor Parks from active world registry
  junctions.forEach((j, index) => {
    const isPark = NURTW_MAJOR_PARK_UIDS.has(j.uid);
    const isAirport = j.uid.includes('airport');
    const curbX = j.side === 'LEFT' ? 14.8 : -14.8;
    const x = typeof j.xOffsetMeters === 'number' ? j.xOffsetMeters : curbX;
    const z = j.distanceMarkerMeters;
    const { district, areaGroup } = getDistrictForJunction(j);

    pins.push({
      id: `stop-${j.uid}`,
      uid: j.uid,
      name: j.name,
      shortLabel: makeShortStopLabel(j.name),
      district,
      areaGroup,
      category: isPark ? 'PARK' : 'BUS_STOP',
      x,
      z,
      icon: isAirport ? '✈️' : isPark ? '🚍' : z >= 5500 ? '🏝️' : '🚏',
      description:
        j.uid === 'bustop-tmb-obalende'
          ? `Obalende Underbridge Ramp Junction — ${j.landmark}`
          : j.landmark,
      fareNaira: j.averageFare,
      waitingPassengers: j.waitingPassengersCount,
      priority: isPark ? 95 : isAirport || z >= 5500 ? 84 : index % 2 === 0 ? 64 : 52,
    });
  });

  // 1b. Additional 3D Regional Motor Parks (Mainland & Island Spawn Hubs)
  MOTOR_PARK_SPAWN_LOCATIONS.forEach((park) => {
    if (park.id === 'ikeja-central') return;
    const sideSign = park.side === 'RIGHT' ? -1 : 1;
    pins.push({
      id: `park-${park.id}`,
      name: park.name,
      shortLabel: park.shortName,
      district: park.district,
      areaGroup: park.corridor === 'ISLAND' ? 'ISLAND' : 'MAINLAND',
      category: 'PARK',
      x: park.roadCenterX + sideSign * 20.4,
      z: park.anchorZ,
      icon: '🚍',
      description: `3D NURTW Motor Park & Spawn Terminal (${park.destinationBanner}).`,
      fareNaira: park.corridor === 'ISLAND' ? 1200 : 450,
      priority: 95,
      landmarkTag: 'MOTOR_PARK',
    });
  });

  // 2. Petrol Stations (Live pump prices across Mainland & Island!)
  gasStations.forEach((st) => {
    const z = st.distanceMarkerMeters;
    const isIsland = z >= 5500;
    const coords = WORLD_GAS_STATION_COORDS[st.id] || {
      x: st.xOffsetMeters ?? (isIsland ? 69.5 : -18.5),
      z,
      brand: st.brand,
    };
    const defaultDistrict =
      z < 1000
        ? 'Ikeja • Mainland'
        : z < 2100
        ? 'Oshodi • Mainland'
        : z < 3500
        ? 'Maryland / Anthony • Mainland'
        : z < 4500
        ? 'Palmgrove / Yaba • Mainland'
        : z < 5500
        ? 'Costain / Mile 2 • Mainland'
        : z < 6500
        ? 'Ikoyi / VI • Island'
        : z < 7800
        ? 'VI / Lekki Phase 1 • Island'
        : z < 8600
        ? 'Ikate / Chevron • Island'
        : 'Epe / Ajah Corridor • Island';
    pins.push({
      id: `fuel-${st.id}`,
      name: st.name,
      shortLabel: `${st.brand} Fuel`,
      district: st.district || defaultDistrict,
      areaGroup: isIsland ? 'ISLAND' : 'MAINLAND',
      category: 'FUEL',
      x: coords.x,
      z,
      icon: '⛽',
      description: `Refuel tank or fill spare jerrycans · Live pump price ₦${st.fuelPricePerLiter.toLocaleString()}/L`,
      fuelPricePerLiter: st.fuelPricePerLiter,
      priority: 82,
    });
  });

  // 3. Mechanic Yards & Custom Shop (Mainland + Island)
  WORLD_MECHANIC_COMPOUNDS.forEach((mc) => {
    const isIsland = mc.z >= 5500;
    pins.push({
      id: `mech-${mc.id}`,
      name: mc.name,
      shortLabel: mc.shortLabel,
      district: mc.district,
      areaGroup: isIsland ? 'ISLAND' : 'MAINLAND',
      category: 'MECHANIC',
      x: mc.x,
      z: mc.z,
      icon: mc.id === 'custom-car-alaba' ? '🎨' : '🔧',
      description: `${mc.mechanicName}: ${mc.specialty}`,
      priority: 80,
    });
  });

  // 3b. 6 Purchasable Drive-In Garages (1 Car Slot Each)
  LAGOS_GARAGES.forEach((g) => {
    const isIsland = g.roadCenterX > 40;
    const isOwned = ownedGarageSet.has(g.id);
    const storedCar = storedVehicleMap[g.id];
    pins.push({
      id: `garage-${g.id}`,
      name: g.name,
      shortLabel: isOwned ? `${g.shortName} ${storedCar ? '🚗' : '✓'}` : g.shortName,
      district: g.district,
      areaGroup: isIsland ? 'ISLAND' : 'MAINLAND',
      category: 'GARAGE',
      x: g.x,
      z: g.z,
      icon: isOwned ? (storedCar ? '🚗' : '🔓') : '🅿️',
      description: isOwned
        ? storedCar
          ? `Owned Garage • Stored car: ${storedCar.replace(/_/g, ' ')}. Drive in to retrieve or swap!`
          : 'Owned Garage (Empty 1-car slot). Drive straight in to park & save your vehicle!'
        : `${g.description} Price: ₦${g.priceNaira.toLocaleString()}`,
      fareNaira: isOwned ? undefined : g.priceNaira,
      priority: isOwned ? 90 : 84,
      landmarkTag: 'GARAGE',
    });
  });

  // 4. Active Player Safehouse (+ show other residential tiers as landmarks if desired, keeping active as SAFEHOUSE)
  PLAYER_HOUSE_LOCATIONS.forEach((house) => {
    const isActive = house.tierIndex === activeHomeTier;
    if (!isActive) return;
    pins.push({
      id: `safehouse-${house.houseId}`,
      name: `${house.name} (Safehouse)`,
      shortLabel: 'Safehouse',
      district: `${house.locationName} • ${house.areaGroup === 'ISLAND' ? 'Island' : 'Mainland'}`,
      areaGroup: house.areaGroup,
      category: 'SAFEHOUSE',
      x: house.houseCenterX,
      z: house.z,
      icon: '🏠',
      description: `Your active residence (${house.title}). Sleep, cook, shower, park cars & manage power.`,
      priority: 100,
    });
  });

  // 5. Key World Landmarks (Bridge Entry, BRT Terminals, Bank, Dealership/Agency, Lounge, Boutique, Police)
  pins.push(
    {
      id: 'landmark-2004-apartments',
      name: '2004 Apartments (14F Luxury Estate)',
      shortLabel: '2004 Apts (14F)',
      district: 'Outside Lekki Toll Gate • VI / Island',
      areaGroup: 'ISLAND',
      category: 'LANDMARK',
      x: 52.0,
      z: 7315,
      icon: '🏙️',
      description: 'Iconic 14-floor residential high-rise estate outside Lekki Toll Gate. Rent monthly (₦700k–₦1.8M) or buy (₦120M–₦320M+), live inside or list on rareBnB!',
      priority: 86,
      landmarkTag: 'ESTATE',
    },
    {
      id: 'landmark-fire-station-mainland',
      name: 'Lagos State Fire Station (Mainland)',
      shortLabel: 'Fire Station (Mainland)',
      district: 'Ikeja / Alausa · Mainland',
      areaGroup: 'MAINLAND',
      category: 'LANDMARK',
      x: 42,
      z: 340,
      icon: '🚒',
      description: 'Mainland Fire & Rescue Command — red fire trucks, hose tower & 24/7 emergency bay.',
      priority: 82,
      landmarkTag: 'EMERGENCY',
    },
    {
      id: 'landmark-fire-station-island',
      name: 'Lagos State Fire Station (Island)',
      shortLabel: 'Fire Station (Island)',
      district: 'Lekki / Oniru · Island',
      areaGroup: 'ISLAND',
      category: 'LANDMARK',
      x: 42,
      z: 7220,
      icon: '🚒',
      description: 'Island Fire & Rescue Command serving VI, Ikoyi, Oniru & Lekki Phase 1.',
      priority: 82,
      landmarkTag: 'EMERGENCY',
    },
    {
      id: 'landmark-oworonshoki-tmb',
      name: 'Third Mainland Bridge (Oworonshoki Ramp)',
      shortLabel: '3rd Mainland Bridge',
      district: 'Oworonshoki • Lagoon Crossing',
      areaGroup: 'BRIDGE',
      category: 'LANDMARK',
      x: 52,
      z: 2092,
      icon: '🌉',
      description: 'Oworonshoki flyover ramp onto the 80 km/h elevated Lagos Lagoon highway to Island (Keke banned).',
      priority: 88,
      landmarkTag: 'BRIDGE',
    },
    {
      id: 'landmark-tmb-lagoon-span',
      name: 'Third Mainland Bridge Mid-Lagoon Span',
      shortLabel: 'Makoko / Lagoon Span',
      district: 'Lagos Lagoon • Bridge',
      areaGroup: 'BRIDGE',
      category: 'LANDMARK',
      x: 88,
      z: 3800,
      icon: '🌊',
      description: 'Elevated bridge stretch over Lagos Lagoon overlooking Makoko waterfront.',
      priority: 62,
      landmarkTag: 'BRIDGE',
    },
    {
      id: 'landmark-unilag-waterfront',
      name: 'University of Lagos (UNILAG Waterfront)',
      shortLabel: 'UNILAG',
      district: 'Akoka / Yaba Cove • Mainland',
      areaGroup: 'MAINLAND',
      category: 'LANDMARK',
      x: 24,
      z: 3120,
      icon: '🎓',
      description: 'University of Lagos Akoka waterfront overlooking Lagos Lagoon & Third Mainland Bridge.',
      priority: 85,
      landmarkTag: 'CAMPUS',
    },
    {
      id: 'landmark-ebute-metta',
      name: 'Ebute-Metta Waterfront & Bridge Approach',
      shortLabel: 'Ebute-Metta',
      district: 'Ebute-Metta • Mainland Coast',
      areaGroup: 'MAINLAND',
      category: 'LANDMARK',
      x: 26,
      z: 4680,
      icon: '🛤️',
      description: 'Historic Mainland railway district & multi-loop highway feeder into Carter & Eko Bridges.',
      priority: 83,
      landmarkTag: 'LANDMARK',
    },
    {
      id: 'landmark-jaekel-house',
      name: 'Jaekel House (Railway Museum)',
      shortLabel: 'Jaekel House',
      district: 'Ebute-Metta • Mainland',
      areaGroup: 'MAINLAND',
      category: 'LANDMARK',
      x: -16,
      z: 4725,
      icon: '🏛️',
      description: 'Restored 1898 colonial railway mansion, garden lawns & Lagos rail heritage museum.',
      priority: 84,
      landmarkTag: 'CULTURE',
    },
    {
      id: 'landmark-national-theatre',
      name: 'National Arts Theatre (Iganmu)',
      shortLabel: 'National Theatre',
      district: 'Iganmu / Costain • Mainland',
      areaGroup: 'MAINLAND',
      category: 'LANDMARK',
      x: -46,
      z: 4945,
      icon: '🎭',
      description: 'Iconic cultural dome & performing arts monument beside Costain & Eko Bridge interchange.',
      priority: 86,
      landmarkTag: 'CULTURE',
    },
    {
      id: 'landmark-apapa-amusement-park',
      name: 'Apapa Amusement Park',
      shortLabel: 'Apapa Amusement Park',
      district: 'Apapa / Costain • Mainland',
      areaGroup: 'MAINLAND',
      category: 'LANDMARK',
      x: -54,
      z: 5215,
      icon: '🎡',
      description: 'Waterfront recreation park, carousel rides & family boardwalk near Apapa Port.',
      priority: 84,
      landmarkTag: 'PARK_ENTERTAINMENT',
    },
    {
      id: 'landmark-tejuosho-market',
      name: 'Tejuosho Ultra Modern Market',
      shortLabel: 'Tejuosho Market',
      district: 'Yaba / Ojuelegba • Mainland',
      areaGroup: 'MAINLAND',
      category: 'SHOP',
      x: -24,
      z: 3320,
      icon: '🛒',
      description: 'Multi-level modern Yaba shopping complex for fabrics, electronics & wholesale traders.',
      priority: 83,
      landmarkTag: 'MARKET',
    },
    {
      id: 'landmark-ikoyi-club-1938',
      name: 'Ikoyi Club 1938 & Golf Course',
      shortLabel: 'Ikoyi Club 1938',
      district: 'Old Ikoyi • Ikoyi Island',
      areaGroup: 'ISLAND',
      category: 'LANDMARK',
      x: 215,
      z: 6040,
      icon: '⛳',
      description: 'Historic 18-hole golf course, tennis courts & private social club in the heart of Old Ikoyi.',
      priority: 87,
      landmarkTag: 'PARK_ZONE',
    },
    {
      id: 'landmark-ikoyi-secretariat',
      name: 'Federal Secretariat Complex (Ikoyi)',
      shortLabel: 'Fed. Secretariat',
      district: 'Kingsway Rd • Ikoyi Island',
      areaGroup: 'ISLAND',
      category: 'LANDMARK',
      x: 205,
      z: 5930,
      icon: '🏛️',
      description: 'Monumental federal administrative towers along Alfred Rewane (Kingsway) Road, Ikoyi.',
      priority: 84,
      landmarkTag: 'CULTURE',
    },
    {
      id: 'landmark-ikoyi-registry',
      name: 'Ikoyi Marriage Registry & Passport Office',
      shortLabel: 'Ikoyi Registry',
      district: 'Kingsway Rd • Ikoyi Island',
      areaGroup: 'ISLAND',
      category: 'LANDMARK',
      x: 228,
      z: 6160,
      icon: '📜',
      description: 'Famous Ikoyi Civic Registry & Immigration Passport hub.',
      priority: 83,
      landmarkTag: 'CULTURE',
    },
    {
      id: 'landmark-bourdillon-glover',
      name: 'Bourdillon Road & Glover Court',
      shortLabel: 'Bourdillon Rd',
      district: 'Ikoyi VIP Residential Core',
      areaGroup: 'ISLAND',
      category: 'LANDMARK',
      x: 245,
      z: 6260,
      icon: '🏡',
      description: 'Tree-lined VIP avenue linking Ikoyi Club, Glover Road & Bourdillon Gated Close.',
      priority: 86,
      landmarkTag: 'ESTATE',
    },
    {
      id: 'landmark-osborne-foreshore',
      name: 'Osborne Foreshore Estate (Ikoyi)',
      shortLabel: 'Osborne Estate',
      district: 'Osborne Rd • Ikoyi North',
      areaGroup: 'ISLAND',
      category: 'LANDMARK',
      x: 268,
      z: 5830,
      icon: '🏘️',
      description: 'Gated lagoon-front luxury residential estate off Osborne Road toward Banana Island.',
      priority: 85,
      landmarkTag: 'ESTATE',
    },
    {
      id: 'landmark-parkview-estate',
      name: 'Parkview Estate Gate (Ikoyi)',
      shortLabel: 'Parkview Estate',
      district: 'Gerard Rd • Ikoyi East',
      areaGroup: 'ISLAND',
      category: 'LANDMARK',
      x: 292,
      z: 6085,
      icon: '🌴',
      description: 'Prestigious eastern Ikoyi waterfront residential enclave overlooking Lagos Lagoon.',
      priority: 85,
      landmarkTag: 'ESTATE',
    },
    {
      id: 'landmark-ikoyi-yacht-jetty',
      name: 'Ikoyi Waterfront Yacht Jetty',
      shortLabel: 'Ikoyi Jetty',
      district: 'Five Cowrie Creek • Ikoyi South',
      areaGroup: 'ISLAND',
      category: 'LANDMARK',
      x: 318,
      z: 6320,
      icon: '🛥️',
      description: 'Private marina pier on Five Cowrie Creek for Ikoyi elites and waterfront estates.',
      priority: 84,
      landmarkTag: 'PORT',
    },
    {
      id: 'landmark-banana-island',
      name: 'Banana Island (Ikoyi Lagoon Peninsula)',
      shortLabel: 'Banana Island',
      district: 'Ikoyi North • Lagos Lagoon',
      areaGroup: 'ISLAND',
      category: 'LANDMARK',
      x: 304,
      z: 5685,
      icon: '🏝️',
      description: 'Exclusive curved luxury island peninsula jutting into Lagos Lagoon off northern Ikoyi.',
      priority: 89,
      landmarkTag: 'ISLAND_VIP',
    },
    {
      id: 'landmark-idumota-market',
      name: 'Idumota Market (Bridge Foot)',
      shortLabel: 'Idumota Market',
      district: 'Lagos Island Core',
      areaGroup: 'ISLAND',
      category: 'LANDMARK',
      x: 152,
      z: 5598,
      icon: '🛒',
      description: 'Bustling wholesale hub at the Lagos Island foot of Carter & Third Mainland Bridges.',
      priority: 84,
      landmarkTag: 'MARKET',
    },
    {
      id: 'landmark-tinubu-square',
      name: 'Tinubu Square (Independence Fountain)',
      shortLabel: 'Tinubu Square',
      district: 'Lagos Island • Marina',
      areaGroup: 'ISLAND',
      category: 'LANDMARK',
      x: 186,
      z: 5672,
      icon: '⛲',
      description: 'Historic landscaped civic green square & fountain plaza in the heart of Lagos Island.',
      priority: 82,
      landmarkTag: 'PARK_ZONE',
    },
    {
      id: 'landmark-freedom-park',
      name: 'Freedom Park Lagos',
      shortLabel: 'Freedom Park',
      district: 'Broad St / Onikan • Lagos Island',
      areaGroup: 'ISLAND',
      category: 'LANDMARK',
      x: 184,
      z: 6102,
      icon: '🌳',
      description: 'Heritage memorial amphitheatre, lush emerald park lawns & cultural hub near TBS.',
      priority: 85,
      landmarkTag: 'PARK_ZONE',
    },
    {
      id: 'landmark-eko-hotel',
      name: 'Eko Hotel And Suites (Victoria Island)',
      shortLabel: 'Eko Hotel VI',
      district: 'Adetokunbo Ademola • Victoria Island',
      areaGroup: 'ISLAND',
      category: 'LANDMARK',
      x: 132,
      z: 6618,
      icon: '🏨',
      description: 'Landmark Victoria Island luxury convention resort & skyline tower.',
      priority: 86,
      landmarkTag: 'HOTEL_LANDMARK',
    },
    {
      id: 'landmark-lekki-ikoyi-link-bridge',
      name: 'Lekki–Ikoyi Link Bridge',
      shortLabel: 'Ikoyi Link Bridge',
      district: 'Five Cowrie Creek • Ikoyi ↔ Lekki Phase 1',
      areaGroup: 'BRIDGE',
      category: 'LANDMARK',
      x: IKOYI_LINK_APEX.x,
      z: IKOYI_LINK_APEX.z,
      icon: '🌉',
      description:
        '1.36 km cable-stayed bridge over Five Cowrie Creek connecting Ikoyi (Alexander Rd) to Lekki Phase 1 (Admiralty Way). Open to cars, Keke & Danfo; bypasses VI & Toll Gate traffic!',
      priority: 91,
      landmarkTag: 'BRIDGE',
    },
    {
      id: 'landmark-zenith-bank',
      name: 'Eko Crest Bank Corporate Hub (Mainland)',
      shortLabel: 'Eko Crest Bank',
      district: 'Alausa / Ikeja • Mainland',
      areaGroup: 'MAINLAND',
      category: 'LANDMARK',
      x: 47.5,
      z: 950,
      icon: '🏛️',
      description: 'Drive-In Car Park & Banking Hall: deposit cash, withdraw Naira, and manage bank transfers safely.',
      priority: 72,
      landmarkTag: 'BANK',
    },
    {
      id: 'landmark-zenith-bank-vi',
      name: 'Eko Crest Bank Victoria Island Branch',
      shortLabel: 'Crest Bank VI',
      district: 'Adeola Odeku • Victoria Island',
      areaGroup: 'ISLAND',
      category: 'LANDMARK',
      x: 132.5,
      z: 6420,
      icon: '🏛️',
      description: 'Island Drive-In Car Park & Private Banking Hall on Victoria Island.',
      priority: 72,
      landmarkTag: 'BANK',
    },
    {
      id: 'landmark-nahco-export',
      name: NAHCO_EXPORT_TERMINAL.name,
      shortLabel: 'NAHCO Export Hub',
      district: 'Nacho Bus Stop • Ikeja',
      areaGroup: 'MAINLAND',
      category: 'LANDMARK',
      x: NAHCO_EXPORT_TERMINAL.x,
      z: NAHCO_EXPORT_TERMINAL.z,
      icon: '🛫',
      description: 'Nacho Bus Stop Air-Cargo Complex! High-capital exporters ship Nigerian goods abroad for mega USD/Naira payouts.',
      priority: 90,
      landmarkTag: 'NAHCO',
    },
    {
      id: 'landmark-bangote-refinery',
      name: BANGOTE_REFINERY_LANDMARK.name,
      shortLabel: 'Bangote Refinery',
      district: BANGOTE_REFINERY_LANDMARK.district,
      areaGroup: 'ISLAND',
      category: 'LANDMARK',
      x: BANGOTE_REFINERY_LANDMARK.x,
      z: BANGOTE_REFINERY_LANDMARK.z,
      icon: '🛢️',
      description: BANGOTE_REFINERY_LANDMARK.description,
      priority: 93,
      landmarkTag: 'REFINERY',
    },
    ...ISLAND_BEACHES.map((beach) => ({
      id: `landmark-${beach.id}`,
      name: beach.name,
      shortLabel: beach.shortName,
      district: `${beach.district} • Island Coast`,
      areaGroup: 'ISLAND' as LagosMapPin['areaGroup'],
      category: 'LANDMARK' as MapPinCategory,
      x: beach.parkX + 26,
      z: Math.round((beach.zStart + beach.zEnd) / 2),
      icon: '🏖️',
      description: beach.description,
      priority: 82,
      landmarkTag: 'BEACH',
    })),
    {
      id: 'landmark-lufaso-park',
      name: LUFASO_PARK_LANDMARK.name,
      shortLabel: LUFASO_PARK_LANDMARK.shortName,
      district: LUFASO_PARK_LANDMARK.district,
      areaGroup: 'ISLAND',
      category: 'LANDMARK',
      x: LUFASO_PARK_LANDMARK.x,
      z: LUFASO_PARK_LANDMARK.z,
      icon: '🐊',
      description: LUFASO_PARK_LANDMARK.description,
      priority: 92,
      landmarkTag: 'PARK_RESERVE',
    },
    {
      id: 'landmark-housing-agency',
      name: HOUSING_AGENCY_LOCATION.name,
      shortLabel: 'Eko Homes Agency',
      district: `${HOUSING_AGENCY_LOCATION.locationName} • Mainland`,
      areaGroup: 'MAINLAND',
      category: 'LANDMARK',
      x: HOUSING_AGENCY_LOCATION.centerX,
      z: HOUSING_AGENCY_LOCATION.z,
      icon: '🏢',
      description: 'Rent upgraded apartments or waterfront duplexes across Lagos.',
      priority: 60,
      landmarkTag: 'AGENCY',
    },
    ...OFFICE_SPACES_FOR_RENT.map((office) => ({
      id: `office-pin-${office.id}`,
      name: office.name,
      shortLabel: office.shortName,
      district: office.district,
      areaGroup: (office.corridor === 'ISLAND' ? 'ISLAND' : 'MAINLAND') as LagosMapPin['areaGroup'],
      category: 'LANDMARK' as MapPinCategory,
      x: office.x,
      z: office.z,
      icon: '🏢',
      description: `${office.description} Rent ₦${office.monthlyRentNaira.toLocaleString()}/mo via MyBiz.`,
      priority: 74,
      landmarkTag: 'OFFICE',
    })),
    {
      id: 'landmark-boutique',
      name: 'Eko Drip 3D Boutique',
      shortLabel: 'Eko Drip Boutique',
      district: 'Ikeja Corridor • Mainland',
      areaGroup: 'MAINLAND',
      category: 'LANDMARK',
      x: 43.5,
      z: BOUTIQUE_LOCATION_METERS,
      icon: '👕',
      description: 'Walk-in fashion store for Agbada, tailored suits, and Lagos streetwear.',
      priority: 56,
      landmarkTag: 'BOUTIQUE',
    },
    {
      id: 'landmark-lounge',
      name: "Oba's Palm Wine & Beer Lounge",
      shortLabel: "Oba's Lounge",
      district: 'Ikeja Corridor • Mainland',
      areaGroup: 'MAINLAND',
      category: 'LANDMARK',
      x: 43.5,
      z: LOUNGE_LOCATION_METERS,
      icon: '🌴',
      description: 'Outdoor palm wine, chilled drinks & grill deck to boost fun and social needs.',
      priority: 54,
      landmarkTag: 'LOUNGE',
    },
    {
      id: 'landmark-muilox-club',
      name: MUILOX_CLUB_LOCATION.name,
      shortLabel: MUILOX_CLUB_LOCATION.shortLabel,
      district: MUILOX_CLUB_LOCATION.district,
      areaGroup: 'ISLAND',
      category: 'LANDMARK',
      x: MUILOX_CLUB_LOCATION.x,
      z: MUILOX_CLUB_LOCATION.z,
      icon: '🪩',
      description: 'Iconic Lekki luxury nightclub & VIP lounge right by the Admiralty Toll Gate illuminated billboard pillar.',
      priority: 86,
      landmarkTag: 'CLUB',
    },
    {
      id: 'landmark-purple-maryland-mall',
      name: 'Purple Maryland Mall (Ikorodu Road)',
      shortLabel: 'Purple Maryland Mall',
      district: 'Maryland • Ikorodu Road',
      areaGroup: 'MAINLAND',
      category: 'LANDMARK',
      x: -44,
      z: 2708,
      icon: '🛍️',
      description:
        'Iconic matte-black Purple Maryland Mall with wrap-around Mega LED billboard wired live to My Ads, digital Lagos clock tower, rooftop solar panels & Bus Stop forecourt.',
      priority: 92,
      landmarkTag: 'MALL',
    },
    {
      id: COMPUTER_VILLAGE_PLAZA.id,
      name: COMPUTER_VILLAGE_PLAZA.name,
      shortLabel: COMPUTER_VILLAGE_PLAZA.shortLabel,
      district: COMPUTER_VILLAGE_PLAZA.district,
      areaGroup: 'MAINLAND',
      category: 'LANDMARK',
      x: COMPUTER_VILLAGE_PLAZA.x,
      z: COMPUTER_VILLAGE_PLAZA.z,
      icon: '💻',
      description:
        'Bustling Ikeja electronics plaza & Ramazon wholesale tech buyer hub (EyeFon 18 Ultra, SacBook Air, Pro PC, EyePed Pro).',
      priority: 94,
      landmarkTag: 'TECH_PLAZA',
    },
    {
      id: 'landmark-maryland-underpass',
      name: 'Maryland Tunnel / Underpass (Independence Tunnel)',
      shortLabel: 'Maryland Tunnel',
      district: 'Maryland • Ikorodu Road',
      areaGroup: 'MAINLAND',
      category: 'LANDMARK',
      x: 0,
      z: 2915,
      icon: '🚇',
      description:
        'Long 320m sunken Ikorodu Road 14-lane highway underpass with bold red & cream street-art murals, golden-yellow tunnel interior, DONNY WALKER • HUSTLE FORWARD overpass beam & tall highway gantry.',
      priority: 89,
      landmarkTag: 'TUNNEL',
    },
    {
      id: 'landmark-civic-centre',
      name: 'Civic Centre & Civic Towers',
      shortLabel: 'Civic Centre VI',
      district: 'Ozumba Mbadiwe • Victoria Island',
      areaGroup: 'ISLAND',
      category: 'LANDMARK',
      x: 34,
      z: 5915,
      icon: '🏛️',
      description: 'Dark-green glass skyscraper topped with a tall pointed antenna spire & set back behind a paved drive-in car park on Ozumba Mbadiwe.',
      priority: 76,
      landmarkTag: 'ISLAND_HQ',
    },
    {
      id: 'landmark-twin-towers-vi',
      name: 'Twin Towers • Sky Dining & Restaurant',
      shortLabel: 'Twin Towers VI',
      district: 'Ozumba / Adeola Odeku • Island',
      areaGroup: 'ISLAND',
      category: 'LANDMARK',
      x: 34,
      z: 6090,
      icon: '🍽️',
      description: 'Luxury high-end twin-tower restaurant skyscraper with panoramic sky-dining bridge, set back behind a gated car park.',
      priority: 78,
      landmarkTag: 'ISLAND_HQ',
    },
    {
      id: 'landmark-silverbird-megaplaza',
      name: 'Mega Plaza & Silverbird Galleria',
      shortLabel: 'Silverbird VI',
      district: 'Idowu Martins • Victoria Island',
      areaGroup: 'ISLAND',
      category: 'LANDMARK',
      x: 48,
      z: 6310,
      icon: '🎬',
      description: 'Victoria Island cinema, lifestyle galleria & retail landmark.',
      priority: 68,
      landmarkTag: 'MALL',
    },
    {
      id: 'landmark-zenith-access-hq',
      name: 'Crest Heights & Access Corporate Tower',
      shortLabel: 'Crest & Access HQ',
      district: 'Ajose Adeogun / VI • Island',
      areaGroup: 'ISLAND',
      category: 'LANDMARK',
      x: 47,
      z: 6395,
      icon: '🏦',
      description: 'Flagship Nigerian financial headquarters towers on Victoria Island.',
      priority: 70,
      landmarkTag: 'ISLAND_HQ',
    },
    {
      id: 'landmark-landmark-centre',
      name: 'Landmark Centre & Convention Hall',
      shortLabel: 'Landmark Centre',
      district: 'Oniru / Water Corporation • Island',
      areaGroup: 'ISLAND',
      category: 'LANDMARK',
      x: 132,
      z: 7020,
      icon: '🎪',
      description: 'Premier Oniru waterfront exhibition hall and convention boulevard.',
      priority: 74,
      landmarkTag: 'ISLAND_HQ',
    },
    {
      id: 'landmark-oriental-hotel',
      name: 'Oriental Hotel & Grand Ballroom',
      shortLabel: 'Oriental Hotel VI',
      district: 'Lekki-Epe Expressway • VI',
      areaGroup: 'ISLAND',
      category: 'LANDMARK',
      x: 47,
      z: 7120,
      icon: '🏨',
      description: 'Gold-crowned lagoon-side luxury hotel landmark right before The Palms & Lekki Toll Plaza.',
      priority: 77,
      landmarkTag: 'ISLAND_HQ',
    },
    {
      id: 'landmark-palms-mall',
      name: 'The Palms Shopping Mall (Lekki)',
      shortLabel: 'The Palms Mall',
      district: 'Oniru / Lekki Toll Gate • Island',
      areaGroup: 'ISLAND',
      category: 'LANDMARK',
      x: 48,
      z: 7250,
      icon: '🛍️',
      description: 'Bustling Lekki shopping mall, cinema & supermarket plaza adjacent to Lekki Toll Gate.',
      priority: 75,
      landmarkTag: 'MALL',
    },
    {
      id: 'landmark-nike-art-gallery',
      name: 'Nike Art Gallery & Cultural Centre',
      shortLabel: 'Nike Art Gallery',
      district: 'Elegushi / Lekki • Island',
      areaGroup: 'ISLAND',
      category: 'LANDMARK',
      x: 48,
      z: 7960,
      icon: '🎨',
      description: 'Iconic white-walled five-story West African contemporary art gallery in Lekki.',
      priority: 72,
      landmarkTag: 'CULTURE',
    },
    {
      id: 'landmark-jakande-shoprite-mall',
      name: 'ShopRite • Circle Mall Jakande',
      shortLabel: 'ShopRite Jakande',
      district: 'Jakande / Igbo Efon (East) • Island',
      areaGroup: 'ISLAND',
      category: 'LANDMARK',
      x: 144,
      z: 8540,
      icon: '🏬',
      description: 'Landmark brown terracotta Circle Mall & ShopRite Superstore directly opposite Jakande Bus Stop.',
      priority: 81,
      landmarkTag: 'MALL',
    },
    {
      id: 'landmark-circle-novare-malls',
      name: 'Novare Lekki Mall & Circle Mall',
      shortLabel: 'Novare / Circle Mall',
      district: 'Jakande / Sangotedo • Island',
      areaGroup: 'ISLAND',
      category: 'LANDMARK',
      x: 48,
      z: 8780,
      icon: '🏬',
      description: 'Major Lekki-Ajah commercial malls serving Jakande, Chevron, and VGC.',
      priority: 69,
      landmarkTag: 'MALL',
    },
    {
      id: 'landmark-chevron-business-hub',
      name: 'Chevron Bus Stop Business & Commercial Hub',
      shortLabel: 'Chevron Business Hub',
      district: 'Chevron Bus Stop • Lekki–Epe',
      areaGroup: 'ISLAND',
      category: 'LANDMARK',
      x: 56,
      z: 9012,
      icon: '🏢',
      description: 'Thriving commercial nerve center inside Chevron Bus Stop with corporate offices, retail stalls, POS hubs & trading plazas.',
      priority: 82,
      landmarkTag: 'COMMERCIAL',
    },
    {
      id: 'landmark-chevron-ajah-toll-2',
      name: 'Chevron–Ajah 2nd Toll Gate & Billboard Plaza',
      shortLabel: '2nd Toll Gate',
      district: 'Chevron–Ajah Corridor • Island',
      areaGroup: 'ISLAND',
      category: 'LANDMARK',
      x: 88,
      z: 9235,
      icon: '🚧',
      description: 'Second Island Toll Plaza after Chevron beside Shpell Petroleum & its towering highway skyboard.',
      priority: 84,
      landmarkTag: 'TOLL',
    },
    {
      id: 'landmark-ajah-underbridge-uturn',
      name: 'Ajah Under-Bridge U-Turn Return Loop',
      shortLabel: 'Ajah Under-Bridge U-Turn',
      district: 'Ajah Underpass • Island',
      areaGroup: 'ISLAND',
      category: 'LANDMARK',
      x: 88,
      z: 9560,
      icon: '↩️',
      description: 'Ground-level U-turn beneath the Ajah–Epe Overpass Bridge returning straight onto Northbound lanes toward the Toll Gate.',
      priority: 85,
      landmarkTag: 'UTURN',
    },
    {
      id: 'landmark-ajah-ikorodu-jetty',
      name: 'Ajah Waterside Ferry Jetty ↔ Ikorodu',
      shortLabel: 'Ajah Boat Jetty',
      district: 'Ajah Creek Pier • Island',
      areaGroup: 'ISLAND',
      category: 'LANDMARK',
      x: 137,
      z: 9395,
      icon: '⛴️',
      description: 'Drive onto the Ajah Waterside jetty pier to board the LASWA roll-on boat crossing straight to Ikorodu Lagoon Terminal (Mainland).',
      priority: 87,
      landmarkTag: 'JETTY',
    },
    {
      id: 'landmark-ikorodu-ferry-terminal',
      name: 'Ikorodu Lagoon Ferry Terminal ↔ Ajah',
      shortLabel: 'Ikorodu Ferry Jetty',
      district: 'Mainland Lagoon Waterfront • Ikorodu/Oworo',
      areaGroup: 'MAINLAND',
      category: 'LANDMARK',
      x: 27,
      z: 2255,
      icon: '⛴️',
      description: 'Mainland Lagoon boat jetty linking straight across Lagos Lagoon to Ajah Waterside Ferry Jetty.',
      priority: 87,
      landmarkTag: 'JETTY',
    },
    {
      id: 'landmark-epe-bridge-terminus',
      name: 'Ajah–Epe Overpass Bridge',
      shortLabel: 'Ajah–Epe Bridge',
      district: 'Ajah / Sangotedo Link • Island',
      areaGroup: 'ISLAND',
      category: 'LANDMARK',
      x: 88,
      z: 9650,
      icon: '🌉',
      description: 'Elevated Ajah–Epe overpass bridge descending directly onto the Sangotedo & Epe Expressway.',
      priority: 83,
      landmarkTag: 'EPE',
    },
    {
      id: 'landmark-epe-express-terminus',
      name: 'Epe Expressway Gateway & U-Turn Terminus',
      shortLabel: 'Epe Terminus',
      district: 'Epe • Lekki–Epe Expressway',
      areaGroup: 'ISLAND',
      category: 'LANDMARK',
      x: 88,
      z: 11520,
      icon: '🏁',
      description: 'Southern terminus in Epe past Sangotedo & Lufaso Park with full highway return loop toward Ajah & Lekki.',
      priority: 89,
      landmarkTag: 'EPE',
    },
    {
      id: 'landmark-police-lastwa',
      name: 'Zone 2 Police & LASTWA Command',
      shortLabel: 'LASTWA / Police HQ',
      district: 'Onikan / Ikeja Corridor • Mainland',
      areaGroup: 'MAINLAND',
      category: 'LANDMARK',
      x: 46.0,
      z: 620,
      icon: '🚔',
      description: 'Joint enforcement yard, visitor car park & impound bay. Watch your speed & tickets!',
      priority: 55,
      landmarkTag: 'POLICE',
    },
    {
      id: 'landmark-civil-registry',
      name: 'Lagos Civil Registry & Passport Office',
      shortLabel: 'Civil Registry',
      district: 'Alausa Secretariat • Mainland',
      areaGroup: 'MAINLAND',
      category: 'LANDMARK',
      x: CIVIL_REGISTRY_LOCATION.centerX,
      z: CIVIL_REGISTRY_LOCATION.z,
      icon: '🪪',
      description: "Register Birth Certificate, NIN (no renewal), Driver's License & International Passport (3 or 5 yrs).",
      priority: 82,
      landmarkTag: 'CIVIL_REGISTRY',
    },
    ...DEALERSHIP_SHOWROOMS.map((dealer) => ({
      id: `landmark-dealership-${dealer.id.toLowerCase()}`,
      name: dealer.name,
      shortLabel: dealer.shortName,
      district: dealer.district,
      areaGroup: (dealer.district.includes('Island') ? 'ISLAND' : 'MAINLAND') as LagosMapPin['areaGroup'],
      category: 'DEALERSHIP' as MapPinCategory,
      x: dealer.x,
      z: dealer.z,
      icon: dealer.icon,
      description: dealer.tagline,
      priority: 78,
      landmarkTag: dealer.id === 'LADIPO' ? 'DEALERSHIP' : `DEALERSHIP_${dealer.id}`,
    })),
    ...NAMED_MAP_NPCS.map((npc) => ({
      id: `named-npc-${npc.id}`,
      name: `${npc.name} (${npc.role})`,
      shortLabel: npc.name,
      district: npc.district,
      areaGroup: (npc.z >= 5200 ? 'ISLAND' : 'MAINLAND') as LagosMapPin['areaGroup'],
      category: 'NPC' as MapPinCategory,
      x: npc.x,
      z: npc.z,
      icon: npc.avatar,
      description: `${npc.greeting} • Task: ${npc.task.title}`,
      priority: 62,
      landmarkTag: 'NPC',
    })),
    {
      id: `port-${APAPA_PORT_TERMINAL.id}`,
      name: APAPA_PORT_TERMINAL.name,
      shortLabel: 'Apapa Wharf Port',
      district: 'Apapa • Mainland Coast',
      areaGroup: 'MAINLAND' as LagosMapPin['areaGroup'],
      category: 'PORT' as MapPinCategory,
      x: APAPA_PORT_TERMINAL.x,
      z: APAPA_PORT_TERMINAL.z,
      icon: '⚓',
      description: 'Customs Wharf Terminal! Clear imported cars, replacement engines & cargo containers.',
      priority: 92,
      landmarkTag: 'PORT',
    },
    ...LAGOS_HOTELS.map((hotel) => ({
      id: `hotel-${hotel.id}`,
      name: hotel.name,
      shortLabel: hotel.name.split(' ').slice(0, 2).join(' '),
      district: `${hotel.district} • ${hotel.corridor === 'ISLAND' ? 'Island' : 'Mainland'}`,
      areaGroup: (hotel.corridor === 'ISLAND' ? 'ISLAND' : 'MAINLAND') as LagosMapPin['areaGroup'],
      category: 'HOTEL' as MapPinCategory,
      x: hotel.x,
      z: hotel.z,
      icon: hotel.hasRooftopPool ? '🏨' : '🛏️',
      description: `${hotel.floors}-Floor Hotel${hotel.hasRooftopPool ? ' + Rooftop Pool' : ''} · ₦${hotel.nightlyRateNaira.toLocaleString()}/night. ${hotel.tagline}`,
      fareNaira: hotel.nightlyRateNaira,
      priority: hotel.hasRooftopPool ? 84 : 74,
      landmarkTag: 'HOTEL',
    }))
  );

  WORLD_BRT_TERMINALS.forEach((brt) => {
    pins.push({
      id: `landmark-${brt.id}`,
      name: brt.name,
      shortLabel: brt.shortLabel,
      district: `${brt.district} • Mainland`,
      areaGroup: 'MAINLAND',
      category: 'PARK',
      x: brt.x,
      z: brt.z,
      icon: '🚌',
      description: brt.description,
      fareNaira: 350,
      priority: 72,
    });
  });

  MOBILE_TOILET_SPOTS.forEach((wc) => {
    pins.push({
      id: `wc-${wc.id}`,
      name: wc.name,
      shortLabel: 'Mobile WC',
      district: `${wc.locationName} • Mainland`,
      areaGroup: 'MAINLAND',
      category: 'LANDMARK',
      x: wc.x,
      z: wc.distanceMarkerMeters,
      icon: '🚽',
      description: `Clean roadside toilet & handwash bay (₦${wc.feeNaira}).`,
      priority: 30,
      landmarkTag: 'WC',
    });
  });

  SMALL_STREET_SHOP_SPOTS.forEach((spot) => {
    pins.push({
      id: `spot-${spot.id}`,
      name: spot.name,
      shortLabel: spot.name.split(' ')[0] + ' ' + spot.kind,
      district: 'Inner Backstreets • Mainland',
      areaGroup: 'MAINLAND',
      category: 'LANDMARK',
      x: spot.x,
      z: spot.z,
      icon: spot.kind === 'SUYA' ? '🥩' : spot.kind === 'BUKKA' ? '🍲' : spot.kind === 'SPARES' ? '⚙️' : '🥤',
      description: `${spot.vendorName} — ${spot.subtitle}`,
      priority: 34,
      landmarkTag: 'SHOP',
    });
  });

  // 6. Bokuaa Supermarkets (8 Yellow & Blue stores) & Roadside Shops
  DEFAULT_ROADSIDE_SHOPS.forEach((shop) => {
    const isBokuaa = shop.brand === 'BOKUAA' || shop.category === 'SUPERMARKET';
    const isYokoya = shop.brand === 'YOKOYA' || shop.category === 'BUKKA';
    pins.push({
      id: `shop-${shop.id}`,
      name: shop.name,
      shortLabel: isYokoya ? 'Yokoya Bukka' : isBokuaa ? 'Bokuaa Mart' : shop.name.split(' ')[0],
      district: `${shop.locationName} • ${shop.distanceMarkerMeters >= 5500 ? 'Lagos Island' : 'Mainland'}`,
      areaGroup: shop.distanceMarkerMeters >= 5500 ? 'ISLAND' : 'MAINLAND',
      category: 'SHOP',
      x: shop.xOffsetMeters ?? (shop.side === 'LEFT' ? 20.5 : -20.5),
      z: shop.distanceMarkerMeters,
      icon: isYokoya ? '🍲' : isBokuaa ? '🛒' : shop.category === 'AUTO_PARTS' ? '⚙️' : shop.category === 'TECH' ? '🔌' : '🏪',
      description: isYokoya
        ? `${shop.stories === 2 ? '2-Story' : '1-Story'} Yokoya Bukka Canteen — Walk inside for hot Amala & Ewedu, Pounded Yam & Egusi, Eba & Zobo!`
        : isBokuaa
          ? 'Yellow & Blue Bokuaa Supermarket — Hot Agege bread, sliced loaves, groceries & meals!'
          : `${shop.locationName} roadside store`,
      priority: isYokoya ? 82 : isBokuaa ? 76 : 58,
      landmarkTag: isYokoya ? 'YOKOYA' : isBokuaa ? 'BOKUAA' : 'SHOP',
    });
  });

  // 7. Lagos Blue Line Elevated Rail Stations (3 Hubs along Mainland & 3rd Mainland Viaduct — stops before Lagos Island)
  BLUE_LINE_STATIONS.forEach((st) => {
    pins.push({
      id: st.id,
      name: st.name,
      shortLabel: `Blue Line: ${st.shortName}`,
      district: `${st.stopName} • Mainland`,
      areaGroup: 'MAINLAND',
      category: 'LANDMARK',
      x: st.kioskX,
      z: st.kioskZ,
      icon: '🚆',
      description: `Elevated Lagos Blue Line rail terminal (₦${st.fareNaira} fare) — ride a 3D express train between Mainland & Third Mainland Bridge viaduct stations.`,
      fareNaira: st.fareNaira,
      priority: 84,
      landmarkTag: 'BLUE LINE',
    });
  });

  // 8. 10x Eye-Fitness 3D Gyms across Mainland & Island
  EYE_FITNESS_GYMS.forEach((gym) => {
    pins.push({
      id: gym.id,
      name: gym.name,
      shortLabel: `Eye-Fitness ${gym.district.split(' ')[0]}`,
      district: `${gym.district} • ${gym.corridor === 'ISLAND' ? 'Lagos Island' : 'Mainland'}`,
      areaGroup: gym.corridor === 'ISLAND' ? 'ISLAND' : 'MAINLAND',
      category: 'LANDMARK',
      x: gym.x,
      z: gym.z,
      icon: '🏋️',
      description: `3D Eye-Fitness Gym — Train Strength, Stamina (longer sprint distance!), and Speed on live 3D Treadmills & Olympic Weights!`,
      priority: 80,
      landmarkTag: 'GYM',
    });
  });

  // 9. Tafawa Balewa Square (TBS) Stadium Landmark
  pins.push({
    id: 'landmark-tbs-stadium',
    name: 'Tafawa Balewa Square (TBS) Stadium',
    shortLabel: 'TBS Stadium',
    district: 'Marina / Onikan • Lagos Island',
    areaGroup: 'ISLAND',
    category: 'LANDMARK',
    x: 213,
    z: 5989,
    icon: '🏟️',
    description: 'Historic Tafawa Balewa Square 3D Stadium, Independence Cenotaph, Cenotaph Ceremonial Turf & 400m Track.',
    priority: 86,
    landmarkTag: 'TBS STADIUM',
  });

  return pins;
}

/**
 * Computes a realistic road-network path from the player's current (x, z) to any target (tx, tz),
 * strictly following bridges & ramp junctions (Oworonshoki Interchange, Third Mainland Bridge,
 * Adeniji Adele ramp, Obalende Underbridge, Falomo Bridge, Lekki-Ikoyi Link Bridge, Banana Island causeway)
 * so GPS paths never cut straight across Lagos Lagoon or Five Cowrie Creek water.
 */
export function computeLagosRoutePath(
  startX: number,
  startZ: number,
  targetX: number,
  targetZ: number
): { points: Array<{ x: number; z: number }>; routeDistanceMeters: number } {
  if (
    !Number.isFinite(startX) ||
    !Number.isFinite(startZ) ||
    !Number.isFinite(targetX) ||
    !Number.isFinite(targetZ)
  ) {
    return { points: [], routeDistanceMeters: 0 };
  }
  const pts: Array<{ x: number; z: number }> = [{ x: startX, z: startZ }];

  interface CloseEndpointResolution {
    handled: boolean;
    district: SmallStreetDistrict | null;
    streetCenterX: number;
    feederZ: number;
    expressX: number;
    apronPoint: { x: number; z: number } | null;
    alreadyOnFeeder: boolean;
  }

  const resolveCloseEndpoint = (px: number, pz: number, otherZ: number): CloseEndpointResolution => {
    const matchedHome = PLAYER_HOUSE_LOCATIONS.find((h) => {
      const halfZ = h.houseId === 'APARTMENTS_2004' ? 22 : 14;
      if (Math.abs(pz - h.z) > halfZ) return false;
      const minX = Math.min(h.rearFenceX - h.streetFaceSign * 2, h.apronX) - 2.5;
      const maxX = Math.max(h.rearFenceX - h.streetFaceSign * 2, h.apronX) + 2.5;
      return px >= minX && px <= maxX;
    });

    const district =
      (matchedHome ? SMALL_STREET_DISTRICTS.find((d) => d.id === matchedHome.closeDistrictId) : null) ||
      findSmallStreetDistrictAt(px, pz) ||
      SMALL_STREET_DISTRICTS.find((d) => d.rects.some((r) => isPointInsideRect(px, pz, r, -1.5))) ||
      null;

    if (!district) {
      return {
        handled: false,
        district: null,
        streetCenterX: px,
        feederZ: pz,
        expressX: px,
        apronPoint: null,
        alreadyOnFeeder: false,
      };
    }

    const rc = district.roadCenterX ?? 0;
    const expressX = rc === 0 ? (district.side === 'RIGHT' ? -6 : 6) : (district.side === 'RIGHT' ? rc - 6 : rc + 6);

    const exactRect =
      district.rects.find((r) => r.kind !== 'DRIVEWAY' && isPointInsideRect(px, pz, r, 0)) ||
      district.rects.find((r) => isPointInsideRect(px, pz, r, -1.5));

    const alreadyOnFeeder = Boolean(exactRect && (exactRect.roadTier === 3 || exactRect.kind === 'ENTRY' || exactRect.kind === 'EXIT'));

    const streetRects = district.rects.filter((r) => r.kind === 'STREET');
    let bestStreet = streetRects[0] || district.rects[0];
    if (matchedHome && streetRects.length > 0) {
      let bestDist = Infinity;
      for (const r of streetRects) {
        const cx = (r.minX + r.maxX) * 0.5;
        const dDist = Math.abs(matchedHome.apronX - cx);
        if (dDist < bestDist) {
          bestDist = dDist;
          bestStreet = r;
        }
      }
    } else if (streetRects.length > 0) {
      let bestDist = Infinity;
      for (const r of streetRects) {
        const cx = Math.max(r.minX, Math.min(r.maxX, px));
        const cz = Math.max(r.minZ, Math.min(r.maxZ, pz));
        const dDist = Math.hypot(px - cx, pz - cz);
        if (dDist < bestDist) {
          bestDist = dDist;
          bestStreet = r;
        }
      }
    }

    if (!bestStreet) {
      return {
        handled: false,
        district: null,
        streetCenterX: px,
        feederZ: pz,
        expressX: px,
        apronPoint: null,
        alreadyOnFeeder: false,
      };
    }

    const streetCenterX = (bestStreet.minX + bestStreet.maxX) * 0.5;
    let feederZ = matchedHome ? matchedHome.feederZ : district.entryZ;
    if (!matchedHome) {
      const feederRects = district.rects.filter((r) => r.roadTier === 3 || r.kind === 'ENTRY' || r.kind === 'EXIT');
      const connectedFeeders = feederRects.filter(
        (fr) => fr.minZ <= bestStreet.maxZ + 1 && fr.maxZ >= bestStreet.minZ - 1
      );
      const candidates = connectedFeeders.length > 0 ? connectedFeeders : feederRects;
      if (candidates.length > 0) {
        let bestFeederScore = Infinity;
        for (const fr of candidates) {
          const fz = (fr.minZ + fr.maxZ) * 0.5;
          const score = Math.abs(pz - fz) + Math.abs(otherZ - fz);
          if (score < bestFeederScore) {
            bestFeederScore = score;
            feederZ = Math.round(fz);
          }
        }
      }
    }

    const apronPoint = matchedHome
      ? { x: matchedHome.apronX, z: matchedHome.z }
      : exactRect?.kind === 'DRIVEWAY'
        ? { x: streetCenterX, z: pz }
        : null;

    return {
      handled: true,
      district,
      streetCenterX,
      feederZ,
      expressX,
      apronPoint,
      alreadyOnFeeder,
    };
  };

  const startClose = resolveCloseEndpoint(startX, startZ, targetZ);
  const targetClose = resolveCloseEndpoint(targetX, targetZ, startZ);

  // If both start & target reside inside the exact same Tier 1/2/3 street district, route internally without touching the expressway
  if (startClose.handled && targetClose.handled && startClose.district && startClose.district.id === targetClose.district?.id) {
    if (startClose.apronPoint) pts.push(startClose.apronPoint);
    if (!startClose.alreadyOnFeeder) {
      pts.push({ x: startClose.streetCenterX, z: startClose.apronPoint ? startClose.apronPoint.z : startZ });
    }
    if (Math.abs(startClose.streetCenterX - targetClose.streetCenterX) > 2) {
      const crossRect = startClose.district.rects.find(
        (r) =>
          (r.kind === 'INTERSECTION' || r.kind === 'ENTRY' || r.kind === 'EXIT') &&
          r.minX <= Math.min(startClose.streetCenterX, targetClose.streetCenterX) + 1 &&
          r.maxX >= Math.max(startClose.streetCenterX, targetClose.streetCenterX) - 1
      );
      const crossZ = crossRect ? Math.round((crossRect.minZ + crossRect.maxZ) * 0.5) : startClose.feederZ;
      pts.push({ x: startClose.streetCenterX, z: crossZ });
      pts.push({ x: targetClose.streetCenterX, z: crossZ });
    }
    const targetStreetZ = targetClose.apronPoint ? targetClose.apronPoint.z : targetZ;
    if (!targetClose.alreadyOnFeeder) {
      pts.push({ x: targetClose.streetCenterX, z: targetStreetZ });
    }
    if (targetClose.apronPoint) pts.push(targetClose.apronPoint);
    pts.push({ x: targetX, z: targetZ });

    const localClean: Array<{ x: number; z: number }> = [];
    let localDist = 0;
    for (const p of pts) {
      const prev = localClean[localClean.length - 1];
      if (prev) {
        const seg = Math.hypot(p.x - prev.x, p.z - prev.z);
        if (seg < 1) continue;
        localDist += seg;
      }
      localClean.push(p);
    }
    return { points: localClean, routeDistanceMeters: Math.round(localDist) };
  }

  // Depart out of Tier 1 Compound -> Tier 2 Residential Close -> Tier 3 Feeder -> Tier 4 Expressway
  let effStartX = startX;
  let effStartZ = startZ;
  if (startClose.handled) {
    if (startClose.apronPoint) {
      pts.push(startClose.apronPoint);
    }
    if (!startClose.alreadyOnFeeder) {
      pts.push({ x: startClose.streetCenterX, z: startClose.apronPoint ? startClose.apronPoint.z : startZ });
      pts.push({ x: startClose.streetCenterX, z: startClose.feederZ });
    } else {
      pts.push({ x: startX, z: startClose.feederZ });
    }
    pts.push({ x: startClose.expressX, z: startClose.feederZ });
    effStartX = startClose.expressX;
    effStartZ = startClose.feederZ;
  }

  const effTargetX = targetClose.handled ? targetClose.expressX : targetX;
  const effTargetZ = targetClose.handled ? targetClose.feederZ : targetZ;

  const isBananaIsland = (x: number, z: number) => x >= 210 && z >= 5500 && z <= 5865;
  const isIslandOrBridge = (x: number, z: number) => x > 38 && z >= 2000;
  const startOnIslandOrBridge = isIslandOrBridge(effStartX, effStartZ);
  const targetOnIslandOrBridge = isIslandOrBridge(effTargetX, effTargetZ);
  const startOnAirportSpur = effStartX < -22 && effStartZ >= 1530 && effStartZ <= 1735;
  const targetOnAirportSpur = effTargetX < -22 && effTargetZ >= 1530 && effTargetZ <= 1735;
  const startOnApapaPort = effStartX < -22 && effStartZ >= 5215 && effStartZ <= 5325;
  const targetOnApapaPort = effTargetX < -22 && effTargetZ >= 5215 && effTargetZ <= 5325;

  if (startOnAirportSpur && !targetOnAirportSpur) {
    pts.push({ x: -124, z: 1668 });
    pts.push({ x: -8, z: 1668 });
  }
  if (startOnApapaPort && !targetOnApapaPort) {
    pts.push({ x: -8, z: 5270 });
  }

  const linkBridgeForwardPts = IKOYI_LINK_CURVE_SAMPLES.filter(
    (_, idx) => idx % 12 === 0 || idx === IKOYI_LINK_CURVE_SAMPLES.length - 1
  ).map((s) => ({ x: s.x, z: s.z }));
  const linkBridgeReversePts = [...linkBridgeForwardPts].reverse();

  const startOnIkoyiLinkCurve = effStartX > 155 && effStartZ >= 6340 && effStartZ <= 7525 && !isBananaIsland(effStartX, effStartZ);
  const targetOnIkoyiLinkCurve = effTargetX > 155 && effTargetZ >= 6340 && effTargetZ <= 7525 && !isBananaIsland(effTargetX, effTargetZ);

  const pushBananaAccessFromAdeniji = (toIsland: boolean) => {
    if (toIsland) {
      pts.push({ x: 143, z: 5665 });
      pts.push({ x: 222, z: 5665 });
      pts.push({ x: 282, z: 5665 });
    } else {
      pts.push({ x: 282, z: 5665 });
      pts.push({ x: 222, z: 5665 });
      pts.push({ x: 143, z: 5665 });
    }
  };

  if (!startOnIslandOrBridge && targetOnIslandOrBridge) {
    // Mainland -> Oworonshoki Ramp -> Third Mainland Bridge -> Adeniji Adele / Obalende Underbridge -> Island target
    if (!startClose.handled && !startOnAirportSpur && !startOnApapaPort && Math.abs(effStartX) > 14) {
      pts.push({ x: effStartX > 0 ? 6 : -6, z: effStartZ });
    }
    pts.push({ x: 8, z: 2020 });
    pts.push({ x: 52, z: 2092 });
    pts.push({ x: 88, z: 2150 });
    if (effTargetZ > 2200) {
      const bridgeExitZ = Math.min(effTargetZ, 5500);
      pts.push({ x: 88, z: bridgeExitZ });
    }
    if (effTargetZ > 5500) {
      if (isBananaIsland(effTargetX, effTargetZ)) {
        pts.push({ x: 128, z: 5625 }); // Adeniji Adele Ramp Junction
        pushBananaAccessFromAdeniji(true);
      } else if (targetOnIkoyiLinkCurve || effTargetZ >= 7480) {
        // Fastest Mainland -> Lekki/Ajah/Epe path via Adeniji Adele -> Ikoyi (Alexander Rd) & Lekki-Ikoyi Link Bridge
        pts.push({ x: 128, z: 5625 });
        pts.push({ x: 143, z: 6355 });
        if (targetOnIkoyiLinkCurve) {
          for (const lp of linkBridgeForwardPts) {
            if (lp.z <= effTargetZ + 12) pts.push(lp);
          }
        } else {
          pts.push(...linkBridgeForwardPts);
          pts.push({ x: 88, z: 7504 });
          if (effTargetZ > 7520) {
            pts.push({ x: 88, z: effTargetZ });
          }
        }
      } else if (effTargetZ <= 6380 && effTargetX >= 118) {
        // Adeniji Adele Ramp -> Marina / Tinubu / Freedom Park / TBS / Ikoyi
        pts.push({ x: 128, z: 5625 });
        pts.push({ x: 143, z: Math.min(effTargetZ, 6350) });
      } else {
        // Obalende Underbridge Ramp -> Falomo Bridge -> Victoria Island
        pts.push({ x: 88, z: 5720 }); // Obalende Underbridge Ramp Junction
        if (effTargetZ > 5738) {
          pts.push({ x: 88, z: Math.min(effTargetZ, 5818) }); // Falomo Bridge across Five Cowrie Creek
        }
        if (effTargetZ > 5818) {
          pts.push({ x: 88, z: Math.min(effTargetZ, 5940) });
        }
        if (effTargetZ > 5940) {
          pts.push({ x: 88, z: effTargetZ });
        }
      }
    }
  } else if (startOnIslandOrBridge && !targetOnIslandOrBridge) {
    // Island/Bridge -> Ramp Junctions -> Northbound TMB -> Oworonshoki -> Expressway -> Mainland target
    if (isBananaIsland(effStartX, effStartZ)) {
      pushBananaAccessFromAdeniji(false);
      pts.push({ x: 128, z: 5625 });
    } else if (startOnIkoyiLinkCurve) {
      for (const lp of linkBridgeReversePts) {
        if (lp.z <= effStartZ + 10) pts.push(lp);
      }
      pts.push({ x: 143, z: 6355 });
      pts.push({ x: 128, z: 5625 });
    } else if (effStartZ >= 7480) {
      pts.push({ x: 88, z: 7504 });
      pts.push(...linkBridgeReversePts);
      pts.push({ x: 143, z: 6355 });
      pts.push({ x: 128, z: 5625 });
    } else if (effStartZ <= 6380 && effStartX >= 118) {
      pts.push({ x: 143, z: Math.min(effStartZ, 6350) });
      pts.push({ x: 128, z: 5625 }); // Adeniji Adele Ramp Junction
    } else if (effStartZ > 5720) {
      if (effStartZ > 5940) pts.push({ x: 92, z: 5940 });
      if (effStartZ > 5818) pts.push({ x: 92, z: 5818 });
      pts.push({ x: 92, z: 5720 }); // Obalende Underbridge Ramp Junction
    }
    if (effStartZ > 5500) {
      pts.push({ x: 94, z: 5500 });
    }
    pts.push({ x: 92, z: 2150 });
    pts.push({ x: 52, z: 2092 });
    pts.push({ x: 8, z: 2020 });
    if (targetOnAirportSpur) {
      pts.push({ x: -8, z: 1612 });
      pts.push({ x: -124, z: 1612 });
    } else if (targetOnApapaPort) {
      pts.push({ x: -8, z: 5270 });
    } else if (!targetClose.handled && Math.abs(effTargetX) > 14) {
      pts.push({ x: effTargetX > 0 ? 5 : -5, z: effTargetZ });
    }
  } else if (startOnIslandOrBridge && targetOnIslandOrBridge) {
    // Both on Bridge / Island corridor — never cut across Five Cowrie Creek or Lagos Lagoon
    if (effStartZ < 5500 && effTargetZ > 5500) {
      pts.push({ x: 88, z: 5500 });
      if (isBananaIsland(effTargetX, effTargetZ)) {
        pts.push({ x: 128, z: 5625 });
        pushBananaAccessFromAdeniji(true);
      } else if (targetOnIkoyiLinkCurve || effTargetZ >= 7480) {
        pts.push({ x: 128, z: 5625 });
        pts.push({ x: 143, z: 6355 });
        pts.push(...linkBridgeForwardPts);
        if (!targetOnIkoyiLinkCurve) {
          pts.push({ x: 88, z: 7504 });
          if (effTargetZ > 7520) pts.push({ x: 88, z: effTargetZ });
        }
      } else if (effTargetZ <= 6380 && effTargetX >= 118) {
        pts.push({ x: 128, z: 5625 });
        pts.push({ x: 143, z: Math.min(effTargetZ, 6350) });
      } else {
        pts.push({ x: 88, z: 5720 }); // Obalende Underbridge
        if (effTargetZ > 5738) pts.push({ x: 88, z: Math.min(effTargetZ, 5818) });
        if (effTargetZ > 5940 && effTargetX < 120) pts.push({ x: 88, z: 5940 });
      }
    } else if (effStartZ > 5500 && effTargetZ < 5500) {
      if (isBananaIsland(effStartX, effStartZ)) {
        pushBananaAccessFromAdeniji(false);
        pts.push({ x: 128, z: 5625 });
      } else if (startOnIkoyiLinkCurve || effStartZ >= 7480) {
        if (!startOnIkoyiLinkCurve) pts.push({ x: 88, z: 7504 });
        for (const lp of linkBridgeReversePts) {
          if (!startOnIkoyiLinkCurve || lp.z <= effStartZ + 12) pts.push(lp);
        }
        pts.push({ x: 143, z: 6355 });
        pts.push({ x: 128, z: 5625 });
      } else if (effStartZ <= 6380 && effStartX >= 118) {
        pts.push({ x: 143, z: Math.min(effStartZ, 6350) });
        pts.push({ x: 128, z: 5625 });
      } else {
        if (effStartZ > 5940) pts.push({ x: 92, z: 5940 });
        if (effStartZ > 5720) pts.push({ x: 92, z: 5720 });
      }
      pts.push({ x: 92, z: 5500 });
    } else if (effStartZ >= 5500 && effTargetZ >= 5500) {
      if (isBananaIsland(effStartX, effStartZ) && !isBananaIsland(effTargetX, effTargetZ)) {
        pushBananaAccessFromAdeniji(false);
        if (effTargetZ >= 7480 || targetOnIkoyiLinkCurve) {
          pts.push({ x: 143, z: 6355 });
          pts.push(...linkBridgeForwardPts);
          if (!targetOnIkoyiLinkCurve) {
            pts.push({ x: 88, z: 7504 });
            if (effTargetZ > 7520) pts.push({ x: 88, z: effTargetZ });
          }
        } else if (effTargetX < 120) {
          pts.push({ x: 128, z: 5625 });
          pts.push({ x: 88, z: 5720 });
          if (effTargetZ > 5738) pts.push({ x: 88, z: Math.min(effTargetZ, 5940) });
        }
      } else if (!isBananaIsland(effStartX, effStartZ) && isBananaIsland(effTargetX, effTargetZ)) {
        if (startOnIkoyiLinkCurve || effStartZ >= 7480) {
          if (!startOnIkoyiLinkCurve) pts.push({ x: 88, z: 7504 });
          pts.push(...linkBridgeReversePts);
          pts.push({ x: 143, z: 6355 });
        } else if (effStartX < 120) {
          if (effStartZ > 5720) pts.push({ x: 88, z: 5720 });
          pts.push({ x: 128, z: 5625 });
        }
        pushBananaAccessFromAdeniji(true);
      } else if (startOnIkoyiLinkCurve && effTargetZ >= 7480) {
        for (const lp of linkBridgeForwardPts) {
          if (lp.z >= effStartZ - 12) pts.push(lp);
        }
        pts.push({ x: 88, z: 7504 });
        if (effTargetZ > 7520) pts.push({ x: 88, z: effTargetZ });
      } else if (startOnIkoyiLinkCurve && effTargetZ <= 6380) {
        for (const lp of linkBridgeReversePts) {
          if (lp.z <= effStartZ + 12) pts.push(lp);
        }
        pts.push({ x: 143, z: 6355 });
        if (effTargetX < 120) pts.push({ x: 88, z: 6355 });
      } else if (effStartZ <= 6380 && (targetOnIkoyiLinkCurve || effTargetZ >= 7480)) {
        if (effStartX < 120) pts.push({ x: 88, z: 6355 });
        pts.push({ x: 143, z: 6355 });
        if (targetOnIkoyiLinkCurve) {
          for (const lp of linkBridgeForwardPts) {
            if (lp.z <= effTargetZ + 12) pts.push(lp);
          }
        } else {
          pts.push(...linkBridgeForwardPts);
          pts.push({ x: 88, z: 7504 });
          if (effTargetZ > 7520) pts.push({ x: 88, z: effTargetZ });
        }
      } else if (effStartZ >= 7480 && (targetOnIkoyiLinkCurve || effTargetZ <= 6380)) {
        pts.push({ x: 88, z: 7504 });
        if (targetOnIkoyiLinkCurve) {
          for (const lp of linkBridgeReversePts) {
            if (lp.z >= effTargetZ - 12) pts.push(lp);
          }
        } else {
          pts.push(...linkBridgeReversePts);
          pts.push({ x: 143, z: 6355 });
          if (effTargetX < 120) pts.push({ x: 88, z: 6355 });
        }
      } else if (effStartX > 120 && effTargetX < 118 && effTargetZ > 6380) {
        pts.push({ x: 143, z: 6355 });
        pts.push({ x: 88, z: 6355 });
      } else if (effStartX < 118 && effStartZ > 6380 && effTargetX > 120 && effTargetZ <= 6380) {
        pts.push({ x: 88, z: 6355 });
        pts.push({ x: 143, z: 6355 });
      } else if (effStartZ < 5720 && effTargetZ > 5818 && effStartX < 120 && effTargetX < 120) {
        // Obalende Underbridge -> Falomo Bridge across Five Cowrie Creek
        pts.push({ x: 88, z: 5720 });
        pts.push({ x: 88, z: 5818 });
      } else if (effStartZ > 5818 && effTargetZ < 5720 && effStartX < 120 && effTargetX < 120) {
        pts.push({ x: 88, z: 5818 });
        pts.push({ x: 88, z: 5720 });
      }
    }
  } else {
    // Both on Mainland
    if (!startClose.handled && !startOnAirportSpur && !startOnApapaPort && Math.abs(effStartX) > 14 && Math.abs(effTargetZ - effStartZ) > 35) {
      pts.push({ x: effStartX > 0 ? 5 : -5, z: effStartZ });
    }
    if (targetOnAirportSpur && !startOnAirportSpur) {
      pts.push({ x: -8, z: 1612 });
      pts.push({ x: -124, z: 1612 });
    } else if (targetOnApapaPort && !startOnApapaPort) {
      pts.push({ x: -8, z: 5270 });
    } else if (!targetClose.handled && Math.abs(effTargetX) > 14 && Math.abs(effTargetZ - effStartZ) > 35) {
      pts.push({ x: effTargetX > 0 ? 5 : -5, z: effTargetZ });
    }
  }

  // Enter Tier 3 Feeder -> Tier 2 Residential Close -> Tier 1 Compound Apron if target sits inside a close/home
  if (targetClose.handled) {
    pts.push({ x: targetClose.expressX, z: targetClose.feederZ });
    if (!targetClose.alreadyOnFeeder) {
      pts.push({ x: targetClose.streetCenterX, z: targetClose.feederZ });
      pts.push({ x: targetClose.streetCenterX, z: targetClose.apronPoint ? targetClose.apronPoint.z : targetZ });
    } else {
      pts.push({ x: targetX, z: targetClose.feederZ });
    }
    if (targetClose.apronPoint) {
      pts.push(targetClose.apronPoint);
    }
  }

  pts.push({ x: targetX, z: targetZ });

  // Deduplicate adjacent identical points and sum exact road-network distance
  const clean: Array<{ x: number; z: number }> = [];
  let totalDist = 0;
  for (const p of pts) {
    const prev = clean[clean.length - 1];
    if (prev) {
      const seg = Math.hypot(p.x - prev.x, p.z - prev.z);
      if (seg < 1) continue;
      totalDist += seg;
    }
    clean.push(p);
  }

  return {
    points: clean,
    routeDistanceMeters: Math.round(totalDist),
  };
}

/**
 * Generates live Lagos traffic color segments (green = clear, yellow = slow, red = heavy hold-up)
 * dynamically informed by time of day / rush hour.
 */
export function buildLiveTrafficSegments(isNightTrip?: boolean, worldMinutes?: number): TrafficSegment[] {
  const mins = typeof worldMinutes === 'number' ? worldMinutes : isNightTrip ? 1320 : 540;
  const isMorningRush = mins >= 390 && mins <= 630;
  const isEveningRush = mins >= 990 && mins <= 1230;
  const isLateNight = mins >= 1290 || mins < 330;
  const linkTrafficPoints = IKOYI_LINK_CURVE_SAMPLES.filter(
    (_, idx) => idx % 15 === 0 || idx === IKOYI_LINK_CURVE_SAMPLES.length - 1
  ).map((s) => ({ x: s.x, z: s.z }));

  if (isLateNight) {
    return [
      { id: 'tr-1', label: 'Agege Motor Rd', points: [{ x: 0, z: 0 }, { x: 0, z: 1700 }], level: 'CLEAR' },
      { id: 'tr-2', label: 'Oshodi Bottleneck', points: [{ x: 0, z: 1700 }, { x: 0, z: 2050 }], level: 'MODERATE' },
      { id: 'tr-3', label: 'Ikorodu / Yaba', points: [{ x: 0, z: 2050 }, { x: 0, z: 4500 }], level: 'CLEAR' },
      { id: 'tr-4', label: 'Ojuelegba – Costain', points: [{ x: 0, z: 4500 }, { x: 0, z: 5380 }], level: 'CLEAR' },
      { id: 'tr-5', label: 'Third Mainland Bridge', points: [{ x: 88, z: 2150 }, { x: 88, z: 5500 }], level: 'CLEAR' },
      { id: 'tr-ikoyi-link-bridge', label: 'Lekki–Ikoyi Link Bridge', points: linkTrafficPoints, level: 'CLEAR' },
      { id: 'tr-6', label: 'VI – Lekki – Ajah – Sangotedo – Epe', points: [{ x: 88, z: 5940 }, { x: 88, z: 11520 }], level: 'CLEAR' },
    ];
  }

  return [
    { id: 'tr-ikeja-start', label: 'Ikeja Park – Mangoro', points: [{ x: 0, z: 0 }, { x: 0, z: 620 }], level: 'CLEAR' },
    {
      id: 'tr-ikeja-along',
      label: 'Ikeja Along – Underbridge',
      points: [{ x: 0, z: 620 }, { x: 0, z: 1180 }],
      level: isMorningRush ? 'HEAVY' : 'MODERATE',
    },
    { id: 'tr-allen-opebi', label: 'Allen – Opebi Link', points: [{ x: 0, z: 1180 }, { x: 0, z: 1720 }], level: 'CLEAR' },
    {
      id: 'tr-oshodi',
      label: 'Oshodi Interchange Hold-Up',
      points: [{ x: 0, z: 1720 }, { x: 0, z: 2060 }],
      level: 'HEAVY',
    },
    { id: 'tr-anthony', label: 'Ilupeju – Anthony', points: [{ x: 0, z: 2060 }, { x: 0, z: 2640 }], level: 'CLEAR' },
    {
      id: 'tr-maryland',
      label: 'Maryland Tunnel Slowdown',
      points: [{ x: 0, z: 2640 }, { x: 0, z: 3080 }],
      level: 'MODERATE',
    },
    { id: 'tr-palmgrove-yaba', label: 'Obanikoro – Palmgrove – Yaba', points: [{ x: 0, z: 3080 }, { x: 0, z: 4250 }], level: 'CLEAR' },
    {
      id: 'tr-ojuelegba',
      label: 'Ojuelegba – Surulere – Costain',
      points: [{ x: 0, z: 4250 }, { x: 0, z: 4910 }],
      level: isMorningRush || isEveningRush ? 'HEAVY' : 'MODERATE',
    },
    { id: 'tr-mile2', label: 'Costain – Mile 2', points: [{ x: 0, z: 4910 }, { x: 0, z: 5380 }], level: 'CLEAR' },
    {
      id: 'tr-tmb-north',
      label: 'Third Mainland (Oworonshoki – Makoko)',
      points: [{ x: 88, z: 2160 }, { x: 88, z: 3800 }],
      level: isMorningRush ? 'MODERATE' : 'CLEAR',
    },
    {
      id: 'tr-tmb-south',
      label: 'Third Mainland (Lagoon – Adeniji)',
      points: [{ x: 88, z: 3800 }, { x: 88, z: 5500 }],
      level: isEveningRush ? 'HEAVY' : isMorningRush ? 'MODERATE' : 'CLEAR',
    },
    {
      id: 'tr-ikoyi-link-bridge',
      label: 'Lekki–Ikoyi Link Bridge (Free Flow)',
      points: linkTrafficPoints,
      level: 'CLEAR',
    },
    {
      id: 'tr-island',
      label: 'Obalende – VI – Admiralty',
      points: [{ x: 88, z: 5660 }, { x: 88, z: 7550 }],
      level: isMorningRush || isEveningRush ? 'HEAVY' : 'MODERATE',
    },
    {
      id: 'tr-lekki-ajah',
      label: 'Lekki – Chevron Toll – Ajah – Sangotedo – Epe',
      points: [{ x: 88, z: 7550 }, { x: 88, z: 11520 }],
      level: isEveningRush ? 'MODERATE' : 'CLEAR',
    },
  ];
}

export interface LagosDiscoveryZone {
  id: string;
  name: string;
  corridorLabel: string;
  subtitle: string;
  icon: string;
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  bonusNaira: number;
  bonusXp: number;
}

export const LAGOS_DISCOVERY_ZONES: LagosDiscoveryZone[] = [
  {
    id: 'ikeja_core',
    name: 'Ikeja Central & Computer Village',
    corridorLabel: 'MAINLAND HUSTLE CORE',
    subtitle: 'Alausa Expressway · High commuter turnover',
    icon: '🏙️',
    minX: -60,
    maxX: 60,
    minZ: 210,
    maxZ: 390,
    bonusNaira: 3500,
    bonusXp: 40,
  },
  {
    id: 'mmia_airport',
    name: "Murtala Muhammed Int'l Airport",
    corridorLabel: 'AIRPORT CORRIDOR · LOS',
    subtitle: 'International Terminal Forecourt · Departures & Arrivals',
    icon: '✈️',
    minX: -165,
    maxX: -15,
    minZ: 1550,
    maxZ: 1720,
    bonusNaira: 6000,
    bonusXp: 75,
  },
  {
    id: 'oshodi_interchange',
    name: 'Oshodi Transport Interchange',
    corridorLabel: 'MAINLAND HUSTLE CORE',
    subtitle: 'BRT Terminals, Overhead Footbridge & Motor Parks',
    icon: '🚌',
    minX: -55,
    maxX: 55,
    minZ: 1760,
    maxZ: 1995,
    bonusNaira: 3500,
    bonusXp: 45,
  },
  {
    id: 'palmgrove_overpass',
    name: 'Palmgrove Pedestrian Corridor',
    corridorLabel: 'IKORODU RD EXPRESSWAY',
    subtitle: 'Elevated footbridges spanning busy Ikorodu Road',
    icon: '🌉',
    minX: -35,
    maxX: 35,
    minZ: 2595,
    maxZ: 2660,
    bonusNaira: 3000,
    bonusXp: 35,
  },
  {
    id: 'mushin_olosa',
    name: 'Mushin Olosa Market',
    corridorLabel: 'AGEGE MOTOR RD · MAINLAND',
    subtitle: 'Vibrant roadside market stalls & street commerce',
    icon: '🛍️',
    minX: -45,
    maxX: 45,
    minZ: 3710,
    maxZ: 3910,
    bonusNaira: 4000,
    bonusXp: 50,
  },
  {
    id: 'ojuelegba_underbridge',
    name: 'Ojuelegba Underbridge',
    corridorLabel: 'FUNSHO WILLIAMS FLYOVER',
    subtitle: 'Iconic Mainland cross-flyover & Surulere nexus',
    icon: '🛣️',
    minX: -45,
    maxX: 45,
    minZ: 4305,
    maxZ: 4395,
    bonusNaira: 5000,
    bonusXp: 65,
  },
  {
    id: 'third_mainland_bridge',
    name: 'Third Mainland Bridge',
    corridorLabel: 'LAGOS LAGOON VIADUCT',
    subtitle: 'Over-water highway linking Mainland to Lagos Island',
    icon: '🌊',
    minX: 58,
    maxX: 118,
    minZ: 2170,
    maxZ: 5480,
    bonusNaira: 7500,
    bonusXp: 90,
  },
  {
    id: 'cms_marina',
    name: 'CMS Marina & Obalende Plaza',
    corridorLabel: 'LAGOS ISLAND WATERFRONT',
    subtitle: 'Financial skyline towers & Island bus hub',
    icon: '🏦',
    minX: 68,
    maxX: 170,
    minZ: 5610,
    maxZ: 6020,
    bonusNaira: 5500,
    bonusXp: 65,
  },
  {
    id: 'cms_cathedral_marina',
    name: 'Cathedral Church of Christ (CMS)',
    corridorLabel: 'MARINA / CMS, LAGOS ISLAND',
    subtitle: 'Slate-blue Gothic Revival landmark, live clock tower & terracotta courtyard',
    icon: '⛪',
    minX: 118,
    maxX: 215,
    minZ: 5820,
    maxZ: 5945,
    bonusNaira: 2500,
    bonusXp: 50,
  },
  {
    id: 'cms_terminal_marina_hub',
    name: 'CMS Bus Terminal & Marina Waterfront',
    corridorLabel: 'CMS / MARINA, LAGOS ISLAND',
    subtitle: 'Covered skybridge overpass, red BRT express lane, hawkers & ferry jetty',
    icon: '🚌',
    minX: 115,
    maxX: 172,
    minZ: 5740,
    maxZ: 5878,
    bonusNaira: 3000,
    bonusXp: 55,
  },
  {
    id: 'victoria_island',
    name: 'Victoria Island Boulevard',
    corridorLabel: 'ISLAND BUSINESS DISTRICT',
    subtitle: 'Glass corporate towers & palm-lined avenues',
    icon: '🌴',
    minX: 60,
    maxX: 120,
    minZ: 6340,
    maxZ: 6720,
    bonusNaira: 5000,
    bonusXp: 60,
  },
  {
    id: 'lekki_ikoyi_link_bridge',
    name: 'Lekki–Ikoyi Link Bridge',
    corridorLabel: 'FIVE COWRIE CREEK · CABLE BRIDGE',
    subtitle: '1.36 km Y-pylon cable-stayed link between Ikoyi & Lekki Phase 1',
    icon: '🌉',
    minX: 155,
    maxX: 325,
    minZ: 6340,
    maxZ: 7520,
    bonusNaira: 5000,
    bonusXp: 65,
  },
  {
    id: 'lekki_toll',
    name: 'Lekki Phase 1 Toll Plaza',
    corridorLabel: 'LEKKI–EPE EXPRESSWAY',
    subtitle: 'Gateway to Lekki, Chevron, Ajah & Epe Corridor',
    icon: '🚧',
    minX: 60,
    maxX: 120,
    minZ: 7440,
    maxZ: 7620,
    bonusNaira: 5000,
    bonusXp: 60,
  },
  {
    id: 'bangote_refinery_epe',
    name: 'Bangote Refinery & Petrochemicals',
    corridorLabel: 'EPE INDUSTRIAL CORRIDOR',
    subtitle: '650,000 BPD refinery towers, tanks & bulk depot fuel',
    icon: '🏭',
    minX: 60,
    maxX: 245,
    minZ: 11135,
    maxZ: 11390,
    bonusNaira: 10000,
    bonusXp: 120,
  },
];

export { SMALL_STREET_DISTRICTS };
