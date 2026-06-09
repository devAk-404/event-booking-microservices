import { Bell, Menu, Moon, Search, Sun, UserRound } from 'lucide-react';

import { useNavigate } from 'react-router-dom';

import { useAuth } from '../../context/AuthContext';

import { useTheme } from '../../context/ThemeContext';

import { useNotifications } from '../../context/NotificationContext';

export function TopNav({ onMenu }: { onMenu: () => void }) {
  const { user, logout } = useAuth();

  const { theme, toggleTheme } = useTheme();

  const { unreadCount } = useNotifications();

  const navigate = useNavigate();

  const handleLogout = () => {
    sessionStorage.setItem('isLoggingOut', 'true');

    sessionStorage.removeItem('redirectPath');

    logout();

    navigate('/login', {
      replace: true,
    });
  };

  return (
    <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/90 backdrop-blur dark:border-slate-800 dark:bg-slate-950/90">
      <div className="flex h-16 items-center gap-3 px-4 lg:px-6">
        <button
          className="rounded-lg p-2 hover:bg-slate-100 lg:hidden dark:hover:bg-slate-800"
          onClick={onMenu}
          aria-label="Open menu"
        >
          <Menu className="size-5" />
        </button>

        <div className="relative hidden flex-1 sm:block">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />

          <input
            className="h-10 w-full max-w-md rounded-lg border border-slate-200 bg-slate-50 pl-9 pr-3 text-sm outline-none focus:border-blue-500 dark:border-slate-800 dark:bg-slate-900"
            placeholder="Search events, bookings, users"
          />
        </div>

        <div className="ml-auto flex items-center gap-2">
          {/* Notifications */}
          <button
            className="relative rounded-lg p-2 text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
            aria-label="Notifications"
          >
            <Bell className="size-5" />

            {unreadCount > 0 && (
              <span className="absolute -right-1 -top-1 flex min-h-[18px] min-w-[18px] items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">
                {unreadCount > 99 ? '99+' : unreadCount}
              </span>
            )}
          </button>

          {/* Theme */}
          <button
            className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
            onClick={toggleTheme}
            aria-label="Toggle theme"
          >
            {theme === 'dark' ? (
              <Sun className="size-5" />
            ) : (
              <Moon className="size-5" />
            )}
          </button>

          {/* User */}
          <div className="hidden items-center gap-3 rounded-lg border border-slate-200 px-3 py-2 md:flex dark:border-slate-800">
            <UserRound className="size-5 text-slate-400" />

            <div className="leading-tight">
              <p className="text-sm font-semibold text-slate-900 dark:text-white">
                {user?.name}
              </p>

              <p className="text-xs text-slate-500">{user?.email}</p>
            </div>
          </div>

          {/* Logout */}
          <button
            className="rounded-lg px-3 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
            onClick={handleLogout}
          >
            Logout
          </button>
        </div>
      </div>
    </header>
  );
}
