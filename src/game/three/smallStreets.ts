import { PLAYER_HOUSE_LOCATIONS } from '../config';

export type RoadTier = 1 | 2 | 3 | 4;

export interface StreetRect {
  id: string;
  name: string;
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  kind: 'ENTRY' | 'STREET' | 'INTERSECTION' | 'DEAD_END' | 'EXIT' | 'DRIVEWAY';
  roadTier?: RoadTier;
}

export interface StreetSignSpec {
  x: number;
  z: number;
  rotY: number;
  title: string;
  subtitle: string;
  color: string;
}

export interface DeadEndSpec {
  x: number;
  z: number;
  axis: 'X' | 'Z';
  dirSign: 1 | -1; // Direction facing the approaching road
  label: string;
}

export interface SpeedBumpSpec {
  x: number;
  z: number;
  width: number;
  axis: 'X' | 'Z'; // 'X' = spans across street X (for N-S roads), 'Z' = spans across Z (for E-W roads)
}

export interface EstateGateSpec {
  x: number;
  z: number;
  axis: 'X' | 'Z';
  dirSign: 1 | -1;
  estateName: string;
  barrierWidth: number;
}

export type SmallStreetSpotKind = 'SUYA' | 'BUKKA' | 'PROVISIONS' | 'SPARES';

export interface SmallStreetShopSpot {
  id: string;
  districtId: string;
  name: string;
  vendorName: string;
  kind: SmallStreetSpotKind;
  subtitle: string;
  x: number;
  z: number;
  rotY: number;
}

export interface SmallStreetDistrict {
  id: string;
  name: string;
  subtitle: string;
  side: 'RIGHT' | 'LEFT'; // RIGHT = -X side of expressway, LEFT = +X side
  roadCenterX?: number; // Defaults to 0 (Mainland); 88 for Island/VI
  expressHalfW?: number; // Defaults to 14.2 (Mainland 28m); 22.0 for Island 44m
  corridorType: 'MARKET_ALLEY' | 'COMMERCIAL_LINK' | 'EXPRESS_BYPASS' | 'RESIDENTIAL_CLOSE';
  entryZ: number;
  exitZ: number;
  minZ: number;
  maxZ: number;
  outerAbsX: number;
  speedMultiplier: number;
  bonusNaira: number;
  bypassesCheckpoint: boolean;
  isInterlockingStone?: boolean;
  hasKiosks?: boolean;
  speedBumps?: SpeedBumpSpec[];
  estateGate?: EstateGateSpec;
  rects: StreetRect[];
  signs: StreetSignSpec[];
  deadEnds: DeadEndSpec[];
}

export const SMALL_STREET_SHOP_SPOTS: SmallStreetShopSpot[] = [
  // Olosa Street / Allen Backstreets (moved across Olosa Residential Street from Mushin Starter House)
  {
    id: 'spot-allen-suya',
    districtId: 'dist-allen',
    name: 'Mallam Musa Charcoal Suya',
    vendorName: 'Mallam Musa (Suya Spot)',
    kind: 'SUYA',
    subtitle: 'HOT BEEF SUYA · YAJI · COLD MALT',
    x: -63.5,
    z: 384,
    rotY: Math.PI / 2,
  },
  {
    id: 'spot-allen-provisions',
    districtId: 'dist-allen',
    name: 'Sister Titi Phone & Snacks',
    vendorName: 'Sister Titi (Shortcut Kiosk)',
    kind: 'PROVISIONS',
    subtitle: 'CHILLED DRINKS · GALA · COOLANT',
    x: -79.4,
    z: 492,
    rotY: Math.PI / 2,
  },
  // Surulere Ogunlana Close Kiosk
  {
    id: 'spot-ogunlana-kiosk',
    districtId: 'res-ogunlana',
    name: 'Iya Risi Ogunlana Provisions',
    vendorName: 'Iya Risi (Close Kiosk)',
    kind: 'PROVISIONS',
    subtitle: 'PURE WATER · BREAD · RECHARGE CARD',
    x: -63.5,
    z: 2358,
    rotY: Math.PI / 2,
  },
  // Gbagada Medina Estate Kiosk
  {
    id: 'spot-medina-kiosk',
    districtId: 'res-medina',
    name: 'Bro Segun Estate Mart & Suya',
    vendorName: 'Bro Segun (Medina Kiosk)',
    kind: 'SUYA',
    subtitle: 'EVENING SUYA · COLD MALT · SNACKS',
    x: 63.5,
    z: 1344,
    rotY: -Math.PI / 2,
  },
  // Alausa / Oregun Inner Grid
  {
    id: 'spot-alausa-suya',
    districtId: 'dist-alausa',
    name: 'Alausa Night & Day Suya',
    vendorName: 'Abubakar (Suya Master)',
    kind: 'SUYA',
    subtitle: 'SPICY KILISHI · RAM SUYA · ONIONS',
    x: 60.6,
    z: 742,
    rotY: -Math.PI / 2,
  },
  {
    id: 'spot-alausa-bukka',
    districtId: 'dist-alausa',
    name: 'Iya Oregun Amala Spot',
    vendorName: 'Iya Oregun (Bukka Kitchen)',
    kind: 'BUKKA',
    subtitle: 'HOT AMALA · JOLLOF · PEPPER SOUP',
    x: 81.4,
    z: 838,
    rotY: Math.PI / 2,
  },
  // Ladipo / Mushin Inner Market Maze
  {
    id: 'spot-ladipo-spares',
    districtId: 'dist-ladipo',
    name: 'Chief Okafor Ladipo Spares',
    vendorName: 'Chief Okafor (Auto Spares)',
    kind: 'SPARES',
    subtitle: 'COOLANT · BRAKE FLUID · FAN BELT',
    x: -45.4,
    z: 1280,
    rotY: -Math.PI / 2,
  },
  {
    id: 'spot-ladipo-suya',
    districtId: 'dist-ladipo',
    name: 'Mushin Under-Lamp Suya',
    vendorName: 'Sani Suya (Mushin)',
    kind: 'SUYA',
    subtitle: 'BARREL GRILL SUYA · DODO · ZOBO',
    x: -89.4,
    z: 1384,
    rotY: Math.PI / 2,
  },
  {
    id: 'spot-ladipo-provisions',
    districtId: 'dist-ladipo',
    name: 'Mama Chiamaka Cold Bar',
    vendorName: 'Mama Chiamaka (Drinks & Food)',
    kind: 'PROVISIONS',
    subtitle: 'PURE WATER · MEAT PIE · ENERGY',
    x: -49.4,
    z: 1484,
    rotY: -Math.PI / 2,
  },
  // Surulere / Bode Thomas Inner Streets (Mainland -X side, clear of Lagoon & Bridge)
  {
    id: 'spot-surulere-suya',
    districtId: 'dist-surulere',
    name: 'Bode Thomas Famous Suya',
    vendorName: 'Garba (Bode Thomas Suya)',
    kind: 'SUYA',
    subtitle: 'SHISHA BEEF SUYA · ROASTED PLANTAIN',
    x: -60.6,
    z: 2530,
    rotY: Math.PI / 2,
  },
  {
    id: 'spot-surulere-bukka',
    districtId: 'dist-surulere',
    name: 'Stadium Corner Bukka & Grill',
    vendorName: 'Aunty Folake (Bukka)',
    kind: 'BUKKA',
    subtitle: 'OFADA RICE · PEPPER SOUP · MALT',
    x: -89.4,
    z: 2665,
    rotY: -Math.PI / 2,
  },
  {
    id: 'spot-surulere-provisions',
    districtId: 'dist-surulere',
    name: 'Randle Corner Shop',
    vendorName: 'Bro Emma (Mini Mart)',
    kind: 'PROVISIONS',
    subtitle: 'SNACKS · COOLANT · RECHARGE',
    x: -62.6,
    z: 2805,
    rotY: Math.PI / 2,
  },
  // Victoria Island Adeola Odeku / Akin Adesola Crescent (West -X)
  {
    id: 'spot-vi-adeola-suya',
    districtId: 'dist-vi-adeola',
    name: 'Adeola Odeku Late Night Suya',
    vendorName: 'Danladi (VI Suya Spot)',
    kind: 'SUYA',
    subtitle: 'EXOTIC SUYA · SHAWARMA · CHILLED ZOBO',
    x: 31.6,
    z: 6635,
    rotY: Math.PI / 2,
  },
  {
    id: 'spot-vi-adeola-provisions',
    districtId: 'dist-vi-adeola',
    name: 'Akin Adesola Mart & Spares',
    vendorName: 'Madam Ngozi (VI Express Mart)',
    kind: 'SPARES',
    subtitle: 'COOLANT · ENERGY DRINKS · OIL',
    x: 31.6,
    z: 6815,
    rotY: Math.PI / 2,
  },
  // Victoria Island Kuramo Waters / Adetokunbo Ademola Way (East +X)
  {
    id: 'spot-vi-kuramo-bukka',
    districtId: 'dist-vi-kuramo',
    name: 'Kuramo Seaside Kitchen & Grill',
    vendorName: 'Chef Bayo (Kuramo Grill)',
    kind: 'BUKKA',
    subtitle: 'SEAFOOD JOLLOF · SUYA · COLD DRINKS',
    x: 149.4,
    z: 7050,
    rotY: -Math.PI / 2,
  },
];

export const SMALL_STREET_DISTRICTS: SmallStreetDistrict[] = [
  {
    id: 'dist-allen',
    name: 'Olosa St & Allen Backstreets',
    subtitle: 'Tier 2 Residential Street & Inner Lagos Loop · Connected to Feeder Lanes',
    side: 'RIGHT',
    corridorType: 'COMMERCIAL_LINK',
    entryZ: 342,
    exitZ: 552,
    minZ: 326,
    maxZ: 568,
    outerAbsX: 108,
    speedMultiplier: 1.35,
    bonusNaira: 450,
    bypassesCheckpoint: true,
    hasKiosks: true,
    speedBumps: [
      { x: -52.5, z: 362, width: 17.5, axis: 'X' },
      { x: -52.5, z: 406, width: 17.5, axis: 'X' },
    ],
    rects: [
      { id: 'allen-entry', name: 'Allen Link Feeder Rd', minX: -100, maxX: -11, minZ: 332, maxZ: 352, kind: 'ENTRY', roadTier: 3 },
      { id: 'allen-ns1', name: 'Olosa Residential Street', minX: -62, maxX: -43, minZ: 332, maxZ: 450, kind: 'STREET', roadTier: 2 },
      { id: 'allen-mushin-driveway', name: 'Mushin Compound Gate & Driveway', minX: -48, maxX: -37.0, minZ: 370, maxZ: 390, kind: 'DRIVEWAY', roadTier: 1 },
      { id: 'allen-ew2', name: 'Opebi Market Cross-Way', minX: -100, maxX: -43, minZ: 430, maxZ: 450, kind: 'INTERSECTION', roadTier: 2 },
      { id: 'allen-ns2', name: 'Ikeja Inner Crescent', minX: -100, maxX: -80, minZ: 332, maxZ: 562, kind: 'STREET', roadTier: 2 },
      { id: 'allen-exit', name: 'Olowu Exit Feeder Blvd', minX: -100, maxX: -11, minZ: 542, maxZ: 562, kind: 'EXIT', roadTier: 3 },
    ],
    signs: [
      { x: -16.5, z: 329, rotY: 0, title: '↪ ALLEN FEEDER / OLOSA ST', subtitle: 'TIER 3 FEEDER TO MUSHIN & BACKSTREETS', color: '#15803d' },
      { x: -40.2, z: 356, rotY: Math.PI / 2, title: '← OLOSA RESIDENTIAL ST', subtitle: 'TIER 2 NEIGHBORHOOD · SPEED BUMPS', color: '#0284c7' },
      { x: -40.2, z: 427.5, rotY: 0, title: '↪ OPEBI MARKET CROSS-WAY', subtitle: 'CONNECTS TO IKEJA CRESCENT', color: '#d97706' },
      { x: -78.2, z: 538.5, rotY: -Math.PI / 2, title: '↩ OLOWU FEEDER EXIT', subtitle: 'MERGE ONTO LAGOS EXPRESSWAY', color: '#15803d' },
    ],
    deadEnds: [],
  },
  // Tier 1 Home Close: Ogunlana Close, Surulere (Mainland RIGHT -X)
  {
    id: 'res-ogunlana',
    name: 'Ogunlana Close, Surulere',
    subtitle: 'Tier 2 Quiet Residential Close · Speed Bumps & Neighborhood Kiosk',
    side: 'RIGHT',
    corridorType: 'RESIDENTIAL_CLOSE',
    entryZ: 2390,
    exitZ: 2390,
    minZ: 2324,
    maxZ: 2402,
    outerAbsX: 68,
    speedMultiplier: 1.0,
    bonusNaira: 300,
    bypassesCheckpoint: false,
    isInterlockingStone: true,
    hasKiosks: true,
    speedBumps: [
      { x: -52.5, z: 2348, width: 17.5, axis: 'X' },
      { x: -52.5, z: 2374, width: 17.5, axis: 'X' },
    ],
    rects: [
      { id: 'ogunlana-feeder', name: 'Ogunlana Feeder Connector', minX: -62, maxX: -11, minZ: 2380, maxZ: 2398, kind: 'EXIT', roadTier: 3 },
      { id: 'ogunlana-street', name: 'Ogunlana Residential Close', minX: -62, maxX: -43, minZ: 2328, maxZ: 2398, kind: 'STREET', roadTier: 2 },
      { id: 'ogunlana-driveway', name: 'Surulere Compound Driveway', minX: -48, maxX: -37.0, minZ: 2350, maxZ: 2370, kind: 'DRIVEWAY', roadTier: 1 },
    ],
    signs: [
      { x: -16.5, z: 2378, rotY: 0, title: '↪ OGUNLANA CLOSE', subtitle: 'RESIDENTIAL FEEDER · 20 KM/H SPEED BUMPS', color: '#0f766e' },
      { x: -41.5, z: 2396, rotY: -Math.PI / 2, title: '↩ WESTERN AVE FEEDER', subtitle: 'MERGE ONTO MAIN EXPRESSWAY', color: '#15803d' },
    ],
    deadEnds: [
      { x: -52.5, z: 2328.8, axis: 'Z', dirSign: 1, label: '🏡 OGUNLANA CLOSE CUL-DE-SAC' },
    ],
  },
  // Tier 2 Home Close: Medina Estate Rd, Gbagada (Mainland LEFT +X)
  {
    id: 'res-medina',
    name: 'Medina Estate Rd, Gbagada',
    subtitle: 'Tier 2 Residential Estate Street · Interlocking Paving & Streetlamps',
    side: 'LEFT',
    corridorType: 'RESIDENTIAL_CLOSE',
    entryZ: 1296,
    exitZ: 1296,
    minZ: 1284,
    maxZ: 1378,
    outerAbsX: 68,
    speedMultiplier: 1.0,
    bonusNaira: 350,
    bypassesCheckpoint: false,
    isInterlockingStone: true,
    hasKiosks: true,
    speedBumps: [
      { x: 52.5, z: 1320, width: 17.5, axis: 'X' },
      { x: 52.5, z: 1356, width: 17.5, axis: 'X' },
    ],
    rects: [
      { id: 'medina-feeder', name: 'Medina Estate Feeder Rd', minX: 11, maxX: 62, minZ: 1288, maxZ: 1304, kind: 'ENTRY', roadTier: 3 },
      { id: 'medina-street', name: 'Medina Estate Residential Rd', minX: 43, maxX: 62, minZ: 1288, maxZ: 1372, kind: 'STREET', roadTier: 2 },
      { id: 'medina-driveway', name: 'Gbagada Flat Compound Gate', minX: 37.0, maxX: 48, minZ: 1335, maxZ: 1355, kind: 'DRIVEWAY', roadTier: 1 },
    ],
    signs: [
      { x: 16.5, z: 1286, rotY: 0, title: '↩ MEDINA ESTATE RD', subtitle: 'TIER 3 FEEDER · GBAGADA RESIDENTIAL', color: '#b45309' },
      { x: 41.5, z: 1306, rotY: Math.PI / 2, title: '↪ GBAGADA EXPRESS FEEDER', subtitle: 'MERGE ONTO MAINLAND EXPRESSWAY', color: '#15803d' },
    ],
    deadEnds: [
      { x: 52.5, z: 1371.2, axis: 'Z', dirSign: -1, label: '🏡 MEDINA ESTATE CUL-DE-SAC' },
    ],
  },
  // Tier 3 Home Close: 2004 Estate Close, Outside Lekki Toll Gate (Island West -X)
  {
    id: 'res-2004-estate',
    name: '2004 Estate Close, Lekki Toll',
    subtitle: 'Tier 2 Gated High-Rise Estate · Boom Barrier & Security Post',
    side: 'RIGHT',
    roadCenterX: 88,
    expressHalfW: 36.8,
    corridorType: 'RESIDENTIAL_CLOSE',
    entryZ: 7278,
    exitZ: 7278,
    minZ: 7266,
    maxZ: 7340,
    outerAbsX: 74,
    speedMultiplier: 1.0,
    bonusNaira: 500,
    bypassesCheckpoint: false,
    isInterlockingStone: true,
    speedBumps: [
      { x: 28, z: 7302, width: 18.5, axis: 'X' },
      { x: 28, z: 7334, width: 18.5, axis: 'X' },
    ],
    estateGate: {
      x: 28,
      z: 7292,
      axis: 'Z',
      dirSign: 1,
      estateName: '2004 APARTMENTS ESTATE',
      barrierWidth: 15.5,
    },
    rects: [
      { id: '2004-feeder', name: '2004 Estate Feeder Slip', minX: 14, maxX: 68, minZ: 7270, maxZ: 7286, kind: 'ENTRY', roadTier: 3 },
      { id: '2004-close', name: '2004 Estate Inner Close', minX: 14, maxX: 44, minZ: 7270, maxZ: 7339, kind: 'STREET', roadTier: 2 },
      { id: '2004-driveway', name: '2004 Towers Courtyard Apron', minX: 12, maxX: 46, minZ: 7288, maxZ: 7339, kind: 'DRIVEWAY', roadTier: 1 },
    ],
    signs: [
      { x: 63.0, z: 7268, rotY: 0, title: '↪ 2004 ESTATE CLOSE', subtitle: 'GATED RESIDENCE · SECURITY CHECKPOINT', color: '#b91c1c' },
      { x: 39.5, z: 7288, rotY: -Math.PI / 2, title: '↩ LEKKI-EPE FEEDER', subtitle: 'MERGE TO LEKKI TOLL PLAZA', color: '#15803d' },
    ],
    deadEnds: [
      { x: 28, z: 7338.2, axis: 'Z', dirSign: -1, label: '🏙️ 2004 TOWERS ESTATE END' },
    ],
  },
  // Tier 4 Home Close: Harmony Estate Close, Lekki Phase 1 (Island West -X)
  {
    id: 'res-lekki-close',
    name: 'Harmony Estate Close, Lekki Ph.1',
    subtitle: 'Tier 2 Gated Lekki Close · Boom Barrier, Guards & Speed Bumps',
    side: 'RIGHT',
    roadCenterX: 88,
    expressHalfW: 36.8,
    corridorType: 'RESIDENTIAL_CLOSE',
    entryZ: 8112,
    exitZ: 8112,
    minZ: 8100,
    maxZ: 8184,
    outerAbsX: 70,
    speedMultiplier: 1.0,
    bonusNaira: 650,
    bypassesCheckpoint: false,
    isInterlockingStone: true,
    speedBumps: [
      { x: 30, z: 8140, width: 18.5, axis: 'X' },
    ],
    estateGate: {
      x: 30,
      z: 8126,
      axis: 'Z',
      dirSign: 1,
      estateName: 'HARMONY ESTATE · LEKKI PH.1',
      barrierWidth: 15.5,
    },
    rects: [
      { id: 'lekki-feeder', name: 'Admiralty Feeder Connector', minX: 20, maxX: 68, minZ: 8104, maxZ: 8120, kind: 'ENTRY', roadTier: 3 },
      { id: 'lekki-close', name: 'Harmony Estate Close', minX: 20, maxX: 40, minZ: 8104, maxZ: 8180, kind: 'STREET', roadTier: 2 },
      { id: 'lekki-driveway', name: 'Lekki Duplex Gate Apron', minX: 35, maxX: 46.5, minZ: 8148, maxZ: 8172, kind: 'DRIVEWAY', roadTier: 1 },
    ],
    signs: [
      { x: 63.0, z: 8102, rotY: 0, title: '↪ HARMONY ESTATE CLOSE', subtitle: 'GATED LEKKI RESIDENCE · SLOW DOWN', color: '#0369a1' },
      { x: 41.5, z: 8122, rotY: -Math.PI / 2, title: '↩ ADMIRALTY FEEDER', subtitle: 'MERGE TO LEKKI-EPE EXPRESS', color: '#15803d' },
    ],
    deadEnds: [
      { x: 30, z: 8179.2, axis: 'Z', dirSign: -1, label: '🏡 HARMONY CLOSE CUL-DE-SAC' },
    ],
  },
  // Tier 5 Home Close: Expanded Bourdillon Gated Estate, Ikoyi (Island East +X)
  {
    id: 'res-ikoyi-close',
    name: 'Bourdillon Gated Estate, Ikoyi',
    subtitle: 'Ultra-Exclusive Expanded Ikoyi Gated Community · High-Security Guard Patrols',
    side: 'LEFT',
    roadCenterX: 88,
    expressHalfW: 36.8,
    corridorType: 'RESIDENTIAL_CLOSE',
    entryZ: 6915,
    exitZ: 6915,
    minZ: 6760,
    maxZ: 7020,
    outerAbsX: 152,
    speedMultiplier: 1.0,
    bonusNaira: 1200,
    bypassesCheckpoint: false,
    isInterlockingStone: true,
    speedBumps: [
      { x: 171, z: 6897, width: 22.0, axis: 'X' },
      { x: 204, z: 6832, width: 18.0, axis: 'X' },
      { x: 226, z: 6915, width: 18.0, axis: 'Z' },
    ],
    estateGate: {
      x: 171,
      z: 6904,
      axis: 'Z',
      dirSign: -1,
      estateName: 'BOURDILLON ESTATE · IKOYI',
      barrierWidth: 22.0,
    },
    rects: [
      { id: 'ikoyi-feeder', name: 'Bourdillon Security Feeder Rd', minX: 108, maxX: 238, minZ: 6904, maxZ: 6928, kind: 'EXIT', roadTier: 3 },
      { id: 'ikoyi-close', name: 'Bourdillon Grand Estate Avenue', minX: 156, maxX: 186, minZ: 6772, maxZ: 6928, kind: 'STREET', roadTier: 2 },
      { id: 'ikoyi-north-loop', name: 'Banana View Executive Drive', minX: 156, maxX: 238, minZ: 6772, maxZ: 6798, kind: 'STREET', roadTier: 2 },
      { id: 'ikoyi-east-blvd', name: 'Alhaji Bangote Billionaires Row', minX: 218, maxX: 238, minZ: 6772, maxZ: 7010, kind: 'STREET', roadTier: 2 },
      { id: 'ikoyi-south-loop', name: 'Alexander Close Return Loop', minX: 156, maxX: 238, minZ: 6984, maxZ: 7010, kind: 'STREET', roadTier: 2 },
      { id: 'ikoyi-mid-ave', name: 'Queens Drive Inner Avenue', minX: 194, maxX: 212, minZ: 6772, maxZ: 7010, kind: 'STREET', roadTier: 2 },
      { id: 'ikoyi-driveway', name: 'Ikoyi Mansion Gate Apron', minX: 146, maxX: 186, minZ: 6858, maxZ: 6904, kind: 'DRIVEWAY', roadTier: 1 },
      { id: 'ikoyi-vip-drive-1', name: 'Bangote Guest Villa Apron', minX: 206, maxX: 236, minZ: 6822, maxZ: 6848, kind: 'DRIVEWAY', roadTier: 1 },
      { id: 'ikoyi-vip-drive-2', name: 'Old Ikoyi Penthouse Court', minX: 206, maxX: 236, minZ: 6940, maxZ: 6968, kind: 'DRIVEWAY', roadTier: 1 },
    ],
    signs: [
      { x: 113.0, z: 6903, rotY: 0, title: '↩ BOURDILLON GATED ESTATE', subtitle: 'IKOYI VIP COMMUNITY · STRICT SECURITY', color: '#047857' },
      { x: 156.0, z: 6921, rotY: Math.PI / 2, title: '↪ IKOYI EXPRESS FEEDER', subtitle: 'MERGE ONTO VI / IKOYI BOULEVARD', color: '#15803d' },
      { x: 215.0, z: 6775, rotY: 0, title: '🛡️ BILLIONAIRES ROW · IKOYI', subtitle: '24/7 ARMED ESTATE SECURITY PATROL', color: '#0f766e' },
    ],
    deadEnds: [
      { x: 172, z: 6772.8, axis: 'Z', dirSign: 1, label: '🏡 BOURDILLON ESTATE GATEHOUSE' },
    ],
  },
  {
    id: 'dist-alausa',
    name: 'Alausa / Oregun Inner Grid',
    subtitle: 'Wide Secretariat Loop · Bypass Traffic & Rejoin Ahead',
    side: 'LEFT',
    corridorType: 'EXPRESS_BYPASS',
    entryZ: 686,
    exitZ: 892,
    minZ: 670,
    maxZ: 908,
    outerAbsX: 110,
    speedMultiplier: 1.38,
    bonusNaira: 450,
    bypassesCheckpoint: true,
    rects: [
      { id: 'ala-entry', name: 'Alausa Secretariat Way', minX: 11, maxX: 102, minZ: 676, maxZ: 696, kind: 'ENTRY', roadTier: 3 },
      { id: 'ala-ns1', name: 'Kudirat Abiola Backstreet', minX: 40, maxX: 60, minZ: 676, maxZ: 902, kind: 'STREET', roadTier: 2 },
      { id: 'ala-ew2', name: 'Oregun Connector St', minX: 40, maxX: 102, minZ: 778, maxZ: 798, kind: 'INTERSECTION', roadTier: 2 },
      { id: 'ala-ns2', name: 'Lateef Jakande Inner Rd', minX: 82, maxX: 102, minZ: 676, maxZ: 902, kind: 'STREET', roadTier: 2 },
      { id: 'ala-exit', name: 'Agidingbi Exit Avenue', minX: 11, maxX: 102, minZ: 882, maxZ: 902, kind: 'EXIT', roadTier: 3 },
    ],
    signs: [
      { x: 16.5, z: 673, rotY: 0, title: '↩ ALAUSA INNER STREETS', subtitle: 'WIDE LOOP · BYPASS EXPRESSWAY', color: '#15803d' },
      { x: 38.2, z: 700, rotY: -Math.PI / 2, title: '→ KUDIRAT / JAKANDE LOOP', subtitle: 'BOTH LANES OPEN THROUGH TO EXIT', color: '#0284c7' },
      { x: 38.2, z: 775.5, rotY: 0, title: '↩ OREGUN CONNECTOR ST', subtitle: 'CROSS BETWEEN INNER AVENUES', color: '#d97706' },
      { x: 80.2, z: 878.5, rotY: Math.PI / 2, title: '↪ AGIDINGBI EXIT RD', subtitle: 'BACK TO LAGOS EXPRESSWAY', color: '#15803d' },
    ],
    deadEnds: [],
  },
  {
    id: 'dist-ladipo',
    name: 'Ladipo / Mushin Inner Market Grid',
    subtitle: 'Wide Spare-Parts & Market Avenues · Smooth Connected Exit',
    side: 'RIGHT',
    corridorType: 'MARKET_ALLEY',
    entryZ: 1226,
    exitZ: 1532,
    minZ: 1210,
    maxZ: 1548,
    outerAbsX: 116,
    speedMultiplier: 1.36,
    bonusNaira: 550,
    bypassesCheckpoint: true,
    rects: [
      { id: 'lad-entry', name: 'Ladipo Market Boulevard', minX: -108, maxX: -11, minZ: 1216, maxZ: 1236, kind: 'ENTRY', roadTier: 3 },
      { id: 'lad-ns1', name: 'Ladipo Spare Parts Ave', minX: -64, maxX: -46, minZ: 1216, maxZ: 1342, kind: 'STREET', roadTier: 2 },
      { id: 'lad-ew2', name: 'Papa Ajao Cross-Lane', minX: -108, maxX: -46, minZ: 1322, maxZ: 1342, kind: 'INTERSECTION', roadTier: 2 },
      { id: 'lad-ns2', name: 'Mushin Olosa Inner Rd', minX: -108, maxX: -90, minZ: 1216, maxZ: 1542, kind: 'STREET', roadTier: 2 },
      { id: 'lad-ew3', name: 'Idi-Oro Market Link', minX: -108, maxX: -50, minZ: 1430, maxZ: 1450, kind: 'INTERSECTION', roadTier: 2 },
      { id: 'lad-ns3', name: 'Mushin Exit Street', minX: -68, maxX: -50, minZ: 1430, maxZ: 1542, kind: 'STREET', roadTier: 2 },
      { id: 'lad-exit', name: 'Oshodi Ramp Exit', minX: -108, maxX: -11, minZ: 1522, maxZ: 1542, kind: 'EXIT', roadTier: 3 },
    ],
    signs: [
      { x: -16.5, z: 1213, rotY: 0, title: '↪ LADIPO / MUSHIN STREETS', subtitle: 'OPEN MARKET LOOP · NO DEAD ENDS', color: '#d97706' },
      { x: -44.2, z: 1240, rotY: Math.PI / 2, title: '← SPARE PARTS & OLOSA AVE', subtitle: 'THROUGH-ROUTE TO OSHODI EXIT', color: '#0284c7' },
      { x: -88.2, z: 1427.5, rotY: 0, title: '↪ IDI-ORO MARKET LINK', subtitle: 'CONTINUE OR CROSS TO EXIT ST', color: '#d97706' },
      { x: -48.2, z: 1518.5, rotY: -Math.PI / 2, title: '↩ EXPRESSWAY EXIT', subtitle: 'REJOIN BEFORE OSHODI STOP', color: '#15803d' },
    ],
    deadEnds: [],
  },
  {
    id: 'dist-surulere',
    name: 'Surulere / Bode Thomas Inner Streets',
    subtitle: 'Wide Residential & Stadium Grid · Fluid Through-Routes',
    side: 'RIGHT',
    corridorType: 'EXPRESS_BYPASS',
    entryZ: 2465,
    exitZ: 2612,
    minZ: 2448,
    maxZ: 2632,
    outerAbsX: 116,
    speedMultiplier: 1.42,
    bonusNaira: 600,
    bypassesCheckpoint: true,
    rects: [
      { id: 'sur-entry', name: 'Bode Thomas Cut-Off', minX: -108, maxX: -11, minZ: 2454, maxZ: 2476, kind: 'ENTRY', roadTier: 3 },
      { id: 'sur-ns1', name: 'Bode Thomas Inner Ave', minX: -60, maxX: -42, minZ: 2454, maxZ: 2542, kind: 'STREET', roadTier: 2 },
      { id: 'sur-ew2', name: 'Adeniran Ogunsanya Link', minX: -108, maxX: -42, minZ: 2522, maxZ: 2542, kind: 'INTERSECTION', roadTier: 2 },
      { id: 'sur-ns2', name: 'Shitta Stadium Rd', minX: -108, maxX: -90, minZ: 2454, maxZ: 2624, kind: 'STREET', roadTier: 2 },
      { id: 'sur-ew3', name: 'Randle Ave Cross-St', minX: -108, maxX: -46, minZ: 2580, maxZ: 2600, kind: 'INTERSECTION', roadTier: 2 },
      { id: 'sur-ns3', name: 'Ojuelegba Backstreet', minX: -64, maxX: -46, minZ: 2580, maxZ: 2624, kind: 'STREET', roadTier: 2 },
      { id: 'sur-exit', name: 'Western Ave Exit', minX: -108, maxX: -11, minZ: 2602, maxZ: 2624, kind: 'EXIT', roadTier: 3 },
    ],
    signs: [
      { x: -16.5, z: 2450, rotY: 0, title: '↪ SURULERE INNER STREETS', subtitle: 'WIDE STADIUM LOOP · CLEAR EXIT', color: '#15803d' },
      { x: -40.2, z: 2480, rotY: Math.PI / 2, title: '← BODE THOMAS / SHITTA RD', subtitle: 'OPEN INNER GRID TO WESTERN AVE', color: '#0284c7' },
      { x: -88.2, z: 2577.5, rotY: 0, title: '↪ RANDLE AVE CROSS-ST', subtitle: 'BOTH ROUTES LEAD TO EXIT', color: '#d97706' },
      { x: -44.2, z: 2598.5, rotY: -Math.PI / 2, title: '↩ WESTERN AVE EXIT', subtitle: 'REJOIN BEFORE MARYLAND MALL', color: '#15803d' },
    ],
    deadEnds: [],
  },
  // Victoria Island West Inner Financial & Crescent Network (Adeola Odeku / Akin Adesola)
  {
    id: 'dist-vi-adeola',
    name: 'Adeola Odeku / Akin Adesola Crescent (VI)',
    subtitle: 'Victoria Island West Inner District · Signalized Turn-In & Rejoin',
    side: 'RIGHT',
    roadCenterX: 88,
    expressHalfW: 22.0,
    corridorType: 'COMMERCIAL_LINK',
    entryZ: 6565,
    exitZ: 6895,
    minZ: 6550,
    maxZ: 6910,
    outerAbsX: 98,
    speedMultiplier: 1.38,
    bonusNaira: 750,
    bypassesCheckpoint: false,
    rects: [
      { id: 'vi-ad-entry', name: 'Adeola Odeku Turn-Off', minX: 16, maxX: 68, minZ: 6558, maxZ: 6572, kind: 'ENTRY', roadTier: 3 },
      { id: 'vi-ad-dead1', name: 'Financial Gate (Dead End)', minX: -12, maxX: 18, minZ: 6558, maxZ: 6572, kind: 'DEAD_END', roadTier: 2 },
      { id: 'vi-ad-dead1-pad', name: 'Gate Turnaround', minX: -12, maxX: 4, minZ: 6555, maxZ: 6575, kind: 'DEAD_END', roadTier: 2 },
      { id: 'vi-ad-ns1', name: 'Akin Adesola Inner Cres', minX: 16, maxX: 30, minZ: 6558, maxZ: 6734, kind: 'STREET', roadTier: 2 },
      { id: 'vi-ad-ew2', name: 'Sanusi Fafunwa Link', minX: -10, maxX: 30, minZ: 6720, maxZ: 6734, kind: 'INTERSECTION', roadTier: 2 },
      { id: 'vi-ad-dead2', name: 'Diplomatic Close (Dead End)', minX: -10, maxX: 4, minZ: 6680, maxZ: 6722, kind: 'DEAD_END', roadTier: 2 },
      { id: 'vi-ad-ns2', name: 'Kofo Abayomi Backstreet', minX: 16, maxX: 30, minZ: 6720, maxZ: 6902, kind: 'STREET', roadTier: 2 },
      { id: 'vi-ad-exit', name: 'Kuramo Waters Exit Ave', minX: 16, maxX: 68, minZ: 6888, maxZ: 6902, kind: 'EXIT', roadTier: 3 },
    ],
    signs: [
      { x: 63.0, z: 6552, rotY: 0, title: '↪ ADEOLA ODEKU CRESCENT', subtitle: 'VI INNER BOULEVARD · COMMERCIAL LINK', color: '#0369a1' },
      { x: 32.0, z: 6576, rotY: Math.PI / 2, title: '← AKIN ADESOLA CRES', subtitle: 'SECURITY GATE STRAIGHT AHEAD', color: '#0284c7' },
      { x: 32.0, z: 6716, rotY: 0, title: '↪ SANUSI FAFUNWA ST', subtitle: 'CONTINUE TO KURAMO EXIT', color: '#d97706' },
      { x: 32.0, z: 6883, rotY: -Math.PI / 2, title: '↩ KURAMO EXIT AVE', subtitle: 'REJOIN VI EXPRESSWAY', color: '#15803d' },
    ],
    deadEnds: [
      { x: -11.2, z: 6565, axis: 'X', dirSign: 1, label: '⛔ BANK TOWER SECURITY GATE' },
      { x: -3, z: 6681, axis: 'Z', dirSign: 1, label: '⛔ DIPLOMATIC CUL-DE-SAC' },
    ],
  },
  // Victoria Island East Kuramo / Oniru Inner Loop
  {
    id: 'dist-vi-kuramo',
    name: 'Adetokunbo Ademola / Kuramo Inner Way (VI)',
    subtitle: 'Victoria Island East Waterfront Backstreet · Behind Landmark Centre',
    side: 'LEFT',
    roadCenterX: 88,
    expressHalfW: 22.0,
    corridorType: 'EXPRESS_BYPASS',
    entryZ: 6935,
    exitZ: 7085,
    minZ: 6922,
    maxZ: 7098,
    outerAbsX: 108,
    speedMultiplier: 1.38,
    bonusNaira: 750,
    bypassesCheckpoint: false,
    rects: [
      { id: 'vi-ku-entry', name: 'Adetokunbo Ademola Turn', minX: 108, maxX: 165, minZ: 6928, maxZ: 6942, kind: 'ENTRY', roadTier: 3 },
      { id: 'vi-ku-dead1', name: 'Kuramo Jetty Gate (Dead End)', minX: 163, maxX: 196, minZ: 6928, maxZ: 6942, kind: 'DEAD_END', roadTier: 2 },
      { id: 'vi-ku-dead1-pad', name: 'Jetty Turnaround', minX: 180, maxX: 196, minZ: 6925, maxZ: 6945, kind: 'DEAD_END', roadTier: 2 },
      { id: 'vi-ku-ns1', name: 'Kuramo Waters Inner Way', minX: 151, maxX: 165, minZ: 6928, maxZ: 7092, kind: 'STREET', roadTier: 2 },
      { id: 'vi-ku-dead2', name: 'Landmark Coastal Close', minX: 163, maxX: 194, minZ: 7000, maxZ: 7014, kind: 'DEAD_END', roadTier: 2 },
      { id: 'vi-ku-exit', name: 'Oniru Royal Exit Link', minX: 108, maxX: 165, minZ: 7078, maxZ: 7092, kind: 'EXIT', roadTier: 3 },
    ],
    signs: [
      { x: 113.0, z: 6922, rotY: 0, title: '↩ ADETOKUNBO ADEMOLA WAY', subtitle: 'VI EAST INNER LOOP · KURAMO', color: '#047857' },
      { x: 149.0, z: 6946, rotY: -Math.PI / 2, title: '→ KURAMO WATERS WAY', subtitle: 'JETTY GATE CLOSED AHEAD', color: '#0284c7' },
      { x: 149.0, z: 7074, rotY: Math.PI / 2, title: '↪ ONIRU ROYAL EXIT', subtitle: 'REJOIN VI / ONIRU EXPRESSWAY', color: '#15803d' },
    ],
    deadEnds: [
      { x: 195.2, z: 6935, axis: 'X', dirSign: -1, label: '⛔ KURAMO COASTAL GATE' },
      { x: 193.2, z: 7007, axis: 'X', dirSign: -1, label: '⛔ WATERFRONT PROMENADE DEAD END' },
    ],
  },
];

/**
 * Checks whether a Mainland expressway roadside prop at (wz, side) sits inside a Small Street cutout mouth
 * or inside a Small Street district footprint so expressway buildings/curbs never block side-street turns!
 */
export function getDistrictPropsOcclusion(
  wz: number,
  side: 'R' | 'L'
): { hideMouth: boolean; hideBackBuildings: boolean } {
  const targetSide = side === 'R' ? 'RIGHT' : 'LEFT';
  let hideMouth = false;
  let hideBackBuildings = false;

  for (const d of SMALL_STREET_DISTRICTS) {
    if ((d.roadCenterX ?? 0) !== 0) continue;
    if (d.side !== targetSide) continue;
    if (Math.abs(wz - d.entryZ) <= 15 || Math.abs(wz - d.exitZ) <= 15) {
      hideMouth = true;
    }
    if (wz >= d.minZ - 16 && wz <= d.maxZ + 16) {
      hideBackBuildings = true;
    }
  }

  // Also keep Oshodi Central Market entrance/exit mouths open
  if (side === 'R' && (Math.abs(wz - 1725) <= 14 || Math.abs(wz - 2135) <= 14)) {
    hideMouth = true;
  }

  return { hideMouth, hideBackBuildings };
}

export function findSmallStreetDistrictAt(x: number, z: number): SmallStreetDistrict | null {
  for (const d of SMALL_STREET_DISTRICTS) {
    if (z < d.minZ - 10 || z > d.maxZ + 10) continue;
    const centerX = d.roadCenterX ?? 0;
    const isMainland = centerX === 0;
    const edgeOffset = isMainland ? 23.6 : (d.expressHalfW ?? 14.2) - 0.4;
    if (d.side === 'RIGHT' && x < centerX - edgeOffset && x >= centerX - d.outerAbsX - 24) {
      return d;
    }
    if (d.side === 'LEFT' && x > centerX + edgeOffset && x <= centerX + d.outerAbsX + 24) {
      return d;
    }
  }
  return null;
}

export function isPointInsideRect(x: number, z: number, r: StreetRect, margin: number = 0): boolean {
  return (
    x >= r.minX + margin &&
    x <= r.maxX - margin &&
    z >= r.minZ + margin &&
    z <= r.maxZ - margin
  );
}

export interface RoadTierStatus {
  tier: RoadTier;
  tierLabel: string;
  streetName: string;
  districtId: string | null;
  districtName: string | null;
  canDealCorner: boolean;
  isGatedEstate: boolean;
}

/**
 * Classifies any world (x, z) coordinate into the 4-Tier Lagos Street Hierarchy:
 * - Tier 1: Compound Driveway & Gate
 * - Tier 2: Residential Streets & Gated Closes (Valid side-street corner dealing zone)
 * - Tier 3: District Feeder Roads, Service Lanes & Junctions (Corner dealing blocked)
 * - Tier 4: Main Expressways & Bridges (Corner dealing blocked)
 */
export function getRoadTierAt(x: number, z: number, activeHomeTierIndex?: number): RoadTierStatus {
  for (const h of PLAYER_HOUSE_LOCATIONS) {
    if (typeof activeHomeTierIndex === 'number' && h.tierIndex !== activeHomeTierIndex && h.houseId !== 'APARTMENTS_2004') {
      continue;
    }
    const is2004 = h.houseId === 'APARTMENTS_2004';
    const halfZ = is2004 ? 20 : 12;
    if (Math.abs(z - h.z) <= halfZ) {
      const minCompoundX = Math.min(h.rearFenceX, h.apronX - h.streetFaceSign * 2.5);
      const maxCompoundX = Math.max(h.rearFenceX, h.apronX - h.streetFaceSign * 2.5);
      if (x >= minCompoundX && x <= maxCompoundX) {
        return {
          tier: 1,
          tierLabel: 'Tier 1 · Compound Gate & Driveway',
          streetName: `${h.name} Compound`,
          districtId: h.closeDistrictId,
          districtName: h.streetName,
          canDealCorner: false,
          isGatedEstate: h.isGatedEstate,
        };
      }
    }
  }

  const d = findSmallStreetDistrictAt(x, z);
  if (d) {
    const matched =
      d.rects.find((r) => r.kind !== 'DRIVEWAY' && isPointInsideRect(x, z, r, 0)) ||
      d.rects.find((r) => isPointInsideRect(x, z, r, 0));
    const rectTier: RoadTier =
      matched?.roadTier ??
      (matched?.kind === 'DRIVEWAY'
        ? 1
        : matched?.kind === 'ENTRY' || matched?.kind === 'EXIT'
          ? 3
          : 2);
    if (rectTier === 1) {
      return {
        tier: 1,
        tierLabel: 'Tier 1 · Compound Driveway',
        streetName: matched?.name || d.name,
        districtId: d.id,
        districtName: d.name,
        canDealCorner: false,
        isGatedEstate: Boolean(d.estateGate),
      };
    }
    if (rectTier === 3) {
      return {
        tier: 3,
        tierLabel: 'Tier 3 · District Feeder Road',
        streetName: matched?.name || d.name,
        districtId: d.id,
        districtName: d.name,
        canDealCorner: false,
        isGatedEstate: Boolean(d.estateGate),
      };
    }
    return {
      tier: 2,
      tierLabel: d.corridorType === 'RESIDENTIAL_CLOSE' ? 'Tier 2 · Residential Close' : 'Tier 2 · Side Street',
      streetName: matched?.name || d.name,
      districtId: d.id,
      districtName: d.name,
      canDealCorner: true,
      isGatedEstate: Boolean(d.estateGate),
    };
  }

  const isMainlandCorridor = z < 5420 && Math.abs(x) <= 45;
  if (isMainlandCorridor) {
    if (Math.abs(x) > 24.4) {
      return {
        tier: 3,
        tierLabel: 'Tier 3 · Mainland Feeder & Service Lane',
        streetName: x < 0 ? 'West Service Lane' : 'East Service Lane',
        districtId: null,
        districtName: null,
        canDealCorner: false,
        isGatedEstate: false,
      };
    }
    return {
      tier: 4,
      tierLabel: 'Tier 4 · Main Expressway',
      streetName: z < 1600 ? 'Ikeja–Agege Motor Expressway' : 'Ikorodu / Western Ave Expressway',
      districtId: null,
      districtName: null,
      canDealCorner: false,
      isGatedEstate: false,
    };
  }

  if (z >= 2000 && z <= 5500 && x > 42) {
    return {
      tier: 4,
      tierLabel: 'Tier 4 · Third Mainland Bridge',
      streetName: 'Third Mainland Bridge',
      districtId: null,
      districtName: null,
      canDealCorner: false,
      isGatedEstate: false,
    };
  }

  return {
    tier: 4,
    tierLabel: 'Tier 4 · Island Expressway',
    streetName: z < 7350 ? 'Victoria Island – Ikoyi Blvd' : 'Lekki–Epe Expressway',
    districtId: null,
    districtName: null,
    canDealCorner: false,
    isGatedEstate: false,
  };
}

/**
 * Returns the active street segment name, Tier 2 corner legality & exit guidance inside a SmallStreetDistrict
 */
export function getSmallStreetStatus(
  x: number,
  z: number
): {
  district: SmallStreetDistrict;
  streetName: string;
  roadTier: RoadTier;
  canDealCorner: boolean;
  isDeadEnd: boolean;
  distToExitM: number;
} | null {
  const d = findSmallStreetDistrictAt(x, z);
  if (!d) return null;
  let matched =
    d.rects.find((r) => r.kind !== 'DRIVEWAY' && isPointInsideRect(x, z, r, 0)) ||
    d.rects.find((r) => isPointInsideRect(x, z, r, 0));
  if (!matched) {
    let bestDist = Infinity;
    for (const r of d.rects) {
      const cx = Math.max(r.minX, Math.min(r.maxX, x));
      const cz = Math.max(r.minZ, Math.min(r.maxZ, z));
      const dist = Math.hypot(x - cx, z - cz);
      if (dist < bestDist) {
        bestDist = dist;
        matched = r;
      }
    }
  }
  const roadTier: RoadTier =
    matched?.roadTier ??
    (matched?.kind === 'DRIVEWAY'
      ? 1
      : matched?.kind === 'ENTRY' || matched?.kind === 'EXIT'
        ? 3
        : 2);
  const centerX = d.roadCenterX ?? 0;
  const halfW = centerX === 0 ? 24.0 : (d.expressHalfW ?? 14);
  const exitPointX = d.side === 'RIGHT' ? centerX - halfW : centerX + halfW;
  const distToExitM = Math.round(Math.hypot(x - exitPointX, d.exitZ - z));
  return {
    district: d,
    streetName: matched ? matched.name : d.name,
    roadTier,
    canDealCorner: roadTier === 2 || roadTier === 1,
    isDeadEnd: matched?.kind === 'DEAD_END',
    distToExitM,
  };
}

/**
 * Resolves 2D polygon-union containment & smooth wall sliding inside a SmallStreetDistrict.
 * Allows full 360-degree turning and reversing without ever snapping headingYaw!
 */
export function resolveDistrict2DContainment(
  district: SmallStreetDistrict,
  prevX: number,
  prevZ: number,
  nextX: number,
  nextZ: number,
  margin: number = 1.25
): { x: number; z: number; collided: boolean; hitAxis: 'NONE' | 'X' | 'Z' | 'CORNER'; msg: string | null } {
  if (!Number.isFinite(nextX) || !Number.isFinite(nextZ)) {
    const safeX = Number.isFinite(prevX) ? prevX : 0;
    const safeZ = Number.isFinite(prevZ) ? prevZ : district.entryZ;
    return { x: safeX, z: safeZ, collided: false, hitAxis: 'NONE', msg: null };
  }
  const centerX = district.roadCenterX ?? 0;
  const isMainland = centerX === 0;
  const halfW = isMainland ? 25.4 : Math.max(district.expressHalfW ?? 36.8, 36.8);
  // Union includes the main expressway + full service lane corridor so service-lane driving, toll approaches, and Bourdillon edges merge seamlessly,
  // while leaving the residential plot & rear perimeter wall between expressOverlap and the Tier 2 close completely solid!
  const expressOverlap: StreetRect = {
    id: 'express-overlap',
    name: 'Expressway & Service Lane',
    minX: isMainland ? -25.4 : centerX - halfW,
    maxX: isMainland ? 25.4 : centerX + halfW,
    minZ: district.minZ - 30,
    maxZ: district.maxZ + 30,
    kind: 'STREET',
  };
  const rects = [expressOverlap, ...district.rects];
  const isValid = (px: number, pz: number) => rects.some((r) => isPointInsideRect(px, pz, r, margin));

  if (isValid(nextX, nextZ)) {
    return { x: nextX, z: nextZ, collided: false, hitAxis: 'NONE', msg: null };
  }

  // Try sliding along X (wall is along Z edge)
  const canSlideX = isValid(nextX, prevZ);
  // Try sliding along Z (wall is along X edge)
  const canSlideZ = isValid(prevX, nextZ);

  if (canSlideX && !canSlideZ) {
    let clampedZ = prevZ;
    let bestDist = Infinity;
    for (const r of rects) {
      if (nextX >= r.minX + margin && nextX <= r.maxX - margin) {
        const cz = Math.max(r.minZ + margin, Math.min(r.maxZ - margin, nextZ));
        const d = Math.abs(nextZ - cz);
        if (d < bestDist) {
          bestDist = d;
          clampedZ = cz;
        }
      }
    }
    const isDeadEndHit = district.rects.some(
      (r) => r.kind === 'DEAD_END' && isPointInsideRect(nextX, clampedZ, r, 0)
    );
    return {
      x: nextX,
      z: clampedZ,
      collided: true,
      hitAxis: 'Z',
      msg: isDeadEndHit ? '⛔ Dead end gate! Turn around or reverse out!' : '💥 Street building curb! Follow the lane turn!',
    };
  }

  if (canSlideZ && !canSlideX) {
    let clampedX = prevX;
    let bestDist = Infinity;
    for (const r of rects) {
      if (nextZ >= r.minZ + margin && nextZ <= r.maxZ - margin) {
        const cx = Math.max(r.minX + margin, Math.min(r.maxX - margin, nextX));
        const d = Math.abs(nextX - cx);
        if (d < bestDist) {
          bestDist = d;
          clampedX = cx;
        }
      }
    }
    const isDeadEndHit = district.rects.some(
      (r) => r.kind === 'DEAD_END' && isPointInsideRect(clampedX, nextZ, r, 0)
    );
    return {
      x: clampedX,
      z: nextZ,
      collided: true,
      hitAxis: 'X',
      msg: isDeadEndHit ? '⛔ Dead end gate! Turn around or reverse out!' : '💥 Side street compound wall!',
    };
  }

  // Corner fallback: clamp to closest containing rectangle
  let bestX = prevX;
  let bestZ = prevZ;
  let minD = Infinity;
  for (const r of rects) {
    const cx = Math.max(r.minX + margin, Math.min(r.maxX - margin, nextX));
    const cz = Math.max(r.minZ + margin, Math.min(r.maxZ - margin, nextZ));
    const d = Math.hypot(nextX - cx, nextZ - cz);
    if (d < minD) {
      minD = d;
      bestX = cx;
      bestZ = cz;
    }
  }
  return {
    x: bestX,
    z: bestZ,
    collided: true,
    hitAxis: 'CORNER',
    msg: '💥 Corner curb! Slow down or reverse to make the turn!',
  };
}

