import { useEffect, useRef } from 'react';
import { useQuery } from '@tanstack/react-query';
import type { MarketIdentifier, Outcome } from '@/entities/market';
import { fetchBestBidAskHistory } from '../api/fetchHistory';
import { subscribeBestBidAsk } from '../api/stream';
import { streamKey } from '../api/endpoints';
import { useBestBidAskSeries, useBestBidAskStore } from './store';
import type { BestBidAskPoint } from './types';

// Coalesce bursts of live points into one store update (and thus one chart
// redraw) per interval. A fast stream can emit many frames per second; redrawing
// the full SVG on each one is what freezes the page as the series grows.
const FLUSH_INTERVAL_MS = 250;

/** Where a surfaced error originated: initial history load vs. the live socket. */
export type BestBidAskErrorSource = 'history' | 'live';

export interface UseBestBidAskStreamOptions {
  onError?: (error: Error, source: BestBidAskErrorSource) => void;
}

export interface UseBestBidAskStreamResult {
  series: ReturnType<typeof useBestBidAskSeries>;
  loading: boolean;
  /** Stable stream key for the (market, outcome) pair. */
  key: string;
}

/**
 * Owns the full data lifecycle for one (market, outcome) best-bid-ask stream:
 * loads initial history, opens the live websocket, folds both into the store,
 * and clears the series on unmount or target change. Errors are not displayed
 * here — they are forwarded via onError so the consuming layer can route them
 * to the error feature (the entity must not depend on features).
 */
export function useBestBidAskStream(
  market: MarketIdentifier,
  outcome: Outcome,
  { onError }: UseBestBidAskStreamOptions = {},
): UseBestBidAskStreamResult {
  const key = streamKey(market, outcome);
  const series = useBestBidAskSeries(key);
  const ingest = useBestBidAskStore((state) => state.ingest);
  const clear = useBestBidAskStore((state) => state.clear);

  // Keep the latest onError without making effects depend on its identity, so a
  // caller passing an inline callback doesn't retrigger the subscription.
  const onErrorRef = useRef(onError);
  onErrorRef.current = onError;

  const history = useQuery({
    queryKey: ['best-bid-ask', key],
    queryFn: () => fetchBestBidAskHistory(market, outcome),
    refetchOnWindowFocus: false,
    retry: 1,
  });

  // Fold loaded history into the store.
  useEffect(() => {
    if (history.data) ingest(key, history.data);
  }, [history.data, key, ingest]);

  // Surface history errors.
  useEffect(() => {
    if (history.error) onErrorRef.current?.(history.error, 'history');
  }, [history.error]);

  // Live websocket subscription; reconnects are handled in the shared ws layer.
  // Incoming points are buffered and flushed on a timer so a high-frequency
  // stream produces at most one re-render per FLUSH_INTERVAL_MS.
  useEffect(() => {
    let buffer: BestBidAskPoint[] = [];
    let flushTimer: ReturnType<typeof setTimeout> | null = null;

    const flush = () => {
      flushTimer = null;
      if (buffer.length === 0) return;
      const batch = buffer;
      buffer = [];
      ingest(key, batch);
    };

    const unsubscribe = subscribeBestBidAsk(market, outcome, {
      onPoint: (point) => {
        buffer.push(point);
        if (flushTimer === null) flushTimer = setTimeout(flush, FLUSH_INTERVAL_MS);
      },
      onError: (error) => onErrorRef.current?.(error, 'live'),
    });

    return () => {
      if (flushTimer !== null) clearTimeout(flushTimer);
      unsubscribe();
    };
  }, [market, outcome, key, ingest]);

  // Drop the series when this stream unmounts or its target changes.
  useEffect(() => () => clear(key), [key, clear]);

  return { series, loading: history.isLoading, key };
}
