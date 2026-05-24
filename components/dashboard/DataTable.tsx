'use client';

import { useState, useMemo, useCallback } from 'react';
import {
  ChevronUp,
  ChevronDown,
  ChevronsUpDown,
  Search,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
} from 'lucide-react';
import { MOCK_TRANSACTIONS } from '@/lib/mockData';
import { formatCurrency, formatDateTime, truncateHash } from '@/lib/formatters';
import { StatusBadge, TypeBadge } from '@/components/ui/Badge';
import { cn } from '@/lib/utils';
import type {
  Transaction,
  TransactionSortField,
  SortConfig,
  SortDirection,
} from '@/types/transaction';

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

const PAGE_SIZE = 10;

// ---------------------------------------------------------------------------
// Sort helpers
// ---------------------------------------------------------------------------

function sortTransactions(
  rows: Transaction[],
  config: SortConfig
): Transaction[] {
  return [...rows].sort((a, b) => {
    const dir: number = config.direction === 'asc' ? 1 : -1;
    const field = config.field;

    if (field === 'asset') {
      return dir * a.asset.localeCompare(b.asset);
    }
    if (field === 'date') {
      return dir * (new Date(a.date).getTime() - new Date(b.date).getTime());
    }
    if (field === 'type') {
      return dir * a.type.localeCompare(b.type);
    }
    if (field === 'status') {
      return dir * a.status.localeCompare(b.status);
    }

    const aVal = a[field] as number;
    const bVal = b[field] as number;
    return dir * (aVal - bVal);
  });
}

// ---------------------------------------------------------------------------
// Column header with sort
// ---------------------------------------------------------------------------

interface ColHeaderProps {
  label: string;
  field: TransactionSortField;
  sort: SortConfig;
  onSort: (field: TransactionSortField) => void;
  align?: 'left' | 'right';
}

function ColHeader({ label, field, sort, onSort, align = 'left' }: ColHeaderProps) {
  const isActive = sort.field === field;
  const Icon =
    isActive
      ? sort.direction === 'asc'
        ? ChevronUp
        : ChevronDown
      : ChevronsUpDown;

  return (
    <th
      scope="col"
      className={cn(
        'whitespace-nowrap px-4 py-3 text-xs font-semibold uppercase tracking-wider',
        'text-slate-400 dark:text-slate-500',
        align === 'right' && 'text-right',
        'select-none'
      )}
    >
      <button
        onClick={() => onSort(field)}
        className={cn(
          'group inline-flex items-center gap-1 rounded-md px-1 py-0.5 transition-colors duration-100',
          'hover:text-slate-600 dark:hover:text-slate-200',
          isActive && 'text-blue-600 dark:text-blue-400'
        )}
      >
        {label}
        <Icon size={12} className={cn(isActive ? 'opacity-100' : 'opacity-40 group-hover:opacity-70')} />
      </button>
    </th>
  );
}

// ---------------------------------------------------------------------------
// Table row
// ---------------------------------------------------------------------------

function TxRow({ tx, idx }: { tx: Transaction; idx: number }) {
  return (
    <tr
      className={cn(
        'group border-b border-slate-100 transition-colors duration-75 dark:border-slate-800/60',
        'hover:bg-slate-50 dark:hover:bg-slate-800/40',
        idx % 2 === 0 ? '' : 'bg-slate-50/40 dark:bg-slate-900/40'
      )}
    >
      {/* Asset */}
      <td className="whitespace-nowrap px-4 py-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-slate-100 to-slate-200 text-xs font-bold text-slate-600 dark:from-slate-700 dark:to-slate-800 dark:text-slate-300">
            {tx.symbol.slice(0, 3)}
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">{tx.asset}</p>
            <p className="text-[11px] font-medium uppercase text-slate-400">{tx.symbol}</p>
          </div>
        </div>
      </td>

      {/* Type */}
      <td className="whitespace-nowrap px-4 py-3">
        <TypeBadge type={tx.type} />
      </td>

      {/* Amount */}
      <td className="whitespace-nowrap px-4 py-3 text-right">
        <span className="text-sm tabular-nums text-slate-700 dark:text-slate-200">
          {tx.amount.toFixed(4)}
        </span>
        <span className="ml-1 text-[11px] text-slate-400 dark:text-slate-500">{tx.symbol}</span>
      </td>

      {/* Price */}
      <td className="whitespace-nowrap px-4 py-3 text-right">
        <span className="text-sm tabular-nums text-slate-700 dark:text-slate-200">
          {formatCurrency(tx.price)}
        </span>
      </td>

      {/* Total */}
      <td className="whitespace-nowrap px-4 py-3 text-right">
        <span className="text-sm font-semibold tabular-nums text-slate-800 dark:text-slate-100">
          {formatCurrency(tx.total)}
        </span>
      </td>

      {/* Fee */}
      <td className="whitespace-nowrap px-4 py-3 text-right">
        <span className="text-xs tabular-nums text-slate-500 dark:text-slate-400">
          {formatCurrency(tx.fee)}
        </span>
      </td>

      {/* Date */}
      <td className="whitespace-nowrap px-4 py-3 text-right">
        <span className="text-xs text-slate-500 dark:text-slate-400">
          {formatDateTime(tx.date)}
        </span>
      </td>

      {/* Status */}
      <td className="whitespace-nowrap px-4 py-3">
        <StatusBadge status={tx.status} />
      </td>

      {/* Tx hash */}
      <td className="whitespace-nowrap px-4 py-3">
        <button
          className={cn(
            'flex items-center gap-1 rounded-md px-1.5 py-1 text-[11px] font-medium',
            'font-mono text-slate-400 hover:text-blue-500',
            'transition-colors duration-100'
          )}
          title={tx.txHash}
          onClick={() => navigator.clipboard.writeText(tx.txHash).catch(() => null)}
        >
          {truncateHash(tx.txHash, 5)}
          <ExternalLink size={10} />
        </button>
      </td>
    </tr>
  );
}

// ---------------------------------------------------------------------------
// Main DataTable component
// ---------------------------------------------------------------------------

export function DataTable() {
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState<SortConfig>({
    field: 'date',
    direction: 'desc',
  });
  const [page, setPage] = useState(1);

  const handleSort = useCallback((field: TransactionSortField) => {
    setSort((prev) => ({
      field,
      direction: prev.field === field && prev.direction === 'asc' ? 'desc' : 'asc',
    }));
    setPage(1);
  }, []);

  const handleSearch = useCallback((value: string) => {
    setSearch(value);
    setPage(1);
  }, []);

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    if (!q) return MOCK_TRANSACTIONS;
    return MOCK_TRANSACTIONS.filter(
      (tx) =>
        tx.asset.toLowerCase().includes(q) ||
        tx.symbol.toLowerCase().includes(q) ||
        tx.type.toLowerCase().includes(q)
    );
  }, [search]);

  const sorted = useMemo(() => sortTransactions(filtered, sort), [filtered, sort]);

  const totalPages = Math.max(1, Math.ceil(sorted.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageData = sorted.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const startRow = (safePage - 1) * PAGE_SIZE + 1;
  const endRow = Math.min(safePage * PAGE_SIZE, sorted.length);

  const colProps = { sort, onSort: handleSort };

  return (
    <div
      className={cn(
        'rounded-2xl border bg-white shadow-sm',
        'border-slate-200 dark:border-slate-800 dark:bg-slate-900',
        'animate-fade-in'
      )}
    >
      {/* Table header bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
        <div>
          <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-100">
            Recent Transactions
          </h3>
          <p className="text-xs text-slate-400">
            {filtered.length} transaction{filtered.length !== 1 ? 's' : ''}
          </p>
        </div>

        {/* Search */}
        <div className="relative min-w-[200px]">
          <Search
            size={14}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            type="text"
            value={search}
            onChange={(e) => handleSearch(e.target.value)}
            placeholder="Search by asset, type…"
            className={cn(
              'w-full rounded-xl border py-2 pl-9 pr-4 text-sm',
              'border-slate-200 bg-slate-50 text-slate-700 placeholder-slate-400',
              'dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-200 dark:placeholder-slate-500',
              'outline-none transition-all duration-150',
              'focus:border-blue-400 focus:ring-2 focus:ring-blue-500/20 dark:focus:border-blue-500'
            )}
          />
        </div>
      </div>

      {/* Table */}
      <div className="w-full overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-y border-slate-100 bg-slate-50/60 dark:border-slate-800 dark:bg-slate-800/30">
              <ColHeader label="Asset" field="asset" {...colProps} />
              <ColHeader label="Type" field="type" {...colProps} />
              <ColHeader label="Amount" field="amount" {...colProps} align="right" />
              <ColHeader label="Price" field="price" {...colProps} align="right" />
              <ColHeader label="Total" field="total" {...colProps} align="right" />
              <ColHeader label="Fee" field="fee" {...colProps} align="right" />
              <ColHeader label="Date" field="date" {...colProps} align="right" />
              <ColHeader label="Status" field="status" {...colProps} />
              <th
                scope="col"
                className="whitespace-nowrap px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500"
              >
                Tx Hash
              </th>
            </tr>
          </thead>
          <tbody>
            {pageData.length === 0 ? (
              <tr>
                <td
                  colSpan={9}
                  className="px-4 py-12 text-center text-sm text-slate-400 dark:text-slate-500"
                >
                  No transactions match your search.
                </td>
              </tr>
            ) : (
              pageData.map((tx, i) => <TxRow key={tx.id} tx={tx} idx={i} />)
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-5 py-3.5 dark:border-slate-800">
        <p className="text-xs text-slate-400 dark:text-slate-500">
          {sorted.length > 0
            ? `Showing ${startRow}–${endRow} of ${sorted.length}`
            : 'No results'}
        </p>

        <div className="flex items-center gap-1">
          {/* First page */}
          <PageButton
            onClick={() => setPage(1)}
            disabled={safePage === 1}
            aria-label="First page"
          >
            <span className="text-xs">«</span>
          </PageButton>

          {/* Prev */}
          <PageButton
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={safePage === 1}
            aria-label="Previous page"
          >
            <ChevronLeft size={13} />
          </PageButton>

          {/* Page numbers */}
          {getPageNumbers(safePage, totalPages).map((n, i) =>
            n === '…' ? (
              <span
                key={`ellipsis-${i}`}
                className="px-1 text-xs text-slate-400"
              >
                …
              </span>
            ) : (
              <PageButton
                key={n}
                onClick={() => setPage(n as number)}
                active={safePage === n}
              >
                <span className="text-xs">{n}</span>
              </PageButton>
            )
          )}

          {/* Next */}
          <PageButton
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={safePage === totalPages}
            aria-label="Next page"
          >
            <ChevronRight size={13} />
          </PageButton>

          {/* Last page */}
          <PageButton
            onClick={() => setPage(totalPages)}
            disabled={safePage === totalPages}
            aria-label="Last page"
          >
            <span className="text-xs">»</span>
          </PageButton>
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

interface PageButtonProps {
  onClick: () => void;
  disabled?: boolean;
  active?: boolean;
  'aria-label'?: string;
  children: React.ReactNode;
}

function PageButton({ onClick, disabled, active, children, ...rest }: PageButtonProps) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      {...rest}
      className={cn(
        'flex h-7 min-w-[28px] items-center justify-center rounded-lg px-1.5',
        'text-sm font-medium transition-colors duration-100',
        active
          ? 'bg-blue-500 text-white'
          : 'text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800',
        disabled && 'cursor-not-allowed opacity-40'
      )}
    >
      {children}
    </button>
  );
}

function getPageNumbers(current: number, total: number): (number | '…')[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);

  const pages: (number | '…')[] = [1];
  if (current > 3) pages.push('…');
  for (let p = Math.max(2, current - 1); p <= Math.min(total - 1, current + 1); p++) {
    pages.push(p);
  }
  if (current < total - 2) pages.push('…');
  pages.push(total);
  return pages;
}
