import { Booking } from '../models/Booking.js';
import { BOOKING_STATUS } from '../constants/bookingStatus.js';
import { PAYMENT_STATUS } from '../constants/paymentStatus.js';
import { logger } from '../utils/logger.js';

const markPastBookingsCompleted = async () => {
  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);

  const result = await Booking.updateMany(
    {
      bookingDate: { $lt: today },
      status: BOOKING_STATUS.CONFIRMED
    },
    {
      status: BOOKING_STATUS.COMPLETED,
      payment: PAYMENT_STATUS.PAID
    }
  );

  if (result.modifiedCount > 0) {
    logger.info(`Marked ${result.modifiedCount} past bookings as completed`);
  }
};

export const startBookingCompletionScheduler = () => {
  markPastBookingsCompleted().catch((error) => logger.error(error.message, { stack: error.stack }));

  return setInterval(() => {
    markPastBookingsCompleted().catch((error) => logger.error(error.message, { stack: error.stack }));
  }, 60 * 60 * 1000);
};
