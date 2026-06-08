import { asyncHandler } from '../utils/asyncHandler.js';
import { successResponse } from '../utils/apiResponse.js';
import { ensureObjectId } from '../services/booking.service.js';
import {
  createSeat,
  deleteSeat,
  getAllSeats,
  getSeatById,
  updateSeat
} from '../services/seat.service.js';

export const create = asyncHandler(async (req, res) => {
  const seat = await createSeat(req.body);
  return successResponse(res, 'Seat created successfully', { seat }, 201);
});

export const list = asyncHandler(async (req, res) => {
  const seats = await getAllSeats(req.query);
  return successResponse(res, 'Seats fetched successfully', { seats });
});

export const getOne = asyncHandler(async (req, res) => {
  ensureObjectId(req.params.id, 'seat id');
  const seat = await getSeatById(req.params.id);
  return successResponse(res, 'Seat fetched successfully', { seat });
});

export const update = asyncHandler(async (req, res) => {
  ensureObjectId(req.params.id, 'seat id');
  const seat = await updateSeat(req.params.id, req.body);
  return successResponse(res, 'Seat updated successfully', { seat });
});

export const remove = asyncHandler(async (req, res) => {
  ensureObjectId(req.params.id, 'seat id');
  const seat = await deleteSeat(req.params.id);
  return successResponse(res, 'Seat deleted successfully', { seat });
});
