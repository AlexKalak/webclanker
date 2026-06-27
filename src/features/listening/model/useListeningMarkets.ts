import { useQuery } from '@tanstack/react-query';
import { fetchListeningMarkets } from '../api/fetchListeningMarkets';

/** Query key for the full set of listening markets, so callers can invalidate
 *  it after registering or removing one. */
export const listeningMarketsQueryKey = ['listening-markets', 'all'] as const;

/** Loads every market the backend is currently listening to, across venues. */
export function useListeningMarkets() {
  return useQuery({
    queryKey: listeningMarketsQueryKey,
    queryFn: fetchListeningMarkets,
    refetchOnWindowFocus: false,
    retry: 1,
  });
}
