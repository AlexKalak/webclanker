/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_POLYMARKET_HTTP?: string;
  readonly VITE_KALSHI_HTTP?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
