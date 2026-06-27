import type { BestBidAskUpdateDTO, PriceLevelDTO } from '../api/dto';
import type { BestBidAskPoint } from './types';

// Convert a validated DTO into a domain model point. Throws on validation
// failure, per the architecture's DTO -> model rule.
export function toBestBidAskPoint(dto: BestBidAskUpdateDTO): BestBidAskPoint {
  if (!dto || typeof dto.ID !== 'string' || dto.ID === '') {
    throw new Error('BestBidAskUpdate: missing ID');
  }
  // Prefer the venue's own timestamp; fall back to the server's detection time
  // when the venue sent none (SourceTimestamp is then the Go zero value).
  const sourceTimestamp = parseTimestamp(dto.SourceTimestamp) ?? parseTimestamp(dto.ChangedAt);
  if (sourceTimestamp === null) {
    throw new Error(
      `BestBidAskUpdate: no usable timestamp (SourceTimestamp "${dto.SourceTimestamp}", ChangedAt "${dto.ChangedAt}")`,
    );
  }

  const bid = parseLevelPrice(dto.BestBid);
  const ask = parseLevelPrice(dto.BestAsk);

  return {
    id: dto.ID,
    bid,
    ask,
    mid: bid !== null && ask !== null ? (bid + ask) / 2 : null,
    sourceTimestamp,
  };
}

// Parse an RFC3339 timestamp to epoch-ms. Returns null when absent, unparseable,
// or the Go zero time (year 0001, which lands before the Unix epoch) — the
// marker the plugins emit when the venue reported no timestamp.
function parseTimestamp(raw: string | undefined): number | null {
  if (!raw) return null;
  const ms = Date.parse(raw);
  if (Number.isNaN(ms) || ms <= 0) return null;
  return ms;
}

function parseLevelPrice(level: PriceLevelDTO | null | undefined): number | null {
  if (!level) return null;
  const price = Number(level.price);
  if (Number.isNaN(price)) {
    throw new Error(`BestBidAskUpdate: invalid price "${level.price}"`);
  }
  return price;
}
