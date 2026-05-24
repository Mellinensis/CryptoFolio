'use client';

import {
  TrendingUp,
  TrendingDown,
  Wallet,
  Layers,
  Zap,
  ArrowUpRight,
  ArrowDownRight,
} from 'lucide-react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  Tooltip,
} from 'recharts';
import { formatCurrency, formatPercentage } from '@/lib/formatters';
import { cn } from '@/lib/utils';
import { MOCK_METRICS } from '@/lib/mockData';
import { MetricCardSkeleton } from '@/components/ui/SkeletonCard';

interface MetricCardsProps {
  loading?: boolean;
}

interface MiniSparklineProps {
  data: { value: number }[];
  positive: boolean;
}

function MiniSparkline({ data, positive }: MiniSparklineProps) {
  const color = positive ? '#10b981' : '#ef4444';
  return (
    <ResponsiveContainer width="100%" height={48}>
      <LineChart data={data} margin={{ top: 4, right: 0, bottom: 0, left: 0 }}>
        <Line
          type="monotone"
          dataKey="value"
          stroke={color}
          strokeWidth={1.5}
          dot={false}
          isAnimationActive
          animationDuration={800}
        />
        <Tooltip
          content={() => null}
          cursor={false}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}

interface MetricCardProps {
  label: string;
  value: string;
  change: string;
  changePositive: boolean;
  subtext?: string;
  icon: React.ElementType;
  iconColor: string;
  sparklineData: { value: number }[];
}

function MetricCard({
  label,
  value,
  change,
  changePositive,
  subtext,
  icon: Icon,
  iconColor,
  sparklineData,
}: MetricCardProps) {
  return (
    <div
      className={cn(
        'group relative overflow-hidden rounded-2xl border p-5',
        'border-slate-200 bg-white shadow-sm',
        'dark:border-slate-800 dark:bg-slate-900',
        'transition-all duration-200 hover:shadow-md dark:hover:shadow-slate-900/60',
        'animate-fade-in'
      )}
    >
      {/* Subtle gradient overlay */}
      <div
        className={cn(
          'pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100',
          'bg-gradient-to-br from-transparent to-blue-50/30 dark:to-blue-950/20'
        )}
      />

      <div className="relative">
        {/* Top row */}
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
              {label}
            </p>
            <p className="mt-1.5 text-2xl font-bold tabular-nums tracking-tight text-slate-900 dark:text-slate-50">
              {value}
            </p>
            <div className="mt-1.5 flex items-center gap-1.5">
              <span
                className={cn(
                  'flex items-center gap-0.5 rounded-md px-1.5 py-0.5 text-xs font-semibold',
                  changePositive
                    ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400'
                    : 'bg-red-50 text-red-600 dark:bg-red-500/10 dark:text-red-400'
                )}
              >
                {changePositive ? <ArrowUpRight size={11} /> : <ArrowDownRight size={11} />}
                {change}
              </span>
              {subtext && (
                <span className="text-xs text-slate-400 dark:text-slate-500">{subtext}</span>
              )}
            </div>
          </div>

          <div
            className={cn(
              'flex h-10 w-10 shrink-0 items-center justify-center rounded-xl',
              iconColor
            )}
          >
            <Icon size={18} />
          </div>
        </div>

        {/* Sparkline */}
        <div className="mt-3 -mx-1">
          <MiniSparkline data={sparklineData} positive={changePositive} />
        </div>
      </div>
    </div>
  );
}

export function MetricCards({ loading = false }: MetricCardsProps) {
  if (loading) {
    return (
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <MetricCardSkeleton key={i} />
        ))}
      </div>
    );
  }

  const {
    totalBalance,
    totalBalancePrevious,
    pnl24h,
    pnl24hPercentage,
    activeAssets,
    totalFeesPaid,
    netWorthHistory,
    pnlSparkline,
    feesSparkline,
    assetsSparkline,
  } = MOCK_METRICS;

  const balanceChange =
    ((totalBalance - totalBalancePrevious) / totalBalancePrevious) * 100;

  const sparkData = netWorthHistory.map((d) => ({ value: d.value }));

  const cards: MetricCardProps[] = [
    {
      label: 'Total Portfolio Value',
      value: formatCurrency(totalBalance, { compact: false, decimals: 2 }),
      change: formatPercentage(balanceChange),
      changePositive: balanceChange >= 0,
      subtext: 'vs last week',
      icon: Wallet,
      iconColor: 'bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400',
      sparklineData: sparkData,
    },
    {
      label: '24h Profit / Loss',
      value: `${pnl24h >= 0 ? '+' : ''}${formatCurrency(pnl24h, { decimals: 2 })}`,
      change: formatPercentage(pnl24hPercentage),
      changePositive: pnl24h >= 0,
      subtext: 'today',
      icon: pnl24h >= 0 ? TrendingUp : TrendingDown,
      iconColor:
        pnl24h >= 0
          ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400'
          : 'bg-red-50 text-red-600 dark:bg-red-500/10 dark:text-red-400',
      sparklineData: pnlSparkline,
    },
    {
      label: 'Active Assets',
      value: String(activeAssets),
      change: '+2 this month',
      changePositive: true,
      subtext: 'holdings',
      icon: Layers,
      iconColor: 'bg-violet-50 text-violet-600 dark:bg-violet-500/10 dark:text-violet-400',
      sparklineData: assetsSparkline,
    },
    {
      label: 'Total Gas Fees Paid',
      value: formatCurrency(totalFeesPaid, { decimals: 2 }),
      change: '-12.4%',
      changePositive: true,
      subtext: 'vs last month',
      icon: Zap,
      iconColor: 'bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-400',
      sparklineData: feesSparkline,
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map((card) => (
        <MetricCard key={card.label} {...card} />
      ))}
    </div>
  );
}
