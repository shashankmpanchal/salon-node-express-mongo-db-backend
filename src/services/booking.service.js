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
import { getSeatsList } from './seat.service.js';
import { getActiveServiceByServiceId } from './serviceManagement.service.js';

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

const getBookingsBySlotForDate = async (date) => {
  const bookings = await Booking.find({
    bookingDate: date,
    status: { $in: ACTIVE_STATUSES }
  })
    .select('slotTime seatNumber')
    .lean();

  const statsMap = new Map();

  for (const booking of bookings) {
    const slotTime = normalizeSlotTime(booking.slotTime) ?? booking.slotTime;
    const seatNumber = Number(booking.seatNumber);

    if (!statsMap.has(slotTime)) {
      statsMap.set(slotTime, { bookedSeats: 0, seats: [] });
    }

    const stats = statsMap.get(slotTime);
    stats.bookedSeats += 1;
    stats.seats.push(seatNumber);
  }

  return statsMap;
};

const buildSlotAvailability = (
  slotTime,
  activeSeats,
  bookingStats = null,
  blocked = false,
  isPastSlot = false
) => {
  const isSlotDisabled = blocked || isPastSlot;
  const bookedSeatNumbers = new Set((bookingStats?.seats || []).map(Number));
  const bookedSeatCount = bookedSeatNumbers.size;

  const seats = activeSeats.map((seat) => {
    const isBooked = bookedSeatNumbers.has(seat.seatId);
    const disabled = isSlotDisabled || isBooked;

    return {
      id: seat.id,
      name: seat.name,
      seatId: seat.seatId,
      seatNumber: seat.seatId,
      isAvailable: !disabled,
      disabled
    };
  });

  const totalSeats = seats.length;
  const bookedSeats = bookedSeatCount;
  const availableSeats = isSlotDisabled ? 0 : Math.max(totalSeats - bookedSeats, 0);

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
    disabled: isSlotDisabled,
    availabilityStatus
  };
};

const buildDaySeatSummary = (timeSlots, activeSeats) => {
  const seatSummaryMap = new Map(
    activeSeats.map((seat) => [
      seat.seatId,
      {
        id: seat.id,
        name: seat.name,
        seatId: seat.seatId,
        seatNumber: seat.seatId,
        availableSlots: 0,
        totalSlots: timeSlots.length
      }
    ])
  );

  for (const slot of timeSlots) {
    for (const seat of slot.seats) {
      if (!seat.disabled && seatSummaryMap.has(seat.seatId)) {
        seatSummaryMap.get(seat.seatId).availableSlots += 1;
      }
    }
  }

  const seats = Array.from(seatSummaryMap.values());
  const available = seats.reduce((sum, seat) => sum + seat.availableSlots, 0);
  const total = activeSeats.length * timeSlots.length;

  return {
    seats,
    openSlots: {
      available,
      total,
      percentage: total ? Math.round((available / total) * 100) : 0
    }
  };
};

export const getSlotsForDate = async (dateString, prefetched = {}) => {
  if (!isValidDateString(dateString)) {
    throw new ApiError(400, 'Invalid date format. Use YYYY-MM-DD');
  }

  const [settings, activeSeats] = await Promise.all([
    prefetched.settings ?? getSalonSettings(),
    prefetched.activeSeats ?? getSeatsList()
  ]);

  const date = toDateOnly(dateString);
  const blocked = Boolean(await BlockedDate.exists({ blockedDate: date }));
  const statsMap = await getBookingsBySlotForDate(date);

  return generateSlotLabels(settings).map((slotTime) =>
    buildSlotAvailability(
      slotTime,
      activeSeats,
      statsMap.get(slotTime),
      blocked,
      isSlotTimePassed(dateString, slotTime)
    )
  );
};

export const getWeeklySlots = async (startDate) => {
  const [settings, activeSeats] = await Promise.all([
    getSalonSettings(),
    getSeatsList()
  ]);
  const prefetched = { settings, activeSeats };

  const start = startDate && isValidDateString(startDate) ? toDateOnly(startDate) : new Date();
  start.setUTCHours(0, 0, 0, 0);

  const week = [];
  for (let index = 0; index < 7; index += 1) {
    const currentDate = addDays(start, index);
    const date = formatDateOnly(currentDate);
    const slots = await getSlotsForDate(date, prefetched);
    const daySummary = buildDaySeatSummary(slots, activeSeats);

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

export const createBooking = async ({ userId, bookingDate, slotTime, seatNumber, serviceId }) => {
  await ensureBookableDate(bookingDate);

  const normalizedSlotTime = normalizeSlotTime(slotTime);
  const [settings, activeSeats, selectedService] = await Promise.all([
    getSalonSettings(),
    getSeatsList(),
    getActiveServiceByServiceId(serviceId)
  ]);
  const validSlots = generateSlotLabels(settings);
  const bookableSeatIds = new Set(activeSeats.map((seat) => seat.seatId));

  if (!normalizedSlotTime || !validSlots.includes(normalizedSlotTime)) {
    throw new ApiError(400, 'Selected slot is outside salon timings');
  }

  if (isSlotTimePassed(bookingDate, normalizedSlotTime)) {
    throw new ApiError(400, 'Cannot book a past time slot');
  }

  const requestedSeat = Number(seatNumber);
  if (!Number.isInteger(requestedSeat) || !bookableSeatIds.has(requestedSeat)) {
    throw new ApiError(400, 'Selected seat is not available for booking');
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
    const booking = await Booking.create({
      userId,
      bookingDate: bookingDateOnly,
      slotTime: normalizedSlotTime,
      seatNumber: requestedSeat,
      service: selectedService._id,
      status: BOOKING_STATUS.PENDING,
      payment: PAYMENT_STATUS.UN_PAID
    });

    await booking.populate('service', 'serviceId name pricing duration');
    return booking;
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
    Booking.find(filter)
      .populate('service', 'serviceId name pricing duration')
      .sort({ bookingDate: -1, slotTime: 1 })
      .skip(skip)
      .limit(limit),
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
