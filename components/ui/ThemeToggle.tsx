'use client';

import { useTheme } from 'next-themes';
import { Sun, Moon } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useEffect, useState } from 'react';

interface ThemeToggleProps {
  className?: string;
}

export function ThemeToggle({ className }: ThemeToggleProps) {
  const { theme, setTheme, resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  if (!mounted) {
    return (
      <div
        className={cn(
          'h-9 w-9 rounded-xl bg-slate-100 dark:bg-slate-800',
          className
        )}
      />
    );
  }

  const isDark = resolvedTheme === 'dark';

  return (
    <button
      onClick={() => setTheme(isDark ? 'light' : 'dark')}
      aria-label={`Switch to ${isDark ? 'light' : 'dark'} mode`}
      className={cn(
        'relative flex h-9 w-9 items-center justify-center rounded-xl',
        'border border-slate-200 bg-slate-50 text-slate-600',
        'dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300',
        'transition-all duration-200',
        'hover:border-slate-300 hover:bg-slate-100',
        'dark:hover:border-slate-600 dark:hover:bg-slate-700',
        'focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500',
        className
      )}
    >
      <span className="relative block h-4 w-4">
        <Sun
          size={16}
          className={cn(
            'absolute inset-0 transition-all duration-300',
            isDark ? 'rotate-90 scale-0 opacity-0' : 'rotate-0 scale-100 opacity-100'
          )}
        />
        <Moon
          size={16}
          className={cn(
            'absolute inset-0 transition-all duration-300',
            isDark ? 'rotate-0 scale-100 opacity-100' : '-rotate-90 scale-0 opacity-0'
          )}
        />
      </span>
    </button>
  );
}

// Compact inline toggle used in the sidebar
export function ThemeToggleCompact() {
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted) return null;

  const isDark = resolvedTheme === 'dark';

  return (
    <div
      onClick={() => setTheme(isDark ? 'light' : 'dark')}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => e.key === 'Enter' && setTheme(isDark ? 'light' : 'dark')}
      aria-label="Toggle theme"
      className={cn(
        'flex cursor-pointer items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium',
        'text-slate-600 dark:text-slate-400',
        'hover:bg-slate-100 dark:hover:bg-slate-800',
        'transition-colors duration-150'
      )}
    >
      {isDark ? <Sun size={16} /> : <Moon size={16} />}
      <span>{isDark ? 'Light mode' : 'Dark mode'}</span>
    </div>
  );
}
