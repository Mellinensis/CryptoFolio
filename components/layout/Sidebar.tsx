'use client';

import { useState } from 'react';
import {
  LayoutDashboard,
  Wallet,
  BarChart3,
  ArrowLeftRight,
  Settings,
  ChevronLeft,
  TrendingUp,
  Zap,
  Bell,
  HelpCircle,
  X,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { ThemeToggleCompact } from '@/components/ui/ThemeToggle';

interface NavItem {
  label: string;
  icon: React.ElementType;
  active?: boolean;
  badge?: string;
}

const NAV_ITEMS: NavItem[] = [
  { label: 'Dashboard', icon: LayoutDashboard, active: true },
  { label: 'Portfolio', icon: Wallet },
  { label: 'Markets', icon: BarChart3, badge: 'Live' },
  { label: 'Transactions', icon: ArrowLeftRight },
  { label: 'Analytics', icon: TrendingUp },
];

const SECONDARY_ITEMS: NavItem[] = [
  { label: 'Notifications', icon: Bell, badge: '3' },
  { label: 'Settings', icon: Settings },
  { label: 'Help', icon: HelpCircle },
];

interface SidebarProps {
  mobileOpen: boolean;
  onMobileClose: () => void;
}

export function Sidebar({ mobileOpen, onMobileClose }: SidebarProps) {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <>
      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm lg:hidden"
          onClick={onMobileClose}
        />
      )}

      {/* Sidebar panel */}
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-50 flex flex-col',
          'border-r border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950',
          'transition-all duration-300 ease-in-out',
          // Mobile: slide in/out
          'lg:relative lg:translate-x-0',
          mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0',
          // Desktop: collapsible
          collapsed ? 'w-[68px]' : 'w-64'
        )}
      >
        {/* Logo */}
        <div
          className={cn(
            'flex h-16 items-center border-b border-slate-200 dark:border-slate-800',
            collapsed ? 'justify-center px-0' : 'gap-3 px-5'
          )}
        >
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-blue-600 shadow-md shadow-blue-500/30">
            <Zap size={16} className="text-white" />
          </div>
          {!collapsed && (
            <div className="flex flex-col leading-none">
              <span className="text-sm font-bold tracking-tight text-slate-900 dark:text-white">
                CryptoFolio
              </span>
              <span className="text-[10px] font-medium text-slate-400 dark:text-slate-500">
                Dashboard Pro
              </span>
            </div>
          )}

          {/* Mobile close */}
          <button
            onClick={onMobileClose}
            className="ml-auto flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 lg:hidden"
          >
            <X size={16} />
          </button>
        </div>

        {/* Primary nav */}
        <nav className="flex-1 overflow-y-auto px-3 py-4">
          <div className="space-y-0.5">
            {!collapsed && (
              <p className="mb-2 px-2 text-[10px] font-semibold uppercase tracking-widest text-slate-400 dark:text-slate-600">
                Menu
              </p>
            )}
            {NAV_ITEMS.map((item) => (
              <NavLink key={item.label} item={item} collapsed={collapsed} />
            ))}
          </div>

          <div className="mt-6 space-y-0.5">
            {!collapsed && (
              <p className="mb-2 px-2 text-[10px] font-semibold uppercase tracking-widest text-slate-400 dark:text-slate-600">
                General
              </p>
            )}
            {SECONDARY_ITEMS.map((item) => (
              <NavLink key={item.label} item={item} collapsed={collapsed} />
            ))}
          </div>
        </nav>

        {/* User profile + theme */}
        <div className="border-t border-slate-200 p-3 dark:border-slate-800">
          {!collapsed && (
            <>
              <div className="mb-2 flex items-center gap-3 rounded-xl p-2 hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors cursor-pointer">
                <div className="relative h-8 w-8 shrink-0 rounded-full bg-gradient-to-br from-violet-400 to-purple-600 flex items-center justify-center text-white text-xs font-bold">
                  JD
                  <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border-2 border-white bg-emerald-400 dark:border-slate-950" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-slate-700 dark:text-slate-200">
                    John Doe
                  </p>
                  <p className="truncate text-xs text-slate-400">john@cryptofolio.io</p>
                </div>
              </div>
              <ThemeToggleCompact />
            </>
          )}
        </div>

        {/* Collapse toggle (desktop only) */}
        <button
          onClick={() => setCollapsed((c) => !c)}
          className={cn(
            'absolute -right-3 top-20 hidden lg:flex',
            'h-6 w-6 items-center justify-center rounded-full',
            'border border-slate-200 bg-white text-slate-500 shadow-sm',
            'dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400',
            'hover:bg-slate-50 dark:hover:bg-slate-800',
            'transition-colors duration-150'
          )}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          <ChevronLeft
            size={12}
            className={cn('transition-transform duration-300', collapsed && 'rotate-180')}
          />
        </button>
      </aside>
    </>
  );
}

function NavLink({ item, collapsed }: { item: NavItem; collapsed: boolean }) {
  const Icon = item.icon;
  return (
    <button
      className={cn(
        'flex w-full items-center gap-3 rounded-xl px-2 py-2.5 text-sm font-medium',
        'transition-colors duration-150',
        collapsed ? 'justify-center' : '',
        item.active
          ? 'bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400'
          : 'text-slate-600 hover:bg-slate-50 dark:text-slate-400 dark:hover:bg-slate-800/60'
      )}
      title={collapsed ? item.label : undefined}
    >
      <Icon size={17} className="shrink-0" />
      {!collapsed && (
        <>
          <span className="flex-1 text-left">{item.label}</span>
          {item.badge && (
            <span
              className={cn(
                'rounded-full px-1.5 py-0.5 text-[10px] font-semibold',
                item.active
                  ? 'bg-blue-100 text-blue-600 dark:bg-blue-500/20 dark:text-blue-400'
                  : 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400'
              )}
            >
              {item.badge}
            </span>
          )}
        </>
      )}
    </button>
  );
}
