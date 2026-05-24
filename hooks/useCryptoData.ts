'use client';

import { useState, useEffect, useCallback } from 'react';
import type { CoinMarket, CryptoApiState } from '@/types/crypto';
import { fetchCoinMarkets } from '@/lib/api';
import { MOCK_COINS } from '@/lib/mockData';

const REFRESH_INTERVAL_MS = 60_000;

export function useCryptoData() {
  const [state, setState] = useState<CryptoApiState>({ status: 'loading' });
  const [usingMock, setUsingMock] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  const load = useCallback(async (silent = false) => {
    if (!silent) {
      setState({ status: 'loading' });
    }

    try {
      const data = await fetchCoinMarkets();
      setState({ status: 'success', data });
      setUsingMock(false);
      setLastUpdated(new Date());
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      const isRateLimit = message === 'RATE_LIMIT';

      if (isRateLimit || message.startsWith('API_ERROR')) {
        // Graceful fallback to mock data
        setState({ status: 'success', data: MOCK_COINS });
        setUsingMock(true);
        setLastUpdated(new Date());
      } else {
        setState({ status: 'error', message: 'Failed to load market data. Please try again.' });
      }
    }
  }, []);

  useEffect(() => {
    load();
    const interval = setInterval(() => load(true), REFRESH_INTERVAL_MS);
    return () => clearInterval(interval);
  }, [load]);

  const coins: CoinMarket[] =
    state.status === 'success' ? state.data : [];

  return { state, coins, usingMock, lastUpdated, refresh: () => load() };
}
