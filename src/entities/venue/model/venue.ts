// A trading venue (exchange) is a first-class concept that markets belong to.
// Other entities and features discriminate on it, and the venue owns how to
// reach its data plugin (see the api segment).
export enum VenueType {
  Kalshi = 'kalshi',
  Polymarket = 'polymarket',
}
