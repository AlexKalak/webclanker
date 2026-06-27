// Public model produced from a venue event DTO. An event groups one or more
// markets; each is a full `Market` model carrying its venue DTO, so a row can
// address the chart / listening API and render descriptive text from one object.
import type { Market } from '@/entities/market';

export interface EventDetails {
  title: string;
  markets: Market[];
}
