import type { BookingStatus } from '../constants/bookingStatus.js';
import type { PaymentStatus } from '../constants/paymentStatus.js';
import type { UserRole } from '../constants/roles.js';
import type { SeatStatus } from '../constants/seatStatus.js';
import type { ServiceStatus } from '../constants/serviceStatus.js';

export interface PaginationQuery {
  page?: string | number;
  limit?: string | number;
  sortBy?: string;
  orderBy?: 'asc' | 'desc';
  status?: string;
  search?: string;
  date?: string;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  pages: number;
}

export interface ValidationErrorItem {
  field?: string;
  message: string;
}

export interface JwtAccessPayload {
  id: string;
  role: UserRole;
}

export interface JwtRefreshPayload {
  id: string;
  tokenVersion: number;
}

export interface JwtResetPayload {
  id: string;
}

export interface SalonSettingsShape {
  totalSeats: number;
  totalServices: number;
  openingTime: string;
  closingTime: string;
  slotDuration: number;
  singletonKey?: string;
}

export interface CreateSeatInput {
  seatId?: number;
  seatName: string;
  status?: SeatStatus;
}

export interface UpdateSeatInput {
  seatId?: number;
  seatName?: string;
  status?: SeatStatus;
}

export interface CreateServiceInput {
  serviceId?: number;
  name: string;
  duration: number;
  status?: ServiceStatus;
  pricing: number;
}

export interface UpdateServiceInput {
  serviceId?: number;
  name?: string;
  duration?: number;
  status?: ServiceStatus;
  pricing?: number;
}

export interface CreateBookingInput {
  userId: string;
  bookingDate: string;
  slotTime: string;
  seatNumber: number;
  serviceId: number;
  name: string;
  phone: string;
}

export interface CancelBookingInput {
  bookingId: string;
  userId: string;
  cancellationReason?: string;
}

export interface UpdateBookingStatusInput {
  bookingId: string;
  status: BookingStatus;
}

export interface BlockDateInput {
  blockedDate: string;
  reason?: string;
}

export interface RegisterUserInput {
  name: string;
  email: string;
  phone: string;
  password: string;
}

export interface CreateUserFromAdminWhileBookingInput {
  name: string;
  phone: string;
}

export interface LoginUserInput {
  email: string;
  password: string;
}

export interface ResetPasswordInput {
  token: string;
  password: string;
}

export interface SeatListItem {
  id: unknown;
  name: string;
  seatId: number;
}

export interface SlotSeatAvailability {
  id: unknown;
  name: string;
  seatId: number;
  seatNumber: number;
  isAvailable: boolean;
  disabled: boolean;
}

export interface BookingSlotAvailability {
  slotTime: string;
  totalSeats: number;
  bookedSeats: number;
  availableSeats: number;
  seats: SlotSeatAvailability[];
  disabled: boolean;
  availabilityStatus: string;
}

export type { BookingStatus, PaymentStatus, UserRole, SeatStatus, ServiceStatus };
