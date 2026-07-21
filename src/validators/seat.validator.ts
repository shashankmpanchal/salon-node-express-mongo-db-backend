import mongoose from 'mongoose';
import { body, param, query } from 'express-validator';
import { SEAT_STATUS_VALUES } from '../constants/seatStatus.js';

export const createSeatValidator = [
  body('seatId')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Seat id must be a positive integer'),
  body('seatName')
    .trim()
    .notEmpty()
    .withMessage('Seat name is required')
    .isLength({ min: 2, max: 80 }),
  body('status')
    .optional()
    .isIn(SEAT_STATUS_VALUES)
    .withMessage('Status must be active or deactive'),
];

export const updateSeatValidator = [
  param('id').custom((value) => mongoose.Types.ObjectId.isValid(value)).withMessage('Invalid seat id'),
  body('seatId').optional().isInt({ min: 1 }).withMessage('Seat id must be a positive integer'),
  body('seatName').optional().trim().notEmpty().withMessage('Seat name cannot be empty').isLength({ min: 2, max: 80 }),
  body('status').optional().isIn(SEAT_STATUS_VALUES).withMessage('Status must be active or deactive'),
  body().custom((value) => {
    if (value.seatId === undefined && value.seatName === undefined && value.status === undefined) {
      throw new Error('At least one field is required to update');
    }
    return true;
  })
];

export const seatIdParamValidator = [
  param('id').custom((value) => mongoose.Types.ObjectId.isValid(value)).withMessage('Invalid seat id')
];

export const listSeatsValidator = [
  query('status')
    .optional()
    .isIn(SEAT_STATUS_VALUES)
    .withMessage('Status must be active or deactive'),
  query('search')
    .optional()
    .trim()
    .isLength({ max: 100 })
    .withMessage('Search is too long'),
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page must be a positive number'),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit must be between 1 and 100'),
  query('sortBy')
    .optional()
    .isIn(['seatId', 'seatName', 'status', 'createdAt', 'updatedAt'])
    .withMessage(
      'sortBy must be seatId, seatName, status, createdAt, or updatedAt',
    ),
  query('orderBy')
    .optional()
    .isIn(['asc', 'desc'])
    .withMessage('orderBy must be asc or desc'),
];
