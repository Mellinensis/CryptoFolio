'use client';

import { Menu, Search, Bell, RefreshCw } from 'lucide-react';
import { ThemeToggle } from '@/components/ui/ThemeToggle';
import { cn } from '@/lib/utils';
import { useState } from 'react';

interface HeaderProps {
  onMenuClick: () => void;
  onRefresh?: () => void;
  isRefreshing?: boolean;
  lastUpdated?: Date | null;
}

export function Header({ onMenuClick, onRefresh, isRefreshing, lastUpdated }: HeaderProps) {
  const [searchFocused, setSearchFocused] = useState(false);

  return (
    <header
      className={cn(
        'sticky top-0 z-30 flex h-16 items-center gap-3 px-4 lg:px-6',
        'border-b border-slate-200 bg-white/80 backdrop-blur-md',
        'dark:border-slate-800 dark:bg-slate-950/80'
      )}
    >
      {/* Hamburger (mobile only) */}
      <button
        onClick={onMenuClick}
        className={cn(
          'flex h-9 w-9 shrink-0 items-center justify-center rounded-xl lg:hidden',
          'border border-slate-200 bg-slate-50 text-slate-600',
          'dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300',
          'hover:bg-slate-100 dark:hover:bg-slate-700',
          'transition-colors duration-150'
        )}
        aria-label="Open navigation menu"
      >
        <Menu size={17} />
      </button>

      {/* Page title */}
      <div className="hidden lg:block">
        <h1 className="text-base font-semibold text-slate-800 dark:text-slate-100">
          Overview
        </h1>
        {lastUpdated && (
          <p className="text-xs text-slate-400 dark:text-slate-500">
            Updated {lastUpdated.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </p>
        )}
      </div>

      {/* Search */}
      <div
        className={cn(
          'relative ml-2 flex-1 max-w-sm',
          'lg:ml-auto lg:ml-0'
        )}
      >
        <Search
          size={15}
          className={cn(
            'absolute left-3 top-1/2 -translate-y-1/2 transition-colors duration-150',
            searchFocused ? 'text-blue-500' : 'text-slate-400'
          )}
        />
        <input
          type="text"
          placeholder="Search assets, transactions…"
          onFocus={() => setSearchFocused(true)}
          onBlur={() => setSearchFocused(false)}
          className={cn(
            'w-full rounded-xl border py-2 pl-9 pr-4 text-sm',
            'border-slate-200 bg-slate-50 text-slate-700 placeholder-slate-400',
            'dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-200 dark:placeholder-slate-500',
            'outline-none transition-all duration-150',
            searchFocused
              ? 'border-blue-400 ring-2 ring-blue-500/20 dark:border-blue-500'
              : 'hover:border-slate-300 dark:hover:border-slate-600'
          )}
        />
      </div>

      {/* Right actions */}
      <div className="ml-auto flex items-center gap-2">
        {/* Refresh */}
        {onRefresh && (
          <button
            onClick={onRefresh}
            disabled={isRefreshing}
            aria-label="Refresh data"
            className={cn(
              'flex h-9 w-9 items-center justify-center rounded-xl',
              'border border-slate-200 bg-slate-50 text-slate-600',
              'dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300',
              'hover:bg-slate-100 dark:hover:bg-slate-700',
              'transition-colors duration-150 disabled:opacity-50'
            )}
          >
            <RefreshCw size={15} className={cn(isRefreshing && 'animate-spin')} />
          </button>
        )}

        {/* Notifications */}
        <button
          aria-label="View notifications"
          className={cn(
            'relative flex h-9 w-9 items-center justify-center rounded-xl',
            'border border-slate-200 bg-slate-50 text-slate-600',
            'dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300',
            'hover:bg-slate-100 dark:hover:bg-slate-700',
            'transition-colors duration-150'
          )}
        >
          <Bell size={15} />
          <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-red-500 ring-2 ring-white dark:ring-slate-900" />
        </button>

        {/* Theme toggle */}
        <ThemeToggle />

        {/* User avatar */}
        <button
          aria-label="User menu"
          className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-violet-400 to-purple-600 text-xs font-bold text-white shadow-md shadow-purple-500/20"
        >
          JD
        </button>
      </div>
    </header>
  );
}
