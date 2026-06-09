import { createBrowserRouter } from 'react-router-dom';
import { AppLayout } from '../layouts/AppLayout';
import { AuditLogPage } from '../pages/audit/AuditLogPage';
import { ForbiddenPage } from '../pages/auth/ForbiddenPage';
import { LoginPage } from '../pages/auth/LoginPage';
import { RegisterPage } from '../pages/auth/RegisterPage';
import { UnauthorizedPage } from '../pages/auth/UnauthorizedPage';
import { MyBookingsPage } from '../pages/bookings/MyBookingsPage';
import { DashboardPage } from '../pages/dashboard/DashboardPage';
import { NotFoundPage } from '../pages/dashboard/NotFoundPage';
import { BookingPage } from '../pages/events/BookingPage';
import { EventDetailsPage } from '../pages/events/EventDetailsPage';
import { EventListPage } from '../pages/events/EventListPage';
import { NotificationsPage } from '../pages/notifications/NotificationsPage';
import { OrganizationDashboardPage } from '../pages/organizations/OrganizationDashboardPage';
import { OrganizationsPage } from '../pages/organizations/OrganizationsPage';
import { ProtectedRoute } from './ProtectedRoute';
import { OrganizationAdminsPage } from '../pages/organizations/OrganizationAdminsPage';
import { AdminBookingsPage } from '../pages/bookings/AdminBookingsPage';
import { OrganizationUsersPage } from '../pages/users/OrganizationUsersPage';

export const router = createBrowserRouter([
  { path: '/login', element: <LoginPage /> },
  { path: '/register', element: <RegisterPage /> },
  { path: '/unauthorized', element: <UnauthorizedPage /> },
  {
    element: <ProtectedRoute />,
    children: [
      {
        element: <AppLayout />,
        children: [
          { index: true, element: <DashboardPage /> },
          { path: 'events', element: <EventListPage /> },
          { path: 'events/:id', element: <EventDetailsPage /> },
          { path: 'events/:id/book', element: <BookingPage /> },
          { path: 'bookings', element: <MyBookingsPage /> },
          { path: 'notifications', element: <NotificationsPage /> },
          { path: 'forbidden', element: <ForbiddenPage /> },
          {
            element: <ProtectedRoute roles={['ORG_ADMIN']} />,
            children: [
              { path: 'organization', element: <OrganizationDashboardPage /> },
              { path: 'users', element: <OrganizationUsersPage /> },
            ],
          },
          {
            element: <ProtectedRoute roles={['SUPER_ADMIN']} />,
            children: [
              {
                path: 'audit',
                element: <AuditLogPage />,
              },

              {
                path: 'organizations',
                element: <OrganizationsPage />,
              },

              {
                path: 'organizations/:organizationId/admins',
                element: <OrganizationAdminsPage />,
              },
              {
                path: 'admin-bookings',
                element: <AdminBookingsPage />,
              },
            ],
          },
        ],
      },
    ],
  },
  { path: '*', element: <NotFoundPage /> },
]);
