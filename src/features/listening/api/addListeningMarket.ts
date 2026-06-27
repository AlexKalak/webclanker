import { type MarketIdentifier, type Outcome } from '@/entities/market';
import { venueHttpBase } from '@/entities/venue';

// Register a market for auto-subscription so the backend keeps listening to its
// order book and best bid/ask streams across restarts. The request body matches
// each venue's `POST /listening-markets` contract: the market's own query params
// already carry the venue identity (conditionId or marketTicker), plus outcome.
export async function addListeningMarket(market: MarketIdentifier, outcome: Outcome): Promise<void> {
  const response = await fetch(`${venueHttpBase(market.venue())}/listening-markets`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...market.queryParams(), outcome }),
  });
  if (!response.ok) {
    const body = await response.text().catch(() => '');
    throw new Error(
      `listening request failed (${response.status}): ${body || response.statusText}`,
    );
  }
}
