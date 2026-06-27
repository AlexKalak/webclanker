import { useQuery } from '@tanstack/react-query';
import type { VenueType } from '@/entities/venue';
import { fetchEventListeningStatus } from '../api/fetchEventListeningStatus';

export interface ListeningStatusTarget {
  venue: VenueType;
  eventKey: string;
}

/** Query key for an event's listening status, so callers can invalidate it
 *  after registering a new listening market. */
export function listeningStatusQueryKey(target: ListeningStatusTarget | null) {
  return ['listening-status', target?.venue, target?.eventKey] as const;
}

/** Loads the listening status for every market outcome of an event. Disabled
 *  until a target event is selected. */
export function useEventListeningStatus(target: ListeningStatusTarget | null) {
  return useQuery({
    queryKey: listeningStatusQueryKey(target),
    queryFn: () => fetchEventListeningStatus(target!.venue, target!.eventKey),
    enabled: target !== null,
    refetchOnWindowFocus: false,
    retry: 1,
  });
}
