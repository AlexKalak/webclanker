import type { MarketIdentifier, Outcome } from '@/entities/market';
import { BestBidAskChart, streamKey, useBestBidAskStream } from '@/entities/best-bid-ask';
import { useErrorStore } from '@/features/errorHandling';

// Composition widget: drives the best-bid-ask data lifecycle via the entity
// hook, forwards any errors to the error feature, and renders the pure chart.
// All data and presentation logic lives in the entity; this slice is wiring.
export interface BestBidAskStreamProps {
  market: MarketIdentifier;
  outcome: Outcome;
}

export function BestBidAskStream({ market, outcome }: BestBidAskStreamProps) {
  const pushError = useErrorStore((state) => state.push);
  const key = streamKey(market, outcome);

  const { series, loading } = useBestBidAskStream(market, outcome, {
    onError: (error, source) =>
      source === 'history'
        ? pushError({ id: `history:${key}`, description: `History: ${error.message}` })
        : pushError({ id: `ws:${key}`, description: `Live: ${error.message}` }),
  });

  return (
    <BestBidAskChart
      points={series}
      title={`${market.marketIdentifier()} · ${outcome}`}
      loading={loading}
    />
  );
}
