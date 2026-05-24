'use client';

import { useState, useEffect, useCallback } from 'react';
import type { ChartDataPoint, ChartApiState, TimeRange } from '@/types/crypto';
import { fetchMarketChart } from '@/lib/api';
import { getMockChartData } from '@/lib/mockData';
import { format } from 'date-fns';

function transformChartResponse(
  response: { prices: [number, number][]; total_volumes: [number, number][] },
  range: TimeRange
): ChartDataPoint[] {
  return response.prices.map(([timestamp, price], i) => {
    const date = new Date(timestamp);
    const dateStr =
      range === '7D'
        ? format(date, 'MMM d, h:mma')
        : range === '30D'
        ? format(date, 'MMM d')
        : range === '90D'
        ? format(date, 'MMM d')
        : format(date, 'MMM d, yy');

    return {
      date: dateStr,
      timestamp,
      price,
      volume: response.total_volumes[i]?.[1] ?? 0,
      marketCap: 0,
    };
  });
}

export function useMarketChart(coinId: string, range: TimeRange) {
  const [state, setState] = useState<ChartApiState>({ status: 'loading' });
  const [usingMock, setUsingMock] = useState(false);

  const load = useCallback(
    async (id: string, r: TimeRange) => {
      setState({ status: 'loading' });
      try {
        const raw = await fetchMarketChart(id, r);
        const data = transformChartResponse(raw, r);
        setState({ status: 'success', data });
        setUsingMock(false);
      } catch {
        const data = getMockChartData(id, r);
        setState({ status: 'success', data });
        setUsingMock(true);
      }
    },
    []
  );

  useEffect(() => {
    load(coinId, range);
  }, [coinId, range, load]);

  const data: ChartDataPoint[] = state.status === 'success' ? state.data : [];

  return { state, data, usingMock };
}
