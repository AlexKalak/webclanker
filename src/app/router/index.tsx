import { createBrowserRouter } from 'react-router-dom';
import { HomePage } from '@/pages/home';
import { MarketsPage } from '@/pages/markets';
import { ListeningPage } from '@/pages/listening';
import { AppLayout } from './AppLayout';

// Route table: a single layout route wraps every page so the nav and error
// toaster are shared. Home lives at `/`; the original markets/chart view moved
// to `/chart`; the listening-markets list is at `/listening`.
export const router = createBrowserRouter([
  {
    path: '/',
    element: <AppLayout />,
    children: [
      { index: true, element: <HomePage /> },
      { path: 'chart', element: <MarketsPage /> },
      { path: 'listening', element: <ListeningPage /> },
    ],
  },
]);
