import { Outlet } from 'react-router-dom';
import Navbar from '../components/Navbar';

export default function AppLayout() {
  return (
    <div style={{ minHeight: '100dvh', display: 'flex', flexDirection: 'column' }}>
      <Navbar />
      <main className="app-main" style={{ flex: 1, width: '100%' }}>
        <Outlet />
      </main>
    </div>
  );
}
