import { BusModelId, OutDriveTier, VehicleMaintenanceState } from '../types/game';
import { LEGACY_39_METADATA, NEW_61_VEHICLES } from './vehicleCatalog100';

export type DealershipId = 'LADIPO' | 'SUPERCARS' | 'HEAVY_TRUCKS' | 'PICKUPS' | 'ELECTRIC';

export type VehicleCategoryFilter =
  | 'ALL'
  | 'KEKE'
  | 'DANFO'
  | 'CAR'
  | 'SUV'
  | 'SUPERCAR'
  | 'HEAVY'
  | 'PICKUP'
  | 'ELECTRIC';

export type Vehicle3DChassisKind =
  | 'KEKE'
  | 'DANFO'
  | 'CAR'
  | 'SUPERCAR'
  | 'TIPPER'
  | 'EIGHTEEN_WHEELER'
  | 'PICKUP'
  | 'ELECTRIC';

export interface DealershipShowroom {
  id: DealershipId;
  name: string;
  shortName: string;
  tagline: string;
  locationName: string;
  district: string;
  x: number;
  z: number;
  icon: string;
  accentColor: string;
  badgeText: string;
}

export interface DealershipVehicleSpec {
  id: BusModelId;
  name: string;
  dealershipId: DealershipId;
  category: Exclude<VehicleCategoryFilter, 'ALL'>;
  chassisKind: Vehicle3DChassisKind;
  price: number;
  weeklyRentalRate: number;
  speed: number;
  acceleration: number;
  handling: number;
  capacity: number;
  maxDurability: number;
  fuelCapacityLiters: number;
  isElectric?: boolean;
  defaultColorHex: string;
  defaultStripeHex: string;
  tag: string;
  desc: string;
  year?: number;
  hasAC?: boolean;
  fuelLitersPer100km?: number;
  outDriveTier?: OutDriveTier;
  importOnly?: boolean;
  importPriceNaira?: number;
  accidentedPriceNaira?: number;
  requiredRepairParts?: string[];
  enginePriceNaira?: number;
  engineLocalStock?: boolean;
}

export interface NpcPurchaseRecord {
  id: string;
  buyerName: string;
  buyerRole: string;
  vehicleId: BusModelId;
  vehicleName: string;
  dealershipId: DealershipId;
  dealershipName: string;
  pricePaid: number;
  dayNumber: number;
  timeDisplay: string;
}

export const DEALERSHIP_SHOWROOMS: DealershipShowroom[] = [
  {
    id: 'LADIPO',
    name: 'Ladipo Auto Sales & Park Hub',
    shortName: 'Ladipo Auto',
    tagline: 'Danfo buses, Keke Napep, street sedans & tokunbo classics',
    locationName: 'Ladipo / Mushin Corridor',
    district: 'Ladipo • Mainland',
    x: -48.5,
    z: 1210,
    icon: '🚐',
    accentColor: '#facc15',
    badgeText: 'COMMERCIAL & TOKUNBO',
  },
  {
    id: 'SUPERCARS',
    name: 'Eko Exotic Supercars',
    shortName: 'Eko Supercars',
    tagline: 'Ubus Rambo ₦400M + 9 billionaire supercars on Victoria Island',
    locationName: 'Adeola Odeku / Eko Hotel Strip',
    district: 'Victoria Island • Island',
    x: 28.5,
    z: 5850,
    icon: '🏎️',
    accentColor: '#ef4444',
    badgeText: 'EXOTIC HYPERCARS',
  },
  {
    id: 'HEAVY_TRUCKS',
    name: 'Apapa Heavy Haulage & Tippers',
    shortName: 'Apapa Heavy',
    tagline: 'Sand tippers, Howo haulers & 18-wheeler freight rigs',
    locationName: 'Costain / Apapa Link Yard',
    district: 'Costain • Mainland',
    x: -48.5,
    z: 2420,
    icon: '🚛',
    accentColor: '#f97316',
    badgeText: 'HEAVY DUTY & 18-WHEELERS',
  },
  {
    id: 'PICKUPS',
    name: 'Berger Pickup & 4x4 Motors',
    shortName: 'Berger Pickups',
    tagline: 'Milux rugged 4x4 pickups, double-cabs & overland trucks',
    locationName: 'Ikorodu Rd / Berger Motors',
    district: 'Anthony / Berger • Mainland',
    x: 48.5,
    z: 3260,
    icon: '🛻',
    accentColor: '#22c55e',
    badgeText: '4X4 & MILUX TRUCKS',
  },
  {
    id: 'ELECTRIC',
    name: 'VI Volt Electric Motors',
    shortName: 'VI Volt EV',
    tagline: 'Zero-fuel Lagos electric sedans, cyber trucks & clean SUVs',
    locationName: 'Admiralty / Adeola Odeku Electric Plaza',
    district: 'Victoria Island / Lekki • Island',
    x: 28.5,
    z: 6500,
    icon: '⚡',
    accentColor: '#06b6d4',
    badgeText: '100% ELECTRIC FLEET',
  },
];

const BASE_39_VEHICLES: DealershipVehicleSpec[] = [
  // ================= 1. LADIPO AUTO SALES =================
  {
    id: 'KEKE_NAPEP',
    name: 'Tricycle Keke Napep (Starter)',
    dealershipId: 'LADIPO',
    category: 'KEKE',
    chassisKind: 'KEKE',
    price: 0,
    weeklyRentalRate: 45000,
    speed: 105,
    acceleration: 0.56,
    handling: 0.99,
    capacity: 4,
    maxDurability: 85,
    fuelCapacityLiters: 18,
    defaultColorHex: '#facc15',
    defaultStripeHex: '#16a34a',
    tag: 'STARTER RIDE',
    desc: 'Agile 3-wheeler (₦3M market value). Rent out to street riders for ₦45,000 every week!',
  },
  {
    id: 'KEKE_EV',
    name: 'Eco-Volt Keke EV',
    dealershipId: 'LADIPO',
    category: 'KEKE',
    chassisKind: 'KEKE',
    price: 3800000,
    weeklyRentalRate: 60000,
    speed: 116,
    acceleration: 0.64,
    handling: 0.99,
    capacity: 4,
    maxDurability: 92,
    fuelCapacityLiters: 22,
    isElectric: true,
    defaultColorHex: '#10b981',
    defaultStripeHex: '#facc15',
    tag: '₦3.8M ELECTRIC KEKE',
    desc: 'Electric 3-wheeler with instant torque & zero petrol cost. Earns ₦60,000/week on rental.',
  },
  {
    id: 'BOLT_RIDE',
    name: 'OutDrive Compact Trike',
    dealershipId: 'LADIPO',
    category: 'KEKE',
    chassisKind: 'KEKE',
    price: 4100000,
    weeklyRentalRate: 65000,
    speed: 123,
    acceleration: 0.63,
    handling: 0.97,
    capacity: 4,
    maxDurability: 95,
    fuelCapacityLiters: 20,
    defaultColorHex: '#059669',
    defaultStripeHex: '#ffffff',
    tag: 'COMMERCIAL TRIKE',
    desc: 'Smart green-accented fleet tricycle. Earns ₦65,000/week when rented out.',
  },
  {
    id: 'RUSTIC_VAN',
    name: 'Rustic Danfo (Work & Pay)',
    dealershipId: 'LADIPO',
    category: 'DANFO',
    chassisKind: 'DANFO',
    price: 7000000,
    weeklyRentalRate: 110000,
    speed: 152,
    acceleration: 0.52,
    handling: 0.77,
    capacity: 14,
    maxDurability: 100,
    fuelCapacityLiters: 60,
    defaultColorHex: '#facc15',
    defaultStripeHex: '#111317',
    tag: 'BRO CHINEDU DEAL',
    desc: 'Classic 14-seater yellow Vanagon. Spawns at Ikeja Bus Stop after your Keke trip & going home.',
  },
  {
    id: 'SHARP_DANFO',
    name: 'Sharp Danfo Express',
    dealershipId: 'LADIPO',
    category: 'DANFO',
    chassisKind: 'DANFO',
    price: 9600000,
    weeklyRentalRate: 145000,
    speed: 167,
    acceleration: 0.58,
    handling: 0.83,
    capacity: 16,
    maxDurability: 120,
    fuelCapacityLiters: 65,
    defaultColorHex: '#eab308',
    defaultStripeHex: '#18181b',
    tag: 'EXPRESS BUS',
    desc: 'Clean 16-seater Oshodi-VI express Danfo with reinforced radiator.',
  },
  {
    id: 'TOYOTA_TOWNACE',
    name: '2005 Tokunbo TownAce',
    dealershipId: 'LADIPO',
    category: 'DANFO',
    chassisKind: 'DANFO',
    price: 11400000,
    weeklyRentalRate: 165000,
    speed: 172,
    acceleration: 0.6,
    handling: 0.87,
    capacity: 14,
    maxDurability: 130,
    fuelCapacityLiters: 65,
    defaultColorHex: '#facc15',
    defaultStripeHex: '#1e293b',
    tag: 'HIGH-ROOF BUS',
    desc: 'High-roof Japanese microbus built for comfort and big luggage.',
  },
  {
    id: 'SPRINTER_CARGO_MAXI',
    name: 'Sprinter Cargo Maxi 3500 (60 Cargo + 30 Hidden)',
    dealershipId: 'LADIPO',
    category: 'DANFO',
    chassisKind: 'DANFO',
    price: 22500000,
    weeklyRentalRate: 320000,
    speed: 178,
    acceleration: 0.63,
    handling: 0.83,
    capacity: 22,
    maxDurability: 160,
    fuelCapacityLiters: 90,
    defaultColorHex: '#e2e8f0',
    defaultStripeHex: '#0f172a',
    tag: '60 CARGO VAN',
    desc: 'Long-wheelbase Sprinter Cargo van holding 60 cargo items plus 30 hidden installable stash slots.',
  },
  {
    id: 'TURBO_SPRINTER',
    name: 'Turbo Sprinter 240D',
    dealershipId: 'LADIPO',
    category: 'DANFO',
    chassisKind: 'DANFO',
    price: 14500000,
    weeklyRentalRate: 210000,
    speed: 187,
    acceleration: 0.66,
    handling: 0.84,
    capacity: 18,
    maxDurability: 140,
    fuelCapacityLiters: 75,
    defaultColorHex: '#f59e0b',
    defaultStripeHex: '#111317',
    tag: 'TURBO BUS',
    desc: 'Third Mainland Bridge speedster carrying 18 commuters effortlessly.',
  },
  {
    id: 'HIGH_RISER_COASTER',
    name: 'High-Riser Coaster 24',
    dealershipId: 'LADIPO',
    category: 'DANFO',
    chassisKind: 'DANFO',
    price: 19800000,
    weeklyRentalRate: 280000,
    speed: 160,
    acceleration: 0.53,
    handling: 0.79,
    capacity: 24,
    maxDurability: 165,
    fuelCapacityLiters: 95,
    defaultColorHex: '#0284c7',
    defaultStripeHex: '#facc15',
    tag: '24 SEATS',
    desc: 'Heavy-duty coastal bus ideal for Oshodi-CMS mass transit runs.',
  },
  {
    id: 'OSHODI_BEAST',
    name: 'Oshodi Molue Beast',
    dealershipId: 'LADIPO',
    category: 'DANFO',
    chassisKind: 'DANFO',
    price: 24000000,
    weeklyRentalRate: 340000,
    speed: 156,
    acceleration: 0.5,
    handling: 0.75,
    capacity: 28,
    maxDurability: 185,
    fuelCapacityLiters: 110,
    defaultColorHex: '#d97706',
    defaultStripeHex: '#1c1917',
    tag: '28 SEATS FLAGSHIP',
    desc: 'Steel-bumper Molue titan that shakes off traffic bumps like nothing.',
  },
  {
    id: 'HONDA_CIVIC',
    name: 'Honda Civic EG6 (Street Spec)',
    dealershipId: 'LADIPO',
    category: 'CAR',
    chassisKind: 'CAR',
    price: 5800000,
    weeklyRentalRate: 90000,
    speed: 204,
    acceleration: 0.72,
    handling: 0.95,
    capacity: 4,
    maxDurability: 110,
    fuelCapacityLiters: 48,
    defaultColorHex: '#dc2626',
    defaultStripeHex: '#111317',
    tag: 'VTEC SEDAN',
    desc: 'Nimble street hatchback built for quick Lagos commutes and weekend sprints.',
  },
  {
    id: 'COROLLA_2007',
    name: '2007 Muscle Corolla',
    dealershipId: 'LADIPO',
    category: 'CAR',
    chassisKind: 'CAR',
    price: 7600000,
    weeklyRentalRate: 115000,
    speed: 207,
    acceleration: 0.7,
    handling: 0.94,
    capacity: 4,
    maxDurability: 135,
    fuelCapacityLiters: 52,
    defaultColorHex: '#cbd5e1',
    defaultStripeHex: '#0f172a',
    tag: 'OUTDRIVE READY',
    desc: 'Undying Lagos favourite with ice-cold AC and zero breakdown drama.',
  },
  {
    id: 'TOKUNBO_CRV',
    name: 'Tokunbo Honda CR-V',
    dealershipId: 'LADIPO',
    category: 'SUV',
    chassisKind: 'CAR',
    price: 9800000,
    weeklyRentalRate: 145000,
    speed: 200,
    acceleration: 0.68,
    handling: 0.91,
    capacity: 5,
    maxDurability: 145,
    fuelCapacityLiters: 58,
    defaultColorHex: '#334155',
    defaultStripeHex: '#e2e8f0',
    tag: 'FAMILY SUV',
    desc: 'Elevated flood-ready crossover SUV for Lekki & Island clients.',
  },
  {
    id: 'BENZ_E',
    name: 'Mercedes-Benz E-Class',
    dealershipId: 'LADIPO',
    category: 'CAR',
    chassisKind: 'CAR',
    price: 16500000,
    weeklyRentalRate: 240000,
    speed: 242,
    acceleration: 0.8,
    handling: 0.95,
    capacity: 4,
    maxDurability: 150,
    fuelCapacityLiters: 66,
    defaultColorHex: '#0f172a',
    defaultStripeHex: '#94a3b8',
    tag: 'BIG BOY SEDAN',
    desc: 'Executive Ikoyi cruiser that commands instant respect at VIP gates.',
  },
  {
    id: 'TOYOTA_FORTUNER',
    name: 'Fortuner Executive SUV',
    dealershipId: 'LADIPO',
    category: 'SUV',
    chassisKind: 'CAR',
    price: 24500000,
    weeklyRentalRate: 350000,
    speed: 216,
    acceleration: 0.73,
    handling: 0.89,
    capacity: 7,
    maxDurability: 175,
    fuelCapacityLiters: 80,
    defaultColorHex: '#f8fafc',
    defaultStripeHex: '#1e293b',
    tag: '7-SEAT SUV',
    desc: 'High-clearance executive 4x4 ready for any puddle or curfew.',
  },
  {
    id: 'KIA_CARNIVAL',
    name: 'Carnival VIP Shuttle',
    dealershipId: 'LADIPO',
    category: 'SUV',
    chassisKind: 'CAR',
    price: 18200000,
    weeklyRentalRate: 265000,
    speed: 209,
    acceleration: 0.7,
    handling: 0.88,
    capacity: 8,
    maxDurability: 155,
    fuelCapacityLiters: 72,
    defaultColorHex: '#1e293b',
    defaultStripeHex: '#eab308',
    tag: 'AIRPORT VIP',
    desc: '8-seater airport lounge shuttle for MMIA executives.',
  },
  {
    id: 'POLICE_CAR',
    name: 'Lagos Patrol Interceptor',
    dealershipId: 'LADIPO',
    category: 'CAR',
    chassisKind: 'CAR',
    price: 12500000,
    weeklyRentalRate: 185000,
    speed: 248,
    acceleration: 0.83,
    handling: 0.96,
    capacity: 4,
    maxDurability: 165,
    fuelCapacityLiters: 65,
    defaultColorHex: '#1e3a8a',
    defaultStripeHex: '#facc15',
    tag: 'INTERCEPTOR',
    desc: 'Decommissioned high-speed patrol sedan with reinforced chassis.',
  },
  {
    id: 'ARMY_JEEP',
    name: 'KIA KM420 Tactical 4x4',
    dealershipId: 'LADIPO',
    category: 'SUV',
    chassisKind: 'PICKUP',
    price: 28000000,
    weeklyRentalRate: 390000,
    speed: 193,
    acceleration: 0.72,
    handling: 0.9,
    capacity: 6,
    maxDurability: 220,
    fuelCapacityLiters: 90,
    defaultColorHex: '#3f6212',
    defaultStripeHex: '#14532d',
    tag: 'ARMORED 4X4',
    desc: 'Rugged tactical 4x4 built to ignore Lagos potholes completely.',
  },

  // ================= 2. EKO EXOTIC SUPERCARS (10 SUPERCARS) =================
  {
    id: 'UBUS_RAMBO',
    name: 'Ubus Rambo',
    dealershipId: 'SUPERCARS',
    category: 'SUPERCAR',
    chassisKind: 'SUPERCAR',
    price: 400000000,
    weeklyRentalRate: 2500000,
    speed: 358,
    acceleration: 0.98,
    handling: 0.99,
    capacity: 5,
    maxDurability: 185,
    fuelCapacityLiters: 85,
    defaultColorHex: '#facc15',
    defaultStripeHex: '#111827',
    tag: '₦400M FLAGSHIP',
    desc: 'Twin-turbo V8 super-SUV icon of Victoria Island. Unmatched Lagos status & speed.',
  },
  {
    id: 'FERARI_EKO',
    name: 'Ferari Eko 488',
    dealershipId: 'SUPERCARS',
    category: 'SUPERCAR',
    chassisKind: 'SUPERCAR',
    price: 360000000,
    weeklyRentalRate: 2200000,
    speed: 369,
    acceleration: 0.98,
    handling: 0.99,
    capacity: 2,
    maxDurability: 150,
    fuelCapacityLiters: 78,
    defaultColorHex: '#dc2626',
    defaultStripeHex: '#f8fafc',
    tag: 'V8 TWIN-TURBO',
    desc: 'Scarlet Italian mid-engine missile built to roar across Lekki-Ikoyi Link Bridge.',
  },
  {
    id: 'BUGATI_LAGOS',
    name: 'Bugati Lagos Chiron',
    dealershipId: 'SUPERCARS',
    category: 'SUPERCAR',
    chassisKind: 'SUPERCAR',
    price: 520000000,
    weeklyRentalRate: 3200000,
    speed: 402,
    acceleration: 0.98,
    handling: 0.99,
    capacity: 2,
    maxDurability: 165,
    fuelCapacityLiters: 100,
    defaultColorHex: '#1d4ed8',
    defaultStripeHex: '#0f172a',
    tag: 'W16 HYPERCAR',
    desc: 'Quad-turbo 1,500HP crown jewel. Renting it out brings massive weekly returns.',
  },
  {
    id: 'MCLAGOS_720',
    name: 'McLagos 720S',
    dealershipId: 'SUPERCARS',
    category: 'SUPERCAR',
    chassisKind: 'SUPERCAR',
    price: 310000000,
    weeklyRentalRate: 1950000,
    speed: 365,
    acceleration: 0.98,
    handling: 0.99,
    capacity: 2,
    maxDurability: 145,
    fuelCapacityLiters: 72,
    defaultColorHex: '#f97316',
    defaultStripeHex: '#111827',
    tag: 'AERO COUPÉ',
    desc: 'Papaya-orange carbon monocoque supercar with active rear airbrake.',
  },
  {
    id: 'PORCHE_911_VI',
    name: 'Porche 911 VI Turbo',
    dealershipId: 'SUPERCARS',
    category: 'SUPERCAR',
    chassisKind: 'SUPERCAR',
    price: 240000000,
    weeklyRentalRate: 1500000,
    speed: 350,
    acceleration: 0.98,
    handling: 0.99,
    capacity: 4,
    maxDurability: 170,
    fuelCapacityLiters: 68,
    defaultColorHex: '#e2e8f0',
    defaultStripeHex: '#dc2626',
    tag: 'AWD LAUNCH',
    desc: 'Razor-sharp daily supercar that slices through Eko traffic corners.',
  },
  {
    id: 'ASTON_ISLAND',
    name: 'Aston Island DB12',
    dealershipId: 'SUPERCARS',
    category: 'SUPERCAR',
    chassisKind: 'SUPERCAR',
    price: 275000000,
    weeklyRentalRate: 1750000,
    speed: 352,
    acceleration: 0.98,
    handling: 0.99,
    capacity: 4,
    maxDurability: 165,
    fuelCapacityLiters: 78,
    defaultColorHex: '#065f46',
    defaultStripeHex: '#fde047',
    tag: 'GRAND TOURER',
    desc: 'Emerald British super-tourer built for Ikoyi club nights and VIP arrivals.',
  },
  {
    id: 'KOENIG_3MB',
    name: 'Koenig 3MB Jesko',
    dealershipId: 'SUPERCARS',
    category: 'SUPERCAR',
    chassisKind: 'SUPERCAR',
    price: 480000000,
    weeklyRentalRate: 2900000,
    speed: 394,
    acceleration: 0.98,
    handling: 0.99,
    capacity: 2,
    maxDurability: 160,
    fuelCapacityLiters: 75,
    defaultColorHex: '#f8fafc',
    defaultStripeHex: '#84cc16',
    tag: 'MEGACAR',
    desc: 'Named for Third Mainland Bridge midnight runs — pure track-wing aggression.',
  },
  {
    id: 'PAGANI_LEKKI',
    name: 'Pagani Lekki Huayra',
    dealershipId: 'SUPERCARS',
    category: 'SUPERCAR',
    chassisKind: 'SUPERCAR',
    price: 450000000,
    weeklyRentalRate: 2750000,
    speed: 385,
    acceleration: 0.98,
    handling: 0.99,
    capacity: 2,
    maxDurability: 155,
    fuelCapacityLiters: 73,
    defaultColorHex: '#7c3aed',
    defaultStripeHex: '#facc15',
    tag: 'CARBON ART',
    desc: 'Exposed violet carbon bodywork with titanium quad exhaust symphony.',
  },
  {
    id: 'MASERATI_IKOYI',
    name: 'Maserati Ikoyi MC20',
    dealershipId: 'SUPERCARS',
    category: 'SUPERCAR',
    chassisKind: 'SUPERCAR',
    price: 195000000,
    weeklyRentalRate: 1250000,
    speed: 339,
    acceleration: 0.97,
    handling: 0.99,
    capacity: 2,
    maxDurability: 155,
    fuelCapacityLiters: 65,
    defaultColorHex: '#2563eb',
    defaultStripeHex: '#ffffff',
    tag: 'TRIDENT V6',
    desc: 'Sleek Ikoyi exotic with butterfly stance and ferocious Nettuno engine.',
  },
  {
    id: 'GTR_OSHODI',
    name: 'GTR Oshodi Nismo',
    dealershipId: 'SUPERCARS',
    category: 'SUPERCAR',
    chassisKind: 'SUPERCAR',
    price: 165000000,
    weeklyRentalRate: 1100000,
    speed: 334,
    acceleration: 0.98,
    handling: 0.99,
    capacity: 4,
    maxDurability: 175,
    fuelCapacityLiters: 74,
    defaultColorHex: '#18181b',
    defaultStripeHex: '#ef4444',
    tag: 'GODZILLA AWD',
    desc: 'Street-tuned twin-turbo AWD rocket known all across Mainland & Island.',
  },

  // ================= 3. APAPA HEAVY HAULAGE (TIPPERS & 18-WHEELERS) =================
  {
    id: 'SAND_TIPPER_911',
    name: 'Mercedes 911 Sand Tipper',
    dealershipId: 'HEAVY_TRUCKS',
    category: 'HEAVY',
    chassisKind: 'TIPPER',
    price: 28000000,
    weeklyRentalRate: 420000,
    speed: 134,
    acceleration: 0.44,
    handling: 0.73,
    capacity: 3,
    maxDurability: 240,
    fuelCapacityLiters: 180,
    defaultColorHex: '#ea580c',
    defaultStripeHex: '#1c1917',
    tag: 'SAND TIPPER',
    desc: 'Heavy steel dump truck hauling sharp sand from Lekki & Ogun dredging sites.',
  },
  {
    id: 'HOWO_TIPPER_PRO',
    name: 'Sinotruk Howo Sand Tipper',
    dealershipId: 'HEAVY_TRUCKS',
    category: 'HEAVY',
    chassisKind: 'TIPPER',
    price: 42000000,
    weeklyRentalRate: 620000,
    speed: 141,
    acceleration: 0.48,
    handling: 0.75,
    capacity: 3,
    maxDurability: 270,
    fuelCapacityLiters: 220,
    defaultColorHex: '#dc2626',
    defaultStripeHex: '#facc15',
    tag: '10-TYRE TIPPER',
    desc: '371HP 10-tyre heavy tipper built for granite, sand & mega-contract rentals.',
  },
  {
    id: 'MACK_18WHEELER',
    name: 'Mack Titan 18-Wheeler',
    dealershipId: 'HEAVY_TRUCKS',
    category: 'HEAVY',
    chassisKind: 'EIGHTEEN_WHEELER',
    price: 75000000,
    weeklyRentalRate: 1050000,
    speed: 130,
    acceleration: 0.42,
    handling: 0.69,
    capacity: 3,
    maxDurability: 320,
    fuelCapacityLiters: 360,
    defaultColorHex: '#1e3a8a',
    defaultStripeHex: '#f8fafc',
    tag: '18-WHEELER',
    desc: 'Massive Apapa port container rig dominating every expressway lane.',
  },
  {
    id: 'MAN_DIESEL_18W',
    name: 'MAN Diesel 18-Wheeler',
    dealershipId: 'HEAVY_TRUCKS',
    category: 'HEAVY',
    chassisKind: 'EIGHTEEN_WHEELER',
    price: 68000000,
    weeklyRentalRate: 950000,
    speed: 128,
    acceleration: 0.43,
    handling: 0.7,
    capacity: 3,
    maxDurability: 300,
    fuelCapacityLiters: 340,
    defaultColorHex: '#eab308',
    defaultStripeHex: '#18181b',
    tag: 'LONG HAULAGE',
    desc: '40ft articulated container hauler trusted by Lagos import logistics fleets.',
  },

  // ================= 4. BERGER PICKUP & 4X4 (MILUX & PICKUPS) =================
  {
    id: 'MILUX_PICKUP',
    name: 'Toyo Milux 2.8D',
    dealershipId: 'PICKUPS',
    category: 'PICKUP',
    chassisKind: 'PICKUP',
    price: 34000000,
    weeklyRentalRate: 480000,
    speed: 216,
    acceleration: 0.74,
    handling: 0.92,
    capacity: 5,
    maxDurability: 210,
    fuelCapacityLiters: 80,
    defaultColorHex: '#f8fafc',
    defaultStripeHex: '#1e293b',
    tag: 'MILUX LEGEND',
    desc: 'Unbreakable double-cab Milux 4x4 built for Lagos site bosses and flood roads.',
  },
  {
    id: 'MILUX_GR_4X4',
    name: 'Milux GR-Sport 4x4',
    dealershipId: 'PICKUPS',
    category: 'PICKUP',
    chassisKind: 'PICKUP',
    price: 46000000,
    weeklyRentalRate: 640000,
    speed: 233,
    acceleration: 0.8,
    handling: 0.95,
    capacity: 5,
    maxDurability: 230,
    fuelCapacityLiters: 85,
    defaultColorHex: '#dc2626',
    defaultStripeHex: '#111827',
    tag: 'MILUX SPORT',
    desc: 'Wide-body Milux rally pickup with sport suspension and aggressive stance.',
  },
  {
    id: 'EKO_RANGER_XLT',
    name: 'Eko Ranger Wildtrak',
    dealershipId: 'PICKUPS',
    category: 'PICKUP',
    chassisKind: 'PICKUP',
    price: 38000000,
    weeklyRentalRate: 530000,
    speed: 220,
    acceleration: 0.76,
    handling: 0.91,
    capacity: 5,
    maxDurability: 205,
    fuelCapacityLiters: 80,
    defaultColorHex: '#d97706',
    defaultStripeHex: '#1e293b',
    tag: '4X4 TURBO',
    desc: 'Bi-turbo workhorse truck balancing luxury cabin tech with heavy bed cargo.',
  },
  {
    id: 'LAGOS_TUNDRA_V8',
    name: 'Lagos Tundra V8 CrewMax',
    dealershipId: 'PICKUPS',
    category: 'PICKUP',
    chassisKind: 'PICKUP',
    price: 54000000,
    weeklyRentalRate: 760000,
    speed: 229,
    acceleration: 0.79,
    handling: 0.89,
    capacity: 5,
    maxDurability: 235,
    fuelCapacityLiters: 120,
    defaultColorHex: '#18181b',
    defaultStripeHex: '#cbd5e1',
    tag: 'V8 FULL-SIZE',
    desc: 'Oversized American-spec pickup with commanding road presence.',
  },

  // ================= 5. VI VOLT EV MOTORS (ELECTRIC CARS) =================
  {
    id: 'VOLT_EKO_S',
    name: 'Volt Eko S Plaid',
    dealershipId: 'ELECTRIC',
    category: 'ELECTRIC',
    chassisKind: 'ELECTRIC',
    price: 62000000,
    weeklyRentalRate: 850000,
    speed: 299,
    acceleration: 0.98,
    handling: 0.99,
    capacity: 5,
    maxDurability: 170,
    fuelCapacityLiters: 100,
    isElectric: true,
    defaultColorHex: '#f8fafc',
    defaultStripeHex: '#06b6d4',
    tag: 'TRI-MOTOR EV',
    desc: 'Silent 1,000HP electric rocket with zero fuel station bills.',
  },
  {
    id: 'LEKKI_CYBER_EV',
    name: 'Lekki CyberVolt Truck',
    dealershipId: 'ELECTRIC',
    category: 'ELECTRIC',
    chassisKind: 'ELECTRIC',
    price: 95000000,
    weeklyRentalRate: 1250000,
    speed: 273,
    acceleration: 0.96,
    handling: 0.91,
    capacity: 5,
    maxDurability: 260,
    fuelCapacityLiters: 120,
    isElectric: true,
    defaultColorHex: '#94a3b8',
    defaultStripeHex: '#06b6d4',
    tag: 'ARMORED EV',
    desc: 'Angular stainless-steel electric pickup that shrugs off Lagos traffic.',
  },
  {
    id: 'ISLAND_SEAL_EV',
    name: 'Island Seal GT EV',
    dealershipId: 'ELECTRIC',
    category: 'ELECTRIC',
    chassisKind: 'ELECTRIC',
    price: 38000000,
    weeklyRentalRate: 520000,
    speed: 251,
    acceleration: 0.88,
    handling: 0.97,
    capacity: 5,
    maxDurability: 160,
    fuelCapacityLiters: 90,
    isElectric: true,
    defaultColorHex: '#0284c7',
    defaultStripeHex: '#e0f2fe',
    tag: 'LONG RANGE EV',
    desc: 'Sleek urban electric fastback built for daily Mainland-Island commutes.',
  },
  {
    id: 'EKO_HUMMER_EV',
    name: 'Eko Hummer EV Edition',
    dealershipId: 'ELECTRIC',
    category: 'ELECTRIC',
    chassisKind: 'ELECTRIC',
    price: 115000000,
    weeklyRentalRate: 1450000,
    speed: 257,
    acceleration: 0.97,
    handling: 0.9,
    capacity: 5,
    maxDurability: 275,
    fuelCapacityLiters: 130,
    isElectric: true,
    defaultColorHex: '#e2e8f0',
    defaultStripeHex: '#22d3ee',
    tag: 'SUPERTRUCK EV',
    desc: '1,000HP zero-emission megatruck turning heads from Victoria Island to Ikeja.',
  },
  {
    id: 'TESLA_MODEL_3',
    name: '2024 Kesla Model 3 Highland',
    dealershipId: 'ELECTRIC',
    category: 'ELECTRIC',
    chassisKind: 'ELECTRIC',
    price: 44000000,
    weeklyRentalRate: 620000,
    speed: 266,
    acceleration: 0.94,
    handling: 0.99,
    capacity: 5,
    maxDurability: 175,
    fuelCapacityLiters: 82,
    isElectric: true,
    defaultColorHex: '#f8fafc',
    defaultStripeHex: '#dc2626',
    tag: 'TESLA HIGHLAND EV',
    desc: '2024 Kesla Model 3 Highland dual-motor EV. Charges free on Home or Portable Solar Gen.',
  },
  {
    id: 'TESLA_MODEL_S',
    name: '2024 Kesla Model S Plaid',
    dealershipId: 'ELECTRIC',
    category: 'ELECTRIC',
    chassisKind: 'ELECTRIC',
    price: 98000000,
    weeklyRentalRate: 1320000,
    speed: 343,
    acceleration: 0.98,
    handling: 0.99,
    capacity: 5,
    maxDurability: 190,
    fuelCapacityLiters: 100,
    isElectric: true,
    defaultColorHex: '#dc2626',
    defaultStripeHex: '#111827',
    tag: '1020HP TESLA PLAID',
    desc: 'Tri-motor 1,020HP Kesla Model S Plaid. Instant silent acceleration & Solar Gen compatible.',
  },
];

const ENRICHED_BASE_39: DealershipVehicleSpec[] = BASE_39_VEHICLES.map((v) => {
  const meta = LEGACY_39_METADATA[v.id] || {
    year: 2012,
    hasAC: true,
    fuelLitersPer100km: 11.5,
    outDriveTier: 'NONE' as OutDriveTier,
    importOnly: false,
    engineLocalStock: true,
  };
  const isHeavy = v.category === 'HEAVY';
  return {
    ...v,
    year: meta.year,
    hasAC: meta.hasAC,
    fuelLitersPer100km: meta.fuelLitersPer100km,
    outDriveTier: meta.outDriveTier,
    importOnly: meta.importOnly,
    importPriceNaira: Math.max(450_000, Math.round((v.price * 0.86) / 50000) * 50000),
    accidentedPriceNaira: Math.max(280_000, Math.round((v.price * 0.46) / 25000) * 25000),
    requiredRepairParts: isHeavy
      ? ['BUMPER_FRAME', 'RADIATOR', 'WINDSHIELD_GLASS', 'GEARBOX']
      : ['BUMPER_FRAME', 'WINDSHIELD_GLASS', 'RADIATOR'],
    enginePriceNaira: Math.max(250_000, Math.round((Math.max(1_500_000, v.price) * 0.085) / 25000) * 25000),
    engineLocalStock: meta.engineLocalStock,
  };
});

export const DEALERSHIP_VEHICLES: DealershipVehicleSpec[] = [
  ...ENRICHED_BASE_39,
  ...NEW_61_VEHICLES,
];

export const DEALERSHIP_VEHICLE_MAP: Record<string, DealershipVehicleSpec> = Object.fromEntries(
  DEALERSHIP_VEHICLES.map((v) => [v.id, v])
);

export const LITERS_PER_GALLON = 3.78541;
export const AC_COMPRESSOR_FAIL_THRESHOLD = 15;

export function litersToGallons(liters: number): number {
  if (!Number.isFinite(liters)) return 0;
  return Number((Math.max(0, liters) / LITERS_PER_GALLON).toFixed(1));
}

export function getVehicleTankCapacityLiters(vehicleId?: string): number {
  if (!vehicleId) return 52;
  const spec = DEALERSHIP_VEHICLE_MAP[vehicleId];
  if (spec && Number.isFinite(spec.fuelCapacityLiters) && spec.fuelCapacityLiters > 0) {
    return spec.fuelCapacityLiters;
  }
  switch (vehicleId) {
    case 'KEKE_NAPEP':
      return 18;
    case 'KEKE_EV':
      return 22;
    case 'BOLT_RIDE':
      return 20;
    case 'RUSTIC_VAN':
      return 60;
    case 'SHARP_DANFO':
      return 65;
    case 'TOYOTA_TOWNACE':
      return 65;
    case 'SPRINTER_CARGO_MAXI':
      return 90;
    case 'TURBO_SPRINTER':
      return 75;
    case 'HIGH_RISER_COASTER':
      return 95;
    case 'OSHODI_BEAST':
      return 110;
    default:
      return 52;
  }
}

export function getVehicleTankCapacityGallons(vehicleId?: string): number {
  return litersToGallons(getVehicleTankCapacityLiters(vehicleId));
}

export function getAcCompressorReplacementPrice(vehicleId?: string): number {
  if (!vehicleId) return 32_000;
  const spec = DEALERSHIP_VEHICLE_MAP[vehicleId];
  if (!spec) return 32_000;
  if (spec.category === 'SUPERCAR' || spec.price >= 80_000_000) return 115_000;
  if (spec.category === 'SUV' || spec.category === 'PICKUP' || spec.category === 'ELECTRIC' || spec.price >= 18_000_000) {
    return 55_000;
  }
  if (spec.category === 'HEAVY') return 65_000;
  if (spec.category === 'DANFO') return 35_000;
  return 28_000;
}

export function getVehicleWeeklyRentalRate(vehicleId: string): number {
  const spec = DEALERSHIP_VEHICLE_MAP[vehicleId];
  if (spec) return spec.weeklyRentalRate;
  if (vehicleId === 'KEKE_NAPEP' || vehicleId === 'KEKE_EV' || vehicleId === 'BOLT_RIDE') {
    return 10000;
  }
  return 30000;
}

export function isElectricVehicleId(vehicleId: string): boolean {
  return Boolean(DEALERSHIP_VEHICLE_MAP[vehicleId]?.isElectric);
}

export function isThreeWheelerId(vehicleId: string): boolean {
  return (
    DEALERSHIP_VEHICLE_MAP[vehicleId]?.chassisKind === 'KEKE' ||
    vehicleId === 'KEKE_NAPEP' ||
    vehicleId === 'KEKE_EV' ||
    vehicleId === 'BOLT_RIDE' ||
    vehicleId === 'TVS_KING_KEKE' ||
    vehicleId === 'BAJAJ_RE_KEKE' ||
    vehicleId === 'BAJAJ_QUTE_MICRO'
  );
}

export function isDanfoBusId(vehicleId: string): boolean {
  return DEALERSHIP_VEHICLE_MAP[vehicleId]?.chassisKind === 'DANFO';
}

export function isBusVehicleId(vehicleId: string): boolean {
  const spec = DEALERSHIP_VEHICLE_MAP[vehicleId];
  return Boolean(spec && (spec.category === 'DANFO' || spec.chassisKind === 'DANFO'));
}

export function isCommercialPassengerVehicleId(vehicleId: string): boolean {
  return isThreeWheelerId(vehicleId) || isBusVehicleId(vehicleId);
}

export function getOutDriveEligibility(
  vehicleId: string,
  maint?: Partial<VehicleMaintenanceState> | null
): { eligible: boolean; tier: OutDriveTier; reason: string } {
  const spec = DEALERSHIP_VEHICLE_MAP[vehicleId];
  if (!spec) return { eligible: false, tier: 'NONE', reason: 'Unknown vehicle' };
  if (
    isThreeWheelerId(vehicleId) ||
    isBusVehicleId(vehicleId) ||
    spec.category === 'DANFO' ||
    spec.category === 'HEAVY' ||
    spec.category === 'KEKE'
  ) {
    return {
      eligible: false,
      tier: 'NONE',
      reason: 'Buses, BRT coaches, Kekes & heavy trucks run Missions & Bus Routes only — use a car or SUV for OutDrive.',
    };
  }
  const year = spec.year ?? 2010;
  const hasAC = spec.hasAC !== false;
  const acWorking = maint?.acWorking !== false;
  if (maint?.engineKnocked) {
    return { eligible: false, tier: 'NONE', reason: 'Engine knocked out — replace engine first!' };
  }
  if (maint?.isAccidented) {
    return { eligible: false, tier: 'NONE', reason: 'Accidented vehicle — repair all parts at Mechanic first!' };
  }
  if (year < 2007) {
    return { eligible: false, tier: 'NONE', reason: `${year} model is below 2007 OutDrive minimum year.` };
  }
  if (!hasAC) {
    return { eligible: false, tier: 'NONE', reason: 'No factory AC — only cars & SUVs with AC are accepted.' };
  }
  if (!acWorking) {
    return { eligible: false, tier: 'NONE', reason: 'Vehicle AC is faulty — repair AC at Mechanic!' };
  }
  if (spec.outDriveTier === 'OUTDRIVE_X') {
    return { eligible: true, tier: 'OUTDRIVE_X', reason: 'Cleared for OutDrive X VIP & Group drops (₦28k–₦80k/trip)' };
  }
  return { eligible: true, tier: 'STANDARD', reason: 'Cleared for Standard OutDrive Pro trips (₦14k–₦58k/trip)' };
}

export interface LagosLotZoneInfo {
  lotId: string;
  lotName: string;
  zoneTag: 'MAINLAND' | 'BRIDGE' | 'AIRPORT' | 'ISLAND' | 'LEKKI';
  zoneMultiplier: number;
}

export function getLagosLotZone(x: number, z: number): LagosLotZoneInfo {
  if (z >= 7350) {
    return {
      lotId: 'LOT_LEKKI',
      lotName: 'Lekki Phase 1 / Ajah Strip Lot',
      zoneTag: 'LEKKI',
      zoneMultiplier: 1.38,
    };
  }
  if (z >= 5400 && x >= 18) {
    return {
      lotId: 'LOT_IKOYI',
      lotName: 'Ikoyi / Bourdillon Executive Lot',
      zoneTag: 'ISLAND',
      zoneMultiplier: 1.42,
    };
  }
  if (z >= 5300) {
    return {
      lotId: 'LOT_VI',
      lotName: 'Victoria Island Executive Lot',
      zoneTag: 'ISLAND',
      zoneMultiplier: 1.46,
    };
  }
  if (x <= -14 && z >= 1350 && z <= 2100) {
    return {
      lotId: 'LOT_AIRPORT',
      lotName: 'MMIA Airport Terminal Lot',
      zoneTag: 'AIRPORT',
      zoneMultiplier: 1.44,
    };
  }
  if (x >= 25 && z >= 2150 && z < 5300) {
    return {
      lotId: 'LOT_3MB',
      lotName: 'Third Mainland Express Lot',
      zoneTag: 'BRIDGE',
      zoneMultiplier: 1.24,
    };
  }
  if (z >= 2500) {
    return {
      lotId: 'LOT_YABA',
      lotName: 'Yaba / Mainland Hub Lot',
      zoneTag: 'MAINLAND',
      zoneMultiplier: 1.12,
    };
  }
  if (z >= 1000) {
    return {
      lotId: 'LOT_IKEJA',
      lotName: 'Ikeja / Allen Avenue Lot',
      zoneTag: 'MAINLAND',
      zoneMultiplier: 1.16,
    };
  }
  return {
    lotId: 'LOT_OSHODI',
    lotName: 'Oshodi / Berger Motor Lot',
    zoneTag: 'MAINLAND',
    zoneMultiplier: 1.0,
  };
}

export function computeRiderOutDriveFare(params: {
  distMeters: number;
  originX: number;
  originZ: number;
  destX: number;
  destZ: number;
  partyCount?: number;
}): number {
  const originLot = getLagosLotZone(params.originX, params.originZ);
  const destLot = getLagosLotZone(params.destX, params.destZ);
  const party = Math.max(1, Math.min(4, Math.round(params.partyCount ?? 1)));
  const zoneFactor = (originLot.zoneMultiplier + destLot.zoneMultiplier) * 0.5;
  const distFactor = Math.min(1, Math.max(0.08, params.distMeters / 6800));
  const partyBoost = party === 1 ? 1.0 : party === 2 ? 1.28 : party === 3 ? 1.48 : 1.66;
  const raw = (14_000 + distFactor * 29_000) * zoneFactor * partyBoost;
  const clamped = Math.max(14_000, Math.min(80_000, raw));
  return Math.round(clamped / 500) * 500;
}

export interface OutDriveProOffer {
  id: string;
  stopUid: string;
  stopName: string;
  targetX: number;
  targetZ: number;
  isOffCorridor: boolean;
  pickupStopUid: string;
  pickupStopName: string;
  pickupX: number;
  pickupZ: number;
  pickupIsOffCorridor: boolean;
  pickupDistanceMeters: number;
  pickupLotName: string;
  partyKind: 'SOLO' | 'GROUP';
  riderCount: number;
  partyLabel: string;
  fareNaira: number;
  distanceMeters: number;
  tier: OutDriveTier;
  requestTag: string;
}

export function computeOutDriveTripFare(vehicleId: string): number {
  const spec = DEALERSHIP_VEHICLE_MAP[vehicleId];
  if (!spec) return 18_000;
  if (spec.outDriveTier === 'OUTDRIVE_X') {
    const ratio = Math.max(0, Math.min(1, (spec.price - 20_000_000) / 300_000_000));
    const fare = 38_000 + ratio * 38_000;
    return Math.round(Math.max(14_000, Math.min(80_000, fare)) / 1000) * 1000;
  }
  const stdRatio = Math.max(0, Math.min(1, (spec.price - 7_000_000) / 25_000_000));
  return Math.round(Math.max(14_000, Math.min(54_000, 16_000 + stdRatio * 24_000)) / 500) * 500;
}

export function generateOutDriveProRideOffers<
  TStop extends { uid: string; name: string; distanceMarkerMeters: number; xOffsetMeters?: number; isOffCorridor?: boolean }
>(params: {
  currentX: number;
  currentZ: number;
  vehicleId: string;
  tier: OutDriveTier;
  stops: TStop[];
  seed?: number;
}): OutDriveProOffer[] {
  const { currentX, currentZ, vehicleId, tier, stops, seed = 1 } = params;
  if (!stops || stops.length === 0) return [];
  const spec = DEALERSHIP_VEHICLE_MAP[vehicleId];
  const priceRatio = spec
    ? Math.max(0, Math.min(1, (spec.price - 8_000_000) / 220_000_000))
    : 0.15;

  const sortedStops = [...stops].sort((a, b) => {
    const da = Math.hypot((a.xOffsetMeters ?? 0) - currentX, a.distanceMarkerMeters - currentZ);
    const db = Math.hypot((b.xOffsetMeters ?? 0) - currentX, b.distanceMarkerMeters - currentZ);
    return da - db;
  });

  // Strict 1-5 bus stop pickup radius from player's current position (drop-off can still be anywhere across Lagos)
  const oneToFiveStops = sortedStops.slice(Math.min(1, sortedStops.length - 1), Math.min(sortedStops.length, 6));
  const effectivePickupPool = oneToFiveStops.length > 0 ? oneToFiveStops : sortedStops.slice(0, 1);

  // Pick a spread of near, medium, and cross-Lagos drop-off routes
  const candidateIndices = [
    Math.min(sortedStops.length - 1, 2 + (seed % 3)),
    Math.min(sortedStops.length - 1, Math.floor(sortedStops.length * 0.25) + (seed % 3)),
    Math.min(sortedStops.length - 1, Math.floor(sortedStops.length * 0.5) + ((seed + 1) % 3)),
    Math.min(sortedStops.length - 1, Math.floor(sortedStops.length * 0.72) + (seed % 2)),
    Math.max(0, sortedStops.length - 1 - (seed % 3)),
  ];

  const seenUids = new Set<string>();
  const offers: OutDriveProOffer[] = [];

  candidateIndices.forEach((idx, slot) => {
    const pickupStop =
      effectivePickupPool[(slot * 2 + seed) % effectivePickupPool.length] || sortedStops[0];
    const px = pickupStop.xOffsetMeters ?? 0;
    const pz = pickupStop.distanceMarkerMeters;
    const pickupDist = Math.round(Math.hypot(px - currentX, pz - currentZ));
    const pickupLot = getLagosLotZone(px, pz);

    let stop = sortedStops[idx] || sortedStops[sortedStops.length - 1];
    if (seenUids.has(stop.uid) || stop.uid === pickupStop.uid) {
      const alt = sortedStops.find((s) => !seenUids.has(s.uid) && s.uid !== pickupStop.uid);
      if (alt) stop = alt;
    }
    seenUids.add(stop.uid);

    const tx = stop.xOffsetMeters ?? 0;
    const tz = stop.distanceMarkerMeters;
    const dist = Math.round(Math.hypot(tx - px, tz - pz));
    const destLot = getLagosLotZone(tx, tz);

    const isGroup = (slot + seed) % 2 === 1 || slot === 4;
    const riderCount = isGroup ? 2 + ((slot + seed) % 3) : 1; // 1 or 2..4 friends
    const partyLabel = isGroup ? `Group of ${riderCount} Friends` : 'Solo Rider (1 Person)';

    const routeBase = 14_000 + Math.min(1, dist / 7500) * 20_000;
    const lotMult = (pickupLot.zoneMultiplier * 0.55 + destLot.zoneMultiplier * 0.45);
    const groupMult = isGroup ? 1.24 + (riderCount - 2) * 0.16 : 0.94;
    const carBonus = tier === 'OUTDRIVE_X' ? 1.18 + priceRatio * 0.22 : 0.96 + priceRatio * 0.14;

    const rawFare = routeBase * lotMult * groupMult * carBonus;
    const clampedFare = Math.max(14_000, Math.min(80_000, rawFare));
    const fareNaira = Math.round(clampedFare / 500) * 500;

    const tagPool = isGroup
      ? pickupLot.zoneTag === 'ISLAND' || pickupLot.zoneTag === 'LEKKI'
        ? 'Nightlife Friends Group'
        : pickupLot.zoneTag === 'AIRPORT'
          ? 'Airport Arrival Group'
          : 'Group Outing'
      : destLot.zoneTag === 'ISLAND' || destLot.zoneTag === 'AIRPORT'
        ? 'Executive Priority'
        : 'Direct Solo Drop';

    offers.push({
      id: `odp-${pickupStop.uid}-${stop.uid}-${slot}-${seed}`,
      stopUid: stop.uid,
      stopName: stop.name,
      targetX: tx,
      targetZ: tz,
      isOffCorridor: Boolean(stop.isOffCorridor),
      pickupStopUid: pickupStop.uid,
      pickupStopName: pickupStop.name,
      pickupX: px,
      pickupZ: pz,
      pickupIsOffCorridor: Boolean(pickupStop.isOffCorridor),
      pickupDistanceMeters: pickupDist,
      pickupLotName: pickupLot.lotName,
      partyKind: isGroup ? 'GROUP' : 'SOLO',
      riderCount,
      partyLabel,
      fareNaira,
      distanceMeters: dist,
      tier: tier === 'OUTDRIVE_X' ? 'OUTDRIVE_X' : 'STANDARD',
      requestTag: tagPool,
    });
  });

  return offers;
}

export const NPC_VEHICLE_BUYERS = [
  { name: 'Chief Williams', role: 'Victoria Island Oil Exec' },
  { name: 'Alhaji Park Chairman', role: 'Ikeja Transport Mogul' },
  { name: 'Madam Kudirat', role: 'Balogun Lace Magnate' },
  { name: 'Tunde Tech', role: 'Computer Village Founder' },
  { name: 'Captain Dapo', role: 'MMIA Charter Pilot' },
  { name: 'Emeka Import', role: 'Ladipo Container King' },
  { name: 'Sister Bisi', role: 'Lekki Phase 1 Realtor' },
  { name: 'Scorpion of Oshodi', role: 'Mainland Fleet Boss' },
  { name: 'Pastor Wale', role: 'Island Ministry Overseer' },
  { name: 'Mama Ngozi', role: 'Wholesale Produce Queen' },
];

export function generateNpcPurchaseEvent(dayNumber: number, timeDisplay: string): NpcPurchaseRecord {
  const buyable = DEALERSHIP_VEHICLES.filter((v) => v.price > 0 && !v.importOnly);
  const picked = buyable[Math.floor(Math.random() * buyable.length)];
  const buyer = NPC_VEHICLE_BUYERS[Math.floor(Math.random() * NPC_VEHICLE_BUYERS.length)];
  const showroom = DEALERSHIP_SHOWROOMS.find((d) => d.id === picked.dealershipId) || DEALERSHIP_SHOWROOMS[0];
  return {
    id: `npc-buy-${Date.now()}-${Math.floor(Math.random() * 9999)}`,
    buyerName: buyer.name,
    buyerRole: buyer.role,
    vehicleId: picked.id,
    vehicleName: picked.name,
    dealershipId: picked.dealershipId,
    dealershipName: showroom.shortName,
    pricePaid: picked.price,
    dayNumber,
    timeDisplay,
  };
}

export interface VehicleResaleValuation {
  resalePriceNaira: number;
  retailPriceNaira: number;
  acquiredCostNaira: number;
  estimatedProfitNaira: number;
  mileageKm: number;
  conditionTag: 'RESTORED FLIP' | 'MINT FLIP' | 'CLEAN USED' | 'WELL USED' | 'SALVAGE' | 'KNOCKED ENGINE';
  canSellNow: boolean;
  blockedReason?: string;
}

export function computeVehicleResaleValuation(
  vehicleId: string,
  maint?: Partial<VehicleMaintenanceState> | null,
  options?: {
    isRentedOut?: boolean;
    totalOwnedCount?: number;
  }
): VehicleResaleValuation {
  const spec = DEALERSHIP_VEHICLE_MAP[vehicleId];
  const isStarterFree = Boolean(spec && spec.price === 0);
  const retail = spec?.price && spec.price > 0 ? spec.price : 3_000_000;
  const mileageKm =
    typeof maint?.mileageKm === 'number' && Number.isFinite(maint.mileageKm)
      ? Math.max(0, Number(maint.mileageKm.toFixed(1)))
      : 0;
  const engineHealth =
    typeof maint?.engineHealth === 'number' && Number.isFinite(maint.engineHealth)
      ? Math.max(0, Math.min(100, maint.engineHealth))
      : 100;
  const washShine =
    typeof maint?.washShinePercent === 'number' && Number.isFinite(maint.washShinePercent)
      ? Math.max(0, Math.min(100, maint.washShinePercent))
      : 70;
  const isAccidented = Boolean(maint?.isAccidented);
  const engineKnocked = Boolean(maint?.engineKnocked);
  const wasRestoredAccidented = Boolean(maint?.wasRestoredAccidented);
  const isImportedUnit = Boolean(maint?.isImportedUnit);
  const repairSpent =
    typeof maint?.totalRepairSpentNaira === 'number' && Number.isFinite(maint.totalRepairSpentNaira)
      ? Math.max(0, Math.round(maint.totalRepairSpentNaira))
      : 0;

  const defaultAcquired = isStarterFree
    ? 0
    : isAccidented
      ? Math.round(retail * 0.52)
      : retail;
  const acquiredCostNaira =
    typeof maint?.acquiredCostNaira === 'number' && Number.isFinite(maint.acquiredCostNaira) && maint.acquiredCostNaira > 0
      ? Math.round(maint.acquiredCostNaira)
      : defaultAcquired;

  const totalCostBasis = Math.max(acquiredCostNaira + repairSpent, isStarterFree ? 2_200_000 : retail * 0.65);

  let resalePriceNaira: number;
  let conditionTag: VehicleResaleValuation['conditionTag'] = 'CLEAN USED';

  if (engineKnocked) {
    conditionTag = 'KNOCKED ENGINE';
    resalePriceNaira = Math.round((Math.max(retail * 0.42, acquiredCostNaira * 0.45)) / 1000) * 1000;
  } else if (isAccidented) {
    conditionTag = 'SALVAGE';
    const partsLeft = Array.isArray(maint?.damagedParts) ? maint!.damagedParts.length : 2;
    const salvageFactor = Math.max(0.45, 0.66 - partsLeft * 0.04);
    resalePriceNaira = Math.round((retail * salvageFactor) / 1000) * 1000;
  } else if (wasRestoredAccidented) {
    // Fully repaired salvage/accidented flip commands genuine market upside above total cost + repairs
    conditionTag = 'RESTORED FLIP';
    const qualityMult =
      1.18 +
      (engineHealth >= 90 ? 0.04 : 0) +
      (maint?.acWorking ? 0.03 : 0) +
      (washShine >= 75 ? 0.03 : 0);
    resalePriceNaira =
      Math.round(Math.max(retail * qualityMult, totalCostBasis * 1.24) / 5_000) * 5_000;
  } else if (isImportedUnit) {
    // Clean Apapa import flips directly to Lagos dealers at solid margin above landed cost
    conditionTag = 'MINT FLIP';
    const qualityMult = 1.18 + (maint?.acWorking ? 0.03 : 0) + (washShine >= 75 ? 0.03 : 0);
    resalePriceNaira =
      Math.round(Math.max(retail * qualityMult, totalCostBasis * 1.25) / 5_000) * 5_000;
  } else {
    const cleanFactor =
      engineHealth >= 88 && mileageKm < 80
        ? 0.88
        : engineHealth >= 75
          ? 0.80
          : 0.72;
    conditionTag = cleanFactor >= 0.80 ? 'CLEAN USED' : 'WELL USED';
    resalePriceNaira = Math.round((retail * cleanFactor) / 1000) * 1000;
  }

  let canSellNow = true;
  let blockedReason: string | undefined;
  if (options?.isRentedOut) {
    canSellNow = false;
    blockedReason = 'Currently rented out — recall from driver in OutDrive first.';
  } else if (typeof options?.totalOwnedCount === 'number' && options.totalOwnedCount <= 1) {
    canSellNow = false;
    blockedReason = 'Cannot sell your last remaining vehicle in Lagos.';
  }

  return {
    resalePriceNaira,
    retailPriceNaira: retail,
    acquiredCostNaira: acquiredCostNaira + repairSpent,
    estimatedProfitNaira: resalePriceNaira - (acquiredCostNaira + repairSpent),
    mileageKm,
    conditionTag,
    canSellNow,
    blockedReason,
  };
}

export interface NpcDealershipOfferQuote {
  dealershipId: DealershipId;
  dealershipName: string;
  shortName: string;
  icon: string;
  accentColor: string;
  locationName: string;
  isSpecialtyMatch: boolean;
  offerPriceNaira: number;
  maxNegotiatedPriceNaira: number;
  estimatedProfitNaira: number;
  specialtyBadge: string;
  quoteText: string;
}

export function computeNpcDealershipOffers(
  vehicleId: string,
  maint?: Partial<VehicleMaintenanceState> | null
): NpcDealershipOfferQuote[] {
  const spec = DEALERSHIP_VEHICLE_MAP[vehicleId];
  const baseVal = computeVehicleResaleValuation(vehicleId, maint);
  const isCleanOrFlip = !maint?.isAccidented && !maint?.engineKnocked;

  return DEALERSHIP_SHOWROOMS.map((showroom) => {
    let multiplier = 0.96;
    let specialtyBadge = 'STANDARD DEALER BID';
    let quoteText = `"We buy clean Lagos units daily. Drop the keys at ${showroom.shortName} for instant payout."`;

    const isPrimaryMatch = spec?.dealershipId === showroom.id;
    const isSuvOrPickup = spec?.category === 'SUV' || spec?.category === 'PICKUP';
    const isSuperOrLuxury = spec?.category === 'SUPERCAR' || (spec?.price || 0) >= 60_000_000;
    const isHeavyOrCommercial = spec?.category === 'HEAVY' || spec?.category === 'DANFO' || spec?.category === 'KEKE';

    if (isPrimaryMatch) {
      multiplier = isCleanOrFlip ? 1.12 : 1.04;
      specialtyBadge = 'SPECIALTY SHOWROOM (+12%)';
      quoteText = `"That ${spec?.name || 'unit'} fits our ${showroom.shortName} floor perfectly — top-naira offer ready!"`;
    } else if (showroom.id === 'LADIPO' && maint?.wasRestoredAccidented && isCleanOrFlip) {
      multiplier = 1.14;
      specialtyBadge = 'TOKUNBO RESTORE KING (+14%)';
      quoteText = '"Clean rebuild! Ladipo buyers snap up restored tokunbo cars fast — here is our sharpest bid."';
    } else if (showroom.id === 'SUPERCARS' && isSuperOrLuxury) {
      multiplier = 1.10;
      specialtyBadge = 'EXOTIC BUYER DESK (+10%)';
      quoteText = '"Victoria Island VIP clients are waiting for luxury stock like this."';
    } else if (showroom.id === 'PICKUPS' && isSuvOrPickup) {
      multiplier = 1.09;
      specialtyBadge = '4X4 & SUV DEMAND (+9%)';
      quoteText = '"Mainland & Lekki buyers want rugged SUVs and 4x4 trucks today."';
    } else if (showroom.id === 'HEAVY_TRUCKS' && isHeavyOrCommercial) {
      multiplier = 1.09;
      specialtyBadge = 'FLEET HAULAGE BID (+9%)';
      quoteText = '"We keep Apapa & Bangote fleet rigs moving — strong trade-in cash ready."';
    } else if (showroom.id === 'ELECTRIC' && spec?.isElectric) {
      multiplier = 1.15;
      specialtyBadge = 'EV PREMIUM (+15%)';
      quoteText = '"Zero-fuel EVs fly off our VI Volt floor — we will beat any petrol dealer quote!"';
    }

    const offerPriceNaira = Math.max(
      150_000,
      Math.round((baseVal.resalePriceNaira * multiplier) / 5_000) * 5_000
    );
    const maxNegotiatedPriceNaira =
      Math.round((offerPriceNaira * (isCleanOrFlip ? 1.11 : 1.06)) / 5_000) * 5_000;

    return {
      dealershipId: showroom.id,
      dealershipName: showroom.name,
      shortName: showroom.shortName,
      icon: showroom.icon,
      accentColor: showroom.accentColor,
      locationName: showroom.locationName,
      isSpecialtyMatch: isPrimaryMatch || multiplier > 1.02,
      offerPriceNaira,
      maxNegotiatedPriceNaira,
      estimatedProfitNaira: offerPriceNaira - baseVal.acquiredCostNaira,
      specialtyBadge,
      quoteText,
    };
  }).sort((a, b) => b.offerPriceNaira - a.offerPriceNaira);
}

export function computeImportedUnitResaleValuation(params: {
  vehicleId: string;
  costPaidNaira: number;
  clearingFeeNaira: number;
  isAccidented?: boolean;
  damagedParts?: string[];
}): {
  resalePriceNaira: number;
  totalInvestedNaira: number;
  estimatedProfitNaira: number;
  conditionTag: 'IMPORT RESALE PROFIT' | 'SALVAGE IMPORT';
} {
  const spec = DEALERSHIP_VEHICLE_MAP[params.vehicleId];
  const retail = spec?.price && spec.price > 0 ? spec.price : 3_000_000;
  const totalInvestedNaira = Math.max(0, Math.round(params.costPaidNaira + params.clearingFeeNaira));
  if (params.isAccidented) {
    const partsLeft = params.damagedParts?.length || 2;
    const repairCost = (params.damagedParts || []).reduce((sum, p) => sum + 180_000, 0);
    const salvageVal = Math.max(
      Math.round(totalInvestedNaira * 0.72),
      Math.round((retail * Math.max(0.55, 0.75 - partsLeft * 0.04)) / 1000) * 1000
    );
    return {
      resalePriceNaira: Math.max(salvageVal, Math.round((retail * 1.15 - repairCost) / 1000) * 1000),
      totalInvestedNaira,
      estimatedProfitNaira: salvageVal - totalInvestedNaira,
      conditionTag: 'SALVAGE IMPORT',
    };
  }
  // Clean imported unit resold for wholesale dealer profit (+18% to +25% over retail / landed cost)
  const resalePriceNaira = Math.round(Math.max(retail * 1.18, totalInvestedNaira * 1.24) / 1000) * 1000;
  return {
    resalePriceNaira,
    totalInvestedNaira,
    estimatedProfitNaira: resalePriceNaira - totalInvestedNaira,
    conditionTag: 'IMPORT RESALE PROFIT',
  };
}

export function getIslandLotAskingPriceBounds(
  vehicleId: string,
  conditionLabel?: string,
  costBasisNaira?: number
): { minNaira: number; maxNaira: number; fairRetailNaira: number } {
  const spec = DEALERSHIP_VEHICLE_MAP[vehicleId];
  const retail = spec?.price && spec.price > 0 ? spec.price : 3_000_000;
  const safeCost =
    typeof costBasisNaira === 'number' && Number.isFinite(costBasisNaira) && costBasisNaira > 0
      ? Math.round(costBasisNaira)
      : retail;
  const label = (conditionLabel || '').toUpperCase();
  const isSalvage = label.includes('SALVAGE') || label.includes('ACCIDENT');
  const isFlip = label.includes('RESTORED') || label.includes('IMPORT');
  const anchor = isSalvage
    ? Math.max(retail * 0.72, safeCost)
    : isFlip
      ? Math.max(retail * 1.22, safeCost * 1.2)
      : Math.max(retail, safeCost);
  const minNaira = Math.max(100_000, Math.round((anchor * 0.5) / 5_000) * 5_000);
  const maxNaira = Math.max(minNaira + 250_000, Math.round((anchor * 1.45) / 5_000) * 5_000);
  return {
    minNaira,
    maxNaira,
    fairRetailNaira: Math.round(anchor / 5_000) * 5_000,
  };
}
