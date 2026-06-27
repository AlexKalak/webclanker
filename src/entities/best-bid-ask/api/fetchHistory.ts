import type { MarketIdentifier, Outcome } from '@/entities/market';
import { historyUrl } from './endpoints';
import type { BestBidAskUpdateDTO } from './dto';
import { toBestBidAskPoint } from '../model/toModel';
import type { BestBidAskPoint } from '../model/types';

const DEFAULT_LIMIT = 0;

/** Load the stored best bid/ask history for a market outcome via Tanstack. */
export async function fetchBestBidAskHistory(
  market: MarketIdentifier,
  outcome: Outcome,
  limit: number = DEFAULT_LIMIT,
): Promise<BestBidAskPoint[]> {
  const response = await fetch(historyUrl(market, outcome, limit));
  if (!response.ok) {
    const body = await response.text().catch(() => '');
    throw new Error(`history request failed (${response.status}): ${body || response.statusText}`);
  }
  const dtos = (await response.json()) as BestBidAskUpdateDTO[];
  return dtos.map(toBestBidAskPoint);
}
