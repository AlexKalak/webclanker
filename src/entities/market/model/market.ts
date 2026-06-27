// Full, DTO-backed domain model for a prediction market. A `Market` extends the
// `MarketIdentifier` addressing contract and adds descriptive accessors over the
// venue DTO. It is the single model reused across listening markets, event
// markets, and future market-bearing API calls. Because the whole DTO is
// retained, future accessors (e.g. fullDescription, outcomes) can be added
// without touching constructors or call sites.
import { VenueType } from '@/entities/venue';
import type { KalshiMarketDTO, PolymarketMarketDTO } from '../api/dto';
import type { MarketIdentifier } from './identifier';

export type Outcome = 'YES' | 'NO';

export interface Market extends MarketIdentifier {
  /** Primary display title. */
  title(): string;
  /** Secondary display line (status / slug / subtitle). */
  subtitle(): string;
  /** Composed single-line label for compact rows. */
  label(): string;
  /** Key of the event this market belongs to (EventTicker / Slug). */
  eventKey(): string;
  // Future extension points, trivially added from the retained DTO:
  //   fullDescription(): string;
  //   outcomes(): ...
}

export class KalshiMarket implements Market {
  readonly dto: KalshiMarketDTO;
  private readonly ticker: string;

  constructor(dto: KalshiMarketDTO) {
    const ticker = dto.Ticker?.trim();
    if (!ticker) {
      throw new Error('KalshiMarket: Ticker is required');
    }
    this.dto = dto;
    this.ticker = ticker;
  }

  venue(): VenueType {
    return VenueType.Kalshi;
  }

  marketIdentifier(): string {
    return this.ticker;
  }

  queryParams(): Record<string, string> {
    return { marketTicker: this.ticker };
  }

  title(): string {
    return this.dto.Title?.trim() || this.ticker;
  }

  subtitle(): string {
    return this.dto.Subtitle?.trim() || this.dto.Status?.trim() || '';
  }

  label(): string {
    const parts = [this.dto.Title?.trim(), this.dto.Subtitle?.trim()].filter(Boolean);
    return parts.join(' · ') || this.ticker;
  }

  eventKey(): string {
    return this.dto.EventTicker?.trim() || '';
  }
}

export class PolymarketMarket implements Market {
  readonly dto: PolymarketMarketDTO;
  private readonly conditionId: string;

  constructor(dto: PolymarketMarketDTO) {
    const conditionId = dto.ConditionID?.trim();
    if (!conditionId) {
      throw new Error('PolymarketMarket: ConditionID is required');
    }
    this.dto = dto;
    this.conditionId = conditionId;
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

  title(): string {
    return this.dto.Question?.trim() || this.conditionId;
  }

  subtitle(): string {
    return this.dto.Closed ? 'Closed' : this.dto.Slug?.trim() || '';
  }

  label(): string {
    return this.dto.Question?.trim() || this.conditionId;
  }

  eventKey(): string {
    return this.dto.Slug?.trim() || '';
  }
}

/** Build a Kalshi `Market` from its DTO. */
export function marketFromKalshiDTO(dto: KalshiMarketDTO): KalshiMarket {
  return new KalshiMarket(dto);
}

/** Build a Polymarket `Market` from its DTO. */
export function marketFromPolymarketDTO(dto: PolymarketMarketDTO): PolymarketMarket {
  return new PolymarketMarket(dto);
}
