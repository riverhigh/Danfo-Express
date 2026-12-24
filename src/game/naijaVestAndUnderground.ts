import {
  AlabaGoodsId,
  AlabaWholesaleHubId,
  CryptoSymbol,
  DrugItemId,
  ExportPayoutTicket,
  FinanceLogEntry,
  InsiderStockTip,
  LaptopPrivacyTier,
  LaptopSoftwareId,
  LaptopTier,
  MarketAssetId,
  NaijaVestPortfolio,
  OwnedBusinessRecord,
  OwnedExportBusinessRecord,
  OwnedPropertyRecord,
  RamazonBuyerHubId,
  RamazonItemId,
  RentedCommercialProperty,
  StockSymbol,
  WireColePayoutTicket,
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
  hackOnly?: boolean;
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
    ticker: 'NTM',
    name: 'NTM-Naija Telecom',
    kind: 'STOCK',
    sector: 'NGX Telecoms & Fintech',
    basePriceNaira: 425,
    minPriceNaira: 250,
    maxPriceNaira: 980,
    volatility: 0.055,
    icon: '📡',
    newsKeywords: ['phone', 'data', 'pos', 'bank', 'solar', 'tech', 'darkweb', 'lfcc', 'efcc', 'crypto'],
    description: 'Powers Lagos 5G towers, mobile POS agents, and digital payment rails.',
  },
  {
    id: 'RAPLE_CORP',
    ticker: 'PNAP',
    name: 'Pineapple Tech (Eyefon & Sacbook)',
    kind: 'STOCK',
    sector: 'Global Consumer Tech',
    basePriceNaira: 3100,
    minPriceNaira: 1800,
    maxPriceNaira: 6800,
    volatility: 0.065,
    icon: '🍍',
    newsKeywords: ['eyefon', 'sacbook', 'pineapple', 'raple', 'phone', 'laptop', 'tablet', 'tech', 'upgrade'],
    description: 'Makers of Eyefon smartphones, Sacbook laptops & EyePed tablets — drops new flagship upgrades every 5 years.',
  },
  {
    id: 'KESLA_MOTORS',
    ticker: 'KSLA',
    name: 'Kesla Motors & Energy',
    kind: 'STOCK',
    sector: 'EVs, Solar & AI Robotics',
    basePriceNaira: 2650,
    minPriceNaira: 1400,
    maxPriceNaira: 6200,
    volatility: 0.085,
    icon: '⚡',
    newsKeywords: ['kesla', 'ev', 'electric', 'solar', 'battery', 'blon', 'tusk', 'robot'],
    description: 'Electric vehicles, Moonlink-linked autonomous tech & grid storage batteries led by Blon Tusk.',
  },
];

export const NAIJAVEST_CRYPTO: MarketAssetDef[] = [
  {
    id: 'BTC',
    ticker: 'BTC',
    name: 'Bitcoin',
    kind: 'CRYPTO',
    sector: 'Digital Gold · Clean Market Asset',
    basePriceNaira: 142_000_000,
    minPriceNaira: 78_000_000,
    maxPriceNaira: 265_000_000,
    volatility: 0.095,
    icon: '₿',
    hackOnly: false,
    newsKeywords: ['btc', 'bitcoin', 'crypto', 'lfcc', 'naira', 'dollar', 'darkweb', 'wire'],
    description: 'Buy clean BTC with Naira on 9jaVest or send clean BTC to your Laptop. Hacked/stolen Laptop BTC cannot return directly to 9jaVest — wash it via Wire Cole, Ramazon, or a CBC Store.',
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
  {
    id: 'SOL',
    ticker: 'SOL',
    name: 'Solana',
    kind: 'CRYPTO',
    sector: 'High-Speed Layer-1',
    basePriceNaira: 295_000,
    minPriceNaira: 120_000,
    maxPriceNaira: 680_000,
    volatility: 0.135,
    icon: '◎',
    newsKeywords: ['sol', 'solana', 'crypto', 'fintech', 'speed', 'lekki'],
    description: 'Fast-moving Layer-1 coin favored by Yaba & Lekki meme-coin traders.',
  },
  {
    id: 'BNB',
    ticker: 'BNB',
    name: 'BNB Chain',
    kind: 'CRYPTO',
    sector: 'Exchange Ecosystem',
    basePriceNaira: 980_000,
    minPriceNaira: 480_000,
    maxPriceNaira: 1_950_000,
    volatility: 0.085,
    icon: '🔶',
    newsKeywords: ['bnb', 'exchange', 'pos', 'bank', 'crypto'],
    description: 'Major P2P & exchange settlement token widely held by Lagos desk brokers.',
  },
  {
    id: 'XRP',
    ticker: 'XRP',
    name: 'Ripple XRP',
    kind: 'CRYPTO',
    sector: 'Cross-Border Remittance',
    basePriceNaira: 3_850,
    minPriceNaira: 1_400,
    maxPriceNaira: 9_200,
    volatility: 0.12,
    icon: '✕',
    newsKeywords: ['remittance', 'fx', 'dollar', 'wire', 'export', 'nahco'],
    description: 'Cross-border settlement coin sensitive to FX corridors and export remittances.',
  },
  {
    id: 'ADA',
    ticker: 'ADA',
    name: 'Cardano',
    kind: 'CRYPTO',
    sector: 'Proof-of-Stake L1',
    basePriceNaira: 1_450,
    minPriceNaira: 620,
    maxPriceNaira: 3_900,
    volatility: 0.115,
    icon: '₳',
    newsKeywords: ['ada', 'cardano', 'africa', 'telecom', 'mtn'],
    description: 'Steady smart-contract altcoin popular for medium-term BTC rotation.',
  },
  {
    id: 'DOGE',
    ticker: 'DOGE',
    name: 'Dogecoin',
    kind: 'CRYPTO',
    sector: 'Social Meme Liquidity',
    basePriceNaira: 540,
    minPriceNaira: 180,
    maxPriceNaira: 1_750,
    volatility: 0.16,
    icon: 'Ð',
    newsKeywords: ['doge', 'tunde', 'viral', 'club', 'muilox', 'social'],
    description: 'Wildly volatile meme token driven by viral TundeHeadbutt social hype.',
  },
  {
    id: 'TON',
    ticker: 'TON',
    name: 'Toncoin',
    kind: 'CRYPTO',
    sector: 'Messenger & Mini-Apps',
    basePriceNaira: 8_400,
    minPriceNaira: 3_600,
    maxPriceNaira: 19_500,
    volatility: 0.125,
    icon: '💎',
    newsKeywords: ['ton', 'phone', 'data', 'ntm', 'app', 'chat'],
    description: 'Mobile-native messaging token tracking Lagos smartphone & data growth.',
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

export function generateInsiderStockTip(
  dayNumber: number,
  costPaidNaira: number = 45_000
): InsiderStockTip {
  const pool = NAIJAVEST_STOCKS;
  const picked = pool[Math.floor(Math.random() * pool.length)];
  const predictedDirection: 'UP' | 'DOWN' = Math.random() >= 0.45 ? 'UP' : 'DOWN';
  // Strictly 70% accuracy rate as requested by player
  const isAccurate = Math.random() < 0.70;
  const targetDay = Math.max(1, dayNumber + 1);
  const aliases = ['NgX_WhaleDesk', 'BroadSt_Mole', 'VI_TreasuryLeak', 'EkoFloor_70'];
  const sourceAlias = aliases[Math.floor(Math.random() * aliases.length)];
  const moveWord = predictedDirection === 'UP' ? 'breakout rally (+6% to +14%)' : 'institutional sell-off (-6% to -14%)';
  return {
    id: `insider-${picked.id}-${dayNumber}-${Math.floor(Math.random() * 9999)}`,
    assetId: picked.id,
    ticker: picked.ticker,
    assetName: picked.name,
    predictedDirection,
    targetDay,
    accuracyPercent: 70,
    isAccurate,
    sourceAlias,
    summary: `${sourceAlias}: Expect ${picked.name} (${picked.ticker}) ${moveWord} on Day ${targetDay}. Historical desk hit rate: 70%.`,
    costPaidNaira,
    createdDay: dayNumber,
    resolved: false,
  };
}

export function tickMarketWithNews(
  portfolio: NaijaVestPortfolio,
  recentPosts: TundaPost[],
  dayNumber: number,
  insiderTips?: InsiderStockTip[]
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
        'lfcc',
        'efcc',
        'ndlae',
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

    // Apply active 70% insider stock tip if targeting today
    const tipForToday = (insiderTips || []).find(
      (t) => t.assetId === asset.id && t.targetDay === dayNumber && !t.resolved
    );
    let factor: number;
    if (tipForToday) {
      const actualDir = tipForToday.isAccurate
        ? tipForToday.predictedDirection
        : tipForToday.predictedDirection === 'UP'
          ? 'DOWN'
          : 'UP';
      const swingMag = 0.065 + Math.random() * 0.075; // 6.5% - 14%
      factor = actualDir === 'UP' ? 1 + swingMag : 1 - swingMag;
      driverText = tipForToday.isAccurate
        ? `Insider Desk Hit: ${asset.ticker} moved ${actualDir} as tipped!`
        : `Market Reversal: ${asset.ticker} defied street chatter and moved ${actualDir}.`;
    } else {
      // Mild mean reversion toward base price so assets stay playable
      const meanPull = ((asset.basePriceNaira - curPrice) / asset.basePriceNaira) * 0.08;
      factor = 1 + randomSwing + newsBias + meanPull;
    }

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

export const PROXY_SOCKS_MONTHLY_PRICE_NAIRA = 1_000_000;

export const PROXY_TUNNEL_NODES = [
  { id: 'nl-ams', flag: '🇳🇱', label: 'Amsterdam NL-04', ipPrefix: '185.220.101', latencyMs: 42 },
  { id: 'de-fra', flag: '🇩🇪', label: 'Frankfurt DE-09', ipPrefix: '194.165.16', latencyMs: 38 },
  { id: 'ch-zrh', flag: '🇨🇭', label: 'Zurich CH-02', ipPrefix: '179.43.154', latencyMs: 49 },
  { id: 'uk-lon', flag: '🇬🇧', label: 'London UK-05', ipPrefix: '185.107.56', latencyMs: 34 },
  { id: 'sg-sin', flag: '🇸🇬', label: 'Singapore SG-11', ipPrefix: '103.253.145', latencyMs: 88 },
  { id: 'ca-yyz', flag: '🇨🇦', label: 'Toronto CA-07', ipPrefix: '198.98.51', latencyMs: 65 },
] as const;

export type ProxyTunnelNodeId = (typeof PROXY_TUNNEL_NODES)[number]['id'];

export const LAPTOP_PRIVACY_TIERS: Record<LaptopPrivacyTier, PrivacyTierSpec> = {
  NONE: {
    id: 'NONE',
    name: 'Bare Browser (No Protection)',
    priceNaira: 0,
    traceReductionPercent: 0,
    traceMultiplier: 1.0,
    exposedRiskLabel: '[EXPOSED IP — LFCC TRACE RISK: 95%]',
    description: 'Direct Lagos ISP IP exposed. Dark-web links trigger an immediate LFCC trace alert.',
  },
  VPN: {
    id: 'VPN',
    name: 'Standard VPN',
    priceNaira: 180_000,
    traceReductionPercent: 45,
    traceMultiplier: 0.55,
    exposedRiskLabel: 'Encrypted Tunnel (-45% Trace)',
    description: 'Unlocks dark-web .onion sites and lowers LFCC digital trace buildup by 45%.',
  },
  SOCKS5: {
    id: 'SOCKS5',
    name: 'Residential SOCKS5 Proxy',
    priceNaira: 650_000,
    traceReductionPercent: 50,
    traceMultiplier: 0.5,
    exposedRiskLabel: 'Rotating Clean IPs (-50% Trace)',
    description: 'Clean rotating residential IPs that cut LFCC digital trace buildup by 50% (rebalanced -30% protection).',
  },
  PROXY_SOCKS_MONTHLY: {
    id: 'PROXY_SOCKS_MONTHLY',
    name: 'Dedicated Proxy SOCKS Pro (₦1M/mo)',
    priceNaira: PROXY_SOCKS_MONTHLY_PRICE_NAIRA,
    traceReductionPercent: 85,
    traceMultiplier: 0.15,
    exposedRiskLabel: 'Dedicated Clean Mesh (-85% Trace)',
    description: 'Monthly ₦1,000,000 dedicated proxy SOCKS tunnel with IP rotation, zero-log nodes & -85% LFCC trace reduction.',
  },
};

export interface PCSoftwareSpec {
  id: LaptopSoftwareId;
  name: string;
  category: 'PRIVACY' | 'EXPLOIT_OS' | 'STEALTH_TOOL';
  priceNaira: number;
  badge: string;
  summary: string;
  effectText: string;
  prerequisite?: LaptopSoftwareId;
  isMonthlySubscription?: boolean;
}

export const PC_SOFTWARE_CATALOG: PCSoftwareSpec[] = [
  {
    id: 'VPN',
    name: 'WireGuard Lagos VPN',
    category: 'PRIVACY',
    priceNaira: 180_000,
    badge: '-45% TRACE',
    summary: 'Masks local ISP routing with selectable exit nodes so .onion marketplaces and Low-Risk Fraud Ops can run.',
    effectText: 'Unlocks .onion Market + Active Tunnel Routing (-45% Trace)',
  },
  {
    id: 'SOCKS5',
    name: 'Residential SOCKS5 Proxy',
    category: 'PRIVACY',
    priceNaira: 650_000,
    badge: '-50% TRACE',
    summary: 'Residential exit nodes with live IP rotation. Rebalanced (-30% protection) to 50% trace shielding.',
    effectText: 'Cuts trace gain by 50% & unlocks Tier 3+ SOCKS5 targets',
  },
  {
    id: 'PROXY_SOCKS_MONTHLY',
    name: 'Proxy SOCKS Enterprise (Monthly)',
    category: 'PRIVACY',
    priceNaira: PROXY_SOCKS_MONTHLY_PRICE_NAIRA,
    badge: '-85% TRACE · ₦1M/MO',
    summary: 'Premium ₦1,000,000/month dedicated SOCKS proxy mesh with multi-hop IP cycling and anti-DPI shielding.',
    effectText: 'Maximum -85% trace protection + fastest suspicion slowdown (30d cycle)',
    isMonthlySubscription: true,
  },
  {
    id: 'FRAUD_OS',
    name: 'Fraud OS v4 (Live Kernel)',
    category: 'EXPLOIT_OS',
    priceNaira: 320_000,
    badge: 'TIERS 3–6',
    summary: 'Bootable dark-ops workstation unlocking High, Extreme & Syndicate bank/wire exploits.',
    effectText: 'Unlocks 6+ high-payout Risk Tiers (up to $750 BTC on $8k Rig)',
    prerequisite: 'VPN',
  },
  {
    id: 'SPOOF_RELAY',
    name: 'Ghost SMTP & DKIM Spoof Relay',
    category: 'STEALTH_TOOL',
    priceNaira: 240_000,
    badge: '-30% SUSPICION · +15% PAY',
    summary: 'Forges clean corporate mail headers to slow target suspicion and increase extraction yields.',
    effectText: '+15% BTC payout & 30% slower target suspicion',
    prerequisite: 'FRAUD_OS',
  },
  {
    id: 'TRACE_SCRUBBER',
    name: 'Anti-Forensic Log Wiper',
    category: 'STEALTH_TOOL',
    priceNaira: 450_000,
    badge: 'TRACE SCRUB',
    summary: 'Utility suite that purges -12% LFCC trace every 3 game days for an ₦85,000 burn fee.',
    effectText: 'Purge -12% LFCC trace on demand (3-day cooldown)',
  },
];

export const TRACE_SCRUB_COST_NAIRA = 85_000;
export const TRACE_SCRUB_COOLDOWN_DAYS = 3;
export const TRACE_SCRUB_REDUCTION = 12;

export interface DarkwebMarketKit {
  id: string;
  title: string;
  category: 'SPOOF_KIT' | 'CLIENT_LEADS' | 'CASHOUT_ROUTE' | 'CONTRABAND_DROP';
  btcCost: number;
  btcPayout: number;
  traceRiskBase: number;
  streetHeatGain: number;
  contrabandBundle?: Partial<Record<DrugItemId, number>>;
  badge: string;
  description: string;
}

export const DARKWEB_WEEKLY_LIMIT = 3;

export const DARKWEB_LAPTOP_KITS: DarkwebMarketKit[] = [
  {
    id: 'dw-spoof-template',
    title: 'Spoofed Offshore Wire Template',
    category: 'SPOOF_KIT',
    btcCost: 0.0008,
    btcPayout: 0.0017,
    traceRiskBase: 20,
    streetHeatGain: 3,
    badge: 'BTC HARVEST',
    description: 'Deploy 0.0008 BTC into spoofed corporate invoice scripts to harvest +0.0017 BTC into your cold wallet.',
  },
  {
    id: 'dw-vip-lead-pack',
    title: 'Verified Island Client Lead Dump',
    category: 'CLIENT_LEADS',
    btcCost: 0.0018,
    btcPayout: 0.0039,
    traceRiskBase: 30,
    streetHeatGain: 5,
    badge: 'HIGH BTC YIELD',
    description: 'High-ticket spoofed procurement leads targeting VI luxury brokers for +0.0039 BTC yield.',
  },
  {
    id: 'dw-contraband-crate',
    title: 'Encrypted Apapa Contraband Drop',
    category: 'CONTRABAND_DROP',
    btcCost: 0.0022,
    btcPayout: 0,
    traceRiskBase: 24,
    streetHeatGain: 16,
    contrabandBundle: { LOUD_PACK: 2, COLOS_VIAL: 2 },
    badge: 'VEHICLE STASH',
    description: 'Drops 2× Cali Loud + 2× Colos Vials into your vehicle hidden compartment (NDLAE risk!).',
  },
];

export const WIRE_NPC_INFO = {
  id: 'npc-tunde-wire-cole',
  name: '"Wire" Cole',
  alias: 'HK / Wire',
  role: 'Underground Tech & Darkweb Broker',
  district: 'Oniru Beach Cabanas · Victoria Island',
  avatar: '🕶️',
  laptopPriceNaira: 220_000,
  minBankCashRequired: 50_000,
  x: 153.5,
  z: 7232, // Oniru Royal Beach VIP Cabana strip
} as const;

export interface LegitCoverSummary {
  legitCoverScore: number; // 0..100
  dailyAuditAllowanceNaira: number;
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
  alabaWholesaleRevenueTotal?: number;
}): LegitCoverSummary {
  const bizRevenue = (params.ownedBusinesses || []).reduce((s, b) => s + (b.dailyIncomeNaira || 0), 0);
  const commRevenue = (params.rentedCommercial || []).reduce((s, r) => s + (r.dailyIncomeNaira || 0), 0);
  const exportRevenue = (params.ownedExportBusinesses || []).reduce((s, e) => s + (e.dailyPassiveNaira || 0), 0);
  const rareBnbCount = (params.ownedProperties || []).filter((p) => p.isListedOnRareBnb).length;
  const alabaActive = (params.alabaWholesaleRevenueTotal || 0) > 0 ? 1 : 0;
  const sourcesCount =
    (params.ownedBusinesses?.length || 0) +
    (params.rentedCommercial?.length || 0) +
    (params.ownedExportBusinesses?.length || 0) +
    rareBnbCount +
    params.hiredFleetCount +
    (params.hasSolar ? 1 : 0) +
    (params.isUberRegistered ? 1 : 0) +
    alabaActive;

  const dailyLegitIncome =
    bizRevenue +
    commRevenue +
    exportRevenue +
    rareBnbCount * 65_000 +
    params.hiredFleetCount * 20_000 +
    (params.isUberRegistered ? 25_000 : 0) +
    (alabaActive ? 45_000 : 0) +
    (params.ownedVehiclesCount > 1 ? 15_000 : 0);

  // Baseline ₦250k daily cashflow allowed before LFCC mass-gain flags trigger, rising steeply with real Lagos assets
  const dailyAuditAllowanceNaira = Math.round(250_000 + dailyLegitIncome * 2.2 + sourcesCount * 140_000);
  const legitCoverScore = Math.min(100, Math.round(sourcesCount * 13 + dailyLegitIncome / 42_000));
  const dailyTraceCooling = 6 + Math.min(20, Math.round(legitCoverScore * 0.2));

  const summaryText =
    sourcesCount === 0
      ? 'Zero legit business profile — mass bank inflows above ₦250k/day trigger LFCC financial audits.'
      : `${sourcesCount} legit venture(s) active (Businesses/Alaba/OutDrive/Fleet/rareBnB) backing up to ₦${dailyAuditAllowanceNaira.toLocaleString()}/day in clean bank inflows.`;

  return {
    legitCoverScore,
    dailyAuditAllowanceNaira,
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

// ── LAPTOP FRAUD MINI-GAME, WIRE COLE OTC EXCHANGE, MUILOX VIP & DRUG BRANCH CONSTANTS ──

export const BTC_USD_REFERENCE_PRICE = 95_000;
export const WIRE_COLE_MIN_CASHOUT_USD = 500;
export const WIRE_COLE_FEE_RATE = 0.10;
export const WIRE_COLE_MILESTONE_USD = 15_000;
export const OSHODI_COURIER_COOLDOWN_DAYS = 30;
export const OSHODI_COURIER_PAYOUT_MIN_NGN = 300_000;
export const OSHODI_COURIER_PAYOUT_MAX_NGN = 1_200_000;
export const KUSH_BULK_BUY_PRICE_NGN = 500;
export const KUSH_MIN_BULK_GRAMS = 10;
export const KUSH_STREET_SELL_MIN_NGN = 1_200;
export const KUSH_STREET_SELL_MAX_NGN = 2_000;

export function getLiveUsdNgnRate(usdtNairaPrice?: number): number {
  const safeUsdt = typeof usdtNairaPrice === 'number' && Number.isFinite(usdtNairaPrice) && usdtNairaPrice > 800
    ? usdtNairaPrice
    : 1_620;
  return Math.max(1_250, Math.min(1_950, Math.round(safeUsdt * (1_368 / 1_620))));
}

export function btcToUsd(btc: number): number {
  return Math.max(0, Number((btc * BTC_USD_REFERENCE_PRICE).toFixed(2)));
}

export function usdToBtc(usd: number): number {
  return Math.max(0, Number((usd / BTC_USD_REFERENCE_PRICE).toFixed(6)));
}

export interface LaptopFraudScenario {
  id: string;
  title: string;
  riskLevel: 1 | 2 | 3 | 4 | 5 | 6;
  riskLabel: 'LOW' | 'GUARDED' | 'ELEVATED' | 'HIGH' | 'EXTREME' | 'SYNDICATE';
  tierRequired: 'VPN' | 'SOCKS5';
  requiresFraudOS?: boolean;
  rewardUsdMin: number;
  rewardUsdMax: number;
  baseTraceGain: number;
  streetHeatGain: number;
  wearDamage: number;
  suspicionMultiplier: number;
  timingWindowHalfWidth: number;
  targetDomain: string;
  spoofOptions: Array<{ label: string; isCorrect: boolean }>;
  promptQuestion: string;
  replyOptions: Array<{ label: string; isCorrect: boolean }>;
}

export const LAPTOP_MIN_SPOIL_DAYS = 90; // 3 months minimum before random hardware spoil
export const LAPTOP_MAX_SPOIL_DAYS = 730; // 2 years maximum before random hardware spoil
export const HACKED_RIG_MIN_SPOIL_DAYS = 600; // 20 months minimum lifespan
export const HACKED_RIG_MAX_SPOIL_DAYS = 1_200; // 40 months maximum lifespan

export const STANDARD_PC_FRAUD_MIN_USD = 80;
export const STANDARD_PC_FRAUD_MAX_USD = 220;
export const STARTER_PC_DAILY_FRAUD_LIMIT = 6;
export const STARTER_PC_FRAUD_SUCCESS_RATE = 0.5;
export const WIRE_COLE_HACKED_RIG_MILESTONE_USD = 100_000;
export const HACKED_RIG_PRICE_USD = 8_000;
export const HACKED_RIG_FRAUD_MIN_USD = 180;
export const HACKED_RIG_FRAUD_MAX_USD = 750;
export const HACKED_RIG_MONTHLY_LIMIT = 7;
export const HACKED_RIG_DAILY_LIMIT = 3;
export const HACKED_RIG_OP_SOLAR_DRAIN_PCT = 18;
export const HACKED_RIG_OP_GEN_FUEL_LITERS = 1.8;
export const HACKED_RIG_OP_NEPA_BILL_NGN = 7_500;

export function rollLaptopNextSpoilDay(fromDay: number): number {
  const safeDay = Math.max(1, Math.floor(Number.isFinite(fromDay) ? fromDay : 1));
  const span = LAPTOP_MAX_SPOIL_DAYS - LAPTOP_MIN_SPOIL_DAYS;
  const offset = LAPTOP_MIN_SPOIL_DAYS + Math.floor(Math.random() * (span + 1));
  return safeDay + offset;
}

export function rollHackedRigNextSpoilDay(fromDay: number): number {
  const safeDay = Math.max(1, Math.floor(Number.isFinite(fromDay) ? fromDay : 1));
  const span = HACKED_RIG_MAX_SPOIL_DAYS - HACKED_RIG_MIN_SPOIL_DAYS;
  const offset = HACKED_RIG_MIN_SPOIL_DAYS + Math.floor(Math.random() * (span + 1));
  return safeDay + offset;
}

export function isScenarioLockedOnStarterPc(scenario: LaptopFraudScenario): boolean {
  return Boolean(scenario.requiresFraudOS) || scenario.rewardUsdMax > STANDARD_PC_FRAUD_MAX_USD;
}

export function getScenarioEffectivePayoutRange(
  scenario: LaptopFraudScenario,
  laptopTier: LaptopTier = 'STANDARD',
  hasSpoofRelay = false
): { minUsd: number; maxUsd: number; lockedOnStarter: boolean } {
  const lockedOnStarter = laptopTier !== 'HACKED_RIG' && isScenarioLockedOnStarterPc(scenario);
  if (laptopTier !== 'HACKED_RIG') {
    const minUsd = Math.min(STANDARD_PC_FRAUD_MAX_USD, scenario.rewardUsdMin);
    const rawMax = Math.round(scenario.rewardUsdMax * (hasSpoofRelay ? 1.15 : 1));
    const maxUsd = Math.min(STANDARD_PC_FRAUD_MAX_USD, Math.max(minUsd, rawMax));
    return { minUsd, maxUsd, lockedOnStarter };
  }
  if (!isScenarioLockedOnStarterPc(scenario)) {
    const minUsd = Math.max(HACKED_RIG_FRAUD_MIN_USD, Math.round(scenario.rewardUsdMin * 1.4));
    const rawMax = Math.round(Math.max(scenario.rewardUsdMax * 1.5, minUsd + 70) * (hasSpoofRelay ? 1.1 : 1));
    return {
      minUsd: Math.min(HACKED_RIG_FRAUD_MAX_USD, minUsd),
      maxUsd: Math.min(HACKED_RIG_FRAUD_MAX_USD, rawMax),
      lockedOnStarter: false,
    };
  }
  // High-tier scenarios unlocked by the $8k Hacked PC Rig settle in the $180 - $750 band
  const ratio = Math.max(0, Math.min(1, (scenario.rewardUsdMin - 1_100) / (4_200 - 1_100)));
  const minUsd = Math.round((HACKED_RIG_FRAUD_MIN_USD + ratio * 240) / 10) * 10;
  const baseMax = Math.round((340 + ratio * (HACKED_RIG_FRAUD_MAX_USD - 340)) / 10) * 10;
  const maxUsd = Math.min(
    HACKED_RIG_FRAUD_MAX_USD,
    Math.max(minUsd + 60, Math.round(baseMax * (hasSpoofRelay ? 1.06 : 1)))
  );
  return { minUsd, maxUsd, lockedOnStarter: false };
}

export const LAPTOP_FRAUD_SCENARIOS: LaptopFraudScenario[] = [
  {
    id: 'fraud-invoice-spoof',
    title: 'Offshore Vendor Invoice Spoof',
    riskLevel: 1,
    riskLabel: 'LOW',
    tierRequired: 'VPN',
    rewardUsdMin: 50,
    rewardUsdMax: 85,
    baseTraceGain: 9,
    streetHeatGain: 1,
    wearDamage: 1,
    suspicionMultiplier: 0.85,
    timingWindowHalfWidth: 16,
    targetDomain: 'billing@lagos-port-logistics.com',
    spoofOptions: [
      { label: 'biIIing@lagos-port-logistics.com (Homoglyph Match)', isCorrect: true },
      { label: 'promo@free-airtime-ng.xyz', isCorrect: false },
      { label: 'support@yahoo.com', isCorrect: false },
    ],
    promptQuestion: 'Accounts Payable asks: "Why did your bank beneficiary change today?"',
    replyOptions: [
      { label: 'Send signed treasury audit memo & updated SWIFT routing slip', isCorrect: true },
      { label: 'Tell them to hurry up before the link expires in 5 mins', isCorrect: false },
      { label: 'Ask for their personal ATM PIN and BVN', isCorrect: false },
    ],
  },
  {
    id: 'fraud-freight-reroute',
    title: 'Apapa Clearing Escrow Redirect',
    riskLevel: 1,
    riskLabel: 'LOW',
    tierRequired: 'VPN',
    rewardUsdMin: 80,
    rewardUsdMax: 125,
    baseTraceGain: 13,
    streetHeatGain: 2,
    wearDamage: 1,
    suspicionMultiplier: 0.95,
    timingWindowHalfWidth: 15,
    targetDomain: 'clearance@apapa-maritime-ng.org',
    spoofOptions: [
      { label: 'clearance@apapa-maritime-ng.org.co (Mirror Relay)', isCorrect: true },
      { label: 'admin@gmail.com', isCorrect: false },
      { label: 'noreply@localhost.test', isCorrect: false },
    ],
    promptQuestion: 'Broker asks: "Should we settle duty to the usual Crest account?"',
    replyOptions: [
      { label: 'Attach revised customs release order pointing to OTC escrow BTC desk', isCorrect: true },
      { label: 'Ignore the broker and spam 10 attachments', isCorrect: false },
      { label: 'Reply "Yes send Naira to my KwikPay now"', isCorrect: false },
    ],
  },
  {
    id: 'fraud-sim-swap-ledger',
    title: 'Merchant POS Settlement Clone',
    riskLevel: 2,
    riskLabel: 'GUARDED',
    tierRequired: 'VPN',
    rewardUsdMin: 115,
    rewardUsdMax: 170,
    baseTraceGain: 16,
    streetHeatGain: 4,
    wearDamage: 2,
    suspicionMultiplier: 1.05,
    timingWindowHalfWidth: 14,
    targetDomain: 'payouts@ecowas-paybridge.com',
    spoofOptions: [
      { label: 'payouts@ecowas-paybrldge.com (DKIM Verified Clone)', isCorrect: true },
      { label: 'alerts@paybridge-free-win.tk', isCorrect: false },
      { label: 'root@192.168.0.1', isCorrect: false },
    ],
    promptQuestion: 'Settlement desk flags: "Batch #402 shows a secondary cold-wallet sweep."',
    replyOptions: [
      { label: 'Submit matched ISO-8583 terminal re-key log for off-peak liquidity rebalance', isCorrect: true },
      { label: 'Delete the ticket thread and push double charge immediately', isCorrect: false },
      { label: 'Ask them for their office Wi-Fi password', isCorrect: false },
    ],
  },
  {
    id: 'fraud-vi-whale-wire',
    title: 'Victoria Island Executive Wire Hijack',
    riskLevel: 2,
    riskLabel: 'GUARDED',
    tierRequired: 'SOCKS5',
    rewardUsdMin: 155,
    rewardUsdMax: 220,
    baseTraceGain: 18,
    streetHeatGain: 5,
    wearDamage: 2,
    suspicionMultiplier: 1.12,
    timingWindowHalfWidth: 13,
    targetDomain: 'treasury@eko-energy-holdings.com',
    spoofOptions: [
      { label: 'treasury@eko-energy-hoIdings.com (Clean DKIM Spoof)', isCorrect: true },
      { label: 'hacked@darknode.onion', isCorrect: false },
      { label: 'prince-lagos@hotmail.com', isCorrect: false },
    ],
    promptQuestion: 'CFO asks: "Confirm authorization code for the treasury BTC retainer."',
    replyOptions: [
      { label: 'Mirror Q4 board reference ID & attach clean PDF settlement voucher', isCorrect: true },
      { label: 'Send broken English message asking for gift cards', isCorrect: false },
      { label: 'Disconnect SOCKS5 and ping direct IP', isCorrect: false },
    ],
  },
  {
    id: 'fraud-offshore-payroll',
    title: 'Offshore Yacht Charter Settlement',
    riskLevel: 3,
    riskLabel: 'ELEVATED',
    tierRequired: 'SOCKS5',
    requiresFraudOS: true,
    rewardUsdMin: 1_100,
    rewardUsdMax: 2_100,
    baseTraceGain: 22,
    streetHeatGain: 7,
    wearDamage: 2,
    suspicionMultiplier: 1.25,
    timingWindowHalfWidth: 12,
    targetDomain: 'charter@lekki-marine-vip.com',
    spoofOptions: [
      { label: 'charter@lekki-marine-vip.net (Verified SPF Clone)', isCorrect: true },
      { label: 'scam123@mail.ru', isCorrect: false },
      { label: 'user@127.0.0.1', isCorrect: false },
    ],
    promptQuestion: 'Concierge asks: "Invoice hash mismatch — re-verify wallet header."',
    replyOptions: [
      { label: 'Push timestamp-matched PGP hash & clean invoice signature', isCorrect: true },
      { label: 'Tell them not to check the hash', isCorrect: false },
      { label: 'Send random text string', isCorrect: false },
    ],
  },
  {
    id: 'fraud-customs-bond-drain',
    title: 'Tin-Can Bonded Container Release',
    riskLevel: 3,
    riskLabel: 'ELEVATED',
    tierRequired: 'VPN',
    requiresFraudOS: true,
    rewardUsdMin: 1_350,
    rewardUsdMax: 2_600,
    baseTraceGain: 26,
    streetHeatGain: 8,
    wearDamage: 3,
    suspicionMultiplier: 1.32,
    timingWindowHalfWidth: 11,
    targetDomain: 'manifests@tincan-terminal-ops.ng',
    spoofOptions: [
      { label: 'manifests@tincan-terminaI-ops.ng (Signed Customs Relay)', isCorrect: true },
      { label: 'tincan@yahoo.co.uk', isCorrect: false },
      { label: 'bot@tor-exit-99.onion', isCorrect: false },
    ],
    promptQuestion: 'Port officer queries: "Bill of Lading seal number differs by two digits."',
    replyOptions: [
      { label: 'Upload amended manifest addendum stamped with broker transponder ID', isCorrect: true },
      { label: 'Tell the port officer to clear it without checking paperwork', isCorrect: false },
      { label: 'Offer a ₦5,000 recharge card in plain text email', isCorrect: false },
    ],
  },
  {
    id: 'fraud-oil-bunkering-escrow',
    title: 'Bonny Offshore Crude Escrow Swap',
    riskLevel: 4,
    riskLabel: 'HIGH',
    tierRequired: 'SOCKS5',
    requiresFraudOS: true,
    rewardUsdMin: 1_950,
    rewardUsdMax: 3_400,
    baseTraceGain: 31,
    streetHeatGain: 10,
    wearDamage: 3,
    suspicionMultiplier: 1.45,
    timingWindowHalfWidth: 10,
    targetDomain: 'settlement@atlantic-bunker-desk.io',
    spoofOptions: [
      { label: 'settIement@atlantic-bunker-desk.io (Mirror Cert Match)', isCorrect: true },
      { label: 'oilmoney@hotmail.com', isCorrect: false },
      { label: 'bypass@localhost', isCorrect: false },
    ],
    promptQuestion: 'Compliance asks: "Why is vessel bunker drawdown routing via Lagos OTC?"',
    replyOptions: [
      { label: 'Attach signed maritime demurrage offset + multi-sig escrow addendum', isCorrect: true },
      { label: 'Demand instant payment in 60 seconds with CAPS LOCK', isCorrect: false },
      { label: 'Send an empty zip archive', isCorrect: false },
    ],
  },
  {
    id: 'fraud-swift-correspondent-spool',
    title: 'Correspondent Bank Liquidity Siphon',
    riskLevel: 5,
    riskLabel: 'EXTREME',
    tierRequired: 'SOCKS5',
    requiresFraudOS: true,
    rewardUsdMin: 2_800,
    rewardUsdMax: 4_800,
    baseTraceGain: 38,
    streetHeatGain: 14,
    wearDamage: 4,
    suspicionMultiplier: 1.62,
    timingWindowHalfWidth: 9,
    targetDomain: 'swift-ops@westafrica-clearing.org',
    spoofOptions: [
      { label: 'swift-ops@westafrica-cIearing.org (Hardware Token Spoof)', isCorrect: true },
      { label: 'swift@freehost-00.biz', isCorrect: false },
      { label: 'test@admin.local', isCorrect: false },
    ],
    promptQuestion: 'FX Desk challenges: "MT103 value date overlaps Lagos cutoff window."',
    replyOptions: [
      { label: 'Inject pre-dated T+0 liquidity bridge reference & correspondent ACK hash', isCorrect: true },
      { label: 'Resend the exact same failed file 5 times', isCorrect: false },
      { label: 'Tell them to wire cash manually via dispatch rider', isCorrect: false },
    ],
  },
  {
    id: 'fraud-darknet-cartel-launder',
    title: 'Island Cartel Cold-Storage Intercept',
    riskLevel: 5,
    riskLabel: 'EXTREME',
    tierRequired: 'SOCKS5',
    requiresFraudOS: true,
    rewardUsdMin: 3_200,
    rewardUsdMax: 5_500,
    baseTraceGain: 42,
    streetHeatGain: 16,
    wearDamage: 4,
    suspicionMultiplier: 1.72,
    timingWindowHalfWidth: 8,
    targetDomain: 'vault@ikoyi-private-trust.ch',
    spoofOptions: [
      { label: 'vauIt@ikoyi-private-trust.ch (Zero-Knowledge Mirror)', isCorrect: true },
      { label: 'vault@gmail.com', isCorrect: false },
      { label: 'hacker@exploit-db.org', isCorrect: false },
    ],
    promptQuestion: 'Custodian bot asks: "Verify cold-key quorum shard #2 before sweep."',
    replyOptions: [
      { label: 'Replay captured BIP-32 hardware attestation & staggered mixer hops', isCorrect: true },
      { label: 'Paste a public testnet address', isCorrect: false },
      { label: 'Disable encryption mid-handshake', isCorrect: false },
    ],
  },
  {
    id: 'fraud-central-treasury-zero-day',
    title: 'Syndicate Sovereign Treasury Override',
    riskLevel: 6,
    riskLabel: 'SYNDICATE',
    tierRequired: 'SOCKS5',
    requiresFraudOS: true,
    rewardUsdMin: 4_200,
    rewardUsdMax: 6_800,
    baseTraceGain: 48,
    streetHeatGain: 18,
    wearDamage: 5,
    suspicionMultiplier: 1.85,
    timingWindowHalfWidth: 7,
    targetDomain: 'audit@lagos-sovereign-clearing.gov.ng',
    spoofOptions: [
      { label: 'audit@Iagos-sovereign-clearing.gov.ng (Signed BGP Route Hijack)', isCorrect: true },
      { label: 'gov@yahoo.com', isCorrect: false },
      { label: 'cashout@quickbtc.xyz', isCorrect: false },
    ],
    promptQuestion: 'Red-Team Firewall demands: "Confirm dual-key authorization for 6.8k tranche."',
    replyOptions: [
      { label: 'Route signed HSM token replay across 4 SOCKS5 hops & purge syslog buffer', isCorrect: true },
      { label: 'Force brute-force login until alarm sirens fire', isCorrect: false },
      { label: 'Reply with your personal phone number', isCorrect: false },
    ],
  },
];

export interface MuiloxVipTableSpec {
  id: string;
  name: string;
  priceNaira: number;
  funGain: number;
  socialGain: number;
  energyGain: number;
  streetCredGain: number;
  badge: string;
  description: string;
}

export const MUILOX_VIP_TABLES: MuiloxVipTableSpec[] = [
  {
    id: 'muilox-vip-silver',
    name: 'Silver VIP Booth & Azul Mixer',
    priceNaira: 25_000,
    funGain: 55,
    socialGain: 45,
    energyGain: 20,
    streetCredGain: 4,
    badge: 'VIP TABLE',
    description: 'Reserve a glowing Lekki booth, clear road stress, and toast with Island creatives.',
  },
  {
    id: 'muilox-vip-gold',
    name: 'Gold Bottle Parade (2x Champagne + Suya)',
    priceNaira: 65_000,
    funGain: 85,
    socialGain: 70,
    energyGain: 35,
    streetCredGain: 10,
    badge: 'BOTTLE SERVICE',
    description: 'Sparklers, DJ shoutout & full stress wipeout. Zero crime commitment required.',
  },
  {
    id: 'muilox-vip-odogwu',
    name: 'Odogwu Mezzanine Balcony Takeover',
    priceNaira: 150_000,
    funGain: 100,
    socialGain: 100,
    energyGain: 50,
    streetCredGain: 22,
    badge: 'ODOGWU VIP',
    description: 'Full VIP balcony over the dancefloor — max Fun & Social reset + massive Lagos clout.',
  },
];

export interface MuiloxLoungeNpc {
  id: string;
  name: string;
  role: string;
  avatar: string;
  greeting: string;
  funGain: number;
  socialGain: number;
}

export const MUILOX_LOUNGE_NPCS: MuiloxLoungeNpc[] = [
  {
    id: 'muilox-npc-dj',
    name: 'DJ Vibe-X',
    role: 'Resident Afrobeats Selector',
    avatar: '🎧',
    greeting: '"Yo Captain! Dancefloor dey hot tonight — shout out your hood and let the bass wash off Lagos traffic stress!"',
    funGain: 22,
    socialGain: 18,
  },
  {
    id: 'muilox-npc-sade',
    name: 'Sade VIP Hostess',
    role: 'Lekki Event & Table Concierge',
    avatar: '✨',
    greeting: '"Welcome to Club Muilox! Whether you run clean logistics or late-night crypto, our VIP terrace stays zero-stress."',
    funGain: 16,
    socialGain: 26,
  },
  {
    id: 'muilox-npc-kobi',
    name: 'Kobi Real Estate',
    role: 'Ikoyi & 2004 Estates Broker',
    avatar: '🥂',
    greeting: '"Bro, Lekki rents dey fly! Stack clean 9ja Stocks dividends or rareBnB keys so LFCC never flags your bank."',
    funGain: 14,
    socialGain: 24,
  },
];

// ── WIRE COLE ₦2M / 3-DAY PAYOUT CAP & RAMAZON BTC ARBITRAGE LOOP ──

export const WIRE_COLE_TRANCHE_CAP_NGN = 2_000_000;
export const WIRE_COLE_TRANCHE_INTERVAL_DAYS = 3;
export const RAMAZON_STANDARD_SHIPPING_DAYS = 14; // 2 weeks for 1-49 units
export const RAMAZON_BULK50_SHIPPING_DAYS = 60; // 2 months for 50+ bulk orders
export const RAMAZON_SHIPPING_DAYS = RAMAZON_STANDARD_SHIPPING_DAYS;
export const RAMAZON_OFFICE_SALE_COOLDOWN_DAYS = 2;
export const RAMAZON_CUSTOMS_DUTY_RATE = 0.08; // 8% Apapa Port clearing customs duty

export function getRamazonShippingDays(qty: number): number {
  return Math.max(1, Math.round(qty)) >= 50 ? RAMAZON_BULK50_SHIPPING_DAYS : RAMAZON_STANDARD_SHIPPING_DAYS;
}

export const RAMAZON_AGENT_PRICE_DISCOUNT = 0.12; // 12% Agent Price discount with ₦200M Import License
export const RAMAZON_AGENT_DUTY_DISCOUNT = 0.12; // 12% Apapa Customs Duty discount with ₦200M Import License

export function getRamazonCustomsDutyNaira(
  totalUsdCost: number,
  liveUsdNgnRate: number,
  hasImportLicense = false
): number {
  const dutyMultiplier = hasImportLicense ? 1 - RAMAZON_AGENT_DUTY_DISCOUNT : 1;
  return Math.max(
    15_000,
    Math.round(
      (Math.max(0, totalUsdCost) *
        Math.max(1_000, liveUsdNairaFallback(liveUsdNgnRate)) *
        RAMAZON_CUSTOMS_DUTY_RATE *
        dutyMultiplier) /
        1_000
    ) * 1_000
  );
}

function liveUsdNairaFallback(rate: number): number {
  return typeof rate === 'number' && Number.isFinite(rate) && rate > 800 ? rate : 1_450;
}

export interface RamazonBuyerHubSpec {
  id: RamazonBuyerHubId;
  name: string;
  shortName: string;
  district: string;
  x: number;
  z: number;
  npcDealerName: string;
}

export const RAMAZON_BUYER_HUBS: Record<RamazonBuyerHubId, RamazonBuyerHubSpec> = {
  COMPUTER_VILLAGE_IKEJA: {
    id: 'COMPUTER_VILLAGE_IKEJA',
    name: 'Computer Village Tech Plaza (Ikeja)',
    shortName: 'Computer Village Ikeja',
    district: 'Ikeja / Airport Corridor (1,235m, +X)',
    x: 45.0,
    z: 1235,
    npcDealerName: 'Chief Emeka (Computer Village Tech Dealer)',
  },
  PURPLE_MARYLAND: {
    id: 'PURPLE_MARYLAND',
    name: 'Purple Maryland Mall (Ikorodu Rd)',
    shortName: 'Purple Maryland Mall',
    district: 'Maryland • Ikorodu Rd (2,708m, -X)',
    x: -44,
    z: 2708,
    npcDealerName: 'Tosin Luxury & Gadget Boutique',
  },
  LEKKI_PHASE_1: {
    id: 'LEKKI_PHASE_1',
    name: 'Club Muilox / Lekki Phase 1 Plaza',
    shortName: 'Lekki Phase 1 Hub',
    district: 'Lekki Toll Gate • Island (7,435m, +X)',
    x: 129.0,
    z: 7435,
    npcDealerName: 'Sade Luxury & Lifestyle Concierge',
  },
  ALABA_HUB: {
    id: 'ALABA_HUB',
    name: 'Alaba Energy & Custom Plaza',
    shortName: 'Alaba Hub',
    district: 'Ikeja / Alaba Corridor (1,460m, +X)',
    x: 43.5,
    z: 1460,
    npcDealerName: 'Alhaji Bello (Alaba Energy & Solar Merchant)',
  },
};

export interface RamazonProductSpec {
  id: RamazonItemId;
  name: string;
  icon: string;
  category: string;
  buyCostUsd: number;
  resellPriceNaira: number;
  monthlyLimit: number;
  traceCoolingPerUnit: number;
  buyerHubId: RamazonBuyerHubId;
  buyerNpc: string;
  locationLabel: string;
  description: string;
}

export const RAMAZON_CATALOG: RamazonProductSpec[] = [
  {
    id: 'eyefon_18_ultra',
    name: 'EyeFon 18 Ultra',
    icon: '📱',
    category: 'Flagship Phones',
    buyCostUsd: 950,
    resellPriceNaira: 1_550_000,
    monthlyLimit: 50,
    traceCoolingPerUnit: 2,
    buyerHubId: 'COMPUTER_VILLAGE_IKEJA',
    buyerNpc: 'Chief Emeka (Computer Village Phone Dealer)',
    locationLabel: 'Computer Village, Ikeja (1,235m)',
    description: 'Factory-unlocked flagship phones. Drive shipments to Computer Village Ikeja to offload (max 50/month).',
  },
  {
    id: 'sacbook_air',
    name: 'SacBook Air M4',
    icon: '💻',
    category: 'Ultrabooks',
    buyCostUsd: 1_100,
    resellPriceNaira: 1_780_000,
    monthlyLimit: 30,
    traceCoolingPerUnit: 3,
    buyerHubId: 'COMPUTER_VILLAGE_IKEJA',
    buyerNpc: 'Computer Village / Ikeja Laptop Merchant',
    locationLabel: 'Computer Village, Ikeja (1,235m)',
    description: 'Featherweight M4 ultrabooks coveted by Mainland devs and Otigba tech resellers.',
  },
  {
    id: 'pro_pc_workstation',
    name: 'Pro PC Rig (RTX Studio)',
    icon: '🖥️',
    category: 'Workstations',
    buyCostUsd: 1_450,
    resellPriceNaira: 2_350_000,
    monthlyLimit: 20,
    traceCoolingPerUnit: 4,
    buyerHubId: 'COMPUTER_VILLAGE_IKEJA',
    buyerNpc: 'Ikeja & Yaba Studio Tech Buyer',
    locationLabel: 'Computer Village, Ikeja (1,235m)',
    description: 'High-ticket creator desktops & GPUs. High margin per unit with strong legit invoice cover.',
  },
  {
    id: 'eyeped_pro',
    name: 'EyePed Pro Tablet',
    icon: '📲',
    category: 'Pro Tablets',
    buyCostUsd: 750,
    resellPriceNaira: 1_220_000,
    monthlyLimit: 40,
    traceCoolingPerUnit: 2,
    buyerHubId: 'COMPUTER_VILLAGE_IKEJA',
    buyerNpc: 'Computer Village Tablet Dealer',
    locationLabel: 'Computer Village, Ikeja (1,235m)',
    description: 'OLED pro tablets popular across Ikeja Computer Village wholesale stalls.',
  },
  {
    id: 'visiony_vr',
    name: 'Visiony Smart Glasses VR',
    icon: '🥽',
    category: 'Spatial VR/AR',
    buyCostUsd: 1_300,
    resellPriceNaira: 2_120_000,
    monthlyLimit: 25,
    traceCoolingPerUnit: 3,
    buyerHubId: 'PURPLE_MARYLAND',
    buyerNpc: 'Purple Maryland Luxury Tech Boutique',
    locationLabel: 'Purple Maryland Mall (2,708m)',
    description: 'Mixed-reality smart glasses flipped at premium markup inside Purple Maryland Mall.',
  },
  {
    id: 'mji_drone',
    name: 'MJI Cinema Camera Drone',
    icon: '🛸',
    category: 'Aerial Drones',
    buyCostUsd: 880,
    resellPriceNaira: 1_440_000,
    monthlyLimit: 30,
    traceCoolingPerUnit: 2,
    buyerHubId: 'PURPLE_MARYLAND',
    buyerNpc: 'Maryland Media & Film Gear Dealer',
    locationLabel: 'Purple Maryland Mall (2,708m)',
    description: '4K cinema drones snapped up by Lagos music video directors and Lekki event crews.',
  },
  {
    id: 'aura_luxury_pack',
    name: 'Aura Luxury Watch & Sneakers Pack',
    icon: '⌚',
    category: 'Designer Fashion',
    buyCostUsd: 600,
    resellPriceNaira: 980_000,
    monthlyLimit: 40,
    traceCoolingPerUnit: 2,
    buyerHubId: 'LEKKI_PHASE_1',
    buyerNpc: 'Lekki Phase 1 Boutique Concierge',
    locationLabel: 'Lekki Phase 1 / Club Muilox (7,435m)',
    description: 'Curated designer kicks & chronographs sold for clean retail cash across Lekki Phase 1.',
  },
  {
    id: 'hybrid_solar_pack',
    name: 'Hybrid Solar Inverter & Lithium Pack',
    icon: '🔋',
    category: 'Energy Cargo',
    buyCostUsd: 1_050,
    resellPriceNaira: 1_700_000,
    monthlyLimit: 20,
    traceCoolingPerUnit: 4,
    buyerHubId: 'ALABA_HUB',
    buyerNpc: 'Alaba Energy & Solar Merchant',
    locationLabel: 'Alaba Hub, Ikeja Corridor (1,460m)',
    description: 'High-demand lithium backup packs offloaded to Alaba energy wholesalers.',
  },
];

export const RAMAZON_PRODUCT_MAP: Record<RamazonItemId, RamazonProductSpec> = Object.fromEntries(
  RAMAZON_CATALOG.map((item) => [item.id, item])
) as Record<RamazonItemId, RamazonProductSpec>;

export function getRamazonBulkUnitUsd(
  itemId: RamazonItemId,
  qty: number,
  hasImportLicense = false
): number {
  const spec = RAMAZON_PRODUCT_MAP[itemId];
  if (!spec) return 0;
  const cleanQty = Math.max(1, Math.round(qty));
  let baseUnit = spec.buyCostUsd;
  if (itemId === 'eyefon_18_ultra') {
    if (cleanQty >= 50) baseUnit = 750;
    else if (cleanQty >= 10) baseUnit = 890;
    else baseUnit = 950;
  } else if (cleanQty >= 50) {
    baseUnit = Math.max(1, Math.round(spec.buyCostUsd * (750 / 950)));
  } else if (cleanQty >= 10) {
    baseUnit = Math.max(1, Math.round(spec.buyCostUsd * (890 / 950)));
  }
  if (!hasImportLicense) return baseUnit;
  return Math.max(1, Math.round(baseUnit * (1 - RAMAZON_AGENT_PRICE_DISCOUNT)));
}

export function getRamazonBulkDiscountPercent(
  itemId: RamazonItemId,
  qty: number,
  hasImportLicense = false
): number {
  const spec = RAMAZON_PRODUCT_MAP[itemId];
  if (!spec || spec.buyCostUsd <= 0) return 0;
  const unit = getRamazonBulkUnitUsd(itemId, qty, hasImportLicense);
  return Math.max(0, Math.round((1 - unit / spec.buyCostUsd) * 100));
}

export function getRamazonOfficeResellNaira(itemId: RamazonItemId): number {
  const spec = RAMAZON_PRODUCT_MAP[itemId];
  if (!spec) return 0;
  return Math.round((spec.resellPriceNaira * 1.32) / 5_000) * 5_000;
}

export const RAMAZON_MONTHLY_DEAL_LIMIT = 15;
export const FRAUD_WEEKLY_HACK_LIMIT = 2;
export const WIRE_COLE_MONTHLY_DEAL_LIMIT = 20;

export function getRamazonMonthKey(dayNumber: number): number {
  return Math.floor((Math.max(1, dayNumber) - 1) / 30);
}

export function getFraudWeekKey(dayNumber: number): number {
  return Math.floor((Math.max(1, dayNumber) - 1) / 7);
}

export function getRamazonTrunkCapacity(vehicleId: string): number {
  const id = String(vehicleId || '').toUpperCase();
  if (id.includes('18W') || id.includes('TRUCK') || id.includes('TIPPER') || id.includes('TANKER') || id.includes('BANGOTE') || id.includes('SCANIA') || id.includes('DAF') || id.includes('HOWO') || id.includes('SHACMAN') || id.includes('MOLUE')) {
    return 70;
  }
  if (id.includes('DANFO') || id.includes('SPRINTER') || id.includes('TOWNACE') || id.includes('COASTER') || id.includes('HIACE') || id.includes('BRT') || id.includes('SIENNA') || id.includes('CARNIVAL') || id.includes('VAN') || id.includes('MOVER') || id.includes('KOROPE') || id.includes('OSHODI')) {
    return 45;
  }
  if (id.includes('HILUX') || id.includes('MILUX') || id.includes('PICKUP') || id.includes('TUNDRA') || id.includes('RAPTOR') || id.includes('RAM') || id.includes('TACOMA') || id.includes('NAVARA') || id.includes('RANGER') || id.includes('PRADO') || id.includes('LANDCRUISER') || id.includes('LX570') || id.includes('GX460') || id.includes('FORTUNER') || id.includes('GWAGON') || id.includes('VOGUE') || id.includes('CULLINAN') || id.includes('BENTAYGA')) {
    return 32;
  }
  if (id.includes('KEKE') || id.includes('BAJAJ_RE') || id.includes('TVS_KING')) {
    return 8;
  }
  // Sedans including 2007 Toyota Corolla, Camry, Accord, Civic, EV sedans
  return 22;
}

export function processWireColeDripSettlement(params: {
  tickets: WireColePayoutTicket[];
  targetDay: number;
  walletNaira: number;
  bankBalanceNaira: number;
  dirtyFundsNaira?: number;
  timeDisplay: string;
}): {
  updatedTickets: WireColePayoutTicket[];
  nextWallet: number;
  nextBank: number;
  nextDirtyFunds: number;
  logs: FinanceLogEntry[];
  smsNotices: Array<{ id: string; sender: string; avatar: string; preview: string; fullText: string; timestamp: string; unread: boolean }>;
  totalSettledNaira: number;
} {
  const nextWallet = params.walletNaira;
  const nextBank = params.bankBalanceNaira;
  let nextDirtyFunds = params.dirtyFundsNaira ?? 0;
  const logs: FinanceLogEntry[] = [];
  const smsNotices: Array<{ id: string; sender: string; avatar: string; preview: string; fullText: string; timestamp: string; unread: boolean }> = [];
  let totalSettledNaira = 0;

  const updatedTickets = (params.tickets || []).map((t) => {
    if (t.status === 'COMPLETED' || t.remainingNaira <= 0) {
      return { ...t, status: 'COMPLETED' as const, remainingNaira: 0 };
    }
    let ticket = { ...t };
    let trancheGuard = 0;
    while (trancheGuard++ < 500 && ticket.status === 'ACTIVE' && ticket.remainingNaira > 0 && params.targetDay >= ticket.nextPayoutDay) {
      const trancheAmt = Math.min(WIRE_COLE_TRANCHE_CAP_NGN, ticket.remainingNaira);
      const payoutDay = ticket.nextPayoutDay;
      nextDirtyFunds += trancheAmt;
      totalSettledNaira += trancheAmt;
      ticket.paidNaira += trancheAmt;
      ticket.remainingNaira = Math.max(0, ticket.remainingNaira - trancheAmt);
      ticket.tranchesPaid += 1;
      ticket.nextPayoutDay = payoutDay + WIRE_COLE_TRANCHE_INTERVAL_DAYS;
      if (ticket.remainingNaira <= 0) {
        ticket.status = 'COMPLETED';
      }

      logs.push({
        id: `fin-wirecole-tranche-${ticket.id}-${ticket.tranchesPaid}-${Date.now()}`,
        title: `Wire Cole Tranche #${ticket.tranchesPaid} ($${ticket.grossUsd.toLocaleString()} OTC → Dirty Vault)`,
        amount: trancheAmt,
        kind: 'CREDIT',
        category: 'ILLEGAL',
        time: params.timeDisplay || '08:00 AM',
        dayNumber: payoutDay,
      });

      smsNotices.push({
        id: `sms-wirecole-${ticket.id}-${ticket.tranchesPaid}-${payoutDay}`,
        sender: 'Wire Cole (771-4092)',
        avatar: '🕶️',
        preview: `Dropped ₦${trancheAmt.toLocaleString()} dirty Naira tranche #${ticket.tranchesPaid} (${ticket.remainingNaira > 0 ? `₦${ticket.remainingNaira.toLocaleString()} left` : 'Completed'})`,
        fullText:
          ticket.remainingNaira > 0
            ? `Boss, pushed ₦${trancheAmt.toLocaleString()} off-book dirty Naira into your Dirty Vault (₦2M/3-day cap). Wash it using clean-money business stock in MyBiz/Office! Escrow balance left: ₦${ticket.remainingNaira.toLocaleString()} — next tranche on Day ${ticket.nextPayoutDay}.`
            : `Boss, final ₦${trancheAmt.toLocaleString()} dropped! All ₦${ticket.totalNaira.toLocaleString()} for your $${ticket.grossUsd.toLocaleString()} BTC OTC ticket is in your Dirty Vault — use clean-money business stock to wash it clean.`,
        timestamp: `Day ${payoutDay} · ${params.timeDisplay || '08:00 AM'}`,
        unread: true,
      });
    }
    return ticket;
  });

  return {
    updatedTickets,
    nextWallet,
    nextBank,
    nextDirtyFunds,
    logs,
    smsNotices,
    totalSettledNaira,
  };
}

// ── ALABA MARKET WHOLESALE SOLAR, FURNITURE & SOUND CARGO LOOP ──

export interface AlabaWholesaleProductSpec {
  id: AlabaGoodsId;
  name: string;
  icon: string;
  category: 'SOLAR' | 'FURNITURE' | 'ELECTRONICS';
  buyPriceNaira: number;
  wholesalePriceNaira: number;
  buyerHubId: AlabaWholesaleHubId;
  buyerName: string;
  locationLabel: string;
  description: string;
}

export const ALABA_WHOLESALE_BUYER_HUBS: Record<
  AlabaWholesaleHubId,
  {
    id: AlabaWholesaleHubId;
    name: string;
    shortName: string;
    district: string;
    x: number;
    z: number;
    buyerDealerName: string;
  }
> = {
  COMPUTER_VILLAGE_IKEJA: {
    id: 'COMPUTER_VILLAGE_IKEJA',
    name: 'Computer Village Energy & Solar Annex',
    shortName: 'Computer Village Ikeja',
    district: 'Ikeja Corridor (1,235m, +X)',
    x: 45.0,
    z: 1235,
    buyerDealerName: 'Engr. Kayode (Ikeja Solar & Audio Distributor)',
  },
  PURPLE_MARYLAND: {
    id: 'PURPLE_MARYLAND',
    name: 'Purple Maryland Home & Living Showroom',
    shortName: 'Purple Maryland Mall',
    district: 'Maryland · Ikorodu Rd (2,708m, -X)',
    x: -44,
    z: 2708,
    buyerDealerName: 'Madam Funke (Maryland Home & Furniture Gallery)',
  },
  LEKKI_PHASE_1: {
    id: 'LEKKI_PHASE_1',
    name: 'Lekki Phase 1 Furnishings & Estates Depot',
    shortName: 'Lekki Phase 1 Hub',
    district: 'Lekki Toll Gate · Island (7,435m, +X)',
    x: 129.0,
    z: 7435,
    buyerDealerName: 'Oga Victor (Lekki Estates & Luxury Interiors)',
  },
};

export const ALABA_WHOLESALE_CATALOG: AlabaWholesaleProductSpec[] = [
  {
    id: 'solar_panel_400w',
    name: '400W Monocrystalline Solar Panel',
    icon: '☀️',
    category: 'SOLAR',
    buyPriceNaira: 85_000,
    wholesalePriceNaira: 128_000,
    buyerHubId: 'COMPUTER_VILLAGE_IKEJA',
    buyerName: 'Ikeja Solar Distributor',
    locationLabel: 'Computer Village, Ikeja (1,235m)',
    description: 'High-efficiency Alaba solar panels packed for Mainland solar installers.',
  },
  {
    id: 'tubular_battery_220ah',
    name: '220Ah Tubular Inverter Battery',
    icon: '🔋',
    category: 'SOLAR',
    buyPriceNaira: 165_000,
    wholesalePriceNaira: 235_000,
    buyerHubId: 'COMPUTER_VILLAGE_IKEJA',
    buyerName: 'Ikeja Solar Distributor',
    locationLabel: 'Computer Village, Ikeja (1,235m)',
    description: 'Heavy-duty deep-cycle batteries crated at Alaba for estate solar setups.',
  },
  {
    id: 'hybrid_inverter_5kva',
    name: '5kVA Pure Sine Hybrid Inverter',
    icon: '⚡',
    category: 'SOLAR',
    buyPriceNaira: 280_000,
    wholesalePriceNaira: 395_000,
    buyerHubId: 'LEKKI_PHASE_1',
    buyerName: 'Lekki Estates Solar & Interiors',
    locationLabel: 'Lekki Phase 1 Hub (7,435m)',
    description: 'Smart MPPT hybrid inverters needed by Victoria Island & Lekki serviced apartments.',
  },
  {
    id: 'l_shape_sofa',
    name: 'Turkish L-Shape Living Room Sofa',
    icon: '🛋️',
    category: 'FURNITURE',
    buyPriceNaira: 240_000,
    wholesalePriceNaira: 345_000,
    buyerHubId: 'LEKKI_PHASE_1',
    buyerName: 'Lekki Phase 1 Interiors Depot',
    locationLabel: 'Lekki Phase 1 Hub (7,435m)',
    description: 'Flat-packed plush sectional sofas bound for Lekki short-lets and rareBnB hosts.',
  },
  {
    id: 'royal_wardrobe_set',
    name: '3-Door Mahogany Wardrobe Crate',
    icon: '🚪',
    category: 'FURNITURE',
    buyPriceNaira: 140_000,
    wholesalePriceNaira: 205_000,
    buyerHubId: 'PURPLE_MARYLAND',
    buyerName: 'Purple Maryland Home Showroom',
    locationLabel: 'Purple Maryland Mall (2,708m)',
    description: 'Clean Alaba carpentry showroom crates bought wholesale in Maryland.',
  },
  {
    id: 'bistro_dining_set',
    name: '6-Seater Marble Dining Table Set',
    icon: '🪑',
    category: 'FURNITURE',
    buyPriceNaira: 195_000,
    wholesalePriceNaira: 282_000,
    buyerHubId: 'PURPLE_MARYLAND',
    buyerName: 'Purple Maryland Home Showroom',
    locationLabel: 'Purple Maryland Mall (2,708m)',
    description: 'Fast-moving dining sets for newly built Mainland & Island apartments.',
  },
  {
    id: 'alaba_sound_rig',
    name: 'Alaba Dual-18" Line Array Speaker Set',
    icon: '🔊',
    category: 'ELECTRONICS',
    buyPriceNaira: 175_000,
    wholesalePriceNaira: 255_000,
    buyerHubId: 'LEKKI_PHASE_1',
    buyerName: 'Lekki Lounge & Event Suppliers',
    locationLabel: 'Lekki Phase 1 Hub (7,435m)',
    description: 'Thunderous Alaba club speaker stacks sold directly to Island lounges.',
  },
  {
    id: 'portable_gen_set',
    name: '3.5kVA Copper-Coil Generator Crate',
    icon: '🔌',
    category: 'ELECTRONICS',
    buyPriceNaira: 135_000,
    wholesalePriceNaira: 192_000,
    buyerHubId: 'PURPLE_MARYLAND',
    buyerName: 'Purple Maryland Hardware Wholesale',
    locationLabel: 'Purple Maryland Mall (2,708m)',
    description: 'Sealed generator cartons sourced at Alaba for Mainland retail buyers.',
  },
];

export const ALABA_WHOLESALE_PRODUCT_MAP: Record<AlabaGoodsId, AlabaWholesaleProductSpec> =
  Object.fromEntries(ALABA_WHOLESALE_CATALOG.map((item) => [item.id, item])) as Record<
    AlabaGoodsId,
    AlabaWholesaleProductSpec
  >;

export const EXPORT_WEEKLY_INSTALLMENT_NGN = 500_000;
export const EXPORT_INSTALLMENT_INTERVAL_DAYS = 30;

export function processExportWeeklySettlement(params: {
  tickets: ExportPayoutTicket[];
  targetDay: number;
  bankBalanceNaira: number;
  timeDisplay: string;
}): {
  updatedTickets: ExportPayoutTicket[];
  nextBank: number;
  logs: FinanceLogEntry[];
  smsNotices: Array<{ id: string; sender: string; avatar: string; preview: string; fullText: string; timestamp: string; unread: boolean }>;
  totalSettledNaira: number;
} {
  let nextBank = params.bankBalanceNaira;
  const logs: FinanceLogEntry[] = [];
  const smsNotices: Array<{ id: string; sender: string; avatar: string; preview: string; fullText: string; timestamp: string; unread: boolean }> = [];
  let totalSettledNaira = 0;

  const updatedTickets = (params.tickets || []).map((t) => {
    if (t.status === 'COMPLETED' || t.remainingNaira <= 0) {
      return { ...t, status: 'COMPLETED' as const, remainingNaira: 0 };
    }
    let ticket = { ...t };
    let weekGuard = 0;
    while (weekGuard++ < 500 && ticket.status === 'ACTIVE' && ticket.remainingNaira > 0 && params.targetDay >= ticket.nextPayoutDay) {
      const weeklyAmt = Math.min(ticket.weeklyAmountNaira || EXPORT_WEEKLY_INSTALLMENT_NGN, ticket.remainingNaira);
      const payoutDay = ticket.nextPayoutDay;
      nextBank += weeklyAmt;
      totalSettledNaira += weeklyAmt;
      ticket.paidNaira += weeklyAmt;
      ticket.remainingNaira = Math.max(0, ticket.remainingNaira - weeklyAmt);
      ticket.weeksPaid += 1;
      ticket.nextPayoutDay = payoutDay + EXPORT_INSTALLMENT_INTERVAL_DAYS;
      if (ticket.remainingNaira <= 0) {
        ticket.status = 'COMPLETED';
      }

      logs.push({
        id: `fin-export-weekly-${ticket.id}-${ticket.weeksPaid}-${Date.now()}`,
        title: `NAHCO Export Monthly Remittance #${ticket.weeksPaid} (${ticket.title})`,
        amount: weeklyAmt,
        kind: 'CREDIT',
        category: 'BUSINESS',
        time: params.timeDisplay || '08:00 AM',
        dayNumber: payoutDay,
      });

      smsNotices.push({
        id: `sms-export-${ticket.id}-${ticket.weeksPaid}-${payoutDay}`,
        sender: 'NAHCO Export Treasury',
        avatar: '✈️',
        preview: `Paid ₦${weeklyAmt.toLocaleString()} monthly payout (${ticket.remainingNaira > 0 ? `₦${ticket.remainingNaira.toLocaleString()} left` : 'Completed'})`,
        fullText:
          ticket.remainingNaira > 0
            ? `NAHCO Clearing Update: Credited ₦${weeklyAmt.toLocaleString()} (Week #${ticket.weeksPaid}) for ${ticket.title} into your bank. Remaining receivable: ₦${ticket.remainingNaira.toLocaleString()} (next ₦500k monthly payout on Day ${ticket.nextPayoutDay}).`
            : `NAHCO Clearing Completed: Final ₦${weeklyAmt.toLocaleString()} credited! All ₦${ticket.totalNaira.toLocaleString()} for ${ticket.title} is now 100% settled.`,
        timestamp: `Day ${payoutDay} · ${params.timeDisplay || '08:00 AM'}`,
        unread: true,
      });
    }
    return ticket;
  });

  return {
    updatedTickets,
    nextBank,
    logs,
    smsNotices,
    totalSettledNaira,
  };
}

