import { BOOKING_STATUS } from '../constants/bookingStatus.js';

export const isActiveBookingStatus = (status) => {
  return [BOOKING_STATUS.PENDING, BOOKING_STATUS.CONFIRMED].includes(status);
};
