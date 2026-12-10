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
    subtitle: 'Wide Inner Lagos Loop · Connected Lanes Back to Expressway',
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
    rects: [
      { id: 'allen-entry', name: 'Allen Link Loop Rd', minX: -100, maxX: -11, minZ: 332, maxZ: 352, kind: 'ENTRY' },
      { id: 'allen-ns1', name: 'Simbiat Abiola Inner Rd', minX: -62, maxX: -42, minZ: 332, maxZ: 450, kind: 'STREET' },
      { id: 'allen-ew2', name: 'Opebi Market Cross-Way', minX: -100, maxX: -42, minZ: 430, maxZ: 450, kind: 'INTERSECTION' },
      { id: 'allen-ns2', name: 'Ikeja Inner Crescent', minX: -100, maxX: -80, minZ: 332, maxZ: 562, kind: 'STREET' },
      { id: 'allen-exit', name: 'Olowu Exit Boulevard', minX: -100, maxX: -11, minZ: 542, maxZ: 562, kind: 'EXIT' },
    ],
    signs: [
      { x: -16.5, z: 329, rotY: 0, title: '↪ ALLEN BACKSTREETS', subtitle: 'WIDE INNER LOOP · REJOIN AHEAD', color: '#15803d' },
      { x: -40.2, z: 356, rotY: Math.PI / 2, title: '← SIMBIAT RD / OPEBI LOOP', subtitle: 'OPEN THROUGH-ROAD TO OLOWU', color: '#0284c7' },
      { x: -40.2, z: 427.5, rotY: 0, title: '↪ OPEBI MARKET CROSS-WAY', subtitle: 'CONNECTS TO IKEJA CRESCENT', color: '#d97706' },
      { x: -78.2, z: 538.5, rotY: -Math.PI / 2, title: '↩ OLOWU EXIT ROAD', subtitle: 'REJOIN LAGOS EXPRESSWAY', color: '#15803d' },
    ],
    deadEnds: [],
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
      { id: 'ala-entry', name: 'Alausa Secretariat Way', minX: 11, maxX: 102, minZ: 676, maxZ: 696, kind: 'ENTRY' },
      { id: 'ala-ns1', name: 'Kudirat Abiola Backstreet', minX: 40, maxX: 60, minZ: 676, maxZ: 902, kind: 'STREET' },
      { id: 'ala-ew2', name: 'Oregun Connector St', minX: 40, maxX: 102, minZ: 778, maxZ: 798, kind: 'INTERSECTION' },
      { id: 'ala-ns2', name: 'Lateef Jakande Inner Rd', minX: 82, maxX: 102, minZ: 676, maxZ: 902, kind: 'STREET' },
      { id: 'ala-exit', name: 'Agidingbi Exit Avenue', minX: 11, maxX: 102, minZ: 882, maxZ: 902, kind: 'EXIT' },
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
      { id: 'lad-entry', name: 'Ladipo Market Boulevard', minX: -108, maxX: -11, minZ: 1216, maxZ: 1236, kind: 'ENTRY' },
      { id: 'lad-ns1', name: 'Ladipo Spare Parts Ave', minX: -64, maxX: -46, minZ: 1216, maxZ: 1342, kind: 'STREET' },
      { id: 'lad-ew2', name: 'Papa Ajao Cross-Lane', minX: -108, maxX: -46, minZ: 1322, maxZ: 1342, kind: 'INTERSECTION' },
      { id: 'lad-ns2', name: 'Mushin Olosa Inner Rd', minX: -108, maxX: -90, minZ: 1216, maxZ: 1542, kind: 'STREET' },
      { id: 'lad-ew3', name: 'Idi-Oro Market Link', minX: -108, maxX: -50, minZ: 1430, maxZ: 1450, kind: 'INTERSECTION' },
      { id: 'lad-ns3', name: 'Mushin Exit Street', minX: -68, maxX: -50, minZ: 1430, maxZ: 1542, kind: 'STREET' },
      { id: 'lad-exit', name: 'Oshodi Ramp Exit', minX: -108, maxX: -11, minZ: 1522, maxZ: 1542, kind: 'EXIT' },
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
      { id: 'sur-entry', name: 'Bode Thomas Cut-Off', minX: -108, maxX: -11, minZ: 2454, maxZ: 2476, kind: 'ENTRY' },
      { id: 'sur-ns1', name: 'Bode Thomas Inner Ave', minX: -60, maxX: -42, minZ: 2454, maxZ: 2542, kind: 'STREET' },
      { id: 'sur-ew2', name: 'Adeniran Ogunsanya Link', minX: -108, maxX: -42, minZ: 2522, maxZ: 2542, kind: 'INTERSECTION' },
      { id: 'sur-ns2', name: 'Shitta Stadium Rd', minX: -108, maxX: -90, minZ: 2454, maxZ: 2624, kind: 'STREET' },
      { id: 'sur-ew3', name: 'Randle Ave Cross-St', minX: -108, maxX: -46, minZ: 2580, maxZ: 2600, kind: 'INTERSECTION' },
      { id: 'sur-ns3', name: 'Ojuelegba Backstreet', minX: -64, maxX: -46, minZ: 2580, maxZ: 2624, kind: 'STREET' },
      { id: 'sur-exit', name: 'Western Ave Exit', minX: -108, maxX: -11, minZ: 2602, maxZ: 2624, kind: 'EXIT' },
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
  const halfW = centerX === 0 ? 24.0 : (d.expressHalfW ?? 14);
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
  const isMainland = centerX === 0;
  const halfW = district.expressHalfW ?? 14.2;
  // Union includes the main expressway + Mainland service lane corridor so service-lane driving and entry/exit ramps merge seamlessly!
  const expressOverlap: StreetRect = {
    id: 'express-overlap',
    name: 'Expressway & Service Lane',
    minX: isMainland ? -25.4 : centerX - halfW,
    maxX: isMainland ? (district.minZ >= 1980 ? 14.2 : 25.4) : centerX + halfW,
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
