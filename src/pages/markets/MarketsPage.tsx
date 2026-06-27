import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { createMarketIdentifier } from '@/entities/market';
import { VenueType } from '@/entities/venue';
import { BestBidAskStream } from '@/widgets/best-bid-ask-stream';
import { EventMarkets, type EventWatchSelection } from '@/widgets/event-markets';

// Reads a pre-selected market from the URL (?venue=&id=&outcome=), e.g. when
// arriving from the listening-markets page. Returns null when the params are
// absent or invalid.
function selectionFromParams(params: URLSearchParams): EventWatchSelection | null {
  const venue = params.get('venue');
  const identifier = params.get('id');
  if (!identifier || (venue !== VenueType.Kalshi && venue !== VenueType.Polymarket)) {
    return null;
  }
  return { venue, identifier, outcome: params.get('outcome') === 'NO' ? 'NO' : 'YES' };
}

// Page: composes the event-markets browser and the streaming chart. It owns the
// selection and builds a MarketIdentifier from it — the chart only needs to
// address the market, so a bare identifier (no DTO) is enough, which is what a
// deep link carries. The selection comes from an event's market row, or from URL
// params on a deep link.
export function MarketsPage() {
  const [searchParams] = useSearchParams();
  const paramSelection = useMemo<EventWatchSelection | null>(
    () => selectionFromParams(searchParams),
    [searchParams],
  );

  const [selection, setSelection] = useState<EventWatchSelection | null>(paramSelection);

  // Adopt a new deep-link selection when the URL params change.
  useEffect(() => {
    if (paramSelection) setSelection(paramSelection);
  }, [paramSelection]);

  const market = useMemo(
    () => (selection ? createMarketIdentifier(selection.venue, selection.identifier) : null),
    [selection],
  );

  return (
    <main style={{ maxWidth: 960, margin: '0 auto', padding: '16px', fontFamily: 'system-ui, sans-serif' }}>
      <h1 style={{ margin: 0, fontSize: 18 }}>Best bid / ask</h1>

      <div style={{ margin: '14px 0' }}>
        <EventMarkets onWatch={setSelection} />
      </div>

      {market && selection ? (
        <BestBidAskStream key={selection.venue + selection.identifier + selection.outcome} market={market} outcome={selection.outcome} />
      ) : <></>}
    </main>
  );
}
