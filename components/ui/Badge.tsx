import { cn } from '@/lib/utils';
import type { TransactionStatus, TransactionType } from '@/types/transaction';

type BadgeVariant = 'success' | 'danger' | 'warning' | 'neutral' | 'info';

interface BadgeProps {
  variant?: BadgeVariant;
  className?: string;
  children: React.ReactNode;
}

const VARIANT_CLASSES: Record<BadgeVariant, string> = {
  success:
    'bg-emerald-50 text-emerald-700 ring-emerald-600/20 dark:bg-emerald-500/10 dark:text-emerald-400 dark:ring-emerald-500/20',
  danger:
    'bg-red-50 text-red-700 ring-red-600/20 dark:bg-red-500/10 dark:text-red-400 dark:ring-red-500/20',
  warning:
    'bg-amber-50 text-amber-700 ring-amber-600/20 dark:bg-amber-500/10 dark:text-amber-400 dark:ring-amber-500/20',
  neutral:
    'bg-slate-100 text-slate-600 ring-slate-500/20 dark:bg-slate-700 dark:text-slate-300 dark:ring-slate-600/20',
  info: 'bg-blue-50 text-blue-700 ring-blue-600/20 dark:bg-blue-500/10 dark:text-blue-400 dark:ring-blue-500/20',
};

export function Badge({ variant = 'neutral', className, children }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset',
        VARIANT_CLASSES[variant],
        className
      )}
    >
      {children}
    </span>
  );
}

export function StatusBadge({ status }: { status: TransactionStatus }) {
  const map: Record<TransactionStatus, { variant: BadgeVariant; label: string }> = {
    completed: { variant: 'success', label: 'Completed' },
    pending: { variant: 'warning', label: 'Pending' },
    failed: { variant: 'danger', label: 'Failed' },
  };
  const { variant, label } = map[status];
  return <Badge variant={variant}>{label}</Badge>;
}

export function TypeBadge({ type }: { type: TransactionType }) {
  const map: Record<TransactionType, { variant: BadgeVariant; label: string }> = {
    buy: { variant: 'success', label: 'Buy' },
    sell: { variant: 'danger', label: 'Sell' },
    transfer: { variant: 'info', label: 'Transfer' },
    stake: { variant: 'info', label: 'Stake' },
    unstake: { variant: 'warning', label: 'Unstake' },
  };
  const { variant, label } = map[type];
  return <Badge variant={variant}>{label}</Badge>;
}
