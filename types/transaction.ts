export type TransactionType = 'buy' | 'sell' | 'transfer' | 'stake' | 'unstake';
export type TransactionStatus = 'completed' | 'pending' | 'failed';
export type SortDirection = 'asc' | 'desc';

export interface Transaction {
  id: string;
  asset: string;
  symbol: string;
  type: TransactionType;
  amount: number;
  price: number;
  total: number;
  date: string;
  status: TransactionStatus;
  fee: number;
  txHash: string;
}

export type TransactionSortField =
  | 'asset'
  | 'type'
  | 'amount'
  | 'price'
  | 'total'
  | 'date'
  | 'status'
  | 'fee';

export interface SortConfig {
  field: TransactionSortField;
  direction: SortDirection;
}

export interface PaginationConfig {
  page: number;
  pageSize: number;
  total: number;
}

export interface TableState {
  search: string;
  sort: SortConfig;
  pagination: PaginationConfig;
}

export interface Holding {
  id: string;
  asset: string;
  symbol: string;
  quantity: number;
  avgBuyPrice: number;
  currentPrice: number;
  currentValue: number;
  pnl: number;
  pnlPercentage: number;
  allocation: number;
}
