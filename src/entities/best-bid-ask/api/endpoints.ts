import { type MarketIdentifier, type Outcome } from '@/entities/market';
import { venueHttpBase, venueWsBase } from '@/entities/venue';

function query(market: MarketIdentifier, outcome: Outcome, extra: Record<string, string> = {}): string {
  return new URLSearchParams({ ...market.queryParams(), outcome, ...extra }).toString();
}

/** REST URL for the stored best bid/ask history (newest first). */
export function historyUrl(market: MarketIdentifier, outcome: Outcome, limit: number): string {
  return `${venueHttpBase(market.venue())}/bestbidask?${query(market, outcome, { limit: String(limit) })}`;
}

/** WebSocket URL for the live best bid/ask stream. */
export function streamUrl(market: MarketIdentifier, outcome: Outcome): string {
  return `${venueWsBase(market.venue())}/ws/bestbidask?${query(market, outcome)}`;
}

/** Stable key identifying a (market, outcome) stream across renders. */
export function streamKey(market: MarketIdentifier, outcome: Outcome): string {
  return `${market.venue()}:${market.marketIdentifier()}:${outcome}`;
}
