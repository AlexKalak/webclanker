import { create } from 'zustand';
import { useShallow } from 'zustand/react/shallow';
import { mergePoints } from '../lib/dedupe';
import type { BestBidAskPoint } from './types';

// Zustand store holding deduped best bid/ask series, keyed by stream key. The
// data layer owns this state; widgets read it only through the exported
// selector hook and never mutate it directly.
interface BestBidAskState {
  series: Record<string, BestBidAskPoint[]>;
  ingest: (key: string, points: BestBidAskPoint[]) => void;
  clear: (key: string) => void;
}

const EMPTY: BestBidAskPoint[] = [];

export const useBestBidAskStore = create<BestBidAskState>((set) => ({
  series: {},
  ingest: (key, points) =>
    set((state) => ({
      series: { ...state.series, [key]: mergePoints(state.series[key] ?? EMPTY, points) },
    })),
  clear: (key) =>
    set((state) => {
      if (!(key in state.series)) return state;
      const next = { ...state.series };
      delete next[key];
      return { series: next };
    }),
}));

/** Selector hook: the time-sorted series for a given stream key. */
export function useBestBidAskSeries(key: string): BestBidAskPoint[] {
  return useBestBidAskStore(useShallow((state) => state.series[key] ?? EMPTY));
}
