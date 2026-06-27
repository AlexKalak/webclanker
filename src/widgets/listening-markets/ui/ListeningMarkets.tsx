import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { VenueType } from '@/entities/venue';
import type { Market } from '@/entities/market';
import { useListeningMarkets } from '@/features/listening';
import { useErrorStore } from '@/features/errorHandling';

// Composition widget: drives the listening-markets query, forwards any per-venue
// load failures to the error feature, and renders the list. Each row links to
// the chart page, pre-selecting the market via query params.
const VENUE_LABEL: Record<VenueType, string> = {
  [VenueType.Kalshi]: 'Kalshi',
  [VenueType.Polymarket]: 'Polymarket',
};

export function ListeningMarkets() {
  const pushError = useErrorStore((state) => state.push);
  const { data, isLoading, error, refetch, isFetching } = useListeningMarkets();

  // Surface the overall query failure and any per-venue failures (never during
  // render). Stable ids keep a repeated failure from stacking duplicates.
  useEffect(() => {
    if (error) {
      pushError({ id: 'listening-markets:all', description: `Listening markets: ${error.message}` });
    }
  }, [error, pushError]);

  useEffect(() => {
    for (const venueError of data?.errors ?? []) {
      pushError({
        id: `listening-markets:${venueError.venue}`,
        description: `${VENUE_LABEL[venueError.venue]}: ${venueError.message}`,
      });
    }
  }, [data?.errors, pushError]);

  return (
    <section>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
        <span style={{ fontSize: 12, color: '#8b949e' }}>
          {data ? `${data.markets.length} market${data.markets.length === 1 ? '' : 's'}` : ''}
        </span>
        <button type="button" style={button} onClick={() => refetch()} disabled={isFetching}>
          {isFetching ? 'Refreshing…' : 'Refresh'}
        </button>
      </div>

      <ListeningMarketList loading={isLoading} markets={data?.markets ?? null} />
    </section>
  );
}

function ListeningMarketList({ loading, markets }: { loading: boolean; markets: Market[] | null }) {
  if (loading) return <p style={{ color: '#8b949e', fontSize: 12 }}>Loading listening markets…</p>;
  if (markets === null) return null;
  if (markets.length === 0) {
    return <p style={{ color: '#8b949e', fontSize: 12 }}>No markets are being listened to yet.</p>;
  }

  return (
    <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: 6 }}>
      {markets.map((market) => (
        <ListeningMarketRow key={`${market.venue()}:${market.marketIdentifier()}`} market={market} />
      ))}
    </ul>
  );
}

function ListeningMarketRow({ market }: { market: Market }) {
  const chartTo = `/chart?venue=${encodeURIComponent(market.venue())}&id=${encodeURIComponent(market.marketIdentifier())}&outcome=YES`;

  return (
    <li style={row}>
      <span style={venueTag}>{VENUE_LABEL[market.venue()]}</span>

      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{market.title()}</div>
        <div style={{ fontSize: 11, color: '#8b949e', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {market.subtitle() || market.marketIdentifier()}
        </div>
      </div>

      <Link to={chartTo} style={linkButton}>
        Watch chart
      </Link>
    </li>
  );
}

const button: React.CSSProperties = {
  padding: '5px 10px',
  borderRadius: 5,
  border: '1px solid #30363d',
  background: '#21262d',
  color: '#e6edf3',
  fontSize: 12,
  cursor: 'pointer',
};
const linkButton: React.CSSProperties = {
  padding: '5px 10px',
  borderRadius: 5,
  border: 'none',
  background: '#2563eb',
  color: 'white',
  fontSize: 12,
  textDecoration: 'none',
  whiteSpace: 'nowrap',
};
const row: React.CSSProperties = {
  display: 'flex',
  gap: 10,
  alignItems: 'center',
  padding: '8px 10px',
  borderRadius: 5,
  border: '1px solid #30363d',
  background: '#0d1117',
  fontSize: 13,
};
const venueTag: React.CSSProperties = {
  fontSize: 10,
  textTransform: 'uppercase',
  letterSpacing: 0.5,
  color: '#8b949e',
  border: '1px solid #30363d',
  borderRadius: 4,
  padding: '2px 6px',
  whiteSpace: 'nowrap',
};
