import mongoose, { type Document } from 'mongoose';
import { SERVICE_STATUS, SERVICE_STATUS_VALUES, type ServiceStatus } from '../constants/serviceStatus.js';

export interface IService extends Document {
  _id: mongoose.Types.ObjectId;
  serviceId: number;
  name: string;
  duration: number;
  status: ServiceStatus;
  pricing: number;
  createdAt: Date;
  updatedAt: Date;
}

const serviceSchema = new mongoose.Schema<IService>(
  {
    serviceId: {
      type: Number,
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

export const Service = mongoose.model<IService>('Service', serviceSchema);
