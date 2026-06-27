// Event DTOs mirror the JSON emitted by the clankertrade plugins' `GET /events`
// controllers. As with best-bid-ask, the Go domain structs carry no json tags,
// so fields are serialized with their Go names in PascalCase. One venue's shape
// is returned per request; these DTOs are internal to this entity and never
// exported from its public surface. The nested markets are the venue's full
// `domain.Market`, so we reuse the canonical market DTOs from the market entity.
import type { KalshiMarketDTO, PolymarketMarketDTO } from '@/entities/market';

/** Polymarket: `GET /events?slug=<slug>` -> domain.Event. */
export interface PolymarketEventDTO {
  Title?: string;
  Slug?: string;
  Markets?: PolymarketMarketDTO[] | null;
}

/** Kalshi: `GET /events?eventTicker=<ticker>` -> domain.Event. */
export interface KalshiEventDTO {
  Title?: string;
  EventTicker?: string;
  Markets?: KalshiMarketDTO[] | null;
}
