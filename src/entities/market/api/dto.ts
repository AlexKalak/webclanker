// Canonical DTOs for a venue market, mirroring the JSON the clankertrade plugins
// emit for their `domain.Market` struct. The Go structs carry no json tags, so
// every field is serialized with its Go name in PascalCase and is always present
// (no `omitempty`). These shapes are shared by every endpoint that returns a
// market — `GET /events` (nested under the event) and `GET /listening-markets/all`
// (top level) — so the contract lives once, here in the market entity.
//
// Type mapping: Go `string`/`Decimal` (a `string` alias) -> string; `int` ->
// number; `bool` -> boolean; `time.Time` -> ISO string; `*time.Time` -> string |
// null (a nil pointer marshals to null); a nil slice marshals to null.

export interface KalshiMarketDTO {
  ID: string;
  Ticker: string;
  EventTicker: string;
  Title: string;
  Subtitle: string;
  YesSubTitle: string;
  NoSubTitle: string;
  RulesPrimary: string;
  RulesSecondary: string;
  EarlyCloseCondition: string;
  SettlementTimerSeconds: number;
  Status: string;
  OpenTime: string | null;
  CloseTime: string | null;
  LatestExpirationTime: string | null;
  CreatedAt: string;
  UpdatedAt: string;
}

export interface PolymarketMarketDTO {
  ID: string;
  PolymarketID: string;
  EventID: string;
  Question: string;
  ConditionID: string;
  Slug: string;
  ResolutionSource: string;
  Category: string;
  Image: string;
  Icon: string;
  Description: string;
  MarketType: string;
  FormatType: string;
  Active: boolean;
  Closed: boolean;
  Featured: boolean;
  Archived: boolean;
  EnableOrderBook: boolean;
  AcceptingOrders: boolean;
  NotificationsEnabled: boolean;
  QuestionID: string;
  Fee: string;
  OrderPriceMinTickSize: string;
  OrderMinSize: string;
  VolumeNum: string;
  LiquidityNum: string;
  MakerBaseFee: number;
  TakerBaseFee: number;
  SecondsDelay: number;
  CustomLiveness: number;
  Score: number;
  Outcomes: string[] | null;
  OutcomePrices: string[] | null;
  YesTokenID: string;
  NoTokenID: string;
  StartDate: string | null;
  EndDate: string | null;
  ClosedTime: string | null;
  CreatedAt: string;
  UpdatedAt: string;
}
