export type MobileCarrierId = 'NTM' | 'YTEL' | 'CLO' | '8MOBILE';

export type DownloadableAppId =
  | 'messages'
  | 'maps'
  | 'bank_app'
  | 'chowdeck'
  | 'tow_service'
  | 'indrive'
  | 'outdrive_pro'
  | 'jobs'
  | 'guide'
  | 'housing'
  | 'short_let'
  | 'rare_bnb'
  | 'tundaheadbutt'
  | 'rankings'
  | 'ags'
  | 'solar_hub'
  | 'car_import'
  | 'fleet_hire'
  | 'vehicle_care'
  | 'qcash'
  | '9ja_stocks'
  | 'naijavest'
  | 'mybiz'
  | 'joppermann'
  | 'pump'
  | 'ads_app'
  | 'spaces'
  | 'ytube'
  | 'pikpok'
  | 'events'
  | 'charity'
  | 'kumia';

export const STARTER_PHONE_APP_IDS = [
  'DIALER',
  'DATA_SETTINGS',
  'HOTSPOT',
  'CONTACTS',
  'APP_MARKET',
] as const;

export const HOME_APP_TO_MARKET_ID: Record<string, DownloadableAppId | undefined> = {
  MESSAGES: 'messages',
  MAPS: 'maps',
  BANK: 'bank_app',
  CHOWDECK: 'chowdeck',
  TOW: 'tow_service',
  OUT_DRIVE: 'indrive',
  OUTDRIVE_PRO: 'outdrive_pro',
  JOBS: 'jobs',
  GUIDE: 'guide',
  HOUSING: 'housing',
  SHORT_LET: 'short_let',
  RARE_BNB: 'rare_bnb',
  TUNDAHEADBUTT: 'tundaheadbutt',
  RANKINGS: 'rankings',
  AGS: 'ags',
  SOLAR_FIRST: 'solar_hub',
  CAR_IMPORT: 'car_import',
  FLEET_HIRE: 'fleet_hire',
  VEHICLE_CARE: 'vehicle_care',
  QCASH: 'qcash',
  '9JA_STOCKS': '9ja_stocks',
  NAIJA_VEST: 'naijavest',
  MY_BIZ: 'mybiz',
  JOPPERMANN: 'joppermann',
  PUMP: 'pump',
  MY_ADS: 'ads_app',
  SERVER_CONNECT: 'spaces',
  YTUBE: 'ytube',
  PIKPOK: 'pikpok',
  EVENTS: 'events',
  CHARITY: 'charity',
  KUMIA: 'kumia',
};

export const MARKET_ID_TO_HOME_APP: Record<DownloadableAppId, string> = {
  messages: 'MESSAGES',
  maps: 'MAPS',
  bank_app: 'BANK',
  chowdeck: 'CHOWDECK',
  tow_service: 'TOW',
  indrive: 'OUT_DRIVE',
  outdrive_pro: 'OUTDRIVE_PRO',
  jobs: 'JOBS',
  guide: 'GUIDE',
  housing: 'HOUSING',
  short_let: 'SHORT_LET',
  rare_bnb: 'RARE_BNB',
  tundaheadbutt: 'TUNDAHEADBUTT',
  rankings: 'RANKINGS',
  ags: 'AGS',
  solar_hub: 'SOLAR_FIRST',
  car_import: 'CAR_IMPORT',
  fleet_hire: 'FLEET_HIRE',
  vehicle_care: 'VEHICLE_CARE',
  qcash: 'QCASH',
  '9ja_stocks': '9JA_STOCKS',
  naijavest: 'NAIJA_VEST',
  mybiz: 'MY_BIZ',
  joppermann: 'JOPPERMANN',
  pump: 'PUMP',
  ads_app: 'MY_ADS',
  spaces: 'SERVER_CONNECT',
  ytube: 'YTUBE',
  pikpok: 'PIKPOK',
  events: 'EVENTS',
  charity: 'CHARITY',
  kumia: 'KUMIA',
};

export function formatAppSize(sizeMb: number): string {
  if (!Number.isFinite(sizeMb) || sizeMb <= 0) return '500 MB';
  if (sizeMb >= 1024) {
    const gb = sizeMb / 1024;
    return `${gb.toFixed(1).replace(/\.0$/, '')} GB`;
  }
  return `${Math.round(sizeMb)} MB`;
}

export function isValidDownloadableAppId(value: unknown): value is DownloadableAppId {
  return typeof value === 'string' && value in MARKET_ID_TO_HOME_APP;
}

export type HomeBroadbandProvider = 'FIBER2' | 'MOONLINK';

export interface HomeBroadbandState {
  provider: HomeBroadbandProvider | null;
  installedDay: number;
  expiresDay: number;
  remainingGb: number;
  monthlyCapGb: number;
  routerLocation: 'ENTRANCE' | 'ROOF';
}

export interface MobileCarrierSpec {
  id: MobileCarrierId;
  name: string;
  tagline: string;
  accentHex: string;
  simSwitchFeeNaira: number;
  baseDrainMultiplier: number;
  bridgeDrainMultiplier: number;
  outskirtsSignalBars: number;
  urbanSignalBars: number;
  networkSpeedLabel: string;
}

export interface DataBundleSpec {
  id: string;
  label: string;
  mb: number;
  basePriceNaira: number;
  validityLabel: string;
}

export interface AppMarketItem {
  id: DownloadableAppId;
  name: string;
  category: string;
  sizeMb: number;
  description: string;
  accent: string;
  badge: string;
}

export interface BroadbandPlanSpec {
  id: HomeBroadbandProvider;
  name: string;
  subtitle: string;
  setupAndMonthlyNaira: number;
  renewalMonthlyNaira: number;
  monthlyCapGb: number;
  durationDays: number;
  worksDuringGridOutage: boolean;
  mountLabel: string;
  description: string;
}

export interface QcashTierSpec {
  tier: 1 | 2 | 3 | 4 | 5 | 6;
  label: string;
  borrowNaira: number;
  repayNaira: number;
  interestPercent: number;
  durationDays: number;
  requirement: string;
}

export interface QcashActiveLoan {
  tier: 1 | 2 | 3 | 4 | 5 | 6;
  principalNaira: number;
  interestNaira: number;
  totalDueNaira: number;
  paidNaira: number;
  borrowedDay: number;
  dueDay: number;
  latePenaltyAppliedDays: number;
  overdueShameSent: boolean;
}

export const QCASH_MONTHLY_LOAN_LIMIT = 2;

export interface QcashState {
  verifiedNumber: string | null;
  unlockedTier: 1 | 2 | 3 | 4 | 5 | 6;
  completedRepayments: number;
  creditFrozen: boolean;
  defaultCount: number;
  activeLoan: QcashActiveLoan | null;
  loanMonthKey?: number;
  monthlyLoansTaken?: number;
}

export interface DirectPhoneChatMessage {
  id: string;
  peerPhone: string;
  peerName: string;
  sender: 'ME' | 'THEM' | 'SYSTEM';
  text: string;
  time: string;
}

export interface NpcPhoneContact {
  id: string;
  name: string;
  role: string;
  phoneNumber: string;
  district: string;
  callReply: string;
  smsReply: string;
}

export const DATA_BURN_RATES_MB = {
  INDRIVE_ACTIVE_PER_MIN: 12.0,
  NT5_CHART_AND_TRADES_PER_MIN: 15.0,
  LAPTOP_FRAUD_AND_RAMAZON_PER_MIN: 18.0,
  HACKED_RIG_ACTIVE_PER_MIN: 45.0,
  ADS_BANK_QCASH_ACTION: 25.0,
  CHAT_AND_CALLS_PER_MIN: 10.0,
  YTUBE_STREAM_PER_MIN: 100.0,
  HEXFLIX_TV_PER_MIN: 100.0,
  LAGOS_SPACES_LIVE_AUDIO_PER_MIN: 25.0,
  FRAUD_TRY_MB: 7168,
  HACKED_RIG_FRAUD_TRY_MB: 18432,
} as const;

export const STARTER_PROMO_CARRIERS: MobileCarrierId[] = ['CLO', '8MOBILE'];
export const STARTER_PROMO_BONUS_MB = 350;

export function isStarterPromoCarrier(carrier: MobileCarrierId): boolean {
  return carrier === 'CLO' || carrier === '8MOBILE';
}

export const MOBILE_CARRIERS: Record<MobileCarrierId, MobileCarrierSpec> = {
  NTM: {
    id: 'NTM',
    name: 'NTM',
    tagline: 'Reliable coverage across bridges & corridors (1.0x drain)',
    accentHex: '#facc15',
    simSwitchFeeNaira: 1200,
    baseDrainMultiplier: 1.0,
    bridgeDrainMultiplier: 1.0,
    outskirtsSignalBars: 4,
    urbanSignalBars: 4,
    networkSpeedLabel: '5G+',
  },
  YTEL: {
    id: 'YTEL',
    name: 'Ytel',
    tagline: 'Fast urban connection, steady bundle burn (1.05x drain)',
    accentHex: '#ef4444',
    simSwitchFeeNaira: 900,
    baseDrainMultiplier: 1.05,
    bridgeDrainMultiplier: 1.1,
    outskirtsSignalBars: 3,
    urbanSignalBars: 4,
    networkSpeedLabel: '5G',
  },
  CLO: {
    id: 'CLO',
    name: 'Clo',
    tagline: 'Budget bundles that burn noticeably fast (1.25x drain · 1st Top-Up Bonus)',
    accentHex: '#22c55e',
    simSwitchFeeNaira: 300,
    baseDrainMultiplier: 1.25,
    bridgeDrainMultiplier: 1.35,
    outskirtsSignalBars: 2,
    urbanSignalBars: 3,
    networkSpeedLabel: '4G',
  },
  '8MOBILE': {
    id: '8MOBILE',
    name: '8mobile',
    tagline: 'Entry prepaid SIM option (1.15x drain · 1st Top-Up Bonus)',
    accentHex: '#10b981',
    simSwitchFeeNaira: 300,
    baseDrainMultiplier: 1.15,
    bridgeDrainMultiplier: 1.25,
    outskirtsSignalBars: 2,
    urbanSignalBars: 3,
    networkSpeedLabel: '4G',
  },
};

export const MOBILE_CARRIER_ORDER: MobileCarrierId[] = ['NTM', 'YTEL', 'CLO', '8MOBILE'];

export const DATA_BUNDLES: DataBundleSpec[] = [
  { id: 'mb_150', label: '150 MB Micro Hustle', mb: 150, basePriceNaira: 300, validityLabel: 'Prepaid' },
  { id: 'mb_300', label: '300 MB Hustle Pack', mb: 300, basePriceNaira: 600, validityLabel: 'Prepaid' },
  { id: 'mb_1000', label: '1 GB Daily Flex', mb: 1024, basePriceNaira: 1500, validityLabel: 'Prepaid' },
  { id: 'mb_3000', label: '3 GB Danfo Streamer', mb: 3072, basePriceNaira: 3800, validityLabel: 'Prepaid' },
  { id: 'mb_8000', label: '8 GB Oga Mega Bundle', mb: 8192, basePriceNaira: 8500, validityLabel: 'Prepaid' },
];

export function getCarrierBundlePrice(bundle: DataBundleSpec, carrier: MobileCarrierId): number {
  const factor =
    carrier === 'NTM' ? 1.18 : carrier === 'YTEL' ? 1.05 : carrier === 'CLO' ? 0.78 : 0.88;
  return Math.max(200, Math.round((bundle.basePriceNaira * factor) / 50) * 50);
}

export const APP_MARKET_CATALOG: AppMarketItem[] = [
  {
    id: 'messages',
    name: 'Messages',
    category: 'Messaging',
    sizeMb: 500,
    description: 'SMS inbox for park alerts, rent notices, driver tips & bank updates.',
    accent: 'from-sky-500 to-blue-600',
    badge: 'SMS INBOX',
  },
  {
    id: 'maps',
    name: 'Lagos Maps',
    category: 'Navigation',
    sizeMb: 1280,
    description: 'Full Lagos road map, bus stops, markets, fuel stations & GPS pins.',
    accent: 'from-emerald-500 to-teal-600',
    badge: 'GPS MAP',
  },
  {
    id: 'bank_app',
    name: 'Eko Bank',
    category: 'Banking',
    sizeMb: 1536,
    description: 'Check account balance, pay bills, transfer Naira & review transaction history.',
    accent: 'from-sky-600 to-indigo-600',
    badge: 'MOBILE BANK',
  },
  {
    id: 'chowdeck',
    name: 'ChowRun',
    category: 'Food Delivery',
    sizeMb: 1200,
    description: 'Order hot Jollof, Suya, cold drinks & Quick Buy vouchers straight to your location.',
    accent: 'from-orange-500 to-rose-500',
    badge: 'FOOD',
  },
  {
    id: 'kumia',
    name: 'Kumia',
    category: 'Shopping',
    sizeMb: 920,
    description: 'Order home electronics & gadgets with delivery (+₦15,000 fee). Cheaper in person at Alaba Market.',
    accent: 'from-amber-500 to-orange-600',
    badge: 'TECH',
  },
  {
    id: 'tow_service',
    name: 'Tow Service',
    category: 'Roadside',
    sizeMb: 650,
    description: 'Call emergency roadside towing to the nearest filling station or mechanic.',
    accent: 'from-orange-500 to-amber-600',
    badge: 'RESCUE',
  },
  {
    id: 'indrive',
    name: 'OutDrive',
    category: 'Rider Transport',
    sizeMb: 2560,
    description: 'Book private car or SUV rides across Lagos stops & GPS pins.',
    accent: 'from-emerald-500 to-green-600',
    badge: 'RIDER APP',
  },
  {
    id: 'outdrive_pro',
    name: 'OutDrive Pro',
    category: 'Driver Partner',
    sizeMb: 5120,
    description: 'Driver dispatch for 2007+ AC cars & SUVs. Accept solo or group rides.',
    accent: 'from-teal-500 to-emerald-700',
    badge: 'DRIVER PRO',
  },
  {
    id: 'jobs',
    name: 'Hustle Jobs',
    category: 'Career & Shift',
    sizeMb: 900,
    description: 'Browse driving shifts, delivery routes & daily Lagos side hustles.',
    accent: 'from-amber-500 to-orange-600',
    badge: 'JOBS',
  },
  {
    id: 'guide',
    name: 'Driver Guide',
    category: 'Handbook',
    sizeMb: 500,
    description: 'Street tips, vehicle rules, LASTWA advice & survival handbook.',
    accent: 'from-sky-500 to-cyan-600',
    badge: 'GUIDE',
  },
  {
    id: 'housing',
    name: 'Housing & Rent',
    category: 'Property',
    sizeMb: 1800,
    description: 'Pay rent, upgrade apartments, buy property & manage home power.',
    accent: 'from-emerald-500 to-sky-600',
    badge: 'HOMES',
  },
  {
    id: 'short_let',
    name: 'Short-Let',
    category: 'Hotels & Stays',
    sizeMb: 1950,
    description: 'Book daily Lagos hotel suites & short-let apartments across districts.',
    accent: 'from-orange-400 to-amber-600',
    badge: 'STAYS',
  },
  {
    id: 'rare_bnb',
    name: 'RareBnB',
    category: 'Hosting',
    sizeMb: 2200,
    description: 'List your owned Lagos properties for daily rental income.',
    accent: 'from-rose-500 to-orange-500',
    badge: 'HOSTING',
  },
  {
    id: 'tundaheadbutt',
    name: 'Tunda Feed',
    category: 'Social News',
    sizeMb: 2800,
    description: 'Lagos street gist, traffic updates, fuel alerts & market rumors.',
    accent: 'from-orange-500 to-red-500',
    badge: 'SOCIAL',
  },
  {
    id: 'rankings',
    name: 'Forbees',
    category: 'Wealth List',
    sizeMb: 1100,
    description: 'Compare your net worth, rides completed & street cred with top moguls.',
    accent: 'from-amber-500 to-yellow-600',
    badge: 'FORBEES LIST',
  },
  {
    id: 'ags',
    name: 'Eko Power',
    category: 'Utilities & Gov',
    sizeMb: 1400,
    description: 'Check NEPA band status, pay electricity bills & review civil documents.',
    accent: 'from-sky-500 to-blue-700',
    badge: 'UTILITIES',
  },
  {
    id: 'solar_hub',
    name: 'Solar App',
    category: 'Energy',
    sizeMb: 1750,
    description: 'Order rooftop solar kits, lithium banks & check home inverter status.',
    accent: 'from-amber-500 to-orange-600',
    badge: 'SOLAR POWER',
  },
  {
    id: 'car_import',
    name: 'Car Import',
    category: 'Auto Trade',
    sizeMb: 3600,
    description: 'Import clean or accidented vehicles, auto parts & track port arrivals.',
    accent: 'from-sky-600 to-cyan-700',
    badge: 'IMPORTS',
  },
  {
    id: 'fleet_hire',
    name: 'Fleet Hire',
    category: 'Vehicle Rentals',
    sizeMb: 2100,
    description: 'Rent out your spare buses and cars for passive daily income.',
    accent: 'from-emerald-500 to-teal-600',
    badge: 'FLEET',
  },
  {
    id: 'vehicle_care',
    name: 'AutoCare',
    category: 'Garage',
    sizeMb: 1600,
    description: 'Monitor engine health, AC compressor, body condition & fuel level.',
    accent: 'from-sky-500 to-blue-600',
    badge: 'GARAGE',
  },
  {
    id: 'qcash',
    name: 'Qcash Loans',
    category: 'Finance',
    sizeMb: 1900,
    description: 'Instant cash loans from ₦10k up to ₦2,000,000 VIP (50% weekly interest).',
    accent: 'from-orange-500 to-rose-500',
    badge: 'LOANS',
  },
  {
    id: '9ja_stocks',
    name: '9ja Stocks',
    category: 'NGX Equities',
    sizeMb: 3072,
    description: 'Invest in Nigerian blue-chip shares like Bangote Cement & NTM-Naija.',
    accent: 'from-sky-500 to-blue-700',
    badge: 'STOCKS',
  },
  {
    id: 'naijavest',
    name: '9jaVest Crypto',
    category: 'Crypto Exchange',
    sizeMb: 4096,
    description: 'Buy BTC & altcoins with Naira and send clean BTC to your Laptop.',
    accent: 'from-emerald-500 to-teal-600',
    badge: 'CRYPTO',
  },
  {
    id: 'mybiz',
    name: 'MyBiz Portal',
    category: 'Business & HR',
    sizeMb: 4608,
    description: 'Register CBC companies, open corporate accounts, lease offices & manage staff.',
    accent: 'from-emerald-500 to-sky-600',
    badge: 'BUSINESS',
  },
  {
    id: 'joppermann',
    name: 'Joppermann',
    category: 'Staff Hiring',
    sizeMb: 1650,
    description: 'Recruit verified Lagos staff for your offices, stores & dealerships.',
    accent: 'from-emerald-600 to-green-700',
    badge: 'HIRING',
  },
  {
    id: 'pump',
    name: 'Pump Delivery',
    category: 'Fuel & Gas',
    sizeMb: 1850,
    description: 'Order diesel, petrol & cooking gas delivered directly to home or office.',
    accent: 'from-orange-500 to-amber-600',
    badge: 'FUEL',
  },
  {
    id: 'ads_app',
    name: 'Ads App',
    category: 'Marketing',
    sizeMb: 2600,
    description: 'Book & manage digital LED billboards on Third Mainland & Lekki highways.',
    accent: 'from-orange-500 to-pink-500',
    badge: 'BILLBOARDS',
  },
  {
    id: 'spaces',
    name: 'Lagos Spaces',
    category: 'Multiplayer',
    sizeMb: 3584,
    description: 'Join online Lagos servers, live park chat & Driver-Conductor Co-Op runs.',
    accent: 'from-sky-500 to-indigo-600',
    badge: 'MULTIPLAYER',
  },
  {
    id: 'ytube',
    name: 'YTUBE',
    category: 'Media Stream',
    sizeMb: 4300,
    description: 'Watch Lagos Afrobeat mixes, street skits & danfo highlights (+Fun).',
    accent: 'from-rose-500 to-orange-500',
    badge: 'VIDEO',
  },
  {
    id: 'pikpok',
    name: 'PikPok',
    category: 'Social',
    sizeMb: 3200,
    description: 'Lagos short-feed social app: follow creators, post compressed snaps & like posts.',
    accent: 'from-fuchsia-500 to-cyan-500',
    badge: 'SOCIAL',
  },
  {
    id: 'events',
    name: 'Events',
    category: 'Parties & Hosting',
    sizeMb: 950,
    description: 'Host house parties, broadcast live Lagos invites & grow your social buzz.',
    accent: 'from-fuchsia-500 to-rose-600',
    badge: 'EVENTS',
  },
  {
    id: 'charity',
    name: 'Charity',
    category: 'Philanthropy',
    sizeMb: 750,
    description: 'Donate monthly (₦100,000 – ₦10,000,000) to Lagos foundations & restore Karma.',
    accent: 'from-emerald-500 to-teal-600',
    badge: 'GIVING',
  },
];

export const HOME_BROADBAND_PLANS: Record<HomeBroadbandProvider, BroadbandPlanSpec> = {
  FIBER2: {
    id: 'FIBER2',
    name: 'Fiber2 Optical',
    subtitle: '₦90k Install + Device · Plans: ₦25k (20Mbps), ₦35k (50Mbps), ₦69k (80Mbps)',
    setupAndMonthlyNaira: 90000,
    renewalMonthlyNaira: 25000,
    monthlyCapGb: 250,
    durationDays: 30,
    worksDuringGridOutage: false,
    mountLabel: 'Indoor Optical ONT Router',
    description: '₦90k installation + router. Monthly plans: ₦25k (20Mbps), ₦35k (50Mbps), ₦69k (80Mbps).',
  },
  MOONLINK: {
    id: 'MOONLINK',
    name: 'Moonlink Satellite',
    subtitle: '₦650k Install + Rooftop Dish · Plans: ₦40k (80Mbps), ₦80k (210Mbps)',
    setupAndMonthlyNaira: 650000,
    renewalMonthlyNaira: 40000,
    monthlyCapGb: 500,
    durationDays: 30,
    worksDuringGridOutage: true,
    mountLabel: '3D Rooftop Satellite Dish',
    description: '₦650k installation + rooftop satellite dish. Monthly plans: ₦40k (80Mbps) & ₦80k (210Mbps) — works 24/7 even during NEPA blackouts.',
  },
};

export const QCASH_TIERS: QcashTierSpec[] = [
  {
    tier: 1,
    label: 'Tier 1 (Starter)',
    borrowNaira: 10000,
    repayNaira: 15000,
    interestPercent: 50,
    durationDays: 7,
    requirement: 'Download Qcash & verify 7-digit number',
  },
  {
    tier: 2,
    label: 'Tier 2 (Hustler)',
    borrowNaira: 50000,
    repayNaira: 75000,
    interestPercent: 50,
    durationDays: 7,
    requirement: 'Repay Tier 1 on time',
  },
  {
    tier: 3,
    label: 'Tier 3 (Express)',
    borrowNaira: 200000,
    repayNaira: 300000,
    interestPercent: 50,
    durationDays: 7,
    requirement: 'Repay Tier 2 on time',
  },
  {
    tier: 4,
    label: 'Tier 4 (Chairman)',
    borrowNaira: 600000,
    repayNaira: 900000,
    interestPercent: 50,
    durationDays: 7,
    requirement: 'Repay Tier 3 on time',
  },
  {
    tier: 5,
    label: 'Tier 5 (Oga)',
    borrowNaira: 1200000,
    repayNaira: 1800000,
    interestPercent: 50,
    durationDays: 7,
    requirement: 'Repay Tier 4 on time',
  },
  {
    tier: 6,
    label: 'Tier 6 (Max VIP)',
    borrowNaira: 2000000,
    repayNaira: 3000000,
    interestPercent: 50,
    durationDays: 7,
    requirement: 'Repay Tier 5 on time',
  },
];

export const NPC_PHONEBOOK: NpcPhoneContact[] = [
  {
    id: 'npc-wire',
    name: 'Wire Cole',
    role: 'Tech Plug / Laptops & Fiber',
    phoneNumber: '771-4092',
    district: 'Computer Village, Ikeja',
    callReply: 'Yo boss! My line dey sharp. Need laptop upgrade, Fiber2 setup, or darkweb route? Pull up Ikeja!',
    smsReply: 'Wire: Drop by Computer Village or check EkoBrowse on your study desk laptop.',
  },
  {
    id: 'npc-mechanic',
    name: 'Baba Kazeem',
    role: 'Master Mechanic',
    phoneNumber: '304-8821',
    district: 'Ladipo Auto Park',
    callReply: 'Omo! Your engine dey knock or tyre wear out? Bring am Ladipo or buy repair kit quick-quick!',
    smsReply: 'Baba Kazeem: Check your radiator & oil gauge before crossing Third Mainland!',
  },
  {
    id: 'npc-chinedu',
    name: 'Bro Chinedu',
    role: 'Senior Park Driver',
    phoneNumber: '519-2034',
    district: 'Oshodi Terminal',
    callReply: 'My guy! Hustle tight today? Watch out for LASTWA near Yaba and pay your daily NURTW ticket early.',
    smsReply: 'Bro Chinedu: Early morning Airport & VI trips pay highest today, stay sharp.',
  },
  {
    id: 'npc-landlord',
    name: 'Chief Adeyemi (Landlord)',
    role: 'Property & Tenancy',
    phoneNumber: '612-7740',
    district: 'Surulere / Lagos',
    callReply: 'My tenant! Hope your rent and NEPA power bill are intact? Pay on your phone before interest climbs!',
    smsReply: 'Chief Adeyemi: Remember you can install Moonlink satellite dish or Fiber2 in your flat anytime.',
  },
  {
    id: 'npc-qcash-desk',
    name: 'Qcash Recovery Desk',
    role: 'Automated Loan Hotline',
    phoneNumber: '900-1150',
    district: 'Victoria Island FinTech',
    callReply: 'QCASH NOTICE: All Tier loans carry 50% weekly interest due in 7 days. Repay early to unlock up to ₦2,000,000 VIP!',
    smsReply: 'QCASH: Do not default! Overdue loans freeze your tier and alert your contact list.',
  },
];

export function normalizePhoneDigits(input: string): string {
  return String(input || '').replace(/\D/g, '').slice(0, 7);
}

export function format7DigitPhone(input: string): string {
  const digits = normalizePhoneDigits(input);
  if (digits.length !== 7) return digits || '000-0000';
  return `${digits.slice(0, 3)}-${digits.slice(3)}`;
}

export function generateUniqueLagosPhoneNumber(): string {
  const firstDigits = ['2', '3', '4', '5', '6', '7', '8'];
  const d0 = firstDigits[Math.floor(Math.random() * firstDigits.length)];
  const rest = String(Math.floor(100000 + Math.random() * 900000));
  return `${d0}${rest.slice(0, 2)}-${rest.slice(2)}`;
}

export function createDefaultQcashState(): QcashState {
  return {
    verifiedNumber: null,
    unlockedTier: 1,
    completedRepayments: 0,
    creditFrozen: false,
    defaultCount: 0,
    activeLoan: null,
    loanMonthKey: 0,
    monthlyLoansTaken: 0,
  };
}

export function createDefaultHomeBroadband(): HomeBroadbandState {
  return {
    provider: null,
    installedDay: 0,
    expiresDay: 0,
    remainingGb: 0,
    monthlyCapGb: 0,
    routerLocation: 'ENTRANCE',
  };
}

export function isHomeBroadbandActive(
  broadband: HomeBroadbandState | undefined,
  dayNumber: number,
  homePowerOnline: boolean
): boolean {
  if (!broadband?.provider) return false;
  if (broadband.expiresDay < dayNumber || broadband.remainingGb <= 0) return false;
  if (broadband.provider === 'MOONLINK') return true;
  return homePowerOnline;
}

export function getCarrierSignalAtPlace(
  carrierId: MobileCarrierId,
  placeName: string | undefined
): { bars: 1 | 2 | 3 | 4; speedBadge: string; drainMultiplier: number } {
  const spec = MOBILE_CARRIERS[carrierId] || MOBILE_CARRIERS.NTM;
  const p = (placeName || '').toLowerCase();
  const isBridgeOrOutskirts =
    p.includes('bridge') ||
    p.includes('third mainland') ||
    p.includes('apapa') ||
    p.includes('badagry') ||
    p.includes('airport') ||
    p.includes('expressway');
  const bars = (isBridgeOrOutskirts ? spec.outskirtsSignalBars : spec.urbanSignalBars) as 1 | 2 | 3 | 4;
  const drainMultiplier = isBridgeOrOutskirts ? spec.bridgeDrainMultiplier : spec.baseDrainMultiplier;
  return {
    bars,
    speedBadge: bars <= 1 ? 'E' : bars === 2 ? '3G' : spec.networkSpeedLabel,
    drainMultiplier,
  };
}
