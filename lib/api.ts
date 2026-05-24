import type { CoinMarket, MarketChartResponse, TimeRange } from '@/types/crypto';

const BASE_URL = 'https://api.coingecko.com/api/v3';

const COIN_IDS = [
  'bitcoin',
  'ethereum',
  'solana',
  'cardano',
  'polkadot',
  'chainlink',
  'avalanche-2',
  'matic-network',
];

function getDaysFromRange(range: TimeRange): number {
  switch (range) {
    case '7D':
      return 7;
    case '30D':
      return 30;
    case '90D':
      return 90;
    case '1Y':
      return 365;
  }
}

export async function fetchCoinMarkets(): Promise<CoinMarket[]> {
  const params = new URLSearchParams({
    vs_currency: 'usd',
    ids: COIN_IDS.join(','),
    order: 'market_cap_desc',
    per_page: '10',
    page: '1',
    sparkline: 'true',
    price_change_percentage: '24h',
  });

  const res = await fetch(`${BASE_URL}/coins/markets?${params}`, {
    next: { revalidate: 60 },
    headers: { Accept: 'application/json' },
  });

  if (res.status === 429) {
    throw new Error('RATE_LIMIT');
  }

  if (!res.ok) {
    throw new Error(`API_ERROR:${res.status}`);
  }

  return res.json() as Promise<CoinMarket[]>;
}

export async function fetchMarketChart(
  coinId: string,
  range: TimeRange
): Promise<MarketChartResponse> {
  const days = getDaysFromRange(range);
  const interval = days <= 30 ? 'daily' : 'weekly';

  const params = new URLSearchParams({
    vs_currency: 'usd',
    days: String(days),
    interval,
  });

  const res = await fetch(`${BASE_URL}/coins/${coinId}/market_chart?${params}`, {
    next: { revalidate: 300 },
    headers: { Accept: 'application/json' },
  });

  if (res.status === 429) {
    throw new Error('RATE_LIMIT');
  }

  if (!res.ok) {
    throw new Error(`API_ERROR:${res.status}`);
  }

  return res.json() as Promise<MarketChartResponse>;
}
