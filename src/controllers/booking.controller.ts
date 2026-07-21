import { asyncHandler } from '../utils/asyncHandler.js';
import { successResponse } from '../utils/apiResponse.js';
import { ApiError } from '../utils/ApiError.js';
import { getRouteParam } from '../utils/routeParams.js';
import {
  cancelBooking,
  createBooking,
  ensureObjectId,
  getMyBookings,
  getSlotsForDate,
  getWeeklySlots
} from '../services/booking.service.js';

export const weeklySlots = asyncHandler(async (req, res) => {
  const slots = await getWeeklySlots(req.query.startDate as string | undefined);
  return successResponse(res, 'Weekly slots fetched successfully', { slots });
});

export const slotsByDate = asyncHandler(async (req, res) => {
  const slots = await getSlotsForDate(req.query.date as string);
  return successResponse(res, 'Slots fetched successfully', { date: req.query.date, slots });
});

export const create = asyncHandler(async (req, res) => {
  if (!req.user) {
    throw new ApiError(401, 'Unauthorized');
  }

  const booking = await createBooking({
    userId: req.user._id.toString(),
    bookingDate: req.body.bookingDate,
    slotTime: req.body.slotTime,
    seatNumber: req.body.seatNumber,
    serviceId: req.body.serviceId,
    name: req.body.name,
    phone: req.body.phone,
  });

  return successResponse(res, 'Booking created successfully', { booking }, 201);
});

export const cancel = asyncHandler(async (req, res) => {
  if (!req.user) {
    throw new ApiError(401, 'Unauthorized');
  }

  const bookingId = getRouteParam(req.params.id, 'booking id');
  ensureObjectId(bookingId, 'booking id');
  const booking = await cancelBooking({
    bookingId,
    userId: req.user._id.toString(),
    cancellationReason: req.body.cancellationReason
  });

  return successResponse(res, 'Booking cancelled successfully', { booking });
});

export const myBookings = asyncHandler(async (req, res) => {
  if (!req.user) {
    throw new ApiError(401, 'Unauthorized');
  }

  const result = await getMyBookings(req.user._id.toString(), req.query);
  return successResponse(res, 'Bookings fetched successfully', result);
});
