/** Format an epoch-ms timestamp as a short wall-clock time for chart ticks. */
export function formatTime(epochMs: number): string {
  return new Date(epochMs).toLocaleTimeString();
}

/** Format an epoch-ms timestamp with date + time for tooltips. */
export function formatDateTime(epochMs: number): string {
  return new Date(epochMs).toLocaleString();
}
