import { type MarketIdentifier, type Outcome } from '@/entities/market';
import { venueHttpBase } from '@/entities/venue';

// Unregister a listening market so the backend stops auto-subscribing to it and
// cancels its current subscriptions. The market's own query params carry the
// venue identity (conditionId or marketTicker), matching each venue's
// `DELETE /listening-markets` contract; the call returns 204 No Content.
export async function removeListeningMarket(market: MarketIdentifier, outcome: Outcome): Promise<void> {
  const params = new URLSearchParams({ ...market.queryParams(), outcome });
  const response = await fetch(`${venueHttpBase(market.venue())}/listening-markets?${params}`, {
    method: 'DELETE',
  });
  if (!response.ok) {
    const body = await response.text().catch(() => '');
    throw new Error(
      `remove listening request failed (${response.status}): ${body || response.statusText}`,
    );
  }
}
