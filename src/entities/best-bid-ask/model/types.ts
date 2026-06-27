// Public model produced from a BestBidAskUpdateDTO. Prices are parsed to numbers
// and the timestamp to epoch-ms so the chart widget can consume them directly.
export interface BestBidAskPoint {
  id: string;
  bid: number | null;
  ask: number | null;
  mid: number | null;
  // Venue-reported time of the update (epoch-ms), falling back to the server's
  // detection time when the venue sent none.
  sourceTimestamp: number;
}
