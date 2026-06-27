import { useMutation } from '@tanstack/react-query';
import type { MarketIdentifier, Outcome } from '@/entities/market';
import { addListeningMarket } from '../api/addListeningMarket';

export interface AddListeningMarketVariables {
  market: MarketIdentifier;
  outcome: Outcome;
}

/** Mutation wrapper for registering a listening market. Callers route success
 *  and failure to the UI / error feature; the feature itself stays presentation
 *  agnostic. */
export function useAddListeningMarket() {
  return useMutation({
    mutationFn: ({ market, outcome }: AddListeningMarketVariables) =>
      addListeningMarket(market, outcome),
  });
}
