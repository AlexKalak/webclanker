import { useMutation } from '@tanstack/react-query';
import type { MarketIdentifier, Outcome } from '@/entities/market';
import { removeListeningMarket } from '../api/removeListeningMarket';

export interface RemoveListeningMarketVariables {
  market: MarketIdentifier;
  outcome: Outcome;
}

/** Mutation wrapper for unregistering a listening market. Callers route success
 *  and failure to the UI / error feature; the feature itself stays presentation
 *  agnostic. */
export function useRemoveListeningMarket() {
  return useMutation({
    mutationFn: ({ market, outcome }: RemoveListeningMarketVariables) =>
      removeListeningMarket(market, outcome),
  });
}
