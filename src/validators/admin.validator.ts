import mongoose from 'mongoose';
import { body, param, query } from 'express-validator';
import { BOOKING_STATUS_VALUES } from '../constants/bookingStatus.js';
import { isValidDateString, parseTimeToMinutes } from '../utils/date.js';

const timeRule = /^([01]\d|2[0-3]):([0-5]\d)$/;

export const adminBookingsValidator = [
  query('status').optional().isIn(BOOKING_STATUS_VALUES).withMessage('Invalid booking status'),
  query('date')
    .optional()
    .custom((value) => isValidDateString(value))
    .withMessage('Date must be in YYYY-MM-DD format'),
  query('search').optional().trim().isLength({ max: 100 }).withMessage('Search is too long'),
  query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive number'),
  query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Limit must be between 1 and 100'),
  query('orderBy')
    .optional()
    .isIn(['asc', 'desc'])
    .withMessage('orderBy must be asc or desc')
];

export const updateBookingStatusValidator = [
  param('id').custom((value) => mongoose.Types.ObjectId.isValid(value)).withMessage('Invalid booking id'),
  body('status').isIn(BOOKING_STATUS_VALUES).withMessage('Invalid booking status')
];

export const updateSeatsValidator = [
  body('totalSeats').isInt({ min: 1, max: 500 }).withMessage('Total seats must be between 1 and 500')
];

export const updateTimingValidator = [
  body('openingTime').matches(timeRule).withMessage('Opening time must be HH:mm'),
  body('closingTime').matches(timeRule).withMessage('Closing time must be HH:mm'),
  body('slotDuration').isInt({ min: 15, max: 240 }).withMessage('Slot duration must be 15 to 240 minutes'),
  body().custom((value) => parseTimeToMinutes(value.openingTime) < parseTimeToMinutes(value.closingTime))
    .withMessage('Opening time must be before closing time')
];

export const blockDateValidator = [
  body('blockedDate')
    .notEmpty()
    .withMessage('Blocked date is required')
    .custom((value) => isValidDateString(value))
    .withMessage('Blocked date must be in YYYY-MM-DD format'),
  body('reason').optional().trim().isLength({ max: 500 }).withMessage('Reason cannot exceed 500 characters')
];
