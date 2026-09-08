import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import { StatusPanel } from './StatusPanel';

export function AppLayout() {
  return (
    <div className="flex h-screen w-screen overflow-hidden bg-panel-900">
      {/* Left: Sidebar Navigation */}
      <Sidebar />

      {/* Center: Main Content */}
      <div className="flex flex-col flex-1 min-w-0">
        <Header />
        <main className="flex-1 overflow-auto p-4">
          <Outlet />
        </main>
      </div>

      {/* Right: System Status Panel */}
      <StatusPanel />
    </div>
  );
}
