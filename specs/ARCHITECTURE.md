# Tech stack
Typescript
React
Zustand
Tanstack

# Main Architecture
The project is built on traditional Feature-Sliced Design (FSD).

Layers (top imports from bottom only):
```
app -> pages -> widgets -> features -> entities -> shared
```

Imports only ever point downward. A lower layer must NEVER import from a higher
one (an entity must not import a feature or a widget). Slices on the same layer
do not import each other.

Each slice is split into segments: `ui`, `model`, `lib`, `api`, `config`.

Responsibilities map to layers like this:
- Domain model (interfaces, classes, DTOs, DTO->model conversion) lives in `entities`.
- Data access (initial loading, websockets, deduping, state, selectors) lives in the
  `api` and `model` segments of the owning `entity`.
- Data orchestration (a React hook that loads history, opens the socket, ingests into
  the store, and cleans up) lives in the `model` segment of the owning `entity`.
- Presentation bound to one entity (charts, orderbook views) lives in that entity's
  `ui` segment and takes its data as props — it holds no state and knows no source.
- Composition (drive an entity's lifecycle hook, wire cross-cutting features, render the
  entity's presentation) lives in `widgets`.
- App template concerns (error handling, popups, auth, routing) live in `features`/`app`.

## FSD usage
FSD is used for the whole webapp: template (error handling, authentication, routing),
domain entities, data access + orchestration, entity presentation, and composition widgets.

### Error handling
Errors are handled in the `errorHandling` feature by a Zustand store where errors are pushed.
Error should have field `shouldBeDisplayed` so if that field is true it shows on screen.
Each error has its own id and description to not show the same error twice.
State marks every error as displayed/not_displayed internally.
Errors are displayed on the bottom right of the page on top of other blocks.
Error has a lifetime of 2 secs.

Entities must NOT import the `errorHandling` feature (that would be an upward import).
Instead, an entity surfaces failures through an `onError` callback on its lifecycle hook,
and the composition widget that owns the wiring forwards them to the error store. Use a
stable error id per (source, stream) so a repeated failure does not stack duplicates,
e.g. `history:${key}` and `ws:${key}`.

## Entities (domain + data)
Entities own a domain concept and everything needed to read/maintain AND present its data.
There is a folder `entities/{market, best-bid-ask, ...}`.

An entity slice is structured by segments:
- `model/` — domain classes/interfaces, the Zustand store + selectors, and the data
  lifecycle hook.
- `api/` — DTO types, initial loading (Tanstack), websocket connection/maintenance.
- `lib/` — pure helpers (deduping, mapping, validation).
- `ui/` — pure, entity-bound presentation components (props in, view out; no state, no
  data source). Example: `BestBidAskChart`.

### Data access (formerly "data plugin")
The data concern of an entity is responsible for its state.
Example: the `best-bid-ask` entity.
- Is responsible for the best bid/ask state.
- Exports selectors for market best bids and asks.
- Controls initial data loading.
- Controls websocket connection/maintaining, deduping, synchronization.
- Public exports are domain types/classes/interfaces (e.g. `class KalshiMarket`,
  `interface Market`), selectors, the lifecycle hook, and the entity's `ui` components;
  internal types (`wsMarketDTO`, etc.) are NOT exported outside the slice.

### Data lifecycle hook
An entity exposes a React hook that owns the full lifecycle for one target and returns
only what a consumer needs to render. It does not display anything and does not depend on
any feature.

Example: `useBestBidAskStream(market, outcome, { onError })`:
- Computes the stable stream key and reads the series via the store selector.
- Loads initial history with Tanstack and folds it into the store.
- Opens the live websocket and ingests points into the store.
- Clears the series on unmount or when the target changes.
- Forwards both history and live failures via `onError(error, source)`; it keeps the
  latest callback in a ref so an inline callback does not retrigger the subscription.
- Returns `{ series, loading }` (plus the `key` if useful).

```ts
const { series, loading } = useBestBidAskStream(market, outcome, {
  onError: (error, source) =>
    pushError({ id: `${source}:${key}`, description: `${error.message}` }),
});
```

#### Websockets
Websockets are controlled by the owning entity and stored in Zustand state so they can be
easily selected in widgets or by other entities (through selectors).
Each websocket should have reloading logic on close and on error with backoff 2 secs.
Websockets should reuse the same connection to the backend to subscribe and not open a new
websocket each time new data is needed.
Livestream data is received with a raw websocket, but initial data is loaded and refetched
with Tanstack.
All of this data is stored and deduped in Zustand, from where the lifecycle hook and
selectors expose it.

#### State management
Each entity can create its own state or import another entity's selector, but must NOT use
another entity's state directly.
Errors are never pushed to the `errorHandling` feature from inside an entity; they are
surfaced via the lifecycle hook's `onError` callback and routed by the composition widget.

## Api calls and data handling
All api responses are represented with DTO types.

eg.
```ts
type KalshiMarketDTO = {
    marketTicker: string
}
```

This DTO is converted to a model with a class constructor.
DTO is validated in the class, throws an error on validation fail.

eg.
```ts
class KalshiMarket {
    marketTicker: string
    constructor(dto: KalshiMarketDTO) {
        const err = validate(dto)
        if (err) {
            throw new Error(err)
        }
        this.marketTicker = dto.marketTicker
    }
}
```

## Domain model (formerly "domain plugin")
Domain interfaces wire up presentation and data access so that components are independent of
the concrete market type. The market entity splits this into two contracts:

- `MarketIdentifier` — the minimal **addressing** contract (venue, identifier, query params).
  A bare identifier (e.g. from a deep-link URL `?venue=&id=`) is enough to build one, with no
  DTO. The data/stream layers (`bestbidask`, listening add/remove) depend only on this, so they
  work whether they are handed a bare identifier or a full market.
- `Market` — the **full, DTO-backed** model. It `extends MarketIdentifier` and adds descriptive
  accessors over the retained venue DTO (`title()`, `subtitle()`, `label()`, `eventKey()`, and
  future ones like `fullDescription()`/`outcomes()`). Because the whole DTO is kept, new
  accessors are added without touching constructors or call sites. This single model is reused
  everywhere markets arrive with data: listening markets, event markets, and future calls — no
  more per-call summary types.

```ts
interface MarketIdentifier {
    venue(): VenueType
    marketIdentifier(): string
    queryParams(): Record<string, string>
}

interface Market extends MarketIdentifier {
    title(): string
    subtitle(): string
    label(): string
    eventKey(): string
}

// Addressing-only (bare identifier, no DTO) — e.g. chart deep link.
class KalshiMarketIdentifier implements MarketIdentifier { /* holds marketTicker */ }
createMarketIdentifier(venue, identifier)

// Full model (DTO-backed) — reused across listening / event / future calls.
class KalshiMarket implements Market { constructor(dto: KalshiMarketDTO) { /* validates */ } }
marketFromKalshiDTO(dto) / marketFromPolymarketDTO(dto)
```

So presentation is not related to the market type. A `Market` is always usable where a
`MarketIdentifier` is required (it extends it), and which market to use is decided outside by
passing the selected entity's data into the component as props.

## Entity presentation (formerly "display plugin")
Pure presentation bound to a single entity lives in that entity's `ui` segment.
Example: the `BestBidAskChart` in `entities/best-bid-ask/ui`.
- Takes a best bid/ask updates array as a parameter but does not control its source.
- Holds no state and opens no connection; it is a pure function of its props.
- Uses only interfaces/types from the entity's own `model` (and `shared`).
- Does NOT call api and does NOT push errors.

This component lives in the entity (not in `widgets`) because it only knows about that one
entity's data — moving it up to `widgets` would have forced a lower layer (the entity, or a
feature) to import upward. Keeping it in `entities/*/ui` keeps every import pointing down.

## Widgets (composition)
A widget composes a self-contained block of UI. It is the layer where data and presentation
are wired together. A widget:
- Drives an entity's data lifecycle hook (the only place that triggers loading/streaming).
- Forwards entity errors to the `errorHandling` feature (widgets may import features).
- Renders the entity's `ui` presentation, passing the hook's output as props.
- Holds no business logic of its own — it is wiring.

Example: `widgets/best-bid-ask-stream`.
```tsx
export function BestBidAskStream({ market, outcome }) {
  const pushError = useErrorStore((s) => s.push);
  const key = streamKey(market, outcome);
  const { series, loading } = useBestBidAskStream(market, outcome, {
    onError: (error, source) =>
      pushError({ id: `${source === 'history' ? 'history' : 'ws'}:${key}`, description: error.message }),
  });
  return <BestBidAskChart points={series} title={`${market.marketIdentifier()} · ${outcome}`} loading={loading} />;
}
```

A page mounts the composition widget and owns the selection. The chart only needs to address
the market, so the page builds a `MarketIdentifier` from the selection (a bare identifier is
enough — that is what a deep link carries) and hands it to the widget, keeping everything below
decoupled from any concrete market type.

## Final must have directories
```
src/
  app/
    providers/
    router/
  pages/
    markets/
      MarketsPage.tsx        (owns selection, mounts the stream widget)
  widgets/
    market-picker/
      ui/
    best-bid-ask-stream/     (composition: hook + error wiring + chart)
      ui/
  features/
    popup/
    errorHandling/
      model/
      lib/
      ui/
  entities/
    market/
      model/      (MarketIdentifier + identifiers; Market + KalshiMarket/PolymarketMarket)
      api/        (KalshiMarketDTO, PolymarketMarketDTO)
      lib/
    best-bid-ask/
      model/      (zustand store, selectors, dedupe types, useBestBidAskStream hook)
      api/        (initial load via Tanstack, websocket, endpoints)
      lib/        (dedupe)
      ui/         (BestBidAskChart — pure entity presentation)
  shared/
    api/          (http client, ws client)
    config/       (env)
    lib/          (time)
```

For implementation details watch /specs/implementation
