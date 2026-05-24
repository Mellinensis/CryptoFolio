'use client';

import Image from 'next/image';
import { RefreshCw, AlertCircle, TrendingUp, TrendingDown } from 'lucide-react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
} from 'recharts';
import { useCryptoData } from '@/hooks/useCryptoData';
import { formatCurrency, formatPercentage } from '@/lib/formatters';
import { cn } from '@/lib/utils';
import { WatchlistSkeleton } from '@/components/ui/SkeletonCard';
import type { CoinMarket } from '@/types/crypto';

function SparklineCell({ prices }: { prices: number[] }) {
  const data = prices.map((v) => ({ v }));
  const isPositive = prices[prices.length - 1] >= prices[0];
  return (
    <ResponsiveContainer width={64} height={32}>
      <LineChart data={data} margin={{ top: 2, right: 2, bottom: 2, left: 2 }}>
        <Line
          type="monotone"
          dataKey="v"
          stroke={isPositive ? '#10b981' : '#ef4444'}
          strokeWidth={1.5}
          dot={false}
          isAnimationActive={false}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}

function CoinRow({ coin, isLast }: { coin: CoinMarket; isLast: boolean }) {
  const pct = coin.price_change_percentage_24h ?? 0;
  const positive = pct >= 0;

  return (
    <div
      className={cn(
        'group flex items-center justify-between gap-3 py-2.5 transition-colors duration-100',
        'hover:rounded-xl hover:bg-slate-50 hover:px-2 dark:hover:bg-slate-800/50',
        !isLast && 'border-b border-slate-100 dark:border-slate-800/60'
      )}
    >
      {/* Left: logo + name */}
      <div className="flex min-w-0 items-center gap-2.5">
        <div className="relative h-8 w-8 shrink-0 overflow-hidden rounded-full">
          <Image
            src={coin.image}
            alt={coin.name}
            fill
            className="object-cover"
            unoptimized
          />
        </div>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-slate-800 dark:text-slate-100">
            {coin.name}
          </p>
          <p className="text-xs font-medium uppercase text-slate-400">{coin.symbol}</p>
        </div>
      </div>

      {/* Middle: sparkline */}
      {coin.sparkline_in_7d && (
        <div className="hidden sm:block">
          <SparklineCell prices={coin.sparkline_in_7d.price.slice(-24)} />
        </div>
      )}

      {/* Right: price + change */}
      <div className="shrink-0 text-right">
        <p className="text-sm font-semibold tabular-nums text-slate-800 dark:text-slate-100">
          {formatCurrency(coin.current_price)}
        </p>
        <span
          className={cn(
            'inline-flex items-center gap-0.5 text-xs font-medium',
            positive
              ? 'text-emerald-500 dark:text-emerald-400'
              : 'text-red-500 dark:text-red-400'
          )}
        >
          {positive ? (
            <TrendingUp size={10} />
          ) : (
            <TrendingDown size={10} />
          )}
          {formatPercentage(pct)}
        </span>
      </div>
    </div>
  );
}

export function CryptoWatchlist() {
  const { state, coins, usingMock, lastUpdated, refresh } = useCryptoData();

  // Capture before narrowing so the boolean is usable in the JSX below
  const isLoading = state.status === 'loading';

  if (isLoading) {
    return <WatchlistSkeleton />;
  }

  return (
    <div
      className={cn(
        'rounded-2xl border bg-white p-5 shadow-sm',
        'border-slate-200 dark:border-slate-800 dark:bg-slate-900',
        'animate-fade-in'
      )}
    >
      {/* Header */}
      <div className="mb-3 flex items-center justify-between">
        <div>
          <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-100">
            Market Watch
          </h3>
          {lastUpdated && (
            <p className="text-[11px] text-slate-400">
              {lastUpdated.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </p>
          )}
        </div>
        <div className="flex items-center gap-2">
          {usingMock && (
            <span className="flex items-center gap-1 rounded-md bg-amber-50 px-1.5 py-0.5 text-[10px] font-medium text-amber-600 dark:bg-amber-900/20 dark:text-amber-400">
              <AlertCircle size={9} />
              Demo
            </span>
          )}
          <button
            onClick={refresh}
            disabled={isLoading}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800 dark:hover:text-slate-200 transition-colors disabled:opacity-50"
            aria-label="Refresh"
          >
            <RefreshCw size={13} className={isLoading ? 'animate-spin' : ''} />
          </button>
        </div>
      </div>

      {state.status === 'error' && (
        <div className="flex flex-col items-center gap-2 py-8 text-center">
          <AlertCircle size={20} className="text-slate-400" />
          <p className="text-sm text-slate-500">{state.message}</p>
          <button
            onClick={refresh}
            className="rounded-lg bg-blue-500 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-600 transition-colors"
          >
            Retry
          </button>
        </div>
      )}

      {state.status === 'success' && (
        <div className="max-h-[420px] overflow-y-auto pr-1">
          {coins.map((coin, i) => (
            <CoinRow key={coin.id} coin={coin} isLast={i === coins.length - 1} />
          ))}
        </div>
      )}
    </div>
  );
}
