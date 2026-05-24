'use client';

import { useState, useCallback } from 'react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { useTheme } from 'next-themes';
import { TrendingUp, TrendingDown } from 'lucide-react';
import { useMarketChart } from '@/hooks/useMarketChart';
import { formatCurrency } from '@/lib/formatters';
import { cn } from '@/lib/utils';
import { ErrorState } from '@/components/ui/ErrorState';
import type { TimeRange, SelectedCoin } from '@/types/crypto';

const COINS: SelectedCoin[] = [
  { id: 'bitcoin', symbol: 'BTC', name: 'Bitcoin', color: '#f7931a' },
  { id: 'ethereum', symbol: 'ETH', name: 'Ethereum', color: '#627eea' },
  { id: 'solana', symbol: 'SOL', name: 'Solana', color: '#9945ff' },
];

const RANGES: TimeRange[] = ['7D', '30D', '90D', '1Y'];

// Fully decoupled from Recharts generics — receives extracted primitive values
interface PriceTooltipProps {
  date: string;
  price: number;
  isDark: boolean;
}

function PriceTooltip({ date, price, isDark }: PriceTooltipProps) {
  return (
    <div
      className={cn(
        'rounded-xl border px-3.5 py-2.5 shadow-lg shadow-black/10',
        isDark
          ? 'border-slate-700 bg-slate-800 text-slate-100'
          : 'border-slate-200 bg-white text-slate-800'
      )}
    >
      <p className="text-xs font-medium text-slate-400 dark:text-slate-500">{date}</p>
      <p className="mt-0.5 text-sm font-bold tabular-nums">
        {formatCurrency(price)}
      </p>
    </div>
  );
}

function PriceChange({ first, last }: { first: number; last: number }) {
  const change = last - first;
  const pct = first > 0 ? (change / first) * 100 : 0;
  const positive = change >= 0;
  return (
    <span
      className={cn(
        'flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold',
        positive
          ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400'
          : 'bg-red-50 text-red-600 dark:bg-red-500/10 dark:text-red-400'
      )}
    >
      {positive ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
      {positive ? '+' : ''}
      {pct.toFixed(2)}%
    </span>
  );
}

export function OverviewChart() {
  const [selectedCoin, setSelectedCoin] = useState<SelectedCoin>(COINS[0]);
  const [selectedRange, setSelectedRange] = useState<TimeRange>('30D');
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === 'dark';

  const { state, data } = useMarketChart(selectedCoin.id, selectedRange);

  const firstPrice = data[0]?.price ?? 0;
  const lastPrice = data[data.length - 1]?.price ?? 0;
  const isPositive = lastPrice >= firstPrice;

  const strokeColor = isPositive ? '#10b981' : '#ef4444';
  const fillId = `gradient-${selectedCoin.id}`;

  const gridColor = isDark ? '#1e293b' : '#e2e8f0';
  const axisColor = isDark ? '#475569' : '#94a3b8';

  const tickFormatter = useCallback((value: number) => {
    if (value >= 1000) return `$${(value / 1000).toFixed(0)}k`;
    if (value >= 1) return `$${value.toFixed(0)}`;
    return `$${value.toFixed(4)}`;
  }, []);

  return (
    <div
      className={cn(
        'rounded-2xl border bg-white p-5 shadow-sm',
        'border-slate-200 dark:border-slate-800 dark:bg-slate-900',
        'animate-fade-in'
      )}
    >
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        {/* Coin selector */}
        <div>
          <div className="flex items-center gap-2">
            <div className="flex rounded-xl border border-slate-200 p-0.5 dark:border-slate-700">
              {COINS.map((coin) => (
                <button
                  key={coin.id}
                  onClick={() => setSelectedCoin(coin)}
                  className={cn(
                    'rounded-lg px-3 py-1.5 text-xs font-semibold transition-all duration-150',
                    selectedCoin.id === coin.id
                      ? 'bg-blue-500 text-white shadow-sm'
                      : 'text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200'
                  )}
                >
                  {coin.symbol}
                </button>
              ))}
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold tabular-nums text-slate-900 dark:text-slate-50">
              {formatCurrency(lastPrice)}
            </span>
            {data.length > 1 && <PriceChange first={firstPrice} last={lastPrice} />}
          </div>
          <p className="mt-0.5 text-xs text-slate-400">
            {selectedCoin.name} · {selectedRange} price chart
          </p>
        </div>

        {/* Range selector */}
        <div className="flex rounded-xl border border-slate-200 p-0.5 dark:border-slate-700">
          {RANGES.map((range) => (
            <button
              key={range}
              onClick={() => setSelectedRange(range)}
              className={cn(
                'rounded-lg px-3 py-1.5 text-xs font-semibold transition-all duration-150',
                selectedRange === range
                  ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900'
                  : 'text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200'
              )}
            >
              {range}
            </button>
          ))}
        </div>
      </div>

      {/* Chart area */}
      <div className="mt-6">
        {state.status === 'loading' && (
          <div className="h-64 w-full animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800" />
        )}

        {state.status === 'error' && (
          <ErrorState compact message={state.message} className="mt-2" />
        )}

        {state.status === 'success' && data.length > 0 && (
          <ResponsiveContainer width="100%" height={256}>
            <AreaChart data={data} margin={{ top: 8, right: 4, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id={fillId} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={strokeColor} stopOpacity={0.15} />
                  <stop offset="95%" stopColor={strokeColor} stopOpacity={0} />
                </linearGradient>
              </defs>

              <CartesianGrid
                strokeDasharray="3 3"
                stroke={gridColor}
                vertical={false}
              />

              <XAxis
                dataKey="date"
                tick={{ fontSize: 11, fill: axisColor }}
                tickLine={false}
                axisLine={false}
                interval="preserveStartEnd"
                minTickGap={40}
              />

              <YAxis
                domain={['auto', 'auto']}
                tickFormatter={tickFormatter}
                tick={{ fontSize: 11, fill: axisColor }}
                tickLine={false}
                axisLine={false}
                width={60}
              />

              <Tooltip
                content={(props) => {
                  const p = props.payload?.[0];
                  const price = typeof p?.value === 'number' ? p.value : 0;
                  const date = typeof props.label === 'string' ? props.label : '';
                  if (!props.active || !props.payload?.length) return null;
                  return <PriceTooltip date={date} price={price} isDark={isDark} />;
                }}
                cursor={{
                  stroke: isDark ? '#475569' : '#94a3b8',
                  strokeWidth: 1,
                  strokeDasharray: '4 4',
                }}
              />

              <Area
                type="monotone"
                dataKey="price"
                stroke={strokeColor}
                strokeWidth={2}
                fill={`url(#${fillId})`}
                dot={false}
                activeDot={{ r: 5, stroke: strokeColor, strokeWidth: 2, fill: '#fff' }}
                isAnimationActive
                animationDuration={600}
              />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}
