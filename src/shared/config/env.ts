// Same-origin base paths for the clankertrade data plugins. Requests go to the
// Vite dev server, which proxies them to the real backends (see the `server.proxy`
// config in vite.config.ts) — this avoids CORS since the browser never makes a
// cross-origin request. The backend targets are configured via VITE_POLYMARKET_HTTP
// and VITE_KALSHI_HTTP, which are read by the proxy, not by browser code.
export const ENV = {
  polymarketHttp: '/api/polymarket',
  kalshiHttp: '/api/kalshi',
} as const;
