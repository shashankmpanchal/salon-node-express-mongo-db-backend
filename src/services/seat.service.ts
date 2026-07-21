import type { SortOrder } from 'mongoose';
import { Seat } from '../models/Seat.js';
import { SEAT_STATUS } from '../constants/seatStatus.js';
import { ApiError } from '../utils/ApiError.js';
import { buildPaginationMeta, getPagination } from '../utils/pagination.js';
import type { CreateSeatInput, PaginationQuery, SeatListItem, UpdateSeatInput } from '../types/index.js';
import { syncTotalSeatsCount } from './salonSettings.service.js';

const SEAT_SORT_FIELDS = ['seatId', 'seatName', 'status', 'createdAt', 'updatedAt'] as const;

const getNextSeatId = async (): Promise<number> => {
  const latestSeat = await Seat.findOne().sort({ seatId: -1 }).select('seatId').lean();
  return (latestSeat?.seatId ?? 0) + 1;
};

export const createSeat = async ({ seatId, seatName, status = SEAT_STATUS.ACTIVE }: CreateSeatInput) => {
  const resolvedSeatId = seatId ?? (await getNextSeatId());

  if (seatId !== undefined) {
    const existingSeat = await Seat.findOne({ seatId: resolvedSeatId });
    if (existingSeat) {
      throw new ApiError(409, 'Seat id already exists');
    }
  }

  const seat = await Seat.create({ seatId: resolvedSeatId, seatName, status });
  await syncTotalSeatsCount();
  return seat;
};

export const getAllSeats = async (query: PaginationQuery = {}) => {
  const { page, limit, skip } = getPagination(query);
  const filter: Record<string, unknown> = {};

  if (query.status) filter.status = query.status;

  if (query.search) {
    const searchRegex = { $regex: query.search, $options: 'i' };
    const searchConditions: Record<string, unknown>[] = [{ seatName: searchRegex }];
    const seatId = Number(query.search);
    if (!Number.isNaN(seatId)) {
      searchConditions.push({ seatId });
    }
    filter.$or = searchConditions;
  }

  const sortField = SEAT_SORT_FIELDS.includes(query.sortBy as (typeof SEAT_SORT_FIELDS)[number])
    ? query.sortBy!
    : 'seatId';
  const sortDirection: SortOrder = query.orderBy === 'desc' ? -1 : 1;
  const sort: Record<string, SortOrder> = { [sortField]: sortDirection };

  const [seats, total] = await Promise.all([
    Seat.find(filter).sort(sort).skip(skip).limit(limit),
    Seat.countDocuments(filter)
  ]);

  return {
    seats,
    pagination: buildPaginationMeta(page, limit, total)
  };
};

export const getSeatsList = async (): Promise<SeatListItem[]> => {
  const seats = await Seat.find({ status: SEAT_STATUS.ACTIVE })
    .sort({ seatId: 1 })
    .select('seatId seatName')
    .lean();

  return seats.map((seat) => ({
    id: seat._id,
    name: seat.seatName,
    seatId: seat.seatId,
  }));
};

export const getSeatById = async (id: string) => {
  const seat = await Seat.findById(id);
  if (!seat) {
    throw new ApiError(404, 'Seat not found');
  }

  return seat;
};

export const updateSeat = async (id: string, { seatId, seatName, status }: UpdateSeatInput) => {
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
  await syncTotalSeatsCount();
  return seat;
};

export const deleteSeat = async (id: string) => {
  const seat = await Seat.findByIdAndDelete(id);
  if (!seat) {
    throw new ApiError(404, 'Seat not found');
  }

  await syncTotalSeatsCount();
  return seat;
};
