import { VenueType } from '@/entities/venue';
import {
  marketFromKalshiDTO,
  marketFromPolymarketDTO,
  type KalshiMarketDTO,
  type Market,
  type PolymarketMarketDTO,
} from '@/entities/market';
import type { KalshiEventDTO, PolymarketEventDTO } from '../api/dto';
import type { EventDetails } from './types';

// Convert a venue event DTO into the venue-agnostic EventDetails model. Each
// nested market DTO becomes a full `Market` model (descriptive accessors read
// straight off the retained DTO). Markets without a usable identifier are
// dropped — they cannot be charted or listened to.
export function toEventDetails(
  venue: VenueType,
  dto: PolymarketEventDTO | KalshiEventDTO,
): EventDetails {
  return venue === VenueType.Kalshi
    ? toKalshiEvent(dto as KalshiEventDTO)
    : toPolymarketEvent(dto as PolymarketEventDTO);
}

function toPolymarketEvent(dto: PolymarketEventDTO): EventDetails {
  const markets = (dto.Markets ?? []).reduce<Market[]>((acc, market) => {
    const entry = toPolymarketMarket(market);
    if (entry) acc.push(entry);
    return acc;
  }, []);
  return { title: dto.Title?.trim() || 'Event', markets };
}

function toPolymarketMarket(market: PolymarketMarketDTO): Market | null {
  if (!market.ConditionID?.trim()) return null;
  return marketFromPolymarketDTO(market);
}

function toKalshiEvent(dto: KalshiEventDTO): EventDetails {
  const markets = (dto.Markets ?? []).reduce<Market[]>((acc, market) => {
    const entry = toKalshiMarket(market);
    if (entry) acc.push(entry);
    return acc;
  }, []);
  return { title: dto.Title?.trim() || dto.EventTicker?.trim() || 'Event', markets };
}

function toKalshiMarket(market: KalshiMarketDTO): Market | null {
  if (!market.Ticker?.trim()) return null;
  return marketFromKalshiDTO(market);
}
