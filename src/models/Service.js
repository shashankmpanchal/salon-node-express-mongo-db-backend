import mongoose from 'mongoose';
import { SERVICE_STATUS, SERVICE_STATUS_VALUES } from '../constants/serviceStatus.js';

const serviceSchema = new mongoose.Schema(
  {
    serviceId: {
      type: Number,
      required: true,
      unique: true,
      min: 1,
      index: true
    },
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 100
    },
    duration: {
      type: Number,
      required: true,
      min: 15,
      max: 480
    },
    status: {
      type: String,
      enum: SERVICE_STATUS_VALUES,
      default: SERVICE_STATUS.ACTIVE,
      index: true
    },
    pricing: {
      type: Number,
      required: true,
      min: 0
    }
  },
  { timestamps: true }
);

export const Service = mongoose.model('Service', serviceSchema);
