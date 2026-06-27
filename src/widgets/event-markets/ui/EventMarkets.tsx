import { useEffect, useMemo, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { VenueType } from '@/entities/venue';
import { createMarket, type Outcome } from '@/entities/market';
import { fetchEvent, type EventMarket } from '@/entities/event';
import {
  listeningStatusKey,
  listeningStatusQueryKey,
  useAddListeningMarket,
  useEventListeningStatus,
  useRemoveListeningMarket,
  type ListeningStatusMap,
} from '@/features/listening';
import { useErrorStore } from '@/features/errorHandling';

// What the page needs to start charting a market the user picked from a row.
export interface EventWatchSelection {
  venue: VenueType;
  identifier: string;
  outcome: Outcome;
}

export interface EventMarketsProps {
  /** Emitted when a row's "Watch chart" is clicked, so the page can stream it. */
  onWatch: (selection: EventWatchSelection) => void;
}

type PushError = (error: { id: string; description: string }) => void;

const EVENT_KEY_LABEL: Record<VenueType, string> = {
  [VenueType.Kalshi]: 'Event ticker',
  [VenueType.Polymarket]: 'Event slug',
};

const EVENT_KEY_PLACEHOLDER: Record<VenueType, string> = {
  [VenueType.Kalshi]: 'e.g. KXPRES-24',
  [VenueType.Polymarket]: 'e.g. presidential-election-winner-2024',
};

const VENUE_TITLE: Record<VenueType, string> = {
  [VenueType.Kalshi]: 'Kalshi',
  [VenueType.Polymarket]: 'Polymarket',
};

// Widget: shows one lookup panel per venue (Kalshi by event ticker, Polymarket
// by event slug) side by side, so markets from both venues can be browsed and
// compared at once. Each row offers to chart the market or register it as a
// listening market on the backend.
export function EventMarkets({ onWatch }: EventMarketsProps) {
  return (
    <div style={{ display: 'grid', gap: 16, gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))' }}>
      <EventVenuePanel venue={VenueType.Kalshi} onWatch={onWatch} />
      <EventVenuePanel venue={VenueType.Polymarket} onWatch={onWatch} />
    </div>
  );
}

interface EventVenuePanelProps {
  venue: VenueType;
  onWatch: (selection: EventWatchSelection) => void;
}

// One venue's lookup: an event-key input that resolves the event to its markets,
// owning its own query and listening-status lifecycle independently of the other
// venue's panel.
function EventVenuePanel({ venue, onWatch }: EventVenuePanelProps) {
  const [eventKey, setEventKey] = useState('');
  // The submitted target drives the query; typing alone does not refetch.
  const [target, setTarget] = useState<{ venue: VenueType; eventKey: string } | null>(null);

  const pushError = useErrorStore((state) => state.push);
  const queryClient = useQueryClient();

  const event = useQuery({
    queryKey: ['event', venue, target?.eventKey],
    queryFn: () => fetchEvent(venue, target!.eventKey),
    enabled: target !== null,
    refetchOnWindowFocus: false,
    retry: 1,
  });

  // Which outcomes of this event are already registered as listening markets.
  const status = useEventListeningStatus(target);

  // Surface load errors to the error feature (never during render).
  useEffect(() => {
    if (event.error && target) {
      pushError({
        id: `event:${target.venue}:${target.eventKey}`,
        description: `Event: ${event.error.message}`,
      });
    }
  }, [event.error, target, pushError]);

  useEffect(() => {
    if (status.error && target) {
      pushError({
        id: `listening-status:${target.venue}:${target.eventKey}`,
        description: `Listening status: ${status.error.message}`,
      });
    }
  }, [status.error, target, pushError]);

  const submit = (formEvent: React.FormEvent) => {
    formEvent.preventDefault();
    const trimmed = eventKey.trim();
    if (!trimmed) return;
    setTarget({ venue, eventKey: trimmed });
  };

  // After registering a listening market, refetch the event's status so the
  // affected row flips to "Listening" from the authoritative backend state.
  const refreshStatus = () =>
    queryClient.invalidateQueries({ queryKey: listeningStatusQueryKey(target) });

  return (
    <section style={panel}>
      <h3 style={{ margin: '0 0 8px', fontSize: 13 }}>{VENUE_TITLE[venue]}</h3>

      <form onSubmit={submit} style={{ display: 'flex', gap: 8, alignItems: 'flex-end' }}>
        <label style={{ ...field, flex: 1, minWidth: 0 }}>
          <span style={labelText}>{EVENT_KEY_LABEL[venue]}</span>
          <input
            value={eventKey}
            onChange={(e) => setEventKey(e.target.value)}
            placeholder={EVENT_KEY_PLACEHOLDER[venue]}
            style={input}
          />
        </label>

        <button type="submit" style={button}>
          List markets
        </button>
      </form>

      <EventMarketList
        loading={event.isLoading && target !== null}
        venue={venue}
        markets={event.data?.markets ?? null}
        title={event.data?.title ?? null}
        statusMap={status.data}
        onWatch={onWatch}
        onListened={refreshStatus}
        pushError={pushError}
      />
    </section>
  );
}

interface EventMarketListProps {
  loading: boolean;
  venue: VenueType;
  title: string | null;
  markets: EventMarket[] | null;
  statusMap: ListeningStatusMap | undefined;
  onWatch: (selection: EventWatchSelection) => void;
  onListened: () => void;
  pushError: PushError;
}

function EventMarketList({ loading, venue, title, markets, statusMap, onWatch, onListened, pushError }: EventMarketListProps) {
  if (loading) return <p style={{ color: '#8b949e', fontSize: 12 }}>Loading markets…</p>;
  if (markets === null) return null;
  if (markets.length === 0) return <p style={{ color: '#8b949e', fontSize: 12 }}>No markets for this event.</p>;

  return (
    <div style={{ marginTop: 12 }}>
      {title && <h3 style={{ margin: '0 0 6px', fontSize: 14 }}>{title}</h3>}
      <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: 5 }}>
        {markets.map((market) => (
          <EventMarketRow
            key={market.identifier}
            venue={venue}
            market={market}
            statusMap={statusMap}
            onWatch={onWatch}
            onListened={onListened}
            pushError={pushError}
          />
        ))}
      </ul>
    </div>
  );
}

interface EventMarketRowProps {
  venue: VenueType;
  market: EventMarket;
  statusMap: ListeningStatusMap | undefined;
  onWatch: (selection: EventWatchSelection) => void;
  onListened: () => void;
  pushError: PushError;
}

function EventMarketRow({ venue, market, statusMap, onWatch, onListened, pushError }: EventMarketRowProps) {
  const [outcome, setOutcome] = useState<Outcome>('YES');
  const addListening = useAddListeningMarket();
  const removeListening = useRemoveListeningMarket();

  const marketModel = useMemo(() => createMarket(venue, market.identifier), [venue, market.identifier]);

  // Authoritative listening state for the selected outcome, from the backend.
  const isListening = statusMap?.[listeningStatusKey(market.identifier, outcome)] ?? false;
  const pending = addListening.isPending || removeListening.isPending;

  // Toggle the listening registration for the selected outcome, then refetch the
  // event's status so the button reflects the authoritative backend state.
  const toggleListening = async () => {
    try {
      if (isListening) {
        await removeListening.mutateAsync({ market: marketModel, outcome });
      } else {
        await addListening.mutateAsync({ market: marketModel, outcome });
      }
      onListened();
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      pushError({ id: `listening:${venue}:${market.identifier}:${outcome}`, description: `Listening: ${message}` });
    }
  };

  return (
    <li style={row}>
      <span style={{ flex: 1, minWidth: 0, overflowWrap: 'anywhere' }}>
        {market.label}
      </span>

      <select value={outcome} onChange={(e) => setOutcome(e.target.value as Outcome)} style={input}>
        <option value="YES">YES</option>
        <option value="NO">NO</option>
      </select>

      <button type="button" style={button} onClick={() => onWatch({ venue, identifier: market.identifier, outcome })}>
        Watch chart
      </button>

      <button
        type="button"
        style={isListening ? buttonListening : buttonSecondary}
        onClick={toggleListening}
        disabled={pending}
        title={isListening ? 'Click to stop listening' : 'Register as a listening market'}
      >
        {pending
          ? isListening
            ? 'Removing…'
            : 'Adding…'
          : isListening
            ? 'Listening ✓'
            : 'Listen'}
      </button>
    </li>
  );
}

const panel: React.CSSProperties = {
  padding: '12px',
  borderRadius: 6,
  border: '1px solid #30363d',
  background: '#0d1117',
};
const field: React.CSSProperties = { display: 'flex', flexDirection: 'column', gap: 3 };
const labelText: React.CSSProperties = { fontSize: 11, color: '#8b949e' };
const input: React.CSSProperties = {
  padding: '5px 7px',
  borderRadius: 5,
  border: '1px solid #30363d',
  background: '#161b22',
  color: '#e6edf3',
  fontSize: 12,
};
const row: React.CSSProperties = {
  display: 'flex',
  gap: 6,
  alignItems: 'center',
  padding: '5px 8px',
  borderRadius: 5,
  border: '1px solid #30363d',
  background: '#0d1117',
  fontSize: 12,
};
const button: React.CSSProperties = {
  padding: '5px 10px',
  borderRadius: 5,
  border: 'none',
  background: '#2563eb',
  color: 'white',
  fontSize: 12,
  cursor: 'pointer',
};
const buttonSecondary: React.CSSProperties = {
  ...button,
  background: '#21262d',
  border: '1px solid #30363d',
};
const buttonListening: React.CSSProperties = {
  ...button,
  background: '#238636',
};
