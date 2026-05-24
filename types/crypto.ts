export interface CoinMarket {
  id: string;
  symbol: string;
  name: string;
  image: string;
  current_price: number;
  market_cap: number;
  market_cap_rank: number;
  total_volume: number;
  high_24h: number;
  low_24h: number;
  price_change_24h: number | null;
  price_change_percentage_24h: number | null;
  market_cap_change_percentage_24h: number | null;
  circulating_supply: number;
  total_supply: number | null;
  last_updated: string;
  sparkline_in_7d?: {
    price: number[];
  };
}

export interface MarketChartResponse {
  prices: [number, number][];
  market_caps: [number, number][];
  total_volumes: [number, number][];
}

export interface ChartDataPoint {
  date: string;
  timestamp: number;
  price: number;
  volume: number;
  marketCap: number;
}

export type TimeRange = '7D' | '30D' | '90D' | '1Y';

export interface SelectedCoin {
  id: string;
  symbol: string;
  name: string;
  color: string;
}

export interface PortfolioAllocation {
  name: string;
  symbol: string;
  value: number;
  percentage: number;
  color: string;
}

export type CryptoApiState =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'success'; data: CoinMarket[] }
  | { status: 'error'; message: string };

export type ChartApiState =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'success'; data: ChartDataPoint[] }
  | { status: 'error'; message: string };
