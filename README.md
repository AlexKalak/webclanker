# webclanker

React + TypeScript frontend that displays a live **best bid / ask** chart for
Kalshi and Polymarket markets, sourced from the `clankertrade` data plugins.

Built on traditional Feature-Sliced Design — see [`specs/ARCHITECTURE.md`](specs/ARCHITECTURE.md).

## Layout (FSD)

```
src/
  app/        providers (Tanstack Query) + root component
  pages/
    markets/  composes the picker + streaming chart
  widgets/
    best-bid-ask-chart/  pure chart, takes points as props
    market-picker/       venue / identifier / outcome selector
  features/
    best-bid-ask-stream/ provider: wires the data entity to the chart
    errorHandling/       global error store + bottom-right toaster
  entities/
    market/        Market interface + KalshiMarket / PolymarketMarket models
    best-bid-ask/  DTO -> model conversion, REST history, websocket, zustand store
  shared/
    api/    reconnecting websocket manager (2s backoff, shared connections)
    config/ plugin base URLs
    lib/    time formatting
```

Data flow: `MarketsPage` builds a `Market` from the picker → `BestBidAskStream`
loads history (Tanstack) and subscribes to the live websocket (both in the
`best-bid-ask` entity), deduping into a Zustand store → the `BestBidAskChart`
widget renders the selected series. The chart never knows the venue.

## Running

The two Go data plugins must be running **with HTTP enabled**:

```bash
# in ~/source/clankertrade
cd docker-compose && docker compose up -d            # shared Postgres

cd ../plugins/polymarket-data-plugin && HTTP_ENABLED=true go run ./cmd/server   # :8080
cd ../kalshi-data-plugin       && HTTP_ENABLED=true go run ./cmd/server         # :8081
```

Then the frontend:

```bash
npm install
npm run dev        # http://localhost:5173
```

Plugin URLs are configurable in `.env`:

```
VITE_POLYMARKET_HTTP=http://localhost:8080
VITE_KALSHI_HTTP=http://localhost:8081
```

## Endpoints consumed

| Venue | History (REST) | Live (WS) |
|---|---|---|
| Polymarket | `GET /bestbidask?conditionId=..&outcome=YES\|NO&limit=N` | `/ws/bestbidask?conditionId=..&outcome=..` |
| Kalshi | `GET /bestbidask?marketTicker=..&outcome=YES\|NO&limit=N` | `/ws/bestbidask?marketTicker=..&outcome=..` |
