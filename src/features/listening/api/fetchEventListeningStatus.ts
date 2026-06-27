import { VenueType, venueHttpBase } from '@/entities/venue';
import { type Outcome } from '@/entities/market';

// Listening-status DTOs mirror the JSON from each venue's
// `GET /listening-markets/for-event` controller. Unlike the event/best-bid-ask
// payloads, ListeningMarketStatus carries json tags, so fields are camelCase.
interface PolymarketStatusDTO {
  tokenId: string;
  conditionId: string;
  outcome: Outcome;
  listening: boolean;
}

interface KalshiStatusDTO {
  marketTicker: string;
  outcome: Outcome;
  listening: boolean;
}

/** Listening flags for an event's markets, keyed by listeningStatusKey. */
export type ListeningStatusMap = Record<string, boolean>;

/** Stable key for an (identifier, outcome) pair. Normalized to upper case so it
 *  survives Kalshi's server-side ticker upper-casing; Polymarket condition IDs
 *  come from a single source and match regardless. */
export function listeningStatusKey(identifier: string, outcome: Outcome): string {
  return `${identifier.toUpperCase()}:${outcome}`;
}

function statusUrl(venue: VenueType, eventKey: string): string {
  if (venue === VenueType.Kalshi) {
    return `${venueHttpBase(venue)}/listening-markets/for-event?${new URLSearchParams({ ticker: eventKey })}`;
  }
  return `${venueHttpBase(venue)}/listening-markets/for-event?${new URLSearchParams({ slug: eventKey })}`;
}

/** Load whether each market outcome of an event is currently a listening market. */
export async function fetchEventListeningStatus(
  venue: VenueType,
  eventKey: string,
): Promise<ListeningStatusMap> {
  const response = await fetch(statusUrl(venue, eventKey));
  if (!response.ok) {
    const body = await response.text().catch(() => '');
    throw new Error(
      `listening status request failed (${response.status}): ${body || response.statusText}`,
    );
  }

  const map: ListeningStatusMap = {};
  if (venue === VenueType.Kalshi) {
    const statuses = (await response.json()) as KalshiStatusDTO[] | null;
    for (const status of statuses ?? []) {
      map[listeningStatusKey(status.marketTicker, status.outcome)] = status.listening;
    }
  } else {
    const statuses = (await response.json()) as PolymarketStatusDTO[] | null;
    for (const status of statuses ?? []) {
      map[listeningStatusKey(status.conditionId, status.outcome)] = status.listening;
    }
  }
  return map;
}
