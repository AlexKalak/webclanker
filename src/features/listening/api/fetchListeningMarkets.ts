import { VenueType, venueHttpBase } from '@/entities/venue';
import { type KalshiMarketDTO, type PolymarketMarketDTO } from '@/entities/market';

// `GET /listening-markets/all` returns the venue's full `domain.Market` array —
// the same shape the events endpoint nests — so we reuse the canonical market
// DTOs from the market entity and project out just what the listing needs.

/** A market the backend is currently listening to, normalized across venues.
 *  `identifier` is the venue identifier used to build a `Market` model
 *  (marketTicker for Kalshi, conditionId for Polymarket) — it matches the chart
 *  stream contract, so a row can deep-link straight to the chart page. */
export interface ListeningMarketSummary {
  venue: VenueType;
  identifier: string;
  /** Venue event key (Kalshi event ticker / Polymarket slug) for context. */
  eventKey: string;
  title: string;
  subtitle: string;
}

/** Markets gathered from every venue, plus any per-venue load failures so the
 *  page can still show the venues that succeeded. */
export interface ListeningMarketsResult {
  markets: ListeningMarketSummary[];
  errors: { venue: VenueType; message: string }[];
}

function toKalshiSummary(dto: KalshiMarketDTO): ListeningMarketSummary {
  return {
    venue: VenueType.Kalshi,
    identifier: dto.Ticker,
    eventKey: dto.EventTicker,
    title: dto.Title || dto.Ticker,
    subtitle: dto.Subtitle || dto.Status,
  };
}

function toPolymarketSummary(dto: PolymarketMarketDTO): ListeningMarketSummary {
  return {
    venue: VenueType.Polymarket,
    identifier: dto.ConditionID,
    eventKey: dto.Slug,
    title: dto.Question || dto.ConditionID,
    subtitle: dto.Closed ? 'Closed' : dto.Slug,
  };
}

/** Load every market a single venue is currently listening to. */
async function fetchVenueListeningMarkets(venue: VenueType): Promise<ListeningMarketSummary[]> {
  const response = await fetch(`${venueHttpBase(venue)}/listening-markets/all`);
  if (!response.ok) {
    const body = await response.text().catch(() => '');
    throw new Error(
      `listening markets request failed (${response.status}): ${body || response.statusText}`,
    );
  }

  if (venue === VenueType.Kalshi) {
    const dtos = (await response.json()) as KalshiMarketDTO[] | null;
    return (dtos ?? []).map(toKalshiSummary);
  }
  const dtos = (await response.json()) as PolymarketMarketDTO[] | null;
  return (dtos ?? []).map(toPolymarketSummary);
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
