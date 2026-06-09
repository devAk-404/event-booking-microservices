import {
  Building2,
  CalendarDays,
  ClipboardList,
  FileText,
  LayoutDashboard,
  LogOut,
  Megaphone,
  Ticket,
  Users,
  X,
} from 'lucide-react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import type { Role } from '../../types';
import { cx } from '../../utils/format';

const items: Array<{
  label: string;
  to: string;
  icon: typeof LayoutDashboard;
  roles?: Role[];
}> = [
  {
    label: 'Events',
    to: '/events',
    icon: CalendarDays,
    roles: ['ORG_ADMIN', 'CUSTOMER', 'SUPER_ADMIN'],
  },
  {
    label: 'Bookings',
    to: '/bookings',
    icon: Ticket,
    roles: ['ORG_ADMIN', 'CUSTOMER'],
  },
  {
    label: 'Notifications',
    to: '/notifications',
    icon: Megaphone,
    roles: ['SUPER_ADMIN'],
  },
  // { label: "Org Dashboard", to: "/organization", icon: ClipboardList, roles: ["ORG_ADMIN"] },
  {
    label: 'Dashboard',
    to: '/',
    icon: LayoutDashboard,
    roles: ['ORG_ADMIN', 'SUPER_ADMIN'],
  },
  { label: 'Users', to: '/users', icon: Users, roles: ['ORG_ADMIN'] },
  { label: 'Audit Logs', to: '/audit', icon: FileText, roles: ['SUPER_ADMIN'] },
  {
    label: 'Organizations',
    to: '/organizations',
    icon: Building2,
    roles: ['SUPER_ADMIN'],
  },
  {
    label: 'All Bookings',
    to: '/admin-bookings',
    icon: Ticket,
    roles: ['SUPER_ADMIN'],
  },
];

export function Sidebar({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const { hasRole, logout, user } = useAuth();
  const visibleItems = items.filter((item) => hasRole(item.roles));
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
    <>
      <div
        className={cx(
          'fixed inset-0 z-30 bg-slate-950/40 lg:hidden',
          open ? 'block' : 'hidden'
        )}
        onClick={onClose}
      />
      <aside
        className={cx(
          'fixed inset-y-0 left-0 z-40 flex w-72 flex-col border-r border-slate-200 bg-white transition-transform lg:static lg:translate-x-0 dark:border-slate-800 dark:bg-slate-950',
          open ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        <div className="flex h-16 items-center justify-between px-5">
          <div className="flex items-center gap-3">
            <div className="grid size-10 place-items-center rounded-lg bg-blue-600 text-sm font-black text-white">
              EB
            </div>
            <div>
              <p className="font-bold text-slate-950 dark:text-white">
                EventBook
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {user?.role.replace('_', ' ')}
              </p>
            </div>
          </div>
          <button
            className="rounded-lg p-2 hover:bg-slate-100 lg:hidden dark:hover:bg-slate-800"
            onClick={onClose}
            aria-label="Close menu"
          >
            <X className="size-5" />
          </button>
        </div>
        <nav className="flex-1 space-y-1 px-3 py-4">
          {visibleItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={onClose}
              className={({ isActive }) =>
                cx(
                  'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold transition',
                  isActive
                    ? 'bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-200'
                    : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-900'
                )
              }
            >
              <item.icon className="size-5" />
              {item.label}
            </NavLink>
          ))}
        </nav>
        <div className="border-t border-slate-200 p-3 dark:border-slate-800">
          <button
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-900"
          >
            <LogOut className="size-5" />
            Logout
          </button>
        </div>
      </aside>
    </>
  );
}
