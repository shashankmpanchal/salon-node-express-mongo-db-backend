import mongoose from 'mongoose';
import { Booking } from '../models/Booking.js';
import { BlockedDate } from '../models/BlockedDate.js';
import { BOOKING_STATUS } from '../constants/bookingStatus.js';
import { PAYMENT_STATUS } from '../constants/paymentStatus.js';
import { ApiError } from '../utils/ApiError.js';
import {
  addDays,
  formatDateOnly,
  generateSlotLabels,
  isPastDate,
  isSlotTimePassed,
  isValidDateString,
  normalizeSlotTime,
  toDateOnly
} from '../utils/date.js';
import { buildPaginationMeta, getPagination } from '../utils/pagination.js';
import { getSalonSettings } from './salonSettings.service.js';

const ACTIVE_STATUSES = [BOOKING_STATUS.PENDING, BOOKING_STATUS.CONFIRMED];

const ensureBookableDate = async (dateString) => {
  if (!isValidDateString(dateString)) {
    throw new ApiError(400, 'Invalid booking date');
  }

  if (isPastDate(dateString)) {
    throw new ApiError(400, 'Cannot book appointments on past dates');
  }

  const blockedDate = await BlockedDate.findOne({ blockedDate: toDateOnly(dateString) });
  if (blockedDate) {
    throw new ApiError(400, 'Selected date is blocked');
  }
};

const getBookedCountsBySlot = async (date) => {
  return Booking.aggregate([
    {
      $match: {
        bookingDate: date,
        status: { $in: ACTIVE_STATUSES }
      }
    },
    {
      $group: {
        _id: '$slotTime',
        bookedSeats: { $sum: 1 },
        seats: { $addToSet: '$seatNumber' }
      }
    }
  ]);
};

const buildSlotAvailability = (
  slotTime,
  totalSeats,
  bookingStats = null,
  blocked = false,
  isPastSlot = false
) => {
  const isDisabled = blocked || isPastSlot;
  const bookedSeatNumbers = new Set((bookingStats?.seats || []).map(Number));
  const seats = Array.from({ length: totalSeats }, (_, index) => {
    const seatNumber = index + 1;
    const isBooked = bookedSeatNumbers.has(seatNumber);

    return {
      seatNumber,
      isAvailable: isDisabled ? false : !isBooked
    };
  });

  const bookedSeats = seats.filter((seat) => !seat.isAvailable).length;
  const availableSeats = isDisabled ? 0 : totalSeats - bookedSeats;

  let availabilityStatus = 'available';
  if (blocked) availabilityStatus = 'blocked';
  else if (isPastSlot) availabilityStatus = 'past';
  else if (availableSeats === 0) availabilityStatus = 'full';

  return {
    slotTime,
    totalSeats,
    bookedSeats,
    availableSeats,
    seats,
    disabled: isDisabled,
    availabilityStatus
  };
};

const buildDaySeatSummary = (timeSlots, totalSeats) => {
  const seats = Array.from({ length: totalSeats }, (_, index) => ({
    seatNumber: index + 1,
    availableSlots: 0,
    totalSlots: timeSlots.length
  }));

  for (const slot of timeSlots) {
    for (const seat of slot.seats) {
      if (seat.isAvailable) {
        seats[seat.seatNumber - 1].availableSlots += 1;
      }
    }
  }

  const available = seats.reduce((sum, seat) => sum + seat.availableSlots, 0);
  const total = totalSeats * timeSlots.length;

  return {
    seats,
    openSlots: {
      available,
      total,
      percentage: total ? Math.round((available / total) * 100) : 0
    }
  };
};

export const getSlotsForDate = async (dateString) => {
  if (!isValidDateString(dateString)) {
    throw new ApiError(400, 'Invalid date format. Use YYYY-MM-DD');
  }

  const settings = await getSalonSettings();
  const date = toDateOnly(dateString);
  const blocked = Boolean(await BlockedDate.exists({ blockedDate: date }));
  const stats = await getBookedCountsBySlot(date);
  const statsMap = new Map(stats.map((item) => [item._id, item]));

  return generateSlotLabels(settings).map((slotTime) =>
    buildSlotAvailability(
      slotTime,
      settings.totalSeats,
      statsMap.get(slotTime),
      blocked,
      isSlotTimePassed(dateString, slotTime)
    )
  );
};

export const getWeeklySlots = async (startDate) => {
  const settings = await getSalonSettings();
  const start = startDate && isValidDateString(startDate) ? toDateOnly(startDate) : new Date();
  start.setUTCHours(0, 0, 0, 0);

  const week = [];
  for (let index = 0; index < 7; index += 1) {
    const currentDate = addDays(start, index);
    const date = formatDateOnly(currentDate);
    const slots = await getSlotsForDate(date);
    const daySummary = buildDaySeatSummary(slots, settings.totalSeats);

    week.push({
      date,
      disabled: isPastDate(date),
      slots,
      seats: daySummary.seats,
      openSlots: daySummary.openSlots
    });
  }

  return week;
};

export const createBooking = async ({ userId, bookingDate, slotTime, seatNumber }) => {
  await ensureBookableDate(bookingDate);

  const normalizedSlotTime = normalizeSlotTime(slotTime);
  const settings = await getSalonSettings();
  const validSlots = generateSlotLabels(settings);

  if (!normalizedSlotTime || !validSlots.includes(normalizedSlotTime)) {
    throw new ApiError(400, 'Selected slot is outside salon timings');
  }

  if (isSlotTimePassed(bookingDate, normalizedSlotTime)) {
    throw new ApiError(400, 'Cannot book a past time slot');
  }

  const requestedSeat = Number(seatNumber);
  if (
    !Number.isInteger(requestedSeat) ||
    requestedSeat < 1 ||
    requestedSeat > settings.totalSeats
  ) {
    throw new ApiError(400, `Seat number must be between 1 and ${settings.totalSeats}`);
  }

  const bookingDateOnly = toDateOnly(bookingDate);
  const existingUserBooking = await Booking.findOne({
    userId,
    bookingDate: bookingDateOnly,
    slotTime: normalizedSlotTime,
    status: { $in: ACTIVE_STATUSES }
  });

  if (existingUserBooking) {
    throw new ApiError(409, 'You already have an active booking for this slot');
  }

  const seatTaken = await Booking.exists({
    bookingDate: bookingDateOnly,
    slotTime: normalizedSlotTime,
    seatNumber: requestedSeat,
    status: { $in: ACTIVE_STATUSES }
  });

  if (seatTaken) {
    throw new ApiError(409, 'Selected seat is already booked for this slot');
  }

  try {
    return await Booking.create({
      userId,
      bookingDate: bookingDateOnly,
      slotTime: normalizedSlotTime,
      seatNumber: requestedSeat,
      status: BOOKING_STATUS.PENDING,
      payment: PAYMENT_STATUS.UN_PAID
    });
  } catch (error) {
    if (error?.code === 11000) {
      throw new ApiError(409, 'Selected seat is already booked for this slot');
    }
    throw error;
  }
};

export const cancelBooking = async ({ bookingId, userId, cancellationReason }) => {
  const booking = await Booking.findOne({ _id: bookingId, userId });

  if (!booking) {
    throw new ApiError(404, 'Booking not found');
  }

  if (![BOOKING_STATUS.PENDING, BOOKING_STATUS.CONFIRMED].includes(booking.status)) {
    throw new ApiError(400, 'Only pending or confirmed bookings can be cancelled');
  }

  booking.status = BOOKING_STATUS.CANCELLED;
  booking.payment = PAYMENT_STATUS.UN_PAID;
  booking.cancellationReason = cancellationReason;
  await booking.save();

  return booking;
};

export const getMyBookings = async (userId, query) => {
  const { page, limit, skip } = getPagination(query);
  const filter = { userId };

  if (query.status) filter.status = query.status;

  const [bookings, total] = await Promise.all([
    Booking.find(filter).sort({ bookingDate: -1, slotTime: 1 }).skip(skip).limit(limit),
    Booking.countDocuments(filter)
  ]);

  return {
    bookings,
    pagination: buildPaginationMeta(page, limit, total)
  };
};

export const ensureObjectId = (id, field = 'id') => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, `Invalid ${field}`);
  }
};
