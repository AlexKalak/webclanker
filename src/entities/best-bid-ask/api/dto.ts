// DTO types mirror the JSON emitted by the clankertrade plugins' HTTP/WS
// controllers. The Go domain structs carry no json tags (except PriceLevel), so
// fields are serialized with their Go names in PascalCase. These DTOs are
// internal to this entity and never exported from its public surface.

export interface PriceLevelDTO {
  price: string;
  size: string;
}

export interface BestBidAskUpdateDTO {
  ID: string;
  OutcomeName: 'YES' | 'NO';
  BestBid: PriceLevelDTO | null;
  BestAsk: PriceLevelDTO | null;
  // SourceTimestamp is the venue-reported time for the update. It is the Go
  // zero value ("0001-01-01T00:00:00Z") when the venue sent none, in which
  // case ChangedAt (this server's detection time) is the fallback.
  SourceTimestamp: string;
  ChangedAt: string;
  CreatedAt: string;
  // Venue-specific identity fields (only one venue's set is present).
  MarketTicker?: string; // kalshi
  TokenID?: string; // polymarket
  ConditionID?: string; // polymarket
  MarketID?: string; // polymarket
}
