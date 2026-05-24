import { AlertCircle, RefreshCw, WifiOff } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ErrorStateProps {
  message?: string;
  onRetry?: () => void;
  compact?: boolean;
  className?: string;
}

export function ErrorState({
  message = 'Failed to load data. Please try again.',
  onRetry,
  compact = false,
  className,
}: ErrorStateProps) {
  if (compact) {
    return (
      <div
        className={cn(
          'flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-600',
          'dark:border-red-900/40 dark:bg-red-900/20 dark:text-red-400',
          className
        )}
      >
        <AlertCircle size={14} className="shrink-0" />
        <span className="flex-1 text-xs">{message}</span>
        {onRetry && (
          <button
            onClick={onRetry}
            className="ml-auto shrink-0 rounded-md p-1 hover:bg-red-100 dark:hover:bg-red-900/40"
          >
            <RefreshCw size={12} />
          </button>
        )}
      </div>
    );
  }

  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center gap-4 rounded-2xl border border-dashed',
        'border-slate-300 bg-slate-50 py-16 dark:border-slate-700 dark:bg-slate-900/50',
        className
      )}
    >
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-100 dark:bg-red-900/20">
        <WifiOff size={22} className="text-red-500 dark:text-red-400" />
      </div>
      <div className="text-center">
        <p className="text-sm font-medium text-slate-700 dark:text-slate-300">Something went wrong</p>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-500">{message}</p>
      </div>
      {onRetry && (
        <button
          onClick={onRetry}
          className={cn(
            'flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium',
            'bg-blue-500 text-white hover:bg-blue-600',
            'transition-colors duration-150'
          )}
        >
          <RefreshCw size={14} />
          Try again
        </button>
      )}
    </div>
  );
}

export function RateLimitBanner() {
  return (
    <div
      className={cn(
        'flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5',
        'dark:border-amber-800/40 dark:bg-amber-900/20',
        'text-xs text-amber-700 dark:text-amber-400'
      )}
    >
      <AlertCircle size={13} className="shrink-0" />
      <span>
        <strong>Demo mode:</strong> Showing simulated data (CoinGecko rate limit reached).
        Live data will resume automatically.
      </span>
    </div>
  );
}
