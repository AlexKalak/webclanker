// Addressing contract for a prediction market. This is the minimal slice needed
// to locate a market in its venue's API — the venue, a human-readable
// identifier, and the query params that address it. The data and stream layers
// depend only on `MarketIdentifier`, never on a concrete venue type, so they
// stay venue-agnostic. A bare identifier (e.g. from a deep-link URL) is enough
// to build one of these, no DTO required. The richer `Market` model extends this
// contract, so a full `Market` is always usable wherever addressing is needed.
import { VenueType } from '@/entities/venue';

export interface MarketIdentifier {
  venue(): VenueType;
  /** Human-readable identifier used for labels and stream keys. */
  marketIdentifier(): string;
  /** Venue-specific query parameters that address this market in its API. */
  queryParams(): Record<string, string>;
}

export class KalshiMarketIdentifier implements MarketIdentifier {
  readonly marketTicker: string;

  constructor(marketTicker: string) {
    if (!marketTicker.trim()) {
      throw new Error('KalshiMarketIdentifier: marketTicker is required');
    }
    this.marketTicker = marketTicker.trim();
  }

  venue(): VenueType {
    return VenueType.Kalshi;
  }

  marketIdentifier(): string {
    return this.marketTicker;
  }

  queryParams(): Record<string, string> {
    return { marketTicker: this.marketTicker };
  }
}

export class PolymarketMarketIdentifier implements MarketIdentifier {
  readonly conditionId: string;

  constructor(conditionId: string) {
    if (!conditionId.trim()) {
      throw new Error('PolymarketMarketIdentifier: conditionId is required');
    }
    this.conditionId = conditionId.trim();
  }

  venue(): VenueType {
    return VenueType.Polymarket;
  }

  marketIdentifier(): string {
    return this.conditionId;
  }

  queryParams(): Record<string, string> {
    return { conditionId: this.conditionId };
  }
}

/** Build a concrete addressing identifier from a venue type and raw identifier. */
export function createMarketIdentifier(venue: VenueType, identifier: string): MarketIdentifier {
  switch (venue) {
    case VenueType.Kalshi:
      return new KalshiMarketIdentifier(identifier);
    case VenueType.Polymarket:
      return new PolymarketMarketIdentifier(identifier);
  }
}
