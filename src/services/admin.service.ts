import { Booking } from '../models/Booking.js';
import { BlockedDate } from '../models/BlockedDate.js';
import { Seat } from '../models/Seat.js';
import { Service } from '../models/Service.js';
import { User } from '../models/User.js';
import { BOOKING_STATUS, BOOKING_STATUS_VALUES, type BookingStatus } from '../constants/bookingStatus.js';
import { PAYMENT_STATUS } from '../constants/paymentStatus.js';
import { ApiError } from '../utils/ApiError.js';
import { buildPaginationMeta, getPagination } from '../utils/pagination.js';
import type { BlockDateInput, PaginationQuery, UpdateBookingStatusInput } from '../types/index.js';
import {
  addDays,
  formatDateOnly,
  formatDateOnlyLocal,
  isPastDate,
  isValidDateString,
  toDateOnly,
} from '../utils/date.js';
import { getSalonSettings } from './salonSettings.service.js';

export const getAllBookings = async (query: PaginationQuery) => {
  const { page, limit, skip } = getPagination(query);
  const filter: Record<string, unknown> = {};

  if (query.status) filter.status = query.status;
  if (query.date) {
    if (!isValidDateString(query.date)) throw new ApiError(400, 'Invalid date format');
    filter.bookingDate = toDateOnly(query.date);
  }
  if (query.search) {
    const users = await User.find({
      $or: [
        { name: { $regex: query.search, $options: 'i' } },
        { email: { $regex: query.search, $options: 'i' } },
        { phone: { $regex: query.search, $options: 'i' } }
      ]
    }).select('_id');
    filter.userId = { $in: users.map((user) => user._id) };
  }

  const sortDirection = query.orderBy === 'asc' ? 1 : -1;
  const statsFilter: Record<string, unknown> = { ...filter };
  delete statsFilter.status;

  const [bookings, total, totalBookings, totalCancelledBookings] = await Promise.all([
    Booking.find(filter)
      .populate('userId', 'name email phone')
      .populate('service', 'serviceId name pricing duration')
      .populate('seat', 'seatId seatName')
      .populate('createdBy', 'name phone')
      .sort({ bookingDate: sortDirection, slotTime: sortDirection, createdAt: sortDirection })
      .skip(skip)
      .limit(limit),
    Booking.countDocuments(filter),
    Booking.countDocuments(statsFilter),
    Booking.countDocuments({ ...statsFilter, status: BOOKING_STATUS.CANCELLED })
  ]);

  return {
    bookings,
    pagination: buildPaginationMeta(page, limit, total),
    totalBookings,
    totalCancelledBookings
  };
};

const toStatusCountMap = (items: Array<{ _id: BookingStatus; count: number }>) =>
  items.reduce<Record<string, number>>((acc, item) => {
    acc[item._id] = item.count;
    return acc;
  }, {});

const PAID_COMPLETED_FILTER = {
  status: BOOKING_STATUS.COMPLETED,
  payment: PAYMENT_STATUS.PAID,
};

const buildRevenueAggregation = (additionalMatch: Record<string, unknown> = {}) => [
  { $match: { ...PAID_COMPLETED_FILTER, ...additionalMatch } },
  {
    $lookup: {
      from: 'services',
      localField: 'service',
      foreignField: '_id',
      as: 'serviceDetails',
    },
  },
  {
    $group: {
      _id: null,
      total: {
        $sum: { $ifNull: [{ $arrayElemAt: ['$serviceDetails.pricing', 0] }, 0] },
      },
    },
  },
];

interface UpcomingBookingAggregate {
  bookingId: string;
  userId: string;
  userName: string | null;
  userPhone: string | null;
  bookingDate: Date;
  seatNumber: number;
  seatName: string | null;
  serviceId: number | null;
  slotTime: string;
  serviceName: string | null;
  status: BookingStatus;
}

const getUpcomingPendingBookings = async (todayStart: Date) => {
  const bookings = await Booking.aggregate<UpcomingBookingAggregate>([
    {
      $match: {
        bookingDate: { $gte: todayStart },
        status: { $in: [BOOKING_STATUS.PENDING, BOOKING_STATUS.CONFIRMED] },
      },
    },
    { $sort: { bookingDate: 1, slotTime: 1 } },
    {
      $lookup: {
        from: 'seats',
        localField: 'seatNumber',
        foreignField: 'seatId',
        as: 'seatDetails',
      },
    },
    {
      $lookup: {
        from: 'services',
        localField: 'service',
        foreignField: '_id',
        as: 'serviceDetails',
      },
    },
    {
      $lookup: {
        from: 'users',
        localField: 'userId',
        foreignField: '_id',
        as: 'userDetails',
      },
    },
    {
      $project: {
        _id: 0,
        bookingId: '$_id',
        userId: 1,
        bookingDate: 1,
        seatNumber: 1,
        serviceId: { $arrayElemAt: ['$serviceDetails.serviceId', 0] },
        slotTime: 1,
        status: 1,
        seatName: { $arrayElemAt: ['$seatDetails.seatName', 0] },
        serviceName: { $arrayElemAt: ['$serviceDetails.name', 0] },
        userName: { $arrayElemAt: ['$userDetails.name', 0] },
        userPhone: { $arrayElemAt: ['$userDetails.phone', 0] },
      },
    },
  ]);

  return bookings.map((booking) => ({
    bookingId: booking.bookingId,
    userId: booking.userId,
    userName: booking.userName ?? null,
    userPhone: booking.userPhone ?? null,
    bookingDate: formatDateOnly(booking.bookingDate),
    seatNumber: booking.seatNumber,
    seatName: booking.seatName ?? null,
    serviceId: booking.serviceId ?? null,
    slotTime: booking.slotTime,
    serviceName: booking.serviceName ?? null,
    status: booking.status,
  }));
};

export const getDashboardStats = async () => {
  const todayStart = toDateOnly(formatDateOnlyLocal());
  const tomorrowStart = addDays(todayStart, 1);
  const todayFilter = {
    bookingDate: {
      $gte: todayStart,
      $lt: tomorrowStart,
    },
  };

  const [
    settings,
    totalUsers,
    totalBookings,
    todayAllBookings,
    todayStatsByStatus,
    totalStatsByStatus,
    todayRevenueResult,
    totalRevenueResult,
    upcomingBookings,
    totalSeats,
    totalServices,
  ] = await Promise.all([
    getSalonSettings(),
    User.countDocuments(),
    Booking.countDocuments(),
    Booking.countDocuments(todayFilter),
    Booking.aggregate([
      { $match: todayFilter },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]),
    Booking.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    Booking.aggregate(
      buildRevenueAggregation({
        $or: [
          { bookingDate: { $gte: todayStart, $lt: tomorrowStart } },
          { createdAt: { $gte: todayStart, $lt: tomorrowStart } },
          { updatedAt: { $gte: todayStart, $lt: tomorrowStart } },
        ],
      })
    ),
    Booking.aggregate(buildRevenueAggregation()),
    getUpcomingPendingBookings(todayStart),
    Seat.countDocuments(),
    Service.countDocuments(),
  ]);

  const todayStatusMap = toStatusCountMap(todayStatsByStatus);
  const totalStatusMap = toStatusCountMap(totalStatsByStatus);
  const todayCompletedBookings = todayStatusMap[BOOKING_STATUS.COMPLETED] || 0;
  const totalCompletedBookings = totalStatusMap[BOOKING_STATUS.COMPLETED] || 0;
  const todayRevenue = todayRevenueResult[0]?.total || 0;
  const totalRevenue = totalRevenueResult[0]?.total || 0;

  return {
    settings,
    totalUsers,
    totalBookings,
    todayBookings: todayAllBookings,
    todayPendingBookings: todayStatusMap[BOOKING_STATUS.PENDING] || 0,
    todayConfirmedBookings: todayStatusMap[BOOKING_STATUS.CONFIRMED] || 0,
    todayCompletedBookings,
    todayCancelledBookings: todayStatusMap[BOOKING_STATUS.CANCELLED] || 0,
    todayAllBookings,
    todayRevenue,
    totalRevenue,
    bookingsByStatus: totalStatusMap,
    totalSeats,
    totalServices,
    upcomingBookings,
  };
};

export const updateBookingStatus = async ({ bookingId, status }: UpdateBookingStatusInput) => {
  if (!BOOKING_STATUS_VALUES.includes(status)) {
    throw new ApiError(400, 'Invalid booking status');
  }

  const booking = await Booking.findByIdAndUpdate(
    bookingId,
    {
      status,
      payment: status === BOOKING_STATUS.COMPLETED ? PAYMENT_STATUS.PAID : PAYMENT_STATUS.UN_PAID
    },
    { returnDocument: 'after', runValidators: true }
  ).populate('userId', 'name email phone').populate('service', 'serviceId name pricing duration');

  if (!booking) {
    throw new ApiError(404, 'Booking not found');
  }

  return booking;
};

export const blockDate = async ({ blockedDate, reason }: BlockDateInput) => {
  if (!isValidDateString(blockedDate)) {
    throw new ApiError(400, 'Invalid date format');
  }

  if (isPastDate(blockedDate)) {
    throw new ApiError(400, 'Cannot block a past date');
  }

  return BlockedDate.findOneAndUpdate(
    { blockedDate: toDateOnly(blockedDate) },
    { blockedDate: toDateOnly(blockedDate), reason },
    { returnDocument: 'after', upsert: true, runValidators: true }
  );
};
