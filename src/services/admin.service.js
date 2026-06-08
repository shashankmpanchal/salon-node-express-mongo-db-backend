import { Booking } from '../models/Booking.js';
import { BlockedDate } from '../models/BlockedDate.js';
import { User } from '../models/User.js';
import { BOOKING_STATUS, BOOKING_STATUS_VALUES } from '../constants/bookingStatus.js';
import { PAYMENT_STATUS } from '../constants/paymentStatus.js';
import { ApiError } from '../utils/ApiError.js';
import { buildPaginationMeta, getPagination } from '../utils/pagination.js';
import { isPastDate, isValidDateString, toDateOnly } from '../utils/date.js';
import { getSalonSettings } from './salonSettings.service.js';

export const getAllBookings = async (query) => {
  const { page, limit, skip } = getPagination(query);
  const filter = {};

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
  const statsFilter = { ...filter };
  delete statsFilter.status;

  const [bookings, total, totalBookings, totalCancelledBookings] = await Promise.all([
    Booking.find(filter)
      .populate('userId', 'name email phone')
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

const toStatusCountMap = (items) =>
  items.reduce((acc, item) => {
    acc[item._id] = item.count;
    return acc;
  }, {});

export const getDashboardStats = async () => {
  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);
  const todayFilter = { bookingDate: today };

  const [
    settings,
    totalUsers,
    totalBookings,
    todayAllBookings,
    todayStatsByStatus,
    totalStatsByStatus,
    upcomingBookings
  ] = await Promise.all([
    getSalonSettings(),
    User.countDocuments(),
    Booking.countDocuments(),
    Booking.countDocuments(todayFilter),
    Booking.aggregate([
      { $match: todayFilter },
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]),
    Booking.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    Booking.find({ bookingDate: { $gte: today } })
      .populate('userId', 'name email phone')
      .sort({ bookingDate: 1, slotTime: 1 })
      .limit(10)
  ]);

  const todayStatusMap = toStatusCountMap(todayStatsByStatus);
  const totalStatusMap = toStatusCountMap(totalStatsByStatus);
  const bookingPrice = settings.bookingPrice || 0;
  const todayCompletedBookings = todayStatusMap[BOOKING_STATUS.COMPLETED] || 0;
  const totalCompletedBookings = totalStatusMap[BOOKING_STATUS.COMPLETED] || 0;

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
    todayRevenue: todayCompletedBookings * bookingPrice,
    totalRevenue: totalCompletedBookings * bookingPrice,
    bookingsByStatus: totalStatusMap,
    upcomingBookings
  };
};

export const updateBookingStatus = async ({ bookingId, status }) => {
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
  ).populate('userId', 'name email phone');

  if (!booking) {
    throw new ApiError(404, 'Booking not found');
  }

  return booking;
};

export const blockDate = async ({ blockedDate, reason }) => {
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
