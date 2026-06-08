import { asyncHandler } from '../utils/asyncHandler.js';
import { successResponse } from '../utils/apiResponse.js';
import {
  blockDate,
  getAllBookings,
  getDashboardStats,
  updateBookingStatus
} from '../services/admin.service.js';
import { updateSalonTiming, updateTotalSeats } from '../services/salonSettings.service.js';
import { ensureObjectId } from '../services/booking.service.js';

export const bookings = asyncHandler(async (req, res) => {
  const result = await getAllBookings(req.query);
  return successResponse(res, 'Bookings fetched successfully', result);
});

export const dashboard = asyncHandler(async (_req, res) => {
  const stats = await getDashboardStats();
  return successResponse(res, 'Dashboard fetched successfully', stats);
});

export const bookingStatus = asyncHandler(async (req, res) => {
  ensureObjectId(req.params.id, 'booking id');
  const booking = await updateBookingStatus({
    bookingId: req.params.id,
    status: req.body.status
  });

  return successResponse(res, 'Booking status updated successfully', { booking });
});

export const seats = asyncHandler(async (req, res) => {
  const settings = await updateTotalSeats(req.body.totalSeats);
  return successResponse(res, 'Total seats updated successfully', { settings });
});

export const timing = asyncHandler(async (req, res) => {
  const settings = await updateSalonTiming(req.body);
  return successResponse(res, 'Salon timing updated successfully', { settings });
});

export const block = asyncHandler(async (req, res) => {
  const blockedDate = await blockDate(req.body);
  return successResponse(res, 'Date blocked successfully', { blockedDate }, 201);
});
