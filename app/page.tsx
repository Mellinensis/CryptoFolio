'use client';

import { useCryptoData } from '@/hooks/useCryptoData';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { MetricCards } from '@/components/dashboard/MetricCards';
import { OverviewChart } from '@/components/dashboard/OverviewChart';
import { VolumeChart, PortfolioAllocationChart } from '@/components/dashboard/VolumeChart';
import { CryptoWatchlist } from '@/components/dashboard/CryptoWatchlist';
import { DataTable } from '@/components/dashboard/DataTable';
import { RateLimitBanner } from '@/components/ui/ErrorState';

export default function DashboardPage() {
  const { state, usingMock, lastUpdated, refresh } = useCryptoData();

  const isLoading = state.status === 'loading';
  const isRefreshing = isLoading;

  return (
    <DashboardLayout
      onRefresh={refresh}
      isRefreshing={isRefreshing}
      lastUpdated={lastUpdated}
    >
      <div className="space-y-5">
        {/* Rate limit banner */}
        {usingMock && <RateLimitBanner />}

        {/* KPI cards */}
        <MetricCards loading={isLoading} />

        {/* Main chart + watchlist */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <OverviewChart />
          </div>
          <div className="lg:col-span-4">
            <CryptoWatchlist />
          </div>
        </div>

        {/* Volume + Allocation */}
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <VolumeChart />
          <PortfolioAllocationChart />
        </div>

        {/* Transactions table */}
        <DataTable />
      </div>
    </DashboardLayout>
  );
}
