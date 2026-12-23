import { BusinessAdChannel, DrugItemId, ExportBusinessCatalogItem, FreightShipTierId, HotelDefinition, ImportedPropVisualKind, OfficeNpcCandidateSpec, PumpFuelKind } from '../types/game';
export type { ImportedPropVisualKind };

export interface AgencyBusinessListing {
  id: string;
  name: string;
  location: string;
  purchasePriceNaira: number;
  dailyIncomeNaira: number;
  monthlyIncomeNaira: number;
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
  monthlyIncomeNaira: number;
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
    monthlyIncomeNaira: 1_350_000,
    icon: '💧',
    description: 'Sachet & bottled water bagging plant. Walk inside, link a leased office & NPC staff to run sales and earn profit.',
  },
  {
    id: 'biz-bukka-chain',
    name: 'Mama Put & Amala Spot',
    location: 'Oshodi Market Front',
    purchasePriceNaira: 3_500_000,
    dailyIncomeNaira: 92_000,
    monthlyIncomeNaira: 2_760_000,
    icon: '🍲',
    description: 'Bustling drivers’ canteen packed every shift. Profit is earned only when your NPC staff complete sales inside.',
  },
  {
    id: 'biz-viewing-lounge',
    name: 'Surulere Football Viewing & Grill',
    location: 'Bode Thomas, Surulere',
    purchasePriceNaira: 6_500_000,
    dailyIncomeNaira: 175_000,
    monthlyIncomeNaira: 5_250_000,
    icon: '📺',
    description: 'Matchday suya grill, drinks bar & viewing center. Walk in, staff your office, and close sales for profit.',
  },
  {
    id: 'biz-dispatch-hub',
    name: 'Ikeja Dispatch Rider Fleet',
    location: 'Allen / Opebi Link',
    purchasePriceNaira: 12_000_000,
    dailyIncomeNaira: 310_000,
    monthlyIncomeNaira: 9_300_000,
    icon: '🏍️',
    description: '12-bike courier depot. Requires a leased office & hired NPCs to process sales and fund washing.',
  },
  {
    id: 'biz-vi-restaurant',
    name: 'Lagos Buka & Signature Grill Restaurant',
    location: 'Adeola Odeku, Victoria Island',
    purchasePriceNaira: 18_500_000,
    dailyIncomeNaira: 320_000,
    monthlyIncomeNaira: 9_600_000,
    icon: '🍽️',
    description: 'Ownable upscale Lagos restaurant & grill! Hire cooks/waiters via Jopperman, walk inside to manage kitchen service & earn daily dining revenue.',
  },
  {
    id: 'biz-lekki-lounge',
    name: 'Admiralty Night Lounge & Carwash',
    location: 'Lekki Phase 1 Waterfront',
    purchasePriceNaira: 28_000_000,
    dailyIncomeNaira: 480_000,
    monthlyIncomeNaira: 14_400_000,
    icon: '🍸',
    description: 'VIP detailing bay + upscale Island lounge. Walk inside 2D floor & let hired NPCs drive sales.',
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
    monthlyIncomeNaira: 540_000,
    icon: '🛍️',
    description: 'Wholesale clothing & accessories stall in Balogun. Profit settles only after stock sales.',
  },
  {
    id: 'rent-cvillage-tech',
    name: 'Computer Village Phone & Gadget Shop',
    location: 'Simbiat Abiola Way, Ikeja',
    kind: 'SHOP',
    monthlyRentNaira: 220_000,
    dailyIncomeNaira: 34_000,
    monthlyIncomeNaira: 1_020_000,
    icon: '📱',
    description: 'Fast-turnover phone repair & accessories booth near Ikeja Underbridge. Profit earned on sales.',
  },
  {
    id: 'rent-allen-office',
    name: 'Allen Avenue Corporate Office Suite',
    location: 'Allen Roundabout, Ikeja',
    kind: 'OFFICE',
    monthlyRentNaira: 480_000,
    dailyIncomeNaira: 72_000,
    monthlyIncomeNaira: 2_160_000,
    icon: '🏢',
    description: 'Serviced glass office suite in Ikeja. Walk inside and staff NPCs to run business sales.',
  },
  {
    id: 'rent-vi-cowork',
    name: 'Victoria Island Co-Work Executive Floor',
    location: 'Adeola Odeku, VI',
    kind: 'OFFICE',
    monthlyRentNaira: 950_000,
    dailyIncomeNaira: 155_000,
    monthlyIncomeNaira: 4_650_000,
    icon: '🏙️',
    description: 'Premium Island corporate desks in VI. Walk inside and assign NPC workers for sales.',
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
    name: 'Oshodi Market Alley Curbside',
    x: -15.5,
    z: 1940,
    hint: 'Tucked along the Oshodi market express shoulder right in front of the alley.',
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
    x: -54.0,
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
    x: -54.0,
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
    x: 152.0,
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
    x: 152.0,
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
    x: 152.0,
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
  x: 50.0,
  z: 1650,
  entryX: 14,
};

export const COMPUTER_VILLAGE_PLAZA = {
  id: 'landmark-computer-village-ikeja',
  name: 'Computer Village Tech Plaza (Ikeja)',
  shortLabel: 'Computer Village',
  district: 'Kodesoh / Otigba St, Ikeja (via Flyover Loop, z: 1235m, +X)',
  x: 84.0,
  z: 1235,
  entryX: 52,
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
    monthlyPassiveNaira: 5_400_000,
    transitDays: 1,
    description: 'Licensed ₦50M boutique export house air-freighting bespoke Nigerian luxury fashion from Ikeja NAHCO to London & US stockists. Passive profits settle monthly; export proceeds pay ₦500k/month.',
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
    monthlyPassiveNaira: 12_600_000,
    transitDays: 2,
    description: 'EU-certified agro-processing & NAHCO cold-chain export license supplying European chocolatiers & cosmetic labs. Passive profits settle monthly.',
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
    monthlyPassiveNaira: 25_500_000,
    transitDays: 2,
    description: 'FDA & UK compliant skincare export venture shipping premium Lagos-formulated beauty products across North America & Europe (monthly passive settlement).',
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
    monthlyPassiveNaira: 54_000_000,
    transitDays: 2,
    description: 'Worldwide air-freight distribution for sound engineers, stage rigs, and Nigerian studio hardware (monthly passive settlement).',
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
    monthlyPassiveNaira: 108_000_000,
    transitDays: 3,
    description: 'Billionaire-tier industrial export syndicate linking Epe Refinery downstream polymers to global air-cargo buyers (monthly passive settlement).',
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
    x: 48.5,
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
    x: -48.5,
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
    x: -48.5,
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
    x: -48.5,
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
    x: 147.5,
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
    x: 28.5,
    roadCenterX: 88,
    side: 'RIGHT',
    priceNaira: 2_500_000,
    accentHex: '#a855f7',
    description: 'High-security gated Island lockup off Lekki-Epe Expressway before Ajah. Capacity: 1 vehicle.',
  },
];

// ═════════════════════════════════════════════════════════════════════════════
// CBC COMPANY REGISTRATION, STORE RESELLING, 5 OFFICES (3 ISLAND / 2 MAINLAND) & UNILAG DEGREES
// ═════════════════════════════════════════════════════════════════════════════

import type {
  CbcStoreProductSpec,
  OfficeSpaceSpec,
  UnilagDegreeId,
  UnilagDegreeSpec,
} from '../types/game';

export const MAX_CBC_COMPANIES = 5;
export const CBC_MONTHLY_WASH_LIMIT = 5;
export const CBC_STORE_MAX_CAPACITY = 100;
export const CBC_ORDER_MIN_QTY = 20;
export const CBC_ORDER_MAX_QTY = 100;
export const NPC_MONTHLY_CLEAN_SALES_PER_EMPLOYEE = 8;
export const NPC_MONTHLY_DIRTY_WASH_PER_EMPLOYEE = 5;
export const BUSINESS_ANNUAL_TAX_RATE = 0.075;
export const BUSINESS_ANNUAL_TAX_MIN_NAIRA = 25_000;
export const PHONE_MESSAGE_EXPIRY_DAYS = 3;

export function getGameYearFromDay(dayNumber: number): number {
  const safeDay = Math.max(1, Math.floor(Number.isFinite(dayNumber) ? dayNumber : 1));
  return new Date(Date.UTC(2004, 4, 5 + (safeDay - 1))).getUTCFullYear();
}

export const CBC_REGISTRATION_FEE_NAIRA = 150_000;
export const COMPANY_BANK_ACCOUNT_FEE_NAIRA = 75_000;
export const LAPTOP_REPAIR_MIN_FEE_NAIRA = 18_000;
export const LAPTOP_REPAIR_MAX_FEE_NAIRA = 55_000;

export const PHONE_REPAIR_TRAINING_COST = 800_000;
export const LAPTOP_REPAIR_TRAINING_COST = 1_900_000;
export const TABLET_PURCHASE_PRICE = 165_000;

export const PHONE_TECH_REPAIR_FEES = {
  battery: 38_000,
  chargingPort: 28_000,
  screen: 75_000,
} as const;

/** Affordable replacement fees for the starter Bonkia 3310 button phone. */
export const BONKIA_TECH_REPAIR_FEES = {
  battery: 3_500,
  chargingPort: 2_500,
  screen: 5_000,
} as const;

export interface DiyRepairSupplySpec {
  id: import('../types/game').DiyRepairSupplyId;
  name: string;
  icon: string;
  priceNaira: number;
  kind: 'TOOLKIT' | 'PHONE_PART' | 'LAPTOP_PART';
  targetDevice: 'PHONE' | 'LAPTOP';
  replacesPart?: import('../types/game').PhoneHardwarePartKey | 'motherboard';
  reusable: boolean;
  description: string;
}

export const DIY_REPAIR_SUPPLIES: DiyRepairSupplySpec[] = [
  {
    id: 'phone_repair_kit',
    name: 'Precision Phone Repair Toolkit',
    icon: '🧰',
    priceNaira: 35_000,
    kind: 'TOOLKIT',
    targetDevice: 'PHONE',
    reusable: true,
    description: 'Micro-screwdrivers, pry spudgers, ESD tweezers & soldering flux for DIY phone repairs.',
  },
  {
    id: 'phone_battery_part',
    name: 'OEM Phone Battery Cell (5000mAh)',
    icon: '🔋',
    priceNaira: 18_000,
    kind: 'PHONE_PART',
    targetDevice: 'PHONE',
    replacesPart: 'battery',
    reusable: false,
    description: 'Replaces swollen or worn phone battery causing fast drain and low max charge.',
  },
  {
    id: 'phone_charging_port_part',
    name: 'USB-C Charging Port Flex Board',
    icon: '🔌',
    priceNaira: 14_000,
    kind: 'PHONE_PART',
    targetDevice: 'PHONE',
    replacesPart: 'chargingPort',
    reusable: false,
    description: 'Fixes dead or loose charging port so your phone can charge on the table again.',
  },
  {
    id: 'phone_screen_part',
    name: 'OLED Phone Screen Assembly',
    icon: '📱',
    priceNaira: 48_000,
    kind: 'PHONE_PART',
    targetDevice: 'PHONE',
    replacesPart: 'screen',
    reusable: false,
    description: 'Replaces cracked or glitching smartphone display glass & touch digitizer.',
  },
  {
    id: 'laptop_repair_kit',
    name: 'Laptop BGA & Diagnostics Toolkit',
    icon: '🛠️',
    priceNaira: 85_000,
    kind: 'TOOLKIT',
    targetDevice: 'LAPTOP',
    reusable: true,
    description: 'Hot-air rework station, multimeter & BGA stencils required for DIY laptop repairs.',
  },
  {
    id: 'laptop_part_module',
    name: 'Laptop Motherboard IC & SSD Spare Kit',
    icon: '💾',
    priceNaira: 65_000,
    kind: 'LAPTOP_PART',
    targetDevice: 'LAPTOP',
    replacesPart: 'motherboard',
    reusable: false,
    description: 'Replacement power IC, fan & NVMe module to restore a broken laptop to 100%.',
  },
];

export function computeLaptopRepairFeeNaira(laptopBroken: boolean, laptopHealth: number): number {
  const safeHealth = Number.isFinite(laptopHealth) ? Math.max(0, Math.min(100, laptopHealth)) : 100;
  const missingHealth = Math.max(0, 100 - safeHealth);
  if (laptopBroken || safeHealth <= 0) {
    return Math.max(
      LAPTOP_REPAIR_MIN_FEE_NAIRA,
      Math.round(
        LAPTOP_REPAIR_MIN_FEE_NAIRA +
          (missingHealth / 100) * (LAPTOP_REPAIR_MAX_FEE_NAIRA - LAPTOP_REPAIR_MIN_FEE_NAIRA)
      )
    );
  }
  return Math.max(8_000, Math.round(missingHealth * 350));
}

export const CBC_STORE_CATALOG: CbcStoreProductSpec[] = [
  // Phones & Gadgets store inventory
  {
    id: 'gadget_eyefon_15',
    category: 'PHONES_GADGETS',
    name: 'UK-Used EyeFon 15 Pro',
    icon: '📱',
    wholesaleNaira: 420_000,
    retailNaira: 585_000,
    washCapacityUsd: 260,
    description: 'High-demand Computer Village flagship smartphone with strong resale margin.',
  },
  {
    id: 'gadget_sumsang_s24',
    category: 'PHONES_GADGETS',
    name: 'Sumsang S24 Ultra',
    icon: '📲',
    wholesaleNaira: 390_000,
    retailNaira: 540_000,
    washCapacityUsd: 240,
    description: 'Flagship Android seller with fast customer turnover.',
  },
  {
    id: 'gadget_sacbook_m3',
    category: 'PHONES_GADGETS',
    name: 'SacBook Pro M3 Workstation',
    icon: '💻',
    wholesaleNaira: 780_000,
    retailNaira: 1_050_000,
    washCapacityUsd: 480,
    description: 'Studio laptop resold to Island founders and Yaba engineers.',
  },
  {
    id: 'gadget_ps5_bundle',
    category: 'PHONES_GADGETS',
    name: 'PlayBox 5 Console Bundle',
    icon: '🎮',
    wholesaleNaira: 310_000,
    retailNaira: 435_000,
    washCapacityUsd: 195,
    description: 'Popular gaming hardware bundle in Surulere & Lekki lounges.',
  },
  // Furniture store inventory
  {
    id: 'furn_lshape_sectional',
    category: 'FURNITURE',
    name: 'Victoria Island L-Shape Sectional',
    icon: '🛋️',
    wholesaleNaira: 260_000,
    retailNaira: 375_000,
    washCapacityUsd: 180,
    description: 'Plush fabric parlor sectional built for Lekki & Ikoyi apartments.',
  },
  {
    id: 'furn_executive_desk',
    category: 'FURNITURE',
    name: 'Mahogany Executive Desk & Chair',
    icon: '🪑',
    wholesaleNaira: 180_000,
    retailNaira: 265_000,
    washCapacityUsd: 130,
    description: 'Commercial office desk suite for startups and corporate leases.',
  },
  {
    id: 'furn_king_bed_frame',
    category: 'FURNITURE',
    name: 'Royal Teak King Bed & Mattress',
    icon: '🛏️',
    wholesaleNaira: 340_000,
    retailNaira: 485_000,
    washCapacityUsd: 220,
    description: 'Heavy teak hotel-grade bedroom set ordered by short-lets.',
  },
  {
    id: 'furn_dining_6seat',
    category: 'FURNITURE',
    name: '6-Seater Marble Dining Set',
    icon: '🍽️',
    wholesaleNaira: 295_000,
    retailNaira: 420_000,
    washCapacityUsd: 200,
    description: 'Showroom centerpiece popular across Banana Island & GRA homes.',
  },
];

// 5 Office Spaces For Rent: strictly 3 on Island + 2 on Mainland
export const OFFICE_SPACES_FOR_RENT: OfficeSpaceSpec[] = [
  {
    id: 'office-mainland-ikeja-allen',
    name: 'Allen Avenue Tech Suite',
    shortName: 'Allen Office',
    district: 'Ikeja / Allen • Mainland',
    corridor: 'MAINLAND',
    x: -48,
    z: 1090,
    roadCenterX: 0,
    side: 'RIGHT',
    monthlyRentNaira: 180_000,
    deskCapacity: 3,
    accentHex: '#f59e0b',
    description: '3-desk Mainland commercial suite near Computer Village & Ikeja business strip.',
  },
  {
    id: 'office-mainland-yaba-sabo',
    name: 'Yaba Silicon Lofts',
    shortName: 'Yaba Office',
    district: 'Yaba / Sabo • Mainland',
    corridor: 'MAINLAND',
    x: 48,
    z: 3260,
    roadCenterX: 0,
    side: 'LEFT',
    monthlyRentNaira: 240_000,
    deskCapacity: 4,
    accentHex: '#10b981',
    description: '4-desk Mainland office next to UNILAG talent corridor & Yaba startups.',
  },
  {
    id: 'office-island-marina-cms',
    name: 'Marina Corporate Plaza',
    shortName: 'Marina Office',
    district: 'CMS / Marina • Island',
    corridor: 'ISLAND',
    x: 184,
    z: 5990,
    roadCenterX: 88,
    side: 'LEFT',
    monthlyRentNaira: 420_000,
    deskCapacity: 4,
    accentHex: '#0ea5e9',
    description: '4-desk Island financial district suite beside Crest & Central Marina towers.',
  },
  {
    id: 'office-island-vi-odeku',
    name: 'Adeola Odeku Glass Tower',
    shortName: 'VI Glass Office',
    district: 'Victoria Island • Island',
    corridor: 'ISLAND',
    x: 152,
    z: 6490,
    roadCenterX: 88,
    side: 'LEFT',
    monthlyRentNaira: 680_000,
    deskCapacity: 5,
    accentHex: '#8b5cf6',
    description: '5-desk Victoria Island corporate floor with executive boardroom & concierge.',
  },
  {
    id: 'office-island-lekki-admiralty',
    name: 'Admiralty Commercial Hub',
    shortName: 'Lekki Office',
    district: 'Lekki Phase 1 • Island',
    corridor: 'ISLAND',
    x: 26,
    z: 7520,
    roadCenterX: 88,
    side: 'RIGHT',
    monthlyRentNaira: 540_000,
    deskCapacity: 4,
    accentHex: '#ec4899',
    description: '4-desk Lekki Phase 1 showroom & back-office space with private parking.',
  },
];

export const OFFICE_NPC_CANDIDATES: OfficeNpcCandidateSpec[] = [
  {
    id: 'staff_tolu_sales',
    name: 'Tolu Adeyemi',
    role: 'Showroom Sales Lead',
    avatar: '👩🏾‍💼',
    specialty: 'SALES',
    dailySalaryNaira: 8_500,
    dailyRevenueBoostNaira: 28_000,
    dailyWashBonusUsd: 65,
    bio: 'Closes walk-in phone & furniture buyers fast across Lagos.',
  },
  {
    id: 'staff_chika_finance',
    name: 'Chika Nwosu',
    role: 'Corporate Accounts Clerk',
    avatar: '👨🏾‍💻',
    specialty: 'FINANCE',
    dailySalaryNaira: 11_000,
    dailyRevenueBoostNaira: 34_000,
    dailyWashBonusUsd: 110,
    bio: 'Reconciles CBC invoices and cleans crypto-to-retail settlements cleanly.',
  },
  {
    id: 'staff_segun_tech',
    name: 'Segun Okafor',
    role: 'Gadget QA & Repairs Tech',
    avatar: '🧑🏾‍🔧',
    specialty: 'TECH_OPS',
    dailySalaryNaira: 9_500,
    dailyRevenueBoostNaira: 31_000,
    dailyWashBonusUsd: 75,
    bio: 'Tests imported phones & laptops before retail handover.',
  },
  {
    id: 'staff_amina_logistics',
    name: 'Amina Bello',
    role: 'Dispatch & Fulfillment Coordinator',
    avatar: '👩🏾‍🚀',
    specialty: 'LOGISTICS',
    dailySalaryNaira: 9_000,
    dailyRevenueBoostNaira: 29_500,
    dailyWashBonusUsd: 80,
    bio: 'Schedules Mainland-to-Island deliveries for bulky furniture & boxes.',
  },
  {
    id: 'staff_femi_manager',
    name: 'Femi Balogun',
    role: 'Operations Manager',
    avatar: '👨🏾‍⚖️',
    specialty: 'FINANCE',
    dailySalaryNaira: 14_500,
    dailyRevenueBoostNaira: 48_000,
    dailyWashBonusUsd: 140,
    bio: 'Runs multi-branch inventory, payroll compliance & high-ticket clients.',
  },
];

export const JOPPERMANN_EXTRA_CANDIDATES: OfficeNpcCandidateSpec[] = [
  {
    id: 'jop_kemi_retail',
    name: 'Kemi Adewale',
    role: 'Retail & POS Store Manager',
    avatar: '👩🏾‍💼',
    specialty: 'SALES',
    dailySalaryNaira: 9_000,
    dailyRevenueBoostNaira: 32_000,
    dailyWashBonusUsd: 0,
    ninVerified: true,
    experienceYears: 5,
    locationPreference: 'Mainland & Balogun',
    skills: ['Inventory Auditing', 'Customer Conversion', 'POS Reconciliation'],
    recommendedFor: 'CBC Stores, Balogun Shop & Retail Outlets',
    source: 'JOPPERMANN',
    bio: 'Former Ikeja Mall supervisor with verified NIN and spotless 5-year retail inventory record.',
  },
  {
    id: 'jop_ibrahim_plant',
    name: 'Ibrahim Musa',
    role: 'Factory & Plant Operations Lead',
    avatar: '🧑🏾‍🏭',
    specialty: 'OPERATIONS',
    dailySalaryNaira: 12_500,
    dailyRevenueBoostNaira: 44_000,
    dailyWashBonusUsd: 0,
    ninVerified: true,
    experienceYears: 7,
    locationPreference: 'Mushin & Oshodi',
    skills: ['Production Line QA', 'Rikano Diesel Maintenance', 'Shift Scheduling'],
    recommendedFor: 'Pure Water Factory, Mama Put & Production Plants',
    source: 'JOPPERMANN',
    bio: 'Industrial shift supervisor experienced with sachet water packaging lines & 400kVA Lister plants.',
  },
  {
    id: 'jop_blessing_hospitality',
    name: 'Blessing Eze',
    role: 'Lounge & Catering Floor Supervisor',
    avatar: '👩🏾‍🍳',
    specialty: 'HOSPITALITY',
    dailySalaryNaira: 11_000,
    dailyRevenueBoostNaira: 38_500,
    dailyWashBonusUsd: 0,
    ninVerified: true,
    experienceYears: 6,
    locationPreference: 'Surulere & Lekki Phase 1',
    skills: ['VIP Table Service', 'Kitchen Cost Control', 'Event Bookings'],
    recommendedFor: 'Viewing Lounge, Mama Put & Lekki Night Lounge',
    source: 'JOPPERMANN',
    bio: 'Certified hospitality manager who eliminates bar shrinkage and boosts VIP guest spend.',
  },
  {
    id: 'jop_samuel_fleet',
    name: 'Samuel Danjuma',
    role: 'Fleet & Dispatch Controller',
    avatar: '👨🏾‍✈️',
    specialty: 'LOGISTICS',
    dailySalaryNaira: 10_500,
    dailyRevenueBoostNaira: 36_000,
    dailyWashBonusUsd: 0,
    ninVerified: true,
    experienceYears: 6,
    locationPreference: 'Allen / Ikeja & Apapa',
    skills: ['Rider Dispatch', 'Diesel Route Optimization', 'Waybill Tracking'],
    recommendedFor: 'Ikeja Dispatch Fleet, NAHCO Export & Offices',
    source: 'JOPPERMANN',
    bio: 'Tracks dispatch riders, container haulage & customs release paperwork without delays.',
  },
  {
    id: 'jop_yusuf_facility',
    name: 'Yusuf Lawal',
    role: 'Power & Lister Diesel Technician',
    avatar: '🧑🏾‍🔧',
    specialty: 'FACILITY',
    dailySalaryNaira: 10_000,
    dailyRevenueBoostNaira: 30_000,
    dailyWashBonusUsd: 0,
    ninVerified: true,
    experienceYears: 8,
    locationPreference: 'All Lagos Corridors',
    skills: ['Rikano 400kVA Care', 'ATS Changeover', 'Electrical Safety'],
    recommendedFor: 'Offices, Factories & Dealerships with Generators',
    source: 'JOPPERMANN',
    bio: 'Keeps commercial Lister diesel generators, changeover switches, and cold storage running smoothly.',
  },
  {
    id: 'jop_chioma_cpa',
    name: 'Chioma Okafor (ICAN)',
    role: 'Chartered Tax & Audit Accountant',
    avatar: '👩🏾‍⚖️',
    specialty: 'FINANCE',
    dailySalaryNaira: 15_000,
    dailyRevenueBoostNaira: 52_000,
    dailyWashBonusUsd: 95,
    ninVerified: true,
    experienceYears: 9,
    locationPreference: 'VI & Marina',
    skills: ['FIRS/LIRS Filing', 'Corporate Treasury', 'Payroll Audits'],
    recommendedFor: 'CBC Companies, Island Dealership & VI Offices',
    source: 'JOPPERMANN',
    bio: 'ICAN-certified accountant who structures clean books, company bank inflows & tax filings.',
  },
  {
    id: 'jop_emeka_auto',
    name: 'Emeka Nwachukwu',
    role: 'Luxury Auto Sales Executive',
    avatar: '👨🏾‍💼',
    specialty: 'SALES',
    dailySalaryNaira: 13_500,
    dailyRevenueBoostNaira: 46_500,
    dailyWashBonusUsd: 0,
    ninVerified: true,
    experienceYears: 7,
    locationPreference: 'Lekki & Ikoyi',
    skills: ['Luxury Lot Closings', 'Inspection Valuation', 'VIP Client Desk'],
    recommendedFor: 'Island Car Dealership & Corporate Showrooms',
    source: 'JOPPERMANN',
    bio: 'Closes Tokunbo SUVs and clean sedans with verified documentation and repeat Island buyers.',
  },
  {
    id: 'jop_david_security',
    name: 'Sgt. David Bello (Rtd.)',
    role: 'Head of Premises & Asset Security',
    avatar: '💂🏾‍♂️',
    specialty: 'SECURITY',
    dailySalaryNaira: 9_500,
    dailyRevenueBoostNaira: 29_000,
    dailyWashBonusUsd: 0,
    ninVerified: true,
    experienceYears: 11,
    locationPreference: 'All Lagos Corridors',
    skills: ['Access Control', 'Cargo Escort', 'Diesel Tank Monitoring'],
    recommendedFor: 'All Stores, Warehouses, Lounges & Dealerships',
    source: 'JOPPERMANN',
    bio: 'Prevents inventory pilferage, monitors diesel reserves & secures late-night cash collections.',
  },
  {
    id: 'jop_tobi_supply',
    name: 'Tobi Adebayo',
    role: 'Apapa Port & Supply Chain Lead',
    avatar: '📦',
    specialty: 'LOGISTICS',
    dailySalaryNaira: 11_000,
    dailyRevenueBoostNaira: 34_000,
    dailyWashBonusUsd: 0,
    ninVerified: true,
    experienceYears: 7,
    locationPreference: 'Apapa / Victoria Island',
    skills: ['Port Clearance', 'Warehouse Stocking', 'Vendor Dispatch'],
    recommendedFor: 'Ramazon Resellers & Import Offices',
    source: 'JOPPERMANN',
    bio: 'Fast-tracks Ramazon port container offloading straight into office & store stockrooms.',
  },
  {
    id: 'jop_amaka_growth',
    name: 'Amaka Nwosu',
    role: 'Digital Growth & Ad Strategist',
    avatar: '📣',
    specialty: 'MARKETING',
    dailySalaryNaira: 12_500,
    dailyRevenueBoostNaira: 38_000,
    dailyWashBonusUsd: 0,
    ninVerified: true,
    experienceYears: 6,
    locationPreference: 'Lekki Phase 1 / Ikeja',
    skills: ['TundeHeadbutt Ads', 'YTube Funnels', 'Customer Retention'],
    recommendedFor: 'Retail Stores, Creator+ & Dealerships',
    source: 'JOPPERMANN',
    bio: 'Runs high-ROAS Lagos ad campaigns that keep walk-in customers queuing daily.',
  },
  {
    id: 'jop_sadiq_audit',
    name: 'Sadiq Abdullahi (ICAN)',
    role: 'Corporate Compliance Accountant',
    avatar: '🧾',
    specialty: 'FINANCE',
    dailySalaryNaira: 15_000,
    dailyRevenueBoostNaira: 42_000,
    dailyWashBonusUsd: 180,
    ninVerified: true,
    experienceYears: 9,
    locationPreference: 'Ikoyi / Broad Street',
    skills: ['LFCC Audit Shield', 'NIBSS Reconciliation', 'Tax Optimization'],
    recommendedFor: 'High-Volume Offices & Holding Cos',
    source: 'JOPPERMANN',
    bio: 'Keeps bank memos spotless and protects high-turnover companies from LFCC flags.',
  },
  {
    id: 'jop_ngozi_tech',
    name: 'Ngozi Eze',
    role: 'IT Systems & Fiber Ops Engineer',
    avatar: '🖥️',
    specialty: 'TECH',
    dailySalaryNaira: 13_500,
    dailyRevenueBoostNaira: 36_000,
    dailyWashBonusUsd: 240,
    ninVerified: true,
    experienceYears: 8,
    locationPreference: 'Yaba / VI',
    skills: ['Moonlink Dish Ops', 'Server Uptime', 'POS Networking'],
    recommendedFor: 'Tech Offices, Repair Shops & Mining Hubs',
    source: 'JOPPERMANN',
    bio: 'Eliminates downtime on office servers, broadband routers, and POS terminals.',
  },
];

export const ALL_WORKER_CANDIDATES: OfficeNpcCandidateSpec[] = [
  ...OFFICE_NPC_CANDIDATES.map((c) => ({
    ...c,
    ninVerified: true,
    experienceYears: 4,
    locationPreference: 'Lagos Mainland / Island',
    skills: [c.specialty.replace('_', ' '), 'Verified Payroll'],
    recommendedFor: 'Leased Offices & CBC Companies',
    source: 'OFFICE' as const,
  })),
  ...JOPPERMANN_EXTRA_CANDIDATES,
];

export const PUMP_DELIVERY_TRIP_FEE_NAIRA = 150_000;

export interface PumpFuelProductSpec {
  kind: PumpFuelKind;
  name: string;
  shortLabel: string;
  pricePerLiterNaira: number;
  badge: string;
  accent: string;
  description: string;
}

export const PUMP_FUEL_PRODUCTS: Record<PumpFuelKind, PumpFuelProductSpec> = {
  DIESEL: {
    kind: 'DIESEL',
    name: 'AGO Automotive & Lister Diesel',
    shortLabel: 'Diesel (AGO)',
    pricePerLiterNaira: 1_350,
    badge: 'FOR RIKANO GEN & TRUCKS',
    accent: 'from-amber-600 to-orange-700',
    description: 'Clean low-sulfur diesel delivered to your Rikano 250kVA / 400kVA Lister tanks or diesel trucks.',
  },
  FUEL: {
    kind: 'FUEL',
    name: 'PMS Petrol / Motor Spirit',
    shortLabel: 'Fuel / Petrol (PMS)',
    pricePerLiterNaira: 1_050,
    badge: 'FOR CARS, PETROL GEN & KEGS',
    accent: 'from-emerald-600 to-teal-700',
    description: 'Doorstep petrol delivery in liters or gallons straight to your vehicle, petrol gen, or jerrycans.',
  },
  GAS: {
    kind: 'GAS',
    name: 'LPG Cooking Gas Bulk Delivery',
    shortLabel: 'Cooking Gas (LPG)',
    pricePerLiterNaira: 780,
    badge: 'FOR HOME KITCHEN & CYLINDERS',
    accent: 'from-sky-500 to-indigo-700',
    description: 'Metered LPG cooking gas delivery billed by liter or gallon (~1.96L per 1kg LPG cylinder).',
  },
};

export const UNILAG_DEGREES: UnilagDegreeSpec[] = [
  {
    id: 'COMPUTER_SCIENCE',
    title: 'B.Sc Computer Science',
    faculty: 'Faculty of Science · Tech Track',
    careerTitle: 'Senior Software Engineer (Yaba / VI)',
    icon: '💻',
    tuitionNaira: 85_000,
    studySessionsRequired: 4,
    studyFeePerSessionNaira: 12_000,
    shiftPayoutNaira: 95_000,
    dailySalaryNaira: 42_000,
    credReward: 120,
    description: 'Master full-stack systems & fintech infrastructure for high-paying legit tech shifts.',
  },
  {
    id: 'FINANCE',
    title: 'B.Sc Finance & Banking',
    faculty: 'Faculty of Management Sciences',
    careerTitle: 'Investment & Corporate Banker (Marina / VI)',
    icon: '🏦',
    tuitionNaira: 95_000,
    studySessionsRequired: 4,
    studyFeePerSessionNaira: 14_000,
    shiftPayoutNaira: 110_000,
    dailySalaryNaira: 48_000,
    credReward: 130,
    description: 'Corporate treasury, FX desk operations & commercial bank advisory careers.',
  },
  {
    id: 'LAW',
    title: 'LL.B Law (Lagos Bar)',
    faculty: 'Faculty of Law · Akoka',
    careerTitle: 'Corporate & Maritime Counsel',
    icon: '⚖️',
    tuitionNaira: 120_000,
    studySessionsRequired: 5,
    studyFeePerSessionNaira: 16_000,
    shiftPayoutNaira: 135_000,
    dailySalaryNaira: 58_000,
    credReward: 150,
    description: 'Represent corporations across Marina chambers, contracts & maritime disputes.',
  },
  {
    id: 'PILOT',
    title: 'Aviation & Commercial Pilot License',
    faculty: 'UNILAG Aviation & MMIA Flight School',
    careerTitle: 'Lagoona Air Commercial Captain',
    icon: '✈️',
    tuitionNaira: 220_000,
    studySessionsRequired: 6,
    studyFeePerSessionNaira: 25_000,
    shiftPayoutNaira: 210_000,
    dailySalaryNaira: 85_000,
    credReward: 220,
    description: 'Qualify as a commercial airline captain flying domestic & West African routes.',
  },
  {
    id: 'DOCTOR',
    title: 'MBBS Medicine & Surgery (CMUL)',
    faculty: 'College of Medicine · UNILAG',
    careerTitle: 'Consultant Medical Officer',
    icon: '🩺',
    tuitionNaira: 180_000,
    studySessionsRequired: 6,
    studyFeePerSessionNaira: 20_000,
    shiftPayoutNaira: 175_000,
    dailySalaryNaira: 72_000,
    credReward: 200,
    description: 'Earn your medical degree to run hospital shifts & executive health clinics.',
  },
];

export const UNILAG_DEGREE_MAP: Record<UnilagDegreeId, UnilagDegreeSpec> = Object.fromEntries(
  UNILAG_DEGREES.map((d) => [d.id, d])
) as Record<UnilagDegreeId, UnilagDegreeSpec>;

// ── RAREBNB BILLING MODE, PHONE ROOTING, DARKWEB DEALS, HOTSPOTS & AHMEDA KINGPIN ──

export function getRareBnbBillingMode(
  houseId: string,
  unitType?: string
): 'PER_NIGHT' | 'MONTHLY' {
  if (houseId === 'LEKKI_DUPLEX' || houseId === 'IKOYI_DUPLEX') {
    return 'MONTHLY';
  }
  if (houseId === 'APARTMENTS_2004' && (unitType === '3BED' || unitType === '4BED')) {
    return 'MONTHLY';
  }
  return 'PER_NIGHT';
}

export const PHONE_ROOT_COST_NAIRA = 20_000;
export const INSIDER_STOCK_TIP_COST_NAIRA = 45_000;
export const INSIDER_STOCK_ACCURACY = 0.70;

export const AHMEDA_KINGPIN_INFO = {
  id: 'npc-ahmeda-kingpin',
  name: 'Ahmeda (Island Drug Kingpin)',
  district: 'Marina / VI Dockland Backroom · Lagos Island',
  x: 132.0,
  z: 6260,
  wholesaleMultiplier: 0.62, // 38% bulk discount vs full corner/retail price, zero street heat
  kushBulkRatePerGramNaira: 850, // vs ₦1,200–₦2,000 retail corner price
} as const;

export interface DrugBuyerHotspotSpec {
  id: string;
  name: string;
  district: string;
  x: number;
  z: number;
  hotDrugs: DrugItemId[];
  priceMultiplier: number;
  heatGain: number;
  crowdTag: string;
  description: string;
}

export const DRUG_BUYER_HOTSPOTS: DrugBuyerHotspotSpec[] = [
  {
    id: 'hotspot-vi-admiralty',
    name: 'Victoria Island Penthouse Strip',
    district: 'Adeola Odeku / VI · Island',
    x: 112,
    z: 6360,
    hotDrugs: ['COKE_BRICK', 'COLOS_VIAL', 'ICE_CRYS_PACK'],
    priceMultiplier: 1.42,
    heatGain: 14,
    crowdTag: 'HIGH-ROLLER CLUBBERS (+42%)',
    description: 'Late-night penthouse buyers paying 1.42× street value for Pure Bricks, Colos & Ice.',
  },
  {
    id: 'hotspot-lekki-muilox',
    name: 'Lekki Phase 1 Back-Alley VIP',
    district: 'Admiralty / Lekki · Island',
    x: 124,
    z: 7490,
    hotDrugs: ['LOUD_PACK', 'COLOS_VIAL'],
    priceMultiplier: 1.34,
    heatGain: 11,
    crowdTag: 'CALI LOUD & COLOS (+34%)',
    description: 'Young Island creatives & lounge regulars paying top Naira for Loud packs & Colos.',
  },
  {
    id: 'hotspot-yaba-campus',
    name: 'Yaba / Akoka Night Corner',
    district: 'Yaba / Sabo · Mainland',
    x: -18,
    z: 3310,
    hotDrugs: ['SKUNK_WRAP', 'TRAMADOL_STRIP', 'LOUD_PACK'],
    priceMultiplier: 1.28,
    heatGain: 8,
    crowdTag: 'FAST TURNOVER (+28%)',
    description: 'Busy Mainland student & nightlife belt snapping up Skunk, Tramadol & Loud fast.',
  },
  {
    id: 'hotspot-oshodi-underbridge',
    name: 'Oshodi Motor Park Shadows',
    district: 'Oshodi · Mainland',
    x: -20,
    z: 1920,
    hotDrugs: ['SKUNK_WRAP', 'TRAMADOL_STRIP'],
    priceMultiplier: 1.24,
    heatGain: 7,
    crowdTag: 'HIGH VOLUME (+24%)',
    description: '24-hour transport hub buying Red Devils & Skunk wraps nonstop.',
  },
  {
    id: 'hotspot-ikoyi-bridge',
    name: 'Ikoyi Bourdillon Marina Jetty',
    district: 'Ikoyi Waterfront · Island',
    x: 118,
    z: 6680,
    hotDrugs: ['COKE_BRICK', 'ICE_CRYS_PACK'],
    priceMultiplier: 1.45,
    heatGain: 15,
    crowdTag: 'WHALE BUYERS (+45%)',
    description: 'Discreet yacht-club buyers paying maximum markup for Bricks & Ice.',
  },
];

export interface DarkwebIllegalDealSpec {
  id: string;
  title: string;
  category: 'DRUG_LOT' | 'KUSH_BALE' | 'COOL_HEAT' | 'SALVAGE_CRATE';
  costNaira: number;
  badge: string;
  heatGain: number;
  drugBundle?: Partial<Record<DrugItemId, number>>;
  kushGramsGain?: number;
  cashPayoutRange?: [number, number];
  heatReduction?: number;
  description: string;
}

export const DARKWEB_ILLEGAL_DEALS: DarkwebIllegalDealSpec[] = [
  {
    id: 'dw-deal-skunk-trama-crate',
    title: 'Mushin Night Runner Wholesale Crate',
    category: 'DRUG_LOT',
    costNaira: 68_000,
    badge: '40% BELOW STREET',
    heatGain: 8,
    drugBundle: { SKUNK_WRAP: 5, TRAMADOL_STRIP: 3 },
    description: 'Encrypted dead-drop of 5× Skunk + 3× Tramadol at deep wholesale. Sell to Ahmeda for fast clean profit or push hotspots.',
  },
  {
    id: 'dw-deal-kush-bale',
    title: '50g Compressed Kush Alley Bale',
    category: 'KUSH_BALE',
    costNaira: 18_500,
    badge: '₦370/G WHOLESALE',
    heatGain: 6,
    kushGramsGain: 50,
    description: 'Adds +50g Kush straight to your hidden stash. Offload bulk to Ahmeda (₦850/g) or flip at corners (₦1,200–₦2,000/g).',
  },
  {
    id: 'dw-deal-loud-colos-drop',
    title: 'Tin Can Container Loud & Colos Parcel',
    category: 'DRUG_LOT',
    costNaira: 175_000,
    badge: 'HIGH MARGIN STASH',
    heatGain: 14,
    drugBundle: { LOUD_PACK: 4, COLOS_VIAL: 2 },
    description: 'Smuggled 4× Cali Loud + 2× Colos Vials. Huge street hotspot upside — or dump instantly to Ahmeda at wholesale.',
  },
  {
    id: 'dw-deal-coke-ice-syndicate',
    title: 'Off-Manifest Dockside VIP Brick',
    category: 'DRUG_LOT',
    costNaira: 295_000,
    badge: 'KINGPIN GRADE',
    heatGain: 18,
    drugBundle: { ICE_CRYS_PACK: 2, COKE_BRICK: 1 },
    description: 'Heavy dockside lot (2× Ice + 1× Pure Brick). High NDLAE patrol risk — move quickly to VI/Ikoyi hotspots or Ahmeda.',
  },
  {
    id: 'dw-deal-bribe-scrub',
    title: 'Dirty Plate & Checkpoint Burner Scrub',
    category: 'COOL_HEAT',
    costNaira: 55_000,
    badge: '-35 HEAT',
    heatGain: 0,
    heatReduction: 35,
    description: 'Encrypted fixer clears your plates from patrol logs, wiping -35% Street Heat immediately.',
  },
];

export interface AutoPartCatalogSpec {
  id: string;
  name: string;
  icon: string;
  localPriceNaira: number;
  importCostNaira: number;
  importClearingFeeNaira: number;
  desc: string;
}

export const AUTO_PART_IMPORT_CATALOG: AutoPartCatalogSpec[] = [
  {
    id: 'ENGINE_BLOCK',
    name: 'Tokunbo Complete Engine Block',
    icon: '🔧',
    localPriceNaira: 680_000,
    importCostNaira: 420_000,
    importClearingFeeNaira: 95_000,
    desc: 'Replaces missing or seized engine block on accidented/salvage cars.',
  },
  ...MECHANIC_REPAIR_PARTS.map((p) => ({
    id: p.id,
    name: p.name,
    icon: p.icon,
    localPriceNaira: p.priceNaira,
    importCostNaira: Math.round(p.priceNaira * 0.62),
    importClearingFeeNaira: Math.round(p.priceNaira * 0.16),
    desc: p.desc,
  })),
];

export const AUTO_PART_IMPORT_MAP: Record<string, AutoPartCatalogSpec> = Object.fromEntries(
  AUTO_PART_IMPORT_CATALOG.map((p) => [p.id, p])
);

export const ISLAND_CAR_DEALERSHIP_CONFIG = {
  defaultName: 'Eko Island Motors',
  district: 'Adeola Odeku / VI · Lagos Island',
  buyPriceNaira: 300_000_000,
  monthlyRentNaira: 3_000_000,
  rentCycleDays: 30,
  mechanicRepairDays: 7,
  npcImportDeadlineDays: 30,
  towToGarageFeeNaira: 45_000,
  towToMechanicFeeNaira: 55_000,
  towToDealershipFeeNaira: 75_000,
  towPortToGarageFee: 45_000,
  towPortToMechanicFee: 55_000,
  towPortToDealershipFee: 75_000,
  location: {
    id: 'landmark-island-auto-pavilion',
    name: 'Victoria Island Auto Dealership Row',
    district: 'Adeola Odeku / VI · Lagos Island',
    x: 112,
    z: 6180,
  },
} as const;

export interface DealershipUpsellOption {
  id: string;
  label: string;
  priceNaira: number;
  priceBoostPercent: number;
  patienceCost: number;
  desc: string;
}

export const DEALERSHIP_UPSELL_OPTIONS: DealershipUpsellOption[] = [
  {
    id: 'CERAMIC_COAT',
    label: 'Nano Ceramic Gloss Coat',
    priceNaira: 450_000,
    priceBoostPercent: 8,
    patienceCost: 12,
    desc: 'Showroom ceramic finish (+₦450k deal value).',
  },
  {
    id: 'EXTENDED_WARRANTY',
    label: '1-Year Drivetrain Warranty',
    priceNaira: 650_000,
    priceBoostPercent: 10,
    patienceCost: 16,
    desc: 'Dealer guarantee on engine & gearbox (+₦650k deal value).',
  },
  {
    id: 'ARMORED_TINT',
    label: 'VIP Ceramic Tint & GPS Tracker',
    priceNaira: 380_000,
    priceBoostPercent: 7,
    patienceCost: 11,
    desc: 'Privacy film & Island anti-theft telemetry (+₦380k deal value).',
  },
  {
    id: 'CHAUFFEUR_DELIVERY',
    label: 'White-Glove Island Delivery',
    priceNaira: 250_000,
    priceBoostPercent: 5,
    patienceCost: 8,
    desc: 'Enclosed flatbed drop to Ikoyi/VI residence (+₦250k deal value).',
  },
];

export interface WeeklyBusinessAdPackage {
  id: string;
  channel: BusinessAdChannel;
  name: string;
  tierName: string;
  weeklyCostNaira: number;
  salesBoostPercent: number;
  dailyRevenueBonusNaira: number;
  description: string;
}

export const WEEKLY_BUSINESS_AD_PACKAGES: WeeklyBusinessAdPackage[] = [
  {
    id: 'radio-drive-spot',
    channel: 'RADIO',
    name: 'Lagos Radio Morning Spot (7d)',
    tierName: 'Lagos Radio Morning Spot (7d)',
    weeklyCostNaira: 120_000,
    salesBoostPercent: 25,
    dailyRevenueBonusNaira: 35_000,
    description: '7-day FM commute shoutouts (+25% customer flow & +₦35k/day sales lift).',
  },
  {
    id: 'radio-prime-takeover',
    channel: 'RADIO',
    name: 'Prime Drive-Time Radio Jingle (7d)',
    tierName: 'Prime Drive-Time Radio Jingle (7d)',
    weeklyCostNaira: 280_000,
    salesBoostPercent: 40,
    dailyRevenueBonusNaira: 85_000,
    description: '7-day Wazobia/Beat FM rush-hour campaign (+40% buyers & +₦85k/day lift).',
  },
  {
    id: 'influencer-street-reel',
    channel: 'INFLUENCER',
    name: 'Lagos Lifestyle Influencer Reel (7d)',
    tierName: 'Lagos Lifestyle Influencer Reel (7d)',
    weeklyCostNaira: 180_000,
    salesBoostPercent: 35,
    dailyRevenueBonusNaira: 55_000,
    description: '7-day TundeHeadbutt & street creator promos (+35% sales & VIP leads).',
  },
  {
    id: 'influencer-island-mega',
    channel: 'INFLUENCER',
    name: 'Island Celebrity & Auto Creator Pack (7d)',
    tierName: 'Island Celebrity & Auto Creator Pack (7d)',
    weeklyCostNaira: 450_000,
    salesBoostPercent: 60,
    dailyRevenueBonusNaira: 140_000,
    description: '7-day Island luxury takeover (+60% high-spender inquiries & +₦140k/day lift).',
  },
];

export const NPC_IMPORT_BUYER_POOL = [
  { name: 'Chief Adewale "Oil Baron" Balogun', role: 'Oil & Gas Tycoon', avatar: '🎩', isHighSpender: true, toleranceMin: 1.24, toleranceMax: 1.38 },
  { name: 'Folake "Ikoyi Estates" Williams', role: 'Real Estate Mogul', avatar: '💎', isHighSpender: true, toleranceMin: 1.18, toleranceMax: 1.32 },
  { name: 'Emeka "Tech Founder" Okafor', role: 'Fintech CEO', avatar: '🕶️', isHighSpender: true, toleranceMin: 1.16, toleranceMax: 1.29 },
  { name: 'Alhaji Musa "Port Magnate" Danjuma', role: 'Maritime Executive', avatar: '💼', isHighSpender: true, toleranceMin: 1.25, toleranceMax: 1.40 },
  { name: 'Tobi "Lekki Penthouse" Adeyemi', role: 'Entertainment Promoter', avatar: '🥂', isHighSpender: false, toleranceMin: 1.10, toleranceMax: 1.22 },
  { name: 'Dr. Chinedu "VI Clinic" Nwosu', role: 'Private Surgeon', avatar: '🩺', isHighSpender: true, toleranceMin: 1.17, toleranceMax: 1.30 },
] as const;

export const IMPORT_LICENSE_CONFIG = {
  costNaira: 200_000_000,
  title: 'Federal Import Agent License',
  badge: 'LICENSED AGENT (-12%)',
  carDiscountRate: 0.12, // 12% off Cars, Salvage, Parts, and Engines
  goodsDiscountRate: 0.12, // 12% off Goods Containers
  clearingFeeDiscountRate: 0.12, // 12% off Apapa Port Customs Clearing Fees
  ramazonAgentDiscountRate: 0.12, // 12% off Ramazon USD wholesale prices
} as const;

export function getImportOrderPricing(
  baseCostNaira: number,
  baseClearingNaira: number,
  kind: 'VEHICLE' | 'GOODS' | 'ENGINE' | 'PART',
  hasImportLicense: boolean
): {
  finalCostNaira: number;
  finalClearingNaira: number;
  savedNaira: number;
  discountPercent: number;
  isAgentPrice: boolean;
} {
  const safeBaseCost = Math.max(0, Math.round(baseCostNaira));
  const safeBaseClear = Math.max(0, Math.round(baseClearingNaira));
  if (!hasImportLicense) {
    return {
      finalCostNaira: safeBaseCost,
      finalClearingNaira: safeBaseClear,
      savedNaira: 0,
      discountPercent: 0,
      isAgentPrice: false,
    };
  }
  const rate =
    kind === 'GOODS'
      ? IMPORT_LICENSE_CONFIG.goodsDiscountRate
      : IMPORT_LICENSE_CONFIG.carDiscountRate;
  const finalCostNaira = Math.max(
    10_000,
    Math.round((safeBaseCost * (1 - rate)) / 5_000) * 5_000
  );
  const finalClearingNaira = Math.max(
    10_000,
    Math.round((safeBaseClear * (1 - IMPORT_LICENSE_CONFIG.clearingFeeDiscountRate)) / 5_000) * 5_000
  );
  const savedNaira = Math.max(0, safeBaseCost - finalCostNaira + (safeBaseClear - finalClearingNaira));
  return {
    finalCostNaira,
    finalClearingNaira,
    savedNaira,
    discountPercent: Math.round(rate * 100),
    isAgentPrice: true,
  };
}

// ── APAPA MARITIME FREIGHT SHIPS & BULK PORT INDUSTRY ──

export interface FreightShipSpec {
  tierId: FreightShipTierId;
  name: string;
  shortName: string;
  icon: string;
  containerCapacity: number;
  priceNaira: number;
  transitDays: number;
  portFeeNaira: number;
  charterPayoutNaira: number;
  description: string;
}

export const FREIGHT_SHIP_CATALOG: FreightShipSpec[] = [
  {
    tierId: 'SHIP_SMALL_10',
    name: 'MV Eko Coastal Feeder (10 Containers)',
    shortName: '10-Container Feeder',
    icon: '🚢',
    containerCapacity: 10,
    priceNaira: 950_000_000,
    transitDays: 1,
    portFeeNaira: 0,
    charterPayoutNaira: 48_000_000,
    description:
      '₦950M commercial feeder vessel carrying up to 10 containers per voyage. Waives Apapa port & clearing fees on your imports.',
  },
  {
    tierId: 'SHIP_MEDIUM_20',
    name: 'MV Apapa Panamax Carrier (20 Containers)',
    shortName: '20-Container Panamax',
    icon: '⛴️',
    containerCapacity: 20,
    priceNaira: 2_000_000_000,
    transitDays: 1,
    portFeeNaira: 0,
    charterPayoutNaira: 120_000_000,
    description:
      '₦2B deep-water freighter with 20-container capacity for high-volume vehicle lots, industrial crates, and ₦120M West African charters.',
  },
  {
    tierId: 'SHIP_LARGE_30',
    name: 'MV Atlantic Mega-Carrier (30 Containers)',
    shortName: '30-Container Mega-Ship',
    icon: '🛳️',
    containerCapacity: 30,
    priceNaira: 5_000_000_000,
    transitDays: 1,
    portFeeNaira: 0,
    charterPayoutNaira: 265_000_000,
    description:
      '₦5B flagship ocean liner dominating Apapa Wharf with 30 containers per trip, zero port fees, and ₦265M mega-charter contracts.',
  },
];

export const FREIGHT_SHIP_MAP: Record<FreightShipTierId, FreightShipSpec> = Object.fromEntries(
  FREIGHT_SHIP_CATALOG.map((s) => [s.tierId, s])
) as Record<FreightShipTierId, FreightShipSpec>;

export interface ApapaBulkCargoSpec {
  id: string;
  title: string;
  icon: string;
  costPerContainerNaira: number;
  revenuePerContainerNaira: number;
  buyerLabel: string;
  description: string;
}

export const APAPA_BULK_CARGO_TIERS: ApapaBulkCargoSpec[] = [
  {
    id: 'bulk-autoparts-syndicate',
    title: 'Ladipo OEM Engines & Gearbox Containers',
    icon: '⚙️',
    costPerContainerNaira: 9_000_000,
    revenuePerContainerNaira: 15_000_000,
    buyerLabel: 'Ladipo Heavy Auto Syndicate',
    description: 'High-turnover container loads of tokunbo engines & parts sold straight off the Apapa quay (+₦6M net/container).',
  },
  {
    id: 'bulk-electronics-otigba',
    title: 'Computer Village Smart Devices & Laptops',
    icon: '📱',
    costPerContainerNaira: 14_000_000,
    revenuePerContainerNaira: 23_500_000,
    buyerLabel: 'Otigba Wholesale Tech Consortium',
    description: 'Factory-sealed electronics cartons offloaded directly to Ikeja distributors (+₦9.5M net/container).',
  },
  {
    id: 'bulk-solar-energy-banks',
    title: 'Ikoyi / Lekki Hybrid Solar & Lithium Banks',
    icon: '🔋',
    costPerContainerNaira: 20_000_000,
    revenuePerContainerNaira: 33_500_000,
    buyerLabel: 'Victoria Island Estate Power Grid',
    description: 'Estate-grade inverter & lithium battery containers (+₦13.5M net/container with zero customs fee on own ship).',
  },
  {
    id: 'bulk-industrial-polymers',
    title: 'Bangote Epe Refinery Heavy Steel & Polymers',
    icon: '🛢️',
    costPerContainerNaira: 35_000_000,
    revenuePerContainerNaira: 58_000_000,
    buyerLabel: 'Bangote Industrial Supply Desk',
    description: 'Billionaire-scale refinery machinery & chemical polymer containers (+₦23M net/container — up to ₦690M net on a 30c ship).',
  },
];

export interface ImportedHomeUseEffect {
  storageId: string;
  title: string;
  actionLabel: string;
  summary: string;
  propKind: ImportedPropVisualKind;
  funGain: number;
  energyGain: number;
  socialGain: number;
  streetCredGain: number;
  solarChargeBoost: number;
  heatCool: number;
  cooldownDays: number;
}

export function getImportedItemHomeEffect(storageId: string): ImportedHomeUseEffect {
  const id = String(storageId || '');
  if (id.includes('eyefon_18_ultra')) {
    return {
      storageId: id,
      title: 'EyeFon 18 Ultra',
      actionLabel: 'Shoot 4K Reels & Socials',
      summary: '+26 Fun · +18 Social · +2 Street Cred',
      propKind: 'PHONE',
      funGain: 26,
      energyGain: 0,
      socialGain: 18,
      streetCredGain: 2,
      solarChargeBoost: 0,
      heatCool: 0,
      cooldownDays: 1,
    };
  }
  if (id.includes('sacbook_air')) {
    return {
      storageId: id,
      title: 'SacBook Air M4',
      actionLabel: 'Trade Markets & Edit Media',
      summary: '+24 Fun · +12 Social · +2 Street Cred',
      propKind: 'LAPTOP',
      funGain: 24,
      energyGain: 4,
      socialGain: 12,
      streetCredGain: 2,
      solarChargeBoost: 0,
      heatCool: 0,
      cooldownDays: 1,
    };
  }
  if (id.includes('pro_pc_workstation')) {
    return {
      storageId: id,
      title: 'Pro PC Rig (RTX Studio)',
      actionLabel: '4K Gaming & Render Session',
      summary: '+38 Fun · +10 Social · +3 Street Cred',
      propKind: 'PC_RIG',
      funGain: 38,
      energyGain: 0,
      socialGain: 10,
      streetCredGain: 3,
      solarChargeBoost: 0,
      heatCool: 0,
      cooldownDays: 1,
    };
  }
  if (id.includes('eyeped_pro')) {
    return {
      storageId: id,
      title: 'EyePed Pro Tablet',
      actionLabel: 'Stream Afrobeats & Sketch',
      summary: '+25 Fun · +14 Social',
      propKind: 'TABLET',
      funGain: 25,
      energyGain: 6,
      socialGain: 14,
      streetCredGain: 1,
      solarChargeBoost: 0,
      heatCool: 0,
      cooldownDays: 1,
    };
  }
  if (id.includes('visiony_vr')) {
    return {
      storageId: id,
      title: 'Visiony Smart Glasses VR',
      actionLabel: 'Enter Spatial VR Lounge',
      summary: '+44 Fun · +16 Social · -5 Heat',
      propKind: 'VR',
      funGain: 44,
      energyGain: 5,
      socialGain: 16,
      streetCredGain: 2,
      solarChargeBoost: 0,
      heatCool: 5,
      cooldownDays: 1,
    };
  }
  if (id.includes('mji_drone')) {
    return {
      storageId: id,
      title: 'MJI Cinema Camera Drone',
      actionLabel: 'Fly Rooftop Lagos Drone',
      summary: '+34 Fun · +14 Social · +3 Street Cred',
      propKind: 'DRONE',
      funGain: 34,
      energyGain: 0,
      socialGain: 14,
      streetCredGain: 3,
      solarChargeBoost: 0,
      heatCool: 0,
      cooldownDays: 1,
    };
  }
  if (id.includes('aura_luxury_pack')) {
    return {
      storageId: id,
      title: 'Aura Watch & Sneakers Pack',
      actionLabel: 'Rock Designer Drip',
      summary: '+20 Fun · +22 Social · +5 Street Cred',
      propKind: 'WATCH_SNEAKERS',
      funGain: 20,
      energyGain: 4,
      socialGain: 22,
      streetCredGain: 5,
      solarChargeBoost: 0,
      heatCool: 4,
      cooldownDays: 1,
    };
  }
  if (
    id.includes('hybrid_solar_pack') ||
    id.includes('solar_panel_400w') ||
    id.includes('tubular_battery_220ah') ||
    id.includes('hybrid_inverter_5kva')
  ) {
    return {
      storageId: id,
      title: 'Imported Solar & Battery Pack',
      actionLabel: 'Boost Home Inverter Bank',
      summary: '+40% Home Solar Charge · +12 Energy',
      propKind: 'SOLAR_BATTERY',
      funGain: 8,
      energyGain: 12,
      socialGain: 4,
      streetCredGain: 2,
      solarChargeBoost: 40,
      heatCool: 0,
      cooldownDays: 1,
    };
  }
  if (id.includes('l_shape_sofa')) {
    return {
      storageId: id,
      title: 'Turkish L-Shape Sofa',
      actionLabel: 'Lounge & Power Nap',
      summary: '+28 Energy · +18 Fun',
      propKind: 'SOFA',
      funGain: 18,
      energyGain: 28,
      socialGain: 8,
      streetCredGain: 2,
      solarChargeBoost: 0,
      heatCool: 0,
      cooldownDays: 1,
    };
  }
  if (id.includes('royal_wardrobe_set')) {
    return {
      storageId: id,
      title: '3-Door Mahogany Wardrobe',
      actionLabel: 'Fresh Outfit Flex',
      summary: '+18 Social · +4 Street Cred',
      propKind: 'WARDROBE',
      funGain: 14,
      energyGain: 6,
      socialGain: 18,
      streetCredGain: 4,
      solarChargeBoost: 0,
      heatCool: 4,
      cooldownDays: 1,
    };
  }
  if (id.includes('bistro_dining_set')) {
    return {
      storageId: id,
      title: '6-Seater Marble Dining Set',
      actionLabel: 'Host Friends & Chill',
      summary: '+24 Social · +16 Fun · +10 Energy',
      propKind: 'DINING',
      funGain: 16,
      energyGain: 10,
      socialGain: 24,
      streetCredGain: 2,
      solarChargeBoost: 0,
      heatCool: 0,
      cooldownDays: 1,
    };
  }
  if (id.includes('alaba_sound_rig')) {
    return {
      storageId: id,
      title: 'Alaba Dual-18" Sound Rig',
      actionLabel: 'Blast Afrobeats Party',
      summary: '+40 Fun · +22 Social · +3 Street Cred',
      propKind: 'SOUND_RIG',
      funGain: 40,
      energyGain: 0,
      socialGain: 22,
      streetCredGain: 3,
      solarChargeBoost: 0,
      heatCool: 0,
      cooldownDays: 1,
    };
  }
  return {
    storageId: id,
    title: '3.5kVA Copper Generator Crate',
    actionLabel: 'Top-Up Home Backup Power',
    summary: '+25% Backup Charge · +10 Energy',
    propKind: 'GEN_SET',
    funGain: 10,
    energyGain: 10,
    socialGain: 4,
    streetCredGain: 2,
    solarChargeBoost: 25,
    heatCool: 0,
    cooldownDays: 1,
  };
}
