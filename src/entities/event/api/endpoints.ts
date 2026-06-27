import { VenueType, venueHttpBase } from '@/entities/venue';

// REST URL for an event's markets. An event is addressed by slug on Polymarket
// and by event ticker on Kalshi; the venue determines both the base path and
// the query parameter name.
export function eventUrl(venue: VenueType, eventKey: string): string {
  if (venue === VenueType.Kalshi) {
    return `${venueHttpBase(venue)}/events?${new URLSearchParams({ ticker: eventKey })}`;
  }
  return `${venueHttpBase(venue)}/events?${new URLSearchParams({ slug: eventKey })}`;
}
