import { VenueType, venueHttpBase } from '@/entities/venue';
import {
  marketFromKalshiDTO,
  marketFromPolymarketDTO,
  type KalshiMarketDTO,
  type Market,
  type PolymarketMarketDTO,
} from '@/entities/market';

// `GET /listening-markets/all` returns the venue's full `domain.Market` array —
// the same shape the events endpoint nests — so we reuse the canonical market
// DTOs and build full `Market` models. A row addresses the chart through the
// model's own identifier methods, and descriptive data (title/subtitle/…) comes
// straight off the retained DTO.

/** Markets gathered from every venue, plus any per-venue load failures so the
 *  page can still show the venues that succeeded. */
export interface ListeningMarketsResult {
  markets: Market[];
  errors: { venue: VenueType; message: string }[];
}

/** Build full `Market` models from a venue's DTO array, dropping any DTO that
 *  lacks the venue identifier the model requires. */
function toKalshiMarkets(dtos: KalshiMarketDTO[]): Market[] {
  return dtos.filter((dto) => dto.Ticker?.trim()).map(marketFromKalshiDTO);
}

function toPolymarketMarkets(dtos: PolymarketMarketDTO[]): Market[] {
  return dtos.filter((dto) => dto.ConditionID?.trim()).map(marketFromPolymarketDTO);
}

/** Load every market a single venue is currently listening to. */
async function fetchVenueListeningMarkets(venue: VenueType): Promise<Market[]> {
  const response = await fetch(`${venueHttpBase(venue)}/listening-markets/all`);
  if (!response.ok) {
    const body = await response.text().catch(() => '');
    throw new Error(
      `listening markets request failed (${response.status}): ${body || response.statusText}`,
    );
  }

  if (venue === VenueType.Kalshi) {
    const dtos = (await response.json()) as KalshiMarketDTO[] | null;
    return toKalshiMarkets(dtos ?? []);
  }
  const dtos = (await response.json()) as PolymarketMarketDTO[] | null;
  return toPolymarketMarkets(dtos ?? []);
}

/** Load all listening markets across venues. A venue that fails does not hide
 *  the others — its error is collected and returned alongside the results. */
export async function fetchListeningMarkets(): Promise<ListeningMarketsResult> {
  const venues = [VenueType.Kalshi, VenueType.Polymarket];
  const settled = await Promise.allSettled(venues.map(fetchVenueListeningMarkets));

  const result: ListeningMarketsResult = { markets: [], errors: [] };
  settled.forEach((outcome, index) => {
    if (outcome.status === 'fulfilled') {
      result.markets.push(...outcome.value);
    } else {
      const reason = outcome.reason;
      result.errors.push({
        venue: venues[index],
        message: reason instanceof Error ? reason.message : String(reason),
      });
    }
  });
  return result;
}
