import type { MarketIdentifier, Outcome } from '@/entities/market';
import { subscribeWs } from '@/shared/api/ws';
import { streamUrl } from './endpoints';
import type { BestBidAskUpdateDTO } from './dto';
import { toBestBidAskPoint } from '../model/toModel';
import type { BestBidAskPoint } from '../model/types';

export interface BestBidAskStreamHandlers {
  onPoint: (point: BestBidAskPoint) => void;
  onError?: (error: Error) => void;
}

/**
 * Subscribe to the live best bid/ask stream for a market outcome. Raw frames
 * are converted to model points; malformed frames are surfaced via onError and
 * skipped. Returns an unsubscribe function.
 */
export function subscribeBestBidAsk(
  market: MarketIdentifier,
  outcome: Outcome,
  handlers: BestBidAskStreamHandlers,
): () => void {
  return subscribeWs<BestBidAskUpdateDTO>(streamUrl(market, outcome), {
    onMessage: (dto) => {
      try {
        handlers.onPoint(toBestBidAskPoint(dto));
      } catch (error) {
        handlers.onError?.(error instanceof Error ? error : new Error(String(error)));
      }
    },
    onError: handlers.onError,
  });
}
