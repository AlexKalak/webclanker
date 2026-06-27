import { VenueType } from '@/entities/venue';
import { eventUrl } from './endpoints';
import type { KalshiEventDTO, PolymarketEventDTO } from './dto';
import { toEventDetails } from '../model/toModel';
import type { EventDetails } from '../model/types';

/** Load an event and its markets for a venue, keyed by slug (Polymarket) or
 *  event ticker (Kalshi). */
export async function fetchEvent(venue: VenueType, eventKey: string): Promise<EventDetails> {
  const response = await fetch(eventUrl(venue, eventKey));
  if (!response.ok) {
    const body = await response.text().catch(() => '');
    throw new Error(`event request failed (${response.status}): ${body || response.statusText}`);
  }
  const dto = (await response.json()) as PolymarketEventDTO | KalshiEventDTO;
  return toEventDetails(venue, dto);
}
