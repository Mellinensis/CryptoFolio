'use client';

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts';
import {
  PieChart,
  Pie,
  Legend,
} from 'recharts';
import { useTheme } from 'next-themes';
import { formatCurrency } from '@/lib/formatters';
import { cn } from '@/lib/utils';
import { MOCK_PORTFOLIO_ALLOCATION } from '@/lib/mockData';
import { useMarketChart } from '@/hooks/useMarketChart';

interface VolumeTooltipProps {
  active?: boolean;
  payload?: Array<{ value: number }>;
  label?: string;
  isDark: boolean;
}

function VolumeTooltip({ active, payload, label, isDark }: VolumeTooltipProps) {
  if (!active || !payload?.length) return null;
  return (
    <div
      className={cn(
        'rounded-xl border px-3 py-2 shadow-lg shadow-black/10 text-xs',
        isDark
          ? 'border-slate-700 bg-slate-800 text-slate-100'
          : 'border-slate-200 bg-white text-slate-800'
      )}
    >
      <p className="font-medium text-slate-400 dark:text-slate-500">{label}</p>
      <p className="mt-0.5 font-bold">
        {formatCurrency(payload[0]?.value ?? 0, { compact: true })}
      </p>
    </div>
  );
}

export function VolumeChart() {
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === 'dark';
  const { data, state } = useMarketChart('bitcoin', '30D');

  const gridColor = isDark ? '#1e293b' : '#e2e8f0';
  const axisColor = isDark ? '#475569' : '#94a3b8';

  const volumeData = data.slice(-14).map((d, i) => ({
    date: d.date,
    volume: d.volume,
    isHigh: d.volume > (data.slice(-14).reduce((a, b) => a + b.volume, 0) / 14),
  }));

  return (
    <div
      className={cn(
        'rounded-2xl border bg-white p-5 shadow-sm',
        'border-slate-200 dark:border-slate-800 dark:bg-slate-900',
        'animate-fade-in'
      )}
    >
      <div className="mb-4">
        <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-100">
          Trading Volume
        </h3>
        <p className="mt-0.5 text-xs text-slate-400">BTC 14-day volume bars</p>
      </div>

      {state.status === 'loading' && (
        <div className="h-48 w-full animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800" />
      )}

      {state.status === 'success' && volumeData.length > 0 && (
        <ResponsiveContainer width="100%" height={192}>
          <BarChart data={volumeData} margin={{ top: 4, right: 4, left: 0, bottom: 0 }} barSize={14}>
            <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
            <XAxis
              dataKey="date"
              tick={{ fontSize: 10, fill: axisColor }}
              tickLine={false}
              axisLine={false}
              interval={1}
            />
            <YAxis
              tickFormatter={(v: number) => formatCurrency(v, { compact: true })}
              tick={{ fontSize: 10, fill: axisColor }}
              tickLine={false}
              axisLine={false}
              width={52}
            />
            <Tooltip
              content={(props) => {
                const p = props.payload?.[0];
                const vol = typeof p?.value === 'number' ? p.value : 0;
                const label = typeof props.label === 'string' ? props.label : '';
                if (!props.active || !props.payload?.length) return null;
                return <VolumeTooltip active={true} payload={[{ value: vol }]} label={label} isDark={isDark} />;
              }}
              cursor={{ fill: isDark ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.03)', radius: 4 }}
            />
            <Bar dataKey="volume" radius={[4, 4, 0, 0]} isAnimationActive animationDuration={600}>
              {volumeData.map((entry, index) => (
                <Cell
                  key={index}
                  fill={
                    entry.isHigh
                      ? isDark
                        ? '#3b82f6'
                        : '#2563eb'
                      : isDark
                      ? '#1e3a5f'
                      : '#bfdbfe'
                  }
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Portfolio Allocation Donut
// ---------------------------------------------------------------------------

interface AllocationTooltipProps {
  active?: boolean;
  payload?: Array<{
    name?: string;
    value?: number;
    payload?: { percentage?: number };
  }>;
  isDark: boolean;
}

function AllocationTooltip({ active, payload, isDark }: AllocationTooltipProps) {
  if (!active || !payload?.length) return null;
  const item = payload[0];
  return (
    <div
      className={cn(
        'rounded-xl border px-3 py-2 shadow-lg shadow-black/10 text-xs',
        isDark
          ? 'border-slate-700 bg-slate-800 text-slate-100'
          : 'border-slate-200 bg-white text-slate-800'
      )}
    >
      <p className="font-semibold">{item.name}</p>
      <p className="mt-0.5 text-slate-400">{formatCurrency(item.value ?? 0)}</p>
      <p className="text-slate-400">{item.payload?.percentage?.toFixed(1)}%</p>
    </div>
  );
}

export function PortfolioAllocationChart() {
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === 'dark';

  return (
    <div
      className={cn(
        'rounded-2xl border bg-white p-5 shadow-sm',
        'border-slate-200 dark:border-slate-800 dark:bg-slate-900',
        'animate-fade-in'
      )}
    >
      <div className="mb-4">
        <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-100">
          Allocation
        </h3>
        <p className="mt-0.5 text-xs text-slate-400">Portfolio distribution</p>
      </div>

      <ResponsiveContainer width="100%" height={192}>
        <PieChart>
          <Pie
            data={MOCK_PORTFOLIO_ALLOCATION}
            cx="50%"
            cy="50%"
            innerRadius={52}
            outerRadius={80}
            paddingAngle={3}
            dataKey="value"
            nameKey="name"
            isAnimationActive
            animationDuration={600}
          >
            {MOCK_PORTFOLIO_ALLOCATION.map((entry) => (
              <Cell key={entry.symbol} fill={entry.color} />
            ))}
          </Pie>
          <Tooltip
            content={(props) => {
              if (!props.active || !props.payload?.length) return null;
              const item = props.payload[0];
              const name = typeof item.name === 'string' ? item.name : '';
              const value = typeof item.value === 'number' ? item.value : 0;
              const pct = (item.payload as { percentage?: number } | undefined)?.percentage;
              return (
                <AllocationTooltip
                  active={true}
                  payload={[{ name, value, payload: { percentage: pct } }]}
                  isDark={isDark}
                />
              );
            }}
          />
          <Legend
            formatter={(value) => (
              <span className="text-[11px] text-slate-500 dark:text-slate-400">{value}</span>
            )}
            iconType="circle"
            iconSize={8}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
