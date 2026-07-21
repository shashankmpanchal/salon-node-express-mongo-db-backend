import mongoose from 'mongoose';
import { body, param, query } from 'express-validator';
import { BOOKING_STATUS_VALUES } from '../constants/bookingStatus.js';
import { isValidDateString, normalizeSlotTime } from '../utils/date.js';

export const slotsByDateValidator = [
  query('date')
    .notEmpty()
    .withMessage('Date is required')
    .custom((value) => isValidDateString(value))
    .withMessage('Date must be in YYYY-MM-DD format')
];

export const weeklySlotsValidator = [
  query('startDate')
    .optional()
    .custom((value) => isValidDateString(value))
    .withMessage('Start date must be in YYYY-MM-DD format')
];

export const createBookingValidator = [
  body('bookingDate')
    .notEmpty()
    .withMessage('Booking date is required')
    .custom((value) => isValidDateString(value))
    .withMessage('Booking date must be in YYYY-MM-DD format'),
  body('slotTime')
    .trim()
    .notEmpty()
    .withMessage('Slot time is required')
    .custom((value) => Boolean(normalizeSlotTime(value)))
    .withMessage('Slot time must be like 09:00 AM'),
  body('seatNumber')
    .notEmpty()
    .withMessage('Seat number is required')
    .isInt({ min: 1 })
    .withMessage('Seat number must be a positive integer'),
  body('serviceId')
    .notEmpty()
    .withMessage('Service id is required')
    .isInt({ min: 1 })
    .withMessage('Service id must be a positive integer'),
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Name is required')
    .isLength({ min: 2, max: 80 }),
  body('phone')
    .trim()
    .notEmpty()
    .withMessage('Phone is required')
    .isLength({ min: 7, max: 20 }),
];

export const cancelBookingValidator = [
  param('id').custom((value) => mongoose.Types.ObjectId.isValid(value)).withMessage('Invalid booking id'),
  body('cancellationReason')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Cancellation reason cannot exceed 500 characters')
];

export const myBookingsValidator = [
  query('status').optional().isIn(BOOKING_STATUS_VALUES).withMessage('Invalid booking status'),
  query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive number'),
  query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Limit must be between 1 and 100')
];
