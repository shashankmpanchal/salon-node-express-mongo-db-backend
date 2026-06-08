import { Seat } from '../models/Seat.js';
import { SEAT_STATUS } from '../constants/seatStatus.js';
import { ApiError } from '../utils/ApiError.js';

export const createSeat = async ({ seatId, seatName, status = SEAT_STATUS.ACTIVE }) => {
  const existingSeat = await Seat.findOne({ seatId });
  if (existingSeat) {
    throw new ApiError(409, 'Seat id already exists');
  }

  return Seat.create({ seatId, seatName, status });
};

export const getAllSeats = async (query = {}) => {
  const filter = {};
  if (query.status) filter.status = query.status;

  const seats = await Seat.find(filter).sort({ seatId: 1 });
  return seats;
};

export const getSeatById = async (id) => {
  const seat = await Seat.findById(id);
  if (!seat) {
    throw new ApiError(404, 'Seat not found');
  }

  return seat;
};

export const updateSeat = async (id, { seatId, seatName, status }) => {
  const seat = await Seat.findById(id);
  if (!seat) {
    throw new ApiError(404, 'Seat not found');
  }

  if (seatId !== undefined && seatId !== seat.seatId) {
    const duplicateSeat = await Seat.findOne({ seatId, _id: { $ne: id } });
    if (duplicateSeat) {
      throw new ApiError(409, 'Seat id already exists');
    }
    seat.seatId = seatId;
  }

  if (seatName !== undefined) seat.seatName = seatName;
  if (status !== undefined) seat.status = status;

  await seat.save();
  return seat;
};

export const deleteSeat = async (id) => {
  const seat = await Seat.findByIdAndDelete(id);
  if (!seat) {
    throw new ApiError(404, 'Seat not found');
  }

  return seat;
};
