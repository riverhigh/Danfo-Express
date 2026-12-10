export type MobileCarrierId = 'NTM' | 'YTEL' | 'CLO' | '8MOBILE';

export type DownloadableAppId =
  | 'qcash'
  | 'indrive'
  | 'naijavest'
  | 'ads_app'
  | 'spaces'
  | 'ytube'
  | 'hexflix'
  | 'solar_hub';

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

export interface QcashState {
  verifiedNumber: string | null;
  unlockedTier: 1 | 2 | 3 | 4 | 5 | 6;
  completedRepayments: number;
  creditFrozen: boolean;
  defaultCount: number;
  activeLoan: QcashActiveLoan | null;
}

export interface DirectPhoneChatMessage {
  id: string;
  peerPhone: string;
  peerName: string;
  sender: 'ME' | 'THEM' | 'SYSTEM';
  text: string;
  time: string;
}

export interface HexflixTitle {
  id: string;
  title: string;
  genre: string;
  durationLabel: string;
  dataCostMb: number;
  funGain: number;
  energyDelta: number;
  minutesAdvanced: number;
  synopsis: string;
  posterGradient: string;
}

export interface YtubeVideo {
  id: string;
  title: string;
  channel: string;
  viewsLabel: string;
  durationLabel: string;
  dataCostMb: number;
  funGain: number;
  socialGain: number;
  minutesAdvanced: number;
  thumbnailAccent: string;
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

export const MOBILE_CARRIERS: Record<MobileCarrierId, MobileCarrierSpec> = {
  NTM: {
    id: 'NTM',
    name: 'NTM',
    tagline: 'Widest Lagos Coverage · Bridges, Mainland & Island',
    accentHex: '#facc15',
    simSwitchFeeNaira: 1500,
    baseDrainMultiplier: 1.0,
    bridgeDrainMultiplier: 1.05,
    outskirtsSignalBars: 4,
    urbanSignalBars: 4,
    networkSpeedLabel: '5G+',
  },
  YTEL: {
    id: 'YTEL',
    name: 'Ytel',
    tagline: 'Fast Urban 4G/5G Speed · High Bandwidth Streams',
    accentHex: '#ef4444',
    simSwitchFeeNaira: 1200,
    baseDrainMultiplier: 1.12,
    bridgeDrainMultiplier: 1.28,
    outskirtsSignalBars: 3,
    urbanSignalBars: 4,
    networkSpeedLabel: '5G',
  },
  CLO: {
    id: 'CLO',
    name: 'Clo',
    tagline: 'Cheapest Data Bundles · Slower on Bridges & Outskirts',
    accentHex: '#22c55e',
    simSwitchFeeNaira: 800,
    baseDrainMultiplier: 1.18,
    bridgeDrainMultiplier: 1.65,
    outskirtsSignalBars: 1,
    urbanSignalBars: 3,
    networkSpeedLabel: '4G',
  },
  '8MOBILE': {
    id: '8MOBILE',
    name: '8mobile',
    tagline: 'Budget Hustler SIM · Steady City Calls & SMS',
    accentHex: '#10b981',
    simSwitchFeeNaira: 700,
    baseDrainMultiplier: 1.08,
    bridgeDrainMultiplier: 1.4,
    outskirtsSignalBars: 2,
    urbanSignalBars: 3,
    networkSpeedLabel: '4G',
  },
};

export const MOBILE_CARRIER_ORDER: MobileCarrierId[] = ['NTM', 'YTEL', 'CLO', '8MOBILE'];

export const DATA_BUNDLES: DataBundleSpec[] = [
  { id: 'mb_300', label: '300 MB Hustle Pack', mb: 300, basePriceNaira: 600, validityLabel: 'Prepaid' },
  { id: 'mb_1000', label: '1 GB Daily Flex', mb: 1024, basePriceNaira: 1500, validityLabel: 'Prepaid' },
  { id: 'mb_3000', label: '3 GB Danfo Streamer', mb: 3072, basePriceNaira: 3800, validityLabel: 'Prepaid' },
  { id: 'mb_8000', label: '8 GB Oga Mega Bundle', mb: 8192, basePriceNaira: 8500, validityLabel: 'Prepaid' },
];

export function getCarrierBundlePrice(bundle: DataBundleSpec, carrier: MobileCarrierId): number {
  const factor =
    carrier === 'NTM' ? 1.18 : carrier === 'YTEL' ? 1.05 : carrier === 'CLO' ? 0.78 : 0.88;
  return Math.max(300, Math.round((bundle.basePriceNaira * factor) / 50) * 50);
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
    name: 'inDrive',
    category: 'Transport',
    sizeMb: 85,
    description: 'Accept private ride-hailing trips across Lagos Mainland & Island.',
    accent: 'from-lime-500 to-emerald-600',
    badge: 'RIDE-HAIL',
  },
  {
    id: 'naijavest',
    name: 'NaijaVest',
    category: 'Stocks & Crypto',
    sizeMb: 70,
    description: 'Trade NGX blue chips (Bangote, Lagoona Air) & BTC/ETH/USDT in real time.',
    accent: 'from-emerald-600 to-teal-700',
    badge: 'NGX + CRYPTO',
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
    id: 'spaces',
    name: 'Lagos Spaces',
    category: 'Multiplayer',
    sizeMb: 55,
    description: 'Join online Lagos servers, live voice/chat parks & Driver-Conductor Co-Op runs.',
    accent: 'from-sky-500 to-indigo-600',
    badge: 'ONLINE CO-OP',
  },
  {
    id: 'ytube',
    name: 'YTUBE',
    category: 'Video',
    sizeMb: 95,
    description: 'Stream Lagos street vlogs, Afrobeats sessions & Danfo tuning videos.',
    accent: 'from-red-600 to-rose-700',
    badge: 'STREAMING',
  },
  {
    id: 'hexflix',
    name: 'Hexflix',
    category: 'Cinema',
    sizeMb: 120,
    description: 'Watch Nollywood blockbusters & Lagos crime series on Phone, Laptop or Smart TV.',
    accent: 'from-red-700 to-zinc-900',
    badge: 'HD MOVIES',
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
];

export const HOME_BROADBAND_PLANS: Record<HomeBroadbandProvider, BroadbandPlanSpec> = {
  FIBER2: {
    id: 'FIBER2',
    name: 'Fiber2 Optical',
    subtitle: 'Fast Urban Optical Fiber Router',
    setupAndMonthlyNaira: 28000,
    renewalMonthlyNaira: 22000,
    monthlyCapGb: 300,
    durationDays: 30,
    worksDuringGridOutage: false,
    mountLabel: 'Indoor Optical ONT Router',
    description: 'Blazing urban fiber for Smart TV, Laptop & Phone at home. Needs home power/inverter online.',
  },
  MOONLINK: {
    id: 'MOONLINK',
    name: 'Moonlink Satellite',
    subtitle: 'Rooftop Dish · Zero Network Drops',
    setupAndMonthlyNaira: 68000,
    renewalMonthlyNaira: 45000,
    monthlyCapGb: 1000,
    durationDays: 30,
    worksDuringGridOutage: true,
    mountLabel: '3D Rooftop Satellite Dish',
    description: 'Mounts a white Moonlink dish on your roof. 1 TB/mo high-speed Wi-Fi even when NEPA or cell towers drop.',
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

export const HEXFLIX_CATALOG: HexflixTitle[] = [
  {
    id: 'hf-third-mainland',
    title: 'King of Third Mainland',
    genre: 'Crime Thriller · 1 Season',
    durationLabel: '48m',
    dataCostMb: 185,
    funGain: 32,
    energyDelta: -4,
    minutesAdvanced: 45,
    synopsis: 'A night-shift Danfo syndicate races against EFCC raids and Apapa port kingpins.',
    posterGradient: 'from-amber-700 via-red-800 to-zinc-950',
  },
  {
    id: 'hf-lekki-wires',
    title: 'Lekki After Dark',
    genre: 'Drama · Feature Film',
    durationLabel: '1h 15m',
    dataCostMb: 240,
    funGain: 42,
    energyDelta: -6,
    minutesAdvanced: 65,
    synopsis: 'Fast crypto money, rooftop lounges, and one fatal betrayal on Admiralty Way.',
    posterGradient: 'from-fuchsia-800 via-purple-900 to-slate-950',
  },
  {
    id: 'hf-mushin-gold',
    title: 'Yellow Bus Chronicles',
    genre: 'Comedy · S2 E4',
    durationLabel: '35m',
    dataCostMb: 130,
    funGain: 26,
    energyDelta: -2,
    minutesAdvanced: 30,
    synopsis: 'An eccentric Mushin conductor tries to win a ₦500k bet before closing rush hour.',
    posterGradient: 'from-yellow-600 via-amber-800 to-stone-950',
  },
  {
    id: 'hf-victoria-heist',
    title: 'VI Server Breach',
    genre: 'Cyber Heist · Feature Film',
    durationLabel: '58m',
    dataCostMb: 210,
    funGain: 36,
    energyDelta: -5,
    minutesAdvanced: 55,
    synopsis: 'When the city fiber backbone goes dark, only Moonlink dishes keep the signal alive.',
    posterGradient: 'from-cyan-800 via-slate-900 to-black',
  },
];

export const YTUBE_FEED: YtubeVideo[] = [
  {
    id: 'yt-oshodi-pov',
    title: 'Oshodi to CMS in 14 Minutes? Crazy Danfo POV!',
    channel: 'LagosWheelsTV',
    viewsLabel: '412K views',
    durationLabel: '14:22',
    dataCostMb: 65,
    funGain: 16,
    socialGain: 6,
    minutesAdvanced: 15,
    thumbnailAccent: 'from-amber-500 to-orange-700',
  },
  {
    id: 'yt-solar-review',
    title: 'Moonlink Satellite vs Fiber2 in Lekki — Honest Speed Test',
    channel: 'NaijaTechBro',
    viewsLabel: '198K views',
    durationLabel: '11:08',
    dataCostMb: 55,
    funGain: 14,
    socialGain: 5,
    minutesAdvanced: 12,
    thumbnailAccent: 'from-sky-500 to-indigo-700',
  },
  {
    id: 'yt-afrobeats-mix',
    title: 'Midnight Eko Bridge Afrobeats & Amapiano Mix (4K)',
    channel: 'DJ Yaba',
    viewsLabel: '1.2M views',
    durationLabel: '28:40',
    dataCostMb: 95,
    funGain: 24,
    socialGain: 10,
    minutesAdvanced: 25,
    thumbnailAccent: 'from-rose-600 to-purple-800',
  },
  {
    id: 'yt-qcash-rant',
    title: 'HOW QCASH SENT MY NUMBER TO ALL MY CONTACTS 😭',
    channel: 'GidiGistDaily',
    viewsLabel: '860K views',
    durationLabel: '09:45',
    dataCostMb: 48,
    funGain: 18,
    socialGain: 8,
    minutesAdvanced: 10,
    thumbnailAccent: 'from-emerald-600 to-teal-900',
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
