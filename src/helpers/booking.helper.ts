import { BOOKING_STATUS, type BookingStatus } from '../constants/bookingStatus.js';

const ACTIVE_BOOKING_STATUSES: BookingStatus[] = [
  BOOKING_STATUS.PENDING,
  BOOKING_STATUS.CONFIRMED
];

export const isActiveBookingStatus = (status: BookingStatus): boolean => {
  return ACTIVE_BOOKING_STATUSES.includes(status);
};
