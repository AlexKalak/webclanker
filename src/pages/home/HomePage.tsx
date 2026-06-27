import { Link } from 'react-router-dom';

// Page: landing screen. Orients the user and links to the two working areas —
// the live chart and the listening-markets list.
export function HomePage() {
  return (
    <main style={{ maxWidth: 960, margin: '0 auto', padding: '16px', fontFamily: 'system-ui, sans-serif' }}>
      <h1 style={{ margin: 0, fontSize: 22 }}>webclanker</h1>
      <p style={{ color: '#8b949e', fontSize: 14, margin: '8px 0 20px', maxWidth: 620 }}>
        Compare prediction-market data across venues. Browse an event and stream its best bid/ask,
        or review the markets the backend is currently listening to.
      </p>

      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
        <HomeCard
          to="/chart"
          title="Chart"
          description="Look up an event, then stream a market's live best bid/ask."
        />
        <HomeCard
          to="/listening"
          title="Listening markets"
          description="See every market the backend keeps subscribed across venues."
        />
      </div>
    </main>
  );
}

function HomeCard({ to, title, description }: { to: string; title: string; description: string }) {
  return (
    <Link to={to} style={card}>
      <span style={{ fontSize: 15, fontWeight: 600 }}>{title} →</span>
      <span style={{ fontSize: 12, color: '#8b949e' }}>{description}</span>
    </Link>
  );
}

const card: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: 6,
  flex: 1,
  minWidth: 240,
  padding: '16px',
  borderRadius: 8,
  border: '1px solid #30363d',
  background: '#0d1117',
  color: '#e6edf3',
  textDecoration: 'none',
};
