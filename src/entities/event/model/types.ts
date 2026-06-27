// Public model produced from a venue event DTO. An event groups one or more
// markets; each market exposes the raw venue identifier needed to build a
// `Market` model (conditionId for Polymarket, marketTicker for Kalshi) plus a
// human-readable label for the row.
export interface EventMarket {
  /** Venue identifier: conditionId (Polymarket) or marketTicker (Kalshi). */
  identifier: string;
  label: string;
}

export interface EventDetails {
  title: string;
  markets: EventMarket[];
}
