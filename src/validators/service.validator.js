import mongoose from 'mongoose';
import { body, param, query } from 'express-validator';
import { SERVICE_STATUS_VALUES } from '../constants/serviceStatus.js';

export const createServiceValidator = [
  body('serviceId').isInt({ min: 1 }).withMessage('Service id must be a positive integer'),
  body('name').trim().notEmpty().withMessage('Service name is required').isLength({ min: 2, max: 100 }),
  body('duration').isInt({ min: 15, max: 480 }).withMessage('Duration must be between 15 and 480 minutes'),
  body('pricing').isFloat({ min: 0 }).withMessage('Pricing must be a non-negative number'),
  body('status').optional().isIn(SERVICE_STATUS_VALUES).withMessage('Status must be active or deactive')
];

export const updateServiceValidator = [
  param('id').custom((value) => mongoose.Types.ObjectId.isValid(value)).withMessage('Invalid service id'),
  body('serviceId').optional().isInt({ min: 1 }).withMessage('Service id must be a positive integer'),
  body('name').optional().trim().notEmpty().withMessage('Service name cannot be empty').isLength({ min: 2, max: 100 }),
  body('duration').optional().isInt({ min: 15, max: 480 }).withMessage('Duration must be between 15 and 480 minutes'),
  body('pricing').optional().isFloat({ min: 0 }).withMessage('Pricing must be a non-negative number'),
  body('status').optional().isIn(SERVICE_STATUS_VALUES).withMessage('Status must be active or deactive'),
  body().custom((value) => {
    const fields = ['serviceId', 'name', 'duration', 'status', 'pricing'];
    if (!fields.some((field) => value[field] !== undefined)) {
      throw new Error('At least one field is required to update');
    }
    return true;
  })
];

export const serviceIdParamValidator = [
  param('id').custom((value) => mongoose.Types.ObjectId.isValid(value)).withMessage('Invalid service id')
];

export const listServicesValidator = [
  query('status').optional().isIn(SERVICE_STATUS_VALUES).withMessage('Status must be active or deactive')
];
