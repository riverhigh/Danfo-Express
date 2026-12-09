import {
  CryptoSymbol,
  DrugItemId,
  LaptopPrivacyTier,
  MarketAssetId,
  NaijaVestPortfolio,
  OwnedBusinessRecord,
  OwnedExportBusinessRecord,
  OwnedPropertyRecord,
  RentedCommercialProperty,
  StockSymbol,
} from '../types/game';
import type { TundaPost } from './tundaFeed';

export interface MarketAssetDef {
  id: MarketAssetId;
  ticker: string;
  name: string;
  kind: 'STOCK' | 'CRYPTO';
  sector: string;
  basePriceNaira: number;
  minPriceNaira: number;
  maxPriceNaira: number;
  volatility: number;
  icon: string;
  newsKeywords: string[];
  description: string;
}

export const NAIJAVEST_STOCKS: MarketAssetDef[] = [
  {
    id: 'BANGOTE_CEMENT',
    ticker: 'BGCEM',
    name: 'Bangote Cement PLC',
    kind: 'STOCK',
    sector: 'NGX Industrials',
    basePriceNaira: 680,
    minPriceNaira: 390,
    maxPriceNaira: 1450,
    volatility: 0.065,
    icon: '🧱',
    newsKeywords: ['bridge', 'road', 'pothole', 'estate', 'cement', 'lekki', '2004', 'duplex'],
    description: 'Dominates Lagos concrete supply for bridges, high-rises & Lekki developments.',
  },
  {
    id: 'BANGOTE_REFINERY',
    ticker: 'BGREF',
    name: 'Bangote Refinery & Sugar',
    kind: 'STOCK',
    sector: 'NGX Energy & Foods',
    basePriceNaira: 1450,
    minPriceNaira: 820,
    maxPriceNaira: 3100,
    volatility: 0.08,
    icon: '🛢️',
    newsKeywords: ['fuel', 'petrol', 'refinery', 'bangote', 'epe', 'jerrycan', 'queue', 'diesel', 'power'],
    description: 'Mega-refinery & consumer sugar giant sensitive to Lagos fuel pumps & Epe logistics.',
  },
  {
    id: 'LAGOONA_AIR',
    ticker: 'LAGAIR',
    name: 'Lagoona Air',
    kind: 'STOCK',
    sector: 'NGX Aviation',
    basePriceNaira: 320,
    minPriceNaira: 165,
    maxPriceNaira: 780,
    volatility: 0.09,
    icon: '✈️',
    newsKeywords: ['airport', 'mmia', 'flight', 'travel', 'tourist', 'hotel', 'rarebnb'],
    description: 'Domestic & regional carrier flying daily routes out of MMIA Ikeja.',
  },
  {
    id: 'PURPLE_MALLS',
    ticker: 'PRPL',
    name: 'Purple Malls REIT',
    kind: 'STOCK',
    sector: 'NGX Retail & Real Estate',
    basePriceNaira: 510,
    minPriceNaira: 290,
    maxPriceNaira: 1120,
    volatility: 0.06,
    icon: '🏬',
    newsKeywords: ['mall', 'lekki', 'maryland', 'ads', 'billboard', 'suya', 'shop', 'club', 'muilox'],
    description: 'Owns Victoria Island, Lekki & Maryland flagship retail malls and LED screens.',
  },
  {
    id: 'MTN_NAIJA',
    ticker: 'MTNN',
    name: 'MTN-Naija Telecom',
    kind: 'STOCK',
    sector: 'NGX Telecoms & Fintech',
    basePriceNaira: 425,
    minPriceNaira: 250,
    maxPriceNaira: 980,
    volatility: 0.055,
    icon: '📡',
    newsKeywords: ['phone', 'data', 'pos', 'bank', 'solar', 'tech', 'darkweb', 'efcc', 'crypto'],
    description: 'Powers Lagos 5G towers, mobile POS agents, and digital payment rails.',
  },
];

export const NAIJAVEST_CRYPTO: MarketAssetDef[] = [
  {
    id: 'BTC',
    ticker: 'BTC',
    name: 'Bitcoin',
    kind: 'CRYPTO',
    sector: 'Layer-1 · Darkweb Settlement',
    basePriceNaira: 142_000_000,
    minPriceNaira: 78_000_000,
    maxPriceNaira: 265_000_000,
    volatility: 0.095,
    icon: '₿',
    newsKeywords: ['btc', 'bitcoin', 'crypto', 'efcc', 'naira', 'dollar', 'darkweb', 'wire'],
    description: 'Decentralized settlement coin. Required to fund your Laptop Dark Web Wallet.',
  },
  {
    id: 'ETH',
    ticker: 'ETH',
    name: 'Ethereum',
    kind: 'CRYPTO',
    sector: 'Smart Contracts',
    basePriceNaira: 4_850_000,
    minPriceNaira: 2_300_000,
    maxPriceNaira: 9_600_000,
    volatility: 0.11,
    icon: 'Ξ',
    newsKeywords: ['tech', 'eth', 'solar', 'ev', 'naijavest', 'crypto'],
    description: 'High-beta smart contract asset popular among VI tech founders.',
  },
  {
    id: 'USDT',
    ticker: 'USDT',
    name: 'Tether USD',
    kind: 'CRYPTO',
    sector: 'FX-Pegged Stablecoin',
    basePriceNaira: 1_620,
    minPriceNaira: 1_380,
    maxPriceNaira: 2_150,
    volatility: 0.025,
    icon: '₮',
    newsKeywords: ['naira', 'bank', 'cbn', 'fx', 'dollar', 'import', 'apapa'],
    description: 'Tracks parallel Lagos FX liquidity as a digital Naira hedge.',
  },
];

export const ALL_MARKET_ASSETS: MarketAssetDef[] = [...NAIJAVEST_STOCKS, ...NAIJAVEST_CRYPTO];

export const MARKET_ASSET_MAP: Record<MarketAssetId, MarketAssetDef> = Object.fromEntries(
  ALL_MARKET_ASSETS.map((a) => [a.id, a])
) as Record<MarketAssetId, MarketAssetDef>;

export function createDefaultMarketPrices(): Record<MarketAssetId, number> {
  const out = {} as Record<MarketAssetId, number>;
  ALL_MARKET_ASSETS.forEach((a) => {
    out[a.id] = a.basePriceNaira;
  });
  return out;
}

export function createDefaultNaijaVestPortfolio(): NaijaVestPortfolio {
  const base = createDefaultMarketPrices();
  return {
    stockHoldings: {},
    stockAvgCostNaira: {},
    cryptoHoldings: {},
    cryptoAvgCostNaira: {},
    marketPricesNaira: { ...base },
    prevMarketPricesNaira: { ...base },
    lastMarketHeadlineDriver: 'NGX & Crypto desks open steady across Lagos Island.',
    lastMarketDay: 1,
  };
}

export function tickMarketWithNews(
  portfolio: NaijaVestPortfolio,
  recentPosts: TundaPost[],
  dayNumber: number
): NaijaVestPortfolio {
  const current = portfolio?.marketPricesNaira || createDefaultMarketPrices();
  const nextPrices = { ...current };
  const headlines = recentPosts.slice(0, 6);
  let driverText = 'Intraday NGX & crypto liquidity pulse across Victoria Island.';

  ALL_MARKET_ASSETS.forEach((asset) => {
    const curPrice = current[asset.id] || asset.basePriceNaira;
    const randomSwing = (Math.random() * 2 - 1) * asset.volatility;
    let newsBias = 0;

    for (const post of headlines) {
      const hay = `${post.title} ${post.content} ${post.location}`.toLowerCase();
      const hits = asset.newsKeywords.some((kw) => hay.includes(kw));
      if (!hits) continue;

      const negativeWords = [
        'ban',
        'raid',
        'efcc',
        'ndlea',
        'crash',
        'scarcity',
        'queue',
        'impound',
        'arrest',
        'gridlock',
        'fine',
        'knock',
      ];
      const positiveWords = [
        'surge',
        'boom',
        'record',
        'expand',
        'open',
        'new',
        'profit',
        'solar',
        'clean',
        'luxury',
        'rally',
      ];
      const isNegative = negativeWords.some((w) => hay.includes(w));
      const isPositive = positiveWords.some((w) => hay.includes(w));

      if (isNegative && !isPositive) {
        // BTC/USDT often rise slightly on Naira/crackdown news unless it is an EFCC crypto crackdown
        if (asset.id === 'USDT') newsBias += 0.018;
        else newsBias -= asset.volatility * 0.65;
        driverText = `TundeHeadbutt Wire: "${post.title.slice(0, 58)}..." shook ${asset.ticker}`;
      } else if (isPositive) {
        newsBias += asset.volatility * 0.72;
        driverText = `TundeHeadbutt Wire: "${post.title.slice(0, 58)}..." lifted ${asset.ticker}`;
      } else {
        newsBias += (Math.random() > 0.45 ? 1 : -1) * asset.volatility * 0.4;
      }
      break;
    }

    // Mild mean reversion toward base price so assets stay playable
    const meanPull = ((asset.basePriceNaira - curPrice) / asset.basePriceNaira) * 0.08;
    const factor = 1 + randomSwing + newsBias + meanPull;
    const rawNext = curPrice * Math.max(0.75, Math.min(1.28, factor));
    const rounded =
      asset.basePriceNaira >= 100_000
        ? Math.round(rawNext / 1000) * 1000
        : Math.max(10, Math.round(rawNext));
    nextPrices[asset.id] = Math.max(asset.minPriceNaira, Math.min(asset.maxPriceNaira, rounded));
  });

  return {
    ...portfolio,
    prevMarketPricesNaira: { ...current },
    marketPricesNaira: nextPrices,
    lastMarketHeadlineDriver: driverText,
    lastMarketDay: dayNumber,
  };
}

export interface PrivacyTierSpec {
  id: LaptopPrivacyTier;
  name: string;
  priceNaira: number;
  traceReductionPercent: number;
  traceMultiplier: number;
  exposedRiskLabel: string;
  description: string;
}

export const LAPTOP_PRIVACY_TIERS: Record<LaptopPrivacyTier, PrivacyTierSpec> = {
  NONE: {
    id: 'NONE',
    name: 'Bare Browser (No Protection)',
    priceNaira: 0,
    traceReductionPercent: 0,
    traceMultiplier: 1.0,
    exposedRiskLabel: '[EXPOSED IP — EFCC TRACE RISK: 95%]',
    description: 'Direct Lagos ISP IP exposed. Dark-web links trigger an immediate EFCC trace alert.',
  },
  VPN: {
    id: 'VPN',
    name: 'Standard VPN',
    priceNaira: 180_000,
    traceReductionPercent: 45,
    traceMultiplier: 0.55,
    exposedRiskLabel: 'Encrypted Tunnel (-45% Trace)',
    description: 'Unlocks dark-web .onion sites and lowers EFCC digital trace buildup by 45%.',
  },
  SOCKS5: {
    id: 'SOCKS5',
    name: 'Residential SOCKS5 Proxy',
    priceNaira: 650_000,
    traceReductionPercent: 80,
    traceMultiplier: 0.2,
    exposedRiskLabel: 'Rotating Clean IPs (-80% Trace)',
    description: 'Clean rotating residential IPs that cut EFCC digital trace buildup by 80% on big runs.',
  },
};

export interface DarkwebMarketKit {
  id: string;
  title: string;
  category: 'SPOOF_KIT' | 'CLIENT_LEADS' | 'CASHOUT_ROUTE' | 'CONTRABAND_DROP';
  btcCost: number;
  nairaPayout: number;
  traceRiskBase: number;
  streetHeatGain: number;
  contrabandBundle?: Partial<Record<DrugItemId, number>>;
  badge: string;
  description: string;
}

export const DARKWEB_LAPTOP_KITS: DarkwebMarketKit[] = [
  {
    id: 'dw-spoof-template',
    title: 'Spoofed Offshore Wire Template',
    category: 'SPOOF_KIT',
    btcCost: 0.0008,
    nairaPayout: 245_000,
    traceRiskBase: 22,
    streetHeatGain: 3,
    badge: 'STARTER KIT',
    description: 'Pay in BTC for spoofed corporate invoice scripts. Clears fast into uncleaned cash.',
  },
  {
    id: 'dw-vip-lead-pack',
    title: 'Verified Island Client Lead Dump',
    category: 'CLIENT_LEADS',
    btcCost: 0.0018,
    nairaPayout: 590_000,
    traceRiskBase: 32,
    streetHeatGain: 5,
    badge: 'HIGH YIELD',
    description: 'High-ticket spoofed procurement leads targeting Lekki & VI luxury brokers.',
  },
  {
    id: 'dw-contraband-crate',
    title: 'Encrypted Apapa Contraband Drop',
    category: 'CONTRABAND_DROP',
    btcCost: 0.0022,
    nairaPayout: 0,
    traceRiskBase: 24,
    streetHeatGain: 16,
    contrabandBundle: { LOUD_PACK: 2, COLOS_VIAL: 2 },
    badge: 'VEHICLE STASH',
    description: 'Drops 2× Cali Loud + 2× Colos Vials into your vehicle hidden compartment (NDLEA risk!).',
  },
  {
    id: 'dw-escrow-cashout',
    title: 'Whale Dark-Escrow Liquidation Route',
    category: 'CASHOUT_ROUTE',
    btcCost: 0.0038,
    nairaPayout: 1_320_000,
    traceRiskBase: 46,
    streetHeatGain: 8,
    badge: 'HEAVY RISK',
    description: 'Massive underground payout. Without Residential SOCKS5 Proxy & legit cover, EFCC heat explodes.',
  },
];

export const WIRE_NPC_INFO = {
  id: 'npc-tunde-wire-cole',
  name: 'Tunde "Wire" Cole',
  alias: 'HK / Wire',
  role: 'Underground Tech & Darkweb Broker',
  district: 'Lekki / Maryland Lounge',
  avatar: '🕶️',
  laptopPriceNaira: 220_000,
  minBankCashRequired: 50_000,
  x: -18.5,
  z: 1645, // Right by Maryland Lounge / Interchange corridor
} as const;

export interface LegitCoverSummary {
  legitCoverScore: number; // 0..100
  dailyWashCapacityNaira: number;
  dailyTraceCooling: number;
  sourcesCount: number;
  summaryText: string;
}

export function computeLegitCoverSummary(params: {
  ownedBusinesses?: OwnedBusinessRecord[];
  rentedCommercial?: RentedCommercialProperty[];
  ownedExportBusinesses?: OwnedExportBusinessRecord[];
  ownedProperties?: OwnedPropertyRecord[];
  ownedVehiclesCount: number;
  hiredFleetCount: number;
  hasSolar: boolean;
  isUberRegistered: boolean;
}): LegitCoverSummary {
  const bizRevenue = (params.ownedBusinesses || []).reduce((s, b) => s + (b.dailyIncomeNaira || 0), 0);
  const commRevenue = (params.rentedCommercial || []).reduce((s, r) => s + (r.dailyIncomeNaira || 0), 0);
  const exportRevenue = (params.ownedExportBusinesses || []).reduce((s, e) => s + (e.dailyPassiveNaira || 0), 0);
  const rareBnbCount = (params.ownedProperties || []).filter((p) => p.isListedOnRareBnb).length;
  const sourcesCount =
    (params.ownedBusinesses?.length || 0) +
    (params.rentedCommercial?.length || 0) +
    (params.ownedExportBusinesses?.length || 0) +
    rareBnbCount +
    params.hiredFleetCount +
    (params.hasSolar ? 1 : 0) +
    (params.isUberRegistered ? 1 : 0);

  const dailyLegitIncome =
    bizRevenue +
    commRevenue +
    exportRevenue +
    rareBnbCount * 65_000 +
    params.hiredFleetCount * 20_000 +
    (params.isUberRegistered ? 25_000 : 0) +
    (params.ownedVehiclesCount > 1 ? 15_000 : 0);

  const dailyWashCapacityNaira = Math.round(dailyLegitIncome * 1.35 + sourcesCount * 45_000);
  const legitCoverScore = Math.min(100, Math.round(sourcesCount * 14 + dailyLegitIncome / 45_000));
  const dailyTraceCooling = 6 + Math.min(18, Math.round(legitCoverScore * 0.18));

  const summaryText =
    sourcesCount === 0
      ? 'Zero legit business front — sudden bank inflows trigger instant EFCC flags.'
      : `${sourcesCount} legit front(s) active (Danfo/OutDrive/Businesses/Solar/rareBnB) covering up to ₦${dailyWashCapacityNaira.toLocaleString()}/day.`;

  return {
    legitCoverScore,
    dailyWashCapacityNaira,
    dailyTraceCooling,
    sourcesCount,
    summaryText,
  };
}

export function checkNdleaCorridorZone(
  x: number,
  z: number
): 'Third Mainland Bridge' | 'Lekki–Epe Expressway' | 'MMIA Airport Road' | null {
  // 1. Third Mainland Bridge corridor (Oworonshoki incline & lagoon span)
  if (x >= 28 && z >= 2150 && z <= 5450) {
    return 'Third Mainland Bridge';
  }
  // 2. Lekki-Epe Expressway corridor (Lekki Phase 1 toll down through Ajah / Sangotedo)
  if (x >= 60 && z >= 7380 && z <= 10750) {
    return 'Lekki–Epe Expressway';
  }
  // 3. MMIA Airport Road spur & approach (Ikeja)
  if (x <= -14 && z >= 1530 && z <= 1735) {
    return 'MMIA Airport Road';
  }
  return null;
}
