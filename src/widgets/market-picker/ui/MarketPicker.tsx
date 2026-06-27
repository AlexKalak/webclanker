import { useState } from 'react';
import { VenueType } from '@/entities/venue';
import { type Outcome } from '@/entities/market';

// Template widget: lets the user choose a venue, market identifier and outcome.
// It emits the raw selection; constructing the Market model is the page's job.
export interface MarketSelection {
  venue: VenueType;
  identifier: string;
  outcome: Outcome;
}

export interface MarketPickerProps {
  onSubmit: (selection: MarketSelection) => void;
}

const IDENTIFIER_LABEL: Record<VenueType, string> = {
  [VenueType.Kalshi]: 'Market ticker',
  [VenueType.Polymarket]: 'Condition ID',
};

const IDENTIFIER_PLACEHOLDER: Record<VenueType, string> = {
  [VenueType.Kalshi]: 'e.g. KXPRES-24-DJT',
  [VenueType.Polymarket]: 'e.g. 0xabc123…',
};

export function MarketPicker({ onSubmit }: MarketPickerProps) {
  const [venue, setVenue] = useState<VenueType>(VenueType.Kalshi);
  const [identifier, setIdentifier] = useState('');
  const [outcome, setOutcome] = useState<Outcome>('YES');

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    const trimmed = identifier.trim();
    if (!trimmed) return;
    onSubmit({ venue, identifier: trimmed, outcome });
  };

  return (
    <form onSubmit={submit} style={{ display: 'flex', gap: 12, alignItems: 'flex-end', flexWrap: 'wrap' }}>
      <label style={field}>
        <span style={labelText}>Venue</span>
        <select value={venue} onChange={(e) => setVenue(e.target.value as VenueType)} style={input}>
          <option value={VenueType.Kalshi}>Kalshi</option>
          <option value={VenueType.Polymarket}>Polymarket</option>
        </select>
      </label>

      <label style={{ ...field, flex: 1, minWidth: 240 }}>
        <span style={labelText}>{IDENTIFIER_LABEL[venue]}</span>
        <input
          value={identifier}
          onChange={(e) => setIdentifier(e.target.value)}
          placeholder={IDENTIFIER_PLACEHOLDER[venue]}
          style={input}
        />
      </label>

      <label style={field}>
        <span style={labelText}>Outcome</span>
        <select value={outcome} onChange={(e) => setOutcome(e.target.value as Outcome)} style={input}>
          <option value="YES">YES</option>
          <option value="NO">NO</option>
        </select>
      </label>

      <button type="submit" style={button}>
        Show chart
      </button>
    </form>
  );
}

const field: React.CSSProperties = { display: 'flex', flexDirection: 'column', gap: 4 };
const labelText: React.CSSProperties = { fontSize: 12, color: '#8b949e' };
const input: React.CSSProperties = {
  padding: '8px 10px',
  borderRadius: 6,
  border: '1px solid #30363d',
  background: '#161b22',
  color: '#e6edf3',
  fontSize: 14,
};
const button: React.CSSProperties = {
  padding: '9px 16px',
  borderRadius: 6,
  border: 'none',
  background: '#2563eb',
  color: 'white',
  fontSize: 14,
  cursor: 'pointer',
};
