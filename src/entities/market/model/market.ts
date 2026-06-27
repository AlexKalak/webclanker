// Domain model for a prediction market. Widgets and the data layer depend only
// on the `Market` interface, never on a concrete venue type, so they stay
// venue-agnostic. The concrete classes know how to identify themselves and how
// to address themselves in their venue's API (via query params).
import { VenueType } from '@/entities/venue';

export type Outcome = 'YES' | 'NO';

export interface Market {
  venue(): VenueType;
  /** Human-readable identifier used for labels and stream keys. */
  marketIdentifier(): string;
  /** Venue-specific query parameters that address this market in its API. */
  queryParams(): Record<string, string>;
}

export class KalshiMarket implements Market {
  readonly marketTicker: string;

  constructor(marketTicker: string) {
    if (!marketTicker.trim()) {
      throw new Error('KalshiMarket: marketTicker is required');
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

export class PolymarketMarket implements Market {
  readonly conditionId: string;

  constructor(conditionId: string) {
    if (!conditionId.trim()) {
      throw new Error('PolymarketMarket: conditionId is required');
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

/** Build a concrete Market from a venue type and its raw identifier. */
export function createMarket(venue: VenueType, identifier: string): Market {
  switch (venue) {
    case VenueType.Kalshi:
      return new KalshiMarket(identifier);
    case VenueType.Polymarket:
      return new PolymarketMarket(identifier);
  }
}
