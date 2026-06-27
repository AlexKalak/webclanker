import type { BestBidAskPoint } from '../model/types';

/** Largest number of points kept per series to bound memory for live streams. */
export const MAX_SERIES_POINTS = 100_000;

/**
 * Merge incoming points into an existing, time-sorted series, deduping by id
 * (initial history and the live stream can overlap), and cap the length.
 */
export function mergePoints(
  existing: BestBidAskPoint[],
  incoming: BestBidAskPoint[],
): BestBidAskPoint[] {
  if (incoming.length === 0) return existing;

  // Fast path for the steady-state live tick: a single new point that is no
  // older than everything we hold. The series is already time-sorted, so just
  // append (evicting the oldest if we're at the cap) instead of re-sorting the
  // whole series on every stream message.
  if (
    incoming.length === 1 &&
    existing.length > 0 &&
    incoming[0].sourceTimestamp >= existing[existing.length - 1].sourceTimestamp &&
    !existing.some((point) => point.id === incoming[0].id)
  ) {
    const appended = [...existing, incoming[0]];
    return appended.length > MAX_SERIES_POINTS ? appended.slice(-MAX_SERIES_POINTS) : appended;
  }

  // General path: initial history loads, batches, and out-of-order or
  // overlapping points. Dedupe by id and re-establish time order from scratch.
  const byId = new Map<string, BestBidAskPoint>();
  for (const point of existing) byId.set(point.id, point);
  for (const point of incoming) byId.set(point.id, point);

  const merged = [...byId.values()].sort((a, b) => a.sourceTimestamp - b.sourceTimestamp);
  return merged.length > MAX_SERIES_POINTS ? merged.slice(-MAX_SERIES_POINTS) : merged;
}
