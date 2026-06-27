import { ENV } from '@/shared/config/env';
import { VenueType } from '../model/venue';

// Single source of truth for resolving a venue to its data-plugin base URL.
// Every endpoint that talks to a venue (events, best bid/ask, listening markets)
// routes through here instead of re-deriving the mapping from ENV.

/** Same-origin HTTP base path for a venue's plugin (proxied by Vite). */
export function venueHttpBase(venue: VenueType): string {
  return venue === VenueType.Kalshi ? ENV.kalshiHttp : ENV.polymarketHttp;
}

/** Absolute ws(s):// base for a venue's live streams, derived from its HTTP base. */
export function venueWsBase(venue: VenueType): string {
  const base = venueHttpBase(venue);
  // Absolute http(s) base (e.g. an override): swap the scheme for ws(s).
  if (/^https?:/.test(base)) return base.replace(/^http/, 'ws');
  // Same-origin proxy path: resolve to an absolute ws(s):// URL against the
  // current page, which the WebSocket constructor requires.
  const proto = window.location.protocol === 'https:' ? 'wss' : 'ws';
  return `${proto}://${window.location.host}${base}`;
}
