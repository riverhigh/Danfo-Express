import { DrugItemId, ExportBusinessCatalogItem, HotelDefinition } from '../types/game';

export interface AgencyBusinessListing {
  id: string;
  name: string;
  location: string;
  purchasePriceNaira: number;
  dailyIncomeNaira: number;
  icon: string;
  description: string;
}

export interface AgencyRentalListing {
  id: string;
  name: string;
  location: string;
  kind: 'SHOP' | 'OFFICE';
  monthlyRentNaira: number;
  dailyIncomeNaira: number;
  icon: string;
  description: string;
}

export const AGENCY_BUSINESS_LISTINGS: AgencyBusinessListing[] = [
  {
    id: 'biz-pure-water',
    name: 'Mushin Sachet Water Factory',
    location: 'Olosa Industrial Lane, Mushin',
    purchasePriceNaira: 1_800_000,
    dailyIncomeNaira: 45_000,
    icon: '💧',
    description: 'High-demand sachet & bottled water bagging plant supplying Mainland traffic hawkers.',
  },
  {
    id: 'biz-bukka-chain',
    name: 'Mama Put & Amala Spot',
    location: 'Oshodi Market Front',
    purchasePriceNaira: 3_500_000,
    dailyIncomeNaira: 92_000,
    icon: '🍲',
    description: 'Bustling drivers’ canteen packed every breakfast and lunch shift.',
  },
  {
    id: 'biz-viewing-lounge',
    name: 'Surulere Football Viewing & Grill',
    location: 'Bode Thomas, Surulere',
    purchasePriceNaira: 6_500_000,
    dailyIncomeNaira: 175_000,
    icon: '📺',
    description: 'Matchday suya grill, drinks bar & Champions League viewing center.',
  },
  {
    id: 'biz-dispatch-hub',
    name: 'Ikeja Dispatch Rider Fleet',
    location: 'Allen / Opebi Link',
    purchasePriceNaira: 12_000_000,
    dailyIncomeNaira: 310_000,
    icon: '🏍️',
    description: '12-bike courier depot running same-day Mainland-to-Island deliveries.',
  },
  {
    id: 'biz-lekki-lounge',
    name: 'Admiralty Night Lounge & Carwash',
    location: 'Lekki Phase 1 Waterfront',
    purchasePriceNaira: 28_000_000,
    dailyIncomeNaira: 680_000,
    icon: '🍸',
    description: 'VIP detailing bay + upscale Island lounge printing nightly revenue.',
  },
];

export const AGENCY_RENTAL_LISTINGS: AgencyRentalListing[] = [
  {
    id: 'rent-balogun-shop',
    name: 'Balogun Lock-Up Corner Shop',
    location: 'Balogun / Marina Island',
    kind: 'SHOP',
    monthlyRentNaira: 120_000,
    dailyIncomeNaira: 18_000,
    icon: '🛍️',
    description: 'Sublet wholesale clothing & accessories stall in high-footfall Balogun.',
  },
  {
    id: 'rent-cvillage-tech',
    name: 'Computer Village Phone & Gadget Shop',
    location: 'Simbiat Abiola Way, Ikeja',
    kind: 'SHOP',
    monthlyRentNaira: 220_000,
    dailyIncomeNaira: 34_000,
    icon: '📱',
    description: 'Fast-turnover phone repair & accessories booth near Ikeja Underbridge.',
  },
  {
    id: 'rent-allen-office',
    name: 'Allen Avenue Corporate Office Suite',
    location: 'Allen Roundabout, Ikeja',
    kind: 'OFFICE',
    monthlyRentNaira: 480_000,
    dailyIncomeNaira: 72_000,
    icon: '🏢',
    description: 'Serviced glass office suite rented out to logistics & travel agents.',
  },
  {
    id: 'rent-vi-cowork',
    name: 'Victoria Island Co-Work Executive Floor',
    location: 'Adeola Odeku, VI',
    kind: 'OFFICE',
    monthlyRentNaira: 950_000,
    dailyIncomeNaira: 155_000,
    icon: '🏙️',
    description: 'Premium Island corporate desks leased by oil, tech & finance consultants.',
  },
];

export interface DrugCatalogItem {
  id: DrugItemId;
  name: string;
  streetAlias: string;
  buyPriceNaira: number;
  sellPriceNaira: number;
  heatPerUnit: number;
  icon: string;
  riskTag: string;
}

export const DRUG_CATALOG: DrugCatalogItem[] = [
  {
    id: 'SKUNK_WRAP',
    name: 'Arizona Skunk Wrap',
    streetAlias: 'Kush / Igbo Wrap',
    buyPriceNaira: 8_000,
    sellPriceNaira: 14_500,
    heatPerUnit: 5,
    icon: '🌿',
    riskTag: 'LOW HEAT (+5)',
  },
  {
    id: 'TRAMADOL_STRIP',
    name: 'Red 225 Tramadol Strip',
    streetAlias: 'Red Devils',
    buyPriceNaira: 15_000,
    sellPriceNaira: 26_000,
    heatPerUnit: 8,
    icon: '💊',
    riskTag: 'MOD HEAT (+8)',
  },
  {
    id: 'LOUD_PACK',
    name: 'Canadian Loud Zip Pack',
    streetAlias: 'Cali Loud',
    buyPriceNaira: 35_000,
    sellPriceNaira: 62_000,
    heatPerUnit: 13,
    icon: '🍃',
    riskTag: 'MED HEAT (+13)',
  },
  {
    id: 'COLOS_VIAL',
    name: 'Synthetic Colos Vial',
    streetAlias: 'Colorado',
    buyPriceNaira: 55_000,
    sellPriceNaira: 98_000,
    heatPerUnit: 19,
    icon: '🧪',
    riskTag: 'HIGH HEAT (+19)',
  },
  {
    id: 'ICE_CRYS_PACK',
    name: 'Mkpuru Mmiri Crystal Pack',
    streetAlias: 'Ice / Meth',
    buyPriceNaira: 95_000,
    sellPriceNaira: 168_000,
    heatPerUnit: 25,
    icon: '❄️',
    riskTag: 'HOT (+25)',
  },
  {
    id: 'COKE_BRICK',
    name: 'Apapa Dock White Parcel',
    streetAlias: 'Pure Brick',
    buyPriceNaira: 240_000,
    sellPriceNaira: 430_000,
    heatPerUnit: 35,
    icon: '📦',
    riskTag: 'EXTREME HEAT (+35)',
  },
];

export const DRUG_MAP: Record<DrugItemId, DrugCatalogItem> = Object.fromEntries(
  DRUG_CATALOG.map((d) => [d.id, d])
) as Record<DrugItemId, DrugCatalogItem>;

export interface SupplierDropLocationSpec {
  id: string;
  name: string;
  x: number;
  z: number;
  hint: string;
}

export const SUPPLIER_TRUST_ERRAND_TARGETS = [
  {
    dropStopUid: 'stop-adeniji-adele',
    dropStopName: 'Adeniji Adele (3rd Mainland Island Foot)',
    dropX: 106,
    dropZ: 5560,
    rewardNaira: 45_000,
  },
  {
    dropStopUid: 'stop-obalende',
    dropStopName: 'Obalende Underbridge',
    dropX: 106,
    dropZ: 5665,
    rewardNaira: 50_000,
  },
  {
    dropStopUid: 'stop-yaba-sabo',
    dropStopName: 'Yaba Tech / Sabo',
    dropX: 14,
    dropZ: 3250,
    rewardNaira: 60_000,
  },
] as const;

export const SUPPLIER_DROP_LOCATIONS: SupplierDropLocationSpec[] = [
  {
    id: 'drop-cms-underpass',
    name: 'CMS Marina Concrete Culvert',
    x: 143,
    z: 5980,
    hint: 'Hidden beside the Marina waterfront shipping barrier behind CMS.',
  },
  {
    id: 'drop-ikoyi-bridge-pier',
    name: 'Ikoyi Falomo Waterfront Drain',
    x: 114,
    z: 6620,
    hint: 'Stashed under the palm shrubs off Ikoyi / Bourdillon shoulder.',
  },
  {
    id: 'drop-oshodi-culvert',
    name: 'Oshodi Market Alley Dumpster',
    x: -22,
    z: 1940,
    hint: 'Tucked in the Oshodi market backstreet lane behind the stalls.',
  },
  {
    id: 'drop-costain-dock',
    name: 'Apapa / Costain Container Yard',
    x: -24,
    z: 5270,
    hint: 'Dropped inside the rusted container stack along the Apapa spur past Mile 2.',
  },
  {
    id: 'drop-lekki-jetty',
    name: 'Elegushi Backroad Coconut Grove',
    x: 118,
    z: 8040,
    hint: 'Buried by the driftwood fence behind Elegushi beach strip.',
  },
];

export const DARKWEB_CUSTOMER_PROFILES = [
  { handle: '@LekkiPlug_01', stopUid: 'stop-lekki-phase1', stopName: 'Lekki Phase 1 Gate', x: 98, z: 7650 },
  { handle: '@VIGoldVault', stopUid: 'stop-vi-falomo', stopName: 'Victoria Island (Falomo / Eko Hotel)', x: 96, z: 5960 },
  { handle: '@Ikoyi_NightOwl', stopUid: 'stop-ikoyi-awolowo', stopName: 'Ikoyi / Awolowo Road', x: 102, z: 6520 },
  { handle: '@YabaCampus_VIP', stopUid: 'stop-yaba-sabo', stopName: 'Yaba Tech / Sabo', x: 14, z: 3250 },
  { handle: '@SurulereShotta', stopUid: 'stop-bode-thomas', stopName: 'Bode Thomas', x: -14, z: 4460 },
  { handle: '@AllenAvenue_G', stopUid: 'stop-allen-roundabout', stopName: 'Allen Roundabout', x: -14, z: 920 },
  { handle: '@MarinaShark', stopUid: 'stop-cms-marina', stopName: 'CMS Marina Terminal', x: 143, z: 6150 },
] as const;

export interface StreetDealerCandidate {
  id: string;
  name: string;
  district: string;
  hireFeeNaira: number;
  cutPercent: number;
  dailyCapacity: number;
  bio: string;
}

export const STREET_DEALER_CANDIDATES: StreetDealerCandidate[] = [
  {
    id: 'dealer-mushin-taye',
    name: 'Taye "Sharp Wire" Ojo',
    district: 'Mushin / Oshodi',
    hireFeeNaira: 120_000,
    cutPercent: 22,
    dailyCapacity: 5,
    bio: 'Fast Mainland runner who clears small wraps & strips discreetly around Oshodi backstreets.',
  },
  {
    id: 'dealer-yaba-chuks',
    name: 'Chuks "Campus Link" Eze',
    district: 'Yaba / Surulere',
    hireFeeNaira: 220_000,
    cutPercent: 18,
    dailyCapacity: 8,
    bio: 'Handles mid-tier Loud & Tramadol deliveries for Mainland nightlife clients.',
  },
  {
    id: 'dealer-lekki-bella',
    name: 'Bella "Midnight" Martins',
    district: 'Victoria Island / Lekki',
    hireFeeNaira: 450_000,
    cutPercent: 15,
    dailyCapacity: 12,
    bio: 'VIP Island club runner moving top-shelf Colos, Ice & White parcels for premium payouts.',
  },
];

export interface RepairPartDef {
  id: string;
  name: string;
  priceNaira: number;
  icon: string;
  desc: string;
}

export const MECHANIC_REPAIR_PARTS: RepairPartDef[] = [
  { id: 'BUMPER_FRAME', name: 'Front Bumper & Chassis Frame', priceNaira: 185_000, icon: '🛡️', desc: 'Replaces bent front crash bar & mountings.' },
  { id: 'WINDSHIELD_GLASS', name: 'Laminated Windshield & Rear Glass', priceNaira: 140_000, icon: '🪟', desc: 'Restores cracked front & rear glass.' },
  { id: 'RADIATOR', name: 'Heavy Aluminum Radiator & Hoses', priceNaira: 165_000, icon: '♨️', desc: 'Fixes coolant leaks & overheating from accidents.' },
  { id: 'ALTERNATOR', name: 'Alternator & Wiring Harness', priceNaira: 125_000, icon: '🔋', desc: 'Restores AC compressor & battery charging.' },
  { id: 'AXLE_SUSPENSION', name: 'Front Axle & Shock Struts', priceNaira: 240_000, icon: '🔩', desc: 'Straightens wheels & suspension alignment.' },
  { id: 'GEARBOX', name: 'Automatic / Heavy Gearbox', priceNaira: 480_000, icon: '⚙️', desc: 'Rebuilds damaged transmission for salvaged rides.' },
  { id: 'BODY_PANELS', name: 'Fenders, Doors & Spray Coat', priceNaira: 290_000, icon: '🎨', desc: 'Restores dented panels to showroom shine.' },
];

export const REPAIR_PART_MAP: Record<string, RepairPartDef> = Object.fromEntries(
  MECHANIC_REPAIR_PARTS.map((p) => [p.id, p])
);

export const LAGOS_HOTELS: HotelDefinition[] = [
  {
    id: 'hotel-yaba-budget',
    name: 'Yaba Heritage Budget Suites',
    district: 'Yaba / Sabo Mainland',
    corridor: 'MAINLAND',
    x: -46.5,
    z: 740,
    floors: 2,
    hasRooftopPool: false,
    nightlyRateNaira: 28_000,
    accentHex: '#f59e0b',
    tagline: 'Cozy 2-floor Mainland short-let minutes from Yaba Tech.',
  },
  {
    id: 'hotel-ikeja-airport',
    name: 'Ikeja Runway Hotel & Suites',
    district: 'Ikeja Airport Road',
    corridor: 'MAINLAND',
    x: -46.5,
    z: 1560,
    floors: 4,
    hasRooftopPool: false,
    nightlyRateNaira: 65_000,
    accentHex: '#0284c7',
    tagline: '4-story business hotel with room service near MMIA Terminal.',
  },
  {
    id: 'hotel-vi-lagoon',
    name: 'Victoria Island Lagoon Suites',
    district: 'Ikate Waterfront, Lekki',
    corridor: 'ISLAND',
    x: 126.5,
    z: 8355,
    floors: 5,
    hasRooftopPool: true,
    nightlyRateNaira: 145_000,
    accentHex: '#10b981',
    tagline: '5-floor Island boutique tower featuring a heated rooftop lagoon pool.',
  },
  {
    id: 'hotel-ikoyi-royal',
    name: 'Ikoyi Royal Towers & Sky Pool',
    district: 'Bourdillon / Ikoyi',
    corridor: 'ISLAND',
    x: 126.5,
    z: 6780,
    floors: 8,
    hasRooftopPool: true,
    nightlyRateNaira: 260_000,
    accentHex: '#a855f7',
    tagline: 'Ultra-luxury 8-floor Ikoyi residence crowned with an infinity rooftop pool.',
  },
  {
    id: 'hotel-lekki-sky',
    name: 'Lekki Palms Sky Resort',
    district: 'Admiralty / Lekki Phase 1',
    corridor: 'ISLAND',
    x: 126.5,
    z: 7850,
    floors: 6,
    hasRooftopPool: true,
    nightlyRateNaira: 190_000,
    accentHex: '#ec4899',
    tagline: '6-floor resort hotel with sunset rooftop swimming pool & VIP lounge.',
  },
];

export const APAPA_PORT_TERMINAL = {
  id: 'apapa-port-wharf',
  name: 'Apapa Wharf & Tin Can Customs Port',
  district: 'Apapa Western Spur (z: 5270m, Left -X)',
  x: -54,
  z: 5270,
  entryX: -14,
};

export interface ImportGoodsPackage {
  id: string;
  name: string;
  costNaira: number;
  clearingFeeNaira: number;
  expectedProfitNaira: number;
  desc: string;
}

export const IMPORT_GOODS_PACKAGES: ImportGoodsPackage[] = [
  {
    id: 'goods-phones',
    name: '20ft London-Used Laptops & Phones',
    costNaira: 1_600_000,
    clearingFeeNaira: 350_000,
    expectedProfitNaira: 2_850_000,
    desc: 'High-demand Computer Village electronics shipped straight to Apapa.',
  },
  {
    id: 'goods-autoparts',
    name: '40ft Ladipo Auto Spare Parts Crate',
    costNaira: 3_400_000,
    clearingFeeNaira: 650_000,
    expectedProfitNaira: 5_900_000,
    desc: 'Alternators, compressors, & tokunbo engines for Ladipo wholesalers.',
  },
  {
    id: 'goods-solar',
    name: '40ft Lithium Batteries & Solar Panels',
    costNaira: 5_800_000,
    clearingFeeNaira: 950_000,
    expectedProfitNaira: 9_800_000,
    desc: 'Clean-energy import container sold directly to Lekki & Ikeja estates.',
  },
];

export const NAHCO_EXPORT_TERMINAL = {
  id: 'nahco-ikeja-cargo',
  name: 'NAHCO Air-Cargo & International Export Hub (Nacho Bus Stop)',
  district: 'Nacho Bus Stop · Ikeja Airport Corridor (z: 1650m, +X)',
  x: 46.5,
  z: 1650,
  entryX: 14,
};

export const COMPUTER_VILLAGE_PLAZA = {
  id: 'landmark-computer-village-ikeja',
  name: 'Computer Village Tech Plaza (Ikeja)',
  shortLabel: 'Computer Village',
  district: 'Ikeja / Airport Corridor (z: 1235m, +X)',
  x: 45.0,
  z: 1235,
  entryX: 14,
};

export const EXPORT_MIN_LICENSE_NGN = 50_000_000;
export const EXPORT_WEEKLY_PAYOUT_NGN = 300_000;
export const EXPORT_PAYOUT_INTERVAL_DAYS = 7;
export const EXPORT_MAX_MONTHLY_SHIPMENTS = 2;

export const EXPORT_BUSINESS_CATALOG: ExportBusinessCatalogItem[] = [
  {
    id: 'export-adire-london',
    name: 'Lagos Adire & Ankara Global Fashion Co.',
    productType: 'Luxury Adire, Aso-Oke & Ready-to-Wear Apparel',
    targetMarket: 'London · Paris · Atlanta',
    icon: '👘',
    setupCostNaira: 50_000_000,
    minNetWorthNaira: 55_000_000,
    shipmentCostNaira: 2_200_000,
    shipmentRevenueNaira: 6_800_000,
    dailyPassiveNaira: 180_000,
    transitDays: 1,
    description: 'Licensed ₦50M boutique export house air-freighting bespoke Nigerian luxury fashion from Ikeja NAHCO to London & US stockists. Max 2 shipments/month; proceeds pay out ₦300k/week until complete.',
  },
  {
    id: 'export-agro-eu',
    name: 'Eko Heritage Cocoa, Cashew & Shea Export',
    productType: 'Processed Cocoa Butter, Cashew Kernels & Raw Shea',
    targetMarket: 'Rotterdam · Hamburg · Zurich',
    icon: '🌰',
    setupCostNaira: 75_000_000,
    minNetWorthNaira: 85_000_000,
    shipmentCostNaira: 6_500_000,
    shipmentRevenueNaira: 18_900_000,
    dailyPassiveNaira: 420_000,
    transitDays: 2,
    description: 'EU-certified agro-processing & NAHCO cold-chain export license supplying European chocolatiers & cosmetic labs. Settled at ₦300,000/week.',
  },
  {
    id: 'export-cosmetics-us',
    name: 'Naija Botanicals & Afro-Beauty Global',
    productType: 'Black Soap Serum, Hibiscus Oils & Skincare Lines',
    targetMarket: 'New York · Toronto · UK',
    icon: '✨',
    setupCostNaira: 115_000_000,
    minNetWorthNaira: 135_000_000,
    shipmentCostNaira: 12_000_000,
    shipmentRevenueNaira: 34_500_000,
    dailyPassiveNaira: 850_000,
    transitDays: 2,
    description: 'FDA & UK compliant skincare export venture shipping premium Lagos-formulated beauty products across North America & Europe.',
  },
  {
    id: 'export-afro-tech',
    name: 'Ikeja Pro Audio & Afrobeats Studio Exports',
    productType: 'Custom Acoustic Panels, Percussion & Live Rigs',
    targetMarket: 'Los Angeles · Tokyo · Berlin',
    icon: '🎛️',
    setupCostNaira: 190_000_000,
    minNetWorthNaira: 225_000_000,
    shipmentCostNaira: 24_000_000,
    shipmentRevenueNaira: 68_000_000,
    dailyPassiveNaira: 1_800_000,
    transitDays: 2,
    description: 'Worldwide air-freight distribution for sound engineers, stage rigs, and Nigerian studio hardware.',
  },
  {
    id: 'export-petro-epe',
    name: 'Epe Petrochemical & Polymer Air-Freight Syndicate',
    productType: 'Refined Specialty Polymers, Resins & Industrial Parts',
    targetMarket: 'Dubai · Singapore · Houston',
    icon: '🛢️',
    setupCostNaira: 350_000_000,
    minNetWorthNaira: 420_000_000,
    shipmentCostNaira: 48_000_000,
    shipmentRevenueNaira: 138_000_000,
    dailyPassiveNaira: 3_600_000,
    transitDays: 3,
    description: 'Billionaire-tier industrial export syndicate linking Epe Refinery downstream polymers to global air-cargo buyers.',
  },
];

export const BANGOTE_REFINERY_LANDMARK = {
  id: 'bangote-refinery-epe',
  name: 'BANGOTE REFINERY & Petrochemical Complex',
  district: 'Epe Industrial Zone • Lekki–Epe Expressway',
  x: 173,
  z: 11260,
  entryX: 110,
  description: '650,000 bpd integrated mega-refinery in Epe with cracking towers, storage tank farms, and Bangote tanker loading bays.',
} as const;

export const LUFASO_PARK_LANDMARK = {
  id: 'lufaso-park-sangotedo',
  name: 'Lufaso Park (Sangotedo)',
  shortName: 'Lufaso Park',
  district: 'Sangotedo • Lekki–Epe Expressway',
  zStart: 10260,
  zEnd: 10640,
  parkZ: 10450,
  parkX: 126,
  x: 176,
  z: 10450,
  description:
    'Sangotedo lakeside nature park with animated 3D crocodiles, canopy monkeys, rideable 3D horses, and thatched hangout gazebos.',
} as const;

export interface IslandBeachSpec {
  id: string;
  name: string;
  shortName: string;
  district: string;
  zStart: number;
  zEnd: number;
  parkZ: number;
  parkX: number;
  theme: 'BAR_BEACH' | 'ONIRU' | 'ELEGUSHI' | 'ATICAN';
  sandColor: number;
  waterColor: number;
  accentHex: string;
  description: string;
}

export const ISLAND_BEACHES: IslandBeachSpec[] = [
  {
    id: 'beach-bar-eko',
    name: 'Bar Beach / Eko Atlantic Oceanfront',
    shortName: 'Bar Beach (VI)',
    district: 'Ahmadu Bello Way, Victoria Island',
    zStart: 6660,
    zEnd: 6900,
    parkZ: 6895,
    parkX: 126,
    theme: 'BAR_BEACH',
    sandColor: 0xe7d2a8,
    waterColor: 0x0369a1,
    accentHex: '#0284c7',
    description: 'Iconic Victoria Island Atlantic seawall with concrete tetrapods, promenade palms, lifeguard tower, and rolling ocean surf.',
  },
  {
    id: 'beach-oniru',
    name: 'Oniru Royal Private Beach',
    shortName: 'Oniru Beach',
    district: 'Oniru Estate, Victoria Island',
    zStart: 7110,
    zEnd: 7330,
    parkZ: 7250,
    parkX: 126,
    theme: 'ONIRU',
    sandColor: 0xf3e4c3,
    waterColor: 0x0ea5e9,
    accentHex: '#10b981',
    description: 'Upscale private Island beach with white VIP cabanas, sun loungers, wooden ocean pier, and calm turquoise waves.',
  },
  {
    id: 'beach-elegushi',
    name: 'Elegushi Royal Beach',
    shortName: 'Elegushi Beach',
    district: 'Ikate Elegushi, Lekki',
    zStart: 7910,
    zEnd: 8140,
    parkZ: 7960,
    parkX: 126,
    theme: 'ELEGUSHI',
    sandColor: 0xe9cfa0,
    waterColor: 0x0284c7,
    accentHex: '#f59e0b',
    description: 'Lively Lekki shoreline packed with colorful beach bars, suya shacks, volleyball court, DJ canopy, and string lights.',
  },
  {
    id: 'beach-atican',
    name: 'Atican / Okun-Ajah Coconut Beach',
    shortName: 'Atican Beach (Ajah)',
    district: 'Okun-Ajah / Epe Coast, Island',
    zStart: 8410,
    zEnd: 8640,
    parkZ: 8460,
    parkX: 126,
    theme: 'ATICAN',
    sandColor: 0xedd7ae,
    waterColor: 0x0d9488,
    accentHex: '#14b8a6',
    description: 'Breezy Ajah-Epe coconut grove beach with thatched huts, wooden fishing canoes, and quiet Atlantic shoreline.',
  },
];

export interface LagosGarageSpec {
  id: string;
  name: string;
  shortName: string;
  district: string;
  z: number;
  x: number;
  roadCenterX: number;
  side: 'LEFT' | 'RIGHT';
  priceNaira: number;
  accentHex: string;
  description: string;
}

export const LAGOS_GARAGES: LagosGarageSpec[] = [
  {
    id: 'garage-ikeja-gra',
    name: 'Ikeja GRA Lockup Garage',
    shortName: 'Ikeja Garage',
    district: 'Ikeja GRA / Along • Mainland',
    z: 260,
    x: 44.5,
    roadCenterX: 0,
    side: 'LEFT',
    priceNaira: 450_000,
    accentHex: '#f59e0b',
    description: 'Private 1-car concrete lockup off Ikeja Express with roller shutter & security floodlights.',
  },
  {
    id: 'garage-allen-opebi',
    name: 'Allen / Opebi Express Garage',
    shortName: 'Allen Garage',
    district: 'Allen / Opebi • Mainland',
    z: 925,
    x: -44.5,
    roadCenterX: 0,
    side: 'RIGHT',
    priceNaira: 650_000,
    accentHex: '#10b981',
    description: 'Drive-in covered bay near Opebi Link & MMIA Airport approach. Stores 1 saved vehicle.',
  },
  {
    id: 'garage-surulere',
    name: 'Surulere / Bode Thomas Bay',
    shortName: 'Surulere Garage',
    district: 'Surulere • Mainland',
    z: 4420,
    x: -44.5,
    roadCenterX: 0,
    side: 'RIGHT',
    priceNaira: 850_000,
    accentHex: '#06b6d4',
    description: 'Secure walled Mainland garage along Western Ave / Surulere corridor. Capacity: 1 vehicle.',
  },
  {
    id: 'garage-costain',
    name: 'Costain / Apapa Link Vault',
    shortName: 'Costain Garage',
    district: 'Costain / Apapa • Mainland',
    z: 5005,
    x: -44.5,
    roadCenterX: 0,
    side: 'RIGHT',
    priceNaira: 1_100_000,
    accentHex: '#f97316',
    description: 'Reinforced heavy-duty Mainland depot built for sedans, Danfos, pickups or trucks (1 slot).',
  },
  {
    id: 'garage-vi-ikoyi',
    name: 'Victoria Island / Ikoyi Vault',
    shortName: 'VI / Ikoyi Garage',
    district: 'Victoria Island • Island',
    z: 6565,
    x: 125.5,
    roadCenterX: 88,
    side: 'LEFT',
    priceNaira: 1_850_000,
    accentHex: '#3b82f6',
    description: 'Executive Island private garage near Adeola Odeku & Ikoyi Link. Holds 1 luxury ride.',
  },
  {
    id: 'garage-lekki-chevron',
    name: 'Lekki / Chevron Private Lockup',
    shortName: 'Lekki Garage',
    district: 'Chevron / Lekki • Island',
    z: 8900,
    x: 50.5,
    roadCenterX: 88,
    side: 'RIGHT',
    priceNaira: 2_500_000,
    accentHex: '#a855f7',
    description: 'High-security gated Island lockup off Lekki-Epe Expressway before Ajah. Capacity: 1 vehicle.',
  },
];

