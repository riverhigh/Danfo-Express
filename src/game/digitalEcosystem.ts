export type MobileCarrierId = 'NTM' | 'YTEL' | 'CLO' | '8MOBILE';

export type DownloadableAppId =
  | 'qcash'
  | 'indrive'
  | 'outdrive_pro'
  | 'naijavest'
  | '9ja_stocks'
  | 'ads_app'
  | 'mybiz'
  | 'spaces'
  | 'solar_hub'
  | 'ytube';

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
    id: 'qcash',
    name: 'Qcash Loans',
    category: 'Finance',
    sizeMb: 45,
    description: 'Instant predatory cash loans from ₦10k up to ₦2,000,000 VIP. 50% weekly interest.',
    accent: 'from-rose-600 to-orange-600',
    badge: '50% APR/WK',
  },
  {
    id: 'indrive',
    name: 'OutDrive',
    category: 'Rider Transport',
    sizeMb: 75,
    description: 'Book private car or SUV rides across Lagos stops & GPS pins (₦14k–₦80k based on route & group size).',
    accent: 'from-lime-500 to-emerald-600',
    badge: 'RIDER APP',
  },
  {
    id: 'outdrive_pro',
    name: 'OutDrive Pro',
    category: 'Driver Partner',
    sizeMb: 90,
    description: 'Driver dispatch for 2007+ AC cars & SUVs. Accept solo or group rides (₦14k–₦80k) matched to your current Lagos lot.',
    accent: 'from-emerald-500 to-teal-700',
    badge: 'DRIVER PRO',
  },
  {
    id: 'naijavest',
    name: '9jaVest Crypto',
    category: 'Crypto Exchange',
    sizeMb: 70,
    description: 'Buy BTC & 8 altcoins with Naira and send clean BTC to your Laptop. Hacked BTC must be washed separately.',
    accent: 'from-emerald-600 to-teal-700',
    badge: '9 COINS',
  },
  {
    id: '9ja_stocks',
    name: '9ja Stocks',
    category: 'NGX Equities',
    sizeMb: 52,
    description: 'Invest in NGX blue-chip shares (Bangote Cement, Refinery, Lagoona Air, Purple Malls, MTN-Naija).',
    accent: 'from-sky-600 to-blue-800',
    badge: 'NGX STOCKS',
  },
  {
    id: 'ads_app',
    name: 'Ads App',
    category: 'Business',
    sizeMb: 60,
    description: 'Book & manage digital LED billboards on Third Mainland & Lekki highways.',
    accent: 'from-fuchsia-600 to-purple-700',
    badge: 'BILLBOARDS',
  },
  {
    id: 'mybiz',
    name: 'MyBiz Portal',
    category: 'CBC & Office HR',
    sizeMb: 62,
    description: 'Register up to 5 CBC companies, request company bank accounts, rent 5 Lagos offices, hire NPC staff & resell gadgets/furniture.',
    accent: 'from-amber-500 to-emerald-700',
    badge: 'CBC · HR',
  },
  {
    id: 'spaces',
    name: 'Lagos Spaces',
    category: 'Multiplayer',
    sizeMb: 55,
    description: 'Join online Lagos servers, live voice/chat parks & Driver-Conductor Co-Op runs.',
    accent: 'from-sky-500 to-indigo-600',
    badge: 'ONLINE CO-OP',
  },
  {
    id: 'solar_hub',
    name: 'Solar App',
    category: 'Energy',
    sizeMb: 40,
    description: 'Order rooftop solar kits, lithium banks & monitor home NEPA / inverter status.',
    accent: 'from-amber-500 to-orange-600',
    badge: 'POWER TECH',
  },
  {
    id: 'ytube',
    name: 'YTUBE',
    category: 'Media Stream',
    sizeMb: 65,
    description: 'Watch Lagos Afrobeat mixes, street skits & danfo highlights (100 MB/min · +Fun).',
    accent: 'from-rose-600 to-red-700',
    badge: '100 MB/MIN',
  },
];

export const HOME_BROADBAND_PLANS: Record<HomeBroadbandProvider, BroadbandPlanSpec> = {
  FIBER2: {
    id: 'FIBER2',
    name: 'Fiber2 Optical',
    subtitle: '250 GB / 30 Days · House Laptop, Smart TV & Home Wi-Fi',
    setupAndMonthlyNaira: 28000,
    renewalMonthlyNaira: 22000,
    monthlyCapGb: 250,
    durationDays: 30,
    worksDuringGridOutage: false,
    mountLabel: 'Indoor Optical ONT Router',
    description: '250 GB monthly optical fiber serving House Laptop, Smart TV & Home Wi-Fi. Needs home power/inverter online.',
  },
  MOONLINK: {
    id: 'MOONLINK',
    name: 'Moonlink Satellite',
    subtitle: '500 GB / 30 Days · House Laptop, Smart TV, Home Wi-Fi & Rooftop Dish',
    setupAndMonthlyNaira: 68000,
    renewalMonthlyNaira: 45000,
    monthlyCapGb: 500,
    durationDays: 30,
    worksDuringGridOutage: true,
    mountLabel: '3D Rooftop Satellite Dish',
    description: 'Mounts a white Moonlink Rooftop Dish for House Laptop, Smart TV & Home Wi-Fi. 500 GB/30d even during grid blackouts.',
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
    callReply: 'My guy! Hustle tight today? Watch out for LASTMA near Yaba and pay your daily NURTW ticket early.',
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
