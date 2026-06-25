import { asyncHandler } from '../utils/asyncHandler.js';
import { successResponse } from '../utils/apiResponse.js';
import {
  cancelBooking,
  createBooking,
  ensureObjectId,
  getMyBookings,
  getSlotsForDate,
  getWeeklySlots
} from '../services/booking.service.js';

export const weeklySlots = asyncHandler(async (req, res) => {
  const slots = await getWeeklySlots(req.query.startDate);
  return successResponse(res, 'Weekly slots fetched successfully', { slots });
});

export const slotsByDate = asyncHandler(async (req, res) => {
  const slots = await getSlotsForDate(req.query.date);
  return successResponse(res, 'Slots fetched successfully', { date: req.query.date, slots });
});

export const create = asyncHandler(async (req, res) => {
  const booking = await createBooking({
    userId: req.user._id,
    bookingDate: req.body.bookingDate,
    slotTime: req.body.slotTime,
    seatNumber: req.body.seatNumber,
    serviceId: req.body.serviceId
  });

  return successResponse(res, 'Booking created successfully', { booking }, 201);
});

export const cancel = asyncHandler(async (req, res) => {
  ensureObjectId(req.params.id, 'booking id');
  const booking = await cancelBooking({
    bookingId: req.params.id,
    userId: req.user._id,
    cancellationReason: req.body.cancellationReason
  });

  return successResponse(res, 'Booking cancelled successfully', { booking });
});

export const myBookings = asyncHandler(async (req, res) => {
  const result = await getMyBookings(req.user._id, req.query);
  return successResponse(res, 'Bookings fetched successfully', result);
});
