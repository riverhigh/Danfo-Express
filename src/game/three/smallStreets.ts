export interface StreetRect {
  id: string;
  name: string;
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  kind: 'ENTRY' | 'STREET' | 'INTERSECTION' | 'DEAD_END' | 'EXIT';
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
  corridorType: 'MARKET_ALLEY' | 'COMMERCIAL_LINK' | 'EXPRESS_BYPASS';
  entryZ: number;
  exitZ: number;
  minZ: number;
  maxZ: number;
  outerAbsX: number;
  speedMultiplier: number;
  bonusNaira: number;
  bypassesCheckpoint: boolean;
  rects: StreetRect[];
  signs: StreetSignSpec[];
  deadEnds: DeadEndSpec[];
}

export const SMALL_STREET_SHOP_SPOTS: SmallStreetShopSpot[] = [
  // Allen / Computer Village Backstreets
  {
    id: 'spot-allen-suya',
    districtId: 'dist-allen',
    name: 'Mallam Musa Charcoal Suya',
    vendorName: 'Mallam Musa (Suya Spot)',
    kind: 'SUYA',
    subtitle: 'HOT BEEF SUYA · YAJI · COLD MALT',
    x: -41.4,
    z: 382,
    rotY: -Math.PI / 2,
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
    name: 'Allen / Computer Village Backstreets',
    subtitle: 'Winding Inner Lagos Lanes · Navigate Turns to Rejoin Expressway',
    side: 'RIGHT',
    corridorType: 'COMMERCIAL_LINK',
    entryZ: 342,
    exitZ: 552,
    minZ: 328,
    maxZ: 566,
    outerAbsX: 98,
    speedMultiplier: 1.32,
    bonusNaira: 450,
    bypassesCheckpoint: true,
    rects: [
      { id: 'allen-entry', name: 'Allen Link Cut-Off', minX: -56, maxX: -11, minZ: 335, maxZ: 349, kind: 'ENTRY' },
      { id: 'allen-dead1', name: 'Aromire Gate (Dead End)', minX: -92, maxX: -54, minZ: 335, maxZ: 349, kind: 'DEAD_END' },
      { id: 'allen-dead1-pad', name: 'Aromire Turnaround', minX: -94, maxX: -78, minZ: 332, maxZ: 352, kind: 'DEAD_END' },
      { id: 'allen-ns1', name: 'Simbiat Abiola Inner Rd', minX: -56, maxX: -42, minZ: 335, maxZ: 446, kind: 'STREET' },
      { id: 'allen-ew2', name: 'Opebi Market Alley', minX: -94, maxX: -42, minZ: 432, maxZ: 446, kind: 'INTERSECTION' },
      { id: 'allen-dead2', name: 'Awolowo Cul-de-Sac', minX: -94, maxX: -80, minZ: 388, maxZ: 434, kind: 'DEAD_END' },
      { id: 'allen-ns2', name: 'Ikeja Inner Crescent', minX: -94, maxX: -80, minZ: 432, maxZ: 559, kind: 'STREET' },
      { id: 'allen-exit', name: 'Olowu Exit Road', minX: -94, maxX: -11, minZ: 545, maxZ: 559, kind: 'EXIT' },
    ],
    signs: [
      { x: -16.5, z: 332, rotY: 0, title: '↪ ALLEN BACKSTREETS', subtitle: 'CUT OFF EXPRESSWAY · INNER WAY', color: '#15803d' },
      { x: -40.6, z: 352, rotY: Math.PI / 2, title: '← SIMBIAT RD (EXIT PATH)', subtitle: 'DEAD END STRAIGHT AHEAD', color: '#0284c7' },
      { x: -40.8, z: 430.8, rotY: 0, title: '↪ TURN INTO OPEBI ALLEY', subtitle: 'FOLLOW LANE TO OLOWU EXIT', color: '#d97706' },
      { x: -78.4, z: 541.5, rotY: -Math.PI / 2, title: '↩ OLOWU EXIT ROAD', subtitle: 'REJOIN LAGOS EXPRESSWAY', color: '#15803d' },
    ],
    deadEnds: [
      { x: -93.2, z: 342, axis: 'X', dirSign: 1, label: '⛔ NO THROUGH ROAD — TURN BACK' },
      { x: -87, z: 389, axis: 'Z', dirSign: 1, label: '⛔ CLOSED COMPOUND GATE' },
    ],
  },
  {
    id: 'dist-alausa',
    name: 'Alausa / Oregun Inner Grid',
    subtitle: 'Secretariat Backroads · Bypass Checkpoint & Rejoin Ahead',
    side: 'LEFT',
    corridorType: 'EXPRESS_BYPASS',
    entryZ: 686,
    exitZ: 892,
    minZ: 672,
    maxZ: 906,
    outerAbsX: 98,
    speedMultiplier: 1.36,
    bonusNaira: 450,
    bypassesCheckpoint: true,
    rects: [
      { id: 'ala-entry', name: 'Alausa Cut-Off Lane', minX: 11, maxX: 60, minZ: 679, maxZ: 693, kind: 'ENTRY' },
      { id: 'ala-dead1', name: 'Secretariat Gate (Dead End)', minX: 58, maxX: 94, minZ: 679, maxZ: 693, kind: 'DEAD_END' },
      { id: 'ala-dead1-pad', name: 'Gate Turnaround', minX: 80, maxX: 96, minZ: 676, maxZ: 696, kind: 'DEAD_END' },
      { id: 'ala-ns1', name: 'Kudirat Abiola Backstreet', minX: 46, maxX: 60, minZ: 679, maxZ: 794, kind: 'STREET' },
      { id: 'ala-dead2', name: 'Oregun Compound Close', minX: 46, maxX: 60, minZ: 792, maxZ: 842, kind: 'DEAD_END' },
      { id: 'ala-ew2', name: 'Oregun Connector St', minX: 46, maxX: 96, minZ: 780, maxZ: 794, kind: 'INTERSECTION' },
      { id: 'ala-ns2', name: 'Lateef Jakande Inner Rd', minX: 82, maxX: 96, minZ: 780, maxZ: 899, kind: 'STREET' },
      { id: 'ala-exit', name: 'Agidingbi Exit Avenue', minX: 11, maxX: 96, minZ: 885, maxZ: 899, kind: 'EXIT' },
    ],
    signs: [
      { x: 16.5, z: 676, rotY: 0, title: '↩ ALAUSA INNER STREETS', subtitle: 'CUT OFF EXPRESSWAY · BYPASS ROUTE', color: '#15803d' },
      { x: 44.6, z: 697, rotY: -Math.PI / 2, title: '→ KUDIRAT BACKSTREET', subtitle: 'GATE CLOSED STRAIGHT AHEAD', color: '#0284c7' },
      { x: 44.8, z: 778.8, rotY: 0, title: '↩ TURN LEFT: OREGUN ST', subtitle: 'COMPOUND DEAD END AHEAD', color: '#d97706' },
      { x: 80.4, z: 881.5, rotY: Math.PI / 2, title: '↪ AGIDINGBI EXIT RD', subtitle: 'BACK TO LAGOS EXPRESSWAY', color: '#15803d' },
    ],
    deadEnds: [
      { x: 95.2, z: 686, axis: 'X', dirSign: -1, label: '⛔ SECRETARIAT GATE LOCKED' },
      { x: 53, z: 841, axis: 'Z', dirSign: -1, label: '⛔ CUL-DE-SAC — TURN BACK' },
    ],
  },
  {
    id: 'dist-ladipo',
    name: 'Ladipo / Mushin Inner Market Maze',
    subtitle: 'Dense Spare-Parts & Market Lanes · Dodge Tunnel Patrol',
    side: 'RIGHT',
    corridorType: 'MARKET_ALLEY',
    entryZ: 1226,
    exitZ: 1532,
    minZ: 1212,
    maxZ: 1546,
    outerAbsX: 106,
    speedMultiplier: 1.34,
    bonusNaira: 550,
    bypassesCheckpoint: true,
    rects: [
      { id: 'lad-entry', name: 'Ladipo Cut-Off', minX: -60, maxX: -11, minZ: 1219, maxZ: 1233, kind: 'ENTRY' },
      { id: 'lad-dead1', name: 'Market Stall Gate (Dead End)', minX: -98, maxX: -58, minZ: 1219, maxZ: 1233, kind: 'DEAD_END' },
      { id: 'lad-dead1-pad', name: 'Stall Turnaround', minX: -100, maxX: -84, minZ: 1216, maxZ: 1236, kind: 'DEAD_END' },
      { id: 'lad-ns1', name: 'Ladipo Spare Parts Alley', minX: -60, maxX: -46, minZ: 1219, maxZ: 1338, kind: 'STREET' },
      { id: 'lad-ew2', name: 'Papa Ajao Cross-Lane', minX: -104, maxX: -46, minZ: 1324, maxZ: 1338, kind: 'INTERSECTION' },
      { id: 'lad-ns2', name: 'Mushin Olosa Inner Rd', minX: -104, maxX: -90, minZ: 1324, maxZ: 1448, kind: 'STREET' },
      { id: 'lad-dead2', name: 'Agege Market Cul-de-Sac', minX: -104, maxX: -90, minZ: 1446, maxZ: 1498, kind: 'DEAD_END' },
      { id: 'lad-ew3', name: 'Idi-Oro Market Link', minX: -104, maxX: -50, minZ: 1434, maxZ: 1448, kind: 'INTERSECTION' },
      { id: 'lad-ns3', name: 'Mushin Exit Street', minX: -64, maxX: -50, minZ: 1434, maxZ: 1539, kind: 'STREET' },
      { id: 'lad-exit', name: 'Oshodi Ramp Exit', minX: -64, maxX: -11, minZ: 1525, maxZ: 1539, kind: 'EXIT' },
    ],
    signs: [
      { x: -16.5, z: 1216, rotY: 0, title: '↪ LADIPO / MUSHIN STREETS', subtitle: 'CUT OFF EXPRESSWAY · INNER MARKET', color: '#d97706' },
      { x: -44.6, z: 1238, rotY: Math.PI / 2, title: '← SPARE PARTS ALLEY', subtitle: 'DEAD END STRAIGHT AHEAD', color: '#0284c7' },
      { x: -88.8, z: 1432.8, rotY: 0, title: '↩ TURN INTO IDI-ORO LINK', subtitle: 'NO EXIT STRAIGHT AHEAD', color: '#d97706' },
      { x: -48.4, z: 1521.5, rotY: -Math.PI / 2, title: '↩ EXPRESSWAY EXIT', subtitle: 'REJOIN BEFORE ALLEN STOP', color: '#15803d' },
    ],
    deadEnds: [
      { x: -99.2, z: 1226, axis: 'X', dirSign: 1, label: '⛔ MARKET GATE CLOSED' },
      { x: -97, z: 1497, axis: 'Z', dirSign: -1, label: '⛔ DEAD END ALLEY' },
    ],
  },
  {
    id: 'dist-surulere',
    name: 'Surulere / Bode Thomas Inner Streets',
    subtitle: 'Mainland Residential & Stadium Backstreets · Find Your Way Out',
    side: 'RIGHT',
    corridorType: 'EXPRESS_BYPASS',
    entryZ: 2465,
    exitZ: 2612,
    minZ: 2450,
    maxZ: 2630,
    outerAbsX: 106,
    speedMultiplier: 1.4,
    bonusNaira: 600,
    bypassesCheckpoint: true,
    rects: [
      { id: 'sur-entry', name: 'Bode Thomas Cut-Off', minX: -60, maxX: -11, minZ: 2458, maxZ: 2472, kind: 'ENTRY' },
      { id: 'sur-dead1', name: 'Estate Gate (Dead End)', minX: -94, maxX: -58, minZ: 2458, maxZ: 2472, kind: 'DEAD_END' },
      { id: 'sur-dead1-pad', name: 'Estate Turnaround', minX: -96, maxX: -80, minZ: 2455, maxZ: 2475, kind: 'DEAD_END' },
      { id: 'sur-ns1', name: 'Bode Thomas Inner Ave', minX: -60, maxX: -46, minZ: 2458, maxZ: 2540, kind: 'STREET' },
      { id: 'sur-ew2', name: 'Adeniran Ogunsanya Link', minX: -104, maxX: -46, minZ: 2526, maxZ: 2540, kind: 'INTERSECTION' },
      { id: 'sur-ns2', name: 'Shitta Stadium Rd', minX: -104, maxX: -90, minZ: 2526, maxZ: 2595, kind: 'STREET' },
      { id: 'sur-dead2', name: 'Stadium Gate (Dead End)', minX: -104, maxX: -90, minZ: 2595, maxZ: 2624, kind: 'DEAD_END' },
      { id: 'sur-ew3', name: 'Randle Ave Cross-St', minX: -104, maxX: -48, minZ: 2582, maxZ: 2596, kind: 'INTERSECTION' },
      { id: 'sur-ns3', name: 'Ojuelegba Backstreet', minX: -62, maxX: -48, minZ: 2582, maxZ: 2620, kind: 'STREET' },
      { id: 'sur-exit', name: 'Western Ave Exit', minX: -62, maxX: -11, minZ: 2605, maxZ: 2619, kind: 'EXIT' },
    ],
    signs: [
      { x: -16.5, z: 2452, rotY: 0, title: '↪ SURULERE INNER STREETS', subtitle: 'CUT OFF EXPRESSWAY · STADIUM ROUTE', color: '#15803d' },
      { x: -44.6, z: 2477, rotY: Math.PI / 2, title: '← BODE THOMAS INNER AVE', subtitle: 'ESTATE GATE LOCKED AHEAD', color: '#0284c7' },
      { x: -88.8, z: 2580.8, rotY: 0, title: '↪ TURN INTO RANDLE AVE', subtitle: 'TO OJUELEGBA EXIT', color: '#d97706' },
      { x: -46.4, z: 2601.5, rotY: -Math.PI / 2, title: '↩ WESTERN AVE EXIT', subtitle: 'REJOIN BEFORE MARYLAND MALL', color: '#15803d' },
    ],
    deadEnds: [
      { x: -95.2, z: 2465, axis: 'X', dirSign: 1, label: '⛔ ESTATE SECURITY GATE' },
      { x: -97, z: 2623, axis: 'Z', dirSign: -1, label: '⛔ STADIUM BARRICADE' },
    ],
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
      { id: 'vi-ad-entry', name: 'Adeola Odeku Turn-Off', minX: 16, maxX: 68, minZ: 6558, maxZ: 6572, kind: 'ENTRY' },
      { id: 'vi-ad-dead1', name: 'Financial Gate (Dead End)', minX: -12, maxX: 18, minZ: 6558, maxZ: 6572, kind: 'DEAD_END' },
      { id: 'vi-ad-dead1-pad', name: 'Gate Turnaround', minX: -12, maxX: 4, minZ: 6555, maxZ: 6575, kind: 'DEAD_END' },
      { id: 'vi-ad-ns1', name: 'Akin Adesola Inner Cres', minX: 16, maxX: 30, minZ: 6558, maxZ: 6734, kind: 'STREET' },
      { id: 'vi-ad-ew2', name: 'Sanusi Fafunwa Link', minX: -10, maxX: 30, minZ: 6720, maxZ: 6734, kind: 'INTERSECTION' },
      { id: 'vi-ad-dead2', name: 'Diplomatic Close (Dead End)', minX: -10, maxX: 4, minZ: 6680, maxZ: 6722, kind: 'DEAD_END' },
      { id: 'vi-ad-ns2', name: 'Kofo Abayomi Backstreet', minX: 16, maxX: 30, minZ: 6720, maxZ: 6902, kind: 'STREET' },
      { id: 'vi-ad-exit', name: 'Kuramo Waters Exit Ave', minX: 16, maxX: 68, minZ: 6888, maxZ: 6902, kind: 'EXIT' },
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
      { id: 'vi-ku-entry', name: 'Adetokunbo Ademola Turn', minX: 108, maxX: 165, minZ: 6928, maxZ: 6942, kind: 'ENTRY' },
      { id: 'vi-ku-dead1', name: 'Kuramo Jetty Gate (Dead End)', minX: 163, maxX: 196, minZ: 6928, maxZ: 6942, kind: 'DEAD_END' },
      { id: 'vi-ku-dead1-pad', name: 'Jetty Turnaround', minX: 180, maxX: 196, minZ: 6925, maxZ: 6945, kind: 'DEAD_END' },
      { id: 'vi-ku-ns1', name: 'Kuramo Waters Inner Way', minX: 151, maxX: 165, minZ: 6928, maxZ: 7092, kind: 'STREET' },
      { id: 'vi-ku-dead2', name: 'Landmark Coastal Close', minX: 163, maxX: 194, minZ: 7000, maxZ: 7014, kind: 'DEAD_END' },
      { id: 'vi-ku-exit', name: 'Oniru Royal Exit Link', minX: 108, maxX: 165, minZ: 7078, maxZ: 7092, kind: 'EXIT' },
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
    if (Math.abs(wz - d.entryZ) <= 13 || Math.abs(wz - d.exitZ) <= 13) {
      hideMouth = true;
    }
    if (wz >= d.minZ - 14 && wz <= d.maxZ + 14) {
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
    const edgeOffset = (d.expressHalfW ?? 14.2) - 0.4;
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

/**
 * Returns the active street segment name & exit guidance inside a SmallStreetDistrict
 */
export function getSmallStreetStatus(
  x: number,
  z: number
): {
  district: SmallStreetDistrict;
  streetName: string;
  isDeadEnd: boolean;
  distToExitM: number;
} | null {
  const d = findSmallStreetDistrictAt(x, z);
  if (!d) return null;
  let matched = d.rects.find((r) => isPointInsideRect(x, z, r, 0));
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
  const centerX = d.roadCenterX ?? 0;
  const halfW = d.expressHalfW ?? 14;
  const exitPointX = d.side === 'RIGHT' ? centerX - halfW : centerX + halfW;
  const distToExitM = Math.round(Math.hypot(x - exitPointX, d.exitZ - z));
  return {
    district: d,
    streetName: matched ? matched.name : d.name,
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
  const centerX = district.roadCenterX ?? 0;
  const halfW = district.expressHalfW ?? 14.2;
  // Union includes the main expressway curb transition zone so entry/exit ramps merge seamlessly!
  const expressOverlap: StreetRect = {
    id: 'express-overlap',
    name: 'Expressway',
    minX: centerX - halfW,
    maxX: centerX + halfW,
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
