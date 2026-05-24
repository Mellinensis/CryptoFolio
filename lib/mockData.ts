import type { CoinMarket, ChartDataPoint, PortfolioAllocation, TimeRange } from '@/types/crypto';
import type { Transaction, Holding } from '@/types/transaction';

// ---------------------------------------------------------------------------
// Seeded PRNG (Mulberry32) — deterministic on server AND client
// ---------------------------------------------------------------------------

function mulberry32(seed: number) {
  let s = seed | 0;
  return function (): number {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const rand = mulberry32(0xdeadbeef);

function seededId(index: number): string {
  return (index + 1001).toString(36);
}

// ---------------------------------------------------------------------------
// Generators
// ---------------------------------------------------------------------------

function generateSparkline(basePrice: number, volatility: number, points: number): number[] {
  const prices: number[] = [];
  let price = basePrice * (1 - volatility * 2);
  for (let i = 0; i < points; i++) {
    const change = (rand() - 0.48) * volatility * price;
    price = Math.max(price + change, price * 0.5);
    prices.push(parseFloat(price.toFixed(basePrice >= 100 ? 2 : 6)));
  }
  return prices;
}

function generatePriceHistory(
  basePrice: number,
  days: number,
  volatility: number,
  trend = 0.001
): ChartDataPoint[] {
  const points: ChartDataPoint[] = [];
  let price = basePrice * (1 - (volatility * days) / 2);
  const now = 1_716_336_000_000; // fixed epoch — 2024-05-22 00:00 UTC
  const interval = (days * 24 * 60 * 60 * 1000) / Math.min(days, 90);

  for (let i = Math.min(days, 90); i >= 0; i--) {
    const timestamp = now - i * interval;
    const date = new Date(timestamp);
    const dateStr =
      days <= 30
        ? date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
        : date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: '2-digit' });

    const dailyChange = (rand() - 0.49 + trend) * volatility * price;
    price = Math.max(price + dailyChange, price * 0.5);
    const volumeBase = price * (rand() * 0.4 + 0.8) * 1_000_000;

    points.push({
      date: dateStr,
      timestamp,
      price: parseFloat(price.toFixed(basePrice >= 100 ? 2 : 6)),
      volume: Math.round(volumeBase),
      marketCap: Math.round(price * 19_700_000),
    });
  }
  return points;
}

// ---------------------------------------------------------------------------
// Coin market data
// ---------------------------------------------------------------------------

export const MOCK_COINS: CoinMarket[] = [
  {
    id: 'bitcoin',
    symbol: 'btc',
    name: 'Bitcoin',
    image: 'https://coin-images.coingecko.com/coins/images/1/large/bitcoin.png',
    current_price: 67843.21,
    market_cap: 1_334_892_045_678,
    market_cap_rank: 1,
    total_volume: 28_934_012_345,
    high_24h: 69_120.5,
    low_24h: 66_234.8,
    price_change_24h: 1234.56,
    price_change_percentage_24h: 1.85,
    market_cap_change_percentage_24h: 1.82,
    circulating_supply: 19_700_000,
    total_supply: 21_000_000,
    last_updated: '2024-05-22T00:00:00.000Z',
    sparkline_in_7d: { price: generateSparkline(67843, 0.04, 168) },
  },
  {
    id: 'ethereum',
    symbol: 'eth',
    name: 'Ethereum',
    image: 'https://coin-images.coingecko.com/coins/images/279/large/ethereum.png',
    current_price: 3512.44,
    market_cap: 422_018_445_678,
    market_cap_rank: 2,
    total_volume: 14_234_567_890,
    high_24h: 3620.0,
    low_24h: 3410.22,
    price_change_24h: -87.34,
    price_change_percentage_24h: -2.43,
    market_cap_change_percentage_24h: -2.41,
    circulating_supply: 120_200_000,
    total_supply: null,
    last_updated: '2024-05-22T00:00:00.000Z',
    sparkline_in_7d: { price: generateSparkline(3512, 0.05, 168) },
  },
  {
    id: 'solana',
    symbol: 'sol',
    name: 'Solana',
    image: 'https://coin-images.coingecko.com/coins/images/4128/large/solana.png',
    current_price: 178.92,
    market_cap: 83_456_789_012,
    market_cap_rank: 4,
    total_volume: 3_890_123_456,
    high_24h: 185.44,
    low_24h: 172.11,
    price_change_24h: 4.21,
    price_change_percentage_24h: 2.41,
    market_cap_change_percentage_24h: 2.38,
    circulating_supply: 466_600_000,
    total_supply: null,
    last_updated: '2024-05-22T00:00:00.000Z',
    sparkline_in_7d: { price: generateSparkline(178.92, 0.06, 168) },
  },
  {
    id: 'cardano',
    symbol: 'ada',
    name: 'Cardano',
    image: 'https://coin-images.coingecko.com/coins/images/975/large/cardano.png',
    current_price: 0.6234,
    market_cap: 21_987_654_321,
    market_cap_rank: 9,
    total_volume: 543_234_567,
    high_24h: 0.6512,
    low_24h: 0.6012,
    price_change_24h: -0.0132,
    price_change_percentage_24h: -2.07,
    market_cap_change_percentage_24h: -2.05,
    circulating_supply: 35_200_000_000,
    total_supply: 45_000_000_000,
    last_updated: '2024-05-22T00:00:00.000Z',
    sparkline_in_7d: { price: generateSparkline(0.6234, 0.04, 168) },
  },
  {
    id: 'polkadot',
    symbol: 'dot',
    name: 'Polkadot',
    image: 'https://coin-images.coingecko.com/coins/images/12171/large/polkadot.png',
    current_price: 9.14,
    market_cap: 13_445_678_901,
    market_cap_rank: 14,
    total_volume: 267_890_123,
    high_24h: 9.52,
    low_24h: 8.91,
    price_change_24h: 0.12,
    price_change_percentage_24h: 1.33,
    market_cap_change_percentage_24h: 1.31,
    circulating_supply: 1_470_000_000,
    total_supply: null,
    last_updated: '2024-05-22T00:00:00.000Z',
    sparkline_in_7d: { price: generateSparkline(9.14, 0.05, 168) },
  },
  {
    id: 'chainlink',
    symbol: 'link',
    name: 'Chainlink',
    image: 'https://coin-images.coingecko.com/coins/images/877/large/chainlink-new-logo.png',
    current_price: 18.74,
    market_cap: 11_234_567_890,
    market_cap_rank: 15,
    total_volume: 534_567_890,
    high_24h: 19.34,
    low_24h: 18.12,
    price_change_24h: 0.45,
    price_change_percentage_24h: 2.46,
    market_cap_change_percentage_24h: 2.44,
    circulating_supply: 599_000_000,
    total_supply: 1_000_000_000,
    last_updated: '2024-05-22T00:00:00.000Z',
    sparkline_in_7d: { price: generateSparkline(18.74, 0.05, 168) },
  },
  {
    id: 'avalanche-2',
    symbol: 'avax',
    name: 'Avalanche',
    image: 'https://coin-images.coingecko.com/coins/images/12559/large/Avalanche_Circle_RedWhite_Trans.png',
    current_price: 38.92,
    market_cap: 16_234_567_890,
    market_cap_rank: 11,
    total_volume: 678_901_234,
    high_24h: 40.12,
    low_24h: 37.45,
    price_change_24h: -0.88,
    price_change_percentage_24h: -2.21,
    market_cap_change_percentage_24h: -2.19,
    circulating_supply: 416_500_000,
    total_supply: 720_000_000,
    last_updated: '2024-05-22T00:00:00.000Z',
    sparkline_in_7d: { price: generateSparkline(38.92, 0.05, 168) },
  },
  {
    id: 'matic-network',
    symbol: 'matic',
    name: 'Polygon',
    image: 'https://coin-images.coingecko.com/coins/images/4713/large/matic-token-icon.png',
    current_price: 0.8934,
    market_cap: 8_765_432_109,
    market_cap_rank: 20,
    total_volume: 345_678_901,
    high_24h: 0.9234,
    low_24h: 0.8712,
    price_change_24h: 0.0231,
    price_change_percentage_24h: 2.65,
    market_cap_change_percentage_24h: 2.63,
    circulating_supply: 9_810_000_000,
    total_supply: 10_000_000_000,
    last_updated: '2024-05-22T00:00:00.000Z',
    sparkline_in_7d: { price: generateSparkline(0.8934, 0.05, 168) },
  },
];

// ---------------------------------------------------------------------------
// Chart data cache
// ---------------------------------------------------------------------------

const BASE_PRICES: Record<string, { price: number; volatility: number }> = {
  bitcoin: { price: 67843, volatility: 0.025 },
  ethereum: { price: 3512, volatility: 0.03 },
  solana: { price: 178.92, volatility: 0.04 },
  cardano: { price: 0.6234, volatility: 0.035 },
  polkadot: { price: 9.14, volatility: 0.038 },
  chainlink: { price: 18.74, volatility: 0.04 },
  'avalanche-2': { price: 38.92, volatility: 0.04 },
  'matic-network': { price: 0.8934, volatility: 0.04 },
};

const chartCache = new Map<string, ChartDataPoint[]>();

export function getMockChartData(coinId: string, range: TimeRange): ChartDataPoint[] {
  const key = `${coinId}-${range}`;
  if (chartCache.has(key)) return chartCache.get(key)!;
  const cfg = BASE_PRICES[coinId] ?? { price: 100, volatility: 0.03 };
  const days = range === '7D' ? 7 : range === '30D' ? 30 : range === '90D' ? 90 : 365;
  const data = generatePriceHistory(cfg.price, days, cfg.volatility);
  chartCache.set(key, data);
  return data;
}

// ---------------------------------------------------------------------------
// Portfolio allocation
// ---------------------------------------------------------------------------

export const MOCK_PORTFOLIO_ALLOCATION: PortfolioAllocation[] = [
  { name: 'Bitcoin', symbol: 'BTC', value: 54_274.57, percentage: 42.3, color: '#f7931a' },
  { name: 'Ethereum', symbol: 'ETH', value: 28_099.52, percentage: 21.9, color: '#627eea' },
  { name: 'Solana', symbol: 'SOL', value: 17_892.0, percentage: 13.9, color: '#9945ff' },
  { name: 'Chainlink', symbol: 'LINK', value: 9_370.0, percentage: 7.3, color: '#2a5ada' },
  { name: 'Avalanche', symbol: 'AVAX', value: 7_784.0, percentage: 6.1, color: '#e84142' },
  { name: 'Others', symbol: '...', value: 11_429.91, percentage: 8.5, color: '#6b7280' },
];

// ---------------------------------------------------------------------------
// Holdings
// ---------------------------------------------------------------------------

export const MOCK_HOLDINGS: Holding[] = [
  {
    id: 'h1',
    asset: 'Bitcoin',
    symbol: 'BTC',
    quantity: 0.8002,
    avgBuyPrice: 58_234.12,
    currentPrice: 67_843.21,
    currentValue: 54_274.57,
    pnl: 7_681.37,
    pnlPercentage: 16.5,
    allocation: 42.3,
  },
  {
    id: 'h2',
    asset: 'Ethereum',
    symbol: 'ETH',
    quantity: 8.0,
    avgBuyPrice: 3_100.0,
    currentPrice: 3_512.44,
    currentValue: 28_099.52,
    pnl: 3_299.52,
    pnlPercentage: 13.3,
    allocation: 21.9,
  },
  {
    id: 'h3',
    asset: 'Solana',
    symbol: 'SOL',
    quantity: 100.0,
    avgBuyPrice: 145.0,
    currentPrice: 178.92,
    currentValue: 17_892.0,
    pnl: 3_392.0,
    pnlPercentage: 23.4,
    allocation: 13.9,
  },
  {
    id: 'h4',
    asset: 'Chainlink',
    symbol: 'LINK',
    quantity: 500.0,
    avgBuyPrice: 17.5,
    currentPrice: 18.74,
    currentValue: 9_370.0,
    pnl: 620.0,
    pnlPercentage: 7.1,
    allocation: 7.3,
  },
  {
    id: 'h5',
    asset: 'Avalanche',
    symbol: 'AVAX',
    quantity: 200.0,
    avgBuyPrice: 42.0,
    currentPrice: 38.92,
    currentValue: 7_784.0,
    pnl: -616.0,
    pnlPercentage: -7.3,
    allocation: 6.1,
  },
  {
    id: 'h6',
    asset: 'Polkadot',
    symbol: 'DOT',
    quantity: 800.0,
    avgBuyPrice: 8.5,
    currentPrice: 9.14,
    currentValue: 7_312.0,
    pnl: 512.0,
    pnlPercentage: 7.5,
    allocation: 5.7,
  },
  {
    id: 'h7',
    asset: 'Cardano',
    symbol: 'ADA',
    quantity: 5000.0,
    avgBuyPrice: 0.71,
    currentPrice: 0.6234,
    currentValue: 3_117.0,
    pnl: -433.0,
    pnlPercentage: -12.2,
    allocation: 2.4,
  },
  {
    id: 'h8',
    asset: 'Polygon',
    symbol: 'MATIC',
    quantity: 3500.0,
    avgBuyPrice: 0.78,
    currentPrice: 0.8934,
    currentValue: 3_126.9,
    pnl: 397.9,
    pnlPercentage: 14.6,
    allocation: 2.4,
  },
];

// ---------------------------------------------------------------------------
// Transactions
// ---------------------------------------------------------------------------

function makeDate(daysAgo: number): string {
  // Use fixed epoch so it's deterministic
  const base = new Date('2024-05-22T12:00:00.000Z');
  base.setDate(base.getDate() - Math.floor(daysAgo));
  base.setHours(Math.floor(rand() * 24), Math.floor(rand() * 60));
  return base.toISOString();
}

function makeHash(index: number): string {
  // Deterministic hash using index + seeded random
  const seedHex = (index * 0x9e3779b9 + 0xdeadbeef).toString(16).padStart(8, '0');
  const rndHex = Array.from({ length: 14 }, () =>
    Math.floor(rand() * 16).toString(16)
  ).join('');
  return `0x${seedHex}${rndHex}${'0'.repeat(64 - 8 - 14)}`;
}

const ASSETS = [
  { asset: 'Bitcoin', symbol: 'BTC', price: 67843 },
  { asset: 'Ethereum', symbol: 'ETH', price: 3512 },
  { asset: 'Solana', symbol: 'SOL', price: 178.92 },
  { asset: 'Cardano', symbol: 'ADA', price: 0.6234 },
  { asset: 'Polkadot', symbol: 'DOT', price: 9.14 },
  { asset: 'Chainlink', symbol: 'LINK', price: 18.74 },
  { asset: 'Avalanche', symbol: 'AVAX', price: 38.92 },
  { asset: 'Polygon', symbol: 'MATIC', price: 0.8934 },
] as const;

const TYPES = ['buy', 'sell', 'transfer', 'buy', 'buy', 'sell', 'stake', 'unstake'] as const;
const STATUSES = [
  'completed',
  'completed',
  'completed',
  'completed',
  'completed',
  'pending',
  'failed',
] as const;

export const MOCK_TRANSACTIONS: Transaction[] = Array.from({ length: 50 }, (_, i) => {
  const asset = ASSETS[i % ASSETS.length];
  const type = TYPES[i % TYPES.length];
  const status = STATUSES[i % STATUSES.length];
  const priceVariation = asset.price * (1 + (rand() - 0.5) * 0.1);
  const maxAmt = asset.symbol === 'BTC' ? 0.5 : 10;
  const amount = parseFloat((rand() * maxAmt + 0.01).toFixed(4));
  const total = parseFloat((amount * priceVariation).toFixed(2));
  const fee = parseFloat((total * 0.001).toFixed(4));

  return {
    id: seededId(i),
    asset: asset.asset,
    symbol: asset.symbol,
    type,
    amount,
    price: parseFloat(priceVariation.toFixed(asset.price >= 100 ? 2 : 6)),
    total,
    date: makeDate(i * 0.6),
    status,
    fee,
    txHash: makeHash(i),
  };
});

// ---------------------------------------------------------------------------
// Metrics
// ---------------------------------------------------------------------------

const netWorthHistory = generatePriceHistory(115_000, 30, 0.02, 0.002).map((p) => ({
  date: p.date,
  value: p.price,
}));

const pnlSparkline = generatePriceHistory(2000, 14, 0.03, 0.005).map((p) => ({
  value: p.price,
}));

const feesSparkline = Array.from({ length: 20 }, () => ({
  value: 127.43 * (0.5 + rand()),
}));

const assetsSparkline = Array.from({ length: 20 }, () => ({
  value: 6 + Math.floor(rand() * 3),
}));

export const MOCK_METRICS = {
  totalBalance: 128_850.0,
  totalBalancePrevious: 123_420.0,
  pnl24h: 2_348.72,
  pnl24hPercentage: 1.85,
  activeAssets: 8,
  totalFeesPaid: 127.43,
  netWorthHistory,
  pnlSparkline,
  feesSparkline,
  assetsSparkline,
};
