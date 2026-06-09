import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { ApiErrorBoundary } from '../components/common/ApiErrorBoundary';
import { Sidebar } from '../components/layout/Sidebar';
import { TopNav } from '../components/layout/TopNav';
import { useRealtime } from '../hooks/useRealtime';

export function AppLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  useRealtime();

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <div className="flex min-h-screen">
        <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
        <div className="min-w-0 flex-1">
          <TopNav onMenu={() => setSidebarOpen(true)} />
          <main className="mx-auto w-full max-w-7xl space-y-6 px-4 py-6 lg:px-8">
            <ApiErrorBoundary>
              <Outlet />
            </ApiErrorBoundary>
          </main>
        </div>
      </div>
    </div>
  );
}
