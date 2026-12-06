import { DrugItemId, HotelDefinition } from '../types/game';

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
    x: -26,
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
    x: -28,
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
    district: 'Adeola Odeku, Victoria Island',
    corridor: 'ISLAND',
    x: 109,
    z: 5980,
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
    x: 109,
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
    x: 109,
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
  district: 'Apapa Western Spur (z: 4850m, Left -X)',
  x: -54,
  z: 4850,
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
