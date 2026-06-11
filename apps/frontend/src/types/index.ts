export type Role = 'SUPER_ADMIN' | 'ORG_ADMIN' | 'CUSTOMER';

export type EventStatus = 'DRAFT' | 'PUBLISHED' | 'COMPLETED' | 'CANCELLED';
export type SeatStatus = 'AVAILABLE' | 'RESERVED' | 'BOOKED';
export type BookingStatus =
  | 'REQUESTED'
  | 'RESERVED'
  | 'CONFIRMED'
  | 'CANCELLED';

export interface User {
  id: string;
  organizationId?: string | null;
  name: string;
  email: string;
  role: Role;
  isActive?: boolean;
  createdAt?: string;
  updatedAt?: string;

  organization?: {
    id: string;
    name: string;
  };
}

export interface Seat {
  id: string;
  eventId: string;
  seatNumber: string;
  status: SeatStatus;
  createdAt?: string;
  bookedByCurrentUser?: boolean;
  updatedAt?: string;
  bookingId?: string | null;
  bookingStatus?: 'RESERVED' | 'CONFIRMED' | 'CANCELLED' | null;
}

export interface Organization {
  id: string;
  name: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;

  _count?: {
    users: number;
  };
}

export interface Event {
  id: string;
  organizationId: string;
  title: string;
  description?: string | null;
  venue: string;
  startDate: string;
  endDate: string;
  status: EventStatus;
  availableSeats: number;
  totalSeats: number;
  isDeleted?: boolean;
  createdAt?: string;
  updatedAt?: string;
  seats?: Seat[];
}

export interface Booking {
  id: string;
  organizationId: string;
  userId: string;

  eventId: string;
  eventTitle?: string;

  seatId: string;
  seatNumber?: string;

  status: BookingStatus;

  bookedAt?: string;
  cancelledAt?: string | null;

  createdAt: string;
  updatedAt?: string;
}

export interface AdminBooking {
  id: string;

  organizationId: string;
  organizationName: string;

  userId: string;
  userName: string;
  userEmail: string;
  userRole: string;

  eventId: string;
  eventTitle: string;

  seatId: string;

  status: 'REQUESTED' | 'RESERVED' | 'CONFIRMED' | 'CANCELLED';

  bookedAt: string;
  cancelledAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface AdminBookingsResponse {
  bookings: AdminBooking[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface NotificationItem {
  _id?: string;
  id?: string;
  eventId: string;
  correlationId?: string;
  eventType: string;
  aggregateType: string;
  aggregateId: string;
  payload?: Record<string, unknown>;
  status: 'PENDING' | 'SENT' | 'FAILED' | string;
  createdAt: string;
  updatedAt?: string;
}

export interface AuditLog {
  _id?: string;
  id?: string;
  eventId: string;
  eventType: string;
  aggregateType: string;
  aggregateId: string;
  payload?: Record<string, unknown>;
  correlationId?: string;
  createdAt: string;
}

export interface ApiEnvelope<T> {
  success: boolean;
  data: T;
  message?: string;
  errors?: unknown;
}

export interface PaginatedEvents {
  events: Event[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface AuthResponse {
  user: User;
  accessToken: string;
  refreshToken?: string;
}

export interface ApiErrorPayload {
  message: string;
  status?: number;
  errors?: unknown;
  correlationId?: string;
}

export interface UserStats {
  totalUsers: number;
  activeUsers: number;
  inactiveUsers: number;

  // Super Admin only
  totalOrganizations?: number;
  totalCustomers?: number;
  totalOrgAdmins?: number;
}

export interface EventStats {
  totalEvents: number;
  publishedEvents: number;
  draftEvents: number;
  cancelledEvents: number;

  totalSeats: number;
  availableSeats: number;
  occupancyRate: number;

  // Optional future metric
  upcomingEvents?: number;
}

export interface BookingStats {
  totalBookings: number;
  confirmedBookings: number;
  reservedBookings: number;
  cancelledBookings: number;
  successRate: number;
}

export interface DashboardStats {
  userStats: UserStats;
  eventStats: EventStats;
  bookingStats: BookingStats;
}

export interface SuperAdminDashboard extends DashboardStats { }

export interface OrganizationDashboard extends DashboardStats { }

export interface OrganizationUser {
  id: string;
  name: string;
  email: string;
  role: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface UpdateOrganizationUserPayload {
  name: string;
  email: string;
}

export interface CreateOrganizationUserPayload {
  name: string;
  email: string;
  password: string;
}
