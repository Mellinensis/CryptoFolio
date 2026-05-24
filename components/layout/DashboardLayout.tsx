'use client';

import { useState } from 'react';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import { cn } from '@/lib/utils';

interface DashboardLayoutProps {
  children: React.ReactNode;
  onRefresh?: () => void;
  isRefreshing?: boolean;
  lastUpdated?: Date | null;
}

export function DashboardLayout({
  children,
  onRefresh,
  isRefreshing,
  lastUpdated,
}: DashboardLayoutProps) {
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50 dark:bg-slate-950">
      <Sidebar
        mobileOpen={mobileNavOpen}
        onMobileClose={() => setMobileNavOpen(false)}
      />

      {/* Main content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <Header
          onMenuClick={() => setMobileNavOpen(true)}
          onRefresh={onRefresh}
          isRefreshing={isRefreshing}
          lastUpdated={lastUpdated}
        />

        <main
          className={cn(
            'flex-1 overflow-y-auto',
            'scrollbar-thin scrollbar-thumb-slate-300 dark:scrollbar-thumb-slate-700'
          )}
        >
          <div className="mx-auto max-w-[1600px] px-4 py-6 lg:px-6">{children}</div>
        </main>
      </div>
    </div>
  );
}
