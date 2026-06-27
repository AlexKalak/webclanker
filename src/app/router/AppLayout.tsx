import { Link, NavLink, Outlet } from 'react-router-dom';
import { ErrorToaster } from '@/features/errorHandling';

// App shell: a persistent top nav plus the active route's page, with the global
// error toaster mounted once for every page.
export function AppLayout() {
  return (
    <>
      <header style={headerBar}>
        <Link to="/" style={brand}>
          webclanker
        </Link>
        <nav style={{ display: 'flex', gap: 4 }}>
          <NavTab to="/" label="Home" end />
          <NavTab to="/chart" label="Chart" />
          <NavTab to="/listening" label="Listening" />
        </nav>
      </header>

      <Outlet />
      <ErrorToaster />
    </>
  );
}

function NavTab({ to, label, end }: { to: string; label: string; end?: boolean }) {
  return (
    <NavLink to={to} end={end} style={({ isActive }) => (isActive ? tabActive : tab)}>
      {label}
    </NavLink>
  );
}

const headerBar: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: 12,
  padding: '10px 16px',
  borderBottom: '1px solid #30363d',
  background: '#161b22',
  fontFamily: 'system-ui, sans-serif',
};
const brand: React.CSSProperties = {
  fontSize: 14,
  fontWeight: 600,
  color: '#e6edf3',
  textDecoration: 'none',
};
const tab: React.CSSProperties = {
  padding: '5px 10px',
  borderRadius: 5,
  fontSize: 13,
  color: '#8b949e',
  textDecoration: 'none',
};
const tabActive: React.CSSProperties = {
  ...tab,
  color: '#e6edf3',
  background: '#21262d',
};
