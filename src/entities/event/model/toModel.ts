import { VenueType } from '@/entities/venue';
import { type KalshiMarketDTO, type PolymarketMarketDTO } from '@/entities/market';
import type { KalshiEventDTO, PolymarketEventDTO } from '../api/dto';
import type { EventDetails, EventMarket } from './types';

// Convert a venue event DTO into the venue-agnostic EventDetails model. Markets
// without a usable identifier are dropped (they cannot be charted or listened
// to); a market with no descriptive text falls back to its identifier.
export function toEventDetails(
  venue: VenueType,
  dto: PolymarketEventDTO | KalshiEventDTO,
): EventDetails {
  return venue === VenueType.Kalshi
    ? toKalshiEvent(dto as KalshiEventDTO)
    : toPolymarketEvent(dto as PolymarketEventDTO);
}

function toPolymarketEvent(dto: PolymarketEventDTO): EventDetails {
  const markets = (dto.Markets ?? []).reduce<EventMarket[]>((acc, market) => {
    const entry = toPolymarketMarket(market);
    if (entry) acc.push(entry);
    return acc;
  }, []);
  return { title: dto.Title?.trim() || 'Event', markets };
}

function toPolymarketMarket(market: PolymarketMarketDTO): EventMarket | null {
  const identifier = market.ConditionID?.trim();
  if (!identifier) return null;
  return { identifier, label: market.Question?.trim() || identifier };
}

function toKalshiEvent(dto: KalshiEventDTO): EventDetails {
  const markets = (dto.Markets ?? []).reduce<EventMarket[]>((acc, market) => {
    const entry = toKalshiMarket(market);
    if (entry) acc.push(entry);
    return acc;
  }, []);
  return { title: dto.Title?.trim() || dto.EventTicker?.trim() || 'Event', markets };
}

function toKalshiMarket(market: KalshiMarketDTO): EventMarket | null {
  const identifier = market.Ticker?.trim();
  if (!identifier) return null;
  const label = [market.Title?.trim(), market.Subtitle?.trim()]
    .filter(Boolean)
    .join(' · ');
  return { identifier, label: label || identifier };
}
