import { ListeningMarkets } from '@/widgets/listening-markets';

// Page: lists every market the backend is currently listening to. It mounts the
// composition widget, which owns the data lifecycle and error wiring.
export function ListeningPage() {
  return (
    <main style={{ maxWidth: 960, margin: '0 auto', padding: '16px', fontFamily: 'system-ui, sans-serif' }}>
      <h1 style={{ margin: 0, fontSize: 18 }}>Listening markets</h1>
      <p style={{ color: '#8b949e', fontSize: 12, margin: '6px 0 14px' }}>
        Markets the backend keeps subscribed for order book and best bid/ask updates.
      </p>

      <ListeningMarkets />
    </main>
  );
}
